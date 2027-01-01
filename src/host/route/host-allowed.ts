import type { IncomingMessage } from 'node:http'

/**
 * DNS-rebinding guard for the data route. An attacker page can resolve
 * attacker.com to 127.0.0.1 so the victim's fetch looks same-origin — but the
 * Host header still reads attacker.com. Accept only:
 *   - IP literals (a cross-origin page cannot make the browser send an
 *     arbitrary IP as Host for its fetch),
 *   - `localhost` / `*.localhost`,
 *   - hosts explicitly listed in config.allowedHosts.
 * Combined with the sec-fetch-site check this closes the rebinding path while
 * keeping LAN/tailscale-IP access working.
 */
export function hostAllowed(req: Pick<IncomingMessage, 'headers'>, allowed: readonly string[]): boolean {
  const raw = req.headers.host
  if (typeof raw !== 'string' || raw === '') return false
  let host: string
  try { host = new URL(`http://${raw}`).hostname } catch { return false }
  if (host.startsWith('[')) return true // IPv6 literal (URL keeps the brackets)
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true // IPv4 literal
  if (host === 'localhost' || host.endsWith('.localhost')) return true
  return allowed.includes(host)
}
