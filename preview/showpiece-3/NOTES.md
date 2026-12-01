# Showpiece 3: The flooded grid

Model: Fable 5.2 (`claude-fable-5-2`).
Prototype: `http://localhost:3300/pf-components/preview/showpiece-3/index.html`.
Board: `preview/showpiece-3/board.png`.
Territory: open, not a computer and not a game.

## Three ideas, and the pick

### 1. The flooded grid (picked)

The site's background grid tips over and becomes the floor of a dark hall, under a few centimetres of still water.
The three clips stand in that water as bare sheets of light, with no frame and no device, and they are the only lamps in the room: each one is mirrored in the water, throws a haze into the air, and lights the grid cells in front of it in its own colours, cell by cell.
Scrolling walks you from one sheet to the next, and the water is a real wave simulation, so your pointer, your thumb and your own walking all leave a wake that bends the reflections.

### 2. The block

One slab of solid glass the size of a doorway stands on the grid, with the three clips suspended inside it at three depths like specimens.
The faces refract, and the side walls mirror what is inside by total internal reflection, so a clip repeats down the walls as you move around it.
You turn the block to bring a clip to the front.

### 3. One beam, three projects

A single beam of the site's cyan light crosses the hall, hits a prism, and leaves as three beams through haze, each carrying one clip the way a cinema projector's beam carries its picture.
You turn the prism to throw the strong beam at the project you want.

### Why the other two lost

The block puts glass between the visitor and the clips.
Refraction is only impressive when it bends the picture, and a bent demo clip is a worse demo, so the better the glass looks the worse the clips read.
Turning it also needs a sideways drag, which fights the thumb on a phone.

The beam makes the light the star and the clips the thing it lands on, small and washed out.
Three beams side by side do not fit a 390 px screen, so on a phone it collapses into tabs with a lamp above them.

The flooded grid is the only one of the three where the physics happens around the clips and not to them.
The clip in front of you stays a true, sharp rectangle (the camera uses a shift lens, so it never keystones), and everything impressive is what the room does with its light.
It is also the one that could not be moved to another site: it is this site's grid, lit the way this site lights its cells, by his own three products.

## The idea in three sentences

The projects section is a dark flooded hall whose floor is the site's own grid, and the three demo clips stand in the water as sheets of light.
The clips are the only light sources, so the reflections, the haze and the lit grid cells all change as the clips play.
The water is simulated, so scrolling, a mouse or a finger disturbs it, and the reflections break up and settle.

## What a visitor does

1. Scrolls into the section and sees the opening shot: all three sheets standing in the water, with the heading.
2. Keeps scrolling, and the camera walks to Wren and stops square in front of it. The name, two sentences and the two buttons fade in beside it (below it on a phone).
3. Moves the mouse over the water, or drags a thumb, and the reflection breaks into rings. A click or tap on the water drops a stone in it.
4. Scrolls on to NetTrailers, then Portfolio Rank. Walking pushes a bow wave ahead of the camera. The next sheet is always visible in the distance, out of focus.
5. Scrolls past the last one and the page carries on. The stage is `position: sticky` inside a tall section. Nothing captures the wheel or the touch, and all touch listeners are passive.

The rail (01 Wren, 02 NetTrailers, 03 Portfolio Rank) jumps to any stop, and so does a click on a sheet in the distance.
"Pause clips" stops the three videos.

## How each project is reached

- By scrolling: each project has its own stop, held for about 0.6 of a screen of scroll.
- By the rail: three real buttons, keyboard reachable, with `aria-current`.
- By clicking a distant sheet.
- Each stop shows real text: the name as an `h3`, the summary from `data/projects.tsx`, a Live demo link and a Full story link. Cards that are not on stage are `inert`.
- Reduced motion, or no WebGL: no walking and no loop. One drawn frame of the opening shot (skipped with no WebGL), then the three projects as plates: poster, a CSS reflection, name, summary, both buttons, and a Play clip button on each.

## What it would take to finish

- Port to a client component that mounts when the section nears the screen, and release the context when it leaves. It needs the page's one WebGL context, so the hero's grid effect must hand it over.
- Read the projects from `data/projects.tsx`, and use the site's real button and heading components for the cards.
- Measure on real phones. I only have software rendering here. The shader steps its drawing size down when frames run slow (from 1.0 to 0.5 of the pixel count per side), and that needs tuning on a mid-range Android phone.
- Re-shoot the clips for this stage: 16:10, the payoff in the first seconds, no blank frames. NetTrailers and Portfolio Rank are dark for part of their loops, and a dark sheet lights nothing. Wren is close to white and is by far the brightest lamp. A dark-theme Wren take would balance the room.
- Handle a lost WebGL context (fall back to the still), and pause the loop when the tab is hidden (the clips already pause).
- The entry and exit: today the stage simply sticks and unsticks. A short rise of the camera on the way in and out would join it to the sections around it.
- Keyboard: add arrow keys on the rail, and a visible skip link past the section.
- Tune the water: a calmer resting state with clearer rings, and foam-free but brighter crests so ripples read on the dark far water.

Would a baked Blender render improve it later? Slightly, and only in one place.
The sheets, water, reflections and light are cheap and correct in the shader, and they must stay live because the clips drive them.
What the shader lacks is a room: the hall is an empty horizon.
A Blender-made environment (columns or a far wall, baked to one small panorama image and used as the reflected and distant background) would give the water something more to mirror and the walk something to pass.
That is an optional layer on top, not a rebuild, and the piece should be judged without it first.

## Cost

- Code: `index.html` is 40.6 KB with everything in it (markup, CSS, two shaders, runtime), and 14.4 KB gzipped as it stands, unminified. No library.
- Assets: none new. It uses the three clips (923 KB together) and the three posters (158 KB) the section already loads.
- GPU: one WebGL2 context, one full-screen pass, plus a 320 x 640 half-float wave texture stepped at 60 Hz. No ray marching: every surface is an analytic plane, so the cost is a few dozen texture reads a pixel.
- Three videos decode at once while the section is on screen. They are small (960 x 600).
- Scroll length: 4.45 screens, against about 3.3 screens for today's section.

## Frame time

Headless Chromium with SwiftShader (software WebGL), on a machine at a load average of 9 to 25 on 8 cores because two other agents were rendering at the same time.

- 1440 x 900 at full drawing size, final capture run (load about 10): 217 to 283 ms a frame. Earlier runs at load 20 and above: 365 to 780 ms.
- 390 x 844 at pixel ratio 2 (780 x 1688 drawn), final capture run: 209 to 336 ms a frame.
- 1440 x 900 at half and at quarter drawing size: about 105 ms both, so roughly 100 ms of every frame here is not the shader at all (video upload, mipmaps and the software compositor under load).
- The step-down was pinned off (`?q=1`) for the captures so the frames are full size. Left on, it would have dropped to half size here.

These say nothing about a real GPU, and I will not guess a number for one.
The shader is light by the standard of this kind of work, but it is unmeasured on real hardware.

## The strongest objection, and my answer

"A screen with its reflection in a shiny floor is the oldest product-shot trick there is. And it is a pinned scroll section, which the last round threw out."

The reflection alone would be that trick, and if the water were a static mirror I would agree.
What is here is a room that is lit by nothing except his three products, where the grid cells of his own site take their colours from the clip standing over them, and where the floor is water that answers the visitor's hand.
The test is to pause the clips: the whole room stops changing, because the clips are the lighting.

On the pinned section: round 1 rejected a stage that swapped cards in place and took the scroll away.
This one never takes the scroll (it is CSS sticky, the wheel and the thumb always move the page), and the scroll does something a card swap cannot: it moves you through a place.

The honest weak point is different: at rest, on a calm frame, it can read as "three screens in a dark room".
The water has to be seen moving to land, and the capture frames undersell that.

## What is rough or broken

- Not run on a real GPU or a real phone. Everything was seen in software rendering.
- The far sheet sometimes sits behind the top of the text card on desktop (the index line crosses it). A scrim keeps the text readable, but the composition is not tuned.
- Out-of-focus blur is the texture's own mip levels, so heavy blur looks boxy, not like lens blur.
- The water's resting swell and the drip are tuned by eye in slow motion. After a hard stir the reflection turns blobby before it settles.
- The hall is empty: a horizon and haze, nothing else.
- Walking between stops on a phone passes close to the edge of a sheet.
- On desktop the NetTrailers text sits a few pixels from the clip's edge, and touches it when the mouse is far left (the camera leans with the mouse).
- A mouse wake over a dark clip's reflection is hard to see. It reads well under Wren, weakly under the other two.
- In the phone capture, frames 05 and 08 are labelled as walking and are: the words are hidden and the next sheet is arriving. The touch drags in the capture are synthetic (CDP touch events), not a real finger.
- Dark clips make dim sheets. Portfolio Rank and parts of NetTrailers light almost nothing around them today.
- Wren's clip cross-fades at its loop point, and that shows on the sheet.
- No context-loss handling, no arrow keys, and the reduced-motion plates use a plain CSS mirror, not the water.
- The still on a phone draws the three sheets small.

## Questions only Nathan can answer

1. Is a place you walk through acceptable as "the object", or does the showpiece have to be a single thing you look at, as the computer was?
2. May the section be 4.45 screens of scroll (today's is about 3.3)?
3. Would you re-shoot Wren in its dark theme for this, so that no one clip floods the room with white?

## Files

- `index.html`: the prototype. `?still=1` forces the designed still, `?nogl=1` the no-WebGL version, `?q=1` pins the drawing size.
- `board.png`, `board.html`: the concept board.
- `frames/desktop-01..10.png`, `frames/phone-01..10.png`: frames from live runs, with `desktop-log.json` and `phone-log.json` (time, scroll position, frame time for each).
- `frames/still-*.png`, `frames/nogl-*.png`: the reduced-motion and no-WebGL stills.
- `tools/capture.mjs`: drives the page with wheel, mouse and touch and takes the frames. `tools/tour.mjs`, `stir.mjs`, `shot.mjs`: quick looks.
