// lspci model naming
import assert from 'node:assert/strict'
import { parseLspciName } from '../../../src/host/gpu/lspci.ts'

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
