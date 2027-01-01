import type { ReactNode } from 'react'
import { C } from '../theme/palette'
import { S } from '../theme/styles'

/** A boxed warning line (stale data, host-side sampling problems). */
export function Notice({ children }: { children: ReactNode }): ReactNode {
  return (
    <div style={S.box}>
      <span style={{ ...S.dim, color: C.warn }}>{children}</span>
    </div>
  )
}
