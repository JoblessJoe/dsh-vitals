import type { ReactNode, CSSProperties } from 'react'
import { barColor } from '../theme/palette'

const S: Record<string, CSSProperties> = {
  cell: { display: 'inline-flex', alignItems: 'center', gap: 5 },
  label: { opacity: 0.6 },
  track: { width: 28, height: 5, borderRadius: 3, background: 'rgba(127,127,127,0.25)', overflow: 'hidden' },
  value: { minWidth: 28, textAlign: 'right' },
}

/** Label + tiny load bar + percent, used by the header widget. */
export function MiniCell({ label, pct }: { label: string; pct: number }): ReactNode {
  const p = Math.max(0, Math.min(100, pct))
  return (
    <span style={S.cell}>
      <span style={S.label}>{label}</span>
      <span style={S.track}><span style={{ display: 'block', height: '100%', width: `${p}%`, background: barColor(p), transition: 'width 0.3s ease' }} /></span>
      <span style={S.value}>{Math.round(p)}%</span>
    </span>
  )
}
