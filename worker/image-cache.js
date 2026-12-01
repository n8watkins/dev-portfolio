// A day of cache for the image optimizer (/_next/image).
//
// next.config.mjs sets images.minimumCacheTTL, but OpenNext on Workers answers
// /_next/image without any Cache-Control (and runs Cloudflare Images on every
// request), so browsers asked again every time and nothing kept the result.
// Here a 200 image with no Cache-Control of its own gets one day for browsers,
// and the Worker keeps it in the colo's Cache API (caches.default), so a repeat
// costs no image work.
//
// The Cache API keeps one copy per value of a Vary header, compared verbatim,
// and every browser words Accept its own way. The key therefore keeps only the
// part of Accept that picks the format: at most three copies of each picture.
// The origin gets that same normalized request, so what it answers is always
// what the key says it is.
//
// Only a plain 200 image is stored: no errors, no redirects, no cookies, and
// nothing that already says how long it may be kept.

import { IMAGE_FORMATS } from '../lib/image-formats.mjs'

/** One day for browsers, and a day more of showing the old one while it refreshes. */
export const IMAGE_CACHE_CONTROL = 'public, max-age=86400, stale-while-revalidate=86400'

/**
 * Whether the worker handles this request: a GET of /_next/image.
 * @param {Request} request
 */
function isImageRequest(request) {
  return request.method === 'GET' && new URL(request.url).pathname === '/_next/image'
}

/**
 * The request with Accept cut down to the format it decides.
 * @param {Request} request
 */
export function imageKey(request) {
  const accept = request.headers.get('accept') ?? ''
  const keyed = new Request(request)
  keyed.headers.set('accept', IMAGE_FORMATS.find((format) => accept.includes(format)) ?? '*/*')
  return keyed
}

/** @param {Response} response */
function isCacheable(response) {
  return (
    response.status === 200 &&
    !response.headers.has('Cache-Control') &&
    !response.headers.has('Set-Cookie') &&
    (response.headers.get('Content-Type') ?? '').startsWith('image/')
  )
}

/**
 * Answers /_next/image from the cache, or from `origin` and then stores it.
 * Everything else is `origin`'s answer untouched.
 * @param {Request} request
 * @param {{ waitUntil(promise: Promise<unknown>): void }} ctx
 * @param {(request: Request) => Promise<Response>} origin
 * @param {{ match(request: Request): Promise<Response | undefined>, put(request: Request, response: Response): Promise<void> }} [cache]
 * @returns {Promise<Response>}
 */
export async function withImageCache(request, ctx, origin, cache = caches.default) {
  if (!isImageRequest(request)) return origin(request)
  const key = imageKey(request)
  const hit = await cache.match(key)
  if (hit) {
    const copy = new Response(hit.body, hit)
    copy.headers.set('X-Image-Cache', 'HIT')
    return copy
  }
  const response = await origin(key)
  if (!isCacheable(response)) return response
  const fresh = new Response(response.body, response)
  fresh.headers.set('Cache-Control', IMAGE_CACHE_CONTROL)
  const stored = fresh.clone()
  ctx.waitUntil(cache.put(key, stored))
  fresh.headers.set('X-Image-Cache', 'MISS')
  return fresh
}
