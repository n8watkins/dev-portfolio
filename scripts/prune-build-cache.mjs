#!/usr/bin/env node
// Removes the page caches of old builds from the Worker's R2 cache bucket,
// after a deploy (.github/workflows/deploy.yml):
//   node scripts/prune-build-cache.mjs [--dry-run]
//
// Why: OpenNext keeps every ISR entry under the build that wrote it,
// `incremental-cache/<build id>/<sha256 of the key>.cache|.fetch|.composable`,
// and a Worker only ever reads its own build's folder. So each deploy leaves
// the previous folder (about 2.3 MB) behind: 53 builds and 125 MB on
// 2026-12-23, with the bucket's 30-day expiry rule on.
//
// It keeps the build this deploy uploaded (the one folder under
// .open-next/cache, besides __fetch) and the newest other build, which the
// previous Worker version may still be serving and `wrangler rollback` goes
// back to, and deletes the rest. It deletes nothing when the uploaded build is
// not in the bucket, or when a key is not in OpenNext's layout.
//
// The same script runs in n8watkins/n8builds-web and n8watkins/portfolio-rank.
import { readdirSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

/** OpenNext's default prefix; wrangler.jsonc sets no NEXT_INC_CACHE_R2_PREFIX. */
export const PREFIX = 'incremental-cache/'
const BINDING = 'NEXT_INC_CACHE_R2_BUCKET'
const KEY = /^incremental-cache\/([A-Za-z0-9_-]+)\/[0-9a-f]{64}\.(cache|fetch|composable)$/

/** JSON with comments; text inside strings (a URL's //) stays as it is. */
export function parseJsonc(text) {
  return JSON.parse(
    text.replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, str) => str ?? '')
  )
}

/** The cache bucket and account in wrangler.jsonc. */
export function cacheBucket(config) {
  if (config.vars?.NEXT_INC_CACHE_R2_PREFIX)
    throw new Error('NEXT_INC_CACHE_R2_PREFIX is set; this script only knows the default prefix')
  const bucket = (config.r2_buckets ?? []).find((b) => b.binding === BINDING)?.bucket_name
  if (!bucket) throw new Error(`no ${BINDING} bucket in wrangler.jsonc`)
  if (!config.account_id) throw new Error('wrangler.jsonc has no account_id')
  return { accountId: config.account_id, bucket }
}

/** The build id the deploy uploaded: the one folder under .open-next/cache besides __fetch. */
export function uploadedBuild(cacheDir = '.open-next/cache') {
  const ids = readdirSync(cacheDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== '__fetch')
    .map((d) => d.name)
  if (ids.length !== 1)
    throw new Error(`expected one build folder in ${cacheDir}, found ${ids.length}`)
  return ids[0]
}

/**
 * Which builds stay and which keys go. `objects` are R2 listings
 * ({ key, size, last_modified }); the current build and the newest other
 * builds (by their newest object) stay, `keep` builds in all.
 */
export function planPrune(objects, current, keep = 2) {
  const builds = new Map()
  for (const o of objects) {
    const m = KEY.exec(o.key)
    if (!m) throw new Error(`unexpected key in the cache bucket: ${o.key}`)
    const b = builds.get(m[1]) ?? { id: m[1], keys: [], bytes: 0, newest: '' }
    b.keys.push(o.key)
    b.bytes += Number(o.size) || 0
    if (o.last_modified > b.newest) b.newest = o.last_modified
    builds.set(m[1], b)
  }
  if (!builds.has(current))
    throw new Error(`the uploaded build ${current} is not in the bucket; deleting nothing`)
  const others = [...builds.values()]
    .filter((b) => b.id !== current)
    .sort((a, b) => (a.newest < b.newest ? 1 : -1))
  const removed = others.slice(Math.max(0, keep - 1))
  return {
    kept: [current, ...others.slice(0, Math.max(0, keep - 1)).map((b) => b.id)],
    removed: removed.map((b) => b.id),
    keys: removed.flatMap((b) => b.keys),
    bytes: removed.reduce((sum, b) => sum + b.bytes, 0),
  }
}

async function api(token, method, path, { query, body } = {}) {
  const url = new URL(`https://api.cloudflare.com/client/v4${path}`)
  for (const [k, v] of Object.entries(query ?? {}))
    if (v !== undefined) url.searchParams.set(k, String(v))
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const json = await res.json().catch(() => null)
  if (!res.ok || !json?.success) {
    const errors = (json?.errors ?? []).map((e) => `${e.code} ${e.message}`).join('; ')
    throw new Error(`${method} ${url.pathname}: HTTP ${res.status} ${errors}`)
  }
  return json
}

async function listObjects(token, accountId, bucket) {
  const objects = []
  let cursor
  do {
    const page = await api(token, 'GET', `/accounts/${accountId}/r2/buckets/${bucket}/objects`, {
      query: { prefix: PREFIX, per_page: 1000, cursor },
    })
    objects.push(...page.result)
    cursor = page.result_info?.is_truncated ? page.result_info.cursor : undefined
  } while (cursor)
  return objects
}

async function main() {
  const dryRun = process.argv.includes('--dry-run')
  const token = process.env.CLOUDFLARE_API_TOKEN
  if (!token) throw new Error('CLOUDFLARE_API_TOKEN is not set')
  const { accountId, bucket } = cacheBucket(parseJsonc(readFileSync('wrangler.jsonc', 'utf8')))
  const current = uploadedBuild()
  const plan = planPrune(await listObjects(token, accountId, bucket), current)
  const mb = (plan.bytes / 1e6).toFixed(1)
  console.log(
    `${bucket}: keeping ${plan.kept.join(', ')} (uploaded: ${current}); ${plan.removed.length} old builds, ${plan.keys.length} objects, ${mb} MB to remove`
  )
  if (dryRun) return
  for (let i = 0; i < plan.keys.length; i += 1000) {
    await api(token, 'DELETE', `/accounts/${accountId}/r2/buckets/${bucket}/objects`, {
      body: plan.keys.slice(i, i + 1000),
    })
  }
  if (plan.keys.length) console.log(`removed ${plan.keys.length} objects`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(`::warning::Old page caches were not removed: ${e.message}`)
    process.exitCode = 1
  })
}
