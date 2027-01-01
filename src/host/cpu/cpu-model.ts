import { readFileSync } from 'node:fs'
import { cpus } from 'node:os'

let cpuModel: string | null = null

/** CPU model string; Linux /proc/cpuinfo, else node:os. */
export function cpuModelOnce(): string | null {
  if (cpuModel !== null) return cpuModel
  try {
    const m = readFileSync('/proc/cpuinfo', 'utf8').match(/model name\s*:\s*(.+)/)
    if (m) { cpuModel = m[1].trim(); return cpuModel }
  } catch { /* not Linux */ }
  try { cpuModel = cpus()[0]?.model ?? null } catch { cpuModel = null }
  return cpuModel
}
