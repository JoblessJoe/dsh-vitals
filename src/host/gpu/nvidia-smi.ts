// Locating and running nvidia-smi, with a negative cache for machines without it.

import { run } from '../exec'

/** Where to look for nvidia-smi: PATH first, then the classic Windows install dir. */
export const NVIDIA_SMI = process.platform === 'win32'
  ? ['nvidia-smi', 'C:\\Program Files\\NVIDIA Corporation\\NVSMI\\nvidia-smi.exe']
  : ['nvidia-smi']

const SMI_ARGS = [
  '--query-gpu=index,name,temperature.gpu,utilization.gpu,power.draw,memory.used,memory.total',
  '--format=csv,noheader,nounits',
]
let smiPath: string | null = null // the candidate that last worked
// Negative cache: on machines without nvidia-smi every poll would spawn a
// process that fails instantly (ENOENT). After a failure, skip the probe for
// this long — GPU stats appear within 30 s of a driver install instead.
let smiFailedUntil = 0

/** True once some nvidia-smi candidate has answered. */
export const smiEverWorked = (): boolean => smiPath !== null

export async function nvidiaSmi(): Promise<string | null> {
  if (Date.now() < smiFailedUntil) return null
  // Prefer the candidate that last worked, but still fall through to the rest
  // if it died (driver update, PATH change) instead of latching onto a dead path.
  const candidates = smiPath ? [smiPath, ...NVIDIA_SMI.filter(c => c !== smiPath)] : NVIDIA_SMI
  for (const cmd of candidates) {
    // Generous timeout: nvidia-smi stalls for seconds while a model unloads.
    const out = await run(cmd, SMI_ARGS, smiPath ? 4000 : 800)
    if (out !== null) { smiPath = cmd; smiFailedUntil = 0; return out.trim() }
  }
  // Only negative-cache boxes where it never worked; a known-good smi that
  // hiccups (model unload) is retried on the next poll.
  if (!smiPath) smiFailedUntil = Date.now() + 30_000
  return null
}
