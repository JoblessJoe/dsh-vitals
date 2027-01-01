// The `hardware` tab body: a btop-style live panel.
//
// Draws rounded, bordered boxes for CPU (overall + per-core + sparkline), DRAM,
// CPU temperatures, and one box per GPU (temp / load / power / VRAM), with
// user-given nicknames per GPU. Polling + smoothing live in ./store (shared
// with the header widget); nicknames in ./names. All styling is inline (no CSS
// pipeline) so the package ships as a single client bundle with no assets.

import { useEffect, useRef, useState } from 'react'
import type { ReactNode, CSSProperties } from 'react'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import type { TranslateNS } from '@deepseek-ai/dsh-client-locale/client'
import type { GpuStat, HwData } from '../shared/wire'
import { useHardwareData, retryHardware } from './store'
import { useGpuNames, setGpuName } from './names'

export type { HwData }

const HISTORY = 120

// --- btop-ish palette --------------------------------------------------
const C = {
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

const S: Record<string, CSSProperties> = {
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

function barColor(pct: number): string {
  if (pct >= 85) return C.bad
  if (pct >= 60) return C.warn
  return C.ok
}
// Maps a raw Celsius reading onto the same 0-100 scale barColor() grades,
// so "warn"/"bad" actually land near real CPU warning/throttle points
// (~69°C / ~85°C) instead of only tripping past 110-140°C.
const TEMP_LO = 30, TEMP_HI = 95
const tempPct = (c: number): number => Math.max(0, Math.min(100, ((c - TEMP_LO) / (TEMP_HI - TEMP_LO)) * 100))
const gb = (kb: number): string => (kb / 1024 / 1024).toFixed(1)
const pct1 = (n: number | null): string => (n == null ? '—' : `${Math.round(n)}%`)
const n1 = (n: number | null): string => (n == null ? '—' : n.toFixed(1))
const mb = (mbv: number | null): string => (mbv == null ? '—' : `${Math.round(mbv)} MB`)

function Bar({ pct, color }: { pct: number; color?: string }): ReactNode {
  const c = color ?? barColor(pct)
  return (
    <div style={S.track}>
      <div style={{ ...S.fill, width: `${Math.max(0, Math.min(100, pct))}%`, background: c }} />
    </div>
  )
}

function Sparkline({ samples }: { samples: number[] }): ReactNode {
  const w = 100, h = 40
  if (samples.length < 2) return <div style={{ height: h }} />
  const step = w / (HISTORY - 1)
  const n = samples.length
  // samples is oldest→newest; anchor the newest sample to the right edge
  // (x=w) so the graph scrolls right-to-left like btop's, not backwards.
  const pts = samples.map((v, i) => {
    const x = w - (n - 1 - i) * step
    const y = h - (Math.max(0, Math.min(100, v)) / 100) * (h - 2) - 1
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
  const line = pts.join(' ')
  const firstX = pts[0]!.split(',')[0]
  const lastX = pts[pts.length - 1]!.split(',')[0]
  const area = `${firstX},${h} ${line} ${lastX},${h}`
  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: 'block' }}>
      <polygon points={area} fill={C.accent} fillOpacity={0.15} stroke="none" />
      <polyline points={line} fill="none" stroke={C.accent} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function CoreBar({ idx, v }: { idx: number; v: number }): ReactNode {
  return (
    <div style={S.row}>
      <span style={S.chip}>{idx}</span>
      <Bar pct={v} />
      <span style={{ ...S.chip, minWidth: 34 }}>{Math.round(v)}%</span>
    </div>
  )
}

/**
 * The GPU card's title IS the editable label: shows the user's nickname when
 * set, otherwise "GPU N". Click (or hover the pencil) to rename inline;
 * Enter/blur saves, Esc cancels. The hardware name stays visible on the right
 * of the header row, so identity is never ambiguous.
 */
function GpuNickname({ g, t }: { g: GpuStat; t: TranslateNS<'hardwareMonitor'> }): ReactNode {
  const names = useGpuNames()
  const name = names[String(g.index)]
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [hover, setHover] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { if (editing) inputRef.current?.focus() }, [editing])

  const save = (): void => { setGpuName(g.index, draft); setEditing(false) }

  if (editing) {
    return (
      <input
        ref={inputRef}
        style={S.nickInput}
        value={draft}
        maxLength={40}
        placeholder={`GPU ${g.index}`}
        aria-label={`${t('gpu.rename')}: GPU ${g.index}`}
        onChange={e => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={e => {
          if (e.key === 'Enter') save()
          if (e.key === 'Escape') setEditing(false)
        }}
      />
    )
  }
  return (
    <button
      type="button"
      style={S.nickBtn}
      title={`${name ?? `GPU ${g.index}`} — ${t('gpu.rename')}`}
      aria-label={`${t('gpu.rename')}: GPU ${g.index}${name ? ` (${name})` : ''}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={() => { setDraft(name ?? ''); setEditing(true) }}
    >
      <span>{name ?? `GPU ${g.index}`}</span>
      {name != null && <span style={{ marginLeft: 6, fontWeight: 400, opacity: 0.55, fontSize: 10, letterSpacing: 0 }}>GPU {g.index}</span>}
      <span style={{ marginLeft: 6, opacity: hover ? 1 : 0.45, fontSize: 10 }} aria-hidden="true">✎</span>
    </button>
  )
}

function GpuBox({ g, t }: { g: GpuStat; t: TranslateNS<'hardwareMonitor'> }): ReactNode {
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

export function HardwareBody({ t }: PropsLocale<'hardwareMonitor'>): ReactNode {
  const { data, err, history, corePcts } = useHardwareData()

  if (err && !data) {
    return (
      <div style={S.root}>
        <div style={S.box}>
          <span style={S.dim}>{t('error')}：{err}</span>
          <button
            style={{ alignSelf: 'flex-start', background: C.track, color: C.text, border: `1px solid ${C.border}`, borderRadius: 6, padding: '4px 10px', cursor: 'pointer' }}
            onClick={retryHardware}
          >
            {t('retry')}
          </button>
        </div>
      </div>
    )
  }
  if (!data) {
    return <div style={S.root}><span style={S.dim}>{t('loading')}</span></div>
  }

  const { cpu, mem, temp, gpus } = data
  // Host-side sampling problems (gpuError, per-subsystem errors) arrive inside
  // an otherwise-200 payload — surface them instead of showing a silent panel.
  const problems = [
    ...(data.gpuError ? [data.gpuError] : []),
    ...data.errors,
  ]
  const cpuPct = history.length ? history[history.length - 1]! : 0
  return (
    <div style={S.root}>
      {err && (
        <div style={S.box}>
          <span style={{ ...S.dim, color: C.warn }}>{t('stale')}：{err}</span>
        </div>
      )}
      {problems.length > 0 && (
        <div style={S.box}>
          <span style={{ ...S.dim, color: C.warn }}>{problems.join(' · ')}</span>
        </div>
      )}
      {/* CPU */}
      <div style={S.box}>
        <div style={S.head}>
          <span style={S.title}>{t('section.cpu')}</span>
          <span style={{ ...S.dim, ...S.model }}>{cpu.model ?? ''}</span>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end' }}>
          <div>
            <span style={{ ...S.big, color: barColor(cpuPct) }}>{Math.round(cpuPct)}%</span>
            <div style={S.dim}>{t('cpu.overall')}</div>
          </div>
          <div>
            <span style={{ ...S.big, fontSize: 20, color: temp.overall == null ? C.dim : barColor(tempPct(temp.overall)) }}>
              {temp.overall == null ? '—' : `${Math.round(temp.overall)}°`}
            </span>
            <div style={S.dim}>{t('temp.max')}</div>
          </div>
          <div style={{ flex: 1 }}><Sparkline samples={history} /></div>
        </div>
        <div style={{ ...S.row, marginTop: 4 }}><span style={S.dim}>{t('cpu.cores')} · {cpu.cores.length}</span></div>
        <div style={S.grid}>
          {corePcts.map((v, i) => <CoreBar key={i} idx={i} v={v} />)}
        </div>
        {temp.zones.length > 1 && (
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
        )}
      </div>

      {/* Memory */}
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

      {/* GPUs */}
      <div style={S.head}><span style={S.title}>{t('section.gpu')}</span></div>
      {gpus.length === 0
        ? <div style={S.box}><span style={S.dim}>{t('gpu.none')}</span></div>
        : gpus.map(g => <GpuBox key={g.index} g={g} t={t} />)}
    </div>
  )
}