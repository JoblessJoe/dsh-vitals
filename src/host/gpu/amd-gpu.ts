import { readdirSync, readFileSync, readlinkSync } from 'node:fs'
import type { GpuStat } from '../../shared/wire'
import { parseAmdSysfs } from './amd-sysfs'
import { parseLspciName } from './lspci'
import { lspciOutput } from './lspci-output'

function readOrTrim(path: string): string | null {
  try { return readFileSync(path, 'utf8').trim() } catch { return null }
}

/** drm card names (card0, card1, ...) in numeric order; [] without drm sysfs. */
function listDrmCards(): string[] {
  try {
    return readdirSync('/sys/class/drm')
      .filter(c => /^card\d+$/.test(c))
      .sort((a, b) => Number(a.slice(4)) - Number(b.slice(4)))
  } catch { return [] } // no drm sysfs (container without GPU passthrough etc.)
}

function readHwmonTemps(base: string): string[] {
  const temps: string[] = []
  try {
    for (const hw of readdirSync(`${base}/hwmon`)) {
      for (const f of readdirSync(`${base}/hwmon/${hw}`)) {
        if (/^temp\d+_input$/.test(f)) {
          const v = readOrTrim(`${base}/hwmon/${hw}/${f}`)
          if (v != null) temps.push(v)
        }
      }
    }
  } catch { /* no hwmon sensors */ }
  return temps
}

/** PCI address (from the device symlink) for the lspci model name. */
function pciAddress(base: string): string | null {
  try { return readlinkSync(base).split('/').pop() ?? null } catch { return null /* naming only */ }
}

function readAmdCard(card: string, index: number, lspci: string | null): GpuStat | null {
  const base = `/sys/class/drm/${card}/device`
  const uevent = readOrTrim(`${base}/uevent`)
  if (!uevent || !/\bDRIVER=amdgpu\b/.test(uevent)) return null // skip non-AMD devices
  const pci = pciAddress(base)
  const fig = parseAmdSysfs({
    busy: readOrTrim(`${base}/gpu_busy_percent`),
    used: readOrTrim(`${base}/mem_info_vram_used`),
    total: readOrTrim(`${base}/mem_info_vram_total`),
    temps: readHwmonTemps(base),
    power: readOrTrim(`${base}/current_power1`) ?? readOrTrim(`${base}/power1_average`),
  })
  const name = (pci != null && lspci != null ? parseLspciName(lspci, pci) : null) ?? `AMD GPU (${card})`
  return {
    index, name, vendor: 'amd',
    temp: fig.temp, util: fig.util, powerW: fig.powerW,
    memUsedMb: fig.memUsedMb, memTotalMb: fig.memTotalMb,
  }
}

export async function sampleAmdGpus(): Promise<GpuStat[]> {
  if (process.platform !== 'linux') return []
  const cards = listDrmCards()
  if (cards.length === 0) return []
  const lspci = await lspciOutput()
  const gpus: GpuStat[] = []
  for (const card of cards) {
    const gpu = readAmdCard(card, gpus.length, lspci)
    if (gpu) gpus.push(gpu)
  }
  return gpus
}
