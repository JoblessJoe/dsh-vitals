export const gb = (kb: number): string => (kb / 1024 / 1024).toFixed(1)
export const pct1 = (n: number | null): string => (n == null ? '—' : `${Math.round(n)}%`)
export const n1 = (n: number | null): string => (n == null ? '—' : n.toFixed(1))
export const mb = (mbv: number | null): string => (mbv == null ? '—' : `${Math.round(mbv)} MB`)

// Maps a raw Celsius reading onto the same 0-100 scale barColor() grades,
// so "warn"/"bad" actually land near real CPU warning/throttle points
// (~69°C / ~85°C) instead of only tripping past 110-140°C.
const TEMP_LO = 30, TEMP_HI = 95
export const tempPct = (c: number): number => Math.max(0, Math.min(100, ((c - TEMP_LO) / (TEMP_HI - TEMP_LO)) * 100))
