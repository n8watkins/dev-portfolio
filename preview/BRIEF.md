# Brief

## Your lane

```text
YOUR LANE: The selected projects showcase. Worktree ~/n8builds/worktrees/pf-components, branch preview/components, port 3302.

You own components/Projects/ and the home page's projects section. Another agent (lane A) owns the hero, the page's effects language and a shared effects runtime in lib/fx/. A third (lane C) owns the map, the dino and the About effect. Do not edit their files.

This section is what Nathan most wants to show off, and today it is three copies of one template that differ only in accent colour, taking 40% of the page.

The products, and what each one does that the others do not:
- Wren: an AI assistant you type or talk to, that researches the web and remembers what you save. Warm cream and orange.
- NetTrailers: a streaming-style app where you describe a mood and it turns that into picks, and says why each one surfaced. Red on black.
- PortfolioRank: 2,000+ developer portfolios ranked by head-to-head votes, with Gemini judging before people do. Amber.
Their data, clips, screenshots and copy are in data/projects.tsx and public/projects/.

About the clips: read ProjectClip.tsx and ~/projects/demo-kit/README.md and storyboards/wren.ts before you design, so you know what a clip can and cannot do. You do not record or change clips in this job, and demo-kit is outside your worktree. Design the section so a clip can be re-shot later, and in STAGE1.md include a storyboard table (demo-kit's format: time, on screen, cursor, camera, hold) for the clip each project should have. NetTrailers' clip should show its point (a mood typed in, picks coming back with reasons), which today's clip does not.

The question to answer: how does a visitor feel what each product does within five seconds, and how do three cards stop being one template while still reading as one section of his site?

Stage 1: three concept boards for the section as a whole (how all three sit together), then for your pick, one board per project. Feel tests for anything that moves.

Every card must keep: the name and icon, the summary, the "What's interesting" line, Live demo, Full story, the status pill where there is one, and the credit line. The real clip must stay reachable. You may change the layout, the size, what plays when, and how the section uses the page's height.
Fix on the way: NetTrailers' clip resting on a mostly black frame, and Wren's cream clip being the brightest block on a navy page.
The n8builds teaser below the cards is out of scope, apart from the hand-off into it.

Stage 2: before you build, run `git merge preview/flow` in your worktree to get lane A's shared runtime (lib/fx/) and build your effects on it. If it is not there yet, build the layout and everything that does not need it first.
```

## Shared brief (all three lanes)

```text
You are one of three Fable 5.2 agents levelling up Nathan Watkins's portfolio, https://portfolio.n8builds.dev.
You work alone in your own git worktree and you make previews only. Nathan decides what merges.

== WHAT HE WANTS ==
- Not a redesign. He likes the site: deep navy, cyan and blue light, the background grid with softly lit cells, Inter headings, monospace details, the glowing portrait.
- A clear step up in craft, using what a strong model can now build by hand: shaders, light, depth, small physics, canvas pixel art.
- Three projects to show off: Wren, NetTrailers, PortfolioRank.
- This is a limit test of Fable 5.2. Be ambitious. Some of it will not work; say so plainly when it does not.
- If a screen or computer ever appears, it runs a small original retro pixel game, never a terminal.

== WHAT FAILED LAST TIME ==
1. The brief pre-decided the idea (a 3D desk room), so the agent filled in a sketch instead of designing.
2. The agent went straight to Blender. Scenes made of basic shapes looked generic, and its three "concepts" were one room from three cameras.
3. The starting point was someone else's showcase prompt.
4. Nathan never saw a design before the build. He asked for an image that outlines the design before anything is built.

== FIVE TESTS EVERY IDEA MUST PASS ==
- Swap test: could this sit unchanged on another developer's portfolio? Then it is cut. Build from what is his: the lit grid, the n8 mark, the real build log numbers, the dino, each product's own behaviour and colour, Los Angeles, the watercolor portrait.
- Job test: say in one sentence what the visitor understands or feels better because of it. "It looks cool" is not an answer.
- Still test: with motion off, it still looks finished.
- Thumb test: it works by touch and scroll alone. A phone has no cursor and no hover.
- Quiet test: text stays easy to read, and the effect never competes with the copy or the project clips.

== SITE FACTS (checked 2026-11-11) ==
- Next.js 16, React 19, Tailwind 4, motion, gsap loaded on demand. Read AGENTS.md in the repo and the Next docs it points to before writing Next code.
- Dark only (the theme is forced dark). There is no WebGL anywhere today and no three.js.
- Home order: Hero, About (intro, then the bento: map, tech stack marquee with the dino, resume, contact, build log), Projects (three cards, then the n8builds teaser), Experience, Contact and footer.
- Sizes: 7,400px tall at 1440 wide, 9,200px at 390 wide. Projects is 40% of the desktop page.
- Hero: components/sections/Hero.tsx. Its entrance is CSS on purpose, so the portrait (the largest paint) appears with the HTML. HeroGrid.tsx is an SVG grid with up to 36 wandering lit cells. Never make that first paint wait.
- Map (data/grid/items/gridItem2.tsx): an animated scene in code, no video. Backdrop public/bento/globe.jpeg (1024x1024, the US at night), anchored to the card's bottom so the overlay lines up. MapAnimations.tsx draws three SVG arcs from Los Angeles with gsap (3s draw, 1.5s erase, staggered 1.5s, looping; drawn still under reduced motion), with a separate hand-set path list for each of nine screen sizes. MapDetails.tsx places a pin with his headshot (lifts on hover) and a shimmering "Los Angeles, CA" label, also by per-breakpoint offsets.
- Dino: components/features/dino/. DinoGame.tsx is a 1,255-line requestAnimationFrame game that rides the marquee tiles, with a score, a timer, music and a stats call. It loads lazily and does not load under reduced motion.
- Projects: components/Projects/ProjectShowcase.tsx, one template for all three, one accent per project (lib/accents). On top of each card ProjectClip.tsx plays a muted looping mp4 (960x600, shown cropped to 21:9 from the top on desktop): poster first, video loaded near the screen, paused off screen, a pause button, poster only under reduced motion.
- The clips come from demo-kit (~/projects/demo-kit: a Playwright take of the real product, a planned camera, a Remotion render with a cursor and click ripples). Only Wren has a demo-kit storyboard (16s). NetTrailers and PortfolioRank still use older 7.6s clips; NetTrailers' is a plain scroll of its home page with no cursor and no action. demo-kit also renders a phone cut and a webm that the site does not use.
- Helpers that exist: hooks/usePrefersReducedMotion, components/ui/PauseOffscreen, lib/intersection.
- The sister site: n8builds.dev (repo ~/n8builds/n8builds-web, read only for you) is the same design family: same navy, same lit grid, same whoami card, same glowing portrait, same clip cards, same dino. After this job, n8builds.dev's main page gets its own level-up so it does not feel behind the portfolio. It does not need to match, only to belong to the same family. So build theme-level effects (the light, the grid, the portrait glow, the clip cards) as self-contained pieces that do not depend on this page's layout. You do not change n8builds-web in this job.
- Shared files: scripts/check-n8builds-sync.mjs lists 13 files meant to be byte-identical in both repos (the whole dino game, the marquee, the stack data, usePrefersReducedMotion, lib/intersection, lib/utils). Nathan's decision: the two sites do not need the same code. For a lab preview, copy any listed file you need into components/lab/ (or lib/lab/) and change the copy freely. Leave the originals untouched so the real page and the sync check are exactly as they were. List the copies in your report.
- Limits in lighthouserc.json: performance 0.9 or better, largest paint within 2.5s, layout shift within 0.1.
- Baseline screenshots of the live site: /tmp/claude-1000/-home-natkins-n8builds/0084aaea-c81a-4d49-b30f-e46d3da04426/scratchpad/shots/ (desktop-00..08, phone-00..10).

== DEFECTS ALREADY SEEN (confirm, then fix the ones in your lane) ==
- The hero's lit cells barely register and the portrait ring does not visibly glow.
- At 1440 wide the watercolor portrait can show twice in one screen (hero rotator and About card).
- Headings scroll through the logo and the Resume button, and stay readable behind the nav pill.
- Four bento titles are in the wrong typeface. Confirmed: data/grid/items/gridItem2, 3 and 4 and BentoComponents/EmailButton.tsx use Tailwind's `font-sans`, which is not mapped to Inter in globals.css, so they fall back to the device's system font. Lane C fixes this.
- The map has an unreadable fake dashboard in its corner and magenta and purple arcs that are off palette.
- The resume and contact bento cards are mostly empty gradient.
- NetTrailers' clip rests on a mostly black frame.
- Contact is asked for three times, and the two site cards appear in the hero and again in the footer.
- On a phone the hero is 1,150px tall and both site cards fall below the first screen.

== WHAT YOU CAN BUILD WITH ==
- Hand-written WebGL2 full-screen shaders (about 2 KB of our own code, no library): noise, distance fields, glow, 2D lighting from normal maps, depth from layers.
- Springs and simple physics in plain code. Canvas 2D pixel art with your own sprites.
- Baked assets: small files made by a script you commit under scripts/lab/ (a dot map from public-domain coastlines, normal or depth maps, noise textures). Blender ("/mnt/c/Program Files/Blender Foundation/Blender 4.2/blender.exe" -b -P script.py, each job under 10 minutes) only to bake something real-time cannot do. Never a scene of basic shapes.
- three.js only if a concept is truly 3D, loaded lazily, and you justify its size.

== HOW YOU WORK: TWO STAGES WITH A STOP ==
STAGE 1 is design only. You write no site code. No Blender and no baked renders in this stage either: boards and rough browser sketches only.
 a. Look. Run `npm ci` once, then `npx next dev -p <your port>` (never --webpack, never a capped heap). Look at desktop 1440x900 and phone 390x844 with Playwright. Read the code in your lane.
 b. Diverge. For each item in your lane, write at least five one-line ideas that differ in the idea itself. A change of camera, colour or parameter is the same idea. Run the five tests and write down what died and why.
 c. Concept boards. For the strongest two ideas per item (three for your top item), make one board: an image 1600px wide with four labelled frames: at rest on desktop, in mid-interaction, on a phone, and with reduced motion. Build it as an HTML or canvas mock and screenshot it. Save under preview/concepts/.
 d. Feel tests. Where the idea is motion, light or physics, also write one throwaway standalone HTML file under preview/feel/ that runs the core of it roughly, and save a strip of five frames over time. These are sketches and never become site code.
 e. Hostile review. For each board, write the strongest objection Nathan would raise, then answer it, revise the board, or kill the idea.
 f. Write preview/STAGE1.md: what you saw, each board with your pick and why, the ideas you killed, what each pick will cost (bytes, risk), and which pick is your safe one and which is your stretch.
 Then STOP and send your final report. Do not start stage 2. You will be messaged with Nathan's picks.

STAGE 2 is the build, only after that message.
 - Build each pick as a lab route: app/lab/<name>/page.tsx, not linked from anywhere, not in the sitemap, marked noindex. New components go under components/lab/.
 - Also keep /lab/home working: the full home page with your new pieces swapped in. The real home page at / must render exactly as before.
 - One local commit per item, as `chore(lab): ...`. The commit hook requires Conventional Commits, and feat or fix would become public release notes, so never use them here.
 - `npm run lint`, `npm run type-check` and `npm run test:unit` must pass before you finish.
 - Evidence under preview/evidence/: before and after at both sizes, a five-frame strip of each moving effect, the reduced-motion still, and a table of numbers.
 - Write preview/REPORT.md: your recommendation first, then each item, what did not work and what you tried.

== BUDGETS ==
- Nothing new on the first paint. Effect code loads by dynamic import when its section nears the screen. The home page's first-load JavaScript may grow by at most 3 KB gzipped.
- Each effect: at most 30 KB gzipped of code and 150 KB of assets, unless you justify more in writing.
- At most one live WebGL context on the page at a time: create it when the section is in view, release it when it leaves. Pixel ratio capped at 2 (1.5 on phones). Paused off screen and when the tab is hidden.
- If a frame takes over 20 ms for 30 frames in a row, step the quality down. If WebGL is missing or the context is lost, show a designed still.
- Measure frame time with the CPU slowed 4x. Headless Chromium draws WebGL in software, so say which numbers came from where and treat them as worst case.
- Layout shift stays at zero. Largest paint stays where the baseline is.
- Reduced motion gets a designed still, never a blank.

== HARD LIMITS ==
- No push, no pull request, no deploy, no wrangler commands, no edits outside your worktree. Local commits on your own preview branch are fine.
- Free tools only. No new accounts, no new third-party hosts. Original work only: a genre can inspire you, a specific game, film, product or site cannot be copied.
- Never read .env*, .dev.vars, ~/.password-store or ~/.gnupg. Never print secrets. You need none.
- Never rm anything you did not create; use `trash PATH`. Never use the em dash character; use a plain hyphen.
- If a guard blocks a command for how it was run, redo it with the Write tool or literal paths. If it blocks an effect (deleting, publishing, secrets), stop and report it. Never use allow-once.
- One dev server and one browser at a time. Stop them by their own process id before you finish, never with pkill -f.
- Do not start subagents.

== FINAL REPORT (short, at the end of each stage) ==
Your model name and ID. Your recommendation in three lines. Paths to STAGE1.md or REPORT.md, the boards and the feel tests. For stage 2: the lab routes and the command to run them, the branch and last commit. Anything you could not do, and any question only Nathan can answer.
```
