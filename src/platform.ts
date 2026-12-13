// Non-Linux readers: macOS memory + Apple GPU (vm_stat / ioreg), Windows CPU
// temperature (WMI) and the nvidia-smi.exe fallback path. Linux keeps its
// /proc + /sys readers in index.ts; everything here is only reached on darwin
// or win32. Parsers are pure and exported so test/platform.test.ts can check
// them against captured output without the real OS.

import { execFile } from 'node:child_process'

/** Run a fixed command (no shell), resolve stdout or null on any failure. */
export function run(cmd: string, args: string[], timeout = 1500): Promise<string | null> {
  return new Promise(resolve => {
    execFile(cmd, args, { timeout, windowsHide: true }, (err, stdout) => {
      resolve(err ? null : String(stdout))
    })
  })
}

// --- macOS memory ------------------------------------------------------
// os.freemem() on macOS is only "Pages free", so cached files look like used
// memory and the bar sits near 100%. Available = free + inactive + speculative
// pages (vm_stat's "free" excludes speculative). Purgeable pages are left out:
// they already sit in the active/inactive counts.

/** Available bytes from `vm_stat` output, or null if it doesn't parse. */
export function parseVmStat(out: string): number | null {
  const page = Number(out.match(/page size of (\d+) bytes/)?.[1])
  if (!Number.isFinite(page) || page <= 0) return null
  const pages = (key: string): number => Number(out.match(new RegExp(`^${key}:\\s+(\\d+)`, 'm'))?.[1] ?? 0)
  const avail = pages('Pages free') + pages('Pages inactive') + pages('Pages speculative')
  return avail > 0 ? avail * page : null
}

// --- macOS GPU (Apple Silicon and Intel/AMD Macs) ----------------------
export interface MacGpu { name: string; util: number | null; memUsedMb: number | null }

// ponytail: regex over `ioreg -r -d 1 -c IOAccelerator` text, not a plist
// parser. Each accelerator is one `+-o` block; keys we need are flat. Swap to
// `ioreg -a` + a plist parser if Apple changes the text layout.
/** One entry per IOAccelerator block that reports a utilisation figure. */
export function parseIoreg(out: string): MacGpu[] {
  const gpus: MacGpu[] = []
  for (const block of out.split(/^\+-o /m).slice(1)) {
    const util = block.match(/"Device Utilization %"=(\d+)/)
    if (!util) continue
    const model = block.match(/"model"\s*=\s*"([^"]+)"/)?.[1] ?? block.match(/^(\S+)/)?.[1] ?? 'GPU'
    const used = block.match(/"In use system memory"=(\d+)/)
    gpus.push({
      name: model,
      util: Number(util[1]),
      memUsedMb: used ? Math.round(Number(used[1]) / 1024 / 1024) : null,
    })
  }
  return gpus
}

// --- Windows CPU temperature -------------------------------------------
// MSAcpi_ThermalZoneTemperature reports tenths of a kelvin. Many boards don't
// expose it, or only to admins, so a failure turns the reader off for good.
// Spawning PowerShell costs ~0.5 s, so the poll path never waits on it: it
// returns the last reading and refreshes in the background every 10 s.

/** Celsius readings from the PowerShell one-liner's output (one value per line). */
export function parseWmiTemps(out: string): number[] {
  return out.split(/\r?\n/)
    .map(s => Number(s.trim()))
    .filter(n => Number.isFinite(n) && n > 0)
    .map(dk => Math.round((dk / 10 - 273.15) * 10) / 10)
    .filter(c => c > 0 && c < 150)
}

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

// --- /proc/stat parsing (Linux CPU) -------------------------------------
// Pure parsing kept here (not index.ts) so test/platform.test.ts can exercise
// it without booting the host half. A /proc/stat "cpu" line:
// cpu user nice system idle iowait irq softirq steal ... — jiffies are
// absolute since boot; load = 1 - dIdle/dTotal across all fields.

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

// --- AMD GPUs (Linux sysfs, amdgpu driver) ------------------------------
// No AMD equivalent of nvidia-smi that is guaranteed installed; the amdgpu
// driver's sysfs nodes are, though (same ones `radeontop`/btop read):
//   gpu_busy_percent, mem_info_vram_used/_total (bytes),
//   hwmon/temp*_input (millidegrees C), power1_average / current_power1 (µW).
// The host half gathers the raw file contents; parsing lives here so tests can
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

/** Parse raw amdgpu sysfs readings into wire figures; missing nodes → null. */
export function parseAmdSysfs(raw: AmdSysfsRaw): AmdFigures {
  const num = (s: string | null): number | null => {
    if (s == null) return null
    const n = Number(s.trim())
    return Number.isFinite(n) ? n : null
  }
  const busy = num(raw.busy)
  const used = num(raw.used)
  const total = num(raw.total)
  // Several sensors per card (edge/junction/mem); the hottest is the one users
  // mean by "GPU temp". Sanity range like the thermal-zone reader: 0-200°C.
  let temp: number | null = null
  for (const s of raw.temps) {
    const c = num(s)
    if (c == null) continue
    const deg = c / 1000
    if (deg >= 0 && deg <= 200 && (temp == null || deg > temp)) temp = deg
  }
  const uw = num(raw.power)
  return {
    util: busy != null && busy >= 0 && busy <= 100 ? busy : null,
    memUsedMb: used != null && used >= 0 ? Math.round(used / 1024 / 1024) : null,
    memTotalMb: total != null && total > 0 ? Math.round(total / 1024 / 1024) : null,
    temp: temp != null ? Math.round(temp * 10) / 10 : null,
    powerW: uw != null && uw >= 0 ? Math.round((uw / 1_000_000) * 10) / 10 : null,
  }
}

/**
 * Model name for one PCI device from `lspci -nn` output, or null. Lines look
 * like:
 *   01:00.0 VGA compatible controller [0300]: Advanced Micro Devices, Inc.
 *   [AMD/ATI] Navi 21 [Radeon RX 6800/6800 XT / 6900 XTX] [1002:73bf]
 * `pciAddr` may carry the domain prefix (0000:01:00.0) or not.
 */
export function parseLspciName(out: string, pciAddr: string): string | null {
  const short = pciAddr.replace(/^[0-9a-fA-F]{4}:/, '')
  for (const line of out.split('\n')) {
    if (!line.startsWith(`${short} `)) continue
    const start = line.indexOf(']: ')
    if (start < 0) continue
    let name = line.slice(start + 3)
    const tail = name.lastIndexOf(' [') // strip the trailing [vendor:device] id
    if (tail > 0) name = name.slice(0, tail)
    return name.trim() || null
  }
  return null
}

// --- nvidia-smi location -----------------------------------------------
/** Where to look for nvidia-smi: PATH first, then the classic Windows install dir. */
export const NVIDIA_SMI = process.platform === 'win32'
  ? ['nvidia-smi', 'C:\\Program Files\\NVIDIA Corporation\\NVSMI\\nvidia-smi.exe']
  : ['nvidia-smi']
