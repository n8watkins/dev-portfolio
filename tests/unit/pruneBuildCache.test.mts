// After each deploy only the newest two builds' caches stay in R2
// (scripts/prune-build-cache.mjs). No network: the plan is made from stand-in listings.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  cacheBucket,
  parseJsonc,
  planPrune,
  uploadedBuild,
} from '../../scripts/prune-build-cache.mjs'

const obj = (build: string, n: number, day: number, ext = 'cache', size = 100) => ({
  key: `incremental-cache/${build}/${n.toString(16).padStart(64, '0')}.${ext}`,
  size: String(size),
  last_modified: `2026-12-${String(day).padStart(2, '0')}T12:00:00.000Z`,
})

test('keeps the uploaded build and the newest other one, and removes the rest', () => {
  const plan = planPrune(
    [
      obj('old-A', 1, 3),
      obj('old-A', 2, 3, 'fetch'),
      obj('prev_B', 3, 10),
      obj('live-C', 4, 11),
      obj('older-D', 5, 5, 'composable', 250),
    ],
    'live-C'
  )
  assert.deepEqual(plan.kept, ['live-C', 'prev_B'])
  assert.deepEqual([...plan.removed].sort(), ['old-A', 'older-D'])
  assert.equal(plan.keys.length, 3)
  assert.equal(plan.bytes, 450)
  assert.ok(!plan.keys.some((k: string) => k.includes('live-C') || k.includes('prev_B')))
})

test('keeps the uploaded build even when older builds have newer entries', () => {
  const plan = planPrune(
    [obj('uploaded', 1, 4), obj('busy', 2, 12), obj('other', 3, 8)],
    'uploaded'
  )
  assert.deepEqual(plan.kept, ['uploaded', 'busy'])
  assert.deepEqual(plan.removed, ['other'])
})

test('has nothing to remove with one or two builds', () => {
  assert.deepEqual(planPrune([obj('live', 1, 1)], 'live').keys, [])
  assert.deepEqual(planPrune([obj('live', 1, 2), obj('prev', 2, 1)], 'live').keys, [])
})

test('deletes nothing when the uploaded build is missing or a key is not in the layout', () => {
  assert.throws(() => planPrune([obj('a', 1, 1), obj('b', 2, 2)], 'missing'), /not in the bucket/)
  const stray = {
    key: 'incremental-cache/notes.txt',
    size: '1',
    last_modified: '2026-12-01T00:00:00.000Z',
  }
  assert.throws(() => planPrune([obj('live', 1, 1), stray], 'live'), /unexpected key/)
})

test('finds the cache bucket in wrangler.jsonc', () => {
  const config = parseJsonc(readFileSync('wrangler.jsonc', 'utf8'))
  assert.equal(cacheBucket(config).bucket, 'dev-portfolio-opennext-cache')
  assert.match(cacheBucket(config).accountId, /^[0-9a-f]{32}$/)
  assert.throws(
    () => cacheBucket({ ...config, r2_buckets: [] }),
    /no NEXT_INC_CACHE_R2_BUCKET bucket/
  )
})

test('reads the uploaded build id from the OpenNext cache folder', () => {
  const dir = mkdtempSync(join(tmpdir(), 'prune-cache-'))
  try {
    mkdirSync(join(dir, '__fetch', 'abc'), { recursive: true })
    mkdirSync(join(dir, 'abc'))
    assert.equal(uploadedBuild(dir), 'abc')
    mkdirSync(join(dir, 'def'))
    assert.throws(() => uploadedBuild(dir), /expected one build folder/)
  } finally {
    rmSync(dir, { recursive: true })
  }
})
