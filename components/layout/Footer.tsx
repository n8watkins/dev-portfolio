'use client'

import { FaXTwitter, FaTwitch, FaYoutube } from 'react-icons/fa6'
import { motion } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SCROLL_TO_KEY } from '@/lib/returnTo'
import PauseOffscreen from '@/components/ui/PauseOffscreen'
import { FiGithub } from 'react-icons/fi'
import { CiLinkedin } from 'react-icons/ci'
import { LuSend } from 'react-icons/lu'
import { fadeInVariants, defaultAnimationConfig } from '@/lib/animations'
import SiteDoors from '@/components/ui/SiteDoors'
import { CONTACT_EMAIL } from '@/lib/contactForm'
import { RESUME_VIEW_URL } from '@/lib/resume'
import CookieSettingsButton from '@/components/consent/CookieSettingsButton'
import BuiltInPublic from '@/components/ui/BuiltInPublic'
import { N8BUILDS, N8GAMES, PORTFOLIO_RANK, TECH_FOR_PROS } from '@/lib/sites'

const ICON_BUTTON =
  'inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-600 text-slate-200 transition-all duration-200 hover:border-sky-400/60 hover:text-sky-300 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-400 sm:h-11 sm:w-11'
const LINK =
  'flex w-fit items-center gap-2 text-sm text-slate-400 transition-colors duration-200 hover:text-sky-300'

/**
 * The streaming links (Twitch, YouTube) stay hidden until streaming starts,
 * as on n8builds.dev; flip this then.
 */
const STREAMING = false

const GITHUB_URL = 'https://github.com/n8watkins'
const LINKEDIN_URL = 'https://www.linkedin.com/in/n8watkins/'
const X_URL = 'https://x.com/n8watkins'

/** The contact card's round buttons. */
const CONTACT_SOCIALS = [
  { href: LINKEDIN_URL, label: 'LinkedIn', Icon: CiLinkedin, size: 'h-6 w-6' },
  { href: X_URL, label: 'X', Icon: FaXTwitter, size: 'h-4 w-4' },
  { href: GITHUB_URL, label: 'GitHub', Icon: FiGithub, size: 'h-5 w-5' },
]

const socials = [
  { href: GITHUB_URL, label: 'GitHub', Icon: FiGithub, pad: 'p-3' },
  { href: LINKEDIN_URL, label: 'LinkedIn', Icon: CiLinkedin, pad: 'p-2' },
  { href: X_URL, label: 'X', Icon: FaXTwitter, pad: 'p-3' },
  ...(STREAMING
    ? [
        { href: 'https://youtube.com/@n8builds', label: 'YouTube', Icon: FaYoutube, pad: 'p-3' },
        { href: 'https://twitch.tv/n8builds', label: 'Twitch', Icon: FaTwitch, pad: 'p-3' },
      ]
    : []),
]

type SitemapLink = {
  label: string
  href: string
  external?: boolean
  /** A home page section: from another page, go home and scroll there (as the nav does). */
  home?: string
  /** Opens the contact panel. */
  contact?: boolean
}

/** The site map (owner, 2026-11-08): the home page's sections, the pages, and my other sites. */
const sitemap: { title: string; links: SitemapLink[] }[] = [
  {
    title: 'Portfolio',
    links: [
      { label: 'About', href: '/#about', home: 'about' },
      { label: 'Projects', href: '/#projects', home: 'projects' },
      { label: 'Experience', href: '/#experience', home: 'experience' },
      { label: 'Contact', href: '#contact', contact: true },
    ],
  },
  {
    title: 'Pages',
    links: [
      { label: 'Projects', href: '/projects' },
      { label: 'Stack', href: '/stack' },
      { label: 'About me', href: '/about' },
      { label: 'Resume', href: RESUME_VIEW_URL, external: true },
    ],
  },
  {
    // Words only, like the other columns (owner, 2026-12-27: no icons here).
    title: 'My sites',
    links: [
      { label: N8BUILDS.name, href: N8BUILDS.url, external: true },
      { label: TECH_FOR_PROS.domain, href: TECH_FOR_PROS.url, external: true },
      { label: PORTFOLIO_RANK.domain, href: PORTFOLIO_RANK.url, external: true },
      { label: N8GAMES.name, href: N8GAMES.url, external: true },
      { label: 'Build log', href: `${N8BUILDS.url}/builds`, external: true },
      { label: 'Source code', href: 'https://github.com/n8watkins/dev-portfolio', external: true },
    ],
  },
]

/** A link to a home page section: scrolls there on the home page, or goes home and then scrolls. */
function HomeLink({ id, children }: { id: string; children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <Link
      href={pathname === '/' ? `#${id}` : '/'}
      scroll={pathname === '/' ? undefined : false}
      onClick={(e) => {
        if (pathname === '/') {
          e.preventDefault()
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          return
        }
        try {
          sessionStorage.setItem(SCROLL_TO_KEY, id)
        } catch {
          // Storage blocked: the link still goes home, to the top.
        }
      }}
      className={LINK}
    >
      {children}
    </Link>
  )
}

const Footer = () => {
  return (
    <footer className="xl:max-w-6xl 2xl:max-w-7xl pt-0 pb-20 lg:pb-12">
      {/* background grid */}
      <div className="w-full absolute left-0 1sm:-translate-y-52 -bottom-72 min-h-96 pointer-events-none">
        <Image
          src="/footer-grid.svg"
          alt=""
          unoptimized
          className="w-full h-full opacity-50 z-10 pointer-events-none"
          fill
          sizes="100vw"
        />
      </div>

      {/* #contact: where the contact links lead before the scripts have loaded. */}
      <div id="contact" className="px-4 pt-6 md:pt-20">
        {/* The whole section is one card (owner, 2026-12-27): the heading and the contact
            form's button, then the invitation with LinkedIn, X and GitHub. The email
            address is only in the form, and here for a visitor without scripts. */}
        {/* A slow light runs around the card's edge, inviting contact
            (.contact-glow in globals.css): still under reduced motion,
            paused off screen. */}
        {/* No fade-in: it would stay invisible until the scripts run, and contact links lead here. */}
        <PauseOffscreen className="contact-glow mb-8 w-full rounded-3xl p-[1.5px] shadow-xl shadow-black/30">
          <div className="relative overflow-hidden rounded-[22.5px] bg-[#0b1324] px-5 py-7 text-left sm:px-10 sm:py-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 -left-16 h-56 w-md rounded-full bg-cyan-500/12 blur-3xl"
            />
            <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-sky-400 uppercase">
                  Let&apos;s connect
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance text-slate-100 sm:text-4xl">
                  Let&apos;s build something <span className="text-sky-400">together</span>
                </h2>
              </div>
              <a
                href="#contact"
                aria-haspopup="dialog"
                className="inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-white px-7 text-base font-semibold text-slate-900 transition-colors duration-200 hover:bg-sky-100 sm:w-auto"
              >
                <LuSend className="h-4 w-4" aria-hidden="true" />
                Send me a message
              </a>
              <noscript>
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-sky-300 underline underline-offset-4">
                  {CONTACT_EMAIL}
                </a>
              </noscript>
            </div>
            <div className="relative mt-7 flex flex-col gap-5 border-t border-white/10 pt-6 md:flex-row md:items-center md:justify-between">
              <p className="text-base text-slate-400 md:text-lg">
                Hiring a full-stack developer, or have a project in mind? Reach out!
              </p>
              <div className="flex shrink-0 items-center gap-2.5">
                {CONTACT_SOCIALS.map(({ href, label, Icon, size }) => (
                  <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label} (new tab)`}
                    title={label}
                    className={ICON_BUTTON}
                  >
                    <Icon className={size} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </PauseOffscreen>
      </div>

      {/* The site footer: the two other sites as the hero's cards, a site map, then the fine print. */}
      <motion.div {...defaultAnimationConfig} variants={fadeInVariants} className="mt-14 px-4">
        <div className="grid gap-10 border-t border-white/8 pt-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-12">
          <div className="flex flex-col gap-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-300">
              Where I build and work
            </p>
            <SiteDoors />
          </div>
          <nav
            aria-label="Site map"
            // Each column as wide as its longest link (portfoliorank.dev), spread across
            className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-[repeat(3,auto)] sm:justify-between"
          >
            {sitemap.map((col) => (
              <div key={col.title} className="flex flex-col gap-2.5">
                <p className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
                  {col.title}
                </p>
                <ul className="flex flex-col gap-2">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.external ? (
                        <a
                          href={l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={LINK}
                        >
                          {l.label}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ) : l.contact ? (
                        <a href={l.href} aria-haspopup="dialog" className={LINK}>
                          {l.label}
                        </a>
                      ) : l.home ? (
                        <HomeLink id={l.home}>{l.label}</HomeLink>
                      ) : (
                        <Link href={l.href} className={LINK}>
                          {l.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col-reverse items-center justify-between gap-4 border-t border-white/6 pt-6 sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <p className="text-sm text-slate-400">Copyright © 2026 Nathan Watkins</p>
            {/* Reopens the analytics consent banner (components/consent). */}
            <CookieSettingsButton className="cursor-pointer text-sm text-slate-400 transition-colors duration-200 hover:text-sky-300" />
          </div>
          <nav aria-label="Footer social media links" className="flex items-center gap-1">
            {socials.map(({ href, label, Icon, pad }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View Nathan's ${label} profile`}
                className="h-11 w-11 rounded-full transition-all duration-200 hover:bg-slate-700/70 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <Icon className={`h-full w-full ${pad}`} aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>

        {/* The sign-off: where this site (and everything else I make) is built */}
        <div className="mt-8 flex justify-center">
          <BuiltInPublic />
        </div>
      </motion.div>
    </footer>
  )
}

export default Footer
