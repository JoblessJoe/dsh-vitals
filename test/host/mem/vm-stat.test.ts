// macOS vm_stat parser
import assert from 'node:assert/strict'
import { parseVmStat } from '../../../src/host/mem/vm-stat.ts'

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
