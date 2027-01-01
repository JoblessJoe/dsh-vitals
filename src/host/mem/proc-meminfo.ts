import { readFileSync } from 'node:fs'

/** Total and available kB from Linux /proc/meminfo; throws when unreadable. */
export function readProcMeminfo(): { totalKb: number | null; availKb: number | null } {
  const g: Record<string, number> = {}
  for (const line of readFileSync('/proc/meminfo', 'utf8').split('\n')) {
    const m = line.match(/^(\w+):\s+(\d+)\s*kB/)
    if (m) g[m[1]] = Number(m[2])
  }
  // MemAvailable is the right figure; the fallback is the classic free+buffers+cached
  // estimate — but only when MemFree is actually present (a missing MemAvailable
  // with missing MemFree would otherwise report avail=0, i.e. 100% used).
  const availKb = g.MemAvailable ?? (g.MemFree != null ? g.MemFree + (g.Buffers ?? 0) + (g.Cached ?? 0) : null)
  return { totalKb: g.MemTotal ?? null, availKb }
}
