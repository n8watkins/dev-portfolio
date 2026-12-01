// Unit tests for worker/image-cache.js (node --test): /_next/image answers get
// a one-day Cache-Control for browsers and are kept by the edge, one copy per
// format the browser can take.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { imageKey, withImageCache, IMAGE_CACHE_CONTROL } from '../../worker/image-cache.js'

const IMAGE = 'https://portfolio.n8builds.dev/_next/image?url=%2Fabout%2Fteaching.webp&w=640&q=75'
const at = (url: string, accept?: string, method = 'GET') =>
  new Request(url, { method, headers: accept ? { accept } : {} })

/** A stand-in for caches.default: the real one matches by URL, then Vary. */
function fakeCache() {
  const store = new Map<string, Response>()
  const key = (request: Request) => `${request.url}|${request.headers.get('accept')}`
  return {
    store,
    async match(request: Request) {
      return store.get(key(request))?.clone()
    },
    async put(request: Request, response: Response) {
      store.set(key(request), response)
    },
  }
}
const ctx = () => {
  const pending: Promise<unknown>[] = []
  return { pending, waitUntil: (p: Promise<unknown>) => void pending.push(p) }
}
const image = (headers: Record<string, string> = {}, status = 200) =>
  new Response('bytes', { status, headers: { 'Content-Type': 'image/avif', Vary: 'Accept', ...headers } })

test('the key keeps only the part of Accept that picks the format', () => {
  const chrome = 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
  const safari = 'image/webp,image/avif,*/*'
  assert.equal(imageKey(at(IMAGE, chrome)).headers.get('accept'), 'image/avif')
  assert.equal(imageKey(at(IMAGE, safari)).headers.get('accept'), 'image/avif')
  assert.equal(imageKey(at(IMAGE, 'image/webp,*/*')).headers.get('accept'), 'image/webp')
  assert.equal(imageKey(at(IMAGE, 'image/png,*/*')).headers.get('accept'), '*/*')
  assert.equal(imageKey(at(IMAGE)).headers.get('accept'), '*/*')
})

test('a 200 image with no Cache-Control gets one day for browsers and is stored', async () => {
  const cache = fakeCache()
  const c = ctx()
  const res = await withImageCache(at(IMAGE, 'image/avif'), c, async () => image(), cache)
  assert.equal(res.headers.get('Cache-Control'), IMAGE_CACHE_CONTROL)
  assert.match(IMAGE_CACHE_CONTROL, /public, max-age=86400/)
  assert.equal(await res.text(), 'bytes')
  await Promise.all(c.pending)
  assert.equal(cache.store.size, 1)
})

test('a repeat is answered by the cache without running the origin', async () => {
  const cache = fakeCache()
  let runs = 0
  const origin = async () => (runs++, image())
  for (let i = 0; i < 3; i++) {
    const c = ctx()
    const res = await withImageCache(at(IMAGE, 'image/avif,image/webp'), c, origin, cache)
    assert.equal(res.headers.get('Cache-Control'), IMAGE_CACHE_CONTROL)
    assert.equal(res.headers.get('X-Image-Cache'), i === 0 ? 'MISS' : 'HIT')
    await Promise.all(c.pending)
  }
  assert.equal(runs, 1)
})

test('browsers that word Accept differently share one copy; other formats do not', async () => {
  const cache = fakeCache()
  let runs = 0
  const origin = async () => (runs++, image())
  for (const accept of ['image/avif,image/webp,*/*', 'image/webp,image/avif,*/*', 'image/webp,*/*']) {
    const c = ctx()
    await withImageCache(at(IMAGE, accept), c, origin, cache)
    await Promise.all(c.pending)
  }
  assert.equal(runs, 2)
})

test('the origin sees the normalized Accept, so the copy matches its key', async () => {
  let seen = ''
  await withImageCache(
    at(IMAGE, 'image/webp,image/avif,*/*;q=0.8'),
    ctx(),
    async (request: Request) => {
      seen = request.headers.get('accept') ?? ''
      return image()
    },
    fakeCache()
  )
  assert.equal(seen, 'image/avif')
})

test('errors, redirects and responses with their own Cache-Control are not touched or stored', async () => {
  const cases: [Response, string | null][] = [
    [image({}, 400), null],
    [image({}, 404), null],
    [image({}, 500), null],
    [image({ 'Cache-Control': 'public, max-age=60' }), 'public, max-age=60'],
    [image({ 'Cache-Control': 'no-store' }), 'no-store'],
  ]
  for (const [res, expected] of cases) {
    const cache = fakeCache()
    const c = ctx()
    const out = await withImageCache(at(IMAGE, 'image/avif'), c, async () => res, cache)
    await Promise.all(c.pending)
    assert.equal(out.headers.get('Cache-Control'), expected)
    assert.equal(cache.store.size, 0)
  }
})

test('a response that sets a cookie or is not an image is not stored', async () => {
  for (const res of [image({ 'Set-Cookie': 'a=b' }), image({ 'Content-Type': 'text/html' })]) {
    const cache = fakeCache()
    const c = ctx()
    await withImageCache(at(IMAGE, 'image/avif'), c, async () => res, cache)
    await Promise.all(c.pending)
    assert.equal(cache.store.size, 0)
  }
})

test('only GET /_next/image is handled; everything else goes straight to the origin', async () => {
  const cache = fakeCache()
  for (const request of [
    at('https://portfolio.n8builds.dev/projects'),
    at(IMAGE, 'image/avif', 'HEAD'),
    at(IMAGE.replace('/_next/image', '/_next/imagery'), 'image/avif'),
  ]) {
    const out = await withImageCache(request, ctx(), async () => new Response('x'), cache)
    assert.equal(out.headers.get('Cache-Control'), null)
  }
  assert.equal(cache.store.size, 0)
})
