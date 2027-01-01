// macOS GPU (Apple Silicon and Intel/AMD Macs) from `ioreg` output.

export interface MacGpu { name: string; util: number | null; memUsedMb: number | null }

// ponytail: regex over `ioreg -r -d 1 -c IOAccelerator` text, not a plist
// parser. Each accelerator is one `+-o` block; keys we need are flat. Swap to
// `ioreg -a` + a plist parser if Apple changes the text layout.
/** One entry per IOAccelerator block that reports a utilisation figure. */
export function parseIoreg(out: string): MacGpu[] {
  const gpus: MacGpu[] = []
  for (const block of out.split(/^\+-o /m).slice(1)) {
    const util = block.match(/"Device Utilization %"=(\d+)/)
    if (!util) continue
    const model = block.match(/"model"\s*=\s*"([^"]+)"/)?.[1] ?? block.match(/^(\S+)/)?.[1] ?? 'GPU'
    const used = block.match(/"In use system memory"=(\d+)/)
    gpus.push({
      name: model,
      util: Number(util[1]),
      memUsedMb: used ? Math.round(Number(used[1]) / 1024 / 1024) : null,
    })
  }
  return gpus
}
