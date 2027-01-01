// Shared client-side data store (single source of polling for every view).
//
// One module-level loop serves every subscriber through useSyncExternalStore,
// polling only while at least one view is mounted, and the smoothing history
// is computed once here (see ./smoothing) — N open views cost one request and
// show the same sparkline.

import { useSyncExternalStore } from 'react'
import type { HwData } from '../../shared/wire'
import { DATA_URL, POLL_MS } from './constants'
import { createSmoother } from './smoothing'
import type { HardwareState } from './types'

export type { HardwareState }

let state: HardwareState = { data: null, err: null, history: [], corePcts: [] }
const smoother = createSmoother()
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | null = null
let subs = 0
let inFlight = false

function publish(next: Partial<HardwareState>): void {
  state = { ...state, ...next }
  for (const cb of listeners) cb()
}

async function poll(): Promise<void> {
  if (inFlight) return // a slow response must not stack requests (host dedupes too)
  inFlight = true
  try {
    const res = await fetch(DATA_URL, { headers: { accept: 'application/json' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = (await res.json()) as HwData
    publish({ data: json, err: null, ...smoother.push(json, state.history) })
  } catch (e) {
    publish({ err: (e as Error).message }) // keep last data; views show a stale banner
  } finally {
    inFlight = false
  }
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb)
  subs += 1
  if (timer === null) {
    timer = setInterval(() => { void poll() }, POLL_MS)
    void poll()
  }
  return () => {
    listeners.delete(cb)
    subs -= 1
    if (subs === 0 && timer !== null) { clearInterval(timer); timer = null }
  }
}

/** Poll immediately (Retry button); history is kept, like a remount-free retry. */
export function retryHardware(): void { void poll() }

/** Live hardware state, shared by every mounted view. */
export function useHardwareData(): HardwareState {
  // Third arg = server snapshot: identical here, but required by
  // useSyncExternalStore if this bundle is ever rendered server-side.
  return useSyncExternalStore(subscribe, () => state, () => state)
}
