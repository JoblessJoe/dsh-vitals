/** Plugin config (bundle entry). */
export interface VitalsConfig {
  /**
   * Extra Host headers to accept besides loopback names and IP literals — e.g.
   * a reverse-proxy domain you serve the dsh web GUI under. Hosts that are IP
   * literals or `localhost` are always accepted; anything else must be listed
   * here (DNS-rebinding guard, see hostAllowed).
   */
  allowedHosts?: string[]
}
