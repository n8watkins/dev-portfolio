// Sentry tunnel: the browser SDK posts envelopes to /monitoring (same origin,
// so ad blockers and the CSP allow them) and we forward them to Sentry.
//
// This replaces @sentry/nextjs's `tunnelRoute` rewrite, which forwards to any
// Sentry org and project named in the query string, making the site an open
// relay. Here an envelope is forwarded only if its DSN is this site's own.
//
// In production the Worker answers /monitoring itself, before Next
// (worker/index.js), which is cheaper. app/monitoring/route.ts keeps the same
// answer for `next dev` and `next start`. The same file as n8builds-web's.

/** The URL path the browser SDK posts to (lib/sentry/init.ts `tunnel`). */
export const TUNNEL_PATH = '/monitoring'

function parseDsn(value: unknown) {
  if (typeof value !== 'string' || !value) return null
  try {
    const url = new URL(value)
    const projectId = url.pathname.replace(/^\/+|\/+$/g, '')
    return /^\d+$/.test(projectId) ? { host: url.host, projectId } : null
  } catch {
    return null
  }
}

/**
 * The most one envelope may hold. A session replay's part is at most 20 MB
 * before it is compressed, so nothing the browser SDK sends comes near this.
 */
export const MAX_ENVELOPE_BYTES = 20 * 1024 * 1024

/** The body, or null once it is larger than an envelope may be (whatever its Content-Length says). */
async function readEnvelope(request: Request): Promise<Uint8Array<ArrayBuffer> | null> {
  if (Number(request.headers.get('content-length')) > MAX_ENVELOPE_BYTES) return null
  if (!request.body) return new Uint8Array()
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > MAX_ENVELOPE_BYTES) {
      await reader.cancel().catch(() => {})
      return null
    }
    chunks.push(value)
  }
  const body = new Uint8Array(size)
  let at = 0
  for (const chunk of chunks) {
    body.set(chunk, at)
    at += chunk.byteLength
  }
  return body
}

/**
 * Forwards one envelope to this site's own Sentry project.
 * @param request the browser's POST
 * @param dsn this site's DSN; without one the tunnel is off (404)
 */
export async function forwardEnvelope(request: Request, dsn: string | undefined): Promise<Response> {
  const ours = parseDsn(dsn)
  if (!ours) return new Response(null, { status: 404 })

  // An envelope is a JSON header line followed by items, which may be binary
  // (compressed replays), so only the first line is decoded.
  const body = await readEnvelope(request)
  if (!body) return new Response(null, { status: 413 })
  const newline = body.indexOf(0x0a)
  let target
  try {
    const header = JSON.parse(new TextDecoder().decode(newline === -1 ? body : body.subarray(0, newline)))
    target = parseDsn(header?.dsn)
  } catch {
    target = null
  }
  if (!target || target.host !== ours.host || target.projectId !== ours.projectId) {
    return new Response(null, { status: 400 })
  }

  const upstream = await fetch(`https://${ours.host}/api/${ours.projectId}/envelope/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-sentry-envelope' },
    body,
  })
  return new Response(null, { status: upstream.status })
}
