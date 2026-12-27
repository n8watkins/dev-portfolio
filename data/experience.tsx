export type WorkExperienceItem = {
  id: number
  company: string
  /**
   * The company's site, linked from its name. Tech for Pros (owner, 2026-11-08)
   * and Donovan Golf (2026-11-24) have one; the sites built for clients are `sites`.
   */
  companyUrl?: string
  /** Where the role is; left out when it isn't settled yet. */
  location?: string
  role: string
  period: string
  /** One line on what the company does, under its name, for a company the reader won't know. */
  about?: string
  /** A short list every visitor sees, with no click (owner, round 5 of 2026-11-09). */
  basics: string[]
  /**
   * The rest, for the roles with more to say (owner, round 5 of 2026-11-09):
   * a role with `more` gets the expand ("More"), a role without has none.
   */
  more?: string[]
  /**
   * The role's own picture, on the right of its row: a glimpse on hover that
   * stays, faded into the row, while the role is open (owner, round 4 of
   * 2026-11-09). Each role keeps its own: Tech for Pros a site it drafted,
   * Appturnity its own home page (the role is historical, so it stays
   * Appturnity, though the firm became Tech for Pros on 2026-11-01), Donovan
   * Golf its own site (owner, 2026-11-24).
   */
  image?: {
    src: string
    alt: string
    /**
     * Where the picture sits in the faded strip: a CSS object-position (default
     * top left), plus an optional zoom (1 = the full cover fit) around `origin`
     * (a CSS transform-origin, default the same as `position`).
     */
    position?: string
    zoom?: number
    /** The zoom while the role is open (the strip is taller then); defaults to `zoom`. */
    openZoom?: number
    origin?: string
  }
  /**
   * Sites I built there, still live: small preview cards that link to them,
   * with `more` when the role is open (owner, round 4 of 2026-11-09).
   * Clients whose sites are gone are described, never linked or named by
   * domain (owner, round 5 of 2026-11-09).
   */
  sites?: { label: string; url: string; shot: string }[]
  additional?: boolean
}

/**
 * The roles follow the resume of December 2026: its titles and claims, in the shorter
 * wording the owner approved on 2026-12-27. `basics` holds each role's two strongest lines.
 */
export const workExperience: WorkExperienceItem[] = [
  {
    // "Lead Software Engineer" (owner, 2026-12-27), as on the resume. The back end is a test
    // environment, so its line says so. No link and no picture: its real domain isn't
    // confirmed yet.
    id: 7,
    company: 'Lobi Technologies',
    role: 'Lead Software Engineer',
    // Owner, 2026-12-13: "its Los Angeles - PT position we dont need a company line".
    location: 'Los Angeles, CA · Part-time',
    period: 'December 2026 – Present',
    basics: [
      'Lead product design and engineering for a community event platform: event creation, voting and organizer tools.',
      'Designed a serverless backend on Cloudflare Workers, Hono and Neon PostgreSQL, now running as a test environment.',
    ],
    more: [
      'Built migration tooling that moves accounts, password hashes and the Points ledger to the new database, with zero differences found in local rehearsals.',
    ],
  },
  {
    id: 5,
    company: 'Tech for Pros',
    companyUrl: 'https://techforpros.com',
    location: 'Los Angeles, CA',
    role: 'Full-Stack Software Developer',
    period: 'August 2026 – Present',
    basics: [
      'Deployed AI receptionists in a 12-client pilot, handling ~120 missed calls a month per client, about 15% of them qualified leads.',
      'Consolidated separately deployed client sites into one shared Cloudflare Worker, with reusable templates and automated follow-up.',
    ],
    more: [
      'Migrated client call flows from Twilio to Telnyx, with business-first routing and staff handoffs.',
      'Designed a staging-first CI/CD workflow for AI-generated pull requests: full validation before merge, without redundant runs or wasted tokens.',
      'Turned how owners and staff work into written procedures, then automated warranty-expiration outreach and filling scheduling gaps.',
    ],
    image: {
      src: '/work/landscaping-verdant.webp',
      alt: 'A landscaping website drafted by Tech for Pros',
    },
  },
  {
    id: 1,
    company: 'Appturnity',
    location: 'Los Angeles, CA',
    role: 'Full-Stack Developer',
    period: 'March 2023 – June 2026',
    basics: [
      'Built or maintained 40+ Next.js sites across 120+ client accounts, with quote forms feeding several CRMs and tests that each request arrived.',
      'Scored 90+ in all four Lighthouse categories and met Core Web Vitals on mobile-first Next.js sites.',
    ],
    more: [
      'Architected searchable document retrieval with Next.js ISR and Firestore, with access rules that keep protected documents to property staff.',
      'Automated image-size audits that find oversized images before they slow down phones.',
    ],
    image: { src: '/experience/appturnity.webp', alt: "Appturnity's home page" },
    sites: [
      {
        label: 'riverwoodranch.web.app',
        url: 'https://riverwoodranch.web.app/',
        shot: '/experience/riverwoodranch.webp',
      },
      {
        label: 'comfort1hvac.com',
        url: 'https://comfort1hvac.com/',
        shot: '/experience/comfort1hvac.webp',
      },
    ],
  },
  {
    id: 6,
    company: 'Lifeline Clinical Labs',
    location: 'Los Angeles, CA · Contract',
    role: 'Full-Stack Developer',
    period: 'February 2024 – June 2024',
    basics: [
      'Built a Python and Gemini pipeline that reads hospital requisitions, enters the orders into the lab software and cross-checks them, ending manual re-entry of ~2,000 orders a month.',
      'Built a clinical intake pipeline with Next.js, Zod and Firebase Functions that syncs records and cuts duplicate entry.',
    ],
  },
  {
    id: 2,
    company: 'Donovan Golf Course Management',
    companyUrl: 'https://donovangolf.com',
    location: 'Pasadena, CA · Contract',
    role: 'Web Developer',
    period: 'June 2022 – January 2023',
    basics: [
      'Rebuilt six golf course websites with tee-time and event booking.',
      'Comparable monthly off-peak online bookings rose 30% on select courses after rollout, from 200 to 260.',
    ],
    more: [
      'Coordinated pre-launch booking tests with the web team, checking tee-time and event reservations against the existing backend.',
    ],
    image: {
      src: '/experience/donovangolf.webp',
      alt: "Donovan Golf's home page",
      position: '100% 0%',
      zoom: 2.2,
      openZoom: 1,
      origin: '100% 0%',
    },
    sites: [
      {
        label: 'arroyosecogc.com',
        url: 'https://www.arroyosecogc.com/',
        shot: '/experience/arroyoseco.webp',
      },
      {
        label: 'angelesnational.com',
        url: 'https://www.angelesnational.com/',
        shot: '/experience/angelesnational.webp',
      },
      {
        label: 'alhambragolf.com',
        url: 'https://www.alhambragolf.com/',
        shot: '/experience/alhambragolf.webp',
      },
      {
        label: 'debellgolf.com',
        url: 'https://debellgolf.com/',
        shot: '/experience/debellgolf.webp',
      },
      {
        label: 'mpgolfclub.com',
        url: 'https://www.mpgolfclub.com/',
        shot: '/experience/mpgolfclub.webp',
      },
      {
        label: 'lcfcountryclub.com',
        url: 'https://lcfcountryclub.com/',
        shot: '/experience/lcfcountryclub.webp',
      },
    ],
  },
  {
    id: 3,
    company: 'Realtek Solutions',
    location: 'Los Angeles, CA',
    role: 'Frontend Developer',
    period: 'July 2021 – May 2022',
    basics: [
      'Launched 5+ small-business websites with reusable React and Tailwind components.',
      'Cut page-load times ~40% with image compression and lazy loading.',
    ],
  },
  {
    id: 4,
    company: 'The Coder School',
    location: 'Santa Monica, CA',
    role: 'Programming Instructor',
    period: 'June 2024 – November 2026',
    additional: true,
    basics: [
      'Taught JavaScript, Python and application development, including the responsible use of AI coding tools.',
    ],
    image: {
      src: '/experience/coderschool.webp',
      alt: "The Coder School Santa Monica's site",
      position: '50% 0%',
      zoom: 1.9,
      origin: '37% 12%',
    },
  },
]
