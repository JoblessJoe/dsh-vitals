/**
 * Model name for one PCI device from `lspci -nn` output, or null. Lines look
 * like:
 *   01:00.0 VGA compatible controller [0300]: Advanced Micro Devices, Inc.
 *   [AMD/ATI] Navi 21 [Radeon RX 6800/6800 XT / 6900 XTX] [1002:73bf]
 * `pciAddr` may carry the domain prefix (0000:01:00.0) or not.
 */
export function parseLspciName(out: string, pciAddr: string): string | null {
  const short = pciAddr.replace(/^[0-9a-fA-F]{4}:/, '')
  for (const line of out.split('\n')) {
    if (!line.startsWith(`${short} `)) continue
    const start = line.indexOf(']: ')
    if (start < 0) continue
    let name = line.slice(start + 3)
    const tail = name.lastIndexOf(' [') // strip the trailing [vendor:device] id
    if (tail > 0) name = name.slice(0, tail)
    return name.trim() || null
  }
  return null
}
