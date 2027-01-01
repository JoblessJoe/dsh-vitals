import type { ReactNode } from 'react'
import { barColor } from '../theme/palette'
import { S } from '../theme/styles'

export function Bar({ pct, color }: { pct: number; color?: string }): ReactNode {
  const c = color ?? barColor(pct)
  return (
    <div style={S.track}>
      <div style={{ ...S.fill, width: `${Math.max(0, Math.min(100, pct))}%`, background: c }} />
    </div>
  )
}
