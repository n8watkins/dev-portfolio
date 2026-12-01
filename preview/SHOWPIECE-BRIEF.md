# Projects showpiece: design round 2

You are a Fable 5.2 agent designing one thing for Nathan Watkins's portfolio, https://portfolio.n8builds.dev: a reimagined projects component.
Design only: concept images and rough running sketches.
No site code, no Blender, no dev server, no builds, no git commits.

## Why this round exists

Round 1 was rejected.
It rearranged the three project cards, added a line of text under each clip, and later added a grid effect that "switched on" each clip.
Nathan's words on round 1:

- "You didn't really go above and beyond."
- "I want a reimagined component."
- "I'm thinking on that level of calculating how can I have a project that's like Fable 5.2 level, that's showcasing some cool work that I've done. It's like a project, some projects in a project."
- "That's why I was thinking about the computer. You can look at the computer and you can see."
- On the extra panels round 1 added beside the clips: "I don't really understand these sessions you're displaying. I kind of already wanted to have that be explained by the demo."
- On the cube "switch on" effect over the clips: "I'm not a fan of this."

What that means for you:

1. The projects section becomes a showpiece: a single made thing, impressive in its own right, that a visitor would describe to someone else. It is itself one of his projects, and it holds his projects.
2. The real demo clips are what explain each product. Your piece stages them and makes people want to watch. Do not invent explanatory panels, readouts, stats or fake product UI.
3. Ambition is the brief. A tidy layout is a failure here. This is the peak of the page and is allowed to take the whole screen.

## The three projects

- **Wren**: an AI assistant you type or talk to, that researches the web and remembers what you save. Cream and orange. Clip: `public/projects/clips/wren.mp4` (16 s).
- **NetTrailers**: a streaming-style app where you describe a mood and it turns it into picks. Red on black on the card; the live app is now amber. Clip: `public/projects/clips/net-trailer.mp4` (7.6 s, a plain scroll, will be re-shot later).
- **PortfolioRank**: 2,000+ developer portfolios ranked by head-to-head votes. Amber. Clip: `public/projects/clips/portfolio-rank.mp4` (7.5 s).

Data and copy: `data/projects.tsx`.
Each project must keep, reachable from your piece: its name, one or two sentences, Live demo, Full story.
More clips can be recorded later with his demo-kit tool, so you may assume a clip per project of any length and shape.

## The site it lives in

Deep navy, cyan and blue light, a background grid with softly lit cells, Inter headings, monospace details.
This is not a redesign of the site: your piece sits inside that world and should look like it was made there.
Round 1 boards, for what was already tried: `preview/concepts/*.png` and `preview/STAGE1.md`.
The earlier rejected "3D studio" round, for what not to repeat: `/home/natkins/n8builds/worktrees/studio-concepts/` (Blender rooms built from basic shapes looked generic; the three concepts were one room from three cameras; a terminal on a monitor was the big idea).

His standing preferences:

- If a computer or screen appears, he would rather it ran a small original retro game (pixel art, in the spirit of old top-down and side-scrolling games, original characters) than a terminal.
- Original work only. A genre can inspire you; a specific game, film, product or site cannot be copied.
- He rejected an effect that blended his two portraits. Leave his face out of this.

## What you may use

Anything a browser can run, written by hand: WebGL2 shaders (ray-marched or signed-distance objects, real lighting, reflections, depth of field), 3D geometry you generate in code, physics, canvas pixel art with your own sprites and animation, video as a texture on a surface, sound off by default.
three.js is allowed if you need it.
Budget: this loads only when the visitor reaches the section, so up to about 400 KB of code and 3 MB of assets is acceptable if the result earns it.
No Blender and no downloaded models or stock art in this round.

## Hard requirements

- **Phone first-class.** It must work by touch and scroll alone on a 390 px wide screen, and be good there, not a shrunken desktop.
- **Reduced motion and no-WebGL:** a designed still with the three projects and their buttons.
- **Never a trap:** the page keeps scrolling normally; nothing hijacks the scroll.
- **Readable:** project names, sentences and buttons are real text, easy to read.

## What to deliver

Work only inside your own folder (named in your instructions) under `/home/natkins/n8builds/worktrees/pf-components/preview/`.

1. **Three one-paragraph ideas inside your territory** that differ in the idea itself, then pick the strongest and say why the others lost.
2. **A running prototype of your pick**: one standalone HTML file (plus any assets beside it) that opens from `http://localhost:3300/pf-components/preview/<your folder>/index.html` and actually runs the piece: the object or world rendered for real, the real clips playing where they belong, the interaction working by mouse and by touch. Rough edges are fine. A static mock is not acceptable for the pick.
   A static server already serves `/home/natkins/n8builds/worktrees/` at `http://127.0.0.1:3300/`, so reference the clips as `/pf-components/public/projects/clips/...`.
3. **Proof you watched it run.** Capture it running live in headless Chromium at 1440x900 and 390x844: at least six frames over time at each size, taken from the animation actually running (not from a frozen or stepped time), and look at every frame yourself. Round 1 shipped a sketch that only looked right when frozen. Fix what looks wrong before you report. Headless Chromium draws WebGL in software, so it will be slow; say what frame time you saw.
4. **One concept board** (`board.png`, 1600 px wide): the piece at rest on desktop, mid-interaction, on a phone, and the reduced-motion still, built from real frames of the prototype, with a few plain sentences.
5. **`NOTES.md`**: the idea in three sentences, what a visitor does, how each project is reached, what it would take to finish (including whether a baked Blender render would later improve it and how), cost, and the strongest objection Nathan would raise with your answer.

## Limits

- Write only inside your own folder. Do not edit site code, other folders or anything outside the worktree.
- No push, no pull request, no deploy, no git commits, no subagents.
- No dev server and no `next build`. You only need headless Chromium (Playwright is in the worktree's `node_modules`); run one browser at a time and close it.
- Never read `.env*`, `.dev.vars`, `~/.password-store` or `~/.gnupg`.
- Never `rm` anything you did not create. Never use the em dash character; use a plain hyphen.
- Do not use the live products' guest quotas.
- If a guard blocks a command for how it was run, use the Write or Edit tool or literal paths instead. If it blocks an effect, stop and report it.

## Final report

Short: your model name and ID, the idea in three lines, the prototype URL, the board path, the frame times you saw, what is rough or broken, and any question only Nathan can answer.
