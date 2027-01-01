// GPU nicknames: localStorage rehydration, corrupted storage, removal
import assert from 'node:assert/strict'
import { boot, findView, settle } from '../harness.ts'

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
