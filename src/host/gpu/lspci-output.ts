import { run } from '../exec'

/** Cached `lspci -nn` output for AMD model names; undefined = not tried yet. */
let lspciOut: string | null | undefined

export async function lspciOutput(): Promise<string | null> {
  if (lspciOut === undefined) lspciOut = await run('lspci', ['-nn'], 2000)
  return lspciOut
}
