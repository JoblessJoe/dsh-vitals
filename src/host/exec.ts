// Run external commands for the platform readers (nvidia-smi, vm_stat, ioreg, ...).

import { execFile } from 'node:child_process'

/** Run a fixed command (no shell), resolve stdout or null on any failure. */
export function run(cmd: string, args: string[], timeout = 1500): Promise<string | null> {
  return new Promise(resolve => {
    execFile(cmd, args, { timeout, windowsHide: true }, (err, stdout) => {
      resolve(err ? null : String(stdout))
    })
  })
}
