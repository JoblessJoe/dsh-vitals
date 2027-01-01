// Wire types for the /plugins/dsh-vitals/data payload, shared by the host
// sampler (src/host/sampling/sample.ts) and the client views (src/client/*). Single source of
// truth: both sides import from here, so the contract cannot drift silently.
// Type-only — erased in both bundles, no runtime footprint.

export interface CpuStat { total: number; cores: number[]; model: string | null }
export interface MemStat { totalKb: number; availKb: number; usedKb: number; usedPct: number }
export interface TempStat { overall: number | null; zones: { name: string; temp: number }[] }

/** Where the host read a GPU's figures from; UI may use it for provenance. */
export type GpuVendor = 'nvidia' | 'amd' | 'apple'

export interface GpuStat {
  index: number; name: string; temp: number | null; util: number | null
  powerW: number | null; memUsedMb: number | null; memTotalMb: number | null
  vendor?: GpuVendor
}

export interface HwData {
  ok: true
  ts: number
  cpu: CpuStat
  mem: MemStat
  temp: TempStat
  gpus: GpuStat[]
  gpuError: string | null
  errors: string[]
}