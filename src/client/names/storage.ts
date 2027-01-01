const KEY = 'dsh-vitals.gpu-names'

export type GpuNames = Record<string, string>

export function readStorage(): GpuNames {
  try {
    const raw = globalThis.localStorage?.getItem(KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const out: GpuNames = {}
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string' && v.trim()) out[k] = v.trim()
    }
    return out
  } catch {
    return {} // corrupted or unavailable storage — start fresh, never throw
  }
}

export function writeStorage(names: GpuNames): void {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(names))
  } catch { /* private mode / quota — nicknames stay in-memory for this session */ }
}
