import type { Project } from '@/lib/types'

/**
 * The projects, in the owner's order (2026-11-24): Portfolio Rank, NetTrailers.
 * Echo, Scout and GeminiGPT were retired on 2026-11-08 (their old pages redirect
 * to /projects, next.config.mjs).
 */
export const projects: Project[] = [
  {
    id: 6,
    slug: 'portfolio-rank',
    title: 'Portfolio Rank',
    wordmark: (
      <>
        Portfolio <span className="text-[#fbbf24]">Rank</span>
      </>
    ),
    subTitle: 'The Developer Portfolio Leaderboard',
    des: `2,000+ developer portfolios from Emma Bostian's open developer-portfolios list, ranked by head-to-head votes instead of A to Z. Pick the better of two in about five seconds, browse every site with a real screenshot, Lighthouse scores and code checks, or add your own portfolio and see how it compares.`,
    summary: `2,000+ developer portfolios from Emma Bostian's open list, ranked by head-to-head votes instead of A to Z. Vote on a matchup, or add your own portfolio and see how it compares.`,
    highlight: `Votes in face-offs become an ELO leaderboard, with one vote per person per matchup enforced in the database. The starting rank comes from checks my code runs on each site.`,
    clip: {
      src: '/projects/clips/portfolio-rank.mp4',
      poster: '/projects/clips/portfolio-rank-poster.webp',
      alt: 'Portfolio Rank: voting between two portfolios, head to head',
    },
    images: [
      {
        src: '/projects/portfolio-rank/1-home.webp',
        alt: 'Portfolio Rank: the best developer portfolios, ranked, with the top ranked right now',
      },
      {
        src: '/projects/portfolio-rank/2-rank.webp',
        alt: 'Portfolio Rank: which portfolio is better? Two portfolios side by side',
      },
      {
        src: '/projects/portfolio-rank/3-top.webp',
        alt: "Portfolio Rank's leaderboard, ranked by ELO from head-to-head votes",
      },
    ],
    icon: '/projects/icons/portfolio-rank.png',
    accent: 'portfolio-rank',
    tags: ['Next.js', 'Gemini', 'Turso', 'Playwright', 'Cloudflare Workers'],
    features: [
      'Head-to-head voting',
      'ELO leaderboard',
      'A screenshot of every site',
      'Search and role filters',
    ],
    technologies: {
      Frontend: {
        descriptionParts: [
          {
            text: 'Face-off voting, the leaderboard and a searchable catalog of every portfolio',
            icons: [{ icon: 'next.svg' }, { icon: 're.svg' }, { icon: 'ts.svg' }],
          },
          {
            text: 'Browse UI and portfolio cards',
            icons: [{ icon: 'tail.svg' }],
          },
        ],
      },
      Backend: {
        descriptionParts: [
          {
            text: 'GitHub sign-in, so each person gets one vote per matchup',
            icons: [{ icon: 'nextAuth.png' }],
          },
          {
            text: 'Votes, ELO scores and the catalog in Turso (libSQL), written atomically',
            icons: [{ icon: 'sqlite.svg' }],
          },
          {
            text: 'Gemini reads each page to check it is a portfolio and name the roles it shows',
            icons: [{ icon: 'gemini.svg' }],
          },
        ],
      },
      Cloud: {
        descriptionParts: [
          {
            text: 'A screenshot of every portfolio, taken with Playwright',
            icons: [{ icon: 'playwright.svg' }],
          },
          {
            text: 'Hosted on Cloudflare Workers, with daily GitHub Actions that sync the list and refresh screenshots and scores',
            icons: [{ icon: 'cloudflare.svg' }, { icon: 'github.png' }],
          },
        ],
      },
    },
    // The story: the owner's own account (2026-11-26) of where it came from, shaped around
    // the three things he wanted. Dates from git: emmabostian/developer-portfolios' first
    // commit (2019-09-13), Ali Spittel's tweet (its id dates it 2019-09-11 UTC), and
    // n8watkins/portfolio-rank's first commit (2026-06-12); no older repo of his exists.
    // Features and flags checked against that repo's code and wrangler.jsonc (2026-11-29).
    story: {
      lede: "Emma Bostian's developer-portfolios is one of the best collections on GitHub. It was also just a list, and I wanted three things from it that a list can't do.",
      sections: [
        {
          id: 'list',
          title: 'Just a list',
          paragraphs: [
            'In September 2019, Ali Spittel asked developers on Twitter to share their portfolios. That tweet inspired Emma Bostian to start a GitHub repo called developer-portfolios, and thousands of developers have added theirs since.',
            'It is one long README, sorted A to Z, one link per person. To learn anything about a portfolio, you have to open it.',
          ],
        },
        {
          id: 'wants',
          title: 'What I wanted from it',
          quote:
            "I don't just want a list. I want to search it, and know which ones are front end or back end, without digging through GitHub.",
          paragraphs: [
            "And I wanted to put my portfolio next to everyone else's: see what I'm doing right and wrong, and what they're doing right and wrong. In June 2026 I started building all three.",
          ],
        },
        {
          id: 'search',
          kicker: 'One: search it',
          title: 'Two thousand portfolios, without two thousand tabs',
          nav: 'Search it',
          paragraphs: [
            "A daily job syncs the list from Emma's repo, and Playwright takes a screenshot of every site, so you can see a portfolio before you open it.",
            'Search by name, role or domain. Each result opens its own page, with the screenshot, Lighthouse scores and what the checks found.',
          ],
          media: { image: 0, caption: 'The home page, with the top ranked right now.' },
        },
        {
          id: 'roles',
          kicker: 'Two: front end or back end',
          title: 'Sorted by what people do',
          nav: 'Front end or back end',
          paragraphs: [
            'About half the people on the list write their role next to their name: “Full Stack Developer”, “Flutter Developer”. Portfolio Rank turns those words into filters: Frontend, Backend, Full Stack, Mobile, AI / ML, Design / UX and more. One tap answers the question I used to answer by opening GitHub.',
            'Gemini reads each page for just two things: is this really a portfolio, and what roles does the person do.',
          ],
        },
        {
          id: 'compare',
          kicker: 'Three: compare mine',
          title: 'Two portfolios, side by side',
          nav: 'Compare mine',
          paragraphs: [
            "Nobody votes if every vote means visiting two strangers' websites, so the screenshots do the heavy lifting: a face-off puts two portfolios side by side, you pick the better one in about five seconds, and ELO turns the picks into a leaderboard.",
            "Official votes take a GitHub sign-in, one per person per matchup, enforced by the database in a single transaction so two requests can't race past the check. A portfolio starts with a rank from checks my own code runs on its site; your votes decide who rises.",
          ],
          media: { image: 1, caption: 'A face-off: two portfolios side by side. Pick the better one.' },
        },
        {
          id: 'today',
          title: 'Today',
          paragraphs: [
            'More than 2,000 portfolios, each with a screenshot, searchable, filterable and ranked by votes. You get ten practice votes without an account, and you can add your own portfolio through a short GitHub form.',
            'The last piece of what I wanted, grading your own portfolio against the rest, is built and waiting to be switched on.',
          ],
          features: true,
          timeline: [
            { when: 'September 2019', what: "Ali Spittel's tweet, and Emma Bostian starts developer-portfolios" },
            {
              when: 'June 2026',
              what: 'The first version: browse, search, a screenshot of every site, face-offs and GitHub sign-in',
            },
            { when: 'June 2026', what: 'The list syncs itself every day' },
            { when: 'November 2026', what: 'Onto Cloudflare Workers, then its own address, portfoliorank.dev' },
            { when: 'November 2026', what: 'Starting ranks from code checks; Gemini only reads for portfolio and roles' },
          ],
          media: { image: 2, caption: 'The leaderboard, ranked by ELO from head-to-head votes.' },
        },
      ],
    },
    credits: [
      {
        name: "Emma Bostian's developer-portfolios",
        href: 'https://github.com/emmabostian/developer-portfolios',
        note: 'The community list every portfolio here comes from, curated by Emma and thousands of contributors since 2019. Go star it.',
      },
      {
        name: 'Ali Spittel',
        href: 'https://twitter.com/ASpittel/status/1171604728951779328',
        note: 'Her 2019 tweet asking developers to share their portfolios is what started the list.',
      },
    ],
    invite: {
      heading: 'Vote, or add your portfolio',
      body: 'Pick the better of two portfolios in about five seconds, or add yours through a short GitHub form: it joins the list, gets its screenshot and goes into the face-offs.',
      label: 'Add yours on Portfolio Rank',
      href: 'https://portfoliorank.dev/',
    },
    github: 'https://github.com/n8watkins/portfolio-rank',
    liveSite: 'https://portfoliorank.dev',
  },
  {
    id: 2,
    slug: 'net-trailers',
    title: 'NetTrailers',
    subTitle: 'AI-Powered Netflix Clone',
    des: `A Netflix-style streaming app with an AI brain. Describe what you're in the mood for in plain language and Gemini turns it into tailored picks, while a personalized "Recommended For You" engine learns from your watch history and feedback. Plus TMDB-powered browsing and trailers, secure sign-in, and collections of your own.`,
    summary: `A Netflix-style streaming app with an AI brain: describe your mood in plain language and Gemini turns it into picks, while a recommender learns your taste and explains each one.`,
    highlight: `A Gemini analyzer turns a plain-language mood into a media type, genres and a vibe, behind a router that falls back to another model when one is busy, and every pick says why it surfaced.`,
    clip: {
      src: '/projects/clips/net-trailer.mp4',
      poster: '/projects/clips/net-trailer-poster.webp',
      alt: "NetTrailers' home page: the featured titles, then the Trending and Top Rated rows",
    },
    images: [
      {
        src: '/projects/net-trailer/1-app.webp',
        alt: 'NetTrailers: a featured title with Play and More Info, and the box to describe a mood below it',
      },
      {
        src: '/projects/net-trailer/2-rows.webp',
        alt: 'NetTrailers: Trending and Top Rated rows from TMDB',
      },
      {
        src: '/projects/net-trailer/3-guest.webp',
        alt: 'NetTrailers as a guest: the Comedy Movies page, a grid of posters with ratings and no account needed',
      },
    ],
    icon: '/projects/icons/net-trailer.png',
    accent: 'net-trailer',
    tags: ['Next.js', 'Gemini', 'TMDB', 'Turso', 'Cloudflare Workers'],
    features: [
      'Describe a mood, get picks',
      'Learns your taste',
      'Shows what it has learned',
      'Voice search',
    ],
    technologies: {
      Frontend: {
        descriptionParts: [
          {
            text: 'A responsive design with modern UI components',
            icons: [{ icon: 're.svg' }, { icon: 'tail.svg' }],
          },
          {
            text: 'Leveraging Next.js for SSR, SSG, and efficient routing',
            icons: [{ icon: 'next.svg' }],
          },
          {
            text: 'Enhancing reliability with type safety',
            icons: [{ icon: 'ts.svg' }],
          },
        ],
      },
      Backend: {
        descriptionParts: [
          {
            text: 'AI recommendations powered by Gemini - natural-language search that reads your intent, plus a personalized engine that learns from your history with a feedback loop',
            icons: [{ icon: 'gemini.svg' }],
          },
          {
            text: 'Sign-in with Auth.js: a GitHub account or a link by email',
            icons: [{ icon: 'nextAuth.png' }],
          },
          {
            text: 'Collections, ratings and profiles in Turso (libSQL), through Drizzle',
            icons: [{ icon: 'sqlite.svg' }, { icon: 'drizzle.png' }],
          },
        ],
      },
      Cloud: {
        descriptionParts: [
          {
            text: 'Runs on Cloudflare Workers through OpenNext; every push to main deploys',
            icons: [{ icon: 'cloudflare.svg' }, { icon: 'github.png' }],
          },
        ],
      },
    },
    // The story, by what changed rather than when (owner, 2026-11-29: "I'm not the biggest
    // fan of a specific timeline"; the moves between databases and hosts are left to the
    // stack panel). Every feature is in the net_trailers repo: the AI search
    // (components/pages/SmartSearchClient.tsx, utils/gemini/promptBuilder.ts, "Ask for more"
    // in components/smartSearch/SmartSearchActions.tsx, the example moods in
    // constants/exampleMoods.ts, rows from AI collections per its README), the Recommended For
    // You row and its insights window (components/recommendations/), the For You page
    // (components/forYou/ForYouClient.tsx: "Ranked by AI, with a reason for each"), the
    // model router, rankings, the community page, threads and polls. 1,681 commits on its
    // main branch on 2026-11-29.
    story: {
      lede: "NetTrailers began as a Netflix clone. Years later I came back to it with an AI-first approach: now you tell it the mood you're in, and it finds what to watch.",
      sections: [
        {
          id: 'clone',
          title: 'From a Netflix clone to AI first',
          nav: 'From a clone to AI first',
          paragraphs: [
            'NetTrailers started out as a Netflix clone. Then I watched AI become part of almost everything I build, and I wanted to see how far I could transform it with AI.',
            'The first pass back was the basics a real app needs: a guest mode so anyone can look around, search that updates as you type, and lists of your own. Then the AI went in.',
          ],
          media: { image: 0, caption: 'The front door: a featured title with Play and More Info, and the box to describe a mood.' },
        },
        {
          id: 'mood',
          title: 'Search by mood, not by genre',
          paragraphs: [
            "Netflix hands you recommendations. Here you ask for them. Describe what you're in the mood for in plain words, or say it out loud with the mic, and Gemini reads it for a media type, genres and a vibe, then builds a row to match. “Cozy rainy-day mysteries” works. So does “mind-bending sci-fi.”",
            "That's how I actually pick something to watch: by mood, not by genre. If the first picks are close but not quite it, ask for more and it keeps going from there. A set you like saves as a collection, and it shows up as a row on your home page.",
          ],
          media: {
            image: 1,
            caption: 'The home rows. A row built from your own words shows up the same way.',
          },
        },
        {
          id: 'taste',
          title: 'Picks that explain themselves',
          paragraphs: [
            'A “Recommended For You” row learns from what you like, hide and save, and a window shows what it has learned about your taste, so the picks never feel like a black box.',
            'The For You page starts from titles instead of words: pick a few you love, and Gemini ranks picks for you, each with the reason it surfaced. A router sits in front of the models, so when one is busy it falls back to another instead of failing.',
          ],
        },
        {
          id: 'community',
          title: 'Room for other people',
          paragraphs: [
            "This is where it stopped being a clone: you can rank your favorite titles and publish the ranking, browse everyone else's on a community page, and talk in a forum with threads and polls. Collections can be shared by link.",
          ],
        },
        {
          id: 'try',
          title: 'Try it as a guest',
          paragraphs: [
            'More than 1,600 commits after that first clone, NetTrailers is live, and you need no account to look around.',
          ],
          features: true,
          media: {
            image: 2,
            caption: 'Browsing as a guest: every genre opens to a grid of posters, no account needed.',
          },
        },
      ],
    },
    github: 'https://github.com/n8watkins/net_trailers',
    liveSite: 'https://net-trailers.n8builds.dev',
  },
]

export const techNameMapping = {
  //FRONTEND
  //----->Frameworks
  're.svg': 'React',
  'next.svg': 'Next.js',
  'ts.svg': 'TypeScript',
  //----->Styling & UI Libraries
  'tail.svg': 'Tailwind CSS',
  'shadcn.png': 'ShadCN UI',
  //----->Animation & Interaction
  'three.svg': 'Three.js',
  'gsap.svg': 'GSAP',
  'fm.svg': 'Framer Motion',

  // BACKEND
  //----->Runtime & Logic
  'node.png': 'Node.js',
  'prisma.png': 'Prisma',
  'jest.png': 'Jest',
  //----->API
  'graphql.png': 'GraphQL',
  'apollo.png': 'Apollo',
  'paypal.png': 'Paypal API',
  'stripe.png': 'Stripe API',
  'wha.svg': 'WhatsApp API',
  'insta.svg': 'Instagram API',
  'gpt.png': 'ChatGPT API',
  'gemini.svg': 'Gemini API',
  'socketio.svg': 'Socket.IO',
  'websocket.svg': 'WebSocket',
  'sqlite.svg': 'SQLite',
  'railway.svg': 'Railway',
  //----->Auth
  'clerk.svg': 'Clerk',
  'nextAuth.png': 'NextAuth',
  'zod.png': 'Zod',

  // Infrastructure
  //----->Media & Storage
  'cloud.svg': 'Cloudinary',
  //----->databases
  'firebase.png': 'Firebase',
  'aws.png': 'AWS',
  'google.png': 'Google Cloud Platform',
  'websearch.svg': 'Web search',
  'mongo.png': 'MongoDB',
  'supabase.png': 'Supabase',
  'PostgreSQL.png': 'PostgreSQL',
  'mysql.png': 'MySQL',
  //----->hosting
  'github.png': 'GitHub',
  'awsAmplify.png': 'Amplify',
  'vercel.png': 'Vercel',
  'netlify.png': 'Netlify',
  'heroku.png': 'Heroku',
  'host.svg': 'Hostinger',
  'digitalocean.png': 'DigitalOcean',
  'replit.png': 'Replit',
  'render.svg': 'Render',
  'railway.png': 'Railway',
  'drizzle.png': 'Drizzle ORM',
  'express.svg': 'Express.js',
  'axios.svg': 'Axios',
  'sentry.png': 'Sentry',
  'eslint.png': 'ESLint',
  'vite.svg': 'Vite',
  'docker.svg': 'Docker',

  //----->Containerization & Orchestration
  'dock.svg': 'Docker',
  'playwright.svg': 'Playwright',
  'kubernetes.png': 'Kubernetes',
  'github.svg': 'GitHub',
  'cloudflare.svg': 'Cloudflare',
}
