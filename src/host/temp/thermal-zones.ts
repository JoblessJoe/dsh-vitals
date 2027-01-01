import { readdirSync, readFileSync } from 'node:fs'

export interface TempZone { name: string; temp: number }

function readZone(z: string): TempZone | null {
  try {
    const type = readFileSync(`/sys/class/thermal/${z}/type`, 'utf8').trim()
    const raw = Number(readFileSync(`/sys/class/thermal/${z}/temp`, 'utf8').trim())
    if (!Number.isFinite(raw)) return null
    // The kernel's thermal sysfs ABI (Documentation/ABI/testing/sysfs-class-thermal)
    // documents this file as always millidegree Celsius — no heuristic needed.
    const temp = raw / 1000
    if (temp < 0 || temp > 200) return null
    return { name: type || z, temp: Math.round(temp * 10) / 10 }
  } catch {
    return null // skip unreadable zone
  }
}

/** Linux /sys/class/thermal zones; empty when the sysfs tree is absent. */
export function readThermalZones(): TempZone[] {
  const zones: TempZone[] = []
  try {
    for (const z of readdirSync('/sys/class/thermal')) {
      if (!z.startsWith('thermal_zone')) continue
      const zone = readZone(z)
      if (zone) zones.push(zone)
    }
  } catch { /* no thermal sysfs */ }
  return zones
}
