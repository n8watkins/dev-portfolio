import { test, expect, type Page } from './fixtures/test'

/**
 * The project rows: Portfolio Rank, NetTrailers, then Wren (owner, 2026-11-24);
 * Wren is a full project card like the others (round 5 of 2026-11-09). Echo, Scout and
 * GeminiGPT were retired on 2026-11-08; nothing links to them or their demos,
 * and their old pages redirect to Wren's.
 */

async function projectsInView(page: Page) {
  await page.goto('/')
  await page.getByText('AI-Powered Netflix Clone').first().scrollIntoViewIfNeeded()
}

const card = (page: Page, title: string) => page.getByRole('article', { name: title, exact: true })

test('the projects open with Portfolio Rank, then NetTrailers and Wren', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const titles = page.locator('#projects article h3')
  await expect(titles).toHaveText(['Portfolio Rank', 'NetTrailers', 'Wren'])
  const wren = card(page, 'Wren')
  // The same card as the others: its clip, a summary, what's interesting, Live demo and Full story.
  await expect(wren.locator('video, img[alt*="Wren as a guest"]').first()).toBeAttached()
  await expect(wren).toContainText("What's interesting:")
  await expect(wren.getByRole('link', { name: 'Try the Wren live demo (new tab)' })).toHaveAttribute(
    'href',
    'https://wren.n8builds.dev'
  )
  await expect(wren.getByRole('link', { name: 'Read the full story of Wren' })).toHaveAttribute(
    'href',
    '/projects/wren'
  )
  // Its icon is the animated bird, not a picture.
  await expect(wren.locator('svg.wren')).toHaveCount(1)
})

test("Wren's page has its screenshots, features, stack and source", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/projects/wren')
  await expect(page.getByRole('heading', { level: 1, name: 'Wren' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'What Wren does' }).getByRole('listitem')).toHaveCount(4)
  await expect(page.getByRole('link', { name: /source/i }).first()).toHaveAttribute(
    'href',
    'https://github.com/n8watkins/wren'
  )
  await expect(page.locator('img[src*="projects%2Fwren"], img[src*="/projects/wren/"]').first()).toBeAttached()
})

test('nothing links to the retired apps or their demos', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 60))
    }
  })
  const hrefs = await page.locator('a[href]').evaluateAll((links) =>
    links.map((a) => (a as HTMLAnchorElement).href)
  )
  for (const href of hrefs) {
    expect(href).not.toMatch(/onrender\.com|echo-genai|scout-agentic|GeminiGPT|\/projects\/(echo|scout|geminigpt)\b/i)
  }
  // No monitored demo is on the page now, so no status pill and no weekday note.
  await expect(page.getByRole('link', { name: /^Live demo:/ })).toHaveCount(0)
  await expect(page.getByText(/Live demos run/)).toHaveCount(0)
})

test("old links to the retired project pages land on Wren's, which replaced them", async ({ request }) => {
  for (const slug of ['echo', 'scout', 'geminigpt']) {
    const res = await request.get(`/projects/${slug}`, { maxRedirects: 0 })
    expect(res.status(), slug).toBe(308)
    expect(res.headers().location, slug).toMatch(/\/projects\/wren$/)
  }
  // And the retired pages are nowhere in the sitemap.
  const sitemap = await (await request.get('/sitemap.xml')).text()
  expect(sitemap).not.toMatch(/projects\/(echo|scout|geminigpt)\b/)
  expect(sitemap).toContain('/projects/wren<')
})

/**
 * Each project page tells its story in its own shape (owner, 2026-11-26: "I
 * want it to tell a story"; 2026-11-29: "I don't want to feel like both of
 * these projects have to have the same format"): the opening line, the
 * project's own sections, what it does, and each screenshot where the words
 * mention it.
 */
test('every project page tells its story in its own sections, with its screenshots along the way', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const headings: Record<string, string[]> = {}
  for (const slug of ['portfolio-rank', 'net-trailers', 'wren']) {
    await page.goto(`/projects/${slug}`)
    const article = page.locator('main article')
    const titles = await article.locator('section[aria-labelledby] h2').allInnerTexts()
    expect(titles.length, slug).toBeGreaterThanOrEqual(3)
    headings[slug] = titles
    // The three screenshots, each once, in the story, and what it does as checks.
    await expect(article.locator('figure img'), slug).toHaveCount(3)
    await expect(article.getByRole('list', { name: /^What .* does$/ }).getByRole('listitem'), slug).toHaveCount(4)
    // The clip of the live app leads the page, and there it is only a picture.
    await expect(page.locator('main header video, main header img').first(), slug).toBeAttached()
    await expect(page.getByRole('button', { name: /^Open .*'s page$/ }), slug).toHaveCount(0)
    // No em dashes in the story.
    expect(await page.locator('main').innerText(), slug).not.toContain('—')
  }
  // The stack comes right after the header, before the story; on a phone its
  // Frontend / Backend / Cloud panel waits behind one button.
  const stack = page.locator('section[aria-labelledby="stack"]')
  await expect(stack.getByRole('list', { name: 'Wren is built with' })).toBeVisible()
  const stackTop = await stack.evaluate((el) => el.getBoundingClientRect().top)
  const storyTop = await page.locator('main article').evaluate((el) => el.getBoundingClientRect().top)
  expect(stackTop).toBeLessThan(storyTop)
  const toggle = stack.getByRole('button', { name: 'How it is built' })
  const panel = stack.getByRole('button', { name: 'Frontend' })
  if ((page.viewportSize()?.width ?? 0) < 1024) {
    await expect(panel).toBeHidden()
    await toggle.click()
    await expect(panel).toBeVisible()
  } else {
    await expect(toggle).toBeHidden()
    await expect(panel).toBeVisible()
  }
  // No two projects share a heading.
  const all = Object.values(headings).flat()
  expect(all.filter((h, i) => all.indexOf(h) !== i)).toEqual([])
  // Portfolio Rank's story starts with Emma Bostian's list, credited by link, and
  // the owner's own words; NetTrailers goes from a Netflix clone to AI first, told
  // by what changed, not by dates (owner, 2026-11-29), and leaves the moves between
  // databases and hosts to the stack panel.
  await page.goto('/projects/portfolio-rank')
  await expect(page.locator('section[aria-labelledby="list"]')).toContainText('Emma Bostian')
  await expect(page.locator('main article blockquote')).toContainText('front end or back end')
  await expect(
    page.getByRole('link', { name: /Emma Bostian's developer-portfolios/ })
  ).toHaveAttribute('href', 'https://github.com/emmabostian/developer-portfolios')
  await expect(page.getByRole('list', { name: 'Timeline' }).getByRole('listitem')).not.toHaveCount(0)
  await page.goto('/projects/net-trailers')
  await expect(page.locator('section[aria-labelledby="clone"] h2')).toHaveText(/Netflix clone/)
  await expect(page.locator('section[aria-labelledby="mood"] h2')).toHaveText(/mood/)
  const story = page.locator('main article')
  await expect(story).not.toContainText(/\b(19|20)\d\d\b/)
  await expect(story).not.toContainText(/Turso|Vercel|Firebase/)
  await expect(page.locator('main header')).not.toContainText(/\b(19|20)\d\d\b/)
})

/**
 * Owner, 2026-11-29: "I want the left sidebar to have this little table of
 * contents and I want it to be there while we're scrolling." It sits left of
 * the story, stays in view to the very bottom (main used to be a scroll
 * container, so `sticky` never stuck), and marks the section being read.
 */
test('a project page lists its sections on the left, following the whole scroll', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The sidebar is desktop only')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/projects/net-trailers')
  const toc = page.getByRole('navigation', { name: 'On this page' })
  const story = page.locator('main article')
  expect((await toc.boundingBox())!.x).toBeLessThan((await story.boundingBox())!.x)
  // From the stack to the story's last line (then it leaves with the story, before the footer).
  const [from, to] = await page.evaluate(() => {
    const top = document.getElementById('stack')!.getBoundingClientRect().top + window.scrollY
    const bottom = document.querySelector('main article')!.getBoundingClientRect().bottom + window.scrollY
    return [top - 120, bottom - window.innerHeight]
  })
  for (const at of [0, 0.35, 0.7, 1]) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(from + (to - from) * at))
    // In view, under the floating nav, wherever the page is.
    await expect.poll(async () => (await toc.boundingBox())!.y, `at ${at}`).toBeGreaterThanOrEqual(64)
    const box = (await toc.boundingBox())!
    expect(box.y + box.height, `at ${at}`).toBeLessThanOrEqual(900)
    if (at > 0) await expect(toc.locator('[aria-current="location"]'), `at ${at}`).toHaveCount(1)
  }
  // At the story's end, its last section is the one marked.
  await expect(toc.locator('[aria-current="location"]')).toHaveText('Try it as a guest')
  // Live demo and Source stay in reach beside the story.
  const sidebar = page.locator('aside')
  await expect(sidebar.getByRole('link', { name: 'Try the NetTrailers live demo (new tab)' })).toBeInViewport()
  await expect(sidebar.getByRole('link', { name: 'View NetTrailers source on GitHub (new tab)' })).toBeInViewport()
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(toc.locator('[aria-current="location"]')).toHaveCount(0)

  await page.goto('/projects/portfolio-rank')
  // The stack leads, right under the header (owner, 2026-11-29).
  await expect(toc.getByRole('link')).toHaveText([
    'The stack',
    'Just a list',
    'What I wanted from it',
    'Search it',
    'Front end or back end',
    'Compare mine',
    'Today',
    'Credits',
  ])
  await toc.getByRole('link', { name: 'Compare mine' }).click()
  await expect(page).toHaveURL(/#compare$/)
  await expect(page.locator('h2#compare')).toBeInViewport()
})

test('the status API answers with names, states and uptime only', async ({ request }) => {
  const body = await (await request.get('/api/status')).json()
  expect(body.services['Demo Up']).toEqual({ state: 'operational', uptime90d: 92.914 })
  expect(JSON.stringify(body)).not.toMatch(/https?:\/\//)
})

test('a project page shows its screenshots whole, not cropped to a strip', async ({ page }) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    for (const slug of ['net-trailers', 'portfolio-rank']) {
      await page.goto(`/projects/${slug}`)
      const image = page.locator('main figure img').first()
      await image.scrollIntoViewIfNeeded()
      await expect(image).toBeVisible()
      await expect
        .poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
        .toBe(true)
      const { box, natural } = await image.evaluate((img: HTMLImageElement) => {
        const frame = img.parentElement!.getBoundingClientRect()
        return { box: frame.width / frame.height, natural: img.naturalWidth / img.naturalHeight }
      })
      // object-cover crops whatever the frame's shape doesn't share with the image.
      expect(Math.abs(box - natural) / natural, `${slug} at ${width}px`).toBeLessThan(0.25)
    }
  }
})

test('a project card opens its page and its live demo', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await projectsInView(page)
  const net = card(page, 'NetTrailers')
  await expect(
    net.getByRole('link', { name: 'Try the NetTrailers live demo (new tab)' })
  ).toHaveAttribute('href', 'https://net-trailers.n8builds.dev')
  // The card stays big and simple: the source, tech and features are on /projects and its page.
  await expect(net.getByRole('list', { name: 'What NetTrailers does' })).toHaveCount(0)
  await net.getByRole('link', { name: 'Read the full story of NetTrailers' }).click()
  await expect(page).toHaveURL(/\/projects\/net-trailers$/, { timeout: 30000 })
  await expect(
    page.getByRole('list', { name: 'What NetTrailers does' }).getByRole('listitem')
  ).not.toHaveCount(0)
})

type FadeSample = { opacity: number; transforms: string[]; inRow: number }
type FadeLog = { samples: FadeSample[]; done: boolean }

/**
 * The control beside a heading must hold still while it fades in: a pointer that
 * goes down on a link that then moves comes up on something else, and the click
 * is lost (Firefox on CI, 3 of 40 runs under load, 2026-11-25).
 *
 * What is measured is the control against its own row, and its transform, every
 * frame from before the reveal starts until it is fully shown. Its place in the
 * viewport is not: a scroll still settling or a card above it loading moves that
 * by a pixel or three (WebKit on CI) with the control itself standing still.
 */
for (const [section, name, role] of [
  ['#projects', 'Detailed view', 'link'],
  ['#experience', 'Expand all', 'button'],
] as const) {
  test(`"${name}" fades in without moving`, async ({ page }) => {
    test.setTimeout(90000)
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const control = page.locator(section).getByRole(role, { name })
    await control.waitFor({ state: 'attached' })
    // Sample every frame from here, while the control is still hidden below the fold.
    await control.evaluate((el) => {
      const reveal = el.closest('[data-reveal]') as HTMLElement
      const row = reveal.parentElement as HTMLElement
      const log: FadeLog = { samples: [], done: false }
      ;(window as unknown as { __fade: FadeLog }).__fade = log
      const frame = () => {
        const opacity = Number(getComputedStyle(reveal).opacity)
        log.samples.push({
          opacity,
          transforms: [getComputedStyle(reveal).transform, getComputedStyle(el).transform],
          inRow: el.getBoundingClientRect().top - row.getBoundingClientRect().top,
        })
        if (opacity === 1 && log.samples.some((s) => s.opacity < 1)) log.done = true
        else requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    })
    await control.scrollIntoViewIfNeeded()
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __fade: FadeLog }).__fade.done), {
        timeout: 30000,
      })
      .toBe(true)
    const { samples } = await page.evaluate(() => (window as unknown as { __fade: FadeLog }).__fade)
    // The fade was seen from its start: hidden first, then fully shown.
    expect(samples[0].opacity, 'hidden before the reveal').toBeLessThan(1)
    // Never lifted, scaled or shifted by a transform.
    expect(samples.flatMap((s) => s.transforms).filter((t) => t !== 'none')).toEqual([])
    // And it stays where it is in its own row.
    const offsets = samples.map((s) => s.inRow)
    expect(
      Math.max(...offsets) - Math.min(...offsets),
      `offsets in its row: ${offsets.join(', ')}`
    ).toBeLessThan(0.5)
  })
}

test('"Detailed view" opens /projects, with every project at full size', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.locator('#projects').getByRole('link', { name: 'Detailed view' }).click()
  // A client-side navigation, as in the card test above: under a full parallel run
  // Firefox took over 5 s to get there (1 of 99, 2026-11-29; 8 of 8 alone passed).
  await expect(page).toHaveURL(/\/projects$/, { timeout: 30000 })
  await expect(page.getByRole('heading', { level: 1, name: 'Projects, in detail' })).toBeVisible()
  for (const title of ['Portfolio Rank', 'NetTrailers', 'Wren']) {
    const full = card(page, title)
    await expect(full.getByRole('link', { name: `View ${title} source on GitHub (new tab)` })).toHaveAttribute(
      'href',
      /github\.com\/n8watkins\//
    )
    await expect(full.getByRole('list', { name: `What ${title} does` }).getByRole('listitem')).not.toHaveCount(0)
    await expect(full.getByRole('link', { name: `Read the full story of ${title}` })).toHaveAttribute(
      'href',
      new RegExp(`/projects/`)
    )
  }
})

/**
 * Portfolio Rank moved here from n8builds.dev's featured rows (owner,
 * 2026-11-08): last of the projects, crediting Emma Bostian's list and
 * inviting visitors to vote and add their own portfolio.
 */
test('Portfolio Rank credits its list and invites you to add your portfolio', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const rank = card(page, 'Portfolio Rank')
  await expect(
    rank.getByRole('link', { name: /Emma Bostian's developer-portfolios/ })
  ).toHaveAttribute('href', 'https://github.com/emmabostian/developer-portfolios')
  await expect(
    rank.getByRole('link', { name: 'Try the Portfolio Rank live demo (new tab)' })
  ).toHaveAttribute('href', 'https://portfoliorank.dev')

  await page.goto('/projects/portfolio-rank')
  await expect(page.getByRole('heading', { name: 'Credits' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Add yours on Portfolio Rank/ })).toHaveAttribute(
    'href',
    'https://portfoliorank.dev/'
  )
})

/**
 * A project page's footer: my two sites with their marks under "My sites",
 * then "Built in public at n8builds.dev" (owner, 2026-11-01).
 */
test("a project page's footer links my sites with their marks", async ({ page }) => {
  await page.goto('/projects/net-trailers')
  const sites = page.getByRole('navigation', { name: 'Site map' })
  await sites.scrollIntoViewIfNeeded()
  await expect(sites.getByRole('link', { name: 'n8builds.dev' })).toHaveAttribute(
    'href',
    'https://n8builds.dev'
  )
  await expect(sites.getByRole('link', { name: 'techforpros.com' })).toHaveAttribute(
    'href',
    'https://techforpros.com'
  )
  await expect(sites.locator('img[src*="n8-icon"]')).toHaveCount(1)
  await expect(sites.locator('img[src*="techforpros-icon"]')).toHaveCount(1)
  await expect(
    page.locator('footer').getByRole('link', { name: /Built in public at n8builds\.dev/ })
  ).toBeVisible()
})

/**
 * The pixel marks (owner, 2026-11-24 and 25): on wide screens (Tailwind's xl,
 * 80rem) each card takes 60% of the row, on alternating sides, and its
 * project's mark (Portfolio Rank's podium, NetTrailers' play button, Wren's
 * bird) is drawn from the section's grid squares beside it. Hovering a mark
 * plays its easter egg; clicking the open grid around the bird drops a seed it
 * eats. The marks are decorative, never cover a card, keep still under
 * reduced motion and do nothing while off screen.
 *
 * Every check waits for a settled state (a mark's `data-in`, a card that has
 * stopped moving) before it measures or clicks: the reveal animations move
 * their targets, and clicking a moving target is what made two tests flaky.
 */
const WIDE = { width: 1440, height: 900 }
const KINDS = ['rank', 'play', 'wren'] as const
type Kind = (typeof KINDS)[number]
const markOf = (page: Page, kind: Kind) => page.locator(`[data-mark="${kind}"]`)
/** Lit squares in a mark, its seeds, notes and crown included. */
const litIn = (page: Page, kind: Kind) => markOf(page, kind).locator('i[data-lit]').count()
const seedsIn = (page: Page) => markOf(page, 'wren').locator('[data-k="S"]').count()

/** Opens the home page wide, centres a mark on screen and waits until it has flipped in. */
async function showMark(page: Page, kind: Kind) {
  await page.setViewportSize(WIDE)
  await page.goto('/')
  const mark = markOf(page, kind)
  await mark.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(mark).toHaveAttribute('data-in', '', { timeout: 15000 })
  return mark
}

/**
 * Waits until every mark has been snapped onto the grid beside its card
 * (`data-ready`; until then it is hidden at the row's corner), when the
 * window is wide enough for marks at all.
 */
async function placed(page: Page) {
  if (await page.evaluate(() => matchMedia('(min-width: 80rem)').matches))
    await expect(page.locator('[data-mark][data-ready]')).toHaveCount(KINDS.length)
}

/** Waits until an element's box has stopped moving (its reveal is over). */
async function settled(page: Page, selector: string) {
  let last = ''
  await expect
    .poll(async () => {
      const box = JSON.stringify(await page.locator(selector).first().boundingBox())
      const same = box === last
      last = box
      return same
    }, { intervals: [250], timeout: 15000 })
    .toBe(true)
}

/**
 * How many changes the marks and the grid's lit cells make over `ms` (the rest
 * of the section, the build teaser's carousel and the clips, has its own life).
 */
function changesIn(page: Page, ms: number) {
  return page.evaluate(
    (ms) =>
      new Promise<number>((done) => {
        let n = 0
        const watch = new MutationObserver((records) => (n += records.length))
        for (const el of document.querySelectorAll('[data-mark], [data-marks-grid]'))
          watch.observe(el, { subtree: true, childList: true, attributes: true })
        setTimeout(() => (watch.disconnect(), done(n)), ms)
      }),
    ms
  )
}

/** A point in the bird's yard, outside the bird's own box, `row` cells below the yard's top. */
async function yardPoint(page: Page, row = 0) {
  return markOf(page, 'wren').evaluate((el, row) => {
    const yard = el.querySelector('[data-yard]')!.getBoundingClientRect()
    const bird = el.getBoundingClientRect()
    const x = yard.right - 26 > bird.right ? yard.right - 26 : yard.left + 26
    return { x, y: yard.top + 26 + row * 52, step: x > bird.right ? -52 : 52 }
  }, row)
}

test('below the wide layout the cards are full width and no mark is drawn', async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 1279, height: 900 })
  await page.goto('/')
  for (const kind of KINDS) {
    await expect(markOf(page, kind)).toBeAttached()
    expect(await markOf(page, kind).evaluate((el) => getComputedStyle(el).display), kind).toBe('none')
  }
  const shares = await page.locator('[data-mark]').evaluateAll((marks) =>
    marks.map((m) => {
      const row = m.parentElement!.getBoundingClientRect()
      return m.parentElement!.firstElementChild!.getBoundingClientRect().width / row.width
    })
  )
  for (const share of shares) expect(share).toBeCloseTo(1, 2)
})

test.describe('pixel marks', () => {
  test.skip(({ isMobile }) => isMobile, 'The marks are drawn on wide screens only.')
  test.describe.configure({ timeout: 60000 })

  test('the cards alternate sides beside their marks, Portfolio Rank, NetTrailers, Wren', async ({
    page,
  }) => {
    await page.setViewportSize(WIDE)
    await page.goto('/')
    await placed(page)
    await expect(page.locator('#projects article h3')).toHaveText(['Portfolio Rank', 'NetTrailers', 'Wren'])
    const rows = await page.locator('[data-mark]').evaluateAll((marks) =>
      marks.map((m) => {
        const row = m.parentElement!.getBoundingClientRect()
        const card = m.parentElement!.firstElementChild!.getBoundingClientRect()
        return {
          kind: (m as HTMLElement).dataset.mark,
          share: card.width / row.width,
          cardLeft: Math.round(card.left - row.left),
          cardRight: Math.round(row.right - card.right),
          markRightOfCard: m.getBoundingClientRect().left >= card.right,
        }
      })
    )
    expect(rows.map((r) => r.kind)).toEqual(['rank', 'play', 'wren'])
    rows.forEach((row, i) => {
      expect(row.share, row.kind).toBeCloseTo(0.6, 2)
      // Left, right, left; the mark always on the open side.
      expect(i % 2 === 0 ? row.cardLeft : row.cardRight, row.kind).toBe(0)
      expect(row.markRightOfCard, row.kind).toBe(i % 2 === 0)
    })
  })

  test('each mark is drawn at the wide layout, hidden from screen readers, with nothing focusable', async ({
    page,
  }) => {
    for (const width of [1280, 1920]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      // At 1280 exactly a browser with a classic scrollbar (WebKit on Linux)
      // is just under 80rem: there, like the cards, the marks follow the
      // breakpoint, not the window.
      const wide = await page.evaluate(() => matchMedia('(min-width: 80rem)').matches)
      if (width === 1920) expect(wide).toBe(true)
      for (const kind of KINDS) {
        const mark = markOf(page, kind)
        expect(await mark.evaluate((el) => getComputedStyle(el).display), `${kind} at ${width}`).toBe(
          wide ? 'block' : 'none'
        )
        await expect(mark).toHaveAttribute('aria-hidden', 'true')
        await expect(mark.locator('a, button, input, select, textarea, [tabindex]')).toHaveCount(0)
      }
    }
  })

  test('a mark flips in when its card comes into view and out when it leaves', async ({ page }) => {
    const mark = await showMark(page, 'play')
    expect(await litIn(page, 'play')).toBeGreaterThan(0)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    // The flip out waits for the browser's intersection callback, which a
    // busy machine can hold back for a few seconds.
    await expect.poll(() => litIn(page, 'play'), { timeout: 15000 }).toBe(0)
    await expect(mark).not.toHaveAttribute('data-in')
    await mark.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await expect(mark).toHaveAttribute('data-in', '', { timeout: 15000 })
    expect(await litIn(page, 'play')).toBeGreaterThan(0)
  })

  const EGGS: [Kind, string, string][] = [
    ['rank', 'the podium races and the winner is crowned', '[data-k="K"]'],
    ['play', 'the play button plays an equaliser', '[data-k="P"][data-lit]'],
    ['wren', 'the bird sings', '[data-k="N"]'],
  ]
  for (const [kind, what, sign] of EGGS) {
    test(`hovering the ${kind} mark plays its easter egg: ${what}`, async ({ page }) => {
      const mark = await showMark(page, kind)
      await expect(mark.locator(sign)).toHaveCount(0)
      await mark.locator('[data-core]').hover()
      // An idle action may be playing; the egg follows it.
      await expect(mark.locator(sign).first()).toBeAttached({ timeout: 15000 })
    })
  }

  test('clicking beside the bird drops a seed, and the bird eats it', async ({ page }) => {
    await showMark(page, 'wren')
    // Start from an empty yard (the bird finds a seed by itself now and then).
    await expect.poll(() => seedsIn(page), { timeout: 20000 }).toBe(0)
    const { x, y } = await yardPoint(page)
    await page.mouse.click(x, y)
    expect(await seedsIn(page)).toBeGreaterThanOrEqual(1)
    await expect.poll(() => seedsIn(page), { timeout: 20000 }).toBe(0)
  })

  test('at most four seeds wait for the bird at once', async ({ page }) => {
    await showMark(page, 'wren')
    await expect.poll(() => seedsIn(page), { timeout: 20000 }).toBe(0)
    const { x, y, step } = await yardPoint(page)
    // The bird eats a landed seed on its own clock (a busy machine stretches
    // that clock, and the bird also finds seeds by itself), so clicking one
    // seed at a time can see fewer than four wait. All six clicks therefore
    // go in one task, before any seed has landed, and only when the yard is
    // empty at that moment.
    let after: number[] | null = null
    await expect
      .poll(
        async () => {
          after = await markOf(page, 'wren').evaluate(
            (el, { x, y, step }) => {
              const seeds = () => el.querySelectorAll('[data-k="S"]').length
              if (seeds() !== 0) return null
              const yard = el.querySelector('[data-yard]')!
              return Array.from({ length: 6 }, (_, n) => {
                yard.dispatchEvent(
                  new MouseEvent('click', { bubbles: true, clientX: x + n * step, clientY: y })
                )
                return seeds()
              })
            },
            { x, y, step }
          )
          return after !== null
        },
        { timeout: 20000 }
      )
      .toBe(true)
    // Each of the first four clicks adds a seed; the fifth and sixth are refused.
    expect(after).toEqual([1, 2, 3, 4, 4, 4])
    await expect.poll(() => seedsIn(page), { timeout: 30000 }).toBe(0)
  })

  test('the marks never cover a card, and the cards still open', async ({ page }) => {
    for (const width of [1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      await placed(page)
      const overlaps = await page.locator('[data-mark]').evaluateAll((marks) =>
        marks.flatMap((m) => {
          const card = m.parentElement!.firstElementChild!.getBoundingClientRect()
          return [...m.querySelectorAll('[data-core], [data-yard]')]
            .map((z) => z.getBoundingClientRect())
            .filter((z) => z.width > 0)
            .filter((z) => z.left < card.right && z.right > card.left && z.top < card.bottom && z.bottom > card.top)
            .map(() => (m as HTMLElement).dataset.mark)
        })
      )
      expect(overlaps, `at ${width}`).toEqual([])
    }
    await showMark(page, 'wren')
    const story = card(page, 'Wren').getByRole('link', { name: 'Read the full story of Wren' })
    await settled(page, 'article[aria-label="Wren"]')
    await story.click()
    await expect(page).toHaveURL(/\/projects\/wren$/, { timeout: 30000 })
  })

  test('under reduced motion the marks keep still and drop no seeds', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize(WIDE)
    await page.goto('/')
    const bird = markOf(page, 'wren')
    await bird.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await expect(bird).toHaveAttribute('data-still', '')
    await expect(bird.locator('[data-core]')).toBeHidden()
    await expect(bird.locator('[data-yard]')).toBeHidden()
    const before = await litIn(page, 'wren')
    expect(before).toBeGreaterThan(0)
    // Click where the yard would be, beside the bird.
    const box = (await bird.boundingBox())!
    await page.mouse.click(box.x + box.width + 26, box.y - 26)
    // Once the grid has placed its still set, nothing changes for a few seconds.
    await page.waitForTimeout(1000)
    expect(await changesIn(page, 3000)).toBe(0)
    expect(await seedsIn(page)).toBe(0)
    expect(await litIn(page, 'wren')).toBe(before)
  })

  test('nothing in the section runs while it is off screen', async ({ page }) => {
    await showMark(page, 'wren')
    await page.evaluate(() =>
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
    )
    for (const kind of KINDS) await expect.poll(() => litIn(page, kind), { timeout: 15000 }).toBe(0)
    // Let the last flips and the grid's fades finish, then watch.
    await page.waitForTimeout(2500)
    expect(await changesIn(page, 4000)).toBe(0)
  })

  test.describe('on a touch screen', () => {
    test.use({ hasTouch: true })

    test('a tap on a mark plays it once, and a tap beside the bird drops a seed', async ({ page }) => {
      const podium = await showMark(page, 'rank')
      const box = (await podium.boundingBox())!
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
      const crown = podium.locator('[data-k="K"]')
      await expect(crown).toBeAttached({ timeout: 15000 })
      await expect(crown).toHaveCount(0, { timeout: 15000 })
      // Nothing is left hovered: no second race starts by itself.
      await page.waitForTimeout(4500)
      await expect(crown).toHaveCount(0)

      await markOf(page, 'wren').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await expect(markOf(page, 'wren')).toHaveAttribute('data-in', '', { timeout: 15000 })
      await expect.poll(() => seedsIn(page), { timeout: 20000 }).toBe(0)
      const { x, y } = await yardPoint(page)
      await page.touchscreen.tap(x, y)
      expect(await seedsIn(page)).toBeGreaterThanOrEqual(1)
      await expect.poll(() => seedsIn(page), { timeout: 20000 }).toBe(0)
    })
  })
})

/**
 * The project pages' second round (owner, 2026-11-29): screenshots beside the
 * words on desktop, a moving grid behind the page, and an entrance.
 */
test.describe('a project page in motion', () => {
  const SLUGS = ['portfolio-rank', 'net-trailers', 'wren'] as const

  /** Settled: opacity 1 and no transform, on the node and every ancestor up to main. */
  const settled = (el: Element) => {
    for (let at: Element | null = el; at && at.tagName !== 'MAIN'; at = at.parentElement) {
      const s = getComputedStyle(at)
      const still = s.transform === 'none' || s.transform === 'matrix(1, 0, 0, 1, 0, 0)'
      if (!still || s.opacity !== '1') return false
    }
    return true
  }

  test('screenshots sit beside the words on desktop, on alternate sides, and under them on a phone', async ({
    page,
    isMobile,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const widths = isMobile ? [page.viewportSize()!.width] : [1440, 1024]
    for (const width of widths) {
      if (!isMobile) await page.setViewportSize({ width, height: 900 })
      for (const slug of SLUGS) {
        await page.goto(`/projects/${slug}`)
        const pairs = await page.locator('main article section:has(> figure)').evaluateAll((sections) =>
          sections.map((s) => {
            const words = s.querySelector(':scope > [data-words]')!.getBoundingClientRect()
            const shot = s.querySelector(':scope > figure')!.getBoundingClientRect()
            return { words: { l: words.left, t: words.top, b: words.bottom }, shot: { l: shot.left, t: shot.top, b: shot.bottom } }
          })
        )
        expect(pairs.length, slug).toBeGreaterThan(0)
        pairs.forEach(({ words, shot }, i) => {
          const where = `${slug} at ${width}, screenshot ${i + 1}`
          if (width >= 1280) {
            // Side by side: they share a row, the first screenshot on the right, then the left.
            expect(shot.t < words.b && shot.b > words.t, where).toBe(true)
            expect(shot.l > words.l, where).toBe(i % 2 === 0)
          } else {
            // Stacked: the screenshot follows its words.
            expect(shot.t, where).toBeGreaterThanOrEqual(words.b)
          }
        })
      }
    }
  })

  test('the story rises in as it scrolls into view', async ({ page }) => {
    await page.goto('/projects/net-trailers')
    const last = page.locator('main [data-rise]').last()
    // Below the fold it waits hidden and lowered, once the page runs.
    await expect.poll(() => last.evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
    await last.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await expect.poll(() => last.evaluate(settled)).toBe(true)
    // Whatever was on screen when the page opened never hid: the header and the stack settle by themselves.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    for (const node of [page.locator('main header > div').first(), page.locator('section[aria-labelledby="stack"]')])
      await expect.poll(() => node.evaluate(settled)).toBe(true)
  })

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false })

    test('the whole story is there, nothing waiting hidden', async ({ page }) => {
      await page.goto('/projects/net-trailers')
      // The header's CSS entrance plays without JavaScript and ends fully shown;
      // the story's rise needs JavaScript to hide anything, so it never does.
      const notShown = () =>
        page
          .locator('main [data-rise], main header > div, section[aria-labelledby="stack"]')
          .evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== '1').length)
      await expect.poll(notShown).toBe(0)
      expect(await page.locator('main [data-rise]').count()).toBeGreaterThan(4)
    })
  })

  /** Every line box of text in main's content, as plain rects. */
  const textRects = () => {
    const main = document.querySelector('main')!
    const rects: { what: string; l: number; t: number; r: number; b: number }[] = []
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent?.trim() || n.parentElement?.closest('[aria-hidden="true"]')) continue
      const range = document.createRange()
      range.selectNodeContents(n)
      for (const r of range.getClientRects())
        if (r.width && r.height) rects.push({ what: n.textContent.trim().slice(0, 30), l: r.left, t: r.top, r: r.right, b: r.bottom })
    }
    return rects
  }
  const litCells = () =>
    [...document.querySelectorAll<HTMLElement>('main [data-wander], main [data-rest]')]
      .filter((c) => Number(getComputedStyle(c).opacity) > 0.01)
      .map((c) => {
        const r = c.getBoundingClientRect()
        return { l: r.left, t: r.top, r: r.right, b: r.bottom, color: getComputedStyle(c).backgroundColor }
      })

  test("the grid's squares move in the project's colour and never light behind text", async ({ page }) => {
    test.setTimeout(90_000)
    await page.goto('/projects/net-trailers')
    const grid = page.locator('main > [aria-hidden="true"]:has([data-wander])')
    await expect(grid).toHaveCount(1)
    expect(await grid.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none')
    // Squares light up around the header (on a phone the story's columns leave
    // the grid only a sliver of margin, so the header is where they show).
    await expect.poll(async () => (await page.evaluate(litCells)).length).toBeGreaterThan(0)
    let seen = 0
    for (const id of ['clone', 'mood', 'taste', 'try']) {
      const section = page.locator(`section[aria-labelledby="${id}"]`)
      await section.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await expect.poll(() => section.locator('[data-words]').evaluate(settled)).toBe(true)
      for (let n = 0; n < 3; n++) {
        const text = await page.evaluate(textRects)
        const cells = await page.evaluate(litCells)
        seen += cells.length
        // NetTrailers red (229 9 20), never the About page's sky.
        for (const c of cells) expect(c.color).toBe('rgb(229, 9, 20)')
        const behind = text
          .filter((b) => cells.some((c) => c.l < b.r && c.r > b.l && c.t < b.b && c.b > b.t))
          .map((b) => b.what)
        expect(behind, `${id}, look ${n + 1}`).toEqual([])
        await page.waitForTimeout(600)
      }
    }
    // Beside the story too, on desktop, where its margins are wide.
    if ((page.viewportSize()?.width ?? 0) >= 1024) expect(seen).toBeGreaterThan(0)
  })

  test('under reduced motion nothing moves and nothing waits to rise', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/projects/wren')
    await expect(page.locator('main [data-rest]').first()).toBeAttached()
    const resting = () =>
      page.locator('main [data-rest]').evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity).join())
    await expect.poll(async () => (await resting()).split(',').some((o) => Number(o) > 0)).toBe(true)
    const before = await resting()
    await page.evaluate(() => window.scrollBy({ top: 1200, behavior: 'instant' }))
    await page.waitForTimeout(1500)
    expect(await resting()).toBe(before)
    const wandering = await page
      .locator('main [data-wander]')
      .evaluateAll((els) => els.filter((el) => Number(getComputedStyle(el).opacity) > 0).length)
    expect(wandering).toBe(0)
    const waiting = await page
      .locator('main [data-rise], main header > div')
      .evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== '1').length)
    expect(waiting).toBe(0)
  })
})

test("the stack panel's icons for every tab are fetched once the page has loaded", async ({ page }) => {
  // Owner, 2026-11-29: a tab's icons "should already be immediately loaded"
  // when it is clicked, fetched after the page load rather than on the click.
  // Only the current tab's dock is mounted, so the others are fetched in an
  // idle moment after load (TechStackCycle's useIdlePreload); on a phone the
  // panel waits behind "How it is built", which hid even the first tab's.
  const requested = new Set<string>()
  page.on('request', (request) => {
    if (request.url().includes('projectIcons')) requested.add(request.url())
  })
  await page.goto('/projects/net-trailers')
  const stack = page.locator('section[aria-labelledby="stack"]')
  // The panel says when, and how many, icons it has asked for, without a click;
  // then wait for the browser to have sent each of those requests.
  const fetched = stack.locator('[data-icons-fetched]')
  await expect(fetched).toBeAttached()
  const count = Number(await fetched.getAttribute('data-icons-fetched'))
  expect(count).toBeGreaterThan(4)
  const iconsAskedFor = () => new Set([...requested].map((url) => decodeURIComponent(url).split('projectIcons/')[1]?.split('&')[0])).size
  await expect.poll(iconsAskedFor).toBeGreaterThanOrEqual(count)
  const before = new Set(requested)
  const toggle = stack.getByRole('button', { name: 'How it is built' })
  if (await toggle.isVisible()) await toggle.click()
  const dock = stack.locator('[id^="stack-panel-"] ul').last()
  for (const tab of ['Frontend', 'Backend', 'Cloud']) {
    await stack.getByRole('button', { name: tab, exact: true }).click()
    const icons = dock.locator('img')
    await expect(icons.first()).toBeVisible()
    // Every icon the tab shows is a URL the browser already fetched before any click.
    const srcs = () => icons.evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).currentSrc))
    await expect.poll(async () => (await srcs()).every(Boolean), { message: `${tab} icons chosen` }).toBe(true)
    for (const src of await srcs()) expect([...before], `${tab}: ${src}`).toContain(src)
  }
})
