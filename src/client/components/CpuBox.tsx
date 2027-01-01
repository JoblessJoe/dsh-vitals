import type { ReactNode } from 'react'
import type { TranslateNS } from '@deepseek-ai/dsh-client-locale/client'
import type { CpuStat, TempStat } from '../../shared/wire'
import { tempPct } from '../theme/format'
import { C, barColor } from '../theme/palette'
import { S } from '../theme/styles'
import { CoreBar } from './CoreBar'
import { Sparkline } from './Sparkline'
import { TempZones } from './TempZones'

interface Props {
  cpu: CpuStat
  temp: TempStat
  cpuPct: number
  history: number[]
  corePcts: number[]
  t: TranslateNS<'hardwareMonitor'>
}

export function CpuBox({ cpu, temp, cpuPct, history, corePcts, t }: Props): ReactNode {
  return (
    <div style={S.box}>
      <div style={S.head}>
        <span style={S.title}>{t('section.cpu')}</span>
        <span style={{ ...S.dim, ...S.model }}>{cpu.model ?? ''}</span>
      </div>
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end' }}>
        <div>
          <span style={{ ...S.big, color: barColor(cpuPct) }}>{Math.round(cpuPct)}%</span>
          <div style={S.dim}>{t('cpu.overall')}</div>
        </div>
        <div>
          <span style={{ ...S.big, fontSize: 20, color: temp.overall == null ? C.dim : barColor(tempPct(temp.overall)) }}>
            {temp.overall == null ? '—' : `${Math.round(temp.overall)}°`}
          </span>
          <div style={S.dim}>{t('temp.max')}</div>
        </div>
        <div style={{ flex: 1 }}><Sparkline samples={history} /></div>
      </div>
      <div style={{ ...S.row, marginTop: 4 }}><span style={S.dim}>{t('cpu.cores')} · {cpu.cores.length}</span></div>
      <div style={S.grid}>
        {corePcts.map((v, i) => <CoreBar key={i} idx={i} v={v} />)}
      </div>
      <TempZones temp={temp} t={t} />
    </div>
  )
}
