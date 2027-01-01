// All styling is inline (no CSS pipeline) so the package ships as a single
// client bundle with no assets.
import type { CSSProperties } from 'react'
import { C } from './palette'

export const S: Record<string, CSSProperties> = {
  root: {
    display: 'flex', flexDirection: 'column', gap: 10, height: '100%',
    padding: 12, boxSizing: 'border-box', overflowY: 'auto',
    background: C.bg, color: C.text,
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    fontSize: 13, lineHeight: 1.4,
  },
  box: {
    background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8,
    padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8,
  },
  head: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 11, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: C.dim },
  big: { fontSize: 26, fontWeight: 700, lineHeight: 1 },
  row: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 },
  dim: { color: C.dim, fontSize: 11 },
  track: { flex: 1, height: 8, background: C.track, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, transition: 'width 0.3s ease' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px' },
  chip: { display: 'inline-block', minWidth: 18, textAlign: 'right', color: C.dim, fontSize: 11 },
  nickBtn: {
    display: 'inline-flex', alignItems: 'baseline', gap: 0,
    background: 'transparent', border: 'none', borderRadius: 6, padding: '1px 4px',
    color: C.text, cursor: 'text', fontFamily: 'inherit',
    fontSize: 11, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase',
    maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  nickInput: {
    background: C.panel, border: `1px solid ${C.accent}`, borderRadius: 6,
    color: C.text, fontSize: 11, padding: '1px 8px', width: 160,
    fontFamily: 'inherit', outline: 'none',
  },
  model: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
}
