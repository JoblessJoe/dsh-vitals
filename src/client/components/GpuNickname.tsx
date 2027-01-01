import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { TranslateNS } from '@deepseek-ai/dsh-client-locale/client'
import type { GpuStat } from '../../shared/wire'
import { useGpuNames, setGpuName } from '../names'
import { S } from '../theme/styles'

/**
 * The GPU card's title IS the editable label: shows the user's nickname when
 * set, otherwise "GPU N". Click (or hover the pencil) to rename inline;
 * Enter/blur saves, Esc cancels. The hardware name stays visible on the right
 * of the header row, so identity is never ambiguous.
 */
export function GpuNickname({ g, t }: { g: GpuStat; t: TranslateNS<'hardwareMonitor'> }): ReactNode {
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
