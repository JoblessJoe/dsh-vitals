import type { GpuStat } from '../../shared/wire'

const num = (s: string): number | null => { const n = Number(s); return Number.isFinite(n) ? n : null }

/** Parse nvidia-smi's csv,noheader,nounits output (one line per GPU). */
export function parseNvidiaCsv(out: string): GpuStat[] {
  return out.split('\n').map(line => {
    const [index, name, temp, util, power, memUsed, memTotal] = line.split(',').map(s => s.trim())
    return {
      index: num(index) ?? 0,
      name,
      temp: num(temp),
      util: num(util),
      powerW: num(power),
      memUsedMb: num(memUsed),
      memTotalMb: num(memTotal),
      vendor: 'nvidia' as const,
    }
  })
}
