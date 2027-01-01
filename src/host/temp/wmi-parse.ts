// Parsing for the Windows WMI thermal-zone reader (pure, unit-tested).

/** Celsius readings from the PowerShell one-liner's output (one value per line). */
export function parseWmiTemps(out: string): number[] {
  return out.split(/\r?\n/)
    .map(s => Number(s.trim()))
    .filter(n => Number.isFinite(n) && n > 0)
    .map(dk => Math.round((dk / 10 - 273.15) * 10) / 10)
    .filter(c => c > 0 && c < 150)
}
