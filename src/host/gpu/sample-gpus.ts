import type { GpuStat } from '../../shared/wire'
import { sampleAmdGpus } from './amd-gpu'
import { sampleAppleGpus } from './apple-gpu'
import { parseNvidiaCsv } from './nvidia-csv'
import { nvidiaSmi, smiEverWorked } from './nvidia-smi'

// Last good nvidia reading, served briefly if smi fails transiently.
let lastNvidia: { at: number; gpus: GpuStat[] } | null = null
const NVIDIA_STALE_MS = 15_000

export async function sampleGpus(): Promise<{ gpus: GpuStat[]; gpuError: string | null }> {
  const out = await nvidiaSmi()
  if (out === null && smiEverWorked() && lastNvidia && Date.now() - lastNvidia.at < NVIDIA_STALE_MS) {
    return { gpus: lastNvidia.gpus, gpuError: null }
  }
  if (out !== null && out.length > 0) {
    const gpus = parseNvidiaCsv(out)
    lastNvidia = { at: Date.now(), gpus }
    return { gpus, gpuError: null }
  }
  if (process.platform === 'darwin') return { gpus: await sampleAppleGpus(), gpuError: null }
  if (process.platform === 'linux') {
    const amd = await sampleAmdGpus()
    if (amd.length > 0) return { gpus: amd, gpuError: null }
  }
  return { gpus: [], gpuError: null }
}
