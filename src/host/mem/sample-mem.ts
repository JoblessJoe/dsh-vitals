import { freemem, totalmem } from 'node:os'
import type { MemStat } from '../../shared/wire'
import { run } from '../exec'
import { readProcMeminfo } from './proc-meminfo'
import { parseVmStat } from './vm-stat'

/** node:os totals; macOS needs vm_stat, Windows' freemem() is already "available". */
async function readNodeOsMemory(): Promise<{ totalKb: number; availKb: number }> {
  const mac = process.platform === 'darwin' ? parseVmStat((await run('vm_stat', [])) ?? '') : null
  return { totalKb: Math.round(totalmem() / 1024), availKb: Math.round((mac ?? freemem()) / 1024) }
}

/** Memory: Linux /proc/meminfo, macOS vm_stat, else node:os total/free. */
export async function sampleMem(): Promise<MemStat> {
  let totalKb: number | null, availKb: number | null
  try {
    ({ totalKb, availKb } = readProcMeminfo())
  } catch {
    ({ totalKb, availKb } = await readNodeOsMemory())
  }
  if (totalKb == null || totalKb <= 0 || availKb == null) {
    return { totalKb: 0, availKb: 0, usedKb: 0, usedPct: 0 }
  }
  const usedKb = Math.max(0, totalKb - availKb)
  const usedPct = Math.min(100, (usedKb / totalKb) * 100)
  return { totalKb, availKb, usedKb, usedPct }
}
