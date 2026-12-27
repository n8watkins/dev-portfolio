import { test, expect, CONTACT_API_URL } from './fixtures/test'
import type { Locator, Page } from '@playwright/test'

/**
 * The contact panel (components/contact): the form opens over a dimmed page
 * from every link to #contact, on any page, as on n8builds.dev: in the middle
 * of it (owner, 2026-12-27), or on a phone as a sheet from the bottom. Nothing
 * is ever sent: tests/fixtures/test.ts stands in for Turnstile and refuses the
 * send unless a test here answers it.
 */

test.use({ contextOptions: { reducedMotion: 'reduce' } })

const panel = (page: Page) => page.getByRole('dialog', { name: /Let's build something/ })
const nameField = (page: Page) => panel(page).getByLabel('Name')
const navContact = (page: Page) =>
  page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Contact', exact: true })
const footerButton = (page: Page) => page.getByRole('link', { name: 'Send me a message' })

/** Opens a page and waits until the panel's loader listens, so a click opens it in place. */
async function visit(page: Page, url: string) {
  await page.goto(url)
  await expect(page.locator('html[data-contact-ready]')).toBeAttached({ timeout: 15_000 })
}

/**
 * Clicks a link until the panel is open: the footer's block fades in as it arrives, so a first
 * click can miss. Once the panel is up, however late, it is not clicked again: the page behind
 * is inert, and the click would wait for ever.
 */
async function openWith(page: Page, link: Locator) {
  await expect(async () => {
    if (!(await panel(page).isVisible())) await link.click({ timeout: 2000 })
    await expect(panel(page)).toBeVisible({ timeout: 2000 })
  }).toPass()
}

async function fill(page: Page) {
  await nameField(page).fill('Maya Lin')
  await panel(page).getByLabel('Email').fill('maya@example.com')
  await panel(page).getByLabel('Topic').fill('A full-stack role')
  await panel(page).getByLabel('Message').fill('We are hiring. Could we talk this week?')
}

const send = (page: Page) => panel(page).getByRole('button', { name: 'Send message' })

/** Answers the send as n8builds.dev would, keeping what was posted. */
async function answerSend(page: Page, status: number, json: object) {
  const posted: unknown[] = []
  await page.route(CONTACT_API_URL, async (route) => {
    posted.push(route.request().postDataJSON())
    await route.fulfill({ status, json, headers: { 'access-control-allow-origin': '*' } })
  })
  return posted
}

test('the navbar opens it, focus moves in, and closing returns to the link', async ({ page, isMobile }) => {
  await visit(page, '/')
  await navContact(page).click()
  await expect(panel(page)).toBeVisible()
  await expect(page).toHaveURL(/\/#contact$/)
  const heading = panel(page).getByRole('heading', { name: "Let's build something together" })
  await expect(isMobile ? heading : nameField(page)).toBeFocused()
  await expect(page.locator('html')).toHaveClass(/\bmodal-open\b/)

  await panel(page).getByRole('button', { name: 'Close' }).click()
  await expect(panel(page)).toBeHidden()
  await expect(page).toHaveURL(/\/$/)
  await expect(navContact(page)).toBeFocused()
  await expect(page.locator('html')).not.toHaveClass(/\bmodal-open\b/)
})

// One test a page: all five in one ran out of time on a loaded machine.
for (const path of ['/', '/projects', '/stack', '/about', '/projects/net-trailers']) {
  test(`the footer's button and site map open it on ${path}, and Back closes it`, async ({ page }) => {
    await visit(page, path)
    await openWith(page, footerButton(page))
    await expect(page).toHaveURL(new RegExp(`${path}#contact$`))
    await page.goBack()
    await expect(panel(page)).toBeHidden()

    await openWith(page, page.locator('footer').getByRole('navigation', { name: 'Site map' }).getByRole('link', { name: 'Contact' }))
    await page.keyboard.press('Escape')
    await expect(panel(page)).toBeHidden()
    await expect(page).toHaveURL(new RegExp(`${path}$`))
  })
}

test('the navbar opens it in place on another page', async ({ page }) => {
  await visit(page, '/projects')
  await navContact(page).click()
  await expect(panel(page)).toBeVisible()
  await expect(page).toHaveURL(/\/projects#contact$/)
})

test('focus stays inside, and a press on the dimmed page closes it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard Tab and room beside the panel are desktop')
  await page.setViewportSize({ width: 1280, height: 800 })
  await visit(page, '/')
  await navContact(page).click()
  await expect(nameField(page)).toBeFocused()
  const outside: string[] = []
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab')
    const where = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return ''
      return el.closest('#contact-panel') ? '' : el.outerHTML.slice(0, 80)
    })
    if (where) outside.push(where)
  }
  expect(outside).toEqual([])
  await page.mouse.click(200, 400)
  await expect(panel(page)).toBeHidden()
})

test('/#contact opens it on arrival; Back closes it and stays on the page', async ({ page }) => {
  await visit(page, '/stack')
  await visit(page, '/projects#contact')
  await expect(panel(page)).toBeVisible()
  // The arrival entry is split in two once the router has written its state: the page, then the panel.
  await page.waitForFunction(() => !!(window.history.state as { contactPanel?: boolean } | null)?.contactPanel)
  await page.goBack()
  await expect(panel(page)).toBeHidden()
  await expect(page).toHaveURL(/\/projects$/)
})

test('a sent message goes to n8builds.dev once, with a token and an empty honeypot', async ({ page }) => {
  const posted = await answerSend(page, 200, { message: 'Message sent successfully!' })
  await visit(page, '/#contact')
  await fill(page)
  await send(page).click()
  await expect(panel(page).getByRole('status')).toHaveText('Sent. I will reply by email.')
  await expect(panel(page).getByRole('button', { name: 'Send another message' })).toBeFocused()
  expect(posted).toEqual([
    {
      name: 'Maya Lin',
      email: 'maya@example.com',
      topic: 'A full-stack role',
      message: 'We are hiring. Could we talk this week?',
      turnstile: 'test-token-1',
      honeypot: '',
    },
  ])
  await panel(page).getByRole('button', { name: 'Send another message' }).click()
  await expect(nameField(page)).toHaveValue('')
})

test('a failed send says so, gives the address and keeps what was typed', async ({ page }) => {
  // The fixture refuses the call: the same as being offline or blocked.
  await visit(page, '/#contact')
  await fill(page)
  await send(page).click()
  const alert = panel(page).getByRole('alert')
  await expect(alert).toContainText('Your message was not sent.')
  await expect(alert.getByRole('link', { name: 'contact@n8builds.dev' })).toHaveAttribute('href', 'mailto:contact@n8builds.dev')
  await expect(nameField(page)).toHaveValue('Maya Lin')
  await expect(panel(page).getByLabel('Message')).toHaveValue('We are hiring. Could we talk this week?')

  // A retry gets a fresh token.
  const posted = await answerSend(page, 200, {})
  await panel(page).getByRole('button', { name: 'Try again' }).click()
  await expect(panel(page).getByRole('status')).toHaveText('Sent. I will reply by email.')
  expect(posted).toMatchObject([{ turnstile: 'test-token-2' }])
})

test("the server's refusal is shown in its own words", async ({ page }) => {
  await answerSend(page, 400, { error: 'Verification failed. Please refresh the page and try again.' })
  await visit(page, '/#contact')
  await fill(page)
  await send(page).click()
  await expect(panel(page).getByRole('alert')).toContainText('Verification failed.')
})

test('an empty form sends nothing and names what is missing', async ({ page }) => {
  const posted = await answerSend(page, 200, {})
  await visit(page, '/#contact')
  await send(page).click()
  await expect(nameField(page)).toBeFocused()
  await expect(nameField(page)).toHaveAccessibleDescription('Name must be at least 2 characters')
  await nameField(page).fill('Maya')
  await expect(nameField(page)).not.toHaveAttribute('aria-invalid')
  expect(posted).toEqual([])
})

test("what was typed survives closing, and the form's code and Turnstile wait until wanted", async ({ page }) => {
  const turnstile: string[] = []
  page.on('request', (r) => {
    if (r.url().includes('challenges.cloudflare.com')) turnstile.push(r.url())
  })
  await visit(page, '/')
  await expect(page.locator('#contact-panel')).toHaveCount(0)
  expect(turnstile).toEqual([])
  await navContact(page).click()
  await expect(panel(page)).toBeVisible()
  // Asked for by the first focus or input in a field, not before.
  await nameField(page).fill('Maya')
  await expect.poll(() => turnstile.length).toBe(1)
  await page.keyboard.press('Escape')
  await expect(panel(page)).toBeHidden()
  await navContact(page).click()
  await expect(nameField(page)).toHaveValue('Maya')
})

for (const [width, height] of [
  [320, 700],
  [390, 844],
  [375, 667],
  [640, 800],
  [768, 1024],
  [1440, 900],
  // A laptop's window with the browser's bars, and shorter still.
  [1366, 657],
  [1280, 600],
]) {
  const sheet = width < 640
  test(`at ${width}x${height} it is ${sheet ? 'a sheet from the bottom' : 'in the middle'}, its heading one line and nothing scrolling`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'sizes set here; phones have their own projects')
    await page.setViewportSize({ width, height })
    await visit(page, '/#contact')
    await expect(panel(page)).toBeVisible()
    const heading = panel(page).getByRole('heading')
    await expect
      .poll(() => heading.evaluate((el) => Math.round(el.clientHeight / parseFloat(getComputedStyle(el).lineHeight))))
      .toBe(1)
    // The 320px screen is shorter than the sheet's content, which then scrolls.
    if (width > 320) {
      await expect.poll(() => panel(page).evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(0)
    }
    expect(await panel(page).evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
    const box = (await panel(page).boundingBox())!
    if (sheet) {
      expect(box.x).toBe(0)
      expect(Math.round(box.width)).toBe(width)
      expect(Math.round(box.y + box.height)).toBe(height)
    } else {
      // The same room left and right, and above and below, and some of each.
      const room = await page.evaluate(() => document.documentElement.clientWidth)
      expect(Math.abs(box.x - (room - box.x - box.width))).toBeLessThanOrEqual(2)
      expect(Math.abs(box.y - (height - box.y - box.height))).toBeLessThanOrEqual(2)
      expect(box.x).toBeGreaterThanOrEqual(16)
      expect(box.y).toBeGreaterThanOrEqual(16)
    }
    await expect(send(page)).toBeInViewport({ ratio: 1 })
    // A phone, or a very short window, leaves the intro out.
    await expect(panel(page).getByText('This goes straight to my inbox.')).toBeVisible({ visible: !sheet && height >= 656 })
  })
}

test.describe('before the scripts have run', () => {
  test.use({ javaScriptEnabled: false })

  test('a contact link leads to the email address', async ({ page }) => {
    await page.goto('/#contact')
    await expect(page.locator('#contact')).toBeAttached()
    // The form can't open without scripts, so the card shows the address then.
    await expect(page.locator('#contact a[href="mailto:contact@n8builds.dev"]')).toBeVisible()
    await expect(page.locator('footer a[href="#contact"]').first()).toBeAttached()
  })
})
