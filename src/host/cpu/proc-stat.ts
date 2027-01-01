// /proc/stat parsing (Linux CPU). Pure, so tests exercise it without the host.
// A /proc/stat "cpu" line: cpu user nice system idle iowait irq softirq steal
// ... — jiffies are absolute since boot; load = 1 - dIdle/dTotal across all fields.

export interface StatSample { cores: number[][] } // [core][user,nice,system,idle,iowait,irq,softirq,steal]

export function parseStat(raw: string): StatSample {
  const cores: number[][] = []
  for (const line of raw.split('\n')) {
    if (!line.startsWith('cpu')) break
    const f = line.trim().split(/\s+/).slice(1).map(Number)
    if (f.some(Number.isNaN)) continue
    cores.push(f)
  }
  return { cores }
}

/** Busy % between two jiffies snapshots; clamped to 0-100, 0 when no delta. */
export function pct(prev: number[], now: number[]): number {
  const dTotal = now.reduce((a, b, i) => a + (b - (prev[i] ?? b)), 0)
  const idle = (now[3] ?? 0) - (prev[3] ?? now[3] ?? 0)
  if (dTotal <= 0) return 0
  return Math.max(0, Math.min(100, (1 - idle / dTotal) * 100))
}
