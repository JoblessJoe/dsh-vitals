import type { ReactNode } from 'react'
import type { TranslateNS } from '@deepseek-ai/dsh-client-locale/client'
import type { TempStat } from '../../shared/wire'
import { tempPct } from '../theme/format'
import { S } from '../theme/styles'
import { Bar } from './Bar'

/** Per-zone temperature bars; only worth showing with more than one zone. */
export function TempZones({ temp, t }: { temp: TempStat; t: TranslateNS<'hardwareMonitor'> }): ReactNode {
  if (temp.zones.length <= 1) return null
  return (
    <>
      <div style={{ ...S.row, marginTop: 4 }}><span style={S.dim}>{t('section.temp')} · {temp.zones.length}</span></div>
      <div style={S.grid}>
        {temp.zones.map((z, i) => (
          <div key={i} style={S.row}>
            <span style={{ ...S.dim, minWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{z.name}</span>
            <Bar pct={tempPct(z.temp)} />
            <span style={{ ...S.chip, minWidth: 40 }}>{`${Math.round(z.temp)}°`}</span>
          </div>
        ))}
      </div>
    </>
  )
}
