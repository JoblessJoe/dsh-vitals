// User-given GPU nicknames ("top PCIe slot", "middle PCIe slot", …), persisted
// in localStorage (see ./storage) and shared across views through a tiny
// pub-sub so a rename done in the Hardware tab is visible in the header
// widget's tooltip on the next render. Keyed by GPU index — stable per machine
// across reboots (nvidia-smi enumerates by PCI bus order); a stale key for a
// removed GPU is inert.

import { useSyncExternalStore } from 'react'
import { readStorage, writeStorage, type GpuNames } from './storage'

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

/** All nicknames, keyed by GPU index (as a string). */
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
