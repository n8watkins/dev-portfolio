import { test, expect, type Page } from './fixtures/test'

/**
 * The tech stack rows and the keyboard (components/magicui/marquee.tsx, shared
 * with n8builds.dev, so this is its tests/e2e/marquee-focus.spec.ts run against
 * this site): a row holds still while focus is inside it, even focus that
 * landed before hydration, and slides to the tile the keyboard is on.
 */
test.use({ contextOptions: { reducedMotion: 'no-preference' } })

// The app's scripts, not its stylesheets: holding those would block the first paint.
const APP_JS = '**/_next/static/chunks/**/*.js'

test('a tile focused before hydration holds its row', async ({ page }) => {
  let release!: () => void
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route(APP_JS, async (route) => {
    await held
    await route.continue()
  })
  await page.goto('/stack', { waitUntil: 'commit' })
  const tiles = page.locator('[data-dino-panel] figure')
  const tile = tiles.and(page.locator('[tabindex="0"]')).first()
  await tile.waitFor({ state: 'attached' })
  const serverTiles = await tiles.count()
  await tile.focus()
  release()

  // Hydration adds the loop's copies.
  await expect.poll(() => tiles.count(), { timeout: 20_000 }).toBeGreaterThan(serverTiles)
  await expect(tile).toBeFocused()
  const playStates = () =>
    tile.evaluate((el) =>
      [...el.closest('[data-marquee-row]')!.children].map((t) => getComputedStyle(t).animationPlayState)
    )
  await expect.poll(playStates).toEqual(['paused', 'paused', 'paused', 'paused'])
})

/** Where the focused tile is, against the panel that clips its row. */
const focusedTile = (page: Page) =>
  page.evaluate(() => {
    const tile = document.activeElement?.closest('[data-marquee-row] figure')
    if (!tile) return null
    const r = tile.getBoundingClientRect()
    const panel = tile.closest('[data-dino-panel]')!.getBoundingClientRect()
    return {
      name: tile.querySelector('[data-tile-name]')?.textContent,
      inside: r.left >= panel.left - 1 && r.right <= panel.right + 1,
    }
  })

for (const path of ['/', '/stack']) {
  for (const width of [390, 768, 1440]) {
    test(`${path} at ${width}px: every tile the keyboard reaches is inside the panel`, async ({ page, browserName }) => {
      // Safari's Tab skips what isn't a form control or a link, unless Option is held.
      const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
      await page.setViewportSize({ width, height: 900 })
      await page.goto(path)
      const row = page.locator('[data-dino-panel] [data-marquee-row]').first()
      await row.scrollIntoViewIfNeeded()
      await expect.poll(() => row.locator('> *').count(), { timeout: 15_000 }).toBe(4)
      // Far enough on that the first tiles have left the panel.
      await row.evaluate((el) => {
        for (const track of el.children) for (const a of track.getAnimations()) a.currentTime = 30_000
        // From just before the row, the way a visitor tabs into it.
        const before = document.createElement('button')
        el.before(before)
        before.focus({ preventScroll: true })
      })
      let seen = 0
      for (let i = 0; i < 14; i++) {
        await page.keyboard.press(tab)
        const tile = await focusedTile(page)
        if (!tile) continue
        seen++
        await expect
          .poll(async () => (await focusedTile(page))?.inside, { message: `stop ${i + 1}: ${tile.name}` })
          .toBe(true)
      }
      expect(seen).toBeGreaterThan(10)
      // Nothing around the rows was scrolled sideways to get there.
      const scrolled = await row.evaluate((el) => {
        const out: string[] = []
        for (let node: Element | null = el; node; node = node.parentElement)
          if (node.scrollLeft) out.push(`${node.tagName}.${node.className}: ${node.scrollLeft}`)
        return out
      })
      expect(scrolled).toEqual([])
    })
  }
}
