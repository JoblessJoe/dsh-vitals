// Shared client-side data store (single source of polling for every view).
//
// Before this, each mounted view (header mini widget + Hardware tab) ran its
// own 500 ms fetch AND its own smoothing history, so N open views meant N
// requests and inconsistent sparklines. Now one module-level loop serves every
// subscriber through useSyncExternalStore, polling only while at least one
// view is mounted, and the smoothing history is computed once here.

import { useSyncExternalStore } from 'react'
import type { HwData } from '../shared/wire'

const DATA_URL = '/plugins/dsh-vitals/data'
const HISTORY = 120
const POLL_MS = 500

// A raw 0.5s sample swings a lot (single-core bursts, scheduler noise); average
// the last ~10s of samples so the headline number and per-core bars settle
// instead of jumping every poll. The sparkline plots this same smoothed series.
const AVG_SAMPLES = Math.round(10_000 / POLL_MS)

export interface HardwareState {
  data: HwData | null
  /** Last fetch failure; data (if any) is stale while this is set. */
  err: string | null
  /** Smoothed overall CPU %, oldest → newest. */
  history: number[]
  /** Smoothed per-core %. */
  corePcts: number[]
}

const avg = (xs: readonly number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

let state: HardwareState = { data: null, err: null, history: [], corePcts: [] }
let totalHist: number[] = []
let coreHist: number[][] = []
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

    totalHist = [...totalHist.slice(-(HISTORY - 1)), json.cpu.total]
    const history = [...state.history.slice(-(HISTORY - 1)), avg(totalHist.slice(-AVG_SAMPLES))]
    coreHist = [...coreHist.slice(-(AVG_SAMPLES - 1)), json.cpu.cores]
    const corePcts = json.cpu.cores.map((_, i) => avg(coreHist.map(snap => snap[i] ?? 0)))

    publish({ data: json, err: null, history, corePcts })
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