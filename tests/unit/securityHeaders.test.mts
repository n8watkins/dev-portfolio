// Unit tests for lib/security/headers.mjs (node --test).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildContentSecurityPolicy, securityHeaders, sentryCspReportUri } from '../../lib/security/headers.mjs'
import { SENTRY_DSN } from '../../lib/sentryDsn.mjs'

const directive = (policy: string, name: string) =>
  policy.split('; ').find((d) => d.startsWith(`${name} `))?.slice(name.length + 1).split(' ') ?? []

test('production policy: no eval, no plugins, Turnstile the only frame, and the n8builds.dev API allowed', () => {
  const policy = buildContentSecurityPolicy()
  assert.ok(!directive(policy, 'script-src').includes("'unsafe-eval'"))
  assert.deepEqual(directive(policy, 'frame-src'), ['https://challenges.cloudflare.com'])
  assert.ok(directive(policy, 'script-src').includes('https://challenges.cloudflare.com'))
  assert.deepEqual(directive(policy, 'object-src'), ["'none'"])
  assert.deepEqual(directive(policy, 'frame-ancestors'), ["'none'"])
  assert.ok(directive(policy, 'connect-src').includes('https://n8builds.dev'))
  assert.ok(directive(policy, 'script-src').includes('https://www.googletagmanager.com'))
  // GA4's /g/collect hits on www.google.com (seen on n8builds.dev, Sentry N8BUILDS-3).
  assert.ok(directive(policy, 'connect-src').includes('https://www.google.com'))
  assert.ok(!policy.includes('vercel.live'))
  // Cloudflare Web Analytics: the beacon script and its endpoint.
  assert.ok(directive(policy, 'script-src').includes('https://static.cloudflareinsights.com'))
  assert.ok(directive(policy, 'connect-src').includes('https://cloudflareinsights.com'))
})

test('dev allows eval and the HMR websocket', () => {
  const dev = buildContentSecurityPolicy({ dev: true })
  assert.ok(directive(dev, 'script-src').includes("'unsafe-eval'"))
  assert.ok(directive(dev, 'connect-src').includes('ws:'))
})

test('violations report to the portfolio Sentry project', () => {
  assert.equal(
    sentryCspReportUri(SENTRY_DSN),
    'https://o4507767562371072.ingest.us.sentry.io/api/4507817472098304/security/?sentry_key=5fe024399bcfe69a9436b0e5fa84c17d'
  )
  assert.equal(sentryCspReportUri('not a url'), null)
  const headers = securityHeaders({ sentryDsn: SENTRY_DSN })
  const csp = headers.find((h) => h.key === 'Content-Security-Policy')?.value ?? ''
  assert.match(csp, /report-uri https:\/\/o4507767562371072\.ingest\.us\.sentry\.io\//)
  assert.ok(headers.some((h) => h.key === 'Reporting-Endpoints'))
})
