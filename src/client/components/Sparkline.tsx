import type { ReactNode } from 'react'
import { HISTORY } from '../store/constants'
import { C } from '../theme/palette'

const W = 100, H = 40

/** SVG points "x,y" for each sample, newest anchored to the right edge. */
function sparkPoints(samples: number[]): string[] {
  const step = W / (HISTORY - 1)
  const n = samples.length
  // samples is oldest→newest; anchor the newest sample to the right edge
  // (x=w) so the graph scrolls right-to-left like btop's, not backwards.
  return samples.map((v, i) => {
    const x = W - (n - 1 - i) * step
    const y = H - (Math.max(0, Math.min(100, v)) / 100) * (H - 2) - 1
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
}

export function Sparkline({ samples }: { samples: number[] }): ReactNode {
  if (samples.length < 2) return <div style={{ height: H }} />
  const pts = sparkPoints(samples)
  const line = pts.join(' ')
  const firstX = pts[0]!.split(',')[0]
  const lastX = pts[pts.length - 1]!.split(',')[0]
  const area = `${firstX},${H} ${line} ${lastX},${H}`
  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: 'block' }}>
      <polygon points={area} fill={C.accent} fillOpacity={0.15} stroke="none" />
      <polyline points={line} fill="none" stroke={C.accent} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
