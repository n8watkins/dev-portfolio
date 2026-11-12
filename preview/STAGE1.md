# Stage 1: the selected projects showcase (lane B)

Model: Fable 5.2 (`claude-fable-5-2`).
Worktree `~/n8builds/worktrees/pf-components`, branch `preview/components`.
Design only: no site code, no Blender, no baked renders, no clip recorded or changed.
Everything here is under `preview/`.

## My recommendation

Build section board 1, "In its own voice": one card component with three arrangements, each taking its shape and one gesture from its product, joined by one shared part, a readout line under every clip that says what went in and what came out.
That is the safe pick, and it needs no WebGL and no new assets.
The stretch is the same board plus two things: the PortfolioRank ladder on a real spring, and the "lamps" light layer from board 2, but only if lane A's grid reaches this section.
Section board 3 ("One wall") is killed.

The largest finding is not a design one: two of the three clips no longer show the live product, so the clips need re-shooting before any card design can be true (see "What I saw").

## What I saw

Looked at 1440x900 and 390x844 with Playwright against the worktree's dev server, and read `components/Projects/`, `data/projects.tsx`, `lib/accents.ts`, demo-kit's README and `storyboards/wren.ts`.
Screenshots are in `preview/look/`.

| Thing | Measured |
| --- | --- |
| Section height | 2,992px of 7,416px at 1440 wide (40%), 2,792px of 9,263px at 390 wide |
| Card heights, desktop | Wren 709, NetTrailers 709, Portfolio Rank 737, each 1,120 wide |
| Card heights, phone | 617, 622, 670, each 368 wide |
| Clip frame, desktop | 1,084 x 463 (21:9, cropped from the top of a 960x600 clip) |
| Poster brightness (0 to 255) | Wren 232, Portfolio Rank 75, NetTrailers 48 |
| Clips | Wren 16.1s at 30fps, 530 KB. NetTrailers 7.7s, 194 KB. Portfolio Rank 7.5s, 199 KB |

Defects confirmed:

- One template three times: the three cards differ only in accent colour, icon and words.
- NetTrailers' clip rests on a mostly black frame for about half its loop, and nothing happens in it: a scroll with no cursor.
- Wren's clip is the brightest block on the page: about 500,000 pixels of cream at brightness 232 on navy.
- New: Portfolio Rank's clip also blanks. Its two panes are empty and dark at about 2.0s, 5.0s and 6.5s while screenshots load between matchups.
- New: Wren's clip spends its first 3.1 seconds on the welcome screen before anything is pressed. The point arrives inside five seconds, but only just.
- New: a clip resumes wherever it was paused, so a visitor can arrive in the middle of a beat.

Findings on the live products (I opened both as a guest on 2026-11-11, stills in `preview/look/live/`):

- NetTrailers is no longer red. The live app has an amber and orange brand (logo, Sign in button, mood box glow). The portfolio's card, icon and accent are still Netflix red, and so is today's clip.
- If the card's accent follows the live app, NetTrailers (amber) and Portfolio Rank (gold) become nearly the same colour, with Wren's orange close by. Only Nathan can decide this.
- NetTrailers' Smart Search does the thing the card claims: I typed "a rainy Sunday heist with a twist" and Gemini answered with a named row, "Plot Twists & Bad Boys" (Knives Out, The Sting, Ocean's Eleven, Logan Lucky and more). That is a good clip.
- But I saw no reason text on those picks. The app's own welcome says reasons come with "For you" picks ("Pick 5 you love. Get your own For you picks, each with a reason"). The card's line "every pick says why it surfaced" may overstate what Smart Search shows. Worth a check by Nathan.
- NetTrailers' hero rotates on its own, and the mood box moved 15px between two of my stills when the title changed. A demo-kit take needs the carousel pinned.
- Portfolio Rank opened in a light theme for me, with tiers (S, A, B) and "2,003 portfolios ranked by people and AI". Today's clip is dark and shows neither tiers nor that count.
- Portfolio Rank's home page showed its top ten as Aayush, Abdul, Aditya, Ahmad, Ahmed, Aharon, Ajay, Ali, Anoop, Asad. That looks alphabetical, on a product whose line is "ranked by votes instead of A to Z". Out of my lane, possibly a tie-break, but he should look.
- Wren has a dark theme. Its clip was shot in light.

No project has a `statusName` today, so no status pill shows. The design keeps the slot (under the name, as now).

## Diverge: the ideas, and what died

### The section as a whole

| # | Idea | Swap | Job | Still | Thumb | Quiet | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | In its own voice: each card takes its shape and one gesture from its product | pass | pass | pass | pass | pass | Board 1, my pick |
| 2 | Lamps on the grid: the clip in focus lights the page grid, the others sleep | pass | pass | pass | half | risk | Board 2, a layer only |
| 3 | One wall: a bento, one large tile and two small | weak | half | pass | fail | risk | Board 3, killed |
| 4 | One pinned stage: the section sticks and scrolling swaps the project | fail | half | pass | fail | pass | killed |
| 5 | Playable miniatures: type a mood, cast a vote, ask a question inside the card | pass | pass | pass | pass | fail | killed |
| 6 | The build log as a spine: a line down the section with real commit counts and ship dates | pass | fail | pass | pass | pass | killed as the main idea |
| 7 | Device frames or a 3D shelf of screens | fail | fail | pass | pass | pass | killed |
| 8 | Cards that tilt and catch a glare under the pointer | fail | fail | pass | fail | pass | killed |
| 9 | Pixel-art cabinets: each product retold as a tiny retro game | pass | fail | pass | pass | fail | killed |
| 10 | A sideways carousel of the three | fail | fail | pass | half | pass | killed |
| 11 | Chapters: a row of beats under the clip you tap to jump to | half | pass | pass | pass | pass | folded into idea 1 as the readout |

Why each one died:

- 4, pinned stage: it makes the three more alike, not less, and it takes the scroll away from a phone user.
- 5, playable miniatures: a copy of the product sitting next to a "Live demo" button and a real clip. It competes with both, it has to be kept in step with three apps, and a fake reply breaks demo-kit's own rule that replies are genuine. The honest version of "try it" is the Live demo button.
- 6, build log spine: true to him, but it says the projects are alive, not what they do. It fails the five-second question.
- 7 and 8: they could sit on any portfolio unchanged. 8 also needs a pointer.
- 9, pixel cabinets: it hides the real product behind a joke, and the brief keeps pixel games for screens and computers.
- 10, carousel: hides two of the three projects behind a swipe.
- 3, one wall: see board 3.

### Per project (for the pick)

Wren:

1. The card's summary arrives the way Wren writes. Kept.
2. Wren's own mark stands on the clip's frame and reacts to the clip. Kept (it is `WrenMark.tsx`, already on the site and already animated).
3. A voice waveform that moves under the clip. Killed: the clip is silent and shows typing, so it would be a decoration about a feature nobody sees.
4. Saved memories as a constellation that pulls together by meaning. Killed: Wren's memory is a library you browse, so this would draw a thing the product is not.
5. The card as a chat transcript ("What is Wren?" and its answer). Killed: a pastiche of the product over the site's own voice, and it makes the copy harder to scan.
6. Shoot the clip in Wren's dark theme. Not killed: it is a real option, and Nathan's call (see questions).

NetTrailers:

1. One line that turns a mood into a named row, typed in step with the clip. Kept.
2. A cinema strip: the clip from edge to edge of the card with letterbox bars. Kept.
3. The title set over the clip like the app's own hero. Killed: copy over a moving clip fails the quiet test.
4. Posters dealt out of the clip into a shelf you can swipe. Killed: it rebuilds the app's row beside a clip of the app's row.
5. "Why this surfaced" chips under each pick. Killed for now: I could not see reasons on Smart Search picks on the live site, so the chips would be invented.
6. The "What's interesting" label reworded as the app's own reason line. Killed: cute once, and it changes copy he chose.

Portfolio Rank:

1. A ladder beside the clip: each vote in the clip lifts a row on a spring. Kept.
2. Vote inside the card, on two real screenshots. Killed with idea 5 above: a second, fake face-off next to the real one.
3. A count of all 2,003 portfolios as dots, lit as they are judged. Killed: pretty, but it says "big list", which is the thing the product exists to fix.
4. The card set as a "VS" poster, the two panes split by a seam. Killed: the clip already is that.
5. Tier badges (S, A, B) as the card's motif. Killed until the clip is re-shot: today's clip shows no tiers.

## The boards

Each board is one image, 1,600px wide, with four labelled frames: at rest on desktop, mid-interaction, phone, reduced motion.
The frames are an HTML mock (`preview/concepts/src/`), screenshotted.
The stills inside them are real frames of today's clips, except NetTrailers, which uses stills of the live app and is tagged as a stand-in on every frame.

### Section board 1: In its own voice (my pick)

`preview/concepts/s1-own-voice.png`

- Wren is a column: the clip in a 3:2 pane on the left, the copy on the right.
- NetTrailers is a cinema strip: the clip runs to the card's edges, letterboxed, with the copy below.
- Portfolio Rank is a face-off: copy on the left, the clip and a small ladder on the right.
- Every card has the same parts in the same order, and every one keeps the name and icon, summary, "What's interesting", Live demo, Full story, the status pill slot, the credit line, the pause button and the tap-through to the project page.
- The shared part is the readout: one monospace line under the clip. `you > question -> wren > answer`, `mood > sentence -> row > name`, `vote > A over B -> elo > scores`. It is complete in a still, so the story reads with nothing moving.
- Only the card nearest the middle of the screen plays, and it plays from its first beat. Tapping the readout replays it.
- The three cards drop from 2,235px to about 1,810px on desktop.

Hostile review: "Three layouts is a redesign, and three layouts to maintain."
Answer: the parts, the order, the type, the colours, the buttons and the frames are today's. What changes is the arrangement, and it is one component with a `shape` prop, one readout and one cue format.
What I revised after looking at it honestly: on a phone each card comes out 100 to 190px taller than today, because of the readout and the ladder. For the build I would drop the ladder chips on a phone (the readout already carries the score) and keep the Wren pane at 16:9 there, which brings the growth to about 60px a card.

### Section board 2: Lamps on the grid (a stretch layer, not a pick on its own)

`preview/concepts/s2-lamps.png`

The cards keep today's shape. The clip you have reached wakes and throws its colours onto the page grid around it. The other two dim to 42% and pause.

Hostile review: "It is still one template in three colours. That was my complaint."
Answer: correct. On its own it fails the brief.
The feel test made it weaker still: only Wren's bright clip throws real light. The two dark products threw almost none, so I had to add a floor of each project's accent, at which point it is mostly a tint.
It also barely shows on a phone, where the gutter is 11px.
Verdict: keep it only as an optional layer on board 1, and only if lane A's grid reaches this section. If lane A's language already tints cells by section, use theirs and drop my sampling.

### Section board 3: One wall (killed)

`preview/concepts/s3-one-wall.png`

A bento like About's: one large tile and two small, and a tap promotes a small one. The three cards drop to about 1,140px.

Hostile review: "This is the part I most want to show off and you made two of them small."
There is no good answer. It also undoes his 2026-11-08 decision (one big full-width card each), it collapses to today's stack on a phone, and a bento of project tiles fails the swap test.
Shown so the height trade is visible. Killed.

### Project board 1: Wren

`preview/concepts/p1-wren.png`

- The clip sits in a 3:2 pane: 40% of today's cream area. Its edges fall off to navy, it rests a touch dimmer and warmer, and it has a warm glow under it. Cream becomes a lit window, not a slab. No re-shoot needed for this.
- The summary arrives word by word in the first 1.6 seconds, once, the way Wren writes. The words hold their place from the start, so nothing shifts.
- Wren's mark stands on the frame. It tilts its head when the question is sent and flicks its tail when the answer is done.

Hostile review: "Text that types itself is the oldest trick there is, and it makes me wait to read."
Answer: it is whole words fading in, not a typewriter, and it is over in 1.6 seconds. It is on this card only, because this is the product that does it.
The feel test changed it: my first version streamed the summary in step with the answer inside the clip, which left the copy blank for 3.6 seconds. That failed the five-second question, so the summary now starts the moment the card is reached.
If Nathan dislikes it, the card stands without it.

### Project board 2: NetTrailers

`preview/concepts/p2-nettrailers.png`

- The rest frame is the payoff: the row Gemini named, and its posters. Never black.
- The readout is the product in one line: a sentence goes in, a named row comes out. It types in step with the clip.
- The copy stays below the clip, never over it.

Hostile review: "The live app is amber now and the card is red. And the row does not say why each film was picked."
Answer: both true, and both his call. The board shows the live amber app inside today's red card on purpose, so the clash is visible.
The storyboard below has the mood clip, and a note on what a "reasons" clip would need.

### Project board 3: Portfolio Rank

`preview/concepts/p3-portfoliorank.png`

- The clip sits beside a small ladder. Each pick in the clip gives its row 16 points and lifts it on a spring: it overshoots a few pixels and settles.
- The ladder's text does a job the clip cannot: at this size the clip's own "wins +16" line is too small to read.

Hostile review: "Are those real ranks? I will not ship invented numbers."
Answer: they are the clip's own. The names are the portfolios in the clip, each starts at 1200 as the clip shows, and a win is +16 as the clip says. In the build they are read from the take the clip was cut from.
What is mine is the order among equal scores, and the feel test says so on screen.

## Bold option: "Switched on" (added after review)

Board: `preview/concepts/s4-bold-switched-on.png`.
Feel test: `preview/feel/bold-switched-on.html`, with `bold-switched-on-strip.png` (1440 wide), `bold-switched-on-phone-strip.png` (390 wide) and `bold-switched-on-reduced.png` (the reduced-motion still and the no-WebGL fallback).
It sits on top of board 1 and replaces nothing: the three shapes, the readout, the copy, the buttons and the real clip are all still there.

### What it is

The moment you reach a card, the page's own grid switches that card's clip on, in the product's manner, for about 1.6 seconds. Then the real clip takes over and the shader stops.

- Wren: the answer frame is written out tile by tile in reading order, in bursts, the way an answer streams. A few grid cells beside it stay brighter afterwards: remembered.
- NetTrailers: the strip is dealt out left to right in poster-wide groups, like a row arriving.
- PortfolioRank: the two sides race up as bars. The left side (the pick in the frame) wins on a spring and goes past the top of the frame for a moment, then settles.
- In all three, each tile turns from edge-on to flat as it lights, with a glint at mid-turn, and the grid cells around the card pick up the poster's own colours in the same order.

How it is built: one WebGL2 canvas and one fragment shader for the whole section.
The canvas is moved into whichever card is in focus, between the card's glass and its content, so it scrolls with the card and never lags behind a thumb.
The poster is the texture. The light on the surrounding cells is the same texture read at a small mip level, so the GPU does the averaging and nothing is read back.
After 2.4 seconds drawing stops. When you move on, the finished light is kept as a plain image and the canvas goes to the next card.
It plays once per card. Tapping the readout plays it again.

### The five tests

- Swap: pass. His lit grid, each product's verb, each clip's own poster and colours.
- Job: you feel the verb (written, dealt, ranked) before the clip has shown a frame.
- Still: pass. The rest frame and the reduced-motion frame are the same designed still.
- Thumb: pass. Reaching the card starts it, a tap on the readout replays it, nothing needs a pointer.
- Quiet, as relaxed: for 1.6 seconds it is the thing you look at. It ends before the clip starts, it never covers the clip while the clip plays, and under the copy the light is a fifth as strong. Text was readable in every frame I took.

### Frame time

Measured in headless Chromium, which draws WebGL in software (the renderer string was SwiftShader). Treat every number as a worst case.
Two other lanes were running their own browsers on the same machine during the run, which makes these worse still.

| Size | Canvas | CPU | Frame pacing, average (worst card) | Each frame forced to finish, average (worst card) |
| --- | --- | --- | --- | --- |
| 1440 wide, pixel ratio 1 | up to 1440 x 859 | 1x | 44 ms | 74 ms |
| 1440 wide, pixel ratio 1 | up to 1440 x 859 | 4x slower | 96 ms | 82 ms |
| 390 wide, pixel ratio 1.5 | up to 585 x 1058 | 1x | 32 ms | 42 ms |
| 390 wide, pixel ratio 1.5 | up to 585 x 1058 | 4x slower | 60 ms | 59 ms |

In software this misses the 20 ms budget everywhere, so on a machine with no GPU the step-down must fire.
On a real GPU the shader is small (two texture reads a pixel, no loops), and I expect it far inside the budget, but I have not measured that and will not claim it.
The full numbers are in `preview/feel/frames/bold-meta.json`.

### Where it could fail on a mid-range phone, and what it falls back to

- The texture upload. A 960x600 poster with its mip levels is uploaded per card. Done at the moment of arrival it would hitch, so it must happen when the section nears the screen.
- Keeping the still. Turning the finished canvas into an image costs tens of milliseconds on a slow phone and could stutter a scroll. If it does, the kept still becomes a quarter-size image, or a CSS tint.
- A fast flick. A card can cross the middle of the screen in under a second. Rule: if the card leaves focus mid-performance, jump to the rest frame; if the scroll is fast, skip the performance and show the still.
- Context loss, common when a tab is sent to the background on a low-memory phone. The kept stills are images, so they survive. The card in focus falls back to its poster.
- A slow or software GPU. If the first four frames average over 24 ms, the performance is abandoned and the card goes straight to its rest frame. Before that, the canvas can be drawn at half size: the tiles are 26px blocks, so only the poster text softens.
- On a phone the light outside the card is a thin band, because the gutter is 11px. The clip itself has to be the stage there, and it is.
- Fallback in every case: the poster, the clip, the copy and the buttons exactly as the site is today. The fallback frame is in `bold-switched-on-reduced.png`.

### Height

The sketch also tightens board 1's cards, and this part does not depend on the shader.

| | Today | Board 1 | Bold sketch |
| --- | --- | --- | --- |
| Desktop cards (Wren, NetTrailers, PortfolioRank) | 709, 709, 737 = 2,155px | about 1,730px | 445, 659, 438 = 1,542px (28% shorter than today) |
| Phone cards | 617, 622, 670 = 1,909px | taller than today | 583, 617, 583 = 1,783px (7% shorter than today) |

How: NetTrailers' strip is 2.6:1 with its copy in two columns under one header row; on a phone the subtitle line is dropped (the readout says the same thing better, and the subtitle is not on the brief's keep list), the ladder is dropped (the readout carries the score), and spacing is tighter.
The phone saving is small. The copy is most of a phone card's height and I was not allowed to hide it. I did not find an honest way to make the phone section much shorter.

### Hostile review

"A loading animation with extra steps. And it delays my clip by two seconds."
It does delay the clip, by 1.6 seconds, once per card.
What he gets for it: the first thing a visitor sees on each card is that product's verb, not whatever frame the loop was on.
It is weakest on NetTrailers, where "dealt as posters" reads close to a plain wipe, and it will stay weak until that clip is re-shot with a real row of posters filling the frame.
If the delay is felt, cut it to 1.0 second before cutting the idea.

### Cost

About 4 KB gzipped (estimate): one shader and about 150 lines of runtime.
No new assets: the texture is the poster the card already loads.
Of the 60 KB and 300 KB this board was allowed, that is about 7% and nothing. I did not find a use for the rest that I would defend.
One WebGL2 context, held only while this section is on screen, drawing for 2.4 seconds per card and then idle.
It needs lane A to release the page's context while Projects is in view.

### My verdict

It does not beat my pick as a foundation, and it is not meant to: without board 1 under it there is nothing to switch on.
As an addition it is worth building: it is the one thing in this lane a visitor could not have seen on another portfolio, it costs 4 KB, and when it fails it leaves exactly my pick behind.
So my recommendation changes to: build board 1 with the tighter cards from this sketch, then add "Switched on" behind a single switch, and judge it on a real phone before it merges.
The lamps layer (board 2) is now redundant: this does the same job on the GPU and with a reason to exist.

One more question for Nathan: may the subtitle line be dropped on a phone?

## Feel tests

Standalone HTML sketches. Open the file in a browser to see it move. Each has a strip of five frames beside it. None of this becomes site code.

| # | Sketch | Strip | What it showed |
| --- | --- | --- | --- |
| 1 | `preview/feel/wren-voice.html` | `preview/feel/wren-voice-strip.png` | Real clip. The readout and the bird work. The summary stream had to move to the first 1.6 seconds (see above). |
| 2 | `preview/feel/nettrailers-mood.html` | `preview/feel/nettrailers-mood-strip.png` | Stand-in stills on the proposed storyboard's timing. The line reads well. This one cannot be judged for real until the clip exists. |
| 3 | `preview/feel/portfoliorank-ladder.html` | `preview/feel/portfoliorank-ladder-strip.png` | Real clip, four votes. The spring is right at about 600 ms. First try overshot by a share of the distance and threw a row out of the ladder, so the overshoot is now a fixed few pixels. Four votes in 7.5 seconds is too busy: the re-shot clip should have three. |
| 4 | `preview/feel/lamp-grid.html` | `preview/feel/lamp-grid-strip.png` | Real clips. Works for Wren, close to nothing for the two dark clips without an accent floor. Cheap: 0.05 to 0.07 ms a frame of script in headless Chromium (software drawing, so the canvas blur cost is not in that number and must be measured on a real GPU). |

## Storyboards (proposals for a later demo-kit job)

demo-kit is read only for me and set aside for now, so these are proposals.
All three follow one rule the cards depend on: the point lands inside five seconds, the poster is the payoff frame, and nothing blanks.
The card would need five or so cue times per clip. demo-kit already logs every press with its time in `take.json`, so a later job could write `out/desktop-cues.json` at render. Until then the cues are a few hand-written numbers in `data/projects.tsx`.

### Wren: "ask, and it answers as it writes, then keep it"

Where it plays: a 548px pane at 3:2 (desktop), 344px on a phone. About 14s, loops.
Build: the live app, guest, `colorScheme: 'light'` (or dark, see questions). Same fixture as today (`fixtures/wren/answer-ebike.json`).
`displayWidth: 548`, so the 15px answer text needs about 2.2x to show at 14px.

| # | Time | On screen (action) | Cursor | Camera (target, zoom) | Hold |
| --- | --- | --- | --- | --- | --- |
| 1 | 0-1.2 | the welcome screen and its three suggestions | rests right of the suggestions | wide on the chat column, 1.2x | 1.2 s |
| 2 | 1.2-2.6 | the e-bike suggestion is pressed | glides to it, dwell, press, ripple | eases to the suggestions, emphasised press | press |
| 3 | 2.6-5.0 | the question appears, the answer streams | rests aside, clear of the answer | follows the answer as it grows | 2.4 s |
| 4 | 5.0-9.0 | the first three points: motor, battery, brakes | rests | reads the points, about 2.2x | 4 s |
| 5 | 9.0-11.5 | "Save to memory" under the answer is pressed, and its confirmation shows | glides down, dwell, press, ripple | pans down at the same zoom to the action row | press + 1.5 s |
| 6 | end | the full answer | rests | pulls back to the opening framing | 1.0 s |

Notes: today's take already covers rows 1 to 4, so a first step is a re-render at `displayWidth: 548` with the opening wait cut from 2.5s to 1.2s, with no new take.
Row 5 is the open part: the button is visible to a guest in today's clip, but memory is a signed-in feature, so pressing it as a guest probably asks for sign-in. It needs a signed-in fixture session, or it is dropped and the clip ends at row 4.
Poster: row 4.

### NetTrailers: "describe a mood, get a named row"

Where it plays: the full card width (1,120px), cropped to 21:9 from the top, 16:9 on a phone. About 13s, loops.
Build: the live app, guest, dark.
Setup, off camera: the welcome dialog marked as seen; the hero pinned to one title (it rotates and moves the mood box); the Smart Search reply replayed from one genuine capture; posters served from a HAR, so there is no live network and no spinner frames.
`displayWidth: 1120`.

| # | Time | On screen (action) | Cursor | Camera (target, zoom) | Hold |
| --- | --- | --- | --- | --- | --- |
| 1 | 0-1.0 | the home page: the hero and the mood box, "Describe a mood" | rests right of the mood box | wide on the hero's lower half with the box in the top 60% of the frame, 1.25x | 1.0 s |
| 2 | 1.0-3.4 | the box is clicked and "a rainy Sunday heist with a twist" is typed | glides to the box, press, then rests at its right end | eases to the box with its example chips, 1.6x | typing |
| 3 | 3.4-4.0 | the search button is pressed | glides to it, dwell, press, ripple | still from 300 ms before to 300 ms after | press |
| 4 | cut | the page change and Gemini's wait | none | `take.cut()` | none |
| 5 | 4.0-6.5 | "Smart Search. Searching for: a rainy Sunday heist with a twist", then the row name "Plot Twists & Bad Boys" | rests right of the row name | result framing on the title band and the row name, 1.3x | 2.5 s |
| 6 | 6.5-11 | the first four posters: Knives Out, The Sting, Ocean's Eleven, Logan Lucky | glides onto the first poster and rests | pans down at the same zoom until the posters fill the lower half | 4 s |
| 7 | end | the named row and its posters | rests | eases back to the row 5 framing | 1.0 s |

Notes: the take changes page, so the end cannot pull back to the opening framing and the loop seam cannot match. Either the seam dips through the app's own black for 400 ms, or the clip starts on the results page and never shows the home page. I prefer the dip: typing the mood is the point.
Nothing may sit lower than 69% of the frame, because the card crops from the top.
Poster: row 6, never row 1.
A "reasons" clip is a different take: seed five liked titles, open "For you", and hold on one pick's reason. I have not seen that screen, so I have not written its table. If the card's line about reasons stays, that clip belongs on the Full story page.

### Portfolio Rank: "pick the better one, and the ranking moves"

Where it plays: a 470px pane at 4:3 (desktop), 344px on a phone. About 10s, loops.
Build: the live app, practice mode, `colorScheme: 'dark'`.
Setup, off camera: three fixed matchups replayed; every screenshot served from a HAR and decoded before the take, so no pane is ever empty.
`displayWidth: 470`. The clip's small text will not be readable at this size, and it does not need to be: the ladder and the readout carry it.

| # | Time | On screen (action) | Cursor | Camera (target, zoom) | Hold |
| --- | --- | --- | --- | --- | --- |
| 1 | 0-1.4 | "Which portfolio is better?" over the first pair | rests under the pair, between the two | wide on the heading and the pair, 1.3x | 1.4 s |
| 2 | 1.4-3.4 | the left one is picked: its gold outline, "Your pick", and the "wins, +16" line | glides to the left pane, dwell, press, ripple | still through the press, then holds on the pair | press + 1.2 s |
| 3 | 3.4-6.0 | the second pair arrives, the right one is picked | glides across, dwell, press, ripple | the same framing, no move | press + 1.2 s |
| 4 | 6.0-8.6 | the third pair arrives, the left one is picked | glides back, dwell, press, ripple | the same framing, no move | press + 1.2 s |
| 5 | end | the third result | rests under the pair | the opening framing (it never left it) | 1.0 s |

Notes: one page and one framing, so the loop seam matches by itself.
Three votes about 2.4s apart, not four at 1.5s: the ladder's spring needs about a second of quiet after each.
The take should log each pick's two names and their scores before and after, so the card's ladder is read from the take.
Poster: row 2, after the pick.

## What each pick costs

| Piece | Code, gzipped (estimate) | Assets | Risk |
| --- | --- | --- | --- |
| Three arrangements of one card | about 2 KB of markup and CSS | none | low |
| The readout and its cue clock (one `requestVideoFrameCallback` or `timeupdate` reader, shared) | about 2 KB | 5 or so numbers per clip | low. It must stay in step when the tab sleeps or the clip is paused |
| "Only the card in focus plays, from its first beat" | under 1 KB, on top of `ProjectClip` | none | low. Changes when a clip loads: still nothing before the section is near |
| Wren: summary stream and the perched mark | about 1.5 KB | none (`WrenMark` exists) | low |
| NetTrailers: letterbox strip | CSS only | none | low for the card. The clip is the work |
| Portfolio Rank: ladder and spring | about 2 KB | none | low to medium |
| Lamps layer (stretch) | about 3 KB, canvas 2D | none | medium, and it depends on lane A |

Total for the safe pick: about 9 KB gzipped, all loaded with the section, none on first paint, no WebGL context used.
First-load JavaScript should not grow: the new parts load by dynamic import when the section nears the screen, as the clip does now.
Layout shift stays at zero: the readout, the ladder and the summary all hold their final size from the first paint.
These are estimates from the sketches, not measurements.

Safe pick: board 1 with the readout, the three arrangements, the Wren summary stream and the NetTrailers strip.
Stretch: the Portfolio Rank ladder on a spring, then the lamps layer.

## What I need from lane A's effects language

I designed against the existing theme, and my safe pick needs nothing from lane A.
For the stretch and for the section to belong to the page:

1. The grid. Does the lit grid continue behind Projects, or stay in the hero? Its cell size (52px today) and origin, so anything I light lines up with it.
2. A way to hand it a light: "this box, this colour or this tiny canvas, this strength". If the runtime can tint cells from a source, I use that and drop my own canvas.
3. One clock for the page: which section is in view, tab hidden, reduced motion, and the quality step-down. I would hang "the card in focus" on it, not build a second one.
4. The spring and the easing they use, with durations, so the ladder moves like the rest of the page.
5. The glow recipe for the portrait ring, so the clip frames glow in the same family.
6. A rule for accent colours next to the cyan and blue light: how strong a warm tint may be beside body copy.
7. Their word that they hold the page's one WebGL context. I do not need it.

## The hand-off into the n8builds teaser

The teaser itself is out of scope and unchanged.
Portfolio Rank is the last card, with its clip on the right, so the eye leaves the section at the bottom left, where the teaser's n8 mark sits.
If the lamps layer is built, the grid's tint cools from gold back to the page's cyan in the gap before the teaser.
The gap before the teaser stays what it is today.

## What did not work, plainly

- Lamps on the grid is weaker than I hoped. It is a real effect for one product of three.
- My first Wren stream left the copy blank for 3.6 seconds.
- My first ladder spring threw a row out of the ladder.
- The pick makes each phone card taller, not shorter. The desktop saving is 19% of the cards' height, not the large cut I first wrote on the board.
- The NetTrailers card cannot be judged for real: its clip does not exist, and its colour is undecided.
- I answered "how do three cards stop being one template" with arrangement and one gesture each. It is a step up in craft, but it is not a shader showpiece. In this lane the clips are the show, and I chose not to put an effect in front of them.

## Could not do, and caveats

- I did not run `npm ci`: `node_modules` was already installed in the worktree and the dev server started cleanly.
- I used one of NetTrailers' ten daily guest AI searches to see what Smart Search returns.
- Frame cost of the lamps layer is only measured in headless Chromium, which draws in software.
- The byte costs are estimates.
- Two guard blocks, both about method (a redirect to a path built from a variable, and a shell heredoc holding JavaScript backticks). I used a background task and the Edit tool instead.

## Questions only Nathan can answer

1. NetTrailers' colour: the live app is amber and orange now, the card is red. Should the card follow the app? If yes, it sits very close to Portfolio Rank's gold.
2. Does NetTrailers show a reason on Smart Search picks? If not, should the card's "every pick says why it surfaced" change, or should the clip show "For you"?
3. Wren's clip: keep it cream (tamed by the smaller pane), or shoot it in Wren's dark theme?
4. Is the Wren summary arriving word by word a yes or a no?
5. May the three cards have three arrangements, or must they stay one shape? If one shape, the readout alone still goes on today's card.
6. Portfolio Rank's top ten looked alphabetical on its home page today. Intended?

## Files

- This file: `preview/STAGE1.md`
- Boards: `preview/concepts/s1-own-voice.png`, `s2-lamps.png`, `s3-one-wall.png`, `p1-wren.png`, `p2-nettrailers.png`, `p3-portfoliorank.png`
- The mock behind them: `preview/concepts/src/mock.html` (`?v=s1|s2|s3&st=rest|mid|reduced&only=wren|nt|pr`)
- Feel tests: `preview/feel/wren-voice.html`, `nettrailers-mood.html`, `portfoliorank-ladder.html`, `lamp-grid.html`, each with `-strip.png`
- What the site looks like today: `preview/look/`
- Tools: `preview/tools/boards.mjs`, `strips.mjs`, `look.mjs`, `peek-live.mjs` (run with `node` from the worktree)
