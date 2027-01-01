import type { HwData } from '../../shared/wire'

export interface HardwareState {
  data: HwData | null
  /** Last fetch failure; data (if any) is stale while this is set. */
  err: string | null
  /** Smoothed overall CPU %, oldest → newest. */
  history: number[]
  /** Smoothed per-core %. */
  corePcts: number[]
}
