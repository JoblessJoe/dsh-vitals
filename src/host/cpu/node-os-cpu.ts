// Non-Linux CPU reader: node:os per-core time deltas.

import { cpus } from 'node:os'
import type { CpuStat } from '../../shared/wire'
import { cpuModelOnce } from './cpu-model'

let prevCpuTimes: { total: number[][]; idle: number[] } | null = null

/** One core's busy fraction between two node:os snapshots (ms). */
function corePct(prev: number[] | undefined, now: number[]): number {
  if (!prev) return 0
  const dTotal = now.reduce((a, b, i) => a + (b - (prev[i] ?? b)), 0)
  const dIdle = (now[3] ?? 0) - (prev[3] ?? 0)
  if (dTotal <= 0) return 0
  return Math.max(0, Math.min(100, (1 - dIdle / dTotal) * 100))
}

export function sampleCpuFromNodeOs(): CpuStat {
  const now = cpus().map(c => {
    const t = [c.times.user, c.times.nice, c.times.sys, c.times.idle, c.times.irq]
    return { t, idle: t[3] }
  })
  const prev = prevCpuTimes
  const cores = now.map((c, i) => corePct(prev?.total[i], c.t))
  const total = cores.length ? cores.reduce((a, b) => a + b, 0) / cores.length : 0
  prevCpuTimes = { total: now.map(c => c.t), idle: now.map(c => c.idle) }
  return { total, cores, model: cpuModelOnce() }
}
