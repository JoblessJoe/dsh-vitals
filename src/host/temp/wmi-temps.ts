// Windows CPU temperature. MSAcpi_ThermalZoneTemperature reports tenths of a
// kelvin. Many boards don't expose it, or only to admins, so a failure turns
// the reader off for good. Spawning PowerShell costs ~0.5 s, so the poll path
// never waits on it: it returns the last reading and refreshes in the
// background every 10 s.

import { run } from '../exec'
import { parseWmiTemps } from './wmi-parse'

const WMI_TEMP = ['-NoProfile', '-NonInteractive', '-Command',
  'Get-CimInstance -Namespace root/wmi -ClassName MSAcpi_ThermalZoneTemperature | ForEach-Object { $_.CurrentTemperature }']
let winTemps: number[] = []
let winTempAt = 0
let winTempOff = false
let winTempBusy = false

/** Last known Windows thermal-zone temps (°C); kicks a background refresh when stale. */
export function windowsTemps(): number[] {
  if (!winTempOff && !winTempBusy && Date.now() - winTempAt > 10_000) {
    winTempBusy = true
    void run('powershell.exe', WMI_TEMP, 5000).then(out => {
      const temps = out ? parseWmiTemps(out) : []
      if (temps.length === 0) winTempOff = true
      winTemps = temps
      winTempAt = Date.now()
      winTempBusy = false
    })
  }
  return winTemps
}
