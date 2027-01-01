// Windows WMI temperature parser
import assert from 'node:assert/strict'
import { parseWmiTemps } from '../../../src/host/temp/wmi-parse.ts'

assert.deepEqual(parseWmiTemps('3132\r\n3232\r\n\r\n'), [40.1, 50.1])
assert.deepEqual(parseWmiTemps(''), [])
