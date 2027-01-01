import type { ReactNode } from 'react'
import type { TranslateNS } from '@deepseek-ai/dsh-client-locale/client'
import type { GpuStat } from '../../shared/wire'
import { mb, n1, pct1 } from '../theme/format'
import { C } from '../theme/palette'
import { S } from '../theme/styles'
import { Bar } from './Bar'
import { GpuNickname } from './GpuNickname'

export function GpuBox({ g, t }: { g: GpuStat; t: TranslateNS<'hardwareMonitor'> }): ReactNode {
  const memPct = g.memTotalMb && g.memUsedMb != null ? (g.memUsedMb / g.memTotalMb) * 100 : 0
  return (
    <div style={S.box}>
      <div style={S.head}>
        <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
          <GpuNickname g={g} t={t} />
        </span>
        <span style={{ ...S.dim, ...S.model }} title={g.name}>{g.name}</span>
      </div>
      <div style={S.row}>
        <span style={S.dim}>{t('gpu.temp')}</span>
        <span>{g.temp == null ? '—' : `${Math.round(g.temp)} °C`}</span>
      </div>
      <div style={S.row}>
        <span style={{ ...S.dim, minWidth: 40 }}>{t('gpu.util')}</span>
        <Bar pct={g.util ?? 0} />
        <span style={{ ...S.chip, minWidth: 30 }}>{pct1(g.util)}</span>
      </div>
      <div style={S.row}>
        <span style={{ ...S.dim, minWidth: 40 }}>{t('gpu.power')}</span>
        <span>{g.powerW == null ? '—' : `${n1(g.powerW)} W`}</span>
      </div>
      <div style={S.row}>
        <span style={{ ...S.dim, minWidth: 40 }}>{t('gpu.mem')}</span>
        <Bar pct={memPct} color={C.accent} />
        <span style={{ ...S.chip, minWidth: 70 }}>{`${mb(g.memUsedMb)} / ${mb(g.memTotalMb)}`}</span>
      </div>
    </div>
  )
}
