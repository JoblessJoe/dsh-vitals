import type { TranslateNS } from '@deepseek-ai/dsh-client-locale/client'
import type { GpuStat, HwData } from '../../shared/wire'
import type { GpuNames } from '../names/storage'

type T = TranslateNS<'hardwareMonitor'>

function gpuLine(g: GpuStat, names: GpuNames): string {
  const nick = names[String(g.index)]
  return `GPU ${g.index}${nick ? ` ${nick}` : ''} ${g.name}: ${g.util ?? '—'}%${g.temp == null ? '' : ` · ${Math.round(g.temp)}°C`}`
    + (g.memUsedMb == null || g.memTotalMb == null ? '' : ` · ${Math.round(g.memUsedMb)} / ${Math.round(g.memTotalMb)} MB`)
}

/** Multi-line hover text for the header widget: CPU, memory, each GPU. */
export function headerTooltip(data: HwData, cpuPct: number, names: GpuNames, t: T): string {
  return [
    `CPU ${Math.round(cpuPct)}%${data.temp.overall == null ? '' : ` · ${Math.round(data.temp.overall)}°C`}`,
    `${t('section.mem')} ${Math.round(data.mem.usedPct)}%`,
    ...data.gpus.map(g => gpuLine(g, names)),
    t('mini.open'),
  ].join('\n')
}
