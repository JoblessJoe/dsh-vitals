import type { TempStat } from '../../shared/wire'
import { readThermalZones } from './thermal-zones'
import { windowsTemps } from './wmi-temps'

export async function sampleTemp(): Promise<TempStat> {
  const zones = readThermalZones()
  if (process.platform === 'win32') windowsTemps().forEach((temp, i) => zones.push({ name: `zone ${i}`, temp }))
  // macOS exposes no CPU temperature without root (powermetrics / SMC), so it stays hidden.
  const overall = zones.length ? Math.max(...zones.map(z => z.temp)) : null
  return { overall, zones }
}
