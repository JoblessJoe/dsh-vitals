// dsh-vitals — host half entry.
//
// Registers a GET-only route on the dsh web server that reports live hardware
// load, polled by the client views (shared store, see src/client/store).
// Reads /proc and /sys (no privileged access) and, when present, `nvidia-smi`
// or the amdgpu sysfs nodes for per-GPU figures. macOS and Windows go through
// node:os plus the readers next to each sampler.
//
// This file only touches the ctx API + Node builtins — no dsh runtime packages.

import type { Context } from '@deepseek-ai/cordis'
// Type-only imports carry the webServer Context merge; erased at build.
import type {} from '@deepseek-ai/dsh-host-webserver'
import type { VitalsConfig } from './config'
import { DATA_ENDPOINT, createDataHandler } from './route/data-handler'
import { registerUpdateHost } from 'dsh-update-kit/host'

export const inject = ['webServer']

export function apply(ctx: Context, config?: VitalsConfig): void {
  ctx.effect(() => registerUpdateHost(ctx), 'dsh-vitals: update restart route')
  const allowedHosts = Array.isArray(config?.allowedHosts) ? config.allowedHosts : []
  ctx.effect(() => {
    const dispose = ctx.webServer.register({
      kind: 'exact',
      path: DATA_ENDPOINT,
      handler: createDataHandler(allowedHosts),
    })
    return () => { dispose() }
  }, 'vitals: /plugins/dsh-vitals/data')
}
