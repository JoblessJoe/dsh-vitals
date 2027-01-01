// Store dedupe: one fetch loop for all views; stops when unmounted
import assert from 'node:assert/strict'
import { boot, findView, settle } from '../harness.ts'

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
