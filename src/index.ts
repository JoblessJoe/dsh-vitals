// dsh-vitals — host half.
//
// Registers a GET-only route on the dsh web server that reports live hardware
// load, polled by the client views (shared store, see src/client/store.ts).
// Reads /proc and /sys (no privileged access) and, when present, `nvidia-smi`
// or the amdgpu sysfs nodes for per-GPU figures. The CPU sampler keeps the
// previous /proc/stat sample in memory so each poll returns deltas. macOS and
// Windows go through node:os plus the readers in ./platform.
//
// This file only touches the ctx API + Node builtins — no dsh runtime packages.

import { readlinkSync, readdirSync, readFileSync } from 'node:fs'
import { cpus, freemem, totalmem } from 'node:os'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { NVIDIA_SMI, parseAmdSysfs, parseIoreg, parseLspciName, parseStat, parseVmStat, pct, run, windowsTemps, type StatSample } from './platform'
import type { CpuStat, GpuStat, HwData, MemStat, TempStat } from './wire'
import type { Context } from '@deepseek-ai/cordis'
// Type-only imports carry the webServer Context merge; erased at build.
import type {} from '@deepseek-ai/dsh-host-webserver'

export const inject = ['webServer']

// Wire types live in ./wire (shared with the client so they cannot drift).
export type { CpuStat, GpuStat, HwData, MemStat, TempStat } from './wire'

// --- /proc parsing -----------------------------------------------------
// parseStat/pct live in ./platform (pure, unit-tested).

let prevStat: StatSample | null = null
let prevCpuTimes: { total: number[][]; idle: number[] } | null = null
let cpuModel: string | null = null

/** CPU model string; Linux /proc/cpuinfo, else node:os. */
function cpuModelOnce(): string | null {
  if (cpuModel !== null) return cpuModel
  try {
    const m = readFileSync('/proc/cpuinfo', 'utf8').match(/model name\s*:\s*(.+)/)
    if (m) { cpuModel = m[1].trim(); return cpuModel }
  } catch { /* not Linux */ }
  try { cpuModel = cpus()[0]?.model ?? null } catch { cpuModel = null }
  return cpuModel
}

/** One core's busy fraction between two node:os snapshots (ms). */
function corePct(prev: number[] | undefined, now: number[]): number {
  if (!prev) return 0
  const dTotal = now.reduce((a, b, i) => a + (b - (prev[i] ?? b)), 0)
  const dIdle = (now[3] ?? 0) - (prev[3] ?? 0)
  if (dTotal <= 0) return 0
  return Math.max(0, Math.min(100, (1 - dIdle / dTotal) * 100))
}

/**
 * CPU: Linux reads /proc/stat (jiffies deltas, per-core + aggregate); other
 * platforms fall back to node:os cpuTimes() deltas. Either way cores[0] is
 * the first physical core, never the aggregate.
 */
function sampleCpu(): CpuStat {
  try {
    const now = parseStat(readFileSync('/proc/stat', 'utf8'))
    // Readable /proc/stat with no cpu lines (odd kernel/container setup) would
    // silently yield nothing — fall through to the node:os path instead.
    if (now.cores.length === 0) throw new Error('empty /proc/stat')
    const total = pct(prevStat?.cores[0] ?? now.cores[0], now.cores[0])
    const cores = now.cores.slice(1).map((c, i) => pct(prevStat?.cores[i + 1] ?? c, c))
    prevStat = now
    return { total, cores, model: cpuModelOnce() }
  } catch {
    // Non-Linux fallback: node:os per-core time deltas.
    const now = cpus().map(c => {
      const t = [c.times.user, c.times.nice, c.times.sys, c.times.idle, c.times.irq]
      return { t, idle: t[3] }
    })
    const prev = prevCpuTimes
    const cores = now.map((c, i) => corePct(prev?.total[i], c.t))
    const total = cores.length ? cores.reduce((a, b) => a + b, 0) / cores.length : 0
    prevCpuTimes = { total: now.map(c => c.t), idle: now.map(c => c.idle) }
    return { total, cores, model: cpuModelOnce() }
  }
}

/** Memory: Linux /proc/meminfo, macOS vm_stat, else node:os total/free. */
async function sampleMem(): Promise<MemStat> {
  let totalKb: number | null = null, availKb: number | null = null
  try {
    const g: Record<string, number> = {}
    for (const line of readFileSync('/proc/meminfo', 'utf8').split('\n')) {
      const m = line.match(/^(\w+):\s+(\d+)\s*kB/)
      if (m) g[m[1]] = Number(m[2])
    }
    totalKb = g.MemTotal ?? null
    // MemAvailable is the right figure; the fallback is the classic free+buffers+cached
    // estimate — but only when MemFree is actually present (a missing MemAvailable
    // with missing MemFree would otherwise report avail=0, i.e. 100% used).
    availKb = g.MemAvailable ?? (g.MemFree != null ? g.MemFree + (g.Buffers ?? 0) + (g.Cached ?? 0) : null)
  } catch {
    // Windows' freemem() is already "available"; macOS needs vm_stat (see platform.ts).
    const mac = process.platform === 'darwin' ? parseVmStat((await run('vm_stat', [])) ?? '') : null
    totalKb = Math.round(totalmem() / 1024)
    availKb = Math.round((mac ?? freemem()) / 1024)
  }
  if (totalKb == null || totalKb <= 0 || availKb == null) {
    return { totalKb: 0, availKb: 0, usedKb: 0, usedPct: 0 }
  }
  const usedKb = Math.max(0, totalKb - availKb)
  const usedPct = Math.min(100, (usedKb / totalKb) * 100)
  return { totalKb, availKb, usedKb, usedPct }
}

// --- temperatures ------------------------------------------------------
async function sampleTemp(): Promise<TempStat> {
  const zones: { name: string; temp: number }[] = []
  try {
    for (const z of readdirSync('/sys/class/thermal')) {
      if (!z.startsWith('thermal_zone')) continue
      try {
        const type = readFileSync(`/sys/class/thermal/${z}/type`, 'utf8').trim()
        const raw = Number(readFileSync(`/sys/class/thermal/${z}/temp`, 'utf8').trim())
        if (!Number.isFinite(raw)) continue
        // The kernel's thermal sysfs ABI (Documentation/ABI/testing/sysfs-class-thermal)
        // documents this file as always millidegree Celsius — no heuristic needed.
        const temp = raw / 1000
        if (temp < 0 || temp > 200) continue
        zones.push({ name: type || z, temp: Math.round(temp * 10) / 10 })
      } catch { /* skip unreadable zone */ }
    }
  } catch { /* no thermal sysfs */ }
  if (process.platform === 'win32') windowsTemps().forEach((temp, i) => zones.push({ name: `zone ${i}`, temp }))
  // macOS exposes no CPU temperature without root (powermetrics / SMC), so it stays hidden.
  const overall = zones.length ? Math.max(...zones.map(z => z.temp)) : null
  return { overall, zones }
}

// --- GPUs (nvidia-smi) -------------------------------------------------
const SMI_ARGS = [
  '--query-gpu=index,name,temperature.gpu,utilization.gpu,power.draw,memory.used,memory.total',
  '--format=csv,noheader,nounits',
]
let smiPath: string | null = null // the candidate that last worked
// Negative cache: on machines without nvidia-smi every poll would spawn a
// process that fails instantly (ENOENT). After a failure, skip the probe for
// this long — GPU stats appear within 30 s of a driver install instead.
let smiFailedUntil = 0

async function nvidiaSmi(): Promise<string | null> {
  if (Date.now() < smiFailedUntil) return null
  // Prefer the candidate that last worked, but still fall through to the rest
  // if it died (driver update, PATH change) instead of latching onto a dead path.
  const candidates = smiPath ? [smiPath, ...NVIDIA_SMI.filter(c => c !== smiPath)] : NVIDIA_SMI
  for (const cmd of candidates) {
    // Generous timeout: nvidia-smi stalls for seconds while a model unloads.
    const out = await run(cmd, SMI_ARGS, smiPath ? 4000 : 800)
    if (out !== null) { smiPath = cmd; smiFailedUntil = 0; return out.trim() }
  }
  // Only negative-cache boxes where it never worked; a known-good smi that
  // hiccups (model unload) is retried on the next poll.
  if (!smiPath) smiFailedUntil = Date.now() + 30_000
  return null
}

/** Apple / other macOS GPUs via ioreg; no temperature or power without root. */
async function macGpus(): Promise<GpuStat[]> {
  const out = await run('ioreg', ['-r', '-d', '1', '-c', 'IOAccelerator'])
  return (out ? parseIoreg(out) : []).map((g, index) => ({
    index, name: g.name, temp: null, util: g.util, powerW: null, memUsedMb: g.memUsedMb, memTotalMb: null, vendor: 'apple' as const,
  }))
}

// --- AMD GPUs (Linux, amdgpu sysfs) -------------------------------------
// Parsers live in ./platform (pure, unit-tested); this gathers the raw files.

/** Cached `lspci -nn` output for AMD model names; undefined = not tried yet. */
let lspciOut: string | null | undefined
async function lspciOutput(): Promise<string | null> {
  if (lspciOut === undefined) lspciOut = await run('lspci', ['-nn'], 2000)
  return lspciOut
}

function readOrTrim(path: string): string | null {
  try { return readFileSync(path, 'utf8').trim() } catch { return null }
}

async function sampleAmdGpus(): Promise<GpuStat[]> {
  if (process.platform !== 'linux') return []
  let cards: string[]
  try {
    cards = readdirSync('/sys/class/drm')
      .filter(c => /^card\d+$/.test(c))
      .sort((a, b) => Number(a.slice(4)) - Number(b.slice(4)))
  } catch { return [] } // no drm sysfs (container without GPU passthrough etc.)

  const lspci = await lspciOutput()
  const gpus: GpuStat[] = []
  for (const card of cards) {
    const base = `/sys/class/drm/${card}/device`
    const uevent = readOrTrim(`${base}/uevent`)
    if (!uevent || !/\bDRIVER=amdgpu\b/.test(uevent)) continue // skip non-AMD devices
    // PCI address (from the device symlink) for the lspci model name.
    let pci: string | null = null
    try { pci = readlinkSync(base).split('/').pop() ?? null } catch { /* naming only */ }
    const temps: string[] = []
    try {
      for (const hw of readdirSync(`${base}/hwmon`)) {
        for (const f of readdirSync(`${base}/hwmon/${hw}`)) {
          if (/^temp\d+_input$/.test(f)) {
            const v = readOrTrim(`${base}/hwmon/${hw}/${f}`)
            if (v != null) temps.push(v)
          }
        }
      }
    } catch { /* no hwmon sensors */ }
    const fig = parseAmdSysfs({
      busy: readOrTrim(`${base}/gpu_busy_percent`),
      used: readOrTrim(`${base}/mem_info_vram_used`),
      total: readOrTrim(`${base}/mem_info_vram_total`),
      temps,
      power: readOrTrim(`${base}/current_power1`) ?? readOrTrim(`${base}/power1_average`),
    })
    const name = (pci != null && lspci != null ? parseLspciName(lspci, pci) : null) ?? `AMD GPU (${card})`
    gpus.push({
      index: gpus.length, name, vendor: 'amd',
      temp: fig.temp, util: fig.util, powerW: fig.powerW,
      memUsedMb: fig.memUsedMb, memTotalMb: fig.memTotalMb,
    })
  }
  return gpus
}

// Last good nvidia reading, served briefly if smi fails transiently.
let lastNvidia: { at: number; gpus: GpuStat[] } | null = null
const NVIDIA_STALE_MS = 15_000

async function sampleGpus(): Promise<{ gpus: GpuStat[]; gpuError: string | null }> {
  const out = await nvidiaSmi()
  if (out === null && smiPath && lastNvidia && Date.now() - lastNvidia.at < NVIDIA_STALE_MS) {
    return { gpus: lastNvidia.gpus, gpuError: null }
  }
  if (out !== null && out.length > 0) {
    const gpus: GpuStat[] = []
    for (const line of out.split('\n')) {
      const [index, name, temp, util, power, memUsed, memTotal] = line.split(',').map(s => s.trim())
      const num = (s: string) => { const n = Number(s); return Number.isFinite(n) ? n : null }
      gpus.push({
        index: num(index) ?? 0,
        name,
        temp: num(temp),
        util: num(util),
        powerW: num(power),
        memUsedMb: num(memUsed),
        memTotalMb: num(memTotal),
        vendor: 'nvidia',
      })
    }
    lastNvidia = { at: Date.now(), gpus }
    return { gpus, gpuError: null }
  }
  if (process.platform === 'darwin') return { gpus: await macGpus(), gpuError: null }
  if (process.platform === 'linux') {
    const amd = await sampleAmdGpus()
    if (amd.length > 0) return { gpus: amd, gpuError: null }
  }
  return { gpus: [], gpuError: null }
}

async function sample(): Promise<HwData> {
  const errors: string[] = []
  let cpu: CpuStat | undefined, mem: MemStat | undefined
  let temp: TempStat | undefined
  let gpus: GpuStat[] = [], gpuError: string | null = null
  try { cpu = sampleCpu() } catch (e) { errors.push(`cpu: ${(e as Error).message}`) }
  try { mem = await sampleMem() } catch (e) { errors.push(`mem: ${(e as Error).message}`) }
  try { temp = await sampleTemp() } catch (e) { errors.push(`temp: ${(e as Error).message}`) }
  try { ({ gpus, gpuError } = await sampleGpus()) } catch (e) { gpuError = (e as Error).message }
  return {
    ok: true,
    ts: Date.now(),
    cpu: cpu ?? { total: 0, cores: [], model: null },
    mem: mem ?? { totalKb: 0, availKb: 0, usedKb: 0, usedPct: 0 },
    temp: temp ?? { overall: null, zones: [] },
    gpus,
    gpuError,
    errors,
  }
}

// Every open view polls every 0.5 s (the header widget in each mounted
// session plus the Hardware tab). Share one in-flight/recent sample so N
// viewers cost one read and the CPU deltas span a real interval. The in-flight
// promise is served to everyone until it settles AND the TTL has passed since
// it settled — a slow sample (nvidia-smi can take up to its 800 ms timeout)
// must not spawn a second overlapping sampler.
const SAMPLE_TTL_MS = 400
let last: { at: number; data: Promise<HwData>; done: boolean } | null = null
function sharedSample(): Promise<HwData> {
  if (last && (!last.done || Date.now() - last.at <= SAMPLE_TTL_MS)) return last.data
  const entry: { at: number; data: Promise<HwData>; done: boolean } = { at: Date.now(), data: null as unknown as Promise<HwData>, done: false }
  entry.data = sample().finally(() => { entry.done = true; entry.at = Date.now() })
  last = entry
  return entry.data
}

// --- HTTP wiring -------------------------------------------------------
const DATA_ENDPOINT = '/plugins/dsh-vitals/data'

/** Plugin config (bundle entry). */
export interface VitalsConfig {
  /**
   * Extra Host headers to accept besides loopback names and IP literals — e.g.
   * a reverse-proxy domain you serve the dsh web GUI under. Hosts that are IP
   * literals or `localhost` are always accepted; anything else must be listed
   * here (DNS-rebinding guard, see hostAllowed).
   */
  allowedHosts?: string[]
}

/**
 * DNS-rebinding guard for the data route. An attacker page can resolve
 * attacker.com to 127.0.0.1 so the victim's fetch looks same-origin — but the
 * Host header still reads attacker.com. Accept only:
 *   - IP literals (a cross-origin page cannot make the browser send an
 *     arbitrary IP as Host for its fetch),
 *   - `localhost` / `*.localhost`,
 *   - hosts explicitly listed in config.allowedHosts.
 * Combined with the sec-fetch-site check this closes the rebinding path while
 * keeping LAN/tailscale-IP access working.
 */
function hostAllowed(req: Pick<IncomingMessage, 'headers'>, allowed: readonly string[]): boolean {
  const raw = req.headers.host
  if (typeof raw !== 'string' || raw === '') return false
  let host: string
  try { host = new URL(`http://${raw}`).hostname } catch { return false }
  if (host.startsWith('[')) return true // IPv6 literal (URL keeps the brackets)
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true // IPv4 literal
  if (host === 'localhost' || host.endsWith('.localhost')) return true
  return allowed.includes(host)
}

function send(res: ServerResponse, code: number, body: string): void {
  res.writeHead(code, {
    'content-type': 'application/json',
    'cache-control': 'no-store',
  })
  res.end(body)
}

export function apply(ctx: Context, config?: VitalsConfig): void {
  const allowedHosts = Array.isArray(config?.allowedHosts) ? config.allowedHosts : []
  // webServer routes sit outside the /api trust fence, so enforce it here:
  // reject cross-site (CSRF / tabnabbing) and rebinding Host headers, and
  // non-GET methods.
  ctx.effect(() => {
    const dispose = ctx.webServer.register({
      kind: 'exact',
      path: DATA_ENDPOINT,
      handler: async (req, res) => {
        if (req.headers['sec-fetch-site'] === 'cross-site' || !hostAllowed(req, allowedHosts)) { send(res, 403, JSON.stringify({ ok: false, error: 'forbidden' })); return }
        if (req.method !== 'GET' && req.method !== 'HEAD') { send(res, 405, JSON.stringify({ ok: false, error: 'method not allowed' })); return }
        let body: string
        try {
          body = JSON.stringify(await sharedSample())
        } catch (e) {
          // sample() guards every subsystem, but a rejection must still answer
          // the request — an unanswered async handler would hang the connection.
          send(res, 500, JSON.stringify({ ok: false, error: (e as Error).message }))
          return
        }
        if (req.method === 'HEAD') { send(res, 200, ''); return } // headers only, no body
        send(res, 200, body)
      },
    })
    return () => { dispose() }
  }, 'vitals: /plugins/dsh-vitals/data')
}
