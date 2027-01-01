import type { GpuStat } from '../../shared/wire'
import { run } from '../exec'
import { parseIoreg } from './ioreg'

/** Apple / other macOS GPUs via ioreg; no temperature or power without root. */
export async function sampleAppleGpus(): Promise<GpuStat[]> {
  const out = await run('ioreg', ['-r', '-d', '1', '-c', 'IOAccelerator'])
  return (out ? parseIoreg(out) : []).map((g, index) => ({
    index, name: g.name, temp: null, util: g.util, powerW: null, memUsedMb: g.memUsedMb, memTotalMb: null, vendor: 'apple' as const,
  }))
}
