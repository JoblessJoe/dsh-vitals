import type { ReactNode } from 'react'
import type { TranslateNS } from '@deepseek-ai/dsh-client-locale/client'
import type { MemStat } from '../../shared/wire'
import { gb } from '../theme/format'
import { C, barColor } from '../theme/palette'
import { S } from '../theme/styles'
import { Bar } from './Bar'

export function MemBox({ mem, t }: { mem: MemStat; t: TranslateNS<'hardwareMonitor'> }): ReactNode {
  return (
    <div style={S.box}>
      <div style={S.head}>
        <span style={S.title}>{t('section.mem')}</span>
        <span style={{ ...S.big, fontSize: 18, color: barColor(mem.usedPct) }}>{Math.round(mem.usedPct)}%</span>
      </div>
      <div style={S.row}>
        <span style={S.dim}>{t('mem.used')}</span>
        <Bar pct={mem.usedPct} color={C.accent} />
        <span style={{ ...S.chip, minWidth: 90 }}>{`${gb(mem.usedKb)} / ${gb(mem.totalKb)} GB`}</span>
      </div>
    </div>
  )
}
