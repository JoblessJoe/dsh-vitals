import { readFileSync } from 'node:fs'
import type { CpuStat } from '../../shared/wire'
import { cpuModelOnce } from './cpu-model'
import { sampleCpuFromNodeOs } from './node-os-cpu'
import { parseStat, pct, type StatSample } from './proc-stat'

let prevStat: StatSample | null = null

function sampleCpuFromProc(): CpuStat {
  const now = parseStat(readFileSync('/proc/stat', 'utf8'))
  // Readable /proc/stat with no cpu lines (odd kernel/container setup) would
  // silently yield nothing — fall through to the node:os path instead.
  if (now.cores.length === 0) throw new Error('empty /proc/stat')
  const total = pct(prevStat?.cores[0] ?? now.cores[0], now.cores[0])
  const cores = now.cores.slice(1).map((c, i) => pct(prevStat?.cores[i + 1] ?? c, c))
  prevStat = now
  return { total, cores, model: cpuModelOnce() }
}

/**
 * CPU: Linux reads /proc/stat (jiffies deltas, per-core + aggregate); other
 * platforms fall back to node:os cpuTimes() deltas. Either way cores[0] is
 * the first physical core, never the aggregate.
 */
export function sampleCpu(): CpuStat {
  try {
    return sampleCpuFromProc()
  } catch {
    return sampleCpuFromNodeOs()
  }
}
