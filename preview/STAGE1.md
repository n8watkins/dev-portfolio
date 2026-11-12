# Stage 1: the bento pieces (lane C)

Model: Fable 5.2 (`claude-fable-5-2`).
Date: 2026-11-11.
Branch `preview/toys`, worktree `~/n8builds/worktrees/pf-toys`.
This stage is design only: no site code was written, nothing was baked, Blender was not used.

## Recommendation in three lines

1. Map: build board B (one place at a time, never the same place) on the lit-grid country, with the tap as the open invitation; the bold relief version is the stretch on top of it. Board A is dropped (owner, 2026-11-11).
2. Dino: build board 1 (weight) first, then lay board 2 (the round changes the room) on top without the tile dimming unless Nathan wants it.
3. About: build the Los Angeles sky only if a clean matte of the portrait can be baked; otherwise leave About alone, because a bad matte is worse than no effect.

## How far each piece got

| Piece | Ideas | Boards | Feel tests | State |
| --- | --- | --- | --- | --- |
| Map | 8 | 3 | 1 runnable sketch (three modes), 4 strips | Complete for stage 1. This got most of the time. |
| Dino | 10 | 2 | 1 runnable sketch (three modes), 3 strips | Complete for stage 1, on a stand-in for the game (see limits). |
| About | 9 | 1 | 1 runnable sketch, 2 strips | Complete for stage 1, with a rough mask that shows a halo. |

## What I saw

I read the code first, then watched the page in the dev server at 1440x900 and 390x844.

### Map

- The backdrop `public/bento/globe.jpeg` (238 KB) is a generated picture, and its geography is wrong in places: the state lines are invented and the west is smeared.
- The three arcs do not land on places.
  At 1440 wide their end dots sit in the Idaho panhandle, in the Gulf of Mexico off Louisiana and in the Atlantic east of the Carolinas.
  At 390 wide the third dot is in the open Atlantic.
- The end dots are SVG markers, so they show all the time while their arcs draw and erase, which leaves three dots hanging on their own for part of every loop.
  That is the "shortlist of three" in the brief, and it is worse than a shortlist because the three are not anywhere.
- The arcs are purple and the dots magenta, off the palette.
- The fake dashboard in the corner is unreadable, as listed.
- `MapAnimations.tsx` carries nine hand-set path lists and `MapDetails.tsx` carries nine sets of offsets for the pin.
- The map is the only thing on the home page that loads gsap.
  Replacing it removes gsap from the home page (it stays for `data/projects.tsx` if that still needs it).
- The title is in the system font, as listed (`font-sans`).
- What works and is kept: it moves, his face is on it, it says Los Angeles.

### Dino

- `DinoGame.tsx` writes transforms straight to the DOM from one `requestAnimationFrame` loop and measures the marquee tiles with `getBoundingClientRect` every frame.
  It treats any jump in a tile's position as a re-layout.
  So the one hard rule for effects is: never move, scale or resize a tile or a track.
- The sprite is 16x14 at 2 screen pixels per sprite pixel, drawn as SVG paths.
- Today nothing answers the dino's actions except the dino itself: no dust, no shadow, no landing, and a catch changes the colour and shows a word but has no hit.
- The backflip rotates smoothly, which is the one place the sprite leaves its pixel grid today.
- The pixel font has no digits.
- The game has clear events to hang effects on (take-off, landing, catch, pace, the last five seconds, the end of a round), and they already exist as state changes, so effects can listen without touching the rules.
- Under reduced motion `DinoEasterEgg.tsx` renders no layer and imports nothing.
  Effects inside the game chunk inherit that for free.

### About

- Confirmed: at 1440x900 the hero rotator and the About card can show the same watercolor in one screen.
- The watercolor has a painted outdoor sky behind him.
  That is the material the About idea uses.
- The photo (`portrait.jpg`) and the watercolor are different pictures: different crop, a suit and tie against an open collar.
  This killed one idea (below).

## The map

### Ideas

1. Range rings: a wave from LA lights the whole country.
2. One place at a time: arcs to a different place every time, from a data list, leaving traces.
3. To you: the arc lands on the visitor's own city.
4. Tap to send him: the visitor taps a spot and the arc goes there.
5. A pixel moving van that drives from LA to random places.
6. A rotating dot globe centred on LA.
7. A departure board ("LAX to ...") instead of a map.
8. Real night lights: cities as brighter cells, sized by population.

### What died and why

- 5, the moving van: fails Quiet and the supporting-cast rule.
  It would put a second pixel toy beside the dino and pull the eye from the projects.
- 6, the dot globe: fails Swap.
  A spinning dot globe is on a great many product sites.
- 7, the departure board: fails the brief.
  It drops the map, his face and the motion that already work.
- 4 and 8 did not die; they merged.
  4 became the interaction of board B, and 8 became the base that all three boards share.

### The shared base (all three boards)

- The picture is replaced by the site's own lit grid in the shape of the country: small square cells, brighter cells for cities, a faint grid under everything.
- The outline is real: Natural Earth (public domain), projected with the usual US conic projection.
  In the sketch the outline is rasterised in the browser; in stage 2 a script under `scripts/lab/` bakes it to a bit mask of about 1 KB.
- One layout rule replaces the nine hand-set sets: fit the lower 48 to the card's width, centre them above the title, and let Canada and Mexico (dimmer cells) fill whatever shape is left.
  Los Angeles, the pin, the label and every arc come from the same projection, so nothing is placed by hand at any size.
- A small monospace caption says the job outright: `LOS ANGELES → ANYWHERE`.
- The pin keeps his headshot and sits over the Pacific with a short leader to the LA cell, so it covers no land.
- Places are a plain data list.
  The sketch uses 60 from Natural Earth; any list works.

### Board A: range rings (dropped by the owner, 2026-11-11)

Board: `preview/concepts/map-a.png`.
Strip: `preview/feel/strip-map-a.png`.

A ring leaves LA every 4.8 seconds and lights each cell as it passes; the caption counts the miles and ends on ANYWHERE.
Objection: it reads as a radar, not as someone moving.
Answer: true, which is why it is the safe pick and not the recommendation.
In the sketch the wavefront is also too thick; it would be thinned in a build.

### Board B: one place at a time (recommended)

Board: `preview/concepts/map-b.png`.
Strips: `preview/feel/strip-map-b.png`, `preview/feel/strip-map-b-tap.png`.

An arc leaves LA for a different city every 2.3 seconds, names it for two seconds with its distance, and fades to a faint trace.
Sixteen traces are kept, so the card settles into a fan across the whole country with one bright arc.
A tap anywhere sends the next arc there and names the nearest city.
The reduced-motion still is the fan with no labels.
Objection: one named city at a time is still a shortlist of one.
Answer: the name lasts two seconds and never repeats in a row; what stays is the unnamed fan and the caption.
If it still reads as a list in the build, the labels drop to distance only.
Known flaw in the sketch: a nearby city (San Francisco, Phoenix) puts its label beside the pin.
The build needs a minimum distance of about 500 miles for auto arcs, or a smarter label slot.

### Board C: to you (stretch, needs Nathan's answer)

Board: `preview/concepts/map-c.png`.
Strip: `preview/feel/strip-map-c.png`.

Board B plus one arc that stays: from LA to the visitor's city.
It has the strongest job of the three: "he would move to where I am".
It needs the visitor's city, which Cloudflare gives the site for free with each request, with no third party and nothing stored.
Objection: a site that says where you are can feel creepy, and a wrong city (VPN) looks broken.
Answer: that is a real risk and it is Nathan's call.
It cannot be previewed in local dev (no Cloudflare data there), so stage 2 could only show it with a simulated city.

### Map pick

Recommended: B.
Safe: B itself (A was dropped by the owner; if B's labels crowd the card they fall back to distance only).
Stretch: C on top of B, only with a yes from Nathan.

## Fixes after the owner's first look (2026-11-11)

- The bold map was broken when it ran live: a nearly black card with a few lit specks.
  Cause: the frame's clear ran while depth writes were still switched off by the previous frame's glow pass, and a WebGL clear obeys that switch, so the depth buffer was never cleared after the first frame and almost every column failed the depth test against stale depth.
  A frozen frame is a first frame, so every board and strip looked right, and I had only checked frozen frames.
  That was my miss: one early live capture did look dark and I put it down to slow software drawing.
  Fix: depth writes are switched on before the clear (one line in `preview/feel/map-bold.html`).
- Both map sketches are now checked running live, not frozen: six frames over 20 seconds at each card size, with a real click at 13 seconds.
  Contact sheets: `preview/feel/live/bold-desktop-sheet.png`, `bold-phone-sheet.png`, `mapb-desktop-sheet.png`, `mapb-phone-sheet.png` (single frames beside them).
  The country reads as the United States in all 24 frames.
  Map B had no live bug.
- Map A (range rings) is dropped; the owner found it less interesting.
  Its board and strip stay in the folder as history only.
- The tap is now the open invitation in map B and in the bold map: a small pill, "Click the map" or "Tap the map" by device, with a pulsing dot, that goes away for good after the first tap.
- Auto arcs now only go to places more than 500 miles away, which ends the label sitting on the pin.
- Still rough: a label can touch the pin on the phone card when the place is in the Midwest, and in the bold sketch an older label can sit near a tapped one for a moment.

### Second round, after the owner tried both sketches live (2026-11-11)

Applied to map B and to the bold map, through one shared sketch file (`preview/feel/map-interact.js`):

- Hover is the main interaction on desktop.
  The nearest place lights at once, its name and distance show, and a faint dashed line previews the trip.
  In the bold map the columns under the pointer also rise and catch their own light.
  Hover alone fires nothing.
- A click commits: the arc is already moving on its first frame and lands in 0.62 seconds.
- No spamming.
  While an arc flies, one more click is remembered (the latest wins) and flies when the current arc lands; its place blinks so the click does not feel dropped.
  A run of clicks less than 0.4 seconds apart can never buy more than those two arcs, however long it goes on.
- On a phone a tap fires under the same rule, and a finger dragged sideways acts like hover and fires on release.
  A vertical swipe still scrolls the page and fires nothing.
- Left alone, the map sends its own arcs, slower and calmer (1.9 seconds in the air, one every 4.6 seconds).
  They stop the moment the visitor hovers or touches and come back after 6 quiet seconds.
- The bold map has one fixed camera, the higher view the owner chose; the scroll tilt and the slider are gone.
- The bold map now draws Canada, Mexico and the islands dim and low, fading into the sea at the edge of the data, so the country sits in the world.
- One label at a time in both maps, placed by trying eight spots round the place and taking the first that is inside the card and clear of the pin, the Los Angeles chip and the hint.
- The sketches now run on real time.
  Before, a slow device ran in slow motion (the clock was capped at 50 ms a frame), which the software-drawn bold map showed up at once.

Checked live, not frozen, at both card sizes, with real mouse and touch input: `preview/feel/live/bold-desktop-interact-sheet.png`, `bold-phone-interact-sheet.png`, `mapb-desktop-interact-sheet.png`, `mapb-phone-interact-sheet.png` (ten labelled frames each; single frames beside them).
The burst of ten launched exactly two arcs in all four runs.
On map B the ten went in 25 ms apart (about 270 ms in all).
On the bold map they were sent within one frame, because software WebGL on a loaded machine starved the page's timers (a 25 ms timer took about 500 ms); that is a limit of the test machine, not of the rule.

What still feels wrong to me:

- Hover only reaches listed places (about 70), so pointing at empty country snaps some way off.
  A longer list fixes it; it is data.
- I have still not seen the bold map move at full frame rate; every look was software-drawn, a few frames a second.
  "Instant" hover is true in the code path (the next frame) but I cannot vouch for the feel.
- Map B has no landing wave, only a lit cell, so next to the bold map its landing is flat.
- A resting mouse keeps its hover label up for as long as it rests, which can hide a landing label.
- The earlier frame-time figures were taken before these changes; the scene is the same size, so I did not re-measure.

### Third round: the bold map is the main one (2026-11-11)

The owner prefers the bold map; map B stays only as its fallback (and still runs on the same shared interaction and the same place list).
Changes to the bold map:

- The landing no longer reads as an attack.
  The expanding ring, the landing flash and the bright ball at the head of the arc are gone, on the map's own arcs and on clicked ones.
  An arc is now a travelling line of light, brightest at its leading end, with only a soft light on the ground under it.
  An arrival is a town lighting up: a small marker settles onto the place, a warm light comes on, the columns under it rise a little, and it all holds for about ten seconds before settling.
  Nothing spreads and nothing flashes.
  The warm tone (a pale gold) is the one colour here that is off the navy and cyan palette; it is small, and it is a question for the effects language.
- The line to the visitor is the main one.
  It leaves first, lands, and stays for good: steadier and a little brighter than the rest, with a label such as "You · near Austin · 1,230 mi" and its own small warm marker.
  The other arcs wait until it has landed, then come and go behind it; hover and click work as before and never remove it.
  On the site the area would come from Cloudflare's per-request data (city level, from the connection, no permission prompt, nothing stored).
  In the sketch it is `?you=Austin` (the default, so the plain link works), any US place on the list, `none`, or one of a few places abroad.
- The cases:
  - No location: no "you" line; the other arcs carry the card.
  - In or within about 120 miles of Los Angeles: no arc; a line under the Los Angeles label reads "You · near Los Angeles · you're here too".
  - Abroad but on the map (Toronto, Mexico City): the line lands there, on the dimmed land.
  - Abroad and off the map (London, Tokyo): the line heads that way, fades out at the edge of the card, and the label gives the distance with an arrow.
    Whether the map should speak to visitors abroad at all is the owner's decision; this is what I would do.
- The hover gap is closed with data: 679 named places in the lower 48 (Natural Earth's fuller list) instead of about 70.
  Hover answers with the nearest named place within a short reach (about 6% of the card's width), a larger place winning over a hamlet a few pixels nearer, and nothing answers beyond that reach (the sea, far Canada).
  Only the larger places are drawn as lights, and the map's own arcs only go to larger places.

Checked live at both card sizes, in real time with real mouse and touch input: `preview/feel/live/bold-you-desktop-sheet.png` (12 frames), `bold-you-phone-sheet.png` (9 frames), `bold-cases-desktop-sheet.png` and `bold-cases-phone-sheet.png` (the four other location cases at 3.5 and 9 seconds).
The country reads as the United States in every frame, the line to you is present from about 2 seconds to the end, hover over empty Nevada and the plains named a nearby town, and hover over the Pacific named nothing.

What still feels wrong to me:

- The arrival may now be too quiet at card size: a warm dot and a slight rise.
  It is calm, as asked, but on a phone it is easy to miss; I would tune it on a real screen, not in software frames.
- With the line to you always lit, the hint, the "you" label, the Los Angeles label and a place label can all be on the card at once.
  It holds on the desktop card and is tight on the phone card.
- The caption still reads `LOS ANGELES → ANYWHERE`; with a "you" line it could read `LOS ANGELES → YOU, OR ANYWHERE`, which I have not tried.
- The direction of an off-map line is only roughly right (the projection is built for the US, not for bearings to London or Tokyo).
- Town names repeat across the country (there is a London in Kentucky), which can confuse next to "near London".
  The build should show the state.
- Cloudflare's city can be wrong or coarse, and a VPN gives another city; "near" softens it but does not fix it.
- I have still only seen the bold map in software-drawn frames.

### Fourth round: nothing is fired (2026-11-11)

The owner's point: launching lines at a map of a country on a click reads as an attack however gentle the landing is.
So the earlier rounds' click, tap, queue and hint are gone, and what follows replaces them.

- Nothing is clickable.
  A click or a tap launches nothing; the "Point, then click" pill and the click queue are removed.
- The map traces its own routes, one at a time.
  A route is a line drawn from Los Angeles over 3.6 seconds with a very soft ease at both ends, so it never seems to leave or to hit.
  It lies low over the land, like a line on a map, where before it bowed up like something thrown.
  It has no bright head.
  On arrival a small marker eases up from the place and a soft light comes on over two seconds, the columns under it rising a little.
  It holds for 4.5 seconds, fades over 2.5, and the next route starts 1.6 seconds after that: about 12 seconds from one route to the next.
- Hover, or a finger resting or dragging on a phone, is information only.
  The nearest named place within a short reach lights softly over a quarter of a second and shows its name, state and distance ("Lincoln, NE · 1,270 mi"); a faint line to it fades in along its whole length at once.
  While the visitor is looking no new route starts, and routes resume 3 seconds after they stop; a route already being drawn simply finishes.
  On a phone the label lingers about 2 seconds after the finger lifts.
- The line to the visitor is drawn the same slow way, 0.8 seconds after the card appears, then held for good; the other routes wait until it has settled.
  It is shown only for a visitor inside the United States.
  With no location, or abroad, there is no "you" line and the other routes carry the card.
  The off-map arrow and the Canada and Mexico landings are removed.
  Within about 120 miles of Los Angeles: no line, and "You · near Los Angeles, CA · you're here too" under the Los Angeles label.
- All light is the site's own cyan and white; the pale gold is gone, from the arrival and from the "you" label.
  Every brightness on the card now ramps: the slowest takes two seconds, the quickest (the hover light) a quarter of a second.
- Place names carry their state ("London, KY").
- The caption is `LOS ANGELES · OPEN TO ANYWHERE`: no arrow, since nothing is being sent.
- The 2D fallback (`preview/feel/map-feel.html`) follows the same rules through the same shared file.

I watched it live for thirty seconds at both card sizes, a frame every one to two seconds, with a hover (or a resting and dragging finger) and ten clicks or taps in the middle: `preview/feel/live/bold-routes-desktop-sheet.png` (19 frames) and `bold-routes-phone-sheet.png` (19 frames), and the location cases in `bold-cases-desktop-sheet.png` and `bold-cases-phone-sheet.png`.
No route started while the visitor was looking or clicking, and the ten clicks launched nothing.
The older captures in that folder show behaviour that no longer exists and are kept only as history.

My honest answer to "could any moment read as a strike, a launch or a blast?":

- I changed two things after looking: the routes were still tall arcs, which is the shape of something thrown, so they now lie low; and the hover light came on brightest of anything on the card, so it is smaller and dimmer.
- In the frames I looked at, nothing else does.
  One thing still could on a different reading: every line starts from the same point, so over a minute the map shows lines leaving Los Angeles for many places.
  They are slow, low and one at a time, and the card's title says why, but it is the one shape I cannot remove without removing the idea.

What still feels wrong to me:

- The card is now quiet, perhaps too quiet for "the cooler map": for seconds at a time the only things on it are the relief, the lights and the line to you.
  If it feels thin on a real screen I would let two routes overlap gently before I would make anything faster.
- With no location the card is empty of lines for the first second and between routes.
- The arrival is small at phone size.
- The place data has quirks (it files Kansas City under Kansas); the build needs a checked list.
- I have still only seen the bold map in software-drawn frames, so "slow and smooth" is true of the timings, not yet of a real screen.

### Fifth round: a route nearly always in progress (2026-11-11)

The owner confirmed the direction (no clicking, the map's own routes to random places with their distances, the visitor's place first when known) and wants to see it moving to places.
A tuning pass only; no single movement was made faster.

- Timings now: 3.6 seconds to draw (unchanged), 2 seconds for the arrival light to come up (unchanged), held 3 seconds (was 4.5), faded over 2.2 seconds (was 2.5).
  The next route starts to draw as the last one starts to fade, so there is a new route every 6.6 seconds, a line is being drawn for more than half of the time, and never more than two routes are on the card.
  The 1.6 second pause with nothing happening is gone.
- Each route names its place, state and distance as it arrives, and keeps the label until it is half faded, so someone just watching sees a run of places: in the live run, Miami, FL, then Minneapolis, MN, then Baltimore, MD, then New Orleans, LA.
- Destinations come from a checked list of 52 metros (`window.ROUTE_PLACES` in `preview/feel/map-interact.js`): one entry per metro, hand-checked names and states, every part of the country represented.
  The list is shuffled, the next place is never near the last one (at least a fifth of the card away), and it is never the visitor's own place.
  Kansas City is the Missouri one; the Kansas-side entry is also removed from what hover can name.
- The line to the visitor is still drawn first when the location is known and inside the United States, and stays; the first other route starts 1.2 seconds after it lands.
- Clicks and taps still do nothing; hover still shows a place's name, state and distance, and no new route starts while the visitor is looking.

Watched live for thirty seconds again at both sizes, same question: `preview/feel/live/bold-routes-desktop-sheet.png` and `bold-routes-phone-sheet.png` (19 frames each), cases in `bold-cases-desktop-sheet.png` and `bold-cases-phone-sheet.png`.
Nothing in those frames reads to me as a launch or a strike, and nothing moves fast: the quickest change on the card is still the hover light, a quarter of a second.
The same caveat holds: all lines start from Los Angeles, and I have only seen software-drawn frames.

### Sixth round: a steady flow (2026-11-11)

The owner wants it much livelier: a new route about every second to second and a half, each fading out after it arrives.
This replaces the fifth round's "never more than two on the card".

- A new route starts every 1.2 seconds.
  The interval is one constant (`EVERY` in `preview/feel/map-interact.js`), and the sketch takes `&every=1.0` or `&every=1.5` to try others.
- Each route is a thin, low line drawn over 2.4 seconds with a soft ease (it was 3.6), with no bright head.
  A small soft cyan light comes up over one second where it arrives, with the columns rising a little; it holds 1.6 seconds and fades over 2.
  A route lives 6 seconds, so five are on the card at once, each at a different stage: two being drawn, the rest arrived or fading.
- I tried 1.0, 1.2 and 1.5 seconds (`preview/feel/strip-map-bold-every.png`).
  At 1.0 there are six routes and the first inch out of Los Angeles, where every route overlaps the line to you, starts to look like a bundle.
  At 1.5 there are four, and it is the calmest, but there are moments with only one line being drawn.
  1.2 gives five and always has a line in progress, so I settled on it; 1.5 is the fallback if 1.2 feels busy on a real screen.
- Against reading as an attack at this rate: thin lines, low over the land, no heads, no flashes, no rings, a fixed interval so two never start in the same frame, and destinations from the checked list, shuffled, never near the last one and never a place that already has a live route.
- Labels: one at a time.
  I chose "one arrival, held": an arrival takes the label and keeps it for about 2.6 seconds (it is gone before its own route has faded), then the label moves to the next fresh arrival, so roughly one arrival in three is named.
  A label that changed with every arrival (every 1.2 seconds, somewhere else on the card each time) could not be read and was the busiest thing on the card.
  Hovering a place takes the label over.
- The line to the visitor is still drawn first (3.6 seconds, unchanged), stays for good, and is the brightest and widest line on the card; the routes are thinner and dimmer and all of them fade.
- Clicks and taps still do nothing.
  Hover still shows a place's name, state and distance; the flow now carries on underneath it, because stopping a steady flow the moment the pointer moved felt abrupt.

Watched live for thirty seconds at both sizes: `preview/feel/live/bold-routes-desktop-sheet.png` and `bold-routes-phone-sheet.png` (19 frames each), cases in `bold-cases-desktop-sheet.png` and `bold-cases-phone-sheet.png`.
From 10 seconds on, five routes were on the card in every frame at both sizes, and 22 routes started in 30 seconds.

My honest judgement: alive and calm, not busy, in these frames.
The lines are faint enough that the map still reads as a map and the line to you still stands out.
Two reservations: five lines fanning out of one point is closer to the picture he disliked than one slow route was, and only the thinness, the low arcs and the fading keep it on the right side; and near Los Angeles the routes bunch up over the line to you.
As before, I have only seen software-drawn frames, so I cannot vouch for how smooth it feels.

### Seventh round: the owner's own settings (2026-11-11)

The owner tried the speeds himself and chose: a new route every 0.5 seconds, and a slightly faster line to the visitor.

- `EVERY` is now 0.5 seconds by default, in the bold map and the 2D fallback.
  Nothing else about a route was retuned: 2.4 seconds to draw, 1.6 held, 2 to fade, the same thickness and brightness.
  A route lives 6 seconds, so twelve are alive at once; the live run held twelve in every frame from 10 seconds on, at both sizes, and started 54 routes in 30 seconds.
- The line to the visitor now draws in 2 seconds (it was 3.6), with the same soft ease; it is still the brightest and widest line and is held for good.
  The first other route starts 0.6 seconds after it lands.
- What I checked at this rate, and what broke:
  - One thing would have broken and is fixed: the shader kept the last four arrivals for the gentle rise of the columns, and at this rate about seven are up at once, so the oldest would have dropped in a single frame.
    It now keeps eight.
  - Cost: the JavaScript side of a frame with twelve routes alive measured 0.7 to 1.3 ms, and 4.0 ms with the CPU slowed 4x.
    That is software-drawn headless Chromium again, so only the JavaScript figure means anything; the GPU side is unmeasured, and the extra work is about 2,600 more ribbon vertices a frame, which is small.
  - Labels: still one at a time, held about 2.6 seconds, so about one arrival in five is named now; readable in the live frames.
  - The hover label still wins over the arrival label, and the flow carries on underneath.
  - Spread: with twelve alive out of a list of 52, the "not near the last one, not already live" rule still found a place every time.
  - On a slow device at most one route starts per frame, so the rate drops instead of two starting together.
- The fifth and sixth rounds' intervals (6.6 and 1.2 seconds) are history; `&every=1.0` or `&every=1.5` still shows the slower flows (`preview/feel/strip-map-bold-every.png`).

Watched live for thirty seconds at both sizes at the new default: `preview/feel/live/bold-routes-desktop-sheet.png` and `bold-routes-phone-sheet.png` (19 frames each), cases in `bold-cases-desktop-sheet.png` and `bold-cases-phone-sheet.png`.
It reads as a soft, steady fan, denser near Los Angeles than anywhere else, with the line to you still clearly the brightest.
My earlier reservation stands and is larger at this rate: a dozen lines out of one point is the shape he first disliked, kept gentle only by thin lines, low arcs, no heads and fading.
He chose this rate with his own eyes on a real screen, which I have not had.

## Bold option (map only, added on request)

Board: `preview/concepts/map-bold.png`.
Feel test: `preview/feel/map-bold.html` (real WebGL2, hand-written, no library; add `&stats=1` for frame times).
Strips: `preview/feel/strip-map-bold.png` (hover, click, land, one remembered click), `preview/feel/strip-map-bold-phone.png`, `preview/feel/strip-map-bold-idle.png`.
Reduced-motion still: `preview/feel/still-map-bold-reduced-motion.png`.

### What it is

Map B's idea, unchanged: Los Angeles to anywhere, one place at a time, the same caption, labels, pin and tap.
What changes is the ground.
Each grid cell becomes a column whose height is the real mean elevation of that cell, so the Sierra and the Rockies stand up and the plains lie flat.
The light is worked out in the shader:

- A low sun in the west, on Los Angeles' side, lights the west faces; the shadow each range throws east is worked out once per cell.
- Each arc's head is a point light, computed per pixel, so the columns under it brighten as it crosses the country.
- A landing lifts the columns in a ring that spreads and dies away (a small wave in the vertex shader), and the sea's grid catches the same light.
- His face rides the top of a pillar of light over the Los Angeles column.
- One fixed camera, the higher view the owner chose for the most context (the scroll-driven tilt was removed at his request); hovering lifts the columns under the pointer and puts a light on them.
- Distance fog fades Canada and Mexico into the card's navy.

It is not a globe and not a stock relief map: it is the site's lit grid cells, raised.

### The bake (described, not run)

A script under `scripts/lab/` reads public-domain elevation (NOAA ETOPO or USGS SRTM) and Natural Earth outlines, projects both with the same US conic projection, and writes one small RGBA texture, one texel per cell (96 x 82): height, land type, city light and the cast shadow.
About 15 KB.
No Blender.
For the sketch only, heights came from open elevation tiles through a throwaway script kept outside the repo (`preview/feel/relief-sketch.js`, 5.7 KB gzipped).

### Cost

- Code: about 9 KB gzipped (the whole sketch file, with its page and styles, is 10.5 KB gzipped).
- Assets: about 15 KB.
- That is far under the 60 KB and 300 KB allowance, and I do not ask for more.
  More bytes would buy finer terrain, and finer terrain would stop being the site's grid.
- It claims the page's one WebGL context while the card is on screen, and must hand it back to the hero and take it again cleanly.

### Frame times, and where they came from

- Everything I could measure was drawn in software: headless Chromium uses SwiftShader, on a machine that was under heavy load from other work (load average 18).
- In software: 128 ms per frame for the desktop card at pixel ratio 1, 424 ms at pixel ratio 2, 383 ms for the phone card at its 1.5 cap, 194 ms for the phone card with the CPU slowed 4x.
  These are worst-case and noisy; they mostly measure SwiftShader filling pixels with 4x anti-aliasing.
- The JavaScript side (camera, arcs, ribbons, buffer uploads) took 0.2 to 1.0 ms per frame, and 2.4 ms with the CPU slowed 4x.
- I have no number from a real GPU, and I will not guess one.
  The load is small by design: 4,564 instanced columns (about 110,000 vertices), three light sums per pixel, no ray marching, no post-processing.

### Where it could fail on a mid-range phone, and the fallback

- A phone with no usable GPU path (or a browser drawing WebGL in software) would behave like my numbers above: unusable.
  The budget rule catches it: 30 frames over 20 ms and it steps down (pixel ratio 1, then no anti-aliasing), and if that is not enough it becomes map B on a 2D canvas.
- The context handover with the hero is the real risk: two sections wanting the one context during a fast scroll.
- A lost context (tab switch, memory pressure) falls back to the still.
- Low-power mode halves the frame rate; the motion is slow enough to survive that.
- The fallback is not extra work: bold and map B share the projection, the place list, the timeline, the labels and the tap.
  Only the renderer differs, so building bold means building map B first.

### The strongest objection, and my verdict

Objection: at 450 pixels wide the mountains are a few pixels tall; is this depth, or map B with a tilt?
Answer: in stills the relief is subtle, and the east is flat because it is flat.
What earns it is in motion: the light crossing the columns and the wave after a landing.

Verdict: as a picture it beats map B, and it is the "cooler map" without leaving the site's language.
I would build map B first and bold on top of it as the stretch, and keep bold only if it holds 60 frames a second on a real mid-range phone and the context handover with the hero is clean; I have only seen it move in software, so that proof does not exist yet.

## The dino

### Ideas

1. Pixel dust: steps, take-offs, landings, skids.
2. Squash and stretch on the grid, by dropping or repeating a sprite row.
3. A catch that hits: white hit frames, a pixel burst, a "+1".
4. The tile lights where the dino lands (the site's lit cell).
5. Afterimages that grow with the dino's pace during a round.
6. Pixel stars behind the tiles, drifting at two depths.
7. An end to the round: "TIME!" in big pixels, confetti for a new best.
8. Screen shake on a hard landing.
9. A CRT shader over the panel.
10. A contact shadow that shrinks as the dino rises.

### What died and why

- 8, screen shake: fails Quiet.
  Shaking the panel shakes the tech names people are reading, and shaking only the dino means nothing.
- 9, the CRT shader: fails Swap (any retro site has one), blurs the tile names, and would spend the page's one WebGL context on a supporting piece.
- 6, always-on stars: fails Quiet as an always-on effect.
  It survived only inside a round (board 2).

### Board 1: weight (safe)

Board: `preview/concepts/dino-1.png`.
Strips: `preview/feel/strip-dino-1-landing.png`, `preview/feel/strip-dino-1-catch.png`.

Ideas 1, 2, 3, 4 and 10 as one kit.
Everything is drawn in 2px squares on one small 2D canvas over the panel and fades in steps, not smoothly, so it reads as the same game.
Objection: at real size these are a few pixels; will anyone notice?
Answer: not consciously.
Open the feel test, switch between "today" and "1: weight", and it feels heavier before you can say why.
Optional extra for Nathan to accept or refuse: snap the backflip to four quarter turns so the sprite never leaves its grid.
It changes how an existing move looks, so I have not assumed it.

### Board 2: the round changes the room (stretch)

Board: `preview/concepts/dino-2.png`.
Strip: `preview/feel/strip-dino-2-round.png`.

Ideas 5, 6 and 7, plus two more: each catch flashes the card's border in the dino's new colour, and the last five seconds turn rose with a dithered edge.
Outside a round the card is exactly as today.
Objection: for thirty seconds the stack is harder to read so a dino can show off.
Answer: it only happens after the visitor clicks the dino, and the dimming is the one part I would drop first.
Honest note: in the sketch the stars are sparse and small, and the rose edge is the weakest element; both need tuning in a build.

### Dino pick

Safe: board 1.
Stretch: board 2 on top of board 1.
Both boards show the same four moments, before and after: a hop, a landing, the catch, the last five seconds.

## About

### Ideas

1. The sky over Los Angeles: the painted sky takes the colour of the real LA sky right now, with the time under it.
2. The portrait paints itself from the real photo as the section scrolls in.
3. A draggable split between the photo and the watercolor.
4. The words "all in on AI" light up like grid cells.
5. A small inline timeline (three years of consulting, then Tech for Pros).
6. The portrait relit by a normal map as you scroll or move.
7. The intro typed out as if by an AI.
8. The dino walks out of the bento and onto the portrait frame.
9. A halo of grid cells round the portrait, one per day, lit by that day's shipped changes from the build log.

### What died and why

- 2, paints itself from the photo: the photo and the watercolor do not line up (different crop, different clothes), so it would read as a slideshow, and the hero rotator already cross-fades the same two pictures.
- 3, the split: fails Swap; it is a stock widget.
- 4 and 5: they say nothing new; 5 is content, not an effect.
- 6, relighting: fails Swap (works on any portrait) and Thumb (it wants a cursor).
- 7, typing: a cliché, and the whoami card already does a terminal.
- 8, the dino on the portrait: breaks the supporting-cast rule; the dino would spread across the page.
- 9, the build-log halo: the real build log card sits 300px below and says the same thing better.

### Board: the sky over Los Angeles

Board: `preview/concepts/about-1.png`.
Strips: `preview/feel/strip-about-day.png`, `preview/feel/strip-about-wash.png`.

Five washes by the LA clock: first light, daylight (the painting untouched), golden hour, dusk, after dark.
One line of monospace under the portrait: `LOS ANGELES · 5:12 PM · GOLDEN HOUR`.
When the section scrolls in, the wash spreads once across the paper with a grainy wet edge (1.6 seconds), then it is a still.
It also makes the About portrait a visibly different picture from the hero's, which softens the "same portrait twice" defect.
Objection: it is a tint; without the caption nobody would know, and at night it darkens his portrait.
Answer: the caption does half the work on purpose, and it is the useful half (where he is, what time it is for him).
What did not work in the sketch, said plainly: the halo round his head is my rough hand-set mask, and the night wash makes his face a little dull.
A real matte has to be baked and checked in stage 2, and night may need to stop at dusk.
This is why my recommendation for About is conditional.

## What each pick costs

All numbers are estimates until built.

| Pick | Code (gzipped) | Assets | WebGL | Removes | Risk |
| --- | --- | --- | --- | --- | --- |
| Map A (dropped) | about 3 KB | 1 KB mask | none (2D canvas) | 238 KB picture, gsap on the home page | Low |
| Map B | about 4 KB | 1 KB mask, 1 KB places | none | same | Low to medium (label placement) |
| Map C | B plus a tiny route | same | none | same | Medium (privacy, wrong city, not visible in dev) |
| Dino 1 | about 2.5 KB in the game's lazy chunk | none | none | nothing | Low |
| Dino 2 | about 2 KB more | none | none | nothing | Medium (dimming the stack, afterimages at 4x CPU slowdown) |
| About | about 1.5 KB | 10 to 15 KB matte | none | nothing | Medium (the matte) |

Nothing here adds to the first paint.
Nothing here needs WebGL, so none of my pieces competes for the page's one context.
Each piece is well inside the 30 KB and 150 KB budgets.

## What I need from the effects language (lane A)

I designed against the existing theme because the language does not exist yet.
To make these three feel like the same site, I need:

- The lit-cell look as tokens: the cell colour ramp from rest to lit, the glow, and the rise and fall timings.
  The map's cells and the dino's tile light should use the same values as the hero grid.
- The grid pitch rule: whether small cells (the map uses 5 to 9px) may exist beside the 52px hero cells, or must be a clean division of them.
- The monospace caption style (size, tracking, colour) for `LOS ANGELES → ANYWHERE` and the About caption.
- The accent rule: whether warm colours are allowed inside a picture (the golden hour and dusk skies) or the page is strictly navy and cyan.
- The shared "is this section on screen, is the tab visible, is motion allowed" helper from `lib/fx/`, if there is one, so my canvases pause the same way as everything else.
- Whether the page's light has a direction.
  If it does, the map's arcs and the dino's shadow should agree with it.

## Copies I would make in stage 2

None exist yet.
For the dino I would copy all five files of `components/features/dino/` into `components/lab/dino/`, and if the round effects need a class on the panel, `components/features/TechStack.tsx` into `components/lab/`.
The originals and the sync check stay untouched.

## Limits of this stage

- The dino feel test is a stand-in: a scripted dino on mock tiles, with the real sprite rows and constants copied in so sizes are true.
  It is not the real game, and its "before" frames are the stand-in with effects off, not screenshots of the site.
  The real game's choices are random, so I could not freeze it on the same four moments.
- The About mask is rough, as said above.
- The map sketch draws the outline in the browser from a 54 KB data file (`preview/feel/geo-sketch.js`, cut from Natural Earth by a throwaway script kept outside the repo).
  That file is sketch data, not the stage 2 asset.
- Board frames are scaled to fit 1600px: map frames at 84%, dino frames at 55% with a 3x magnifier on the dino.
  The feel tests run at true size.
- Headless Chromium rendered everything; I did not measure frame times in this stage.
- A cleanup command for my own scratch files (`preview/.work/`: screenshots, two throwaway scripts, the dev log) was blocked by the delete guard.
  I did not retry it.
  The folder is left in place and is not committed.

## How to open things

- Boards: the PNGs in `preview/concepts/`, or live at `preview/concepts/board.html?b=map-a` (also `map-b`, `map-c`, `dino-1`, `dino-2`, `about-1`).
- Feel tests, opened straight from disk in a browser:
  - `preview/feel/map-feel.html?mode=arcs` (also `rings`, `you`; add `&w=358&h=380` for the phone card, `&rm=1` for the still).
  - `preview/feel/dino-feel.html?fx=weight` (also `off`, `arena`, `both`); click the dino.
  - `preview/feel/about-feel.html` (a slider sets the LA clock; add `&hour=21.7`).
- Strips: `preview/feel/strip-*.png`.

## Questions only Nathan can answer

1. Map C: may the map show the visitor their own city, taken from Cloudflare's data for the request, with a line added to the privacy page?
2. Map: is "anywhere" the US only, or abroad too?
   The sketches show the US with Canada and Mexico dimmed.
3. Dino 2: is dimming the stack tiles during a round acceptable, or should the round effects leave the tiles at full strength?
4. Dino 1: may the backflip snap to quarter turns so the sprite stays on its grid?
5. About: is a night-time version of the portrait acceptable, or should the sky stop at dusk?
