// Shared harness for the client-bundle tests: loads the SHIPPED lib/client.js
// into jsdom exactly the way dsh's module loader does (window.__ModuleLoader__.load
// + CJS require shim), calls the real apply() with a fake slot/locale ctx, and
// mocks fetch. Needs `npm run build` first (npm test does it).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'

const BUNDLE = readFileSync(new URL('../../lib/client.js', import.meta.url), 'utf8')

// React's dev-mode act() warning fires for useSyncExternalStore flushes that
// happen just after an act() block resolves (store interval ticks). Harmless
// here — filter exactly that message so real errors still surface.
const ACT_NOISE = /not wrapped in act\(/
const realError = console.error
console.error = (...args: unknown[]): void => {
  if (typeof args[0] === 'string' && ACT_NOISE.test(args[0])) return
  realError(...args)
}

// --- fake wire payload ----------------------------------------------------
export function fakeData(over: Record<string, unknown> = {}): unknown {
  return {
    ok: true, ts: Date.now(),
    cpu: { total: 42, cores: [10, 20, 30, 40], model: 'Test CPU 9000' },
    mem: { totalKb: 32_000_000, availKb: 16_000_000, usedKb: 16_000_000, usedPct: 50 },
    temp: { overall: 55, zones: [{ name: 'x86pkg_thermal_throttle', temp: 55 }] },
    gpus: [
      { index: 0, name: 'NVIDIA GeForce RTX 3090', temp: 61, util: 88, powerW: 210.5, memUsedMb: 18000, memTotalMb: 24576, vendor: 'nvidia' },
      { index: 1, name: 'NVIDIA GeForce RTX 2080 Ti', temp: 47, util: 3, powerW: 31.2, memUsedMb: 1024, memTotalMb: 11264, vendor: 'nvidia' },
    ],
    gpuError: null, errors: [],
    ...over,
  }
}

export interface Captured { name: string; id: string; order: number; comp: (props: unknown) => unknown }

export interface Harness {
  window: JSDOM['window']
  act: (cb: () => void | Promise<void>) => Promise<void>
  fetchCalls: { url: string }[]
  setResponse: (r: { ok?: boolean; status?: number; json?: unknown; throw?: Error }) => void
  /** Registered conversation.view + header utility components, by slot name. */
  captured: Captured[]
  /** The locale-bound t() for the hardwareMonitor namespace (real dictionary). */
  t: (key: string) => string
  /** Render a captured component into a fresh div appended to the body. */
  render: (cap: Captured) => Promise<HTMLElement>
  /** Re-run apply() with fresh module state (fresh store/names singletons). */
  reload: (seedNames?: Record<string, string>) => void
  unmountAll: () => void
}

export async function boot(): Promise<Harness> {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'http://127.0.0.1:3080/',
    pretendToBeVisual: true,
    runScripts: 'outside-only',
  })
  const { window } = dom

  // react-dom (loaded in the Node context) expects browser globals — point
  // them at this JSDOM window before importing it.
  ;(globalThis as any).window = window
  ;(globalThis as any).document = window.document
  ;(globalThis as any).self = window
  try { Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true }) } catch { /* node's navigator is fine too */ }

  const React = (await import('react')).default
  const jsxRuntime = await import('react/jsx-runtime')
  const ReactDOMClient = await import('react-dom/client')
  ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
  const act = async (cb: () => void | Promise<void>): Promise<void> => { await React.act(cb) }

  const requireShim = (id: string): unknown => {
    if (id === 'react') return React
    if (id === 'react/jsx-runtime') return jsxRuntime
    throw new Error(`unexpected require: ${id}`)
  }

  const fetchCalls: { url: string }[] = []
  let responder: { ok?: boolean; status?: number; json?: unknown; throw?: Error } = { ok: true, status: 200, json: fakeData() }

  const roots: { unmount: () => void }[] = []
  const captured: Captured[] = []
  let tFn: ((key: string) => string) | null = null

  const loadOnce = (seedNames?: Record<string, string>): void => {
    if (seedNames) window.localStorage.setItem('dsh-vitals.gpu-names', JSON.stringify(seedNames))
    // dsh module-loader contract, then the real apply().
    captured.length = 0
    window.eval('window.__ModuleLoader__ = { load(def) { window.__def = def; } };')
    window.eval(BUNDLE)
    const mod = (window as any).__def.factory(requireShim) as {
      apply: (ctx: unknown) => void
      inject: string[]
    }
    assert.deepEqual([...mod.inject], ['slots', 'locale', 'remote', 'remote:pluginManager'], 'plugin declares slots+locale (+ update-card remote) inject')

    // Locale: register both dictionaries; bind returns a resolver. The plugin
    // registers { zh, en }; resolve zh (the source-of-truth dictionary).
    const dicts: Record<string, Record<string, Record<string, string>>> = {}
    const locale = {
      register: (ns: string, d: Record<string, Record<string, string>>) => { dicts[ns] = d },
      bind: (ns: string) => {
        const resolve = (key: string): string => dicts[ns]?.zh?.[key] ?? key
        if (tFn === null) tFn = resolve
        return resolve
      },
    }
    const slots = {
      inject: (_name: string, factory: () => unknown) => { factory() },
      register: (def: { name: string; id: string; order: number }, comp: (props: unknown) => unknown) => {
        captured.push({ name: def.name, id: def.id, order: def.order, comp })
        return () => {}
      },
    }
    const ctx = { locale, slots, effect: (fn: () => unknown) => { fn(); return { dispose() {} } } }
    mod.apply(ctx)
  }
  loadOnce()

  const h: Harness = {
    window, act, fetchCalls, captured,
    get t() { return tFn! },
    setResponse: (r) => { responder = r },
    render: async (cap) => {
      const el = window.document.createElement('div')
      window.document.body.appendChild(el)
      const root = ReactDOMClient.createRoot(el)
      roots.push(root)
      await act(async () => { root.render(React.createElement(cap.comp as React.ComponentType<{ t: (k: string) => string }>, { t: tFn! })) })
      return el
    },
    reload: (seedNames) => { loadOnce(seedNames) },
    unmountAll: () => { for (const r of roots.splice(0)) r.unmount() },
  }

  // Mocked fetch AFTER loadOnce (store captures fetch lazily per call).
  window.fetch = ((url: string) => {
    fetchCalls.push({ url: String(url) })
    if (responder.throw) return Promise.reject(responder.throw)
    return Promise.resolve({
      ok: responder.ok ?? true,
      status: responder.status ?? 200,
      json: () => Promise.resolve(responder.json),
    })
  }) as unknown as typeof fetch

  return h
}

/** Let the store's first poll + promises settle. */
export const settle = (ms = 30): Promise<void> => new Promise(r => setTimeout(r, ms))

export function findView(h: Harness, slot: string): Captured {
  const cap = h.captured.find(c => c.name === slot)
  assert.ok(cap, `component registered on ${slot}`)
  return cap
}

