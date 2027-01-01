import type { HwData } from '../../shared/wire'
import { sample } from './sample'

// Every open view polls every 0.5 s (the header widget in each mounted
// session plus the Hardware tab). Share one in-flight/recent sample so N
// viewers cost one read and the CPU deltas span a real interval. The in-flight
// promise is served to everyone until it settles AND the TTL has passed since
// it settled — a slow sample (nvidia-smi can take up to its 800 ms timeout)
// must not spawn a second overlapping sampler.
const SAMPLE_TTL_MS = 400

interface SharedEntry { at: number; data: Promise<HwData>; done: boolean }
let last: SharedEntry | null = null

export function sharedSample(): Promise<HwData> {
  if (last && (!last.done || Date.now() - last.at <= SAMPLE_TTL_MS)) return last.data
  const entry: SharedEntry = { at: Date.now(), data: null as unknown as Promise<HwData>, done: false }
  entry.data = sample().finally(() => { entry.done = true; entry.at = Date.now() })
  last = entry
  return entry.data
}
