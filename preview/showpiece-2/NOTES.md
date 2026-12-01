# Showpiece 2 - Lamplighter (the playable world)

Prototype: http://localhost:3300/pf-components/preview/showpiece-2/index.html
Board: `board.png`. Live frames: `frames/`.
Extra switches for review: `?still=1` (the reduced-motion still), `?touch=1` (show the touch buttons on a desktop), `?sky=1` (start one cell short of a full sky).

## Three ideas inside the territory

**A. Lamplighter (picked).**
A side-scrolling night street drawn on the site's own grid, that loops forever.
Blip, a small lamplighter robot, walks it; the three projects are three buildings whose whole face is a screen (the Roost for Wren, the Drive-in for NetTrailers, the Arena for Portfolio Rank).
Standing in front of a screen plays the real clip at full sharpness, and the cells Blip collects fly up into the page's background grid until the sky spells N8.

**B. Overworld.**
A top-down island in the style of old adventure maps: three landmarks, a hero who walks where you tap, and stepping into a doorway cuts to an interior where the clip plays.
It lost because the clip has to live in a second scene (a cut away from the world), a top-down map leaves no natural place for a 16:10 screen on a 390 px phone, and walking in four directions fights the page scroll on touch.

**C. Cartridges.**
A pixel handheld on a desk with three cartridges; slotting one in boots a tiny themed mini-game and then its clip.
It lost because it is the "computer with a screen" idea again with pixel paint, three mini-games each get a third of the care, and a cartridge is a menu with extra steps: there is nothing to do for thirty seconds between choosing.

Why A won: the clip is in the world instead of beside it, one horizontal street works at any width without shrinking, sideways play never competes with vertical scroll, and the reward (lighting the site's own grid) ties the game to the page it sits in.

## The idea in three sentences

The projects section is a small original platformer whose town is built on the site's navy grid.
Each project is a building that is mostly screen, and reaching it plays that product's real demo clip, sharp, inside the pixel frame.
It tours itself, so a visitor who never touches it still sees all three clips with their names, sentences and buttons, and a visitor who does touch it gets a short game with an ending.

## What a visitor does

- Nothing: Blip walks the loop, hops onto ledges, lights street lamps, collects cells, stops at each building for one full play of its clip, and the text panel follows along.
- Tabs (real buttons, keyboard reachable): pick a project and Blip dashes there. This is the no-game path and it works the same on a phone.
- Play: click the world then arrows or A/D to walk, space to jump, 1-3 to travel, Esc to let go. On touch: left, right and jump buttons, or tap a spot and Blip walks there; tap a screen and Blip goes to watch it.
- The game: 25 cells are scattered along the street. Each one flies up and lights a cell in the sky grid. The tour collected 21 by itself in one measured lap; the rest need a player (three sit on high ledges the tour never climbs). At 25 the sky spells N8, turns gold and stays lit, and Blip's lamp turns gold.
- Small things to find: 9 street lamps to light, "dims" to stomp, a wren that flies down from the Roost and rides on Blip's head, a podium at the Arena with a cell above first place, a rank ladder on the Arena pillars that keeps reshuffling.
- Stop touching it for 9 seconds and the tour carries on. The tour is written to wait while the pointer or focus is on the text panel, so a link never moves away mid-click (not exercised in the captures).

## How each project is reached

| Project | Place | Reached by |
| --- | --- | --- |
| Wren | The Roost: cream timber, orange roof | tour, tab 1, key 1, walking, tapping its screen |
| NetTrailers | The Drive-in: black frame, chasing bulbs | tour, tab 2, key 2, walking, tapping its screen |
| Portfolio Rank | The Arena: amber scoreboard, podium | tour, tab 3, key 3, walking, tapping its screen |

Name, one or two sentences, Live demo and Full story are plain HTML under the world, never drawn on the canvas.
No panels, readouts or fake product UI were added: the only things on screen besides the clip are the game and the text the brief requires.

## Hard requirements, as built

- Phone: its own layout, not a shrink. The screen takes the full width (352 px of video), the street runs under it, 48 px touch buttons sit in the ground strip. A vertical finger drag over the canvas scrolled the page 235 px in the test (the canvas uses `touch-action: pan-y`).
- Reduced motion, or no script: three still postcards drawn from the same world code, with the poster, text and buttons. No WebGL is used anywhere, so there is no WebGL fallback to need.
- Never a trap: the wheel scrolls the page over the canvas (tested, 300 px). Keys belong to the game only while the world has focus, and Esc or a click elsewhere gives them back.
- The loop stops when the section leaves the viewport or the tab is hidden, and the clip pauses.

## What it would take to finish

1. Port to a lazy React component beside the dino (`components/features/dino/`), loaded when the section nears the viewport, data from `data/projects.tsx`, Full story as real `/projects/<slug>` links.
2. Art pass. The sprites are a first draft: Blip needs proper run, jump, land and idle frames; each building deserves more hand detail; the far skyline is generated and reads as filler.
3. Sound, off by default, reusing the dino's music toggle pattern: steps, cell pickup, lamp, a short tune.
4. Clips: record them at 16:10 for these screens, with the first frame matching the poster so the standby-to-live fade does not jump. NetTrailers needs its re-shot clip more here than anywhere, since a plain scroll on a drive-in screen is the weakest of the three.
5. Play-testing on real phones for the feel of the jump and the button size; a screen reader pass (the world is one labelled region, the tabs and panel carry the content).
6. Decide whether the dino makes a cameo.

Would a baked Blender render improve it: no, and I would not add one.
The piece is pixel art on purpose and a rendered backdrop would break the one style that makes it look native to the site and its dino.
If more richness is wanted, the money goes to hand-drawn pixel sprite sheets (a few small PNGs), not 3D.

## Cost

- Code: one file, 58 KB unminified with its markup and styles (18 KB gzipped), no libraries, canvas 2D only.
- Assets: none of its own. It uses the existing three clips (0.9 MB) and posters. The `clips/*.webm` files in this folder exist only because headless Chromium has no H.264; real browsers load the site's mp4s.
- Runtime: two low-resolution canvases (480x228 on desktop, 195x236 on phone) scaled up by CSS, so the per-frame work is tiny. Measured 16.7 to 18.2 ms per frame in headless Chromium at both sizes, which is the 60 Hz cap; there is no WebGL so software rendering did not slow it.

## Strongest objection, and the answer

"It's a toy. A recruiter has ten seconds, and now my projects are hidden inside a game, with a tiny robot under a big video. Is that a showpiece or a gimmick?"

Answer: nothing is hidden. With zero input the first clip is playing within about three seconds of arrival, the name, sentence and both buttons are on screen the whole time, and the tabs work as ordinary tabs.
The game is a layer on top of a working projects section, not a gate in front of it.
And it is the part people will describe to someone else: "his projects section is a little platformer, the buildings play his demos, and if you collect everything the background of the site lights up with his logo."
Where the objection does land is polish: a toy has to be charming to be a showpiece, and this draft's art is functional rather than charming yet. That is the art pass above, and it is the main risk.

## Rough or broken in this prototype

- Art is first-draft: the skyline is generated filler, the cell moon reads as a blob, the 3x5 sign font is hard to read for some letters (K, W).
- The standby screen shows the poster, which is not the clip's first frame, so the fade into the live clip jumps.
- On a phone, when Blip is between buildings the top half of the world is mostly empty sky.
- Blip is small next to the screens on desktop (36x48 px against a 768x480 clip). That is deliberate, so the clip stays readable, but the game reads as a strip under a billboard while a clip plays.
- A side hit from a dim only bumps Blip back; there is no fail state by design, which also means little tension.
- Resizing the window rebuilds the street and puts Blip back at the nearest building.
- Not tested: real phones, Safari, Firefox, screen readers. Touch was tested through Chromium's touch emulation only.
- No sound yet.
- The full-sky ending was only watched through the `?sky=1` shortcut (24 cells pre-lit, the tour took the last one); nobody has yet played all 25 by hand.
