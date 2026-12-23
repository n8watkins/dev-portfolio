'use client'
import React, { type CSSProperties } from 'react'
import Marquee from '@/components/magicui/marquee'
import StackTile from '@/components/ui/StackTile'
import DinoEasterEgg from '@/components/features/dino/DinoEasterEgg'
import { ai_agents, ai_tools, dev_stack, rowDuration, stackLinkHref, type AIStackItem } from '@/data/stack'

// A tile, its project link resolved for this site: the portfolio's own
// projects open their page here, the other builds theirs on n8builds.dev.
const tile = (tech: AIStackItem) => (
  <StackTile
    key={tech.name}
    name={tech.name}
    icon={tech.icon}
    description={tech.description}
    link={tech.link && { text: tech.link.text, ...stackLinkHref(tech.link, 'portfolio') }}
  />
)

/**
 * The "My tech stack" bento card's marquee, with the dino easter egg.
 *
 * This is the portfolio's copy of n8builds-web's AI kit
 * (components/features/AITechStack.tsx there): the same structure, and the
 * marquee, tile and dino are byte-identical copies of n8builds-web's files
 * (see "Kept in sync with n8builds-web" in docs/HANDOFF.md and
 * `npm run check:sync`), and so is the tile list (data/stack.tsx). Only this
 * wrapper differs: two rows instead of three (the AI kit, then the dev stack),
 * the bento card's colours, and the rows sitting low in the card (above its
 * title) with headroom for the dino. The tiles are
 * smaller here (188 x 84, not the shared 208 x 112; the sizes are in
 * app/globals.css), so the card leaves about twice the room above them: the catch game's
 * scoreboards sit in a band there that the dino never enters. Nothing in the
 * panel can be selected or tap-highlighted.
 *
 * The panel is the size container the shared DinoMusic asks for (`kit`), and
 * clipped with `overflow-clip`: `overflow-hidden` is still a scroll container,
 * which the browser scrolls sideways to a focused tile and leaves there.
 *
 * While the rows move, the tiles sit well apart (2.5rem across) so the gaps
 * read clearly wider than the dino that hops and falls through them. Under
 * reduced motion there is no dino and the tiles wrap into a grid the card scrolls.
 */
// n8builds.dev's first two rows as one: the agents and models, then the AI tools.
const ai_kit = [...ai_agents, ...ai_tools]

// rowDuration is sized for the shared tile's 248px pitch (13rem + 2.5rem). The
// tiles here are 188px wide (see app/globals.css), a pitch of 228px, so the
// duration scales with it and both rows keep the same ~22px/s.
const TILE_PITCH = 188 + 40
const duration = (tiles: number) => rowDuration((tiles * TILE_PITCH) / 248)

export function TechStack() {
  return (
    <div
      data-dino-panel
      // The dino game sends its rounds to n8builds.dev (app/api/game there):
      // counts only, no cookies; n8builds.dev's privacy page covers both sites.
      data-dino-stats="https://n8builds.dev/api/game"
      className="@container/kit absolute inset-0 flex w-full flex-col items-center justify-end overflow-clip rounded-3xl bg-linear-to-br from-[#0d304c] to-[#0d304c] pb-18 select-none [-webkit-tap-highlight-color:transparent] sm:pb-24 motion-safe:gap-5 motion-reduce:justify-start motion-reduce:overflow-y-auto motion-reduce:pt-12"
    >
      <Marquee
        label="AI kit"
        reverse
        pauseOnHover
        data-marquee-row
        style={{ '--duration': duration(ai_kit.length) } as CSSProperties}
        className="motion-safe:[--gap:2.5rem]"
      >
        {ai_kit.map(tile)}
      </Marquee>
      <Marquee
        label="Dev stack"
        pauseOnHover
        data-marquee-row
        style={{ '--duration': duration(dev_stack.length) } as CSSProperties}
        className="motion-safe:[--gap:2.5rem]"
      >
        {dev_stack.map(tile)}
      </Marquee>
      <DinoEasterEgg />
      <div className="pointer-events-none absolute left-0 h-full w-1/4 bg-linear-to-r from-[#0d304c] to-transparent motion-reduce:hidden" />
      <div className="pointer-events-none absolute right-0 h-full w-1/4 bg-linear-to-l from-[#0d304c] to-transparent motion-reduce:hidden" />
    </div>
  )
}

export default TechStack
