// Re-records tests/fixtures/build-log-months.json from n8builds.dev's public
// build log feed, which the E2E suite reads instead of the live one
// (BUILD_LOG_FIXTURE=1, app/api/build-log/route.ts).
//
//   node scripts/record-build-log-fixture.mjs
//
// It keeps the newest three months (the card's tests walk Dec, Nov, Oct and
// round again) and only the fields of the feed's version 1 contract. The
// recording is frozen: its `future` flags and `generatedAt` are the day it was
// made, so the tests never depend on today's date. After recording, update the
// figures tests/home.spec.ts asserts (month totals, a month's busiest day).
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const FEED = 'https://n8builds.dev/builds/months.json'
const OUT = fileURLToPath(new URL('../tests/fixtures/build-log-months.json', import.meta.url))
const KEEP = 3

// n8builds.dev challenges requests with no User-Agent (lib/buildLog.ts).
const response = await fetch(FEED, {
  headers: { 'User-Agent': 'n8builds-portfolio (+https://portfolio.n8builds.dev)' },
})
if (!response.ok) throw new Error(`${FEED} answered ${response.status}`)
const feed = await response.json()
if (feed.version !== 1 || !Array.isArray(feed.months)) throw new Error('unexpected feed shape')

const months = feed.months.slice(0, KEEP).map(({ id, title, changes, days }) => ({
  id,
  title,
  changes,
  days: days.map(({ day, count, future }) => (future ? { day, count, future: true } : { day, count })),
}))
const recording = { version: 1, url: feed.url, generatedAt: feed.generatedAt, months }
writeFileSync(OUT, `${JSON.stringify(recording, null, 1)}\n`)
console.log(`recorded ${months.map((m) => `${m.title} (${m.changes})`).join(', ')} as of ${feed.generatedAt}`)
