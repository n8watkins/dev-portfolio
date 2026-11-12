# Stage 1: Light and flow

Lane A, design only.
Agent: Fable 5.2 (`claude-fable-5-2`).
Written 2026-11-11 on branch `preview/flow`.
Nothing under `app/`, `components/`, `lib/` or `public/` was touched.

## Recommendation

1. **Order.** Put the work first: Hero, Projects, About (bento), Experience, Contact. Fold the About paragraph into the hero either way.
2. **Light.** Adopt "One light": five rules, one lattice for the whole page, and the thing being read is the thing that is lit.
3. **Hero.** Build B, the shipping skyline, on top of A. A is the safe pick and is also B's fallback. C is the stretch.

## Where everything is

| What | File |
| --- | --- |
| Page order strip, today next to two proposed orders, both sizes | `preview/concepts/page-order.png` |
| Effects language, the one sheet | `preview/concepts/effects-language.png` |
| Hero A, First light (safe) | `preview/concepts/hero-a-first-light.png` |
| Hero B, Shipping skyline (my pick) | `preview/concepts/hero-b-skyline.png` |
| Hero C, Two portraits, one lattice (stretch) | `preview/concepts/hero-c-two-portraits.png` |
| BOLD: the grid, truly lit (hero and page light) | `preview/concepts/bold-lit-grid.png` |
| Feel test: the page-wide light | `preview/feel/page-light.html` |
| Its strips | `preview/feel/page-light-strip-desktop.png`, `page-light-strip-phone.png`, `page-light-strip-tap.png`, `page-light-still.png` |
| Feel test: the skyline building up | `preview/feel/hero-skyline.html` |
| Its strips | `preview/feel/hero-skyline-strip-desktop.png`, `hero-skyline-strip-phone.png` |
| Feel test: the portrait pass (WebGL2) | `preview/feel/portrait-pass.html` |
| Its strip | `preview/feel/portrait-pass-strip.png` |
| Feel test: the lit grid, bold (WebGL2) | `preview/feel/lit-grid.html` |
| Its strips and stills | `preview/feel/lit-grid-strip-desktop.png`, `lit-grid-strip-phone.png`, `lit-grid-still.png`, `lit-grid-still-phone.png` |
| ROUND 2: the living grid, board from live frames | `preview/concepts/living-grid.png` |
| ROUND 2: the living grid, running prototype | `preview/feel/living-grid.html` |
| Board sources | `preview/concepts/*.html`, `kit.css`, `kit.js` |
| Tools I wrote to look and to capture | `preview/tools/` |

The feel tests open straight from disk in a browser.
Each one explains itself in a comment at the top of the file.

## What I saw

I ran the site locally on port 3301 and looked at 1440x900 and 390x844.
The page is 7,416px tall on desktop and 9,185px on the phone, as the brief says.

Defects from the brief that I confirmed:

- The hero's lit cells barely register. They are four navy tones under a 35% dark wash and a radial fade, so they sit about two shades off the page colour.
- The portrait has no ring and no glow. It has a 20% black overlay on top of it, which dulls it further.
- Headings scroll straight through the logo and the Resume button. Only the centre pill has a background.
- At 1440 wide the watercolor shows twice. The hero rotates to it every 3 seconds, and the About card holds it 400px lower.
- Contact is asked for three times (the bento card, the Contact section, the whoami line), the resume four times (nav corner, hero button, bento card, footer), and the socials three times.
- The two site cards appear in the hero and again in the footer, identical.
- On the phone the hero is 1,153px tall. Both site cards are below the first screen.

Things the brief did not list:

- Every section opens the same way: small sky label, bold heading, grey paragraph, the same gap. Nothing hands one section to the next.
- Five unrelated light effects share the page: the hero's wandering cells, a blurred gradient behind the About portrait, coloured shadows on the project cards, a conic border orbiting the Contact card, and a separate grid image in the footer.

## 1. The page read

A visitor lands on a greeting, a job title, a terminal card that says what he builds and that he is open to work, four links and two cards for other sites.
That is a complete introduction.

Then the page introduces him again.
"About me" opens with "I'm Nathan, a full-stack developer in Los Angeles", beside a second portrait.
The whoami card said this 400px earlier.

Next comes the bento.
The map and the stack card with the dino are the most personal things on the page.
The three cards under them are weaker: two are mostly empty gradient, and one asks for contact long before the visitor has seen any work.

Only then do the projects start: at 2,024px on desktop and 3,319px on the phone.
That is 2.2 screens and 3.9 screens of description before the first product.
The projects are the claim the whole page rests on.

The projects section is 2,992px, 40% of the desktop page, and it is one template three times.
By the third card the rhythm is flat.
That is lane B's to fix, but it shapes my advice on order: something light has to come after it.

Experience is compact and clear.
Contact works.
The footer repeats the hero's two site cards exactly, then the socials for a third time.

Where it drags: the stretch from the hero's last line to the first project.
Where it repeats: who he is (three times), how to reach him (three times), the resume (four times), the two site cards (twice).

### The three changes that would help most

**1. Put the work first, and let the bento be the breather.**
Hero, Projects, About (bento), Experience, Contact.
The first project starts at 788px on desktop and about 620px on the phone, so its top edge is on the first screen.
The bento then sits between 3,000px of projects and the timeline, which is where the page needs something light and playful.
The map, the stack and the build log also lead naturally into "Where I've built".

**2. Say each thing once.**
Fold the About paragraph into the hero and drop the second portrait: the whoami card and the hero already carry that sentence.
Shrink the hero's two site cards to chips on the phone (and on desktop if B is picked), and keep the full cards in the footer, so the footer is the detailed version and not a copy.
Lane C: the bento's "Have a project?" card duplicates Contact and should become something else.

**3. Give the sections a hand-off.**
Add a scrim under the nav so headings fade out as they pass under it.
Let the light carry from one section's source to the next (section 2 below), so the gap between sections has something happening in it.
Keep one gap size between sections: 96px on desktop, 64px on the phone.

### The order question, on its merits

About and the bento moved above the projects on 2026-11-08.
The case for that order is real: the bento is charming, it is his, and a recruiter wants a person before a product list.
The case against is length: on a phone it puts 2,126px of About between the hero and the work.

What I would do in each order:

- **Work first (my pick).** As change 1 above. About becomes a short section: a label, a heading, the bento. Page length: 6,948px desktop, about 8,000px phone.
- **About stays on top.** Keep his order, but fold the intro paragraph and portrait into the hero, so the bento follows the hero directly. The first project then starts at 1,556px on desktop (was 2,024) and about 2,140px on the phone (was 3,319). The same total length as the other option.

Both are in `preview/concepts/page-order.png`.
The proposed columns are today's sections re-stacked, so they show order and length, not new design.

## 2. The effects language: One light

Board: `preview/concepts/effects-language.png`.
Feel test: `preview/feel/page-light.html`.

### The five rules

1. **Light comes from a source, through the grid.** Light is lit cells on the 52px lattice and nothing else. Each section names one source: the portrait, the project card being read, the Los Angeles pin, the current role, the email button. Cells are hot next to it and cool to navy within about 3 cells. One ramp: navy `#16285a`, blue `#2563eb`, cyan `#22d3ee`.
2. **Only brightness moves.** A cell fades over 1.4 to 2.2s and holds 2.5 to 6s, as today. Cells never slide, scale or rotate. The fastest thing allowed is a ripple at 2 cells per 120ms, over in 0.6s. One source at full strength per screen. At most about 1 visible cell in 8 is lit.
3. **An accent enters through the cells around its card.** When a project is being read, the cells beside its card take its colour (lib/accents `rgb`) at the same low alpha. Never the text, the nav or the page background. One accent at full strength at a time.
4. **Scroll aims it, a tap rings it.** The light follows the reading line, 45% down the screen. A tap on open grid sends one ring of cells. Hover may brighten what a tap already does and never reveals anything a thumb cannot reach.
5. **The still version is every source lit, held.** With motion off, each source sits at 60% with its cells in fixed places. Nothing follows the scroll or answers a tap. Under copy that is not on a card, cells only ever reach navy, in every mode.

### Can the grid become one light from hero to footer?

Yes, with one honest limit.

For:

- It replaces five unrelated effects with one that has a reason.
- It is built from the thing he already likes, so the theme does not change.
- It is cheap. One 2D canvas the size of the screen, about 500 cells checked per frame. It needs no WebGL, which leaves the page's one WebGL context free for lanes B and C.

Against:

- On a phone the cards are full width and opaque. The light is slivers at the edges and bands between cards. There it is a hand-off cue, not a backdrop. The phone strip shows this plainly.
- Density is the whole risk. See "what did not work" below.
- Red and gold cells on navy can read as an error state. They stay low and close to the card.

### Ideas for this item, and what died

1. One lattice, light pools at what is being read. **Kept.**
2. The portrait as a sun, a soft beam falling down the page. Killed by the swap test: a radial glow behind a headshot is on a thousand portfolios.
3. An aurora or fog shader behind the whole page. Killed by the swap test, and by the quiet test under the copy.
4. A pulse that runs down the grid lines from section to section. Killed by the swap test: it is a well-known component-library effect.
5. A cursor flashlight that reveals the grid. Killed by the thumb test.
6. The whole page tints to the project's colour. Killed by the quiet test, and it would stop being his theme. Narrowed to rule 3.
7. The build log's numbers drive the light everywhere. Too literal for a backdrop. Narrowed to the hero, where it became concept B.
8. A band of lit cells in the side margins that travels with the scroll. Dropped before sketching: a phone has no margins.

### Hostile review

Objection: "This is the grid I already have. I asked for a clear step up, and coloured squares beside my project clips look like a bug."

Answer: the step up here is that the page stops having five effects and starts having one, and that the hero is where it visibly begins.
The second half of the objection is fair.
In the feel test the ember accent blends through blue and comes out mauve, which is wrong.
Stage 2 would ramp from navy straight to the accent.
If he does not want accents in the grid at all, rule 3 becomes "cyan only" and nothing else changes.

## 3. The hero

All three keep the name, role, portrait, links and both sites.
All three share the same phone fix: the portrait sits beside the name, the two sites become chips, and the hero drops from 1,153px to about 600px, which fits above the fold even with Safari's bars (664px visible).
The 600px figure is from the mock, not from built code.

### A. First light (safe)

Board: `preview/concepts/hero-a-first-light.png`.

The portrait is where the page's light starts.
The cells stop wandering at random and pool around him.
The ring gets a sky hairline and a glow, in CSS, on the first paint.
A tap on the grid sends one ring of cells.

Job: the eye lands on the person first, then follows the light down.

Hostile objection: "That is what I have now with brighter squares."
Answer: yes.
It fixes two listed defects and the phone hero at almost no cost, and it is the base and the fallback for B and C.
On its own it is a repair, not a step up.

### B. Shipping skyline (my pick)

Board: `preview/concepts/hero-b-skyline.png`.
Feel test: `preview/feel/hero-skyline.html`.

The lit cells become the build log.
One column per day, one lit cell per 20 changes shipped, today on the right in cyan.
The numbers are real: 636 changes in the 21 days to 2026-11-11, from `n8builds.dev/builds/months.json`.
A phone shows the last 7 days.
On load the columns stack up in about 1.5s, then only today's top cell breathes.
Tap or hover a column and it says its day and count.

Job: in three seconds a visitor sees that he ships almost every day, before reading a word.

It passes the swap test better than anything else I tried: nobody else has these numbers.

Hostile objection: "The week I do not ship, my hero says I do nothing. And this is my build log card again, bigger."
Answer, part one: under 30 changes in the window it widens to 12 weeks with one column per week, and if the feed fails it falls back to A.
Zero days still show as zero, which I think is the honest and more convincing choice, but that is his call.
Answer, part two: true.
The bento's build log card should then show something the skyline does not, which is a lane C decision.

A second objection I cannot fully answer: "one lit cell is 20" has to be read to be understood.
Without the caption it is a nice bar chart of unknown meaning.

### C. Two portraits, one lattice (stretch)

Board: `preview/concepts/hero-c-two-portraits.png`.
Feel test: `preview/feel/portrait-pass.html`.

The photo and the watercolor are the same person, and the grid's light turns one into the other.
A front of lit cells crosses the portrait and repaints it cell by cell, in 1.4s, every few seconds or on a tap.
It replaces today's 3-second cross-fade and lets the About portrait go.
This is the one real shader in my lane: WebGL2, two textures, hand-written, about 3 KB.

Job: one object says "engineer" and "maker", and the watercolor stops showing twice.

Hostile objection: "You are cutting my face into squares. It will look like a glitch."
Answer: it can.
Unaligned, it did (see below).
Aligned and quick, it reads as a repaint.
I rank it third because its job is the weakest of the three: it is closer to "it looks good" than A or B.

### Ideas for the hero, and what died

1. The portrait as the light's source. **Kept as A.**
2. The grid as the build log. **Kept as B.**
3. The two portraits joined by the lattice. **Kept as C.**
4. The lit cells assemble into the n8 mark on load, then scatter. Killed by the job test: the only answer was "it looks cool", and the mark is already in the nav.
5. A small playable pixel game in the hero. Killed: it repeats the dino 1,000px lower and competes with the copy.
6. The whoami terminal grown into the whole hero. Killed: a hero that is a terminal is the thing the brief rules out, and it is n8builds.dev's signature more than this site's.
7. A project clip in the hero in place of the portrait. Killed: the portrait must stay, and clips are lane B's.
8. The light's colour follows the real time of day in Los Angeles. Killed: kept inside the palette it is invisible, and outside it the theme breaks. Only the words "Los Angeles" survive, in the copy.

## 4. Copy proposals

These are proposals only.
No copy changes in stage 2 unless he picks it.
I read `VOICE.md` first: lead with the point, real numbers, no hype, keep the practical edge.

| Where | Current | Proposed | Why |
| --- | --- | --- | --- |
| Hero, top line | CODE. CREATE. INNOVATE. | `Los Angeles · 412 changes shipped in November` (live from the build log). With hero B: `636 changes shipped in the last 21 days`. Or delete it. | Three verbs any developer could claim. It fails the swap test and "innovate" is the hype the voice guide rules out. A real number does the same job honestly. |
| Hero, heading | Hi, I'm Nathan | Keep. | Plain and his. |
| Hero, role | Full-Stack Developer | Keep. | It is the term a recruiter searches for. |
| whoami, line 1 | I build AI products end to end. | Keep. | The best line on the page. |
| whoami, line 2 | Open to full-time, part-time or contract roles. | Keep. | Clear and useful. |
| Site card 1 | Try my free tools, then fork one and make it your own. | Keep. | Says what to do. |
| About, label and heading | GET TO KNOW ME / About me | `ABOUT` / `In Los Angeles, all in on AI` | "Get to know me" and "About me" say the same thing twice. The heading can carry a fact. |
| About, paragraph | I'm Nathan, a full-stack developer in Los Angeles, and I'm all in on AI. These days I build Tech for Pros, a platform for service businesses, and consult on AI; before that I spent three years building client apps at a consulting firm. | `These days I build Tech for Pros, a platform for service businesses, and consult on AI. Before that, three years building client apps at a consulting firm.` | The first sentence is the third introduction on the page. Two short sentences read better than one with a semicolon. If the intro folds into the hero, this becomes the line under the bento heading. |
| Bento, map | Ready to relocate | `Based in Los Angeles. Open to relocating.` | "Ready to relocate" alone reads as if he is leaving. Say where he is first. |
| Bento, stack | I constantly try to improve / My tech stack | `What I build with` / `My tech stack` | "I constantly try to improve" is filler and is not about the stack. |
| Bento, resume | Check out my resume! | `Resume` with `One page, PDF` under it | Drops the exclamation mark and says what the visitor gets. |
| Bento, contact | Have a project? Let's connect! | Remove the card, or change its subject. | It is the first of three asks for contact and it comes before any work. |
| Projects, heading | Building for the AI-native web | `Three AI products you can try now` | "AI-native web" is a phrase, not a fact. All three are live, and that is the stronger thing to say. |
| Projects, paragraph | AI is changing what software can do and how it gets made. Each project here puts AI to work: Wren, an assistant that researches and remembers, a recommender that learns your taste, and a leaderboard that Gemini helps rank. | `Each one puts AI to work. Wren researches and remembers. NetTrailers learns your taste. Portfolio Rank has Gemini help rank 2,000+ portfolios.` | The first sentence is a general claim the visitor already believes. The rest names one product and leaves two unnamed. |
| Experience, heading | Where I've built | Keep. | Good. |
| Contact, paragraph | Hiring a full-stack developer, or have a project in mind? Reach out! | `Hiring a full-stack developer, or have a project in mind? Email is the fastest way to reach me.` | Drops the exclamation mark and tells the visitor which of the three options to use. |
| Footer, label | Where I build and work | Keep. | Fine. |

## 5. What each pick costs

Sizes are estimates from the sketches, gzipped, to be measured in stage 2.

| Pick | Script | Assets | First paint | Risk |
| --- | --- | --- | --- | --- |
| Page order and hand-offs | 0 | 0 | Unchanged | Low. A lab page with sections in a different order. |
| Nav scrim | 0 (CSS) | 0 | Unchanged | Low. |
| One light (page canvas) | about 4 KB, loaded after idle | 0 | Grid lines move to CSS, so nothing waits | Medium. The taste risk is density and the accent colours. No WebGL. |
| Hero A | about 2 KB, replacing HeroGrid's wander logic, so near zero net | 0 | The ring is CSS on the first paint. Largest paint unchanged | Low. |
| Hero B | about 1.5 KB on top of A | 0. Reuses the existing build log route | See note | Medium. |
| Hero C | about 3 KB on top of A | Two portraits re-cut to 640px, about 90 KB together. Both already ship | The photo stays an img on the first paint. The canvas mounts over it later | Medium to high. Holds the page's one WebGL context while the hero is on screen. |

Note on B: `app/page.tsx` is a client component today.
So the skyline either reads `/api/build-log` after paint and builds in, or stage 2 lifts the hero into a server wrapper so the cells are in the HTML.
Its space is reserved either way, so layout shift stays at zero.
I had written "server-drawn" on the board before checking this, and corrected it.

Safe pick: A, with the page order change and the nav scrim.
Stretch pick: C.
My pick: B on A, with One light under the whole page.

## 6. What did not work

- **The skyline behind the copy.** My first version stood 8 cells tall behind the hero text at 1 cell per 10 changes. The cards and the portrait covered two thirds of it and the rest read as a navy smear. It only works standing clear of the copy, which is why B shrinks the site cards to chips on desktop.
- **Dense pooling.** My first page light lit every cell near a big card. It was a checkerboard and failed the quiet test. The 1-in-8 cap and the 3-cell reach came from that.
- **Accent colour through blue.** Ember blended through the blue step comes out mauve. Visible on the effects board. To fix in stage 2.
- **The tap ripple is too faint** in the feel test stills. It needs to reach the cyan step.
- **The portrait pass, unaligned.** The watercolor is a three-quarter view and about 5% larger than the photo. Mid-pass, the face was mangled. Scaling the painting 1.12x and shifting it so the eyes match fixed it.
- **The half-and-half still for C.** A face split in two read as a rendering bug. The reduced-motion still is now the photo with a switch.
- **The effects board is the weakest board.** Its frames come from a stand-in page with grey placeholder cards, so it shows the behaviour and not the finish.
- **One board for the effects item, not two.** The brief asks for the two strongest ideas per item. The runner-up ideas for the page light all died on the swap or thumb test before they earned a board.
- **I did not look at n8builds.dev** beyond what the brief says about it. The page light is written to depend on nothing but a lattice and sources, so it should carry over.
- **Frame times were not measured.** That is stage 2 work. The WebGL in the portrait strip was drawn in software by headless Chromium.

## 7. Questions only Nathan can answer

1. Work first, or does About stay on top (tightened)?
2. May the hero's two site cards shrink to chips, with the full cards kept in the footer? B needs this on desktop. All three need it on the phone.
3. For B: is he comfortable with the hero showing zero days as zero? And is "changes shipped" the right public name for what the feed counts?
4. "CODE. CREATE. INNOVATE.": replace it with a real number, or just remove it?
5. Does he want the watercolor in the hero at all (C), or only on /about?
6. Accent colours in the grid beside each project, or cyan only?

## 8. What stage 2 would start with

The shared runtime in `lib/fx/`, as the brief says, committed alone.
From this stage it needs two things beyond the brief's list: a 2D lattice layer (the page light needs no WebGL), and a way for a component to register itself as a source with an optional accent.

## 9. Bold option: the grid, truly lit

Added after review, at the orchestrator's request: the ambitious end of the range, for the hero together with the page light.
Board: `preview/concepts/bold-lit-grid.png`.
Feel test: `preview/feel/lit-grid.html`.
Every frame on the board is the feel test running in WebGL2, not a mock.

### What it is

The same 52px grid, treated as a surface.
Each cell is a tile with a bevelled edge, so every pixel has a normal.
The portrait is a real light: a disc, with inverse-square falloff, a diffuse term on the tile tops and a specular term on the bevels.
The lit cells are glass tiles lit from inside.
Their glow spills onto the 8 tiles around them, and raised tiles cast a soft shadow away from the light.
In the hero the glass tiles are the build log, exactly as in concept B.
On load the light switches on at the portrait and a ring crosses the grid once, lighting each tile as it passes: about 1.5 seconds, and that is the moment you are meant to look at.
Further down, the project card being read becomes the light, in its own colour.
A touch is a small second light under the finger.

It is one hand-written fragment shader.
No textures, no models, no library.

### The tests

- Swap: it is his grid, his lit cells, his portrait, his build numbers and his project colours. Nothing else is in it.
- Still: one drawn frame, held, with every source at 60% (`lit-grid-still.png`). It is redrawn only when the page scrolls under it.
- Thumb: scroll moves the light, a tap adds one. Hover adds nothing a tap cannot.
- Quiet, relaxed: light is held to 40% under the hero copy, cards stay opaque, and the brightest tiles stand clear of every word. The whoami card needs a darker fill than today's 30% black.

### Cost

About 5 KB of shader and runtime, gzipped, and 0 KB of assets.
The board was allowed 60 KB and 300 KB and does not need them.
What it does cost is the page's one WebGL context.

### Frame times

Only measured in headless Chromium, which draws WebGL in software (SwiftShader).
Each frame was drawn and then one pixel was read back, so the time is real.
My first attempt used `gl.finish()` and reported 0ms, which was wrong: it returns at once.

| Size | Pixel ratio | Pixels | Median | p95 |
| --- | --- | --- | --- | --- |
| Desktop 1440x900 | 2 | 5,184,000 | 1,016ms | 1,228ms |
| Desktop 1440x900 | 1 | 1,296,000 | 205ms | 245ms |
| Phone 390x844 | 1.5 | 740,610 | 140ms | 234ms |
| Phone 390x844 | 1 | 329,160 | 68ms | 85ms |

Slowing the CPU 4x did not change these (755ms, 218ms, 135ms, 56ms), because the software renderer runs in its own process and the throttle does not reach it.
These numbers say what the shader costs per pixel on a CPU.
They do not say what a GPU does, and I have no real GPU number.
I tried to make headless Chromium use the machine's GPU and it fell back to software.

### Where it could fail on a mid-range phone

- 740,000 pixels, each sampling 9 tiles and up to 3 lights, on every frame of a scroll. I expect an integrated phone GPU to manage it, but that is an expectation, not a measurement.
- A fixed canvas redrawn from script can lag a fast fling by a frame. The grid would then swim under the cards. Stage 2 would have to move the canvas with the page and redraw it in bands.
- Heat and battery, if it draws 60 frames a second at rest. It should draw only when something changes: at rest that is one slow fade.

The step-down, which the feel test already does for the first two steps: over 20ms for 30 frames in a row, drop the pixel ratio to 1, then drop the glow and shadow pass, then release the context and show concept A.
No WebGL2 or a lost context also shows concept A.
Concept A with the skyline is concept B, so the fallback is my current pick.

### What did not work

- On a phone the portrait is 108px and sits among the copy, so its light is small. The phone version is mostly the glass skyline and the switch-on ring.
- The accent light beside a project card reads as red grid lines. It is striking, and it is also the closest this gets to looking like an error state.
- The whole grid is heavier than today's, even far from any light. That is the price of giving it a surface.

### My verdict

For the hero, yes: it beats my current pick, and it is the same layout, data and fallback as B, so choosing it risks little.
For the whole page, no: it would take the one WebGL context from lanes B and C for the length of the page, so I would run it in the hero only, release it when the hero leaves the screen, and use the 2D "One light" below.
That depends on one thing I could not do: a real phone holding 20ms.

## 10. Round 2: the living grid

After the owner's feedback on the boards.
What he kept: the hero's top line with the real numbers, the blocks as his shipping record, the phone hero with the portrait left of the name.
What he killed: hero C. No portrait is blended or repainted anywhere in this round.
What he overturned: my rules that only brightness moves and that nothing follows the cursor.
Then he asked for the level above moving, gathering, colour-changing blocks.

Prototype: `preview/feel/living-grid.html`, also at `http://localhost:3300/pf-flow/preview/feel/living-grid.html`.
Board: `preview/concepts/living-grid.png`.
Every frame on the board was captured from the prototype running live in headless Chromium, with a scripted pointer, real touch events and real scrolling.
Nothing was frozen or stepped.

### The next level, in one sentence

The blocks are one crew of physical tiles that travels down the page with the visitor and builds each section's sign as they arrive, then takes it apart as they leave.

### What I built

- **One crew.** 96 blocks on desktop. On a phone, 14 to 46: spare blocks leave when nothing is being built and come back when something is.
- **Always moving, on a beat.** Blocks step from cell to cell on a shared 0.46s beat, in lanes: three rows flow one way, the next three the other, and the bands drift. Wanderers often rest a beat or two, so about a third are moving at any moment. A block with somewhere to be steps three times as fast.
- **They build things.** In the hero they stack into the shipping record: 21 days, one block per 20 changes, today in cyan, with the top line "Los Angeles · 636 changes shipped in the last 21 days · one block is 20". Now and then a column's top block leaves and another takes its place, so the record holds its shape while the blocks in it keep changing.
- **Then a sign per section,** from the same crew, in that component's colour: a wren in orange, a play mark in red, ranked bars in yellow, a dino in green, an envelope in sky blue. A sign starts building when its band enters the screen and is taken apart when it leaves.
- **They gather at the pointer.** The nearest 26 blocks leave what they were doing, rush to it and nest around it, keeping the pointer's own cell clear. Over the record they peel off the tops of the columns, and go back when the pointer leaves.
- **Phone.** Touch and hold, or drag sideways, and they gather under the finger and follow it. A touch that turns into a scroll stops calling them, because a scrolling thumb is reading, not pointing. With no touch, a third of the spare blocks ring whatever component is at the reading line.
- **Colour by territory.** A block takes the colour of the component it is within three cells of, and fades to the next as it crosses over.
- **Physical.** Each block is a slab with a bevelled edge, a glow and a shadow, lit by the pointer. A moving block lifts off the page, its shadow slides away and softens, and it lands with a glint. A block on its way to a slot hops over the ones in its way.
- **Words stay readable.** Blocks walk off copy and cards by themselves. Over them a block thins to a faint outline. Only the pointer can bring blocks over text.
- **Reduced motion.** Every block where it would come to rest, drawn once: the record built, each sign built, a few blocks around each component.
- **Size.** The whole file, stand-in page included, is 39 KB, 13.5 KB gzipped. No assets. Far under the 100 KB allowed.

### What I got wrong on the way, and fixed after watching it live

- The signs did not form. Followers ringing the card buried them, and blocks heading for inner cells were blocked by settled ones. Fixed with a keep-out box around a shape being built and by letting a block on its way to a slot hop over others.
- The record was a muddle on desktop and a wall of blocks on the phone. Fixed by keeping wanderers out of its box and by sizing the phone crew to the job.
- Wire outlines wandered all over the project cards. Blocks now walk down a depth gradient to get off cards and copy.
- A cluster sat in the top left corner on load: headless Chromium sends one mouse event at 0,0. The first mouse event is now only a position.
- On the phone, every scroll called the crew to the thumb and stripped the sign being built. A touch that scrolls no longer counts.
- The phone capture did not scroll at all at first. The synthetic scroll gesture did nothing; the script now drags with real touch events.
- Orange near a card came out mauve again, because I blended from navy. A block in a territory now takes that colour outright.

### What is rough

- On desktop, with a card as wide as the content, the only free space is the two side gutters, and the spare blocks pile into them as heavy stripes.
- Followers line up in the row just under a sign's text, close enough to crowd its last line.
- The dino reads as a dino only if you are told. The wren, play mark, bars and envelope read on their own.
- A sign takes 1.5 to 3.5 seconds to finish. A fast scroller sees them half built.
- Each sign needs its own band: about 310px on desktop and 400px on a phone. Five signs add about 1,600px to the page. That is lane B's layout to accept or refuse.
- The pointer over text gathers outlines, not blocks, which is correct for reading and a little flat to look at.
- The grid lines are plain CSS here. The lit, bevelled floor from the bold board is not in this prototype; only the blocks are lit.
- A fixed canvas redrawn from script can trail a fast fling by a frame. I did not see it in the captures, which proves little: headless scrolling is not a thumb.
- The first sign is where the stand-in page puts it. On the real page the sections are lazy, so the crew would need to learn positions as sections mount.

### Frame times

All in headless Chromium, which draws WebGL in software.
I have no number from a real GPU.

| Run | Frame gap, median | Frame gap, p95 |
| --- | --- | --- |
| Desktop 1440x900, quiet machine | 16.7ms | 33.4ms |
| Phone 390x844, quiet machine | 16.7ms | 16.8ms to 33.4ms |
| Desktop, machine busy with other work | 33ms to 50ms | 83ms to 150ms |

The simulation itself takes 0.1 to 0.3ms a frame.
With one pixel read back after every frame, so the draw is really finished, a frame cost 38.9ms on desktop and 16.5ms on the phone, measured while the machine was busy.
That is software rasterising about 96 glowing quads plus compositing a full-screen transparent canvas.
The cost follows the number of blocks, not the size of the screen, which is why this runs live in software where the bold board's full-screen shader took a second a frame.

### The strongest objection he would raise

"It is a lot. The blocks are now louder than my projects, and you made my page 1,600px longer to give them somewhere to perform."

I think that is right about the length and half right about the volume.
The signs are the part I would defend: they are the blocks doing a job, and they are what makes this more than a screensaver.
The gutter stripes and the follower rings are the part I would cut first, and cutting them would also quiet the page.
If the bands are refused, the signs could build inside each project card's own header row, at half the cell size, which I have not tried.

### Still unanswered from stage 1

The order question, the copy table and the nav scrim are unchanged by this round.
