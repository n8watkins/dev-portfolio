import type React from 'react'

export interface TechIcon {
  icon: string
}

export interface DescriptionPart {
  text: string
  icons: TechIcon[]
}

export interface TechnologyCategory {
  descriptionParts: DescriptionPart[]
}

export interface Technologies {
  Frontend: TechnologyCategory
  Backend: TechnologyCategory
  Cloud: TechnologyCategory
}

/** A section's picture: one of the project's screenshots, by index (the clip opens the page). */
export type StoryMedia = { image: number; caption: string }

/**
 * One section of a project's story. Each project has its own number of
 * sections and its own headings (owner, 2026-11-29: "I don't want to feel like
 * both of these projects have to have the same format in their stories").
 */
export interface StorySection {
  /** The heading's anchor, unique on the page. */
  id: string
  title: string
  /** A small line above the title in the project's colour ("January 2023"). */
  kicker?: string
  /** The "On this page" entry, when the title is too long for the sidebar. */
  nav?: string
  /** A line set large: words the owner said, never made up for him. */
  quote?: string
  paragraphs: string[]
  /** A short list after the words. */
  points?: string[]
  /** Dated steps, oldest first, each from the project's git history. */
  timeline?: { when: string; what: string }[]
  /** The project's `features`, as checks, after the words. */
  features?: true
  /** Shown after the words that mention it. */
  media?: StoryMedia
}

export interface ProjectStory {
  /** The opening line under the title. */
  lede: string
  sections: StorySection[]
}

export interface Project {
  id: number
  /** URL slug for the project's detail page, e.g. /projects/net-trailers */
  slug: string
  title: string
  /** The title as the app writes it (Portfolio Rank's gold "Rank"); `title` otherwise. */
  wordmark?: React.ReactNode
  subTitle: string
  des: string
  /** One or two sentences for the home page's project card; the page itself shows `des`. */
  summary: string
  /** What's interesting about how it's built, in a sentence: the card's second line. */
  highlight?: string
  /** Screenshots, first one shown; the gallery steps through the rest. */
  images: { src: string; alt: string }[]
  /**
   * A few muted seconds of the live demo in use (an MP4 and its poster in
   * public/projects/clips/), shown on the project's big card in place of the
   * screenshots. Without one, the card shows the first screenshot.
   */
  clip?: { src: string; poster: string; alt: string }
  /** The app's own icon, shown left of its name. */
  icon: string
  /** An animated mark shown in place of the icon (Wren's bird, components/Projects/WrenMark.tsx). */
  mark?: 'wren'
  /** The app's brand colour: its row's glow, outline, checks and main button (lib/accents.ts). */
  accent: 'wren' | 'net-trailer' | 'portfolio-rank'
  /** A few pills for the tech, shown on the project's page. */
  tags: string[]
  /** What it actually does, shown on its page as checks in its colour (from each app's own Key Features). */
  features: string[]
  /** A 1200x630 card for link previews, when the first screenshot isn't one. */
  shareImage?: string
  technologies: Technologies
  /** The project's page, told in my voice and in its own shape (owner, 2026-11-26 and 2026-11-29). */
  story: ProjectStory
  github?: string
  liveSite?: string
  /** The people and work it builds on, credited on its card and its page. */
  credits?: { name: string; href: string; note: string }[]
  /** An invitation on its page (Portfolio Rank: vote, or add your portfolio). */
  invite?: { heading: string; body: string; label: string; href: string }
  /** The monitor's name on OpenPing's public status page, when the live site is monitored. */
  statusName?: string
}

export type TechNameMappingInterface = {
  [key: string]: string
}
