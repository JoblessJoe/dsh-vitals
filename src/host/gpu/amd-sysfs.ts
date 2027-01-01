// AMD GPUs (Linux sysfs, amdgpu driver). No AMD equivalent of nvidia-smi that
// is guaranteed installed; the amdgpu driver's sysfs nodes are, though (same
// ones `radeontop`/btop read):
//   gpu_busy_percent, mem_info_vram_used/_total (bytes),
//   hwmon/temp*_input (millidegrees C), power1_average / current_power1 (µW).
// amd-gpu.ts gathers the raw file contents; parsing lives here so tests can
// run it on Linux boxes without AMD hardware.

export interface AmdSysfsRaw {
  busy: string | null       // gpu_busy_percent
  used: string | null       // mem_info_vram_used, bytes
  total: string | null      // mem_info_vram_total, bytes
  temps: string[]           // hwmon/temp*_input, millidegrees C
  power: string | null      // current_power1 ?? power1_average, µW
}

export interface AmdFigures {
  util: number | null; memUsedMb: number | null; memTotalMb: number | null
  temp: number | null; powerW: number | null
}

const num = (s: string | null): number | null => {
  if (s == null) return null
  const n = Number(s.trim())
  return Number.isFinite(n) ? n : null
}

/**
 * Hottest sensor in °C (several per card: edge/junction/mem — the hottest is
 * the one users mean by "GPU temp"). Sanity range like the thermal-zone
 * reader: 0-200°C.
 */
function hottestDegrees(temps: string[]): number | null {
  let temp: number | null = null
  for (const s of temps) {
    const c = num(s)
    if (c == null) continue
    const deg = c / 1000
    if (deg >= 0 && deg <= 200 && (temp == null || deg > temp)) temp = deg
  }
  return temp
}

/** Parse raw amdgpu sysfs readings into wire figures; missing nodes → null. */
export function parseAmdSysfs(raw: AmdSysfsRaw): AmdFigures {
  const busy = num(raw.busy)
  const used = num(raw.used)
  const total = num(raw.total)
  const temp = hottestDegrees(raw.temps)
  const uw = num(raw.power)
  return {
    util: busy != null && busy >= 0 && busy <= 100 ? busy : null,
    memUsedMb: used != null && used >= 0 ? Math.round(used / 1024 / 1024) : null,
    memTotalMb: total != null && total > 0 ? Math.round(total / 1024 / 1024) : null,
    temp: temp != null ? Math.round(temp * 10) / 10 : null,
    powerW: uw != null && uw >= 0 ? Math.round((uw / 1_000_000) * 10) / 10 : null,
  }
}
