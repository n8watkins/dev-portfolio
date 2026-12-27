import { test, expect } from './fixtures/test'

/**
 * Every page's footer carries the hero's two cards, n8builds.dev (where I
 * build in public) and Tech for Pros (where I work), above the site map
 * (owner, 2026-11-08; the big workshop pitches are gone).
 */
test("every page's footer has my two sites' cards and the site map", async ({ page }) => {
  for (const path of ['/', '/projects', '/stack', '/about', '/projects/net-trailers']) {
    await page.goto(path)
    const footer = page.locator('footer')
    await expect(footer.getByRole('link', { name: /I build in public\s*n8builds\.dev/ }), path).toHaveAttribute(
      'href',
      /n8builds\.dev/
    )
    await expect(footer.getByRole('link', { name: /Where I work\s*techforpros\.com/ }), path).toHaveAttribute(
      'href',
      'https://techforpros.com'
    )
    const map = footer.getByRole('navigation', { name: 'Site map' })
    for (const name of ['Projects', 'Stack', 'About me', 'Resume', 'Contact', 'Build log']) {
      await expect(map.getByRole('link', { name: new RegExp(`^${name}`) }).first(), `${path} ${name}`).toBeAttached()
    }
  }
  // No workshop pitches left anywhere.
  await page.goto('/')
  await expect(page.getByRole('article', { name: /Run a service business/ })).toHaveCount(0)
})

/**
 * The n8builds.dev teaser under the projects: one build at a time, each with
 * "See the build" on its n8builds.dev page, and its live site when it has one
 * (owner, 2026-10-26).
 */
test('the n8builds.dev teaser links each build to its n8builds.dev page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const teaser = page.getByRole('region', { name: /n8builds\.dev/ })
  await teaser.scrollIntoViewIfNeeded()
  for (const [name, slug, live] of [
    ['Solara', 'solara', 'https://solara-uv.web.app'],
    ['n8games', 'n8games', 'https://partygames.n8builds.dev'],
    ['VoiceDock', 'voicedock', null],
    ['TL;DW', 'tldw', null],
  ] as const) {
    // A click that lands before the carousel hydrates does nothing (seen in
    // Firefox on CI), so click until the counter shows the build.
    await expect(async () => {
      await teaser.getByRole('button', { name: `Show ${name}` }).click()
      await expect(teaser.getByText(new RegExp(`^${name}, \\d+ of \\d+$`))).toBeVisible({ timeout: 1000 })
    }).toPass()
    const link = teaser.getByRole('link', { name: `See the build: ${name} on n8builds.dev` })
    await expect(link).toHaveAttribute('href', `https://n8builds.dev/builds/${slug}`)
    await expect(link).toHaveAttribute('target', '_blank')
    const site = teaser.getByRole('link', { name: `Live site of ${name} (opens in a new tab)` })
    if (live) await expect(site).toHaveAttribute('href', live)
    else await expect(site).toHaveCount(0)
  }
  // An upcoming build offers its waitlist on n8builds.dev, with it ticked, and its landing page.
  await expect(async () => {
    await teaser.getByRole('button', { name: 'Show Pivot' }).click()
    await expect(teaser.getByText(/^Pivot, \d+ of \d+$/)).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(teaser.getByRole('link', { name: /^Join the waitlist for Pivot/ })).toHaveAttribute(
    'href',
    'https://n8builds.dev/upcoming?interest=pivot#waitlist'
  )
  await expect(teaser.getByRole('link', { name: /^Its landing page/ })).toHaveAttribute(
    'href',
    'https://pivot.n8builds.dev/welcome'
  )
  await expect(teaser.getByRole('link', { name: /See the build: Pivot/ })).toHaveCount(0)
  // Eight in all, a dot each, in n8builds.dev's order (2026-12-13), Pivot last. Piper TTS is
  // VoiceDock since 2026-11-02. KeysReady left the teaser on 2026-11-11 (owner: it is not teased
  // for now).
  await expect(teaser.getByRole('button', { name: /^Show / })).toHaveCount(8)
  await expect(teaser.getByText(/^Pivot, 8 of 8$/)).toBeVisible()
  await expect(teaser.getByRole('button', { name: 'Show Piper TTS' })).toHaveCount(0)
  await expect(teaser.getByRole('button', { name: 'Show KeysReady' })).toHaveCount(0)
  await expect(teaser).not.toContainText('KeysReady')
  await expect(page.locator('a[href*="keysready"], img[src*="keysready"]')).toHaveCount(0)
  // The hero's card counts every build page on n8builds.dev's /builds (13 on 2026-12-13), not
  // the teaser's picks.
  await expect(page.getByRole('link', { name: /13 builds · all open source/ }).first()).toBeVisible()
})

/**
 * The bento's build log card (rounds 4 and 5 of 2026-11-09, reworked
 * 2026-11-25): a month of n8builds.dev's build log, from its JSON (here the
 * fixture, recorded 2026-12-02 by scripts/record-build-log-fixture.mjs: December
 * 2026 has 27 and 11 changes on its first two days and the rest still to come,
 * November 2026 is whole with 852 in 30 days, October 2026 has 238 and a quiet
 * first twenty days). Month arrows top left, a readout, a
 * chart of block stacks whose days light up, and two plain text links along
 * the bottom: n8builds.dev and the build log.
 */
/**
 * How long the card may take to load its months. Under load WebKit can take
 * 8 to 12 s from navigation to a loaded card (2026-11-25, twelve test workers
 * on a busy machine: the page drew 4 to 6 frames in its first 8 s), well past
 * the 5 s an expect waits by default.
 */
const LOADED = { timeout: 20_000 }

/**
 * Waits until every box around the build log card (the bento cell, which rises 25px and
 * scales up from 95% as it arrives, even under reduced motion) is at rest. Measured or
 * clicked before then, the card is still on its way: on WebKit under load a click aimed at
 * an arrow landed on the card's padding (2026-11-26, 6 of 100), and on a phone the two
 * footer links, read one after the other, were 2.6px apart.
 */
async function cellAtRest(card: import('@playwright/test').Locator) {
  await expect
    .poll(() =>
      card.evaluate((el) => {
        const moving: string[] = []
        for (let at = el.parentElement; at && at !== document.body; at = at.parentElement) {
          const s = getComputedStyle(at)
          const still = s.transform === 'none' || s.transform === 'matrix(1, 0, 0, 1, 0, 0)'
          if (!still || s.opacity !== '1') moving.push(at.className)
        }
        return moving
      })
    )
    .toEqual([])
}

test('the build log card shows a month, cycles the months, and links the site and the log', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const card = page.locator('[data-build-log]')
  await card.scrollIntoViewIfNeeded()
  await expect(card).toHaveAttribute('data-build-log', 'ready', LOADED)
  await expect(card).toHaveAttribute('data-settled', '', LOADED)
  await cellAtRest(card)
  await expect(card.locator('[data-month]')).toHaveText('December 2026')
  await expect(card.locator('[data-changes]')).toHaveText('38')
  // A slot per day; the two days so far are buttons named with their date and count.
  await expect(card.locator('[data-chart] > *')).toHaveCount(31)
  await expect(card.locator('[data-chart] button')).toHaveCount(2)
  await expect(card.getByRole('button', { name: 'Tuesday, December 1: 27 changes, the busiest day' })).toBeVisible()
  await expect(card.locator('[data-readout]')).toContainText('Peak Dec 1 · 27')
  await expect(card.locator('[data-readout]')).toContainText('2 days active')
  await card.getByRole('button', { name: 'Older month' }).click()
  await expect(card.locator('[data-month]')).toHaveText('November 2026')
  await expect(card.locator('[data-changes]')).toHaveText('852')
  // A whole month: every day is a button.
  await expect(card.locator('[data-chart] button')).toHaveCount(30)
  await expect(card.locator('[data-readout]')).toContainText('Peak Nov 25 · 90')
  await expect(card.locator('[data-readout]')).toContainText('24 days active')
  await card.getByRole('button', { name: 'Older month' }).click()
  await expect(card.locator('[data-month]')).toHaveText('October 2026')
  await expect(card.locator('[data-changes]')).toHaveText('238')
  // Round and round: newer from the newest is the oldest.
  await card.getByRole('button', { name: 'Newer month' }).click()
  await card.getByRole('button', { name: 'Newer month' }).click()
  await expect(card.locator('[data-month]')).toHaveText('December 2026')
  await card.getByRole('button', { name: 'Newer month' }).click()
  await expect(card.locator('[data-month]')).toHaveText('October 2026')
  // Two plain text links, and the card itself is not one.
  const links = card.getByRole('link')
  await expect(links).toHaveCount(2)
  const site = card.getByRole('link', { name: /^n8builds\.dev/ })
  const log = card.getByRole('link', { name: /^Build log/ })
  await expect(site).toHaveAttribute('href', 'https://n8builds.dev')
  await expect(log).toHaveAttribute('href', 'https://n8builds.dev/builds')
  for (const link of [site, log]) await expect(link).toHaveAttribute('target', '_blank')
  // n8builds.dev's square monogram beside its name, inside the link and decorative (owner,
  // 2026-11-25): its name says it already. The build log link has none.
  const icon = site.locator('img')
  await expect(icon).toHaveCount(1)
  await expect(icon).toHaveAttribute('alt', '')
  await expect(icon).toHaveAttribute('src', /\/brand\/n8-monogram\.webp/)
  await expect(icon).toBeVisible()
  await expect(site).toHaveAccessibleName(/^n8builds\.dev/)
  await expect(log.locator('img')).toHaveCount(0)
  // About the text's height, on its line.
  const iconBox = await icon.boundingBox()
  expect(iconBox!.height).toBeGreaterThan(12)
  expect(iconBox!.height).toBeLessThan(18)
  // Measured settled: the card's months flow in, and a box read mid-flow is off by pixels.
  await expect
    .poll(async () => {
      const [i, l] = [await icon.boundingBox(), await site.getByText('n8builds.dev').boundingBox()]
      return Math.abs(i!.y + i!.height / 2 - (l!.y + l!.height / 2))
    })
    .toBeLessThan(3)
  await expect(card.getByText('I post everything here')).toBeVisible()
  // Side by side on one line, along the bottom of the card.
  const [a, b, box] = [await site.boundingBox(), await log.boundingBox(), await card.boundingBox()]
  expect(Math.abs(a!.y + a!.height - (b!.y + b!.height))).toBeLessThan(2)
  expect(a!.x).toBeLessThan(b!.x)
  expect(box!.y + box!.height - (b!.y + b!.height)).toBeLessThan(40)
})

/**
 * Rests the mouse on the build log card's own padding, 8px inside its top
 * left corner, and waits until the card knows it is hovered (it stops moving
 * on through the months). Aimed once the whole bento is at rest, by where the
 * card is when the move is made, and aimed again, as a person would move their
 * mouse again, if the card had moved away before the pointer got there.
 *
 * It can: WebKit moves the page by itself while the bento's cells arrive. Its
 * scroll anchoring follows the rising cells (each rises 25px and scales up
 * from 95%, staggered; Chromium and Firefox leave transforms out of it), so a
 * page scrolled to the card ends up as much as 35px further up than where it
 * was put, in steps, and a step can come after the card's own cell is at
 * rest. On mobile-safari CI the page moved 29px and 31px within a second of
 * the card's box being read (two runs in eight, 2026-11-28), and in the runs
 * that failed (2026-11-26, 2026-11-28) the page was drawn about 22px lower
 * after the aim: the pointer was left in the 28px gap above the card at
 * 1440px, the card never heard of it, and the months cycled on.
 */
async function pointAtCard(
  page: import('@playwright/test').Page,
  card: import('@playwright/test').Locator
) {
  await expect
    .poll(() =>
      card.evaluate((el) => {
        const cells = el.closest('.grid')?.children ?? []
        return [...cells].filter((cell) => {
          const s = getComputedStyle(cell)
          const still = s.transform === 'none' || s.transform === 'matrix(1, 0, 0, 1, 0, 0)'
          return !still || s.opacity !== '1'
        }).length
      })
    )
    .toBe(0)
  await expect(async () => {
    const box = (await card.boundingBox())!
    await page.mouse.move(box.x + 8, box.y + 8)
    await expect(card).not.toHaveAttribute('data-cycling', '', { timeout: 1_000 })
  }).toPass({ timeout: 15_000 })
}

/**
 * Brings the build log card on screen and waits until its months are loaded
 * and its bento cell has finished arriving (it rises 25px and scales up from
 * 95%). A pointer aimed at a day before then lands beside it: on CI a tap at
 * the fifth day's centre, measured mid-entrance, picked the sixth (2026-11-25).
 * And until the card itself is settled: its bars risen, no month on its way in.
 *
 * Then, unless `hold` is false, it holds the card on `hold`'s month: the
 * pointer rests on the month's name (a hovered card never moves on), and the
 * arrows bring the month back if the card had already moved on by itself. The
 * hover test failed on CI (2026-11-25, #107) with the day it had just hovered
 * "not found": the only thing that takes a day's button away is a new month,
 * and on a slow page the 5 s before the card moves on can pass before a test
 * aims, or a tick can land between the hover and React drawing it (the card
 * now checks the pointer itself before moving on).
 */
async function showBuildLog(
  page: import('@playwright/test').Page,
  { hold = 'November 2026' as string | false } = {}
) {
  const card = page.locator('[data-build-log]')
  await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(card).toHaveAttribute('data-build-log', 'ready', LOADED)
  await expect(card).toHaveAttribute('data-settled', '', LOADED)
  if (hold) {
    // From off the card: on a reloaded page a pointer already resting where the name now is
    // gets no mouseenter in Firefox, and the card would not know it is hovered. Moved there
    // by its place on screen, not `hover()`, whose own scrolling into view can move the page,
    // and onto the card's own padding, which is there whatever month it is moving to.
    await page.mouse.move(0, 0)
    // At rest first: the bento cell rises and scales up from 95% as it arrives, so a box read
    // earlier is smaller than the card's final one, and a point 8px inside it can land outside
    // the card once it has grown. No hover then, and the months would cycle on for ever.
    await cellAtRest(card)
    await pointAtCard(page, card)
    for (let i = 0; i < 12 && (await card.locator('[data-month]').textContent()) !== hold; i++) {
      await expect(card).toHaveAttribute('data-settled', '', LOADED)
      await card.getByRole('button', { name: 'Newer month' }).click()
    }
    await expect(card.locator('[data-month]')).toHaveText(hold)
    await expect(card).toHaveAttribute('data-settled', '', LOADED)
    // Still under the pointer: the page can have moved under it meanwhile (see pointAtCard).
    await pointAtCard(page, card)
  }
  await cellAtRest(card)
  return card
}

test('hovering a build log day lights it up, and the readout shows its date and numbers', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Hover is a desktop pointer; phones tap (see below).')
  await page.goto('/')
  const card = await showBuildLog(page)
  const readout = card.locator('[data-readout]')
  const day = (name: string) => card.getByRole('button', { name: new RegExp(`^${name}:`) })
  await day('Wednesday, November 25').hover()
  await expect(day('Wednesday, November 25')).toHaveAttribute('aria-pressed', 'true')
  await expect(day('Wednesday, November 25')).toHaveAttribute('data-d', '0')
  // Its neighbours lean in.
  await expect(day('Tuesday, November 24')).toHaveAttribute('data-d', '1')
  await expect(day('Monday, November 23')).toHaveAttribute('data-d', '2')
  await expect(card.locator('[data-chart]')).toHaveAttribute('data-exploring', '')
  await expect(readout.locator('[data-number]')).toHaveText('90')
  await expect(readout).toContainText(/changes on\s*Wed, Nov 25/)
  await expect(readout).toContainText('Busiest day')
  await expect(readout).toContainText('11% of month')
  await expect(readout).toContainText('7-day streak')
  // Sweep on to another day.
  await day('Monday, November 9').hover()
  await expect(readout.locator('[data-number]')).toHaveText('82')
  await expect(readout).toContainText(/changes on\s*Mon, Nov 9/)
  await expect(readout).toContainText('#2 of 24 days')
  await expect(day('Wednesday, November 25')).toHaveAttribute('aria-pressed', 'false')
  // A day with nothing shipped says so.
  await day('Thursday, November 5').hover()
  await expect(readout).toContainText('Nothing shipped')
  // Off the chart, the month again.
  await page.mouse.move(2, 2)
  await expect(card.locator('[data-chart]')).not.toHaveAttribute('data-exploring', '')
  await expect(card.locator('[data-changes]')).toHaveText('852')
  await expect(readout).toContainText('changes shipped')
})

test('the build log days can be walked with the arrow keys, Home and End, and let go with Escape', async ({
  page,
}) => {
  await page.goto('/')
  // December: two days so far and the rest still to come, which the walk must not enter.
  const card = await showBuildLog(page, { hold: 'December 2026' })
  const readout = card.locator('[data-readout]')
  // One stop in the tab order: the last day so far.
  const stop = card.locator('[data-chart] button[tabindex="0"]')
  await expect(stop).toHaveCount(1)
  await expect(stop).toHaveAccessibleName('Wednesday, December 2: 11 changes')
  await stop.focus()
  const focused = page.locator(':focus')
  await expect(focused).toHaveAttribute('aria-pressed', 'true')
  await expect(readout).toContainText(/changes on\s*Wed, Dec 2/)
  await page.keyboard.press('Home')
  await expect(focused).toHaveAccessibleName('Tuesday, December 1: 27 changes, the busiest day')
  await expect(readout.locator('[data-number]')).toHaveText('27')
  await page.keyboard.press('ArrowRight')
  await expect(focused).toHaveAccessibleName('Wednesday, December 2: 11 changes')
  await expect(readout).toContainText(/changes on\s*Wed, Dec 2/)
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  await expect(focused).toHaveAccessibleName('Tuesday, December 1: 27 changes, the busiest day')
  // End is the last day so far, not a day still to come, and the walk stops there.
  await page.keyboard.press('End')
  await page.keyboard.press('ArrowRight')
  await expect(focused).toHaveAccessibleName('Wednesday, December 2: 11 changes')
  await page.keyboard.press('ArrowLeft')
  await expect(focused).toHaveAccessibleName('Tuesday, December 1: 27 changes, the busiest day')
  await page.keyboard.press('Escape')
  await expect(card.locator('[data-chart] [aria-pressed="true"]')).toHaveCount(0)
  await expect(card.locator('[data-changes]')).toHaveText('38')
  // A whole month, and a day in it with nothing shipped: its readout says so.
  await card.getByRole('button', { name: 'Older month' }).click()
  await expect(card.locator('[data-month]')).toHaveText('November 2026')
  await expect(card).toHaveAttribute('data-settled', '', LOADED)
  await card.getByRole('button', { name: /^Thursday, November 5:/ }).focus()
  await expect(focused).toHaveAccessibleName('Thursday, November 5: 0 changes')
  await expect(readout).toContainText('Nothing shipped')
  await page.keyboard.press('End')
  await expect(focused).toHaveAccessibleName('Monday, November 30: 49 changes')
})

/**
 * WebKit on CI once drew no frame for seconds (2026-11-25), and the readout's
 * number, which rolls on animation frames, stayed mid-roll ("5" for 49, "20"
 * for 6). Here the page gets a frame only every 6 s, each stamped a little
 * before it runs, as WebKit stamps them: the number must still settle.
 */
test('the build log readout settles on the right number even when the page draws no frames', async ({ page }) => {
  await page.addInitScript(() => {
    window.requestAnimationFrame = (cb) =>
      window.setTimeout(() => cb(performance.now() - 40), 6000) as unknown as number
    window.cancelAnimationFrame = (id) => window.clearTimeout(id)
  })
  await page.goto('/')
  const card = await showBuildLog(page)
  const number = card.locator('[data-readout] [data-number]')
  await expect(number).toHaveText('852')
  await card.locator('[data-chart] button[tabindex="0"]').focus()
  await page.keyboard.press('Home')
  await expect(number).toHaveText('48')
  await page.keyboard.press('End')
  await page.keyboard.press('ArrowLeft')
  await expect(number).toHaveText('29')
  await page.keyboard.press('Escape')
  await expect(number).toHaveText('852')
})

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true })

  // Real time, not the fake clock: under the fake clock WebKit with touch sometimes never got as far
  // as loading the months (2026-11-25), and holding is best shown by simply waiting past the 5 s.
  test('a tap picks a build log day and holds the month; a tap elsewhere lets go', async ({ page }) => {
    await page.goto('/')
    const card = await showBuildLog(page, { hold: false })
    await expect(card).toHaveAttribute('data-cycling', '')
    // The month may already have moved on by itself, so pick the first day with changes of whichever is showing.
    const day = card.locator('[data-chart] button:not([aria-label*=": 0 change"])').first()
    await day.tap()
    await expect(day).toHaveAttribute('aria-pressed', 'true')
    const month = await card.locator('[data-month]').textContent()
    const [, weekday, monthName, dayNumber] = (await day.getAttribute('aria-label'))!.match(
      /^(\w{3})\w*, (\w{3})\w* (\d+):/
    )!
    await expect(card.locator('[data-readout]')).toContainText(
      new RegExp(`changes? on\\s*${weekday}, ${monthName} ${dayNumber}`)
    )
    // Picked, the month holds well past its 5 s.
    await expect(card).not.toHaveAttribute('data-cycling', '')
    await page.waitForTimeout(6_500)
    await expect(card.locator('[data-month]')).toHaveText(month!)
    await expect(day).toHaveAttribute('aria-pressed', 'true')
    // A tap elsewhere (the page's side margin, level with the card) lets go, and the months move on again.
    const box = (await card.boundingBox())!
    await page.touchscreen.tap(2, box.y + box.height / 2)
    await expect(day).toHaveAttribute('aria-pressed', 'false')
    await expect(card).toHaveAttribute('data-cycling', '')
  })
})

test('the build log card moves on through the months by itself, and holds when asked', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Hover is a desktop pointer; the timing is the same on phones.')
  // Moving the page's clock on runs every timer on it (the dino, the marquees), slowly in WebKit.
  test.setTimeout(150_000)
  await page.clock.install()
  // Sentry loads itself when the page is idle (instrumentation-client.ts), in the middle of this
  // test, and must not here. Its Session Replay debounces with a setTimeout taken from a sandbox
  // iframe whenever the page's own setTimeout is not native (as on this fake clock), but clears
  // those timers with the page's clearTimeout. The iframe's fake clock numbers its timers like the
  // page's, so that clear can hit this card's interval, which then never fires again (about one run
  // in ten, 2026-11-24). Real visitors have a native setTimeout and are not affected. This stub has
  // to come after clock.install(), which installs its own requestIdleCallback over anything before.
  // (Test builds no longer load Sentry at all, lib/sentryDsn.mjs; 28 of 30 WebKit repeats passed
  // without the stub on a saturated machine, so it stays until a clean 30 of 30.)
  await page.addInitScript(() => {
    window.requestIdleCallback = () => 0
    // The bold map above this card draws a WebGL frame on every animation
    // frame, and each second of fake time runs sixty of them, in software in
    // CI: seconds per step. Its still 2D picture (no WebGL2) has no loop.
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...rest: unknown[]
    ) {
      if (type === 'webgl2') return null
      return (getContext as (...a: unknown[]) => RenderingContext | null).call(this, type, ...rest)
    } as typeof getContext
  })
  await page.goto('/')
  const card = page.locator('[data-build-log]')
  const month = card.locator('[data-month]')
  // Well inside the screen: at its edge, the card's own entrance can carry it in and out of view.
  await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(card).toHaveAttribute('data-build-log', 'ready', LOADED)
  await page.mouse.move(2, 2)
  await expect(card).toHaveAttribute('data-cycling', '')
  // Moves the clock on in small steps until the card shows `text`.
  const movesOnTo = (text: string) =>
    expect(async () => {
      await page.clock.runFor(1000)
      await expect(month).toHaveText(text, { timeout: 500 })
    }).toPass({ timeout: 40_000 })
  // Back through the months and round again, every 5 s. (The clock runs on its own until moved, so a
  // slow machine may already have moved past December here; that the card starts on this month is
  // checked by the first build log test.)
  await movesOnTo('December 2026')
  await movesOnTo('November 2026')
  await movesOnTo('October 2026')
  await movesOnTo('December 2026')
  // Hovered, it holds.
  await card.hover()
  await expect(card).not.toHaveAttribute('data-cycling', '')
  await page.clock.runFor(6_000)
  await expect(month).toHaveText('December 2026')
  // After an arrow, it holds about 15 s, then moves on again.
  await card.getByRole('button', { name: 'Older month' }).click()
  await page.mouse.move(2, 2)
  await expect(month).toHaveText('November 2026')
  await expect(card).toHaveAttribute('data-cycling', '')
  await page.clock.runFor(10_000)
  await expect(month).toHaveText('November 2026')
  await movesOnTo('October 2026')
})

test('the build log card never moves on by itself under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install()
  await page.goto('/')
  const card = page.locator('[data-build-log]')
  await card.scrollIntoViewIfNeeded()
  await expect(card).toHaveAttribute('data-build-log', 'ready', LOADED)
  await expect(card).not.toHaveAttribute('data-cycling', '')
  await page.clock.runFor(6_000)
  await expect(card.locator('[data-month]')).toHaveText('December 2026')
})

test('under reduced motion a build log day still lights up and shows its numbers, in place', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const card = page.locator('[data-build-log]')
  await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(card).toHaveAttribute('data-build-log', 'ready', LOADED)
  const day = card.getByRole('button', { name: /^Tuesday, December 1:/ })
  await day.focus()
  await expect(day).toHaveAttribute('aria-pressed', 'true')
  // The number is there at once, with no count up.
  await expect(card.locator('[data-readout] [data-number]')).toHaveText('27', { timeout: 100 })
  await expect(card.locator('[data-readout]')).toContainText('Busiest day')
  // Lit, but nothing lifts or slides: no transforms, and the blocks light all at once.
  const styles = await card.evaluate((el) => {
    const pick = (s: string) => getComputedStyle(el.querySelector(s)!)
    return {
      lift: pick('.logcard-day:has([aria-pressed="true"]) .logcard-stack').transform,
      neighbour: pick('.logcard-day[data-d="1"] .logcard-stack').transform,
      fill: pick('.logcard-day:has([aria-pressed="true"]) .logcard-lit').transitionDuration,
      lit: pick('.logcard-day:has([aria-pressed="true"]) .logcard-lit').transform,
    }
  })
  expect(styles.lift).toBe('none')
  expect(styles.neighbour).toBe('none')
  // (The site's global reduced-motion rule leaves a token 0.01 ms.)
  expect(parseFloat(styles.fill)).toBeLessThan(0.001)
  expect(styles.lit).toBe('matrix(1, 0, 0, 1, 0, 0)')
})

/**
 * Each day's bar against the month it shows: its blocks (`--logcard-n`, the
 * day's share of the busiest day's, one dark block on a quiet day, none on a
 * day to come) and the height its colour has come to rest at. Returns what
 * does not match, so a failure says which day.
 */
function barMismatches(card: import('@playwright/test').Locator) {
  return card.evaluate((el) => {
    const css = getComputedStyle(el)
    const levels = Number(css.getPropertyValue('--logcard-levels'))
    const pitch = parseFloat(css.getPropertyValue('--logcard-pitch'))
    const block = parseFloat(css.getPropertyValue('--logcard-block'))
    const days = [...el.querySelectorAll<HTMLElement>('[data-chart] .logcard-day')]
    const counts = days.map((d) => {
      const label = d.querySelector('button')?.getAttribute('aria-label')
      return label ? Number(label.match(/: (\d+) change/)![1]) : null
    })
    const peak = Math.max(1, ...counts.map((c) => c ?? 0))
    const out: string[] = []
    days.forEach((d, i) => {
      const c = counts[i]
      const want = c === null ? 0 : c > 0 ? Math.max(1, Math.round((c / peak) * levels)) : 1
      const n = Number(d.style.getPropertyValue('--logcard-n'))
      if (n !== want) out.push(`day ${i + 1}: ${n} blocks, want ${want}`)
      const fill = d.querySelector<HTMLElement>('.logcard-fill')!
      const height = parseFloat(getComputedStyle(fill).backgroundSize.split(' ')[1] ?? '0')
      const wantHeight = Math.max(0, want * pitch - (pitch - block))
      if (Math.abs(height - wantHeight) > 0.5)
        out.push(`day ${i + 1}: ${height}px high, want ${wantHeight}`)
    })
    return out
  })
}

/**
 * A new month flows in (owner, 2026-11-25: "a little more flowy"): every bar
 * eases to its new height in a wave while the name and readout cross over, on
 * one timeline, and the card itself never moves or resizes.
 */
test('a build log month change flows in, holds the card still, and lands on the right month, bars and number', async ({
  page,
}) => {
  // Loading the months and watching the change take a while on a busy machine.
  test.setTimeout(60_000)
  await page.goto('/')
  const card = await showBuildLog(page)
  // The card's box on the page (not the window, which a click may scroll).
  const box = () =>
    card.evaluate((el) => {
      const r = el.getBoundingClientRect()
      return `${r.x},${r.y + window.scrollY},${r.width},${r.height}`
    })
  const before = await box()
  await card.getByRole('button', { name: 'Older month' }).click()
  const boxes = new Set<string>()
  for (let i = 0; i < 16; i++) {
    boxes.add(await box())
    await page.waitForTimeout(40)
  }
  expect([...boxes]).toEqual([before])
  await expect(card).toHaveAttribute('data-settled', '', LOADED)
  await expect(card.locator('[data-month]')).toHaveText('October 2026')
  await expect(card.locator('[data-changes]')).toHaveText('238')
  expect(await barMismatches(card)).toEqual([])
})

test('a build log month change interrupted by another, and by a day, lands where it was sent', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Hover is a desktop pointer.')
  await page.goto('/')
  const card = await showBuildLog(page, { hold: 'December 2026' })
  const older = card.getByRole('button', { name: 'Older month' })
  await older.click()
  await older.click()
  // A day of October (the 25th), picked while its bars are still on their way.
  const day = card.locator('[data-chart] button').nth(24)
  await day.hover()
  await expect(card.locator('[data-month]')).toHaveText('October 2026')
  await expect(day).toHaveAttribute('aria-pressed', 'true')
  const count = (await day.getAttribute('aria-label'))!.match(/: (\d+) change/)![1]
  await expect(card.locator('[data-readout] [data-number]')).toHaveText(count)
  await page.mouse.move(2, 2)
  await expect(card).toHaveAttribute('data-settled', '', LOADED)
  await expect(card.locator('[data-month]')).toHaveText('October 2026')
  expect(await barMismatches(card)).toEqual([])
})

test('under reduced motion a new build log month is simply there', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const card = await showBuildLog(page)
  await card.getByRole('button', { name: 'Older month' }).click()
  await expect(card.locator('[data-changes]')).toHaveText('238', { timeout: 200 })
  await expect(card).toHaveAttribute('data-settled', '', { timeout: 200 })
  const moving = await card.evaluate(
    // Any that takes time: the site's reduced-motion rule leaves near-zero transitions,
    // which WebKit still lists.
    (el) =>
      [...el.querySelectorAll('.logcard-fill')]
        .flatMap((f) => f.getAnimations())
        .filter((a) => Number(a.effect?.getTiming().duration) > 1).length
  )
  expect(moving).toBe(0)
  expect(await barMismatches(card)).toEqual([])
})

/** The bars rise the first time the card is seen, and a month change lands, with no frames at all. */
test('the build log card rises in and changes month in the right state even when the page draws no frames', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.requestAnimationFrame = (cb) =>
      window.setTimeout(() => cb(performance.now() - 40), 6000) as unknown as number
    window.cancelAnimationFrame = (id) => window.clearTimeout(id)
  })
  await page.goto('/')
  const card = await showBuildLog(page)
  await expect(card).toHaveAttribute('data-entrance', 'idle')
  await expect(card.locator('[data-changes]')).toHaveText('852')
  await expect.poll(() => barMismatches(card)).toEqual([])
  await card.getByRole('button', { name: 'Older month' }).click()
  await expect(card).toHaveAttribute('data-settled', '', LOADED)
  await expect(card.locator('[data-changes]')).toHaveText('238')
  await expect.poll(() => barMismatches(card)).toEqual([])
})

/**
 * The tags carry icons (owner, 2026-11-25: "maybe we can make that a little
 * bit more exciting. With some icons that are relevant?"), decorative, and
 * still fit: a tag that does not fit drops out whole, and nothing is wider
 * than the card, at 390 too.
 */
for (const width of [1440, 390]) {
  test(`every build log tag has its icon and fits the card (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const card = await showBuildLog(page)
    for (const state of ['month', 'day'] as const) {
      if (state === 'day') await card.getByRole('button', { name: /^Wednesday, November 25:/ }).focus()
      const tags = card.locator('[data-readout] .logcard-chip')
      expect(await tags.count(), state).toBeGreaterThan(1)
      for (const tag of await tags.all()) await expect(tag.locator('svg[aria-hidden="true"]')).toHaveCount(1)
      const fit = await card.evaluate((el) => {
        // Measured at rest: each tag settles in with a small rise.
        for (const a of el.getAnimations({ subtree: true })) a.finish()
        const row = el.querySelector('[data-readout] .logcard-chips')!.getBoundingClientRect()
        const out: string[] = []
        for (const tag of el.querySelectorAll('[data-readout] .logcard-chip')) {
          const r = tag.getBoundingClientRect()
          // Shown whole on the row, or wrapped out of sight below it; never cut.
          if (r.top < row.bottom && (r.right > row.right + 0.5 || r.bottom > row.bottom + 0.5))
            out.push(`cut: ${tag.textContent}`)
        }
        if (el.scrollWidth > el.clientWidth) out.push('card wider than itself')
        return out
      })
      expect(fit, state).toEqual([])
    }
  })
}

test('the build log card falls back to a plain card when the log cannot be read', async ({ page }) => {
  await page.route('**/api/build-log', (route) => route.fulfill({ json: { months: [] } }))
  await page.goto('/')
  const card = page.locator('[data-build-log]')
  await card.scrollIntoViewIfNeeded()
  await expect(card).toHaveAttribute('data-build-log', 'fallback', LOADED)
  await expect(card).toContainText("What I'm shipping")
  await expect(card.locator('[data-chart]')).toHaveCount(0)
  await expect(card.getByRole('link')).toHaveCount(2)
  await expect(card.getByRole('link', { name: /^n8builds\.dev/ })).toHaveAttribute('href', 'https://n8builds.dev')
  await expect(card.getByRole('link', { name: /^Build log/ })).toHaveAttribute('href', 'https://n8builds.dev/builds')
})

test('from 1280px, the resume, contact and build log cards are one row of three equal columns', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'A desktop layout.')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.locator('[data-build-log]').scrollIntoViewIfNeeded()
  const box = async (text: string | RegExp) =>
    (await page.locator('#about .grid > div', { hasText: text }).last().boundingBox())!
  // The cards slide in one after another, so measure again until they have landed.
  await expect(async () => {
    const [resume, contact, log] = [
      await box('Check out my resume!'),
      await box("Have a project? Let's connect!"),
      await box('changes shipped'),
    ]
    for (const b of [contact, log]) {
      expect(Math.abs(b.y - resume.y)).toBeLessThan(2)
      expect(Math.abs(b.width - resume.width)).toBeLessThan(2)
      expect(Math.abs(b.height - resume.height)).toBeLessThan(2)
    }
    expect(resume.x).toBeLessThan(contact.x)
    expect(contact.x).toBeLessThan(log.x)
  }).toPass({ timeout: 10_000 })
})

/**
 * "Ready to relocate" is the bold 3D map (components/ui/BoldMap; owner,
 * 2026-11-25). Its code loads only as the card nears the screen; it counts
 * the frames it draws (`data-frames`), says whether it moves (`data-mode`),
 * whether its loop runs (`data-running`) and what it knows of the visitor
 * (`data-visitor`). The visitor's rough location comes from /api/where after
 * the map is up, so the page itself stays static and cached.
 */
test.describe('the bold map', () => {
  const AUSTIN = { kind: 'us', at: [-97.5, 30.5], near: 'Austin, TX', mi: 1230 }
  const frames = (map: import('@playwright/test').Locator) =>
    map.evaluate((el) => Number((el as HTMLElement).dataset.frames))
  const openMap = async (page: import('@playwright/test').Page) => {
    await page.goto('/')
    const slot = page.locator('[data-bold-map-slot]')
    await slot.scrollIntoViewIfNeeded()
    const map = slot.locator('[data-bold-map]')
    await expect(map).toHaveAttribute('data-ready', 'true', { timeout: 20_000 })
    return map
  }

  test('loads only as the card nears the screen', async ({ page }) => {
    const chunks: string[] = []
    page.on('response', (r) => {
      if (r.url().includes('/_next/static/') && r.url().endsWith('.js')) chunks.push(r.url())
    })
    let asked = 0
    await page.route('**/api/where', (route) => {
      asked++
      return route.fulfill({ json: { visitor: null } })
    })
    // A short window, so the card starts well out of reach on every device.
    const size = page.viewportSize()!
    await page.setViewportSize({ width: size.width, height: 360 })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    const gap = await page
      .locator('[data-bold-map-slot]')
      .evaluate((el) => el.getBoundingClientRect().top - innerHeight)
    expect(gap, 'the card starts more than 300px below the window').toBeGreaterThan(300)
    // Out of reach: the map's code has not loaded and nothing asked where you are.
    await expect(page.locator('[data-bold-map]')).toHaveCount(0)
    expect(asked).toBe(0)
    const before = chunks.length
    await page.setViewportSize(size)
    await page.locator('[data-bold-map-slot]').scrollIntoViewIfNeeded()
    await expect(page.locator('[data-bold-map]')).toHaveAttribute('data-ready', 'true', {
      timeout: 20_000,
    })
    expect(chunks.length).toBeGreaterThan(before)
    await expect.poll(() => asked).toBe(1)
  })

  test('holds still, fully drawn, under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.route('**/api/where', (route) => route.fulfill({ json: { visitor: AUSTIN } }))
    const map = await openMap(page)
    await expect(map).toHaveAttribute('data-mode', 'still')
    // The line to the visitor is drawn at once and labelled.
    await expect(map.locator('[data-on]', { hasText: 'near Austin, TX' })).toBeVisible()
    // It draws once per change (the start, the visitor's answer, a late resize
    // as the page settles), never in a loop.
    await expect(map).toHaveAttribute('data-running', 'false')
    // A busy machine can bring the late resize in at any moment, so wait for a
    // stretch with no drawing in it. A loop never has one.
    await expect(async () => {
      const before = await frames(map)
      await page.waitForTimeout(1500)
      expect(await frames(map)).toBe(before)
    }).toPass({ timeout: 15_000 })
    expect(await frames(map)).toBeLessThan(6)
  })

  test('moves on screen and pauses off screen', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const map = await openMap(page)
    test.skip(
      (await map.getAttribute('data-renderer')) === '2d',
      'no WebGL2 in this browser: the map is the still 2D picture (tests/lab.spec.ts)'
    )
    await expect(map).toHaveAttribute('data-mode', 'moving')
    await expect(map).toHaveAttribute('data-running', 'true')
    const before = await frames(map)
    await expect.poll(() => frames(map)).toBeGreaterThan(before + 2)
    await page.locator('footer').scrollIntoViewIfNeeded()
    await expect(map).toHaveAttribute('data-running', 'false')
    const paused = await frames(map)
    await page.waitForTimeout(800)
    expect(await frames(map)).toBe(paused)
  })

  test('says what it shows to screen readers, and hides the drawing', async ({ page }) => {
    await page.route('**/api/where', (route) => route.fulfill({ json: { visitor: AUSTIN } }))
    // Before the map loads, the card already says it.
    await page.goto('/')
    const slot = page.locator('[data-bold-map-slot]')
    await expect(slot.locator('.sr-only')).toHaveText(
      'A map of the United States with lines from Los Angeles, where Nathan is based, to the tech hubs he would move to.'
    )
    const map = await openMap(page)
    await expect(map.locator('.sr-only')).toHaveText(
      /the tech hubs he would move to\. You seem to be near Austin, TX, about 1,230 miles away\./
    )
    await expect(map.locator('canvas')).toHaveAttribute('aria-hidden', 'true')
    // No caption over the map (owner, 2026-11-25): the sentence says what the lines are.
    await expect(slot.getByText(/TECH HUBS|OPEN TO ANYWHERE/)).toHaveCount(0)
  })

  test('his avatar grows on hover and on a tap, and eases back', async ({ page, isMobile }) => {
    // The sizes are checked on the still map: a moving map in a browser that
    // draws WebGL in software (CI, a busy machine) makes every layout read
    // slow. The ease itself is checked at the end, with motion allowed.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const map = await openMap(page)
    const avatar = map.getByRole('button', { name: 'Nathan Watkins, in Los Angeles' })
    const picture = avatar.locator('span').first()
    const size = async () => (await picture.boundingBox())!.width
    // 36px at rest on the card (44px large), 50px grown (60px large): modest
    // (owner, 2026-11-25: "my head gets a little too large").
    await page.mouse.move(0, 0)
    await expect.poll(size).toBeLessThan(40)
    if (!isMobile) {
      const box = (await map.boundingBox())!
      await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.45)
      await expect.poll(size).toBeGreaterThan(46)
      expect(await size()).toBeLessThan(54)
      await page.mouse.move(0, 0)
      await expect.poll(size).toBeLessThan(40)
    }
    await (isMobile ? avatar.tap() : avatar.click())
    await expect(avatar).toHaveAttribute('aria-pressed', 'true')
    await expect.poll(size).toBeGreaterThan(46)
    await (isMobile ? avatar.tap() : avatar.click())
    await expect(avatar).toHaveAttribute('aria-pressed', 'false')
    if (!isMobile) await page.mouse.move(0, 0)
    await expect.poll(size).toBeLessThan(40)
    // With motion allowed, the size and the glow ease over half a second.
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect
      .poll(() => picture.evaluate((el) => getComputedStyle(el).transitionDuration))
      .toMatch(/^0\.5s/)
  })

  test('under reduced motion the avatar changes size at once, from the keyboard too', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const map = await openMap(page)
    const avatar = map.getByRole('button', { name: 'Nathan Watkins, in Los Angeles' })
    await avatar.focus()
    await avatar.press('Enter')
    await expect(avatar).toHaveAttribute('aria-pressed', 'true')
    // No transition: the next frame already has the full size.
    const width = await avatar
      .locator('span')
      .first()
      .evaluate(
        (el) =>
          new Promise<number>((done) =>
            requestAnimationFrame(() => done(el.getBoundingClientRect().width))
          )
      )
    expect(width).toBeGreaterThan(46)
  })

  test('his avatar sits out over the sea, west of Los Angeles, clear of the chip and the labels', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.route('**/api/where', (route) => route.fulfill({ json: { visitor: AUSTIN } }))
    const map = await openMap(page)
    const avatar = map.getByRole('button', { name: 'Nathan Watkins, in Los Angeles' })
    // Grown, the largest it gets.
    await avatar.focus()
    await avatar.press('Enter')
    await expect(avatar).toHaveAttribute('aria-pressed', 'true')
    await expect(map.locator('[data-on]', { hasText: 'near Austin, TX' })).toBeVisible()
    const r = await map.evaluate((m) => {
      const box = (el: Element | null) => el!.getBoundingClientRect()
      const card = box(m)
      return {
        card: { l: card.left, t: card.top, r: card.right, b: card.bottom },
        avatar: box(m.querySelector('button span')),
        leader: box(m.querySelector('[data-leader]')),
        chip: box(m.querySelector('[data-chip]')),
        labels: [...m.querySelectorAll('[data-on]')].map((e) => e.getBoundingClientRect()),
      }
    })
    const overlap = (a: DOMRect, b: DOMRect) =>
      a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
    // Inside the card.
    expect(r.avatar.left).toBeGreaterThanOrEqual(r.card.l)
    expect(r.avatar.top).toBeGreaterThanOrEqual(r.card.t)
    expect(r.avatar.right).toBeLessThanOrEqual(r.card.r)
    // West of Los Angeles: the leader runs from the city (its right end) out to the avatar.
    expect(r.leader.width).toBeGreaterThan(4)
    expect(r.avatar.left + r.avatar.width / 2).toBeLessThan(r.leader.right)
    expect(overlap(r.avatar, r.chip)).toBe(false)
    for (const label of r.labels) expect(overlap(r.avatar, label)).toBe(false)
  })

  test('a visitor in the LA area: no line, no label of their own, the chip greets them', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.route('**/api/where', (route) =>
      route.fulfill({ json: { visitor: { kind: 'here', at: [-118, 34], near: 'Pasadena, CA' } } })
    )
    const map = await openMap(page)
    await expect(map).toHaveAttribute('data-visitor', 'here')
    const chip = map.locator('[data-chip]')
    await expect(chip).toContainText('Los Angeles · home base')
    await expect(chip.locator('[data-neighbour]')).toHaveText('Hey, neighbor')
    // Both lines inside the card, even on a phone.
    const [c, m] = [(await chip.boundingBox())!, (await map.boundingBox())!]
    expect(c.x).toBeGreaterThanOrEqual(m.x)
    expect(c.x + c.width).toBeLessThanOrEqual(m.x + m.width)
    // Los Angeles is named once on the card, and no "You" label repeats it.
    await expect(map.getByText(/^You\b/)).toHaveCount(0)
    expect(await map.evaluate((m) => (m.textContent!.match(/Los Angeles/g) ?? []).length)).toBe(
      // The chip once, and the screen-reader sentence twice ("lines from Los
      // Angeles", "in the Los Angeles area too").
      3
    )
    await expect(map.locator('.sr-only')).toHaveText(/You seem to be in the Los Angeles area too\./)
  })

  test('the pointer names only a tech hub: near one it names it, anywhere else nothing', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'A phone has no hover; a resting finger works the same way.')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.route('**/api/where', (route) => route.fulfill({ json: { visitor: null } }))
    const map = await openMap(page)
    test.skip(
      (await map.getAttribute('data-renderer')) === '2d',
      'no WebGL2 in this browser: the still map takes no pointer'
    )
    const box = (await map.boundingBox())!
    const hubs = JSON.parse((await map.getAttribute('data-hubs'))!) as [string, number, number][]
    expect(hubs.map((h) => h[0])).toContain('Denver, CO')
    // Away from every hub (and over the card, which grows the avatar): no pointer label.
    const far = { x: box.width * 0.5, y: box.height * 0.08 }
    for (const [, x, y] of hubs) expect(Math.hypot(x - far.x, y - far.y)).toBeGreaterThan(40)
    await page.mouse.move(box.x + far.x, box.y + far.y)
    await page.waitForTimeout(800)
    await expect(map.locator('[data-hover]')).toHaveCount(0)
    // On a hub: that hub, with its real distance.
    const [, dx, dy] = hubs.find((h) => h[0] === 'Denver, CO')!
    await page.mouse.move(box.x + dx + 6, box.y + dy - 4)
    await expect(map.locator('[data-hover]')).toHaveText(/^Denver, CO · 830 mi$/)
  })

  test('the routes go to the curated tech hubs, in their order', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.route('**/api/where', (route) => route.fulfill({ json: { visitor: null } }))
    const map = await openMap(page)
    test.skip(
      (await map.getAttribute('data-renderer')) === '2d',
      'no WebGL2 in this browser: the still map shows every hub at once'
    )
    // The arrivals are named one at a time; collect a few.
    const seen = new Set<string>()
    await expect
      .poll(
        async () => {
          for (const t of await map.locator('[data-on]').allInnerTexts()) seen.add(t.split(' · ')[0])
          return seen.size
        },
        { timeout: 30_000 }
      )
      .toBeGreaterThanOrEqual(2)
    const hubs = [
      'New York, NY',
      'Seattle, WA',
      'Austin, TX',
      'Boston, MA',
      'Denver, CO',
      'Miami, FL',
      'San Francisco, CA',
      'Washington, DC',
      'Salt Lake City, UT',
      'Atlanta, GA',
      'Chicago, IL',
      'Raleigh, NC',
    ]
    for (const name of seen) expect(hubs, `${name} is a tech hub`).toContain(name)
  })

  test('draws a line to the visitor when /api/where answers with a point', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.route('**/api/where', (route) => route.fulfill({ json: { visitor: AUSTIN } }))
    const map = await openMap(page)
    await expect(map).toHaveAttribute('data-visitor', 'us')
    await expect(
      map.locator('[data-on]', { hasText: /You · near Austin, TX · 1,230 mi/ })
    ).toBeVisible()
  })

  for (const [name, answer] of [
    ['answers empty', { json: { visitor: null } }],
    ['fails', { status: 500, body: 'no' }],
    ['answers with something else', { json: { visitor: { kind: 'us', at: 'Austin', mi: 5 } } }],
    ['is rate limited', { status: 429, json: { visitor: null } }],
  ] as const) {
    test(`draws no line when /api/where ${name}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      let asked = false
      await page.route('**/api/where', (route) => {
        asked = true
        return route.fulfill(answer)
      })
      const map = await openMap(page)
      await expect.poll(() => asked).toBe(true)
      await page.waitForTimeout(500)
      await expect(map).toHaveAttribute('data-visitor', 'none')
      await expect(map.locator('[data-on]')).toHaveCount(0)
      await expect(map.locator('canvas')).toBeAttached()
    })
  }

  test('/api/where answers only a coarse visitor, never cached, with no cookie', async ({
    request,
  }) => {
    const res = await request.get('/api/where')
    expect(res.status()).toBe(200)
    const headers = res.headers()
    expect(headers['cache-control']).toContain('no-store')
    expect(headers['cache-control']).toContain('private')
    expect(headers['set-cookie']).toBeUndefined()
    // Off Workers there is no rate limit binding, and the route says so
    // (lib/whereLimit.ts; on Workers it says ok, limited or error).
    expect(headers['x-ratelimit-state']).toBe('absent')
    const body = await res.json()
    // Off Cloudflare there is no location: no visitor, and nothing else at all.
    expect(body).toEqual({ visitor: null })
  })

  test('the home page itself carries no location and asks for none on the server', async ({
    request,
  }) => {
    const res = await request.get('/')
    const html = await res.text()
    expect(html).toContain('data-bold-map-slot')
    expect(html).not.toMatch(/You seem to be|near [A-Z][a-z]+, [A-Z]{2}/)
    expect(res.headers()['set-cookie']).toBeUndefined()
  })
})

/**
 * Tech for Pros (techforpros.com) is where I work now (owner, 2026-11-01): the
 * hero's card names the site, shows its mark and links to it, and its tag fits
 * on one line.
 */
test("Tech for Pros' cards name techforpros.com, show its mark and link to it", async ({
  page,
}) => {
  await page.goto('/')
  const door = page.getByRole('link', { name: /Where I work\s*techforpros\.com/ }).first()
  await expect(door).toHaveAttribute('href', 'https://techforpros.com')
  await expect(door.locator('img[src*="techforpros-icon"]')).toHaveCount(1)
  // The tag is short enough to sit on one line, like n8builds.dev's.
  const tag = door.getByText('For service businesses', { exact: true })
  await expect(tag).toBeVisible()
  const box = await tag.boundingBox()
  expect(box!.height).toBeLessThan(30)
})

/**
 * Appturnity appears only as a past role in Experience, never anywhere else and
 * never linked (owner, 2026-11-01). Since 2026-11-08 only Tech for Pros links
 * out from Experience (with a link icon); every other company is plain text,
 * and no client site is linked anywhere.
 */
test('Experience links Tech for Pros and the live client sites only, and Appturnity is a past role', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('a[href*="appturnity"]')).toHaveCount(0)
  const experience = page.locator('#experience')
  const card = experience.locator('div.group\\/exp', { hasText: 'Appturnity' })
  await expect(card).toHaveCount(1)
  await expect(card.getByRole('heading', { name: 'Full-Stack Developer', exact: true })).toBeAttached()
  await expect(card.getByText('Appturnity', { exact: true })).toBeAttached()
  // Nowhere outside Experience.
  const outside = await page.evaluate(() => {
    const exp = document.getElementById('experience')!
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const hits: string[] = []
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (/appturnity/i.test(n.textContent ?? '') && !exp.contains(n)) hits.push(n.textContent!)
    }
    return hits
  })
  expect(outside).toEqual([])
  await expect(page.locator('head')).not.toContainText(/appturnity/i)

  // Exactly these: the company's site, and the client sites still live (round 5 of
  // 2026-11-09: clients whose sites are gone are described, never linked).
  const hrefs = await experience.locator('a[href]').evaluateAll((links) =>
    links.map((a) => (a as HTMLAnchorElement).href).sort()
  )
  expect(hrefs).toEqual([
    'https://comfort1hvac.com/',
    'https://debellgolf.com/',
    'https://donovangolf.com/',
    'https://lcfcountryclub.com/',
    'https://riverwoodranch.web.app/',
    'https://techforpros.com/',
    'https://www.alhambragolf.com/',
    'https://www.angelesnational.com/',
    'https://www.arroyosecogc.com/',
    'https://www.mpgolfclub.com/',
  ])
  // The six golf course sites, each with its own screenshot (the resume of November 2026).
  const golf = experience.locator('div.group\\/exp', { hasText: 'Donovan Golf' })
  await expect(golf).toContainText('Rebuilt six golf course websites')
  // The role is closed here, so its cards are inert: count them in the DOM, not by role.
  const cards = golf.locator('ul[aria-label="Sites I built there"]')
  await expect(cards.locator('a')).toHaveCount(6)
  const shots = await cards
    .locator('img')
    .evaluateAll((imgs) => imgs.map((img) => decodeURIComponent((img as HTMLImageElement).src)))
  expect(new Set(shots.map((src) => src.match(/experience\/(\w+)\.webp/)?.[1])).size).toBe(6)
  // The clinical lab is its own role, named and never linked.
  const lab = experience.locator('div.group\\/exp', { hasText: 'Lifeline Clinical Labs' })
  await expect(lab).toHaveCount(1)
  await expect(lab.getByRole('link')).toHaveCount(0)

  const about = page.locator('#about')
  await expect(about).toContainText('three years building client apps at a consulting firm')
  await expect(about.getByRole('link', { name: 'Tech for Pros' })).toHaveAttribute(
    'href',
    'https://techforpros.com'
  )
})

test("a role's site cards are one scrolling row, paged by Previous and Next when they do not all fit", async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const experience = page.locator('#experience')
  const role = (name: string) => experience.locator('div.group\\/exp', { hasText: name })
  const golf = role('Donovan Golf')
  await golf.locator('[data-role-toggle]').scrollIntoViewIfNeeded()
  await golf.locator('[data-role-toggle]').click()
  const row = golf.getByRole('list', { name: 'Sites I built there' })
  await row.scrollIntoViewIfNeeded()
  const first = row.locator('a[href="https://www.arroyosecogc.com/"]')
  const last = row.locator('a[href="https://lcfcountryclub.com/"]')
  await expect(row.getByRole('link')).toHaveCount(6)
  await expect(first).toBeInViewport({ ratio: 0.9 })
  await expect(last).not.toBeInViewport()
  const previous = golf.getByRole('button', { name: 'Previous sites' })
  const next = golf.getByRole('button', { name: 'Next sites' })
  await expect(previous).toBeDisabled()
  // The total sits by the list, and the position beside the arrows ("1 to 3 of 6" on a desktop,
  // "1 of 6" on a phone), announced politely.
  await expect(golf.locator('[data-site-count]')).toHaveText('6 sites')
  const position = golf.locator('[data-site-position]')
  // Two spans, one for each size; only the one in use is visible.
  const shown = position.locator('span:visible')
  await expect(position).toHaveAttribute('aria-live', 'polite')
  await expect(shown).toHaveText(isMobile ? '1 of 6' : '1 to 3 of 6')
  // Next until the end (a phone shows one card a page: more clicks than cards is plenty). The first click is a real one. The row then snaps on after it, and the
  // buttons follow the position it settles at, so the rest wait for the row to be still and
  // click through the DOM: a button that has just become disabled ignores it, where a pointer
  // click would wait on it.
  const scrolled = () => row.evaluate((el) => el.scrollLeft)
  const still = () =>
    expect
      .poll(async () => {
        const at = await scrolled()
        await page.waitForTimeout(150)
        return (await scrolled()) === at
      })
      .toBe(true)
  await next.click()
  for (let clicks = 1; clicks < 10; clicks++) {
    await still()
    await next.dispatchEvent('click')
  }
  await still()
  await expect(next).toBeDisabled()
  await expect(previous).toBeEnabled()
  await expect(last).toBeInViewport({ ratio: 0.9 })
  await expect(first).not.toBeInViewport()
  await expect(shown).toHaveText(isMobile ? '6 of 6' : '4 to 6 of 6')
  // The page itself never scrolls sideways.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  // Appturnity's two cards fit on a desktop, so it has no buttons there (a phone shows one at a time).
  const appturnity = role('Appturnity')
  await appturnity.locator('[data-role-toggle]').click()
  await expect(appturnity.getByRole('list', { name: 'Sites I built there' })).toBeVisible()
  const wide = await appturnity.evaluate((el) => {
    const ul = el.querySelector('ul[aria-label="Sites I built there"]') as HTMLElement
    return ul.scrollWidth <= ul.clientWidth + 1
  })
  if (!isMobile) expect(wide).toBe(true)
  await expect(appturnity.getByRole('button', { name: 'Next sites' })).toHaveCount(wide ? 0 : 1)
  // Every role with sites says how many, with or without the arrows.
  await expect(appturnity.locator('[data-site-count]')).toHaveText('2 sites')
  await expect(appturnity.locator('[data-site-position]')).toHaveCount(wide ? 0 : 1)
})

test('every role shows its basics; only the roles with more to say expand', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const experience = page.locator('#experience')
  await experience.getByRole('button', { name: 'Expand all' }).scrollIntoViewIfNeeded()
  const role = (name: string) => experience.locator('div.group\\/exp', { hasText: name })
  // The basics show with no click, for every role.
  // Lobi Technologies (from 2026-12): a line on what the company does, then the basics, no link.
  const lobi = role('Lobi Technologies')
  await expect(lobi.getByRole('heading', { name: 'Lead Developer', exact: true })).toBeVisible()
  await expect(lobi.getByText('Los Angeles, CA · Part-time')).toBeVisible()
  await expect(lobi.getByText(/supporters spend Points/)).toHaveCount(0)
  await expect(lobi.getByText('Building checkout, wallet, and invite-only guest participation.')).toBeVisible()
  await expect(lobi.getByText(/Lead engineering for the platform/)).toBeVisible()
  await expect(lobi.getByRole('link')).toHaveCount(0)
  await expect(role('Tech for Pros').getByText(/Deployed AI receptionists in a 12-client pilot/)).toBeVisible()
  await expect(role('Lifeline Clinical Labs').getByText(/Python order-entry pipeline/)).toBeVisible()
  await expect(role('Realtek Solutions').getByText(/Launched 5\+ small-business websites/)).toBeVisible()
  await expect(role('The Coder School').getByText(/Taught JavaScript, Python/)).toBeVisible()
  // Four roles expand; Realtek and The Coder School don't, and the school's site isn't linked.
  for (const name of ['Lobi Technologies', 'Tech for Pros', 'Appturnity', 'Donovan Golf']) {
    await expect(role(name).locator('[data-role-toggle]'), name).toHaveCount(1)
  }
  for (const name of ['Lifeline Clinical Labs', 'Realtek Solutions', 'The Coder School']) {
    await expect(role(name).locator('[data-role-toggle]'), name).toHaveCount(0)
    await expect(role(name).getByText('More', { exact: true }), name).toHaveCount(0)
  }
  await expect(page.locator('a[href*="thecoderschool"]')).toHaveCount(0)
})

test('"Expand all" opens the roles with more in place, and closes them again', async ({ page }) => {
  await page.goto('/')
  const experience = page.locator('#experience')
  const toggles = experience.locator('[data-role-toggle]')
  await experience.getByRole('button', { name: 'Expand all' }).scrollIntoViewIfNeeded()
  await expect(toggles).toHaveCount(4)
  const more = experience.getByText(/single configuration-driven Cloudflare Worker/)
  await expect(more).toBeHidden()
  await experience.getByRole('button', { name: 'Expand all' }).click()
  for (let i = 0; i < 4; i++) await expect(toggles.nth(i)).toHaveAttribute('aria-expanded', 'true')
  await expect(more).toBeVisible()
  // The sites built there come with it, as preview cards that link to them.
  const site = experience.getByRole('link', { name: /riverwoodranch\.web\.app/ })
  await expect(site).toBeVisible()
  await expect(site).toHaveAttribute('href', 'https://riverwoodranch.web.app/')
  await experience.getByRole('button', { name: 'Collapse all' }).click()
  for (let i = 0; i < 4; i++) await expect(toggles.nth(i)).toHaveAttribute('aria-expanded', 'false')
})

test('after "Expand all" every role, The Coder School included, lights up on hover', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const experience = page.locator('#experience')
  await experience.getByRole('button', { name: 'Expand all' }).scrollIntoViewIfNeeded()
  await experience.getByRole('button', { name: 'Expand all' }).click()
  await expect(experience.locator('[data-role-toggle][aria-expanded="true"]')).toHaveCount(4)
  const roles = experience.locator('div.group\\/exp')
  const names = [
    'Lobi Technologies',
    'Tech for Pros',
    'Appturnity',
    'Lifeline Clinical Labs',
    'Donovan Golf',
    'Realtek Solutions',
    'The Coder School',
  ]
  for (const name of names) {
    const role = roles.filter({ hasText: name })
    const card = role.locator('div.group\\/card')
    const header = role.locator('[data-role-header]')
    await header.scrollIntoViewIfNeeded()
    // Park the pointer away, then onto the header of this role.
    await page.mouse.move(0, 0)
    const resting = await card.evaluate((el) => getComputedStyle(el).borderTopColor)
    await header.hover()
    await expect
      .poll(() => card.evaluate((el) => getComputedStyle(el).borderTopColor), name)
      .not.toBe(resting)
  }
})

test('a whole role row opens on a click or from the keyboard, and its link still works', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const experience = page.locator('#experience')
  const role = experience.locator('div.group\\/exp', { hasText: 'Web Developer' })
  await role.scrollIntoViewIfNeeded()
  // Its basics show; the rest opens with the row.
  await expect(role.getByText(/Rebuilt six golf course websites/)).toBeVisible()
  const bullet = role.getByText(/Coordinated pre-launch booking integration testing/)
  await expect(bullet).toBeHidden()
  // Anywhere on the row: here, where the role's title is (the row's button lies over it).
  const title = (await role.getByRole('heading', { name: 'Web Developer' }).boundingBox())!
  await page.mouse.click(title.x + title.width / 2, title.y + title.height / 2)
  await expect(bullet).toBeVisible()
  // The keyboard: the row's button takes focus and Enter closes it again.
  const toggle = role.locator('[data-role-toggle]')
  await toggle.focus()
  await page.keyboard.press('Enter')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(bullet).toBeHidden()
  // Tech for Pros' link sits above the row's button, so it opens the site.
  const tfp = experience.getByRole('link', { name: /^Tech for Pros/ })
  await tfp.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(tfp).toBeInViewport()
  const hit = await tfp.evaluate((a) => {
    const r = a.getBoundingClientRect()
    return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('a') === a
  })
  expect(hit).toBe(true)
})

/**
 * The footer's "My sites" lists both sites with their marks, and its last
 * line is "Built in public at n8builds.dev" (owner, 2026-11-01).
 */
test('the footer lists my sites with their marks and signs off with n8builds.dev', async ({
  page,
}) => {
  await page.goto('/')
  const sitemap = page.getByRole('navigation', { name: 'Site map' })
  await sitemap.scrollIntoViewIfNeeded()
  await expect(sitemap.getByText('My sites', { exact: true })).toBeVisible()
  await expect(sitemap).not.toContainText('Elsewhere')
  for (const [name, href, mark] of [
    ['n8builds.dev', 'https://n8builds.dev', 'n8-icon'],
    ['techforpros.com', 'https://techforpros.com', 'techforpros-icon'],
  ]) {
    const link = sitemap.getByRole('link', { name: new RegExp(`^${name.replace('.', '\\.')}`) })
    await expect(link).toHaveAttribute('href', href)
    await expect(link.locator(`img[src*="${mark}"]`)).toHaveCount(1)
    // The link (with its mark) fits in its column, never cut off or wrapped.
    const box = (await link.boundingBox())!
    expect(box.height).toBeLessThan(30)
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width)
  }
  const signOff = page.getByRole('link', { name: /Built in public at n8builds\.dev/ })
  await expect(signOff).toBeVisible()
  await expect(signOff).toHaveAttribute('href', 'https://n8builds.dev')
})

/**
 * On a small phone the experience list is several screens tall: each card
 * fades in as it scrolls into view, rather than the list waiting for a share
 * of itself to show (which it never could, so it stayed hidden).
 */
test('experience cards show on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/')
  const cards = page.locator('#experience').getByRole('heading', { level: 3 })
  for (const i of [0, 1]) {
    await cards.nth(i).scrollIntoViewIfNeeded()
    await expect(cards.nth(i)).toBeInViewport()
    await expect
      .poll(() =>
        cards.nth(i).evaluate((e) => {
          let o = 1
          for (let n: Element | null = e; n; n = n.parentElement)
            o *= Number(getComputedStyle(n).opacity)
          return o
        })
      )
      .toBeGreaterThan(0.99)
  }
})

/** The top right corner has the resume only (owner, 2026-11-08: "Message me" removed). */
test('the top corner offers the resume and no Message me', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The corner buttons show from 640px up; on a phone the hero carries the resume.')
  await page.goto('/')
  await expect(page.getByRole('link', { name: /^Message me/ })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /^Resume/ }).first()).toBeVisible()
})

test("hovering a role shows its own picture, which stays, quieter, while it's open", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The picture is a desktop hover; phones show the basics and the site cards.')
  await page.goto('/')
  const role = page.locator('#experience div.group\\/exp', { hasText: 'Web Developer' })
  await role.scrollIntoViewIfNeeded()
  // The row reveals itself as it scrolls in (it fades up from 25px lower, at 95%
  // size, for about half a second). Measured mid-reveal, its box is ~30px off by
  // the time the click lands (WebKit on CI, 17 of 30 runs under load): wait until
  // the row has settled, which is what a visitor sees before they reach for it.
  await expect
    .poll(() =>
      role.evaluate((e) => {
        let o = 1
        let moved = false
        for (let n: Element | null = e; n; n = n.parentElement) {
          o *= Number(getComputedStyle(n).opacity)
          if (getComputedStyle(n).transform !== 'none') moved = true
        }
        return o === 1 && !moved
      })
    )
    .toBe(true)
  const picture = role.locator('[data-role-image]')
  const opacity = () => picture.evaluate((el) => Number(getComputedStyle(el).opacity))
  expect(await opacity()).toBe(0)
  const title = (await role.getByRole('heading', { name: 'Web Developer' }).boundingBox())!
  await page.mouse.move(title.x + 20, title.y + 10)
  await expect.poll(opacity).toBeGreaterThan(0.5)
  await page.mouse.click(title.x + 20, title.y + 10)
  // Open, it stays (round 4 of 2026-11-09), even once the pointer leaves.
  await page.mouse.move(5, 5)
  await expect.poll(opacity).toBeCloseTo(0.5, 1)
  // Each role keeps its own: Appturnity's is Appturnity's home page.
  await expect(
    page.locator('#experience div.group\\/exp', { hasText: 'Appturnity' }).locator('[data-role-image] img')
  ).toHaveAttribute('src', /appturnity/)
})

/**
 * The subpages share one top (owner, 2026-11-26: the detail pages had "Back to
 * home" where /about had its breadcrumb, and "home should just be Portfolio"):
 * the nav, then "Portfolio / <page>" in the same place, Portfolio leading home.
 */
test('/projects, the project pages and /about share the Portfolio breadcrumb, in the same place', async ({
  page,
}) => {
  const tops: number[] = []
  for (const [path, current] of [
    ['/projects', 'Projects'],
    ['/projects/net-trailers', 'NetTrailers'],
    ['/projects/portfolio-rank', 'Portfolio Rank'],
    ['/about', 'About me'],
  ]) {
    await page.goto(path)
    await expect(page.getByRole('navigation', { name: 'Main navigation' }), path).toBeVisible()
    const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' })
    await expect(crumbs.getByRole('link', { name: 'Portfolio' }), path).toHaveAttribute('href', '/')
    await expect(crumbs.locator('[aria-current="page"]'), path).toHaveText(current)
    // No "home" wording left on the way back.
    await expect(page.getByRole('link', { name: /back to home|home page/i }), path).toHaveCount(0)
    tops.push(Math.round((await crumbs.boundingBox())!.y))
  }
  expect(new Set(tops).size, `breadcrumb tops ${tops.join(', ')}`).toBe(1)

  await page.goto('/projects/portfolio-rank')
  await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Portfolio' }).click()
  await expect(page).toHaveURL(/\/$/, { timeout: 15_000 })
})

/**
 * The top bar's fade lets clicks through: a link scrolled under it (the top
 * ~112px of the screen) still works (before 2026-11-08 the fade swallowed them).
 */
test("a link under the top bar's fade still takes the click", async ({ page }) => {
  await page.goto('/')
  const fade = page.locator('div.fixed.top-0.w-full').first()
  expect(await fade.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none')
})

test('the buttons beside a section heading arrive with it, in a reveal of their own', async ({ page }) => {
  await page.goto('/')
  for (const [heading, button] of [
    ['Building for the', 'Detailed view'],
    ["Where I've built", 'Expand all'],
  ]) {
    const row = page
      .locator('div:has(> [data-reveal] h2)')
      .filter({ has: page.getByRole('heading', { name: new RegExp(heading) }) })
      .first()
    await expect(row.locator('[data-reveal]'), heading).toHaveCount(2)
    await expect(row.locator('[data-reveal]').filter({ hasText: button }), button).toHaveCount(1)
  }
})

// The longest month name fits beside the arrows (the shared card keeps it at 18px from lg up).
for (const width of [390, 768, 1024, 1280, 1440]) {
  test(`the build log card's longest month name is not cut off at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const card = page.locator('[data-build-log]')
    await card.scrollIntoViewIfNeeded()
    await expect(card).toHaveAttribute('data-build-log', 'ready', LOADED)
    const cut = await card.locator('[data-month]').evaluate((el) => {
      el.textContent = 'September 2026'
      return el.scrollWidth - el.clientWidth
    })
    expect(cut).toBeLessThanOrEqual(0)
  })
}

/**
 * The work badge in the "Have a project?" card (owner, 2026-12-24): it swings
 * in once the card is really on screen, a drag moves it and a tap pushes it, and
 * under reduced motion it hangs straight and still. The swing writes the badge's
 * `transform`; `data-swinging` says whether frames run.
 */
test.describe('the work badge', () => {
  type Locator = import('@playwright/test').Locator
  type Page = import('@playwright/test').Page
  // Up to three whole swings in one test.
  test.describe.configure({ timeout: 180_000 })
  /** A swing lasts about 5 s and takes 55 frames at least: half a minute where a busy machine draws two a second. */
  const SETTLED = { timeout: 60_000 }
  /** Well under a swing's length: only something that stops it can pass within this. */
  const AT_ONCE = { timeout: 2_000 }
  /** It only ever turns: with anything but a plain rotation this is NaN, which passes no check. */
  const angle = (badge: Locator) =>
    badge.evaluate((el) => {
      const { transform } = (el as HTMLElement).style
      return transform ? Number(/^rotate\(([-\d.]+)deg\)$/.exec(transform)?.[1]) : 0
    })

  const openHome = async (page: Page) => {
    await page.goto('/')
    const badge = page.locator('[data-work-badge]')
    await expect(badge).toHaveAttribute('data-swinging', 'false', LOADED)
    return badge
  }
  /** On screen, with the bento cell it hangs in at rest. */
  const show = async (badge: Locator) => {
    await badge.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await cellAtRest(badge)
  }
  const atRest = async (badge: Locator, within = SETTLED) => {
    await expect(badge).toHaveAttribute('data-swinging', 'false', within)
    await expect.poll(() => angle(badge), within).toBe(0)
  }
  /** Ten is long enough for the observer to have said what it sees, and for a swing to have started. */
  const frames = (page: Page, count = 10) =>
    page.evaluate(async (n) => {
      for (let i = 0; i < n; i++) await new Promise(requestAnimationFrame)
    }, count)
  /** Keeps every angle the badge takes from now on, so a short movement cannot be missed. */
  const record = (badge: Locator) =>
    badge.evaluate((el) => {
      const seen: number[] = []
      ;(window as unknown as { badgeAngles: number[] }).badgeAngles = seen
      new MutationObserver(() => {
        const { transform } = (el as HTMLElement).style
        seen.push(transform ? Number(/^rotate\(([-\d.]+)deg\)$/.exec(transform)?.[1]) : 0)
      }).observe(el, { attributes: true, attributeFilter: ['style'] })
    })
  const angles = (page: Page) => page.evaluate(() => (window as unknown as { badgeAngles: number[] }).badgeAngles)
  const furthest = async (page: Page) => Math.max(0, ...(await angles(page)).map(Math.abs))
  /** The furthest it went clockwise, its bottom to the left. */
  const highest = async (page: Page) => Math.max(-90, ...(await angles(page)))
  const centre = async (badge: Locator) => {
    const box = (await badge.boundingBox())!
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }

  test('swings in only once the card is on screen, and comes to rest', async ({ page }) => {
    const badge = await openHome(page)
    // Loaded but far below the window: no frames.
    await expect(badge).not.toBeInViewport()
    expect(await angle(badge)).toBe(0)
    await record(badge)
    await show(badge)
    // To the left first, and more gently than a tap, which sends it past nine.
    await expect.poll(() => highest(page), SETTLED).toBeGreaterThan(5)
    await atRest(badge)
    expect(await furthest(page)).toBeLessThan(8)
    // Once: seen again, it just hangs there.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await record(badge)
    await show(badge)
    await frames(page)
    await expect(badge).toHaveAttribute('data-swinging', 'false')
    expect(await furthest(page)).toBe(0)
  })

  test('a swipe the browser takes over neither pushes it nor starts it early', async ({ page }) => {
    const badge = await openHome(page)
    // Only the top of it on screen: less than the 40% it swings in at.
    const peek = () =>
      badge.evaluate((el) => {
        const box = el.getBoundingClientRect()
        window.scrollBy({ top: box.top - window.innerHeight + box.height * 0.25, behavior: 'instant' })
      })
    await peek()
    await cellAtRest(badge)
    await peek()
    await frames(page)
    await badge.evaluate((el) => {
      el.addEventListener('pointerdown', (e) => {
        ;(window as unknown as { pointer: number }).pointer = (e as PointerEvent).pointerId
      })
    })
    /** Takes the press away, as the browser does once a swipe turns out to scroll. */
    const takeOver = () =>
      badge.evaluate((el) => {
        const pointerId = (window as unknown as { pointer: number }).pointer
        el.dispatchEvent(new PointerEvent('pointercancel', { pointerId, bubbles: true }))
      })
    const box = (await badge.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, page.viewportSize()!.height - 8)
    await page.mouse.down()
    await takeOver()
    await page.mouse.up()
    await frames(page)
    await expect(badge).toHaveAttribute('data-swinging', 'false')
    expect(await angle(badge)).toBe(0)

    // Its one entrance is still to come.
    await record(badge)
    await show(badge)
    await expect.poll(() => highest(page), SETTLED).toBeGreaterThan(5)
    await atRest(badge)

    // Swiped over just after a push, it carries on with the speed it had.
    const at = await centre(badge)
    await page.mouse.click(at.x, at.y)
    await record(badge)
    await page.mouse.down()
    await takeOver()
    await page.mouse.up()
    await expect.poll(() => highest(page), SETTLED).toBeGreaterThan(5)
    await atRest(badge)

    // Taken over once it has moved, it falls back from there. It used to jump straight in one frame.
    await page.mouse.down()
    await page.mouse.move(at.x - 40, at.y)
    const held = await angle(badge)
    expect(held).toBeGreaterThan(3)
    await record(badge)
    await takeOver()
    await page.mouse.up()
    await atRest(badge)
    expect((await angles(page))[0]).toBeGreaterThan(held * 0.7)
  })

  test('dragged while it swings in, it follows the pointer and its strap stays where it hangs', async ({ page }) => {
    const badge = await openHome(page)
    /** Where on the card the strap crosses its edge, worked out from the strap's middle, and where the portrait is. */
    const places = () =>
      badge.evaluate((el) => {
        // In the card's own pixels: it grows to full size as it comes into view.
        const card = el.closest<HTMLElement>('#about .grid > div')!
        const own = card.getBoundingClientRect()
        const middle = (part: Element) => {
          const box = part.getBoundingClientRect()
          return ((box.x + box.width / 2 - own.x) * card.offsetWidth) / own.width
        }
        const turned = Number(/rotate\(([-\d.]+)deg/.exec((el as HTMLElement).style.transform)?.[1] ?? 0)
        const strap = el.querySelector('span')!
        const below = strap.offsetTop + strap.offsetHeight / 2
        return {
          hangs: middle(strap) + below * Math.sin((turned * Math.PI) / 180),
          portrait: middle(el.querySelector('img[src*="portrait"]')!),
        }
      })
    const atFirst = await places()
    await badge.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await expect(badge).toHaveAttribute('data-swinging', 'true', SETTLED)
    const at = await centre(badge)
    await page.mouse.move(at.x, at.y)
    await page.mouse.down()
    const pressed = await places()
    await page.mouse.move(at.x - 60, at.y)
    const dragged = await places()
    await page.mouse.up()
    expect(pressed.portrait - dragged.portrait).toBeGreaterThan(20)
    expect(Math.abs(pressed.hangs - atFirst.hangs)).toBeLessThan(1)
    expect(Math.abs(dragged.hangs - atFirst.hangs)).toBeLessThan(1)
  })

  test('held still and then let go, it falls back without a fling', async ({ page }) => {
    const badge = await openHome(page)
    await show(badge)
    await atRest(badge)
    const at = await centre(badge)
    await page.mouse.move(at.x, at.y)
    await page.mouse.down()
    await page.mouse.move(at.x - 40, at.y)
    const held = await angle(badge)
    expect(held).toBeGreaterThan(3)
    await page.waitForTimeout(300) // Holding it still is the thing under test.
    await record(badge)
    await page.mouse.up()
    await atRest(badge)
    // It did swing back through straight, and never further out than where it was held.
    expect(Math.min(...(await angles(page)))).toBeLessThan(0)
    expect(await highest(page)).toBeLessThanOrEqual(held)
  })

  test('a tap pushes it, a drag moves it, and off screen it is put straight', async ({ page }) => {
    const badge = await openHome(page)
    await show(badge)
    await atRest(badge)

    await record(badge)
    let at = await centre(badge)
    await page.mouse.click(at.x, at.y)
    await expect.poll(() => furthest(page), SETTLED).toBeGreaterThan(3)
    await atRest(badge)

    // Dragged to the left, its bottom follows, as far as 26 degrees. Leftwards, so the pointer
    // stays in the window on every screen: the badge hangs at the right of its card.
    at = await centre(badge)
    await page.mouse.move(at.x, at.y)
    await page.mouse.down()
    await page.mouse.move(at.x - 40, at.y, { steps: 4 })
    await expect.poll(() => angle(badge)).toBeGreaterThan(3)
    await page.mouse.move(at.x - 220, at.y, { steps: 4 })
    await expect.poll(() => angle(badge)).toBe(26)
    await page.mouse.up()
    await atRest(badge)

    // Another button does not move it.
    at = await centre(badge)
    await record(badge)
    await page.mouse.click(at.x, at.y, { button: 'right' })
    await expect(badge).toHaveAttribute('data-swinging', 'false')
    expect(await furthest(page)).toBe(0)

    // Pushed, then scrolled away: no frames, and not left at an angle.
    await page.mouse.click(at.x, at.y)
    await expect(badge).toHaveAttribute('data-swinging', 'true')
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await atRest(badge, AT_ONCE)
  })

  test('tapped over and over, it never swings out further than a drag can pull it', async ({ page }) => {
    const badge = await openHome(page)
    await show(badge)
    await atRest(badge)
    // The clip is close to the point the badge turns about, so it stays under the pointer.
    const clip = (await badge.locator(':scope > span').last().boundingBox())!
    await record(badge)
    // Two frames apart, so each pushes it on from where the one before was still sending it.
    for (let i = 0; i < 40; i++) {
      await page.mouse.click(clip.x + clip.width / 2, clip.y + 3)
      await frames(page, 2)
    }
    expect(await furthest(page), 'further than one tap sends it').toBeGreaterThan(11)
    expect(await furthest(page)).toBeLessThanOrEqual(26)
  })

  test('as it swings in it stays on its card, and its strap meets the edge at any angle', async ({ page }) => {
    // Under reduced motion only this test turns it.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const badge = await openHome(page)
    for (const width of [320, 375, 390, 768, 1024, 1280, 1536]) {
      await page.setViewportSize({ width, height: 900 })
      await expect(async () => {
        const problems = await badge.evaluate((el) => {
          const out: string[] = []
          const { style } = el as HTMLElement
          style.transition = 'none'
          // Further back than it goes as it swings in (tests/unit/pendulum.test.mts).
          style.transform = 'rotate(-4.2deg)'
          const edge = el.closest('#about .grid > div')!.getBoundingClientRect().right
          const past = el.lastElementChild!.getBoundingClientRect().right - edge
          if (past > 0) out.push(`${past}px past the edge`)
          style.transform = ''
          // It turns about the card's top edge, so the strap starts above it: no corner may show.
          const strap = el.querySelector('span')!
          const needed = (strap.offsetWidth / 2) * Math.tan((26 * Math.PI) / 180)
          if (-strap.offsetTop < needed) out.push(`the strap starts ${-strap.offsetTop}px above the edge`)
          return out
        })
        expect(problems, `${width}px`).toEqual([])
      }).toPass()
    }
  })

  test('under reduced motion it hangs straight and still, and follows the setting live', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const badge = await openHome(page)
    expect(await angle(badge)).toBe(0)
    await show(badge)
    await record(badge)
    const at = await centre(badge)
    await page.mouse.click(at.x, at.y)
    await page.mouse.move(at.x, at.y)
    await page.mouse.down()
    await page.mouse.move(at.x + 80, at.y, { steps: 4 })
    await page.mouse.up()
    expect(await furthest(page)).toBe(0)
    await expect(badge).toHaveAttribute('data-swinging', 'false')
    await expect(badge).not.toHaveCSS('cursor', 'grab')

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(badge).toHaveCSS('cursor', 'grab')
    // Until the page has heard of the change, a tap does nothing.
    await expect(async () => {
      await page.mouse.click(at.x, at.y)
      expect(await furthest(page)).toBeGreaterThan(0)
    }).toPass()
    // Turned on in the middle of a swing, it stops there and then.
    await page.mouse.click(at.x, at.y)
    await expect(badge).toHaveAttribute('data-swinging', 'true')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await atRest(badge, AT_ONCE)
  })

  test('swung towards Copy Email, it passes behind the button', async ({ page }) => {
    const badge = await openHome(page)
    await show(badge)
    await atRest(badge)
    const at = await centre(badge)
    await page.mouse.move(at.x, at.y)
    await page.mouse.down()
    await page.mouse.move(at.x - 220, at.y, { steps: 4 })
    await expect.poll(() => angle(badge)).toBe(26)
    const covered = await badge.evaluate((el) => {
      const button = el.parentElement!.querySelector('button')!
      const box = button.getBoundingClientRect()
      const own = el.getBoundingClientRect()
      const taken: number[] = []
      for (let x = box.left + 8; x < box.right - 8; x += 4) {
        if (!button.contains(document.elementFromPoint(x, box.top + box.height / 2))) taken.push(Math.round(x - box.left))
      }
      // The badge's box does reach over the button here: otherwise this would prove nothing.
      return { reaches: own.left < box.right - 8, taken }
    })
    await page.mouse.up()
    expect(covered).toEqual({ reaches: true, taken: [] })
  })

  test('a vertical swipe or a two-finger zoom that starts on it is still the page’s', async ({ page }) => {
    const badge = await openHome(page)
    await expect(badge).toHaveCSS('touch-action', 'pan-y pinch-zoom')
    // With nothing to drag, it claims no gesture at all.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(badge).toHaveCSS('touch-action', 'auto')
  })

  // 16px is a browser's own text size; 20 and 24 are a visitor who has set it larger.
  for (const textSize of [16, 20, 24]) {
    test(`at rest it covers neither the heading nor Copy Email, at any width (${textSize}px text)`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const badge = await openHome(page)
      await page.evaluate((px) => (document.documentElement.style.fontSize = `${px}px`), textSize)
      const card = page.locator('#about .grid > div', { has: badge })
      // 346 to 375 are the narrow phones where the button has the least room.
      for (const width of [320, 346, 352, 360, 375, 390, 412, 768, 1024, 1280, 1536]) {
        await page.setViewportSize({ width, height: 900 })
        await show(badge)
        await expect(async () => {
          const problems = await card.evaluate((el) => {
            const own = el.getBoundingClientRect()
            const hang = el.querySelector('[data-work-badge]')!.getBoundingClientRect()
            const out: string[] = []
            // The heading's words themselves, not its box.
            for (const line of el.querySelectorAll('h2 span')) {
              const words = document.createRange()
              words.selectNodeContents(line)
              for (const r of words.getClientRects()) {
                if (r.right > hang.left - 4) out.push(`heading ${hang.left - r.right}px from the badge`)
                if (r.left < own.left || r.top < own.top + 8) out.push('heading off the card')
              }
            }
            const button = el.querySelector('button')!
            const box = button.getBoundingClientRect()
            if (hang.left - box.right < 9.5) out.push(`button ${hang.left - box.right}px from the badge`)
            if (box.left < own.left || box.bottom > own.bottom - 8) out.push('button off the card')
            if (button.scrollWidth > button.clientWidth) out.push('button narrower than its words')
            if (hang.right > own.right || hang.bottom > own.bottom) out.push('badge off the card')
            for (const text of el.querySelectorAll('h2, button, [data-work-badge] p, [data-work-badge] p span')) {
              const size = parseFloat(getComputedStyle(text).fontSize)
              if (size < 10) out.push(`${size}px text: ${text.textContent}`)
            }
            return out
          })
          expect(problems, `${width}px`).toEqual([])
        }).toPass()
      }
    })
  }

  // Tilted, it reaches past the card's edge. A box that only hides that can still be scrolled
  // by a text link or find in page, which moved everything in the card sideways.
  test('bringing its words into view scrolls the page, never the inside of the card', async ({ page }) => {
    // Under reduced motion only this test turns it.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const badge = await openHome(page)
    const inside = await badge.evaluate((el) => {
      const { style } = el as HTMLElement
      style.transition = 'none'
      // As far to the right as a drag can pull it.
      style.transform = 'rotate(-26deg)'
      el.querySelector('p:last-of-type')!.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
      // Every box from the badge up to its bento cell.
      const cell = el.closest('#about .grid > div')!
      const scrolled: string[] = []
      for (let at = el.parentElement; at && at !== cell.parentElement; at = at.parentElement) {
        if (at.scrollLeft || at.scrollTop) scrolled.push(`${at.scrollLeft},${at.scrollTop} in ${at.className}`)
      }
      return scrolled
    })
    expect(inside).toEqual([])
  })

  test('Copy Email still copies the address', async ({ page }) => {
    // Recorded here: browsers differ in what they let a test read back from the clipboard.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text: string) => {
            ;(window as unknown as { copied: string }).copied = text
          },
        },
      })
    })
    const badge = await openHome(page)
    await show(badge)
    const card = page.locator('#about .grid > div', { has: badge })
    await card.getByRole('button', { name: 'Copy Email' }).click()
    await expect(card.getByRole('button', { name: 'Copied!' })).toBeVisible()
    expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toBe('contact@n8builds.dev')
  })
})
