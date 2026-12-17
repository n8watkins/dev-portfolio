import type { CaseStudy } from './types'

/**
 * NetTrailers' case study, the first on the portfolio (owner, 2026-12-16: case
 * studies belong to the full-stack web projects; previewed, unlisted, at
 * /preview/case-study/net-trailers). Every fact is from NetTrailers' repository
 * (github.com/n8watkins/net_trailers) and true of its latest release, v2.0.0:
 * - The AI quota: lib/aiQuota.ts (10 per visitor and 300 site-wide a day, reset
 *   at 00:00 UTC, INSERT ... ON CONFLICT ... RETURNING, undone when over, given
 *   back on a provider failure), lib/aiVisitor.ts (user id, or a salted hash of
 *   CF-Connecting-IP), lib/geminiRouter.ts (3.5 Flash-Lite, then 3.1 when rate
 *   limited, 5xx or unreachable; never on a bad key or request; 7 s wait when
 *   both are rate limited), public/example-moods (five saved results) and
 *   docs/gemini-api-usage.md. What came before: lib/geminiRateLimiter.ts and
 *   lib/rateLimiter.ts (100 a day in a Map, keyed on X-Forwarded-For), removed
 *   in pull request #22; the parse failure that still spent a search, pull
 *   request #39. On Cloudflare Workers since pull request #11 (2026-11-03).
 * - Child Safety Mode: utils/childSafetyRule.ts (the rule), lib/childSafetyServer.ts
 *   (the server decides; ask for more, never less; filter when unreadable),
 *   utils/childSafetyFilter.ts (adult flag, then the same lookup for every
 *   route) and utils/movieCertifications.ts (release_dates, kept 6 hours and in
 *   memory, failures not cached). What came before: the `childSafetyMode=true`
 *   parameter (until pull request #85) and `certification.lte=PG-13` with
 *   `moviesRatedAtSource` (until pull request #86, whose description names the
 *   two rules). The Trending Actors fix is pull request #100.
 */
const REPO = 'https://github.com/n8watkins/net_trailers'
const AT = `${REPO}/blob/v2.0.0`

export const netTrailers: CaseStudy = {
  slug: 'net-trailers',
  project: 'net-trailers',
  title: 'NetTrailers: an open AI search and a strict child filter',
  description:
    'How NetTrailers lets anyone use its AI search without anyone using it up, and keeps Child Safety Mode strict when the ratings data has gaps.',
  intro: [
    'NetTrailers is a Netflix-style app for finding something to watch. You browse films and shows from TMDB, watch trailers, and describe a mood in plain words for Google’s Gemini to turn into picks.',
    'It is open to anyone, guests included, and runs on Cloudflare Workers with a Turso database. Two of its harder problems come from that: an AI search anyone can use but no one can use up, and a Child Safety Mode that holds when the ratings it depends on have gaps.',
  ],
  problems: [
    {
      id: 'ai-quota',
      heading: 'An AI search anyone can use, and no one can use up',
      blocks: [
        {
          kind: 'text',
          heading: 'Why it’s hard',
          paragraphs: [
            'Every smart search sends your words to Gemini on the app’s own key, and anyone can run one, without an account. So the server has to limit each visitor, and the site as a whole, while knowing almost nothing about who is asking.',
            'It also runs on Cloudflare Workers. A request can land on any of many short-lived copies of the server, so a count kept in one copy’s memory doesn’t hold.',
          ],
        },
        {
          kind: 'text',
          heading: 'What I tried first',
          paragraphs: [
            'A limit in memory: 100 AI calls a day for each visitor, counted in a map inside the server. Each Worker copy kept its own map, and a new copy started at zero.',
            'Guests were told apart by the `X-Forwarded-For` header, which a client can set to anything, so a new value meant a fresh 100. And nothing capped the site as a whole.',
          ],
        },
        {
          kind: 'text',
          heading: 'What I built',
          paragraphs: [
            'Two daily counters in the database: one for the visitor and one for the whole site. A signed-in visitor is counted by account. A guest is counted by a salted hash of `CF-Connecting-IP`, the address Cloudflare sets at its edge and overwrites if a client sends one.',
            'A search spends one unit from both counters before Gemini is called. Each counter moves in a single SQL statement (`INSERT ... ON CONFLICT ... RETURNING`), so two searches at once can’t both take the last unit. If either counter goes over, both are put back and the search is refused.',
            'Behind that, a router asks Gemini 3.5 Flash-Lite first and falls back to 3.1 Flash-Lite when it is rate limited, overloaded or unreachable. If the call fails anyway, the unit is given back, so nobody pays for an empty answer. That refund came from a bug: some replies from Gemini failed to parse, the search answered with an error, and the visitor’s search was still spent. Gemini is now asked for JSON only.',
          ],
        },
        {
          kind: 'flow',
          intro: 'What happens to each live AI search:',
          flow: {
            id: 'ai-search',
            title: 'How NetTrailers spends and protects a live AI search',
            start: 'quota',
            nodes: [
              {
                id: 'quota',
                kind: 'decision',
                label: 'Searches left today, for you and the site?',
                yes: 'first',
                no: 'moods',
              },
              {
                id: 'first',
                kind: 'decision',
                label: 'Did Gemini 3.5 Flash-Lite answer?',
                yes: 'picks',
                no: 'busy',
              },
              {
                id: 'picks',
                kind: 'step',
                label: 'Show the picks',
                tone: 'good',
                outcome: 'One unit is spent from your count and one from the site’s.',
              },
              {
                id: 'busy',
                kind: 'decision',
                label: 'Was it busy or down?',
                yes: 'backup',
                no: 'refund',
              },
              {
                id: 'backup',
                kind: 'step',
                label: 'Ask 3.1 Flash-Lite instead',
                tone: 'good',
                outcome:
                  'The backup model gets the same request. If both are rate limited, the router waits 7 seconds and tries both once more. If nothing answers, the unit is given back.',
              },
              {
                id: 'refund',
                kind: 'step',
                label: 'Give the unit back',
                tone: 'fallback',
                outcome:
                  'A rejected key or a bad request would fail on any model, so it isn’t retried. You aren’t charged, and the page falls back to results without AI.',
              },
              {
                id: 'moods',
                kind: 'step',
                label: 'Point to the example moods',
                tone: 'fallback',
                outcome:
                  'Nothing is spent and Gemini isn’t called. The five example moods are saved results, so they still work, and the counts reset at midnight UTC.',
              },
            ],
            legend: { good: 'Picks from Gemini', fallback: 'A fallback, with a cost' },
          },
        },
        {
          kind: 'stats',
          items: [
            { value: '10', label: 'live AI searches per visitor per day' },
            { value: '300', label: 'live AI searches for the whole site per day' },
            { value: '5', label: 'example moods that never call Gemini' },
          ],
          note: 'These are the defaults in `lib/aiQuota.ts`, not measurements. Two settings change the limits without a code change.',
        },
        {
          kind: 'text',
          heading: 'What it costs',
          paragraphs: [
            'Every live search writes to the database twice before Gemini is called, and a refused one writes again to put the counts back.',
            'People who share an address, like a household or an office, share one guest allowance. Without Cloudflare’s header, as in local development, every guest shares one.',
            'The site-wide cap means a busy day can use up AI search for everyone, signed-in visitors too, until midnight UTC. And when both models are rate limited, you wait 7 seconds while the router tries again.',
          ],
        },
        {
          kind: 'links',
          heading: 'In the code',
          items: [
            { label: 'aiQuota.ts: the two daily counters', href: `${AT}/lib/aiQuota.ts` },
            { label: 'aiVisitor.ts: who a search is charged to', href: `${AT}/lib/aiVisitor.ts` },
            { label: 'geminiRouter.ts: the backup model', href: `${AT}/lib/geminiRouter.ts` },
            {
              label: 'Pull request #22: the in-memory limit replaced by daily counters',
              href: `${REPO}/pull/22`,
            },
            {
              label: 'Pull request #39: a failed search gives its unit back',
              href: `${REPO}/pull/39`,
            },
          ],
        },
      ],
    },
    {
      id: 'child-safety',
      heading: 'A child filter that holds when the ratings have gaps',
      blocks: [
        {
          kind: 'text',
          heading: 'Why it’s hard',
          paragraphs: [
            'Child Safety Mode hides anything not meant for children, on every row, list, search and title page. NetTrailers has no ratings of its own. It reads them from TMDB, a database anyone can edit.',
            'Plenty of films have no US rating there, and some have several: a PG-13 cinema release next to an unrated edition. TMDB’s `adult` flag misses things too: the home page’s Trending Actors row once showed adult-film performers TMDB doesn’t flag.',
          ],
        },
        {
          kind: 'text',
          heading: 'What I tried first',
          paragraphs: [
            'The page told the server. Content routes filtered only when the request carried `childSafetyMode=true`, so a request without it got everything.',
            'Lists asked TMDB for films rated up to PG-13 (`certification.lte=PG-13`) and trusted the answer. But TMDB sorts NR below G, so that query also returned unrated films. A title’s own page judged it by a different rule. So the two could disagree: an unrated explicit film could appear in a filtered list, and a rated family film could be blocked when you opened it.',
          ],
        },
        {
          kind: 'text',
          heading: 'What I built',
          paragraphs: [
            'Now the server decides. For a signed-in visitor, the mode comes from the account’s saved setting, which a PIN can lock on. For a guest, it comes from a cookie that only the server writes. A request can ask for more filtering, never less, and if the setting can’t be read, the answer is to filter.',
            'One rule, in one file, for every route. A film is shown only when TMDB lists at least one US rating for it and every one is G, PG or PG-13. Every route reads those ratings through the same lookup, so a list and the film’s own page always agree. Anything TMDB flags `adult` is out before the lookup, and shows have a rule of their own.',
          ],
        },
        {
          kind: 'flow',
          intro: 'What happens to each film on its way to a page while the mode is on:',
          flow: {
            id: 'child-safety',
            title: 'How NetTrailers decides whether a film is shown in Child Safety Mode',
            start: 'film',
            nodes: [
              { id: 'film', kind: 'step', label: 'A film is about to be listed', next: 'lookup' },
              {
                id: 'lookup',
                kind: 'decision',
                label: 'Could its US ratings be read?',
                yes: 'rated',
                no: 'failed',
              },
              {
                id: 'rated',
                kind: 'decision',
                label: 'Does it have a US rating?',
                yes: 'allowed',
                no: 'unrated',
              },
              {
                id: 'allowed',
                kind: 'decision',
                label: 'Every rating G, PG or PG-13?',
                yes: 'show',
                no: 'hide',
              },
              {
                id: 'show',
                kind: 'step',
                label: 'Show it',
                tone: 'good',
                outcome:
                  'Every US rating TMDB lists for it is G, PG or PG-13 (or a TV rating up to TV-14).',
              },
              {
                id: 'hide',
                kind: 'step',
                label: 'Hide it',
                tone: 'good',
                outcome:
                  'One R, NC-17, NR or Unrated release is enough, even next to a PG-13 one: there is no telling which cut a child would get.',
              },
              {
                id: 'unrated',
                kind: 'step',
                label: 'Hide it until TMDB lists one',
                tone: 'fallback',
                outcome:
                  'Often a festival, foreign or obscure film, and sometimes an explicit one. Nothing else, not a Family genre and not another country’s rating, is trusted to stand in.',
              },
              {
                id: 'failed',
                kind: 'step',
                label: 'Hide it for this request',
                tone: 'fallback',
                outcome:
                  'TMDB failed or limited the lookup, so the film is hidden. The failure isn’t kept, so the next request asks again.',
              },
            ],
            legend: { good: 'Decided by its ratings', fallback: 'Hidden when in doubt' },
          },
        },
        {
          kind: 'text',
          heading: 'What it costs',
          paragraphs: [
            'The first time a film is checked, it costs one more call to TMDB. The answer is kept for six hours, shared by every Worker copy, and in each copy’s memory.',
            'Films are dropped after a page of results arrives, so a filtered page can hold fewer titles than an unfiltered one. Harmless films with no US rating stay hidden, and while TMDB is down, filtered pages lose every film they couldn’t check.',
            'A guest’s setting is only as strong as the browser’s cookies: a private window starts without it.',
          ],
        },
        {
          kind: 'links',
          heading: 'In the code',
          items: [
            { label: 'childSafetyRule.ts: the one rule', href: `${AT}/utils/childSafetyRule.ts` },
            {
              label: 'childSafetyServer.ts: the server decides',
              href: `${AT}/lib/childSafetyServer.ts`,
            },
            {
              label: 'Pull request #85: Child Safety Mode enforced on every route',
              href: `${REPO}/pull/85`,
            },
            {
              label: 'Pull request #86: one rule for lists and title pages',
              href: `${REPO}/pull/86`,
            },
            {
              label: 'The end-to-end test, on a fixed catalogue',
              href: `${AT}/e2e/child-safety-enforced.spec.ts`,
            },
          ],
        },
      ],
    },
  ],
  closing:
    'NetTrailers is open source under the MIT license, and everything above is in its repository.',
  source: { label: 'NetTrailers on GitHub', href: REPO },
}
