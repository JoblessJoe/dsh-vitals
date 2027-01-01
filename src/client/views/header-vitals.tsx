// The header mini view: CPU and GPU load as tiny bars in the session header,
// next to the "⋯" menu. Click switches to the full Hardware view tab.
//
// Uses the theme's own text colour (the header is not always dark) and only
// the bar fills carry the btop palette.

import type { ReactNode, CSSProperties } from 'react'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { MiniCell } from '../components/MiniCell'
import { useGpuNames } from '../names'
import { useHardwareData } from '../store'
import { headerTooltip } from './header-tooltip'
import { openHardwareTab } from './open-hardware-tab'

const buttonStyle: CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 10, height: 26, padding: '0 8px',
  background: 'transparent', border: '1px solid transparent', borderRadius: 6,
  color: 'inherit', cursor: 'pointer', opacity: 0.85,
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', fontSize: 11,
}

export function HeaderVitals({ t }: PropsLocale<'hardwareMonitor'>): ReactNode {
  const { data, history } = useHardwareData()
  const names = useGpuNames()
  if (!data) return null

  const cpuPct = history.length ? history[history.length - 1]! : 0
  const multi = data.gpus.length > 1
  return (
    <button type="button" style={buttonStyle} title={headerTooltip(data, cpuPct, names, t)} aria-label={t('mini.open')} onClick={() => { openHardwareTab(t('tab.title')) }}>
      <MiniCell label="CPU" pct={cpuPct} />
      {data.gpus.map(g => <MiniCell key={g.index} label={multi ? `GPU${g.index}` : 'GPU'} pct={g.util ?? 0} />)}
    </button>
  )
}
