// Unit tests for lib/contactForm.ts (node --test). Nothing is sent: fetch is replaced.
import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { CONTACT_API, EMPTY, NOT_CONFIRMED, NOT_SENT, sendMessage, validate } from '../../lib/contactForm.ts'

const good = { name: 'Maya Lin', email: 'maya@example.com', topic: 'A role', message: 'Ten characters or more.' }
const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})
const answer = (reply: () => Promise<Response>) => {
  globalThis.fetch = reply as typeof fetch
}

test('every field is required, and a good message passes', () => {
  assert.deepEqual(Object.keys(validate(EMPTY)), ['name', 'email', 'topic', 'message'])
  assert.deepEqual(validate(good), {})
})

test('it refuses what the server would refuse', () => {
  const bad = (patch: Partial<typeof good>) => Object.keys(validate({ ...good, ...patch }))
  assert.deepEqual(bad({ name: 'x9' }), ['name'])
  assert.deepEqual(bad({ email: 'maya@localhost' }), ['email'])
  assert.deepEqual(bad({ email: 'ma..ya@example.com' }), ['email'])
  assert.deepEqual(bad({ topic: '   ' }), ['topic'])
  assert.deepEqual(bad({ topic: 'a'.repeat(121) }), ['topic'])
  assert.deepEqual(bad({ message: 'short' }), ['message'])
})

test('posts the message, token and honeypot to the one backend', async () => {
  let sent: [string, RequestInit] | undefined
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    sent = [url, init]
    return Response.json({})
  }) as typeof fetch
  assert.equal(await sendMessage(good, 'token', ''), null)
  assert.equal(sent?.[0], CONTACT_API)
  assert.deepEqual(JSON.parse(String(sent?.[1].body)), { ...good, turnstile: 'token', honeypot: '' })
})

test("shows the API's own words, and fixed ones for anything else", async () => {
  answer(async () => Response.json({ error: 'Verification failed.' }, { status: 400 }))
  assert.equal(await sendMessage(good, 't', ''), 'Verification failed.')
  answer(async () => new Response('Too many requests', { status: 429 }))
  assert.equal(await sendMessage(good, 't', ''), NOT_SENT)
  answer(async () => Response.json({ error: { code: 'x' } }, { status: 500 }))
  assert.equal(await sendMessage(good, 't', ''), NOT_SENT)
  answer(async () => Promise.reject(new TypeError('Failed to fetch')))
  assert.equal(await sendMessage(good, 't', ''), NOT_SENT)
  answer(async () => Promise.reject(new DOMException('slow', 'TimeoutError')))
  assert.equal(await sendMessage(good, 't', ''), NOT_CONFIRMED)
})
