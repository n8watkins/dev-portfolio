'use client'

import React, { useRef } from 'react'
import Image from 'next/image'
import { FiArrowUpRight, FiCheck, FiChevronDown, FiExternalLink, FiGithub } from 'react-icons/fi'
import type { Project, StorySection } from '@/lib/types'
import { accents } from '@/lib/accents'
import Breadcrumb from '@/components/ui/Breadcrumb'
import AboutGrid from '@/components/about/AboutGrid'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import TechStackCycle from './TechStackCycle'
import ProjectClip from './ProjectClip'
import { priorityImage } from '@/lib/priorityImage'
import StatusPill, { DemoSleepNote } from './StatusPill'
import ProjectIcon from '@/components/Projects/ProjectIcon'
import { useActiveSection, useProjectLayout, useRise } from './projectMotion'

type Accent = (typeof accents)[Project['accent']]

/** The row buttons from the home page's project rows. */
const BUTTON =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-200 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-darkBlue'
const QUIET = 'border border-white/12 bg-white/4 text-slate-200 hover:bg-white/8'

/** The story's body text: a comfortable line length and a steady rhythm. */
const PROSE = 'max-w-[40rem] text-[1.0625rem]/7.5 text-slate-300 md:text-lg/8'

/** A small label over a section (a story section's kicker, "Credits", "The stack"). */
const KICKER = 'text-xs font-semibold uppercase tracking-[0.18em]'

/**
 * Live demo (in the project's colour) and Source as buttons, then the status
 * and an n8builds.dev link, in a row under the header's opening line.
 */
function ProjectLinks({ project }: { project: Project }) {
  const accent = accents[project.accent]
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {project.liveSite ? (
        <a
          href={project.liveSite}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Try the ${project.title} live demo (new tab)`}
          className={`${BUTTON} ${accent.primary}`}
        >
          <FiExternalLink className="w-3.5 h-3.5" aria-hidden="true" /> Live demo
        </a>
      ) : (
        <span className="inline-flex items-center gap-2 text-sm text-slate-400">
          <span className="h-2 w-2 rounded-full bg-slate-500" aria-hidden="true" /> Runs locally -
          grab it on GitHub
        </span>
      )}
      {project.github && (
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View ${project.title} source on GitHub (new tab)`}
          className={`${BUTTON} ${QUIET}`}
        >
          <FiGithub className="w-4 h-4" aria-hidden="true" /> Source
        </a>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <a
          href="https://n8builds.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-sky-400 transition-colors"
        >
          n8builds.dev <FiArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </a>
        {/* Last in the row, so it appears without moving anything before it. */}
        {project.statusName && <StatusPill name={project.statusName} />}
      </div>
      {project.statusName && <DemoSleepNote className="basis-full" />}
    </div>
  )
}

/**
 * The desktop sidebar, on the left (owner, 2026-11-29: "I want the left
 * sidebar to have this little table of contents and I want it to be there
 * while we're scrolling"): the sections, the one being read marked in the
 * project's colour, then Live demo and Source, so trying the app is a click
 * away anywhere on the page. It sticks under the floating nav for the whole
 * scroll; the header carries the full links (status included).
 */
function Sidebar({
  project,
  toc,
  active,
}: {
  project: Project
  toc: { id: string; label: string }[]
  active: string | null
}) {
  const accent = accents[project.accent]
  return (
    // No entrance of its own: a sticky box kept under a finished CSS animation
    // drops out of Chromium's full-page paint (seen in its screenshots), and
    // the sidebar is part of the page's frame, like the breadcrumb.
    <aside className="sticky top-28 select-none">
      <nav aria-label="On this page">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
          On this page
        </p>
        <ul className="space-y-1 border-l border-white/10">
          {toc.map((s) => {
            const on = s.id === active
            return (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={on ? 'location' : undefined}
                  className={`-ml-px block border-l py-1 pl-4 text-sm leading-snug transition-colors duration-200 ${
                    on
                      ? `font-semibold text-slate-50 ${accent.tocMark}`
                      : 'border-transparent text-slate-400 hover:border-white/40 hover:text-slate-200'
                  }`}
                >
                  {s.label}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="mt-7 flex flex-col gap-2 border-t border-white/8 pt-5">
        {project.liveSite && (
          <a
            href={project.liveSite}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Try the ${project.title} live demo (new tab)`}
            className={`${BUTTON} ${accent.primary}`}
          >
            <FiExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Live demo
          </a>
        )}
        {project.github && (
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${project.title} source on GitHub (new tab)`}
            className={`${BUTTON} ${QUIET}`}
          >
            <FiGithub className="h-4 w-4" aria-hidden="true" /> Source
          </a>
        )}
      </div>
    </aside>
  )
}

/**
 * The stack, right under the header (owner, 2026-11-29: "the technical build,
 * the stack should be at the top"): the pills, then Frontend / Backend / Cloud
 * cycling through what each part uses (TechStackCycle). From 1024px the panel
 * is always open; below that it waits behind one button, so on a phone the
 * story starts a screen sooner.
 */
function Stack({ project }: { project: Project }) {
  const [open, setOpen] = React.useState(false)
  const panelId = `stack-panel-${project.slug}`
  return (
    // The story column's first block, beside the sidebar on desktop.
    <section aria-labelledby="stack" data-words="" className="hero-in" style={{ animationDelay: '160ms' }}>
      <h2 id="stack" className={`${KICKER} scroll-mt-24 text-slate-400`}>
        The stack
      </h2>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
        <ul aria-label={`${project.title} is built with`} className="flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-md border border-white/10 bg-white/4 px-2 py-1 font-mono text-xs text-slate-300"
            >
              {tag}
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="-ml-2 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-sky-300 hover:text-sky-200 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-400 lg:hidden"
        >
          {open ? 'Hide the build' : 'How it is built'}
          <FiChevronDown
            aria-hidden="true"
            className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </div>
      <div
        id={panelId}
        className={`${open ? 'block' : 'hidden'} mt-4 rounded-2xl border border-white/10 bg-white/3 p-4 sm:p-5 lg:block lg:px-6`}
      >
        <TechStackCycle technologies={project.technologies} />
      </div>
    </section>
  )
}

/**
 * A screenshot where the story mentions it, whole (16:10, like every capture),
 * with its caption. In a section it sits beside the words from 1280px (see
 * Section), so it is never wider than about 30rem there.
 */
function Figure({
  project,
  image,
  caption,
  accent,
  className = '',
  sizes = '(max-width: 768px) 100vw, (max-width: 1280px) 44rem, 30rem',
  priority = false,
  ...rest
}: {
  project: Project
  image: number
  caption: string
  accent: Accent
  className?: string
  sizes?: string
  /** The page's first big paint: preload it and fetch it at high priority. */
  priority?: boolean
} & React.HTMLAttributes<HTMLElement>) {
  const shot = project.images[image]
  if (!shot) return null
  return (
    <figure className={className} {...rest}>
      <div
        data-photo=""
        className={`relative aspect-16/10 overflow-hidden rounded-2xl border bg-[#07101d] shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)] ${accent.outline}`}
      >
        <Image
          src={shot.src}
          alt={shot.alt}
          fill
          sizes={sizes}
          className="object-cover object-top"
          {...priorityImage(priority)}
        />
      </div>
      <figcaption className="mt-2 text-sm leading-snug text-slate-400">{caption}</figcaption>
    </figure>
  )
}

/** Dated steps down a line in the project's colour. */
function Timeline({ steps, accent }: { steps: NonNullable<StorySection['timeline']>; accent: Accent }) {
  return (
    <ol aria-label="Timeline" className="mt-6 max-w-[40rem] border-l border-white/12">
      {steps.map((step, i) => (
        <li key={i} className="relative pb-4 pl-6 last:pb-0">
          <span
            aria-hidden="true"
            className={`absolute -left-[5px] top-[0.55rem] h-2.5 w-2.5 rounded-full ring-4 ring-darkBlue ${accent.dot}`}
          />
          <p className="font-mono text-xs uppercase tracking-wider text-slate-400">{step.when}</p>
          <p className="mt-0.5 text-base leading-relaxed text-slate-200">{step.what}</p>
        </li>
      ))}
    </ol>
  )
}

/** What the project does, as checks in its colour. */
function Features({ project, accent }: { project: Project; accent: Accent }) {
  return (
    <ul
      aria-label={`What ${project.title} does`}
      className="mt-6 grid max-w-[40rem] gap-x-6 gap-y-2.5 sm:grid-cols-2"
    >
      {project.features.map((feature) => (
        <li key={feature} className="flex items-start gap-2.5 text-base font-medium text-slate-200">
          <FiCheck className={`mt-[5px] h-4 w-4 shrink-0 ${accent.check}`} aria-hidden="true" />
          {feature}
        </li>
      ))}
    </ul>
  )
}

/**
 * One section of the story: its small line in the project's colour when it
 * has one, the title, a quote set large when there is one, the words, then
 * the features, its list and dated steps; then the screenshot the words
 * mention. From 1280px the screenshot sits beside the words, on alternate
 * sides down the page (owner, 2026-11-29: "photos on the side as opposed to
 * a photo taking the full width"), level with the title and held in view
 * while a long section's words scroll past; below that it follows them, full width.
 * The words and the screenshot each rise in as they scroll into view.
 */
function Section({
  project,
  section,
  accent,
  flip,
}: {
  project: Project
  section: StorySection
  accent: Accent
  /** The screenshot on the left (every other screenshot down the page). */
  flip: boolean
}) {
  const side = Boolean(section.media && project.images[section.media.image])
  return (
    <section
      aria-labelledby={section.id}
      // Beside its words, the screenshot travels down the section (sticky), so
      // the grid keeps clear of the whole section, caption included.
      data-words={side ? '' : undefined}
      className={`scroll-mt-24 ${
        side
          ? `xl:grid xl:items-start xl:gap-10 ${flip ? 'xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]' : 'xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]'}`
          : ''
      }`}
    >
      <div data-words="" data-rise="0" className={side && flip ? 'xl:order-last' : ''}>
        <SectionWords project={project} section={section} accent={accent} />
      </div>
      {section.media && (
        <Figure
          project={project}
          image={section.media.image}
          caption={section.media.caption}
          accent={accent}
          // Level with the title, and held in view beside a long section's words.
          className="mt-6 xl:sticky xl:top-28 xl:mt-1"
          data-rise="1"
        />
      )}
    </section>
  )
}

/** A section's words: everything in it but the screenshot. */
function SectionWords({ project, section, accent }: { project: Project; section: StorySection; accent: Accent }) {
  return (
    <>
      {section.kicker && <p className={`${KICKER} mb-2 ${accent.subtitle}`}>{section.kicker}</p>}
      <h2
        id={section.id}
        className="scroll-mt-24 text-2xl font-bold tracking-tight text-balance text-slate-50 md:text-[2rem]/tight"
      >
        {section.title}
      </h2>
      {section.quote && (
        <blockquote
          className="mt-4 max-w-[40rem] border-l-[3px] pl-5 text-xl/8 font-semibold text-slate-100 md:pl-6 md:text-2xl/9"
          style={{ borderColor: `rgb(${accent.rgb} / 0.7)` }}
        >
          {section.quote}
        </blockquote>
      )}
      <div className="mt-4 space-y-4">
        {section.paragraphs.map((p, i) => (
          <p key={i} className={PROSE}>
            {p}
          </p>
        ))}
      </div>
      {section.features && <Features project={project} accent={accent} />}
      {section.points && (
        <ul className="mt-4 max-w-[40rem] space-y-2.5">
          {section.points.map((point) => (
            <li key={point} className="flex gap-3 text-base/7 text-slate-300 md:text-lg/7.5">
              <span
                aria-hidden="true"
                className={`mt-[0.7rem] h-1.5 w-1.5 shrink-0 rounded-full md:mt-[0.75rem] ${accent.dot}`}
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      )}
      {section.timeline && <Timeline steps={section.timeline} accent={accent} />}
    </>
  )
}

/**
 * A project's page, in its own shape (owner, 2026-11-26: "I want it to tell a
 * story"; 2026-11-29: not "the same format" for every project): the same
 * breadcrumb as /about, the header with the opening line and the clip of the
 * live app, the stack, then the project's own sections with each screenshot
 * where the words mention it, the invitation and the credits. Spacing
 * tightened on 2026-11-29 (owner: "a little bit tighter").
 *
 * Second round, 2026-11-29 (owner): on desktop the "On this page" list is on
 * the left and follows the whole scroll, marking the section being read;
 * screenshots sit beside the words; the site's moving grid runs behind the
 * page in the project's colour (AboutGrid, kept clear of every word and
 * picture); the header arrives on load like the home page's hero (CSS, so it
 * plays without JavaScript too) and the story rises in as it scrolls into
 * view, like the About page's scenes (useRise). Reduced motion: all of it
 * holds still.
 */
export default function ProjectDetail({ project }: { project: Project }) {
  const accent = accents[project.accent]
  const { story } = project
  const toc = [
    { id: 'stack', label: 'The stack' },
    ...story.sections.map((s) => ({ id: s.id, label: s.nav ?? s.title })),
    project.credits?.length && { id: 'credits', label: 'Credits' },
  ].filter(Boolean) as { id: string; label: string }[]
  const hero = project.clip ?? {
    src: '',
    poster: project.images[0]?.src ?? '',
    alt: project.images[0]?.alt ?? project.title,
  }
  const reduce = usePrefersReducedMotion()
  const mainRef = useRef<HTMLElement>(null)
  const layout = useProjectLayout(mainRef)
  useRise(mainRef, !reduce)
  const active = useActiveSection(toc.map((s) => s.id))
  // The screenshots alternate sides down the page, the first on the right.
  const flipped = new Set(
    story.sections.filter((s) => s.media).filter((_, i) => i % 2 === 1).map((s) => s.id)
  )

  return (
    <main
      ref={mainRef}
      id="main-content"
      tabIndex={-1}
      // Clipped sideways only: `overflow: hidden` made main a scroll
      // container, so the sidebar's `sticky` stuck to main (which never
      // scrolls) instead of the page, and scrolled away with the story.
      className="relative min-h-screen overflow-x-clip bg-darkBlue text-slate-200 focus:outline-hidden"
    >
      {/* The project's colour, glowing in from the top */}
      <div
        aria-hidden="true"
        className="lab-row-wash pointer-events-none absolute inset-x-0 top-0 h-160"
        style={{ '--lab-from': accent.rgb, '--lab-x': '0%' } as React.CSSProperties}
      />
      {/* The site's grid, its squares in the project's colour; drawn once the page is measured. */}
      {layout && <AboutGrid layout={layout} reduce={reduce} tint={accent.rgb} strength={accent.grid} />}
      {/* The same top as /about: its container, padding and breadcrumb. */}
      <div className="relative mx-auto max-w-md px-4 pt-14 pb-12 sm:max-w-xl md:max-w-3xl md:pt-36 md:pb-16 lg:max-w-4xl xl:max-w-6xl 2xl:max-w-7xl">
        {/* Still, like /about's: it is the same top on every subpage. */}
        <div data-words="" className="mb-8 w-fit md:mb-10">
          <Breadcrumb current={project.title} />
        </div>

        {/* Header: who it is and the opening line, beside the live app in motion */}
        <header className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] xl:items-center xl:gap-12">
          <div data-words="" className="hero-in" style={{ animationDelay: '60ms' }}>
            <div className="flex items-center gap-4">
              <ProjectIcon project={project} size={64} className="h-14 w-14 sm:h-16 sm:w-16" />
              <div className="min-w-0">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-50">
                  {project.wordmark ?? project.title}
                </h1>
                <p className={`mt-1 text-base font-semibold ${accent.subtitle}`}>
                  {project.subTitle}
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-[40rem] text-xl/8 text-slate-200 md:text-2xl/9">
              {story.lede}
            </p>
            {/* Every link, status included, at every width; the sidebar keeps Live demo and Source in reach. */}
            <div className="mt-5">
              <ProjectLinks project={project} />
            </div>
          </div>
          {/* The clip only slides in, never starting invisible, so it stays the page's first big paint. */}
          <div data-photo="" className="hero-slide-r">
            {hero.src ? (
              <ProjectClip
                title={project.title}
                src={hero.src}
                poster={hero.poster}
                alt={hero.alt}
                frameClassName={accent.outline}
                className="w-full"
                sizes="(max-width: 1280px) 100vw, 40rem"
                priority
              />
            ) : (
              <Figure project={project} image={0} caption={hero.alt} accent={accent} priority />
            )}
          </div>
        </header>

        {/* The sidebar on the left on desktop, down both rows: the stack, then the story */}
        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-12 md:mt-12 md:gap-y-16 lg:grid-cols-[13.5rem_minmax(0,1fr)] xl:gap-x-14">
          {/* Its whole column is kept clear of the grid's squares: the sidebar travels down it. */}
          <div data-words="" className="hidden lg:row-span-2 lg:block">
            <Sidebar project={project} toc={toc} active={active} />
          </div>
          <Stack project={project} />
          <article className="min-w-0 space-y-12 md:space-y-16">
            {story.sections.map((section) => (
              <Section
                key={section.id}
                project={project}
                section={section}
                accent={accent}
                flip={flipped.has(section.id)}
              />
            ))}

            {project.invite && (
              <section
                aria-labelledby="invite"
                data-words=""
                data-rise="0"
                className="rounded-2xl border border-white/10 bg-white/3 p-6 sm:p-8"
              >
                <h2 id="invite" className="text-2xl font-bold tracking-tight text-slate-50">
                  {project.invite.heading}
                </h2>
                <p className="mt-2 max-w-[40rem] text-base leading-relaxed text-slate-300 md:text-lg/8">
                  {project.invite.body}
                </p>
                <a
                  href={project.invite.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${BUTTON} ${accent.primary} mt-5`}
                >
                  {project.invite.label}
                  <FiArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </section>
            )}

            {project.credits && project.credits.length > 0 && (
              <section aria-labelledby="credits" data-words="" data-rise="0">
                <h2 id="credits" className={`${KICKER} scroll-mt-24 text-slate-400`}>
                  Credits
                </h2>
                <ul className="mt-4 flex flex-col gap-4">
                  {project.credits.map((credit) => (
                    <li key={credit.href} className={PROSE}>
                      <a
                        href={credit.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`font-semibold underline decoration-current/40 underline-offset-4 hover:text-white transition-colors ${accent.subtitle}`}
                      >
                        {credit.name}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                      : {credit.note}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>
        </div>
      </div>
    </main>
  )
}
