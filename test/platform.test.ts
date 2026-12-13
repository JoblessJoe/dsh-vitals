// Parser checks for the macOS / Windows readers against captured output.
// Run: node test/platform.test.ts   (Node 22.18+ strips the types itself)
import assert from 'node:assert/strict'
import { parseIoreg, parseVmStat, parseWmiTemps, parseStat, pct, parseAmdSysfs, parseLspciName } from '../src/platform.ts'

const vmStat = `Mach Virtual Memory Statistics: (page size of 16384 bytes)
Pages free:                               10000.
Pages active:                            500000.
Pages inactive:                          200000.
Pages speculative:                         5000.
Pages throttled:                              0.
Pages wired down:                        150000.
Pages purgeable:                           1000.
`
assert.equal(parseVmStat(vmStat), (10000 + 200000 + 5000) * 16384)
assert.equal(parseVmStat('garbage'), null)

const ioreg = `+-o AGXAcceleratorG14X  <class AGXAcceleratorG14X, id 0x100000356, registered, matched, active, busy 0 (0 ms), retain 49>
    {
      "model" = "Apple M2 Pro"
      "gpu-core-count" = 19
      "PerformanceStatistics" = {"In use system memory"=734003200,"Device Utilization %"=37,"Renderer Utilization %"=30,"Tiler Utilization %"=12}
    }
`
assert.deepEqual(parseIoreg(ioreg), [{ name: 'Apple M2 Pro', util: 37, memUsedMb: 700 }])
assert.deepEqual(parseIoreg(''), [])

assert.deepEqual(parseWmiTemps('3132\r\n3232\r\n\r\n'), [40.1, 50.1])
assert.deepEqual(parseWmiTemps(''), [])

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

// --- AMD sysfs (amdgpu) ---------------------------------------------------
assert.deepEqual(parseAmdSysfs({
  busy: '37\n', used: '734003200', total: '17166856192',
  temps: ['45000', '52300'], power: '81500000',
}), { util: 37, memUsedMb: 700, memTotalMb: 16372, temp: 52.3, powerW: 81.5 }) // 17166856192 B = 16371.59 MB → 16372
// missing nodes → nulls; garbage → null; hottest sensor wins; out-of-range busy dropped
assert.deepEqual(parseAmdSysfs({ busy: null, used: null, total: null, temps: [], power: null }),
  { util: null, memUsedMb: null, memTotalMb: null, temp: null, powerW: null })
assert.equal(parseAmdSysfs({ busy: '[Not Supported]', used: 'x', total: null, temps: ['999999999'], power: null }).util, null)
assert.equal(parseAmdSysfs({ busy: null, used: null, total: null, temps: ['12000', '45000'], power: null }).temp, 45)

// --- lspci model naming (AMD cards) ---------------------------------------
const lspci = `00:02.0 VGA compatible controller [0300]: Intel Corporation Ald Lake-S [UHD Graphics 730] [8086:4692]
01:00.0 VGA compatible controller [0300]: Advanced Micro Devices, Inc. [AMD/ATI] Navi 21 [Radeon RX 6800/6800 XT / 6900 XTX] [1002:73bf]
01:00.1 Audio device [0403]: Advanced Micro Devices, Inc. [AMD/ATI] Device [1002:ab28]
`
assert.equal(parseLspciName(lspci, '0000:01:00.0'), 'Advanced Micro Devices, Inc. [AMD/ATI] Navi 21 [Radeon RX 6800/6800 XT / 6900 XTX]')
assert.equal(parseLspciName(lspci, '01:00.0'), 'Advanced Micro Devices, Inc. [AMD/ATI] Navi 21 [Radeon RX 6800/6800 XT / 6900 XTX]')
assert.equal(parseLspciName(lspci, '00:02.0'), 'Intel Corporation Ald Lake-S [UHD Graphics 730]')
assert.equal(parseLspciName(lspci, '03:00.0'), null) // not present
assert.equal(parseLspciName('', '01:00.0'), null)

console.log('platform parsers ok')
