import type { HwData } from '../../shared/wire'
import { AVG_SAMPLES, HISTORY } from './constants'

const avg = (xs: readonly number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

/** Rolling raw samples plus the smoothed series derived from them. */
export function createSmoother() {
  let totalHist: number[] = []
  let coreHist: number[][] = []
  return {
    /** Feed one payload; returns the new smoothed history and per-core %. */
    push(json: HwData, prevHistory: readonly number[]) {
      totalHist = [...totalHist.slice(-(HISTORY - 1)), json.cpu.total]
      const history = [...prevHistory.slice(-(HISTORY - 1)), avg(totalHist.slice(-AVG_SAMPLES))]
      coreHist = [...coreHist.slice(-(AVG_SAMPLES - 1)), json.cpu.cores]
      const corePcts = json.cpu.cores.map((_, i) => avg(coreHist.map(snap => snap[i] ?? 0)))
      return { history, corePcts }
    },
  }
}
