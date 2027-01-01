// Host-route integration test: boots the real apply() from the shipped bundle
// against a real node:http server and exercises the wire contract — payload
// shape, the security guards (cross-site, rebinding Host, method), HEAD, and
// shared-sample dedupe. Runs on this machine's real /proc, /sys and GPUs.
//
// Raw node:http requests (not fetch) so Host/sec-fetch-site headers are sent
// verbatim — undici may normalise or drop them.
//
// Run: node test/host.test.ts   (after `npm run build` — tests lib/, what ships)
import assert from 'node:assert/strict'
import { createServer, request } from 'node:http'
import type { AddressInfo } from 'node:net'

type Handler = (req: any, res: any) => void | Promise<void>
interface Route { kind: string; path: string; handler: Handler }

function req(url: string, opts: { method?: string; headers?: Record<string, string> } = {}): Promise<{ status: number; headers: any; body: string }> {
  return new Promise((resolve, reject) => {
    const r = request(url, { method: opts.method ?? 'GET', headers: opts.headers }, res => {
      let body = ''
      res.setEncoding('utf8')
      res.on('data', c => { body += c })
      res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body }))
    })
    r.on('error', reject)
    r.end()
  })
}

async function bootServer(config?: unknown): Promise<{ port: number; path: string; close: () => Promise<void> }> {
  // @ts-expect-error built bundle ships no type declarations
  const { apply } = await import('../../lib/index.js')
  const routes: Route[] = []
  const ctx = {
    effect: (fn: () => unknown) => { fn(); return { dispose() {} } },
    inject: () => {}, // update-kit restart route needs the connection service; not under test here
    webServer: {
      register(route: Route) { routes.push(route); return () => { routes.splice(routes.indexOf(route), 1) } },
    },
  }
  apply(ctx as any, config)
  assert.equal(routes.length, 1, 'exactly one route registered')
  const server = createServer((rq, res) => { void routes[0].handler(rq, res) })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as AddressInfo
  return {
    port,
    path: routes[0].path,
    close: () => new Promise<void>(resolve => server.close(() => resolve())),
  }
}

// --- payload contract ----------------------------------------------------
{
  const { port, path, close } = await bootServer()
  const res = await req(`http://127.0.0.1:${port}${path}`)
  assert.equal(res.status, 200)
  assert.equal(res.headers['cache-control'], 'no-store')
  const data = JSON.parse(res.body)
  assert.equal(data.ok, true)
  assert.ok(typeof data.ts === 'number' && data.ts > 1_700_000_000_000, 'ts is a real epoch ms')
  // CPU: this is a live Linux box — real figures expected
  assert.ok(data.cpu.total >= 0 && data.cpu.total <= 100, `cpu.total in range, got ${data.cpu.total}`)
  assert.ok(Array.isArray(data.cpu.cores) && data.cpu.cores.length > 0, 'has per-core samples')
  assert.ok(data.cpu.cores.every((c: number) => c >= 0 && c <= 100), 'per-core in range')
  assert.equal(typeof data.cpu.model, 'string')
  // Memory
  assert.ok(data.mem.totalKb > 0 && data.mem.usedKb >= 0 && data.mem.usedPct >= 0 && data.mem.usedPct <= 100)
  assert.ok(data.mem.availKb >= 0 && data.mem.availKb <= data.mem.totalKb)
  // Temperatures + GPUs: shape only (contents depend on the host)
  assert.ok(Array.isArray(data.temp.zones))
  assert.ok(Array.isArray(data.gpus))
  assert.ok(data.gpuError === null || typeof data.gpuError === 'string')
  assert.ok(Array.isArray(data.errors) && data.errors.length === 0, `no sampler errors, got ${JSON.stringify(data.errors)}`)
  for (const g of data.gpus) {
    assert.ok(typeof g.name === 'string' && g.name.length > 0)
    assert.ok(['nvidia', 'amd', 'apple', undefined].includes(g.vendor))
  }
  await close()
}

// --- security guards -----------------------------------------------------
{
  const { port, path, close } = await bootServer()
  // cross-site fetch → 403
  let res = await req(`http://127.0.0.1:${port}${path}`, { headers: { 'sec-fetch-site': 'cross-site' } })
  assert.equal(res.status, 403, 'cross-site rejected')
  // DNS-rebinding style Host header → 403 (even though we dial 127.0.0.1)
  res = await req(`http://127.0.0.1:${port}${path}`, { headers: { Host: 'evil.example.com' } })
  assert.equal(res.status, 403, 'rebinding Host rejected')
  // IP literal Host → allowed
  res = await req(`http://127.0.0.1:${port}${path}`, { headers: { Host: `127.0.0.1:${port}` } })
  assert.equal(res.status, 200, 'IP-literal Host allowed')
  // localhost Host → allowed
  res = await req(`http://127.0.0.1:${port}${path}`, { headers: { Host: `localhost:${port}` } })
  assert.equal(res.status, 200, 'localhost Host allowed')
  // garbage Host → 403
  res = await req(`http://127.0.0.1:${port}${path}`, { headers: { Host: 'exa mple' } })
  assert.equal(res.status, 403, 'malformed Host rejected')
  // POST → 405
  res = await req(`http://127.0.0.1:${port}${path}`, { method: 'POST' })
  assert.equal(res.status, 405)
  // HEAD → 200 with no body
  res = await req(`http://127.0.0.1:${port}${path}`, { method: 'HEAD' })
  assert.equal(res.status, 200)
  assert.equal(res.body, '', 'HEAD sends no body')
  await close()
}

// --- allowedHosts config ---------------------------------------------------
{
  const { port, path, close } = await bootServer({ allowedHosts: ['dsh.example.com'] })
  let res = await req(`http://127.0.0.1:${port}${path}`, { headers: { Host: 'dsh.example.com' } })
  assert.equal(res.status, 200, 'config-allowed host passes')
  res = await req(`http://127.0.0.1:${port}${path}`, { headers: { Host: 'not-allowed.example.com' } })
  assert.equal(res.status, 403, 'other hosts still rejected')
  await close()
}

// --- shared-sample dedupe: concurrent requests share one sample -----------
{
  const { port, path, close } = await bootServer()
  const [a, b, c] = await Promise.all([
    req(`http://127.0.0.1:${port}${path}`),
    req(`http://127.0.0.1:${port}${path}`),
    req(`http://127.0.0.1:${port}${path}`),
  ])
  const [da, db, dc] = [a, b, c].map(r => JSON.parse(r.body))
  assert.equal(da.ts, db.ts)
  assert.equal(db.ts, dc.ts, 'concurrent polls get the identical shared sample')
  await close()
}

// --- route lifecycle: dispose removes the route ----------------------------
{
  const routes: Route[] = []
  let disposeRoute: (() => void) | null = null
  // @ts-expect-error built bundle ships no type declarations
  const { apply } = await import('../../lib/index.js')
  apply({
    effect: (fn: () => unknown) => { const d = fn(); disposeRoute = d as () => void; return { dispose: d as () => void } },
    webServer: { register(route: Route) { routes.push(route); return () => { routes.splice(routes.indexOf(route), 1) } } },
  } as any)
  assert.equal(routes.length, 1)
  disposeRoute!()
  assert.equal(routes.length, 0, 'effect disposal unregisters the route')
}

console.log('host route ok')