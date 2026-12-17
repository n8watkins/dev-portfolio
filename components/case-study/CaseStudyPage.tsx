import Link from 'next/link'
import { Fragment, type CSSProperties, type ReactNode } from 'react'
import { FiArrowUpRight, FiExternalLink, FiGithub } from 'react-icons/fi'
import type { Project } from '@/lib/types'
import { accents } from '@/lib/accents'
import Breadcrumb from '@/components/ui/Breadcrumb'
import ProjectIcon from '@/components/Projects/ProjectIcon'
import ProjectClip from '@/components/Projects/ProjectClip'
import type { CaseStudy, CaseStudyBlock, Paragraph } from '@/data/caseStudies/types'
import FlowDiagram from './FlowDiagram'

type Accent = (typeof accents)[Project['accent']]

/** The project page's buttons (components/Projects/ProjectDetail.tsx). */
const BUTTON =
  'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-200 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-darkBlue'
const QUIET = 'border border-white/12 bg-white/4 text-slate-200 hover:bg-white/8'

/** The project page's body text and small labels. */
const PROSE = 'max-w-[40rem] text-[1.0625rem]/7.5 text-slate-300 md:text-lg/8'
const KICKER = 'text-xs font-semibold uppercase tracking-[0.18em]'

/**
 * A project's case study, as an unlisted preview (owner, 2026-12-16: case
 * studies belong to the full-stack web projects, with Scribe's on n8builds.dev
 * as the template): what the project is in two lines, the clip of the live app,
 * then one or two real problems, each with why it was hard, what was tried
 * first, what was built (with a flow diagram) and what it costs. All of it
 * comes from the study's data file (data/caseStudies/); this template never
 * branches on the project. It wears the project page's frame: the breadcrumb,
 * the project's color as a wash from the top and in its kickers, and the same
 * buttons and type.
 */
export default function CaseStudyPage({ study, project }: { study: CaseStudy; project: Project }) {
  const accent = accents[project.accent]

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative min-h-screen overflow-x-clip bg-darkBlue text-slate-200 focus:outline-hidden"
    >
      <div
        aria-hidden="true"
        className="lab-row-wash pointer-events-none absolute inset-x-0 top-0 h-160"
        style={{ '--lab-from': accent.rgb, '--lab-x': '0%' } as CSSProperties}
      />
      <article
        className="relative mx-auto max-w-md px-4 pt-14 pb-12 sm:max-w-xl md:max-w-3xl md:pt-36 md:pb-16 lg:max-w-4xl xl:max-w-5xl"
        data-case-study={study.slug}
      >
        <div className="mb-8 w-fit max-w-full md:mb-10">
          <Breadcrumb current={`${project.title} case study`} />
        </div>

        <header className="max-w-3xl">
          <div className="flex items-center gap-4">
            <ProjectIcon project={project} size={64} className="h-12 w-12 sm:h-14 sm:w-14" />
            <p className={`${KICKER} ${accent.subtitle}`}>Case study</p>
          </div>
          <h1
            data-case-study-title=""
            className="mt-5 text-4xl font-bold tracking-tight text-balance text-slate-50 md:text-5xl"
          >
            <TitleText title={study.title} accent={accent} />
          </h1>
          <div className="mt-5 space-y-4">
            {study.intro.map((p) => (
              <p key={p} className={PROSE}>
                <Inline text={p} />
              </p>
            ))}
          </div>
          <ProjectLinks project={project} accent={accent} className="mt-6" />
        </header>

        {project.clip && (
          <div className="mt-10 max-w-[50rem]" data-case-clip="">
            <ProjectClip
              title={project.title}
              src={project.clip.src}
              poster={project.clip.poster}
              alt={project.clip.alt}
              frameClassName={accent.outline}
              className="w-full"
              sizes="(max-width: 896px) 100vw, 50rem"
              priority
            />
          </div>
        )}

        {study.problems.map((problem, i) => (
          <section
            key={problem.id}
            id={problem.id}
            aria-labelledby={`${problem.id}-heading`}
            className="mt-16 scroll-mt-24 md:mt-20"
          >
            <p className={`${KICKER} ${accent.subtitle}`} aria-hidden="true">
              Problem {i + 1} of {study.problems.length}
            </p>
            <h2
              id={`${problem.id}-heading`}
              className="mt-2 max-w-3xl text-2xl font-bold tracking-tight text-balance text-slate-50 md:text-[2rem]/tight"
            >
              {problem.heading}
            </h2>
            {problem.blocks.map((block, j) => (
              <Fragment key={j}>{renderBlock(block)}</Fragment>
            ))}
          </section>
        ))}

        <footer className="mt-16 border-t border-white/8 pt-8 md:mt-20">
          <p className={PROSE}>
            <Inline text={study.closing} />
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link href={`/projects/${project.slug}`} className={`${BUTTON} ${QUIET}`}>
              {project.title}’s page
            </Link>
            <a
              href={study.source.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${BUTTON} ${QUIET}`}
            >
              <FiGithub className="h-4 w-4" aria-hidden="true" />
              {study.source.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </footer>
      </article>
    </main>
  )
}

/** Live demo in the project's color and Source, as on the project's page. */
function ProjectLinks({
  project,
  accent,
  className,
}: {
  project: Project
  accent: Accent
  className: string
}) {
  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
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
  )
}

function renderBlock(block: CaseStudyBlock): ReactNode {
  switch (block.kind) {
    case 'text':
      return (
        <div className="mt-8">
          {block.heading && <h3 className="text-lg font-bold text-slate-100">{block.heading}</h3>}
          <div className={`space-y-4 ${block.heading ? 'mt-2' : ''}`}>
            {block.paragraphs.map((p) => (
              <p key={p} className={PROSE}>
                <Inline text={p} />
              </p>
            ))}
          </div>
        </div>
      )
    case 'flow':
      return (
        <div className="mt-10" data-case-flow={block.flow.id}>
          {block.intro && (
            <p className={PROSE}>
              <Inline text={block.intro} />
            </p>
          )}
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-6">
            <FlowDiagram flow={block.flow} />
          </div>
        </div>
      )
    case 'stats':
      return (
        <div className="mt-10 max-w-3xl" data-case-stats="">
          <dl className="grid gap-3 sm:grid-cols-3">
            {block.items.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-white/3 px-4 py-3.5"
              >
                <dt className="sr-only">{item.label}</dt>
                <dd className="text-2xl font-bold tracking-tight text-slate-50 tabular-nums">
                  {item.value}
                </dd>
                <dd aria-hidden="true" className="mt-1 text-sm leading-snug text-slate-400">
                  {item.label}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 max-w-[40rem] text-sm leading-relaxed text-slate-400">
            <Inline text={block.note} />
          </p>
        </div>
      )
    case 'links':
      return (
        <nav className="mt-8 max-w-[40rem]" aria-label={block.heading}>
          <h3 className={`${KICKER} text-slate-400`}>{block.heading}</h3>
          <ul className="mt-2 space-y-1">
            {block.items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="-my-1 inline-flex items-start gap-1.5 rounded-md py-1.5 text-sm leading-snug text-sky-300 underline decoration-sky-300/30 underline-offset-4 hover:text-sky-200 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  {item.label}
                  <FiArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )
  }
}

/** The title with the project's name, before the colon, in the project's color. */
function TitleText({ title, accent }: { title: string; accent: Accent }) {
  const at = title.indexOf(':')
  if (at < 0) return <>{title}</>
  return (
    <>
      <span className={accent.subtitle}>{title.slice(0, at)}</span>
      {title.slice(at)}
    </>
  )
}

/** A paragraph's text, with `backticked` runs set as code. */
function Inline({ text }: { text: Paragraph }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith('`') && part.endsWith('`') ? (
          <code
            key={i}
            className="rounded-md bg-white/6 px-1.5 py-0.5 font-mono text-[0.875em] text-sky-100 [overflow-wrap:anywhere]"
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  )
}
