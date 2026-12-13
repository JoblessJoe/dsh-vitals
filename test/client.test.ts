// Client-bundle integration test: loads the SHIPPED lib/client.js into jsdom
// exactly the way dsh's module loader does (window.__ModuleLoader__.load +
// CJS require shim), calls the real apply() with a fake slot/locale ctx, and
// exercises the registered components against a mocked fetch:
//   - loading → data render from the wire payload
//   - gpuError/errors surfacing in a warning box
//   - fetch failure over existing data → stale banner; total failure → retry UI
//   - GPU nickname: title starts as "GPU 0", click → input → Enter renames,
//     persists to localStorage, rehydrates on a fresh load
//   - store dedupe: two mounted views share ONE fetch per poll tick, and the
//     loop stops when nothing is mounted
//   - mini widget click presses the [role="tab"] labelled like the tab title
//
// Run: node test/client.test.ts   (after `npm run build`)
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'

const BUNDLE = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')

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
function fakeData(over: Record<string, unknown> = {}): unknown {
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

interface Captured { name: string; id: string; order: number; comp: (props: unknown) => unknown }

interface Harness {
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

async function boot(): Promise<Harness> {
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
    assert.deepEqual([...mod.inject], ['slots', 'locale'], 'plugin declares slots+locale inject')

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
const settle = (ms = 30): Promise<void> => new Promise(r => setTimeout(r, ms))

function findView(h: Harness, slot: string): Captured {
  const cap = h.captured.find(c => c.name === slot)
  assert.ok(cap, `component registered on ${slot}`)
  return cap
}

// ============================================================================
// 1. Registration surface + Hardware tab renders wire data + rename flow
// ============================================================================
{
  const h = await boot()
  assert.equal(h.captured.length, 2, 'two views registered (tab + header utility)')
  const tabView = findView(h, 'conversation.view')
  assert.equal(tabView.id, 'dsh-vitals')
  const headerView = findView(h, 'conversation.session.header.utilities')
  assert.equal(headerView.id, 'dsh-vitals')

  // Locale dictionaries registered for both languages.
  assert.ok(h.t('tab.title'), 'locale namespace resolves')
  assert.notEqual(h.t('tab.title'), 'tab.title', 'real dictionary value, not the key')

  const el = await h.render(tabView)

  await h.act(async () => { await settle() })

  const text = el.textContent ?? ''
  assert.match(text, /Test CPU 9000/, 'CPU model shown')
  assert.match(text, /4[012]%/, 'overall CPU % shown')
  assert.match(text, /NVIDIA GeForce RTX 3090/, 'GPU name shown')
  assert.match(text, /210\.5 W|211 W|210 W/, 'GPU power shown')
  assert.match(text, /18000 MB \/ 24576 MB/, 'VRAM shown')

  // GPU 0 card: title is "GPU 0" (no nickname yet).
  const renameButtons = el.querySelectorAll<HTMLButtonElement>(`button[aria-label^="${h.t('gpu.rename')}: "]`)
  assert.equal(renameButtons.length, 2, 'one rename control per GPU')
  assert.match(renameButtons[0]!.textContent ?? '', /GPU 0/, 'title shows GPU 0 before renaming')

  // Click → input → type → Enter → title becomes nickname.
  await h.act(async () => { renameButtons[0]!.click() })
  await h.act(async () => {})
  const input = el.querySelector<HTMLInputElement>(`input[aria-label^="${h.t('gpu.rename')}: "]`)
  assert.ok(input, 'rename input appears')
  const setValue = Object.getOwnPropertyDescriptor(h.window.HTMLInputElement.prototype, 'value')!.set!
  setValue.call(input, 'top pcie slot')
  input!.dispatchEvent(new h.window.Event('input', { bubbles: true }))
  await h.act(async () => {})
  input!.dispatchEvent(new h.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  await h.act(async () => {})

  const after = el.querySelectorAll<HTMLButtonElement>(`button[aria-label^="${h.t('gpu.rename')}: "]`)
  assert.match(after[0]!.textContent ?? '', /top pcie slot/i, 'nickname replaces the title')
  assert.match(after[0]!.textContent ?? '', /GPU 0/, 'GPU 0 index still hinted next to it')
  assert.match(after[1]!.textContent ?? '', /GPU 1/, 'second GPU untouched')
  const stored = JSON.parse(h.window.localStorage.getItem('dsh-vitals.gpu-names') ?? '{}')
  assert.equal(stored['0'], 'top pcie slot', 'persisted to localStorage')

  // Mini widget tooltip carries the nickname too.
  const mini = await h.render(headerView)
  await h.act(async () => { await settle() })
  const miniBtn = mini.querySelector('button[title]')
  assert.ok(miniBtn, 'mini widget rendered')
  assert.match(miniBtn!.getAttribute('title') ?? '', /top pcie slot/i, 'nickname in mini tooltip')

  h.unmountAll()
  h.window.close()
}

// ============================================================================
// 2. Nickname survives a fresh bundle load (localStorage rehydration)
// ============================================================================
{
  const h = await boot()
  h.reload({ '1': 'render card' })
  const el = await h.render(findView(h, 'conversation.view'))
  await h.act(async () => { await settle() })
  assert.match(el.textContent ?? '', /render card/i, 'seeded nickname shown as title')
  assert.match(el.querySelectorAll(`button[aria-label^="${h.t('gpu.rename')}: "]`)[0]!.textContent ?? '', /GPU 0/)
  h.unmountAll()
}

// ============================================================================
// 2b. Corrupted localStorage → boots clean, rename still works afterwards
// ============================================================================
{
  const h = await boot()
  h.window.localStorage.setItem('dsh-vitals.gpu-names', '{{{ not json')
  h.reload()
  const el = await h.render(findView(h, 'conversation.view'))
  await h.act(async () => { await settle() })
  const btns = el.querySelectorAll<HTMLButtonElement>(`button[aria-label^="${h.t('gpu.rename')}: "]`)
  assert.equal(btns.length, 2, 'renders despite corrupted storage')
  assert.match(btns[0]!.textContent ?? '', /GPU 0/)
  // rename works on top of the recovered state
  await h.act(async () => { btns[0]!.click() })
  const input = el.querySelector<HTMLInputElement>(`input[aria-label^="${h.t('gpu.rename')}: "]`)!
  const setValue = Object.getOwnPropertyDescriptor(h.window.HTMLInputElement.prototype, 'value')!.set!
  setValue.call(input, 'fixed')
  input.dispatchEvent(new h.window.Event('input', { bubbles: true }))
  await h.act(async () => {})
  input.dispatchEvent(new h.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  await h.act(async () => {})
  assert.equal(JSON.parse(h.window.localStorage.getItem('dsh-vitals.gpu-names') ?? '{}')['0'], 'fixed')
  h.unmountAll()
}

// ============================================================================
// 2c. Emptying a nickname removes it (title falls back to GPU N, key deleted)
// ============================================================================
{
  const h = await boot()
  h.reload({ '0': 'temp name' })
  const el = await h.render(findView(h, 'conversation.view'))
  await h.act(async () => { await settle() })
  let btns = el.querySelectorAll<HTMLButtonElement>(`button[aria-label^="${h.t('gpu.rename')}: "]`)
  assert.match(btns[0]!.textContent ?? '', /temp name/i)
  await h.act(async () => { btns[0]!.click() })
  const input = el.querySelector<HTMLInputElement>(`input[aria-label^="${h.t('gpu.rename')}: "]`)!
  const setValue = Object.getOwnPropertyDescriptor(h.window.HTMLInputElement.prototype, 'value')!.set!
  setValue.call(input, '   ') // whitespace only → removal
  input.dispatchEvent(new h.window.Event('input', { bubbles: true }))
  await h.act(async () => {})
  input.dispatchEvent(new h.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  await h.act(async () => {})
  btns = el.querySelectorAll<HTMLButtonElement>(`button[aria-label^="${h.t('gpu.rename')}: "]`)
  assert.match(btns[0]!.textContent ?? '', /GPU 0/, 'title falls back to GPU 0')
  assert.doesNotMatch(btns[0]!.textContent ?? '', /temp name/i)
  const stored = JSON.parse(h.window.localStorage.getItem('dsh-vitals.gpu-names') ?? '{}')
  assert.equal(stored['0'], undefined, 'key removed from storage')
  h.unmountAll()
}

// ============================================================================
// 3. gpuError + errors surface; stale banner on fetch failure
// ============================================================================
{
  const h = await boot()
  h.setResponse({ ok: true, status: 200, json: fakeData({ gpuError: 'nvidia-smi: driver error', errors: ['temp: perm'] }) })
  const el = await h.render(findView(h, 'conversation.view'))
  await h.act(async () => { await settle() })
  assert.match(el.textContent ?? '', /nvidia-smi: driver error/, 'gpuError surfaced')
  assert.match(el.textContent ?? '', /temp: perm/, 'sampler errors surfaced')

  // fetch fails now → stale banner over kept data.
  h.setResponse({ throw: new Error('network down') })
  await h.act(async () => { await settle(600) })
  assert.match(el.textContent ?? '', /读取失败|read failed/, 'stale/error banner over old data')
  assert.match(el.textContent ?? '', /Test CPU 9000/, 'last data still rendered')
  h.unmountAll()
}

// ============================================================================
// 3b. Recovery: once the fetch works again, the stale banner clears itself
// ============================================================================
{
  const h = await boot()
  const el = await h.render(findView(h, 'conversation.view'))
  await h.act(async () => { await settle() })
  h.setResponse({ throw: new Error('network down') })
  await h.act(async () => { await settle(600) })
  assert.match(el.textContent ?? '', /显示上次数据|showing last data/, 'stale banner appears')
  h.setResponse({ ok: true, status: 200, json: fakeData() })
  await h.act(async () => { await settle(600) })
  const text = el.textContent ?? ''
  assert.doesNotMatch(text, /显示上次数据|showing last data/, 'banner clears on recovery')
  assert.match(text, /Test CPU 9000/, 'fresh data rendered after recovery')
  h.unmountAll()
}

// ============================================================================
// 4. Total failure before any data → error box + retry recovers
// ============================================================================
{
  const h = await boot()
  h.setResponse({ throw: new Error('ECONNREFUSED') })
  const el = await h.render(findView(h, 'conversation.view'))
  await h.act(async () => { await settle() })
  assert.match(el.textContent ?? '', /读取失败|Read failed|read failed/i, 'error state shown')
  const retry = [...el.querySelectorAll('button')].find(b => /重试|retry/i.test(b.textContent ?? ''))
  assert.ok(retry, 'retry button present')
  h.setResponse({ ok: true, status: 200, json: fakeData() })
  await h.act(async () => { retry!.click() })
  await h.act(async () => { await settle(60) })
  assert.match(el.textContent ?? '', /Test CPU 9000/, 'retry recovers')
  h.unmountAll()
}

// ============================================================================
// 5. Store dedupe: one fetch loop for all views; stops when unmounted
// ============================================================================
{
  const h = await boot()
  await h.render(findView(h, 'conversation.session.header.utilities'))
  await h.render(findView(h, 'conversation.view'))
  const before = h.fetchCalls.length
  await h.act(async () => { await settle(600) })
  const perTick = h.fetchCalls.length - before
  assert.ok(perTick <= 2, `two views share the poll loop (got ${perTick} fetches in ~600ms, expect <=2)`)
  h.unmountAll()
  const quiet = h.fetchCalls.length
  await h.act(async () => { await settle(600) })
  assert.equal(h.fetchCalls.length, quiet, 'polling stops when no view is mounted')
}

// ============================================================================
// 6. Mini widget: click presses the [role="tab"] with the tab title
// ============================================================================
{
  const h = await boot()
  // Simulate dsh's header: a tab strip containing the Hardware tab button.
  const header = h.window.document.createElement('header')
  const tablist = h.window.document.createElement('div')
  tablist.setAttribute('role', 'tablist')
  let tabPressed = false
  const tab = h.window.document.createElement('button')
  tab.setAttribute('role', 'tab')
  tab.textContent = h.t('tab.title')
  tab.addEventListener('click', () => { tabPressed = true })
  tablist.appendChild(tab)
  header.appendChild(tablist)
  h.window.document.body.appendChild(header)

  const el = h.window.document.createElement('div')
  header.appendChild(el)
  const headerView = findView(h, 'conversation.session.header.utilities')
  const React = (await import('react')).default
  const ReactDOMClient = await import('react-dom/client')
  const root = ReactDOMClient.createRoot(el)
  await h.act(() => { root.render(React.createElement(headerView.comp as React.ComponentType<{ t: (k: string) => string }>, { t: h.t })) })
  await h.act(async () => { await settle() })

  const mini = el.querySelector('button[aria-label]') as HTMLButtonElement | null
  assert.ok(mini, 'mini widget rendered')
  await h.act(async () => { mini!.click() })
  assert.ok(tabPressed, 'clicking the mini widget pressed the Hardware tab')
  root.unmount()
}

console.log('client bundle ok')