import type { IncomingMessage, ServerResponse } from 'node:http'
import { sharedSample } from '../sampling/shared-sample'
import { hostAllowed } from './host-allowed'

export const DATA_ENDPOINT = '/plugins/dsh-vitals/data'

function send(res: ServerResponse, code: number, body: string): void {
  res.writeHead(code, {
    'content-type': 'application/json',
    'cache-control': 'no-store',
  })
  res.end(body)
}

const sendError = (res: ServerResponse, code: number, error: string): void =>
  send(res, code, JSON.stringify({ ok: false, error }))

/**
 * Request handler for the data route. webServer routes sit outside the /api
 * trust fence, so enforce it here: reject cross-site (CSRF / tabnabbing) and
 * rebinding Host headers, and non-GET methods.
 */
export function createDataHandler(allowedHosts: readonly string[]) {
  return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    if (req.headers['sec-fetch-site'] === 'cross-site' || !hostAllowed(req, allowedHosts)) { sendError(res, 403, 'forbidden'); return }
    if (req.method !== 'GET' && req.method !== 'HEAD') { sendError(res, 405, 'method not allowed'); return }
    let body: string
    try {
      body = JSON.stringify(await sharedSample())
    } catch (e) {
      // sample() guards every subsystem, but a rejection must still answer
      // the request — an unanswered async handler would hang the connection.
      sendError(res, 500, (e as Error).message)
      return
    }
    if (req.method === 'HEAD') { send(res, 200, ''); return } // headers only, no body
    send(res, 200, body)
  }
}
