// amdgpu sysfs parser
import assert from 'node:assert/strict'
import { parseAmdSysfs } from '../../../src/host/gpu/amd-sysfs.ts'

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
