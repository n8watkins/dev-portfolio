// The Sentry tunnel (lib/sentry/tunnel.ts). In production the Worker answers
// /monitoring before Next (worker/index.js); this route serves `next dev` and
// `next start` the same way.
import { forwardEnvelope } from '@/lib/sentry/tunnel'
import { SENTRY_DSN } from '@/lib/sentryDsn.mjs'

export function POST(request: Request) {
  return forwardEnvelope(request, SENTRY_DSN)
}
