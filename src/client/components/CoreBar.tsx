import type { ReactNode } from 'react'
import { S } from '../theme/styles'
import { Bar } from './Bar'

export function CoreBar({ idx, v }: { idx: number; v: number }): ReactNode {
  return (
    <div style={S.row}>
      <span style={S.chip}>{idx}</span>
      <Bar pct={v} />
      <span style={{ ...S.chip, minWidth: 34 }}>{Math.round(v)}%</span>
    </div>
  )
}
