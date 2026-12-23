import { test as base } from '@playwright/test'

export * from '@playwright/test'

/**
 * The dino game reports its rounds to https://n8builds.dev/api/game (counts
 * only, see components/features/TechStack.tsx). A test run must never reach
 * production, so every browser context answers that call itself, the way the
 * real endpoint does: a round id and the record for a start, "counted" for a
 * score. A spec that checks what is sent registers its own page.route, which
 * takes precedence over this one.
 */
export const GAME_STATS_URL = 'https://n8builds.dev/api/game'

/**
 * The contact form sends to n8builds.dev too (lib/contactForm.ts). No test may
 * send a real message: every context refuses that call unless a spec answers it
 * itself, and gets a stand-in for Cloudflare's Turnstile script that issues a
 * made-up token when the form asks for one.
 */
export const CONTACT_API_URL = 'https://n8builds.dev/api/contact'
const TURNSTILE_STUB = `(() => {
  let options
  let tokens = 0
  window.turnstile = {
    render: (_el, o) => ((options = o), 'stub'),
    execute: () => setTimeout(() => options.callback('test-token-' + ++tokens), 20),
    reset: () => {},
    remove: () => {},
    getResponse: () => 'test-token-' + tokens,
  }
  window.onloadTurnstileCallback?.()
})()`

export const test = base.extend({
  context: async ({ context }, provide) => {
    await context.route(GAME_STATS_URL, async (route) => {
      const body = JSON.parse(route.request().postData() ?? 'null')
      await route.fulfill({
        json: body?.type === 'start' ? { round: 'a'.repeat(24), record: 0 } : { result: 'counted' },
        headers: { 'access-control-allow-origin': '*' },
      })
    })
    await context.route(CONTACT_API_URL, (route) => route.abort())
    await context.route('https://challenges.cloudflare.com/turnstile/**', (route) =>
      route.fulfill({ contentType: 'text/javascript', body: TURNSTILE_STUB })
    )
    await provide(context)
  },
})
