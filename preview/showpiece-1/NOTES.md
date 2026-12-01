# Showpiece 1: The Deck

Model: Fable 5.2 (`claude-fable-5-2`).
Territory: the machine.
Prototype: `http://localhost:3300/pf-components/preview/showpiece-1/index.html`
Board: `preview/showpiece-1/board.png`
Frames I looked at: `preview/showpiece-1/frames/`

## Three ideas inside the territory

**1. The Deck (my pick).**
One invented machine: a navy game console with a hooded screen, a carry handle, two knobs, a d-pad shelf and a light seam around its base.
His three projects are three physical cartridges standing in a dock in front of it: cream for Wren, black and red for NetTrailers, amber for Portfolio Rank.
Load a cartridge and it lifts out of the dock, drops into the slot, the screen cuts over, the camera moves in, and that project's real clip plays on the screen.
With no cartridge in, the screen runs a small original side-scrolling game, and the game is wired to the machine: catch a cartridge in the game and the real cartridge loads.

**2. The Carousel Head.**
A machine with three screens on a drum, like a slide viewer.
Dragging turns the drum and brings one project's screen to the front, where its clip wakes up; the two screens facing away run the game.
It lost because it shows three small screens instead of one large one, so each clip gets a third of the attention, and on a phone a drum of screens is mostly edges.
It is also a 3D carousel, which round 1 already killed in flat form: two of three projects are always turned away.

**3. The Grid Rises.**
No object at rest: as the section scrolls in, cells of the site's own background grid lift out of the floor and stack themselves into a monolith with a screen.
Each project is a different arrangement of the same blocks, so the machine rebuilds itself between clips.
It lost because the thing it builds is a slab made of cubes, which is the "basic shapes" failure of the Blender round wearing better lighting, and because Nathan already said no to a cube effect that "switched on" the clips.
The good part of it survives in the pick: the floor under the Deck is the site's grid, in perspective, with the same softly lit cells.

**Why the Deck won.**
It is the only one of the three where the object has a face you would recognise again and a verb a visitor already knows: put the cartridge in.
The verb does the job the section exists for (pick a project, watch its demo) without one invented panel, and it makes "projects in a project" literal: each project is a thing you hold, and the machine and its game are a fourth project.

## The idea in three sentences

The projects section is one machine, drawn live in the browser from a single hand-written shader: a specific navy console lit by its own screen, sitting on the site's grid.
Three cartridges are the three projects, and loading one plays its real demo clip on the machine's screen while the camera moves in to watch.
When nothing is loaded the screen runs PIP, a small original pixel runner, and catching a cartridge inside the game loads the real one.

## What a visitor does

- Arrives and sees the machine at rest, the game running on its screen, three cartridges in the dock. The machine turns slightly with the mouse.
- If they do nothing, the game's runner catches a cartridge after about seven seconds, the matching real cartridge flies into the slot, and that clip plays once. Then it ejects and the game offers the next one. Left alone, the piece shows all three projects in under a minute.
- Clicks or taps a cartridge (the object itself, or its button). It loads, the camera moves in, the clip plays on a loop, and the name, sentence, Live demo and Full story appear beside it (below it on a phone).
- Picks another cartridge: the old one goes back to the dock as the new one comes in, and the screen stays dark until the new one is seated.
- Taps the screen while the game is on: the runner jumps and the visitor is playing. Catch a cartridge and it loads.
- Drags sideways to turn the machine. A vertical swipe scrolls the page as normal; nothing is pinned and there is no wheel handler.
- Eject (or tapping the loaded cartridge) returns to the game. A pause button stops everything.

## How each project is reached

| Project | In the piece | Always available as real text |
| --- | --- | --- |
| Wren | cream cartridge, bird glyph | "Wren" button, then name, two sentences, Live demo, Full story |
| NetTrailers | black cartridge, red play glyph | "NetTrailers" button, same |
| Portfolio Rank | amber cartridge, podium glyph | "Portfolio Rank" button, same |

The three buttons are ordinary `<button>` elements and the links are ordinary `<a>` elements, so keyboard and screen reader users never need the canvas.
With reduced motion, or without WebGL2, the section is a designed still: a picture of the machine and three cards, each with its poster, name, sentence and both buttons (`?still` forces it).

## How it is made

- One fragment shader ray-marches a signed-distance model of the machine: about 25 rounded primitives, one key light with soft shadows, a cyan rim light, ambient occlusion, a reflection of the scene in the floor, and light spilled by the screen, the seam and the cartridge lamps.
- The screen is a texture: the game's 160x100 canvas, or the playing `<video>`. The screen's average colour is read back and used as a light, so Wren's cream clip lights the deck cream and NetTrailers leaves it dark.
- The base seam, the lamp and one button take the loaded project's colour; the big knob turns to that project's position.
- The game is about 150 lines of canvas code with hand-typed sprites and a 3x5 font. It has autopilot, which hands over when the visitor taps.
- A second pass does FXAA. Resolution steps down on its own if frames run long.
- No libraries. `index.html` is 52 KB unminified (about 19 KB gzipped) and the still is one JPEG. The clips are the existing ones.

## What it would take to finish

1. Port to a client component that mounts when the section nears the viewport, with the still as the server-rendered default so there is no layout shift and no cost for visitors who never scroll that far.
2. Test on real phones. I only ran it on software rendering. The shader is bounded (rays that miss the machine's box skip the march) and the resolution scales down under load, but a mid-range Android phone is the unknown. If it cannot hold 30 fps there, the fallback is to rasterise the same shapes as meshes, which is cheaper and loses the soft shadows.
3. Model pass on the machine: the back and sides are plain because the camera rarely sees them, the cartridge has no travel inside the slot, and nothing gives when it lands. It needs a seating "clunk" (a few millimetres of deck travel and a lamp blink), a cable, feet, and label art for each cartridge better than a 5x5 glyph.
4. Game pass: more than one obstacle, a second sprite for the bug, a proper miss state, and a decision on whether the visitor's score is kept.
5. Clips: the brief says more can be recorded. A 16:10 clip made for this screen (larger type, nothing important in the corners, a first frame that reads straight away) would look far better than a desktop capture shrunk to 350 px on a phone.
6. Sound, off by default: a cartridge clunk and three notes of game music would suit it. I left sound out entirely.

**Would a baked Blender render improve it later?**
Yes, in one specific way.
The live shader gives real-time light from the clip and an object you can turn, but its materials are simple: no bevel wear, no fine texture, no true global illumination.
A Blender model of this exact design could be baked to a normal map, an ambient occlusion map and a few light passes (key, rim, screen, seam) rendered from the two camera positions, and the browser would then relight those passes with the live screen colour.
That buys film-quality surfaces at the cost of free rotation: the drag would become a small parallax between a few baked angles.
I would only do it after the design is approved, because the bake freezes the shape.

## Cost

- Download: about 19 KB of code gzipped plus a 68 KB still, loaded only when the section is near. The clips already ship.
- GPU: the whole cost. In headless Chromium on software rendering I saw about 80 to 130 ms a frame at 390x844 and about 0.5 to 1.2 s a frame at 1440x900, both at full resolution. That says nothing useful about a real GPU except that the phone layout is roughly ten times cheaper than the desktop one. It needs measuring on hardware.
- Battery: the loop stops when the section leaves the viewport, when the tab is hidden and when paused.
- Build: one component, one shader, one small game. Nothing else on the page depends on it.

## The strongest objection, and my answer

**"The clip is now smaller and seen at an angle through a 3D screen. I said the demo is what explains the product."**

True on a phone: the clip is about 335 px wide inside the machine, against about 360 px in a plain card.
On desktop it is about 700 px wide, against 1,084 px today.
My answer is that the machine is there to make people start the clip, which a card does not do, and that it gives the clip a reason to be watched: something just happened and this is the result.
The loss in size is real, so I kept the angle shallow (about ten degrees), kept the clip free of scanlines and tint, and put Live demo one tap away the moment a cartridge loads.
If he wants the clip larger still, the camera can go fully head-on and closer once the cartridge is seated; that is a two-number change, and the trade is that the machine stops looking like an object while a clip plays.

A second objection he may raise: "is this a game console with my work on it, rather than my work?"
The answer is in the attract loop: with no input at all, the machine plays each of his three clips in turn, with his sentence and both buttons beside it.

## What is rough or broken

- Never run on a real GPU or a real phone. Frame times above are software rendering only.
- In headless the animation ran at a few frames a second, so I saw the cartridge flight and the screen cut as single frames, never as motion. The easing is unjudged.
- The cartridge passes in front of the screen on its way down, and during a swap the screen is black for about a second while the new cartridge travels.
- The picture is slightly soft: one sample per pixel plus FXAA. Small clip text (Wren's answer) is readable on desktop and only just on a phone.
- The Full story links point at the live site's project pages, since the prototype is a static file.
- NetTrailers' cartridge is red and black to match the current card. If the accent moves to the live app's amber, it collides with Portfolio Rank's cartridge, which is the same open question round 1 raised.
- The NetTrailers clip is the plain scroll, so that cartridge is the weakest of the three until it is re-shot.
