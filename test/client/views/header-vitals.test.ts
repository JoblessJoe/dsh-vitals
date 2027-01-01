// Header mini widget: click presses the Hardware tab
import assert from 'node:assert/strict'
import { boot, findView, settle } from '../harness.ts'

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
