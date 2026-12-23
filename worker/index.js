// The Worker's entry point (wrangler.jsonc "main"): the OpenNext build of the
// site (.open-next/worker.js, written by `opennextjs-cloudflare build`),
// wrapped by Sentry. See DEPLOY.md.
import * as Sentry from '@sentry/cloudflare'
import openNext from '../.open-next/worker.js'
import { TUNNEL_PATH, forwardEnvelope } from '../lib/sentry/tunnel'
import { SENTRY_DSN } from '../lib/sentryDsn.mjs'
import { healthCheck } from './health.js'
import { withImageCache } from './image-cache.js'
import { missingFile } from './missing-file.js'

// The Durable Objects (wrangler.jsonc durable_objects): the ISR revalidation
// queue, and /api/where's rate-limit counters.
export { DOQueueHandler } from '../.open-next/worker.js'
export { RateLimitCounter } from './rate-limit-counter.js'

/**
 * Next marks prerendered pages `s-maxage=<revalidate>, stale-while-revalidate`
 * for a CDN in front of it. There is none here (OpenNext's own cache in R2
 * plays that part), and Firefox applies stale-while-revalidate itself, so a
 * second visit would show the old page first. Browsers get what Vercel sent
 * them instead: revalidate every time.
 * @param {Response} response
 */
function forBrowsers(response) {
  if (!response.headers.get('Cache-Control')?.includes('s-maxage')) return response
  const fresh = new Response(response.body, response)
  fresh.headers.set('Cache-Control', 'public, max-age=0, must-revalidate')
  return fresh
}

/**
 * The browser's Sentry reports (lib/sentry/tunnel.ts), answered before Next.
 * The limit is far above what one visitor's browser sends; the SDK takes a 429
 * as "wait a minute".
 * @param {Request} request
 * @param {{ SENTRY_RELAY_RATE_LIMITER: RateLimit }} env
 */
async function sentryReport(request, env) {
  if (request.method !== 'POST' || new URL(request.url).pathname !== TUNNEL_PATH) return null
  const { success } = await env.SENTRY_RELAY_RATE_LIMITER.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' })
  if (!success) return new Response(null, { status: 429, headers: { 'Retry-After': '60' } })
  return forwardEnvelope(request, SENTRY_DSN)
}

const worker = {
  /**
   * @param {Request} request
   * @param {any} env
   * @param {ExecutionContext} ctx
   */
  async fetch(request, env, ctx) {
    return (
      (await sentryReport(request, env)) ??
      healthCheck(request) ??
      missingFile(request) ??
      forBrowsers(await withImageCache(request, ctx, (req) => openNext.fetch(req, env, ctx)))
    )
  },
}

// Server errors and traces, as sentry.server.config.ts sets them up under
// `next start` (on Workers that file only passes on the release).
export default Sentry.withSentry(() => ({ dsn: SENTRY_DSN, tracesSampleRate: 1 }), worker)
