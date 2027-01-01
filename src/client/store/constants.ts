export const DATA_URL = '/plugins/dsh-vitals/data'
/** Samples kept for the sparkline. */
export const HISTORY = 120
export const POLL_MS = 500

// A raw 0.5s sample swings a lot (single-core bursts, scheduler noise); average
// the last ~10s of samples so the headline number and per-core bars settle
// instead of jumping every poll. The sparkline plots this same smoothed series.
export const AVG_SAMPLES = Math.round(10_000 / POLL_MS)
