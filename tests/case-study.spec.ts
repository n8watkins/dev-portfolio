import { test, expect, type Page } from './fixtures/test'

/**
 * A project's case study, as an unlisted preview (owner, 2026-12-16): NetTrailers'
 * first, at /preview/case-study/net-trailers, from the template ported from
 * n8builds.dev. Two problems, each with a flow diagram drawn from data: left to
 * right on a wide screen, top to bottom on a phone, readable without touching
 * it, and a yes or no at a question lights that path and says what happens.
 * Nothing links here, and the project's own page is unchanged.
 */

const PAGE = '/preview/case-study/net-trailers'

const flow = (page: Page, id: string) => page.locator(`[data-flow="${id}"]`)
const node = (page: Page, flowId: string, id: string) =>
  flow(page, flowId).locator(`[data-flow-node="${id}"]`)
const answer = (page: Page, flowId: string, question: string, a: 'yes' | 'no') =>
  node(page, flowId, question).locator(`[data-flow-answer="${a}"]`)

test('loads unlisted, with both problems, and a yes or no lights its path', async ({
  page,
  request,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(PAGE)

  // Unlisted: noindex, out of the sitemap, and the project's page doesn't link here.
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('/preview')
  await expect(page.locator('[data-case-study-title]')).toHaveText(
    'NetTrailers: an open AI search and a strict child filter'
  )
  for (const name of [
    'An AI search anyone can use, and no one can use up',
    'A child filter that holds when the ratings have gaps',
  ]) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible()
  }

  // Each diagram reads whole before anyone touches it.
  await expect(page.locator('[data-flow]')).toHaveCount(2)
  await expect(page.locator('[data-flow-node][data-state="idle"]')).toHaveCount(15)
  const f = flow(page, 'child-safety')
  const outcome = f.locator('[data-flow-outcome]')
  await expect(outcome).toHaveText('Tap yes or no at a question to follow one path.')

  // A later question answers the ones on the way to it, and dims the rest.
  await f.scrollIntoViewIfNeeded()
  await answer(page, 'child-safety', 'rated', 'no').click()
  await expect(answer(page, 'child-safety', 'lookup', 'yes')).toHaveAttribute(
    'aria-pressed',
    'true'
  )
  for (const id of ['film', 'lookup', 'rated', 'unrated'])
    await expect(node(page, 'child-safety', id)).toHaveAttribute('data-state', 'lit')
  for (const id of ['allowed', 'show', 'hide', 'failed'])
    await expect(node(page, 'child-safety', id)).toHaveAttribute('data-state', 'dim')
  await expect(outcome).toHaveAttribute('data-tone', 'fallback')
  await expect(outcome).toContainText('Hide it until TMDB lists one.')

  // Show every path puts the diagram back as it started.
  await f.locator('[data-flow-reset]').click()
  await expect(f.locator('[data-flow-node][data-state="idle"]')).toHaveCount(8)

  // The project page is the same as before: no link to the case study.
  await page.goto('/projects/net-trailers')
  await expect(page.locator('a[href*="/preview"]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('runs left to right on a wide screen, and top to bottom on a phone', async ({ page }) => {
  const box = async (id: string) =>
    (await node(page, 'ai-search', id).locator('> div').boundingBox())!

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(PAGE)
  const [quota, first, picks, busy] = [
    await box('quota'),
    await box('first'),
    await box('picks'),
    await box('busy'),
  ]
  expect(first.x).toBeGreaterThan(quota.x + quota.width)
  expect(picks.x).toBeGreaterThan(first.x + first.width)
  // The turn goes down a row, one column on.
  expect(busy.y).toBeGreaterThan(first.y + first.height)
  await expect(flow(page, 'ai-search').locator('svg path')).toHaveCount(6)

  await page.setViewportSize({ width: 320, height: 800 })
  await page.reload()
  const [q, f] = [await box('quota'), await box('first')]
  expect(f.y).toBeGreaterThan(q.y + q.height)
  // Readable: the deepest boxes still get most of the width, and nothing scrolls sideways.
  expect((await box('backup')).width).toBeGreaterThan(320 * 0.55)
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  )
  expect(overflow).toBeLessThanOrEqual(0)
})
