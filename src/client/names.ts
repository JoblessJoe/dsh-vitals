// User-given GPU nicknames ("top PCIe slot", "middlle PCIe slot", …), persisted
// in localStorage and shared across views through a tiny pub-sub so a rename
// done in the Hardware tab is visible in the header widget's tooltip on the
// next render. Keyed by GPU index — stable per machine across reboots (nvidia-
// smi enumerates by PCI bus order); a stale key for a removed GPU is inert.

import { useSyncExternalStore } from 'react'

const KEY = 'dsh-vitals.gpu-names'

export type GpuNames = Record<string, string>

function readStorage(): GpuNames {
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

function writeStorage(names: GpuNames): void {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(names))
  } catch { /* private mode / quota — nicknames stay in-memory for this session */ }
}

let names: GpuNames = readStorage()
const listeners = new Set<() => void>()

function publish(next: GpuNames): void {
  names = next
  writeStorage(names)
  for (const cb of listeners) cb()
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb)
  return () => { listeners.delete(cb) }
}

/** Name for a GPU index, or undefined when unnamed. */
export function useGpuNames(): GpuNames {
  return useSyncExternalStore(subscribe, () => names, () => names)
}

/** Set (non-empty) or remove (empty/whitespace) one GPU's nickname. */
export function setGpuName(index: number, name: string): void {
  const next = { ...names }
  const trimmed = name.trim()
  if (trimmed) next[String(index)] = trimmed
  else delete next[String(index)]
  publish(next)
}