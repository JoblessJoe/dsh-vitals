// Linux /proc/stat parser
import assert from 'node:assert/strict'
import { parseStat, pct } from '../../../src/host/cpu/proc-stat.ts'

// --- /proc/stat (Linux CPU) ---------------------------------------------
// Real shape: aggregate line, one line per core, then non-cpu lines that must
// stop the scan. Trailing guest/guest_nice fields exist on newer kernels.
const procStat = `cpu  1000 50 300 8000 100 0 30 0 0 0
cpu0 500 25 150 4000 50 0 15 0 0 0
cpu1 500 25 150 4000 50 0 15 0 0 0
intr 12345
ctxt 6789
btime 1700000000
`
const stat = parseStat(procStat)
assert.equal(stat.cores.length, 3) // aggregate + 2 cores
assert.deepEqual(stat.cores[0]!.slice(0, 8), [1000, 50, 300, 8000, 100, 0, 30, 0])
assert.deepEqual(parseStat('cpu  1 2 3\n').cores.length, 1)
assert.deepEqual(parseStat('intr 1\n'), { cores: [] }) // no cpu lines at all

// pct = 1 - dIdle/dTotal, clamped, 0 without delta.
const t1 = [1000, 50, 300, 8000, 100, 0, 30, 0]
const t2 = [1100, 55, 345, 8200, 110, 0, 35, 0] // dTotal=365, dIdle=200 -> ~45.2%
assert.ok(Math.abs(pct(t1, t2) - (1 - 200 / 365) * 100) < 1e-9)
assert.equal(pct(t1, t1), 0) // no delta (first call / stalled counter)
// idle shrinking (counter reset) clamps to 0, never negative
assert.equal(pct(t2, t1), 0)
// all-busy snapshot (idle unchanged) -> 100
assert.equal(pct(t1, [1100, 55, 345, 8000, 100, 0, 30, 0]), 100)
