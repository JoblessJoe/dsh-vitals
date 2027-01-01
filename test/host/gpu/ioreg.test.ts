// macOS ioreg parser
import assert from 'node:assert/strict'
import { parseIoreg } from '../../../src/host/gpu/ioreg.ts'

const ioreg = `+-o AGXAcceleratorG14X  <class AGXAcceleratorG14X, id 0x100000356, registered, matched, active, busy 0 (0 ms), retain 49>
    {
      "model" = "Apple M2 Pro"
      "gpu-core-count" = 19
      "PerformanceStatistics" = {"In use system memory"=734003200,"Device Utilization %"=37,"Renderer Utilization %"=30,"Tiler Utilization %"=12}
    }
`
assert.deepEqual(parseIoreg(ioreg), [{ name: 'Apple M2 Pro', util: 37, memUsedMb: 700 }])
assert.deepEqual(parseIoreg(''), [])
