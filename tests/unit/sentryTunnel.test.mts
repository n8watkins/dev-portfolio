// Unit tests for lib/sentry/tunnel.ts (node --test).
import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { MAX_ENVELOPE_BYTES, forwardEnvelope } from '../../lib/sentry/tunnel.ts'

const DSN = 'https://publickey@o111.ingest.us.sentry.io/222'
const realFetch = globalThis.fetch
const sent: string[] = []
const stub = () => {
  sent.length = 0
  globalThis.fetch = (async (url: string) => {
    sent.push(String(url))
    return new Response(null, { status: 200 })
  }) as typeof fetch
}
afterEach(() => {
  globalThis.fetch = realFetch
})

// As SDK 11 posts it: no org or project in the address, only the DSN in the envelope.
const envelope = (dsn: unknown, headers = {}) =>
  new Request('https://portfolio.n8builds.dev/monitoring', {
    method: 'POST',
    headers,
    body: `${JSON.stringify({ dsn })}\n{"type":"event"}\n{}`,
  })

test("a report for this site's own project is forwarded", async () => {
  stub()
  assert.equal((await forwardEnvelope(envelope(DSN), DSN)).status, 200)
  assert.deepEqual(sent, ['https://o111.ingest.us.sentry.io/api/222/envelope/'])
})

test('any other project, or no DSN, is refused', async () => {
  stub()
  for (const other of ['https://k@o111.ingest.us.sentry.io/333', 'https://k@evil.example/222', undefined]) {
    assert.equal((await forwardEnvelope(envelope(other), DSN)).status, 400)
  }
  assert.deepEqual(sent, [])
})

test('an oversized report is refused, and without a DSN the tunnel is off', async () => {
  stub()
  const large = envelope(DSN, { 'content-length': String(MAX_ENVELOPE_BYTES + 1) })
  assert.equal((await forwardEnvelope(large, DSN)).status, 413)
  assert.equal((await forwardEnvelope(envelope(DSN), undefined)).status, 404)
  assert.deepEqual(sent, [])
})
