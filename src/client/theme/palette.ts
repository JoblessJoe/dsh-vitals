// btop-ish palette.
export const C = {
  bg: 'transparent',
  panel: 'rgba(127,127,127,0.12)',
  border: 'rgba(127,127,127,0.35)',
  text: 'inherit',
  dim: 'rgba(127,127,127,0.95)',
  track: 'rgba(127,127,127,0.25)',
  ok: '#3fb950',
  warn: '#d29922',
  bad: '#f85149',
  accent: '#58a6ff',
}

/** Green / amber / red by load; shared by the tab bars and the header widget. */
export function barColor(pct: number): string {
  if (pct >= 85) return C.bad
  if (pct >= 60) return C.warn
  return C.ok
}
