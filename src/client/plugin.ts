// Browser half plugin: register the dictionary, the full `Hardware` view next
// to Chat/Trajectory, and the mini CPU/GPU widget in the session header.

import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
// Carries the Context augmentation that types `ctx.slots` (SlotRegistry).
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import { en, zh } from './locales'
import type {} from './locale-types'
import { HardwareBody } from './views/hardware-body'
import { HeaderVitals } from './views/header-vitals'
import { registerUpdateNotice } from 'dsh-update-kit'

/** This plugin's identity: the view id and the header-utility id. */
const HARDWARE_ID = 'dsh-vitals'

export const inject = ['slots', 'locale', 'remote', 'remote:pluginManager']

export function apply(ctx: ClientContext): void {
  ctx.effect(() => registerUpdateNotice(ctx, 'dsh-vitals'), 'dsh-vitals: update notice')
  const t = ctx.locale.bind('hardwareMonitor')

  ctx.effect(() => ctx.locale.register('hardwareMonitor', { zh, en }), 'dsh-vitals: dictionaries')

  // Full-size main-panel tab, next to Chat/Trajectory — same
  // 'conversation.view' slot those two register on (ui-chat's/ui-trajectory's
  // own apply.ts). No `inject` needed: HardwareBody reads only `t`, not
  // anything session-scoped, so the per-session render is just the same
  // global live view every other surface here already shows.
  ctx.effect(
    () => ctx.slots.inject('conversation.view', () =>
      ctx.slots.register({ name: 'conversation.view', id: HARDWARE_ID, order: 20, locale: 'hardwareMonitor', label: () => t('tab.title') }, HardwareBody)),
    'dsh-vitals: conversation tab',
  )

  // Mini view in the session header (top bar, next to "⋯"): CPU + GPU load at
  // a glance; clicking it switches to the Hardware view above.
  ctx.effect(
    () => ctx.slots.inject('conversation.session.header.utilities', () =>
      ctx.slots.register({
        name: 'conversation.session.header.utilities',
        id: HARDWARE_ID,
        order: -20,
        locale: 'hardwareMonitor',
      }, HeaderVitals)),
    'dsh-vitals: header mini view',
  )
}
