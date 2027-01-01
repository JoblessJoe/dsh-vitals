import type { CpuStat, GpuStat, HwData, MemStat, TempStat } from '../../shared/wire'
import { sampleCpu } from '../cpu/sample-cpu'
import { sampleGpus } from '../gpu/sample-gpus'
import { sampleMem } from '../mem/sample-mem'
import { sampleTemp } from '../temp/sample-temp'

/** One full reading; each subsystem fails on its own without losing the rest. */
export async function sample(): Promise<HwData> {
  const errors: string[] = []
  let cpu: CpuStat | undefined, mem: MemStat | undefined
  let temp: TempStat | undefined
  let gpus: GpuStat[] = [], gpuError: string | null = null
  try { cpu = sampleCpu() } catch (e) { errors.push(`cpu: ${(e as Error).message}`) }
  try { mem = await sampleMem() } catch (e) { errors.push(`mem: ${(e as Error).message}`) }
  try { temp = await sampleTemp() } catch (e) { errors.push(`temp: ${(e as Error).message}`) }
  try { ({ gpus, gpuError } = await sampleGpus()) } catch (e) { gpuError = (e as Error).message }
  return {
    ok: true,
    ts: Date.now(),
    cpu: cpu ?? { total: 0, cores: [], model: null },
    mem: mem ?? { totalKb: 0, availKb: 0, usedKb: 0, usedPct: 0 },
    temp: temp ?? { overall: null, zones: [] },
    gpus,
    gpuError,
    errors,
  }
}
