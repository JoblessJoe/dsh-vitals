// Hardware tab: wire data render, rename flow, error/stale/retry states
import assert from 'node:assert/strict'
import { boot, findView, settle, fakeData } from '../harness.ts'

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
