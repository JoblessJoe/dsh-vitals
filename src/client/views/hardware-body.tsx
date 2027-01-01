// The `hardware` tab body: a btop-style live panel.
//
// Rounded, bordered boxes for CPU (overall + per-core + sparkline), DRAM, CPU
// temperatures, and one box per GPU (temp / load / power / VRAM), with
// user-given nicknames per GPU. Polling + smoothing live in ../store (shared
// with the header widget); nicknames in ../names.

import type { ReactNode } from 'react'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import type { TranslateNS } from '@deepseek-ai/dsh-client-locale/client'
import { CpuBox } from '../components/CpuBox'
import { GpuSection } from '../components/GpuSection'
import { MemBox } from '../components/MemBox'
import { Notice } from '../components/Notice'
import { useHardwareData, retryHardware } from '../store'
import { C } from '../theme/palette'
import { S } from '../theme/styles'

type T = TranslateNS<'hardwareMonitor'>

function ErrorState({ err, t }: { err: string; t: T }): ReactNode {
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

export function HardwareBody({ t }: PropsLocale<'hardwareMonitor'>): ReactNode {
  const { data, err, history, corePcts } = useHardwareData()

  if (err && !data) return <ErrorState err={err} t={t} />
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
      {err && <Notice>{t('stale')}：{err}</Notice>}
      {problems.length > 0 && <Notice>{problems.join(' · ')}</Notice>}
      <CpuBox cpu={cpu} temp={temp} cpuPct={cpuPct} history={history} corePcts={corePcts} t={t} />
      <MemBox mem={mem} t={t} />
      <GpuSection gpus={gpus} t={t} />
    </div>
  )
}
