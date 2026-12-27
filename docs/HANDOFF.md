# HANDOFF - dev-portfolio

Last updated: 2026-12-25.

## Current state and open work (2026-10-27): start here

### State

- `main` matches n8builds.dev's copy (audit fixes #12) and its dino game files are byte-identical (`npm run check:sync`); dino stats post to `https://n8builds.dev/api/game` (#14).
- **Production is behind `main`.** It's stuck at #10: #11 to #14 merged while Vercel's 100-deployments-per-24-hours limit was hit, so no production deploy was made for them.
- Vercel builds on Node 24.x; `nathansportfolio.vercel.app` and `n8sportfolio.vercel.app` redirect here (#9).
- Echo, Scout and GeminiGPT were retired on 2026-11-08 (owner): their repos went private and archived, and their Render demos came down.
  Wren (https://wren.n8builds.dev, n8watkins/wren) replaced them for a while; the owner removed it from the portfolio on 2026-11-30 ("remove wren for now, its a good reference project for us potentially in the future"), so the projects are Portfolio Rank and NetTrailers (`data/projects.tsx`), and the old `/projects/<slug>` pages redirect (308) to `/projects`. Wren's card, mark, clip and screenshots are in git history (the commit before this removal).
- OpenPing has a bug: during scheduled off-hours its public feed reports monitors as "operational" (fix tracked in open-ping, `docs/BUG-public-scheduled-off.md`). This site already works around it: a feed older than 30 minutes reads as Asleep (see "Live-demo status" below). Once OpenPing reports `scheduled_off`, check `lib/status.ts` maps it to Asleep.

### Next

1. Keep the shared files in sync with n8builds-web after any change there (`npm run check:sync`): the dino, the marquee and its tiles, the tile list `data/stack.tsx` (edit it in n8builds-web, then copy it here), and the build log card (see "The build log card").
   The check fetches the sibling checkout and compares against its `origin/main` (never its local `main`); it prints the commit, exits 2 if the checkout is missing, and takes a path for a worktree: `npm run check:sync -- ~/n8builds/n8builds-web`.
   It is not in CI (it would need a second checkout, and a merge in n8builds-web would turn this repo's CI red); `components/Projects/TechStackCycle.tsx` is portfolio-only (n8builds-web removed it in #167), so it is not on the list.

### Blocked on the owner

The owner's open steps (the rank and trailers subdomains, the resume, the Sentry button) are in [../OWNER-TODO.md](../OWNER-TODO.md); keep that file current instead of listing them here.

## What this is

Nathan Watkins' developer portfolio: the hire-me page, live at https://portfolio.n8builds.dev.
It funnels visitors to the two other sites:

| Site | Job | Repo |
|---|---|---|
| portfolio.n8builds.dev | Developer portfolio (this repo) | `n8watkins/dev-portfolio`, `~/n8builds/dev-portfolio` |
| n8builds.dev | Build-in-public workshop: every build, the build log, notes, streams | `n8watkins/n8builds-web`, `~/n8builds/n8builds-web` |
| techforpros.com | Tech for Pros, my SaaS for service businesses | separate |

- The repo was renamed from `Portfolio2.0` to `dev-portfolio` on 2026-10-25 (GitHub redirects the old URL), and the folder moved from `~/n8builds/portfolio/portfolio2.0` to `~/n8builds/dev-portfolio`.
- Stack: Next.js 16 (App Router, Turbopack for dev, tests and the production build), React 19, TypeScript, Tailwind 4, Motion 14, Sentry, GA4, Cloudflare Web Analytics.
  Dark only (`forcedTheme="dark"`), slate + sky-blue.
- Runs on Cloudflare Workers (the `dev-portfolio` Worker, built by OpenNext; `DEPLOY.md`), deploying from `main`, at https://portfolio.n8builds.dev (owner, 2026-11-03: Vercel is dropped entirely).
  The Vercel project `portfolio` no longer deploys (`vercel.json`) and stays a week as a rollback.

## Running and testing

- `npm run dev` serves http://localhost:4829.
- `npm test` runs Playwright against a production build on port 4829 (it builds first, or reuses a server already running there locally).
  `E2E_PORT=4839 npm test` uses another port, so a running `npm run dev` on 4829 is not mistaken for the test build.
  No retries: a flaky test gets fixed.
- Specs: `tests/consent.spec.ts` (the analytics consent banner), `tests/dino.spec.ts` (the dino game on /stack: n8builds.dev's dino tests, kept in step with its `tests/e2e/ai-kit.spec.ts`), `tests/dino-music.spec.ts` (the dino game's music toggle and its sound checked offline, never out loud: n8builds.dev's `tests/e2e/dino-music.spec.ts`), `tests/home.spec.ts` (the footer cards, the n8builds.dev card's links, the build log card, the bold map and `/api/where`, Experience), `tests/about.spec.ts` (the About page and its breadcrumb, the home About teaser's facts, the nav from subpages, the sitemap), `tests/stack.spec.ts` (the stack card's link, /stack and its play area), `tests/projects.spec.ts` (the project cards, /projects and the project pages, the in-progress card, the retired apps' redirects, the status API), `tests/seo.spec.ts` (titles, share cards, no em dashes, no Sentry example routes), `tests/web-vitals.spec.ts` (Web Vitals budgets and axe accessibility), `tests/lab.spec.ts` (the bold map's `/lab/map` test bed).
- The site scrolls smoothly (`scroll-smooth` on every element), so a test that scrolls must wait for the scroll to stop before hovering or clicking.
- GitHub Actions (`.github/workflows/ci.yml`): lint, types and build, then the Playwright suite on the same five browsers as n8builds.dev (chromium, firefox, webkit, mobile-chrome, mobile-safari) inside Playwright's Docker image (its version read from `package-lock.json`).
  WebKit and mobile Safari each run as two shards with one worker: they have no GPU in CI, so their frames come slowly (about 10 fps on this page), and competing workers make that worse.
  Docs-only changes skip both.
  A push to `main` skips the Playwright suite, which the pull request already ran; "Run workflow" runs it there by hand.
  "CI result" is the single summary check for branch protection.
- To kill a local test server, find it by port (`ss -ltnp | grep :4829`) and kill that PID: `lsof` can miss it, and `pkill -f` matches its own shell.

## Decisions (do not re-ask)

- **Turbopack everywhere** (owner, 2026-11-01): `next dev`, the Playwright build and the production build all run on Turbopack; see AGENTS.md for the rules and why nothing here needs webpack.

- **Separate from n8builds.dev, on purpose** (confirmed 2026-10-25): different readers (people hiring vs. people following the work), and a repo people can be sent to on its own.
  It is not a page of n8builds.dev.
- **Featured projects** (owner, round 5 of 2026-11-09; Wren removed 2026-11-30): Net-Trailer and Portfolio Rank as the same big cards, then the n8builds.dev teaser.
  Echo, Scout and GeminiGPT were retired that day: their pages, screenshots and status wiring are gone, and `/projects/echo|scout|geminigpt` redirect (308) to `/#projects` (`next.config.mjs`), since n8builds.dev and old shares link them.
  Portfolio Rank moved here from n8builds.dev's featured rows: its card credits Emma Bostian's developer-portfolios list, and its page credits her and Ali Spittel and invites visitors to vote and add their portfolio.
  On the home page each is one big, full-width card (see "The layout" below); `/projects` shows every project at full size; `/projects/<slug>` tells its full story. Colours per app in `lib/accents.ts`.
- **No "Message me" in the top bar** (owner, 2026-11-08, after trying it): contact is in the nav and the footer; the top right is the resume only.
- **Titles and share cards** live in `lib/seo.ts`: "Nathan Watkins | Full-Stack Developer" for the home page (the headline dropped "AI" on 2026-10-26), "<project> - <subtitle> | Nathan Watkins" for project pages, share descriptions of at most 120 characters.
  The share image is generated from `app/opengraph-image.tsx`; there is no saved screenshot to go stale.
- **The site's address is fixed** in `lib/seo.ts` (`https://portfolio.n8builds.dev`), not read from `NEXT_PUBLIC_SITE_URL`: a stale local value once pointed the share cards at an old vercel.app address.
- **No em dashes** in visible copy (`tests/seo.spec.ts` checks), as on n8builds.dev.
- **Inter is bundled** (`app/fonts/`); the share card uses `public/og/*.ttf`, read through `lib/publicFile.ts`.
- **One GA4 property** (`G-JZQGKY9Q37`) covers this site and n8builds.dev; segment by hostname.
  Production only.
- **Analytics consent, the same as n8builds.dev** (2026-10-26): `lib/consent.ts` is a copy of n8builds-web's (keep the two in sync) and `components/consent/` holds the banner.
  Visitors in a European or Quebec time zone are asked first (GA doesn't load until they accept); everyone else gets analytics by default; Global Privacy Control counts as a decline; Consent Mode v2 region defaults (EEA, UK, CH, CA-QC denied) are the backstop.
  The bar's look matches n8builds.dev (owner's call, 2026-10-26): up to 62rem wide, a cookie icon inline with the "Cookies" title, a larger brand-gradient Accept with a check icon on the right, and a smaller but solid, readable Decline (at least 40px tall) on its left; choosing plays a short fade-and-slide exit (instant under reduced motion) and moves focus to the main content or back to "Cookie settings".
  The choice is the `n8-consent` cookie on `.n8builds.dev`, shared with n8builds.dev both ways. "Cookie settings" in the footer reopens the banner; its Privacy link goes to https://n8builds.dev/privacy#cookies (this site has no privacy page).
  Tests use a made-up GA ID (`G-E2ETEST000`) and the America/Los_Angeles time zone (`playwright.config.ts`); `tests/consent.spec.ts` and `tests/unit/consent.test.mts` cover it.
- **The n8builds.dev card sells how the work is built** (2026-10-25): every pull request tested on five browsers, an hourly build log, weekly releases, both sites open source; it links to the case study at n8builds.dev/builds/n8builds.
- **MIT for the code, not the personal content** (2026-10-25): see `LICENSE`; photos, screenshots, the resume and the copy about Nathan stay his.
- **No reCAPTCHA and no contact form backend**: reCAPTCHA was purged in 2026-06; the contact section links out and shows an email address.
- **Tailwind 4, as n8builds.dev** (2026-10-28): the theme lives in `app/globals.css` (`@theme`; there is no `tailwind.config.ts`), with `tailwindcss-animated` imported and `tailwindcss-animate` as a `@plugin`.
  Animations whose value reads an element's own variable (`--duration`) sit in `@theme inline`, or the marquees stop.
  Tailwind 4 lets `leading-*` win over a responsive `md:text-*`, so where both are set the size carries its v3 line height (`md:text-lg/7`).
  It also brought Tailwind 4's OKLCH colours (slightly more vivid), oklab gradients and its `font-sans` stack, the same as n8builds.dev.
- **The brand mark is the lowercase "n8"** (owner, 2026-11-01), as on n8builds.dev: a white "n" flowing into a blue "8", replacing the N8 neon icon.
  The master is `public/brand/n8-mark.png`; `node scripts/gen-brand-icons.mjs` makes the favicon, Apple and 512px icons in `public/tab/` from it (the mark on a dark navy rounded tile).
  The corner link to n8builds.dev shows the mark on its own; the admin dashboard still has the old N8 mark.

## The layout (owner, 2026-11-08)

The owner picked layout B (a work-first home page plus detail pages) over A (one long page) and asked for this rework, bringing in A's visuals.

- **Home** (owner's review, 2026-11-08): the hero, About (the intro, then the bento exactly as before: Ready to relocate, the tech stack card with the dino, the resume card, "Have a project? Let's connect"), Projects, Experience, Contact.
  Since round 4 of 2026-11-09 the bento has a fifth card, the n8builds.dev build log; see "The build log card" below.
  From 1280px the grid has 12 columns: Ready to relocate (5) and the stack (7), then the resume, "Have a project?" and the build log as three equal columns (round 5).
  "Have a project?" carries a work badge on a lanyard (2026-12-24); see "The work badge" below.
  About on the home page is a short intro (two sentences, owner's round 3) ending in two proof chips (75+ client sites shipped end to end, the owner's career count; 30+ open source projects, his public GitHub repos; the hero's n8builds.dev card keeps its own count, `N8BUILDS_BUILD_COUNT` in `lib/sites.ts`) and "More about me" (to `/about`), where the full story lives; the heading, copy, chips and a small portrait are one compact block (`components/sections/Grid.tsx`, owner 2026-11-24); the tech stack card has "See my stack" (to `/stack`).
  `/projects` and the project pages lead "Back to home" (`components/Projects/BackToHome.tsx`, to the top of `/`).
  The nav (on every page) jumps to these sections; on other pages it goes home first (`subpageNavItems` in `data/navigation.tsx`). The detail pages are reached from the sections.
- **Hero terminal**: two lines, "I build AI products end to end." and "Open to full-time, part-time or contract roles.", with no "$" prompt line; a blinking block cursor stays at the end of the last line, in the typing caret's own box (`.whoami-cursor`).
- **Projects**: each project as a big card (`components/Projects/ProjectShowcase.tsx`), full width below 1280px and 60% wide on alternating sides from 1280px, beside its pixel mark (see "The pixel marks" below): its looping clip (or first screenshot) across the top, wide and short (16:9 on phones, 21:9 from 768px), then icon, name, a sentence or two, a "What's interesting" line (`highlight`), Live demo and Full story. "Detailed view" (right of the heading) opens `/projects` (`components/ProjectsPage.tsx`, `ProjectFull.tsx`): every screenshot, the whole description, features, tech, and Live demo / Source / Full story.
  The n8builds.dev card comes after them: "n8builds.dev" on top as a heading that is plainly a link (underlined, an arrow, a hover state), "See more of my selected work" under it, then its builds one at a time, its featured ones first.
  OpenPing and Solara show the product in use: n8builds.dev's own build-page clips (`public/builds/<slug>/clip.mp4` and `clip-poster.webp`, recorded by n8builds-web's `scripts/product-clips/`), played by `ProjectClip`; the others keep their screenshots. Re-copy the clips when n8builds-web re-records them.
- **Clips** (from layout A): `clip` in `data/projects.tsx`, files in `public/projects/clips/` (about 7 seconds, about 200 KB, H.264 MP4 and a WebP poster), played by `components/Projects/ProjectClip.tsx`: loaded only near the screen, paused off screen, the poster under reduced motion, a pause button.
  Record one with Playwright's `recordVideo` at 1280x800, then trim, speed up and encode with ffmpeg to 960x600 at 24 fps (`libx264 -crf 30 -preset slow -movflags +faststart`, no audio).
  Net-Trailer's clip predates its rebrand (n8watkins/net_trailers#20) and shows browsing (its AI search answered "API key not valid" on 2026-11-08): re-record it once that lands.
- **Experience** stays on the home page, compact: title, company, dates and a short list of what I did (`basics`) for every role (owner, round 5 of 2026-11-09).
  Only the roles with more to say (`more` or `sites` in `data/experience.tsx`: Tech for Pros, Appturnity, Donovan Golf) open, with "More"; Lifeline Clinical Labs, Realtek and The Coder School have no expand.
  The roles, titles, dates and claims follow the owner's resume of November 2026 (2026-11-23): Lifeline Clinical Labs is its own role, named and not linked, and Donovan Golf shows the six course sites as a carousel of preview cards (`public/experience/*.webp`, each a 1280x720 shot of the live home page with its popups closed): one scrolling, snapping row (`SiteCarousel` in `components/sections/Experience.tsx`), three cards at a time from md and one with the next peeking on a phone, with Previous and Next buttons that appear only when the cards do not all fit. The whole header of an expandable role is one button (a stretched `[data-role-toggle]`), and "Expand all" opens those three.
  Since #87 (2026-11-24): the Donovan Golf role links https://donovangolf.com and shows that site's own picture (`public/experience/donovangolf.webp`) in the role's hover and open picture; the site carousel shows a count ("6 sites" above it, "1 to 3 of 6" as it pages); and The Coder School is a past role (June 2024 to November 2026).
  Each role's own picture (`image`) fades in on the right on hover (desktop) and stays, quieter, while it is open (round 4). Tech for Pros has a site it drafted, Appturnity its own home page. A role's `image` can set `position`, `zoom`, `openZoom` and `origin` for its crop (The Coder School zooms to its logo; Donovan Golf's `donovangolf.webp` is a fresh 1280x720 shot of donovangolf.com with the text, buttons and popups hidden and the logo moved right, so the strip shows the logo over the landscape; owner 2026-11-24).
  An open role shows the client sites still live as small preview cards that link to them (`sites`). Clients whose sites are gone are described ("a clinical lab", "a streaming service") and never linked or named by domain (owner, round 5).
- **Stack**: the home page's tech stack card (in the bento, with the dino as before) has "See my stack" to `/stack` (`components/StackPage.tsx`): the dino game as a full-width play area (30rem tall on phones), then every tool by layer with its one-line reason (`data/stackLayers.ts` sorts `data/stack.tsx`'s tiles by name; that file stays byte-identical with n8builds-web).
  Each tool's line says how I use it, in first person, never what the tool is (owner, 2026-11-25), and names the project that uses it as a link (`link` in `data/stack.tsx`, resolved per site by `stackLinkHref`: Portfolio Rank and NetTrailers go to their card on the home page, `/#project-<slug>`; other builds open on n8builds.dev in a new tab).
  Landing on a card (`lib/projectAnchor.ts`, used by `app/page.tsx`; the anchor is the `#project-<slug>` wrapper in `components/Projects/ProjectRow.tsx`): on the home page a click scrolls smoothly there (a jump under reduced motion), pushes the hash, highlights the card for 2s (`data-project-highlight`, styled in `app/globals.css`) and focuses it; from another page the link loads `/#project-<slug>` and the card is landed on once the lazy Projects section renders. It aims 96px from the top, below the fixed nav, re-aims if late content moves the page, and marks the anchor `data-landed` when settled (the tests wait for that).
  No line names Wren: the same tiles show on n8builds.dev, which Wren left at the owner's request (2026-11-11), and it left this site too (2026-11-30).
  Every line is backed by a repo on the PC (the evidence is in the PR for branch `feat/stack-how-i-use-it`).
  The owner's picks (2026-11-25): Cursor, OpenAI and Upstash dropped; PostgreSQL kept with no project named ("Object-relational, for when an app outgrows SQLite."); Pi left as it is; Claude Fable 5.2 added beside Claude Opus 5.5 as his orchestrator.
  Then "address the small things" (owner, 2026-11-25, told AWS and Figma had no backing): Figma dropped (nothing in his repos or resume backs it, and the Design layer with it), and AWS reads "S3, Lambda and Amplify. Portfolio Rank's screenshots use the S3 API." (his resume's "AWS (S3, Lambda, Amplify)"; Portfolio Rank's pipeline uploads through the S3 SDK to R2), linking Portfolio Rank. That wording and the Figma removal were the coordinating agent's call on his behalf; he can change them.
  35 tiles: 7 agents and models, 3 local AI, 25 in the dev stack.
  A line must fit the tile in three lines: `tests/stack.spec.ts` measures every tile at 1440 and 390.
  The resume stays the header button too.
- **About** (`/about`, `components/AboutPage.tsx`) is only about the owner: a "Home / About me" breadcrumb (`components/ui/Breadcrumb.tsx`; /projects and the project pages keep their "Back to home" button), then one smaller portrait beside the opening (the photo, until the owner picks), then the story in three photo scenes (at work, Los Angeles, the setup) from `data/about.tsx`, with stickers drifting around them (`components/about/Decals.tsx`, `.decal` in `app/globals.css`: still under reduced motion, paused off screen, absolute so nothing shifts).
  The scene photos are placeholders until the owner makes his own (OWNER-TODO item 8): two Unsplash stock photos (an electrician at work; a man teaching a boy at a laptop) and a screenshot of n8builds.dev, credited in `public/about/CREDITS.md`; their alt text says what is in them, never that it is him.
  The copy (owner, 2026-11-25): the work scene is "Using AI to help people get things done" (less about what Tech for Pros is, still linking it); the LA scene opens "I'm born and raised in LA, and I've traveled all over the country over the years.", then the last few years (client apps at a consulting firm, not named; consulting on AI; about two years teaching at The Coder School) and ready to relocate.
  The background is alive (owner's decisions of 2026-11-25, after trying three options): the site's square grid is the most on theme; its squares must visibly move, but never behind text.
  `components/about/AboutGrid.tsx` draws the grid in 36px cells (two thirds of the hero's, "smaller boxes"), with wandering cells that hop quickly and resting cells lit in a band around the reading line, tinted per scene; nothing lights behind or within 20px of text, inside a photo, or in the footer, so the moving cells live in the margins, between scenes and around the photos; nothing follows the pointer.
  It keeps clear of the text from layout boxes measured by `components/about/storyLayout.ts` (offsets, not painted boxes, so the reveal's transform never misleads it).
  The scenes rise in as they scroll into view (`components/about/useSceneReveal.ts`); what is on screen at load never hides.
  Reduced motion: the grid holds still and the scenes are simply there. `tests/about.spec.ts` checks the grid never lights behind text at 390, 1024 and 1440, the reveal, and reduced motion.
  It ends with three ways on (owner, round 3): "Continue where you were" (only when the visitor came from the home page: the home page remembers the section at the top of the screen and the offset into it whenever a link to /about is clicked, and restores it; `lib/returnTo.ts`, session storage), "See my experience" (`/#experience`) and "Back to the top of the home page".
  `/about`, `/projects` and `/stack` have the scroll-to-top button too.
- **Footer** on every page (`components/layout/Footer.tsx`): the contact card, whose border carries a slow light around it (`.contact-glow`, still under reduced motion, paused off screen), the hero's two cards (n8builds.dev, Tech for Pros), and a site map (home sections, the pages, Resume, my sites).
- The workshop section (the big Tech for Pros and n8builds.dev pitches) is gone, and so is the compact project-page footer.
- **Tighter stack tiles** (owner, 2026-11-25): the tech stack panel's tiles (home card, `/stack`, with and without motion) are 188 x 84 with 18px names, 24px marks, 6px side padding and 12px hover text, set in portfolio-only CSS in `app/globals.css` (the shared `StackTile` is h-28 w-52 and stays byte-identical). Gaps stay 40px across and 36px between rows (the dino's hops need them); `components/features/TechStack.tsx` scales the row durations to the 228px pitch so both rows keep ~22px/s. `tests/stack.spec.ts` pins the size, in the server's HTML and once live.
- The dino tests run on `/stack` (`STACK_PAGE` in `tests/dino.spec.ts` and `tests/dino-music.spec.ts`); n8builds-web's copies run on its home page.

## The pixel marks (owner, 2026-11-24 and 25)

The Projects section carries the hero's 52px grid (`styles.grid` in `components/Projects/marks.module.css`) with its own wandering deep-blue cells (`GridLife.tsx`), and from 1280px (Tailwind's `xl`) each card stands at 60% of the row on alternating sides with its project's pixel mark in the open grid beside it (`ProjectRow.tsx`).
The marks are drawn from the grid's own squares: Portfolio Rank's podium (three bars) and NetTrailers' play button.
They flip in square by square like a split-flap board when they come on screen and flip out when they leave, and every few seconds one of them does something small (the play button pauses or runs a playhead; the podium reshuffles), never two at once.

Easter eggs (owner, 2026-11-25: "something to play with"):

- Hovering a mark (or tapping it) plays its surprise: the podium races from the start line and the winner is crowned; the play button presses in and plays an equaliser.

The owner's decisions:

- The marks live only in the Projects section, beside the cards, and only on wide screens; below 1280px the cards are full width as before.
- They never follow the pointer around the page; reacting when hovered is fine.
- The real project icons stay beside the names on the cards; the marks are an extra, not a replacement.
- Portfolio Rank's bars are all one yellow (its accent); NetTrailers' red keeps all its chroma and more light, so it reads red, not wine (the `--chroma` and `--lift` per mark in `marks.module.css`).
- Loudness: louder than the first "quiet" trial, not as loud as the "bold" one ("a little bit ADHD but not too much"); the values are on `.root` in `marks.module.css`.

How they behave, and why:

- Decorative: `aria-hidden`, nothing focusable; the pointer areas (`[data-core]`, the mark's own box) never cover a card.
- Reduced motion shows each mark complete and still, with no idle actions, no easter eggs and no pointer areas; there is no other switch.
- Nothing runs while a mark is off screen: its timers are cleared when it flips out, and the grid's cells park until the section is back.
- Everything is a flip of a cell (only `transform` and `opacity` animate); the poses are bitmaps in `marks.ts`, one character per grid cell, and a pose change flips only the cells that differ.
- `tests/projects.spec.ts` ("pixel marks") covers the layout, the breakpoint, the flips in and out, each easter egg, touch, reduced motion and the off-screen rest.
  At exactly 1280px a browser with a classic scrollbar (WebKit on Linux) is just under 80rem, so there the cards are full width and no mark is drawn, as the breakpoint says.

To add a mark for a new project:

1. Draw its poses in `POSES` in `components/Projects/marks.ts`: every pose the same size, at most about 7 cells across so it fits beside a 60% card at 1280px, using the characters listed at the top of that file.
2. Add its kind to `MarkKind`, its build order to `ORDER` (`up` from the floor, or `across` the way it faces) and its accent to `markFor`.
3. Give it a `--chroma`, `--lift` and `--edge-k` rule in `marks.module.css`, so its colour reads as the accent on the dark grid.
4. In `components/Projects/PixelMark.tsx`, give it an idle action in `act` and a hover easter egg in `next` (a function like `race` or `play`); anything drawn outside its box is a sprite (`sprite`, `move`, `unsprite`).
5. Add it to `KINDS` and `EGGS` in the "pixel marks" tests, and check it in Chromium, Firefox and WebKit at 1280, 1440 and 1920.

## The bold map in "Ready to relocate" (owner, 2026-11-24 and 2026-11-25)

The owner picked the "bold" 3D map from the stage 1 lab boards (local branch `preview/toys`, `preview/feel/map-bold.html`), tried it at `/lab/map` (#91), then had it replace the globe picture and its gsap arcs on the home page (2026-11-25).
Round two of his review: his avatar grows (card hover, avatar hover or keyboard focus, a tap), and the city labels are larger and bold.

Round three, once it was live (owner, 2026-11-25): "couple small snags. my head gets a little too large, it should be more off to the side in the ocean, and currently it's kinda just picking random spots in terms of distance. I'm thinking it shouldn't be like that. it should be the major cities it cycles through in regards to tech. and also when you're here and you have a box it's kinda awkward saying 'you near los angeles' with LA being repeated twice, maybe rethink that. also maybe rethink the text for los angeles."

- **The avatar** sits out over the Pacific, west of Los Angeles, joined to the city by a short leader (`placeAvatar` in `engine.ts`); the light over LA is a short beacon now, not a pillar up to his face.
  It is 36px at rest and 50px grown on a card (44 and 60px on a large map), placed for its grown size so it never covers land, the routes' start, the chip or a label, and stays inside the card.
- **The routes** go only to the curated tech hubs in `components/ui/BoldMap/techCities.ts`, in its order, round and round, each with its real distance from Los Angeles (`tests/unit/techCities.test.mts` checks the miles); the visitor's own city is skipped. The still map shows all of them at once.
- **The words**, his picks (owner, 2026-11-25: "dont need those captions, i just wanted to prioritize the right cities being cycled. i like the home base one, i like the hey neighbor, and i like ready to relocate still"): no caption at the top (the map sits higher in the room it held, `MAP_TOP` in `camera.ts`); the chip says "Los Angeles · home base"; the title stays "Ready to relocate"; the screen-reader sentence says what the lines are. All in `text.ts`.
- **Pointing** names only a tech hub (within 30px, 44px for a finger) and brightens its line; anywhere else nothing is named. The full list of places (`mapPlaces.generated.ts`, `visitorGeo.ts`) stays on the server, only to name a visitor's area; the browser gets the grid and the lit cities (`mapData.generated.ts`).
- **A visitor in the LA area** (within 60 miles, `NEAR_LA_MILES`) gets no line and no label of their own: the chip adds "Hey, neighbor" under its line instead, so LA is never said twice.

- The card is `gridItem2` (`data/grid/items/gridItem2.tsx`): `relocateCard(map)` builds it, and the home page's map is `BoldMapLazy`.
- `components/ui/BoldMap/`: `BoldMapLazy.tsx` (the home card: the backdrop at once, the map's code and data only once the card is within 300px of the viewport), `Backdrop.tsx` (the navy, the band, the caption and the screen-reader sentence, shown before and under the map so nothing moves), `BoldMap.tsx` (the map, its labels, the avatar, and the location request), `engine.ts` (hand-written WebGL2, with a still 2D-canvas fallback), `scene.ts` (one column per grid cell, height from real elevation), `camera.ts`, `shaders.ts`, `geo.ts` (the projection, places and the visitor), `text.ts` (the sentence and the check on the location answer, without the data).
  `mapData.generated.ts` comes from `scripts/map-data/` (Natural Earth, public domain) through `node scripts/gen-map-data.mjs`; never edit it by hand.
- The camera fits the lower 48 to the card's width and centres them between the caption and the title.
  On a card taller than wide (about 353 by 480 from 768 to 1023px) it turns to look from the south-east and more steeply down, so the country runs corner to corner instead of leaving a band of empty sea above the title (`tall` in `camera.ts`); every other width keeps the lab sketch's view.
- It runs only on screen in a visible tab, and is drawn once and held still under reduced motion.
  The element carries `data-mode` (moving or still), `data-renderer` (webgl2 or 2d), `data-running`, `data-frames` and `data-visitor` (us, here or none) for the tests.
- **The line to the visitor.** The home page stays prerendered and cached and never carries anyone's location: once the map is up it asks `GET /api/where` (`app/api/where/route.ts`), with no cookies.
  That route answers `{ visitor }`: null, or a point rounded to half a degree, the name of a listed place near it and the miles from Los Angeles (`lib/visitor.ts`, from Cloudflare's `request.cf` through OpenNext's `getCloudflareContext()`, sync form, so `next dev` and `next start` answer null).
  Never the IP address or the raw `cf` data; `Cache-Control: private, no-store, max-age=0`; nothing stored or logged.
  **Rate limit:** at most 30 answers a minute per connection, a sliding window counted in a Durable Object per key (`RATE_LIMIT_COUNTERS`, `worker/rate-limit-counter.js` and `worker/sliding-window.js`, the same counting rule as n8builds-web's; `lib/whereLimit.ts`); past that the route answers 429.
  The key is the connection's address (`cf-connecting-ip`, IPv6 reduced to its /64) hashed with SHA-256: only the hash names the counter, the counter keeps only the times of allowed requests and deletes itself a minute after the last one, and nothing about the request is logged.
  The route fails open but says which way in `X-RateLimit-State`: `ok`, `limited`, `absent` (no counters: `next dev`, `next start`) or `error` (the counter failed or took over 3 s; one log line with only the error's name).
  Check it locally with `npx opennextjs-cloudflare build`, then `npx wrangler dev --local`: 30 requests answer `ok`, the next ones 429 `limited`.
- **Why not Workers' rate limiting binding** (tried in #101 and #104, removed after): live, it answered success to every request (160, then 45, serial from one connection within two minutes, against 30 a minute), while `wrangler dev --local` on the same build limited at 30.
  The deploy listed the binding, and the route reached it (`X-RateLimit-State: ok`, not `absent` or `error`), so the binding itself answered success.
  Cloudflare's docs (Workers runtime APIs, Rate Limit, November 2026) say the limit is approximate and kept separately in each location, each check reading a locally cached count while counts sync in the background.
  The likeliest cause, not proven: this low, spread-out traffic never built a shared count anywhere (each request seeing its own instance's cache), so the binding is a flood guard, not a per-visitor limit of 30.
  n8builds-web uses the same binding only as an extra flood guard in front of its Durable Object counters.
  Only visitors in the lower 48 get a line; within 60 miles of Los Angeles there is no line and the chip greets them; abroad, with no data, on any error or after 5 seconds, there is no line and the map is otherwise the same.
  The privacy page is n8builds.dev's (`/privacy`, in n8builds-web), which says this.
- `/lab/map` (`app/lab/map/page.tsx`, `components/lab/MapLab.tsx`) stays as a test bed: hidden (not in the nav or the sitemap, `noindex`), it takes the visitor from `?from=` (`lat,lng`, a listed place such as `Denver` or `Austin, TX`, `LA`, `NYC`, or `London` for abroad), so the line can be seen on a local server, which has no Cloudflare location.
  It shows the card at its home size, then larger.
- Tests: `tests/home.spec.ts` "the bold map" (lazy loading, reduced motion, pausing off screen, the screen-reader sentence, the avatar, a line or none from each kind of `/api/where` answer, the route's headers and body, and no location in the page), `tests/lab.spec.ts` (the lab page, `?from=`, the 2D fallback) and `tests/unit/boldMapGeo.test.mts` (the visitor's rounding and limits).

## Tech for Pros (owner, 2026-11-01)

- Tech for Pros (techforpros.com), my SaaS for service businesses, is where I work now: the hero card ("Where I work"), the footer's card, the Experience entry, About and the footer name techforpros.com and link to it.
- Its mark (its own icon since 2026-12-12: a man at a laptop with a cyan arrow, on a blue square) is `public/brand/techforpros-icon-2026-12.webp`, a copy of n8builds-web's `public/brands/techforpros.webp`, rounded in CSS by `components/ui/SiteIcon.tsx`; `lib/sites.ts` holds both sites' names, URLs and marks.
- Appturnity appears only as a past role in Experience (Full-Stack Developer, March 2023 to June 2026, with its client sites' screenshots, no links) and is never linked; About describes those years as building client apps at a consulting firm, without naming it. `tests/home.spec.ts` checks both.
- The footer's site-map column "My sites" lists both sites with their marks, and the footer ends with "Built in public at n8builds.dev" (`components/ui/BuiltInPublic.tsx`).
- Tech for Pros' Experience entry shows the landscaping template until Tech for Pros has its own screenshots.

## The 2026-10-27 refresh (owner's calls)

- The hero's two cards (n8builds.dev, Tech for Pros since 2026-11-01) live in `components/ui/SiteDoors.tsx` and repeat in the footer, beside a site map.
- Projects show four AI features each; Net-Trailer has no payments copy; screenshots glow in the project's colour on hover (no zoom) and their dots are buttons.
- Contact: the address, LinkedIn and X, then "Or message me through n8builds.dev" (its contact form).
- The tech stack panel (now on `/stack`) shows the same tiles as n8builds.dev's AI kit (`data/stack.tsx`, shared byte for byte), in two rows here: the AI kit, then the dev stack (three rows there) (owner, 2026-10-29).
  Hovering a tile shows what it is for, a tap does on phones, and a mouse click does nothing (only hovering pauses a row).
  Row loop times come from the tile count (`rowDuration`), so every row moves at the same pace.
  The dino and its 30-second catch game are byte-identical with n8builds.dev's. So is its optional music ("Desert Run", a toggle in the card's top right corner, off by default, never autoplayed).
- Twitch and YouTube stay hidden until streaming starts (`STREAMING` in `components/layout/Footer.tsx`).

## Live-demo status (OpenPing)

- The pill shows the state, not the uptime number: the demos are monitored on weekdays only, on purpose (2026-10-26); a note says they sleep on weekends.
- No project on the site is monitored since Echo, Scout and GeminiGPT were retired (2026-11-08); the wiring stays for a project that gets a `statusName`.
  A project with a `statusName` shows a status pill on its card and page: "Live demo" and Online, Slow, Down, Maintenance or Asleep, linking to https://openping.n8builds.dev/status, and the projects intro shows the weekday note.
- `app/api/status` reads OpenPing's public feed on the server (it sends no CORS headers) and caches it a minute; `lib/status.ts` maps it; `components/Projects/StatusPill.tsx` shows it.
- A project opts in with `statusName` in `data/projects.tsx` (its monitor's name on the status page).
- OpenPing checks the Render demos on weekdays only. Its feed keeps the last state through off-hours, so a feed older than 30 minutes reads as Asleep (the demos sleep when nothing keeps them awake); a real outage still shows as Down.
- The pill shows nothing until the status arrives or if it can't be read, and its row is reserved so it moves nothing.
- Tests use fixed statuses (`STATUS_FIXTURE=1`, set by `playwright.config.ts`, named "Demo Up", "Demo Asleep" and "Demo Down"); `npm run test:unit` covers the mapping.

## The n8builds.dev teaser

Under the projects, `components/Projects/BuildsTeaser.tsx` shows n8builds.dev's builds one at a time, in that site's order (2026-12-13: OpenPing, Solara, Scribe, n8games, VoiceDock, TubeVault, TL;DW, then Pivot; Portfolio Rank left it for the project rows on 2026-11-08), each with its real icon (`public/builds/<slug>/`), its accent, a Live site link when it has one and "See the build" on n8builds.dev (owner, 2026-10-26; it replaced the "Building in public" bento card and the More builds strip).
  Since round 4 of 2026-11-09 it also shows upcoming builds (Pivot today; KeysReady left it on 2026-11-11; from n8builds-web's `data/upcoming.ts`) with "Join the waitlist" (`https://n8builds.dev/upcoming?interest=<slug>#waitlist`) and their landing pages.

## Kept in sync with n8builds-web

`npm run check:sync -- <n8builds-web checkout>` compares the files in `SHARED` (`scripts/check-n8builds-sync.mjs`, also in `.prettierignore`) with n8builds-web's `origin/main`.
Never edit a shared file here to make it fit: change it in n8builds-web and copy it, and adapt this site around it.

What the shared files expect from this site (last synced at n8builds-web `ea4503e`):

- The dino panel (`components/features/TechStack.tsx`, `[data-dino-panel]`) is the size container `@container/kit`: `DinoMusic` shows the word "Sound" from 28rem.
- The panel is clipped with `overflow-clip`, not `overflow-hidden`, or the browser scrolls it sideways to a focused tile on top of the marquee's own slide.
  Under reduced motion it still scrolls vertically (`motion-reduce:overflow-y-auto`).
- `app/globals.css` defines what the files name: the `muted-blue` color and the `tight:` variant (`StackTile`; no page here has `[data-tight]`), and the `focus-ring` utility (`DinoMusic`).
- The marquee's `data-hold="css"` is read by n8builds-web's `lib/offscreenAnimations.ts`, which pauses animations from script.
  This site has nothing that does (only CSS, `[data-offscreen]`), so nothing reads it; a future script that pauses animations must honor it.
- `components/features/dino/physics.ts` is the dino's footing rules (`tests/unit/dinoPhysics.test.mts`).
- The specs that are copies of n8builds-web's, to update along with the files: `tests/dino.spec.ts` (its `tests/e2e/ai-kit.spec.ts`), `tests/dino-music.spec.ts`, and `tests/marquee-focus.spec.ts`.

## The work badge

Added 2026-12-24 (owner, after a preview of three looks: he liked "the little card animation").
The "Have a project?" card keeps its moving blue background, its heading and Copy Email, now on the left, and a white work badge hangs on the right from the card's top edge: the n8 mark and "n8builds.dev", the portrait, his name and role.
No phone number or email is printed on it.

- **Code**: `components/ui/BentoComponents/WorkBadge.tsx` (wiring) and its CSS module, the pendulum maths in `lib/pendulum.ts` (`tests/unit/pendulum.test.mts`), and the card's layout in `EmailButton.tsx` and `EmailButton.module.css`.
- **Sizes follow the card, not the window**: the card is a size container and the badge's width is `max(min(138px, 50cqw), min(45cqw, 57cqh))`; up to 21.6em wide (narrow phones) the button shrinks, and up to 19.4em (a 320px phone) the heading shrinks too and the copy icon goes.
  Those limits are in em, the visitor's own text size, so a browser set to larger text gets them on a wider card; the heading never outgrows its column and the button takes two lines if it must.
  At rest the button keeps at least 10px from the badge, from 320px up and at 16, 20 and 24px text; mid-swing the badge's box reaches over it, and the button stays on top, so a tap there still copies (the heading passes under the badge).
  `tests/home.spec.ts` checks both.
  Tilted, the badge also reaches past the card's edge and is cut there; the gradient wrapper is `overflow-clip`, not `overflow-hidden`, which find in page or a text link could scroll sideways.
  1em of the strap is above the card's edge, so no corner of it shows when it tilts.
- **Card heights**: the card is three rows on phones and two from md, and the resume card beside it is also two rows from md; from 1280px all three cards in the row are three rows as before.
- **The swing**: it swings in once, when at least 40 percent of the badge is on screen, with a push gentle enough (7 degrees to the left, 4 back) that all of it stays on its card.
  It only ever turns about its top edge: starting it at an angle needed a sideways shift to keep the name on the card, which slid the strap along the edge and made a drag do nothing.
  A drag pulls it up to 26 degrees either way, and a tap or click pushes it (a finger may wobble 10px in a tap, a mouse 4); however often it is tapped or flung, `letGo` never gives it the speed to swing out past that.
  A vertical swipe that starts on it still scrolls the page, pushes nothing and does not use up the entrance; a two-finger zoom can start on it too.
  When the browser takes a press over like that, the badge falls back from where the finger had it.
  Held still and then let go, it falls back without a fling.
  Frames run only while it moves in view (`data-swinging`); off screen or in a hidden tab it is put straight.
- **Reduced motion**: it hangs straight and still and shows no grab cursor, following the setting live.
- It is decorative (`aria-hidden`, nothing focusable).

## The build log card

`components/build-log/BuildLogCard.tsx` shows a month of n8builds.dev's build log, live from https://n8builds.dev/builds/months.json through `app/api/build-log` (an hour of cache; the E2E suite reads `tests/fixtures/build-log-months.json` instead).
It was reworked on 2026-11-25 (owner, after a preview: "I want it to be fun to look around and hover over").

- **Shared with n8builds.dev** (owner, 2026-11-25: the card should "also be available to n8builds, both on the main page on n8builds and also on the build logs page").
  Three files are byte-identical in both repos and on the `check:sync` list: the card, `components/build-log/build-log-card.css` (its styles, imported by `app/globals.css`; every class starts `logcard-`) and `lib/monthFacts.ts` (the month and day types and `monthFacts`).
  Change them in one repo and copy them to the other in the same change; `npm run check:sync` fails while they differ (also in `.prettierignore` here, so a format pass cannot split them).
  What differs per site is props: this site passes its two links (`data/grid/items/gridItem6.tsx`) and lets the card fetch `/api/build-log`; n8builds.dev passes its months from its own log, its own links, `size="wide"` on /builds, `cycle={false}` on its homepage (the updates beside it already move) and what a picked day does there.
  `lib/buildLog.ts` keeps only this site's side: the feed address, its User-Agent and `toLogMonths`.

- **The feed has only a count per day** (`day`, `count`, and `future` for days still to come), plus each month's total and title.
  There are no repos or commit subjects, so the card never shows them.
  Everything else in the readout (rank, share of the month, streaks, the busiest day, active days) is worked out from those counts by `monthFacts` in `lib/monthFacts.ts`, covered by `tests/unit/buildLog.test.mts`.
- **Layout**: the older and newer month arrows top left with the month beside them, the readout (the month's total and tags, or the picked day's count, date and tags), the chart, and two plain text links along the bottom: "n8builds.dev" (with "I post everything here" above it) and "Build log".
  Each link's underline draws in from the left on hover or keyboard focus and its arrow nudges (until 2026-11-25 the underline never showed: a missing space joined two class names).
- **The chart**: each day is a stack of up to 10 square blocks (a CSS mask cuts the bar into blocks; the busiest day fills it).
  Hovering, tapping or arrowing onto a day picks it: its blocks fill bottom to top, it lifts and glows, its neighbours lean in, the other days dim a little, and a pixel under the chart marks it, while the readout's number rolls to the day's count.
  The owner did not want "the full thing being highlighted", so the picked day stands out by its own bar, with no lit column.
  Keys: Left and Right walk the days, Home and End go to the first day and the last day so far, Escape lets go; the chart is one tab stop.
  On a phone a tap picks a day, a sideways drag scrubs, and a tap elsewhere lets go.
  Screen readers get each day as a button named with its date and count, and the month's summary as text.
- **The months move on by themselves** every 5 s (owner, 2026-11-09), this month first and then back through the months, holding while hovered or keyboard-focused, while a day is picked, for 15 s after an arrow, off screen, in a hidden tab and under reduced motion.
  Under reduced motion a day still lights up and the readout still changes, but nothing moves.
- The day highlight is the soft one (owner, 2026-11-25: "i like it softer not stronger for sure"): the stronger lit-column variant he compared at `?log=3` is gone.
- **"n8builds.dev" carries its monogram** (owner, 2026-11-25): the square Flow N8 Blue Monogram, 48px WebP at `public/brand/n8-monogram.webp` (about 1.4 KB, its corners cut to transparent), 15px beside the name inside the link, decorative (empty alt). n8builds.dev's own copy of the card never names n8builds.dev, so it shows no icon there.
- **The tags have icons** (owner, 2026-11-25: "maybe we can make that a little bit more exciting. With some icons that are relevant?"): a trophy for the peak and the busiest day, a medal for a day's rank, a pie for its share, a calendar check for active days, a flame for a streak (warm from 5 days), a moon for a quiet day; decorative, from `react-icons/lu`. They settle in one after another; one that does not fit still drops out whole. The readout drops the weekday where the card is narrower than 20rem (n8builds.dev's homepage column).
- **What the numbers count** (owner, same day: "I don't even know if these numbers are accurate"): n8builds.dev's feed counts, per Los Angeles day, the owner's news commits (feat, fix, perf, security or a plain "Add..." sentence; never docs, tests, chores, bots or merges) on the default branches of the repos it tracks, plus one on a day with a release; checked against GitHub for November 22 to 25 and matching. NetTrailers is not one of the tracked repos. The full rule is in n8builds-web's `docs/DECISIONS.md`.
- **A new month flows in** (owner, 2026-11-25: "a little more flowy"): every bar eases from its old height to its new one in a wave (from the right going back a month, from the left going on), the name and readout slide in from the same side, and the number rolls, all in about 540 ms; the first time the card is seen its bars rise the same way. Paint only (clip and background size), ending on a timer, never on a frame; instant under reduced motion. `data-settled` marks the card when nothing is on its way in, and tests wait for it.
- If the months cannot be read, the card is a plain "What I'm shipping" card with the same two links.

## Conventions

- Conventional Commits (`feat:`, `fix:`, `docs:`...).
  Never add an agent co-author trailer.
- Work on a branch and open a pull request, so CI runs before `main` deploys.
- Dev server: kill by port (`lsof -t -i:4829 | xargs -r kill`); `pkill -f <pattern>` matches its own shell.
- Social handles: GitHub, X and LinkedIn are `n8watkins`.
  Streaming links (Twitch, YouTube) get settled when streaming starts; n8builds.dev links `twitch.tv/n8watkins` while this site links `twitch.tv/n8builds` and `youtube.com/@n8builds`.

## Backlog

1. **Sentry's feedback button** is dark and hidden below 768px; decide whether to keep it at all.
2. **Streaming links** once streaming starts (see Conventions).
3. Tech for Pros' own screenshots (its Experience entry shows the landscaping template for now); the About page's photos and portrait choice; the resume PDF's old portfolio URL (owner).
4. Deferred dependency major: TypeScript 6.

## File map

- `lib/seo.ts`: site address, titles, descriptions, `shareSummary`.
- `app/layout.tsx`: metadata, fonts, GA snippet. `app/opengraph-image.tsx` (+ `twitter-image.tsx`): the share card.
- `components/Projects/ProjectShowcase.tsx` (home cards), `ProjectRow.tsx` (a card and its mark), `PixelMark.tsx`, `marks.ts`, `marks.module.css`, `GridLife.tsx` (the pixel marks and the section's grid), `ProjectFull.tsx` (/projects), `ProjectClip.tsx`, `ProjectGallery.tsx`, `ProjectIcon.tsx`, `lib/accents.ts`.
- `components/Projects/ProjectDetail.tsx`, `app/projects/[slug]/page.tsx`: project detail pages.
- `components/Projects/BuildsTeaser.tsx`: the n8builds.dev teaser. `components/sections/HeroGrid.tsx`: the hero grid (from n8builds.dev).
- `components/sections/AboutTeaser.tsx`, `StackRow.tsx`, `Experience.tsx`, `Hero.tsx`; the pages `components/ProjectsPage.tsx`, `StackPage.tsx`, `AboutPage.tsx` (with `components/about/Decals.tsx`).
- `data/projects.tsx`, `data/experience.tsx`, `data/about.tsx`, `data/stackLayers.ts`, `data/navigation.tsx`.
- `data/projects.tsx`: project copy.
- `components/ErrorBoundary.tsx`, `SectionErrorBoundary.tsx` report to Sentry.
