import type { ReactNode } from 'react'
import type { TranslateNS } from '@deepseek-ai/dsh-client-locale/client'
import type { GpuStat } from '../../shared/wire'
import { S } from '../theme/styles'
import { GpuBox } from './GpuBox'

export function GpuSection({ gpus, t }: { gpus: GpuStat[]; t: TranslateNS<'hardwareMonitor'> }): ReactNode {
  return (
    <>
      <div style={S.head}><span style={S.title}>{t('section.gpu')}</span></div>
      {gpus.length === 0
        ? <div style={S.box}><span style={S.dim}>{t('gpu.none')}</span></div>
        : gpus.map(g => <GpuBox key={g.index} g={g} t={t} />)}
    </>
  )
}
