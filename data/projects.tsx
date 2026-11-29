import type { Project } from '@/lib/types'

/**
 * The projects, in the owner's order (2026-11-24): Portfolio Rank, NetTrailers, Wren.
 * Wren replaced Echo, Scout and GeminiGPT, retired on 2026-11-08 (their old pages
 * redirect to Wren's, next.config.mjs).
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
            "In September 2019, Ali Spittel asked developers on Twitter to share their portfolios. That tweet inspired Emma Bostian to start a GitHub repo called developer-portfolios, and thousands of developers have added theirs since. It's a great place to see how other people present their work.",
            'It is also one long README, sorted A to Z, one link per person. To learn anything about a portfolio, you have to open it.',
          ],
        },
        {
          id: 'wants',
          title: 'What I wanted from it',
          quote:
            "I don't just want a list. I want to search it, and know which ones are front end or back end, without digging through GitHub.",
          paragraphs: [
            "And I wanted to put my portfolio next to everyone else's: see what I'm doing right and wrong, and what they're doing right and wrong.",
            'So that is what I set out to build, in June 2026: search it, sort it by role, compare mine.',
          ],
        },
        {
          id: 'search',
          kicker: 'One: search it',
          title: 'Two thousand portfolios, without two thousand tabs',
          nav: 'Search it',
          paragraphs: [
            "A daily job syncs the list from Emma's repo, so the site keeps up as people add themselves. Playwright visits every site and takes a screenshot, so you can see a portfolio before you open it.",
            'Then search by name, role or domain. Each result opens its own page, with the screenshot, Lighthouse scores and what the checks found.',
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
            "Comparing was the hard part. Nobody votes if every vote means visiting two strangers' websites, so the screenshots do the heavy lifting: a face-off puts two portfolios side by side, you pick the better one in about five seconds, and ELO turns the picks into a leaderboard.",
            "A leaderboard nobody trusts is worthless, so votes are what I guard hardest. Official votes take a GitHub sign-in, one per person per matchup, and the database enforces it in a single transaction, so two requests can't race past the check.",
            'A portfolio starts with a rank from checks my own code runs on its site. From there, your votes decide who rises.',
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
        alt: 'NetTrailers: a featured title with Play and More Info',
      },
      {
        src: '/projects/net-trailer/2-rows.webp',
        alt: 'NetTrailers: Trending and Top Rated rows from TMDB',
      },
      {
        src: '/projects/net-trailer/3-intro.webp',
        alt: "NetTrailers' welcome: quick start, browse features or watch a demo",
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
    // The story: the net_trailers repo, told by era. Dates from its git history: first
    // commit 2023-01-14 (the 2023 tree: Banner, Row, Modal, VideoPlayer, Firebase sign-up),
    // eight commits to 2023-03-04, back on 2025-09-17, Gemini 2025-11-03, voice 2025-11-08,
    // the recommendation engine 2025-11-09, rankings 2025-11-11, forum and polls 2025-11-12,
    // the model router 2025-11-18, Turso and Auth.js 2026-06-20, Cloudflare Workers
    // 2026-11-03 (its n8builds.dev address 2026-11-10), the For You page 2026-11-09.
    story: {
      lede: 'NetTrailers started in January 2023 as a Netflix clone, purely that. Two and a half years later I came back to it, and it kept growing.',
      sections: [
        {
          id: 'clone',
          kicker: 'January 2023',
          title: 'A Netflix clone, and nothing more',
          paragraphs: [
            'Movies and shows from TMDB, a big featured title up top, rows you scroll sideways, and a window that plays the trailer. Sign-up and log-in ran on Firebase. That was the whole app.',
            'Eight commits between January and March 2023, then I set it aside.',
          ],
          media: { image: 0, caption: 'Still the front door: a featured title with Play and More Info.' },
        },
        {
          id: 'back',
          kicker: 'September 2025',
          title: 'Picking it back up',
          paragraphs: [
            'In September 2025 I opened it again. First the basics a real app needs: a guest mode so anyone can look around without an account, search that updates as you type, favorites and a watchlist.',
            'By October it had lists of your own and a Child Safety Mode that keeps mature titles out.',
          ],
        },
        {
          id: 'ai',
          kicker: 'November 2025',
          title: 'Then it learned to listen',
          paragraphs: [
            "In November 2025 I added Gemini. Describe what you're in the mood for in plain words, or say it out loud with the mic, and Gemini reads it for a media type, genres and a vibe, then builds a row to match. “Rainy day vibes” works. So does “mind-bending thrillers.”",
            'The same month came a “Recommended For You” row that learns from what you like, hide and save, with a window that shows what it has learned about your taste. A router now sits in front of the models, so when one is busy the search falls back to another instead of failing.',
          ],
          media: {
            image: 1,
            caption: 'The home rows. A row built from your own words shows up the same way.',
          },
        },
        {
          id: 'community',
          kicker: 'Also November 2025',
          title: 'Room for other people',
          paragraphs: [
            'A clone is a solo thing. This was the point where it stopped being one: you can rank your favorite titles and publish the ranking, browse everyone else\'s on a community page, and talk in a forum with threads and polls. Collections can be shared by link.',
          ],
        },
        {
          id: 'rebuilt',
          kicker: '2026',
          title: 'New plumbing',
          paragraphs: [
            'In June 2026 it moved off Firebase onto Turso, a SQLite database, with Auth.js for sign-in. In November 2026 it moved from Vercel to Cloudflare Workers, with sign-in links sent through Cloudflare Email.',
            'It also got a For You page: pick a few titles you love, and Gemini ranks picks for you, each with the reason it surfaced.',
          ],
        },
        {
          id: 'try',
          title: 'Try it as a guest',
          paragraphs: [
            'More than 1,600 commits after that first clone, NetTrailers is live. Describe a mood, browse the rows, save what you find and watch the trailers.',
          ],
          features: true,
          media: {
            image: 2,
            caption: 'The welcome: start quickly, look around the features, or watch a demo.',
          },
        },
      ],
    },
    github: 'https://github.com/n8watkins/net_trailers',
    liveSite: 'https://net-trailers.n8builds.dev',
  },
  {
    // Live and public since 2026-11-09 (it was the "New AI app, in progress" card); a full
    // project card since round 5 of 2026-11-09. Copy from its README and docs/DECISIONS.md.
    id: 7,
    slug: 'wren',
    title: 'Wren',
    subTitle: 'An AI assistant that researches and remembers',
    des: `An AI assistant you can type or talk to, that researches the web for you and remembers what you save. Try it as a guest with no sign-up: Wren answers as it writes. Sign in with GitHub or an email link for voice, saved chats, research runs that show every search and cite only the pages they read, and a Memory library you can search by meaning. It's a free demo on Gemini's free tier, so don't share anything private with it; for real use, add your own Gemini key.`,
    summary: `An AI assistant you can type or talk to, that researches the web for you and remembers what you save. Try it as a guest, no sign-up: it answers as it writes.`,
    highlight: `Each person gets their own Durable Object on Cloudflare, with their chats, memory and daily meter in its own SQLite database, so one person's data can't be reached through another's id.`,
    clip: {
      src: '/projects/clips/wren.mp4',
      poster: '/projects/clips/wren-poster.webp',
      alt: 'Wren as a guest: asking what to look for in an e-bike under $1,500, and the answer streaming in',
    },
    images: [
      {
        src: '/projects/wren/1-welcome.webp',
        alt: "Wren's first screen: What are we working on? with three suggested questions",
      },
      {
        src: '/projects/wren/2-answer.webp',
        alt: 'Wren answering a guest: what to look for in an e-bike under $1,500',
      },
      {
        src: '/projects/wren/3-how-it-works.webp',
        alt: 'How Wren works: talk or type, research, memory, and your key and limits',
      },
    ],
    icon: '/projects/icons/wren.svg',
    mark: 'wren',
    accent: 'wren',
    tags: ['Next.js', 'Cloudflare Workers', 'Durable Objects', 'Gemini', 'Gemini Live', 'Better Auth'],
    features: [
      'Answers as it writes',
      'Talk to it, and talk over it to interrupt',
      'Research that cites its sources',
      'A Memory library searched by meaning',
    ],
    technologies: {
      Frontend: {
        descriptionParts: [
          {
            text: 'One chat where typing and talking are both always there, streamed as Wren writes',
            icons: [{ icon: 'next.svg' }, { icon: 're.svg' }, { icon: 'ts.svg' }],
          },
        ],
      },
      Backend: {
        descriptionParts: [
          {
            text: 'Gemini for chat, with a fallback model when one is busy, and embeddings for Memory',
            icons: [{ icon: 'gemini.svg' }],
          },
          {
            text: "Voice through Gemini Live, relayed by each person's agent, landing in the same chat as text",
            icons: [{ icon: 'gemini.svg' }, { icon: 'websocket.svg' }],
          },
          {
            text: 'GitHub and email sign-in with Better Auth, sessions in D1',
            icons: [{ icon: 'sqlite.svg' }],
          },
          {
            text: 'Research runs search and read the web, and cite only the pages they opened',
            icons: [{ icon: 'websearch.svg' }],
          },
        ],
      },
      Cloud: {
        descriptionParts: [
          {
            text: 'One Worker on Cloudflare through OpenNext, with a Durable Object per person, Vectorize for Memory and R2 for files',
            icons: [{ icon: 'cloudflare.svg' }],
          },
          {
            text: 'Open source on GitHub, released with release-kit',
            icons: [{ icon: 'github.png' }],
          },
        ],
      },
    },
    // No made-up backstory (owner, 2026-11-29: "I wanted to go in and see if I can make a
    // ChatGPT-like assistant myself"): what it is, what it does, what it shows. Facts from
    // the wren repo's README and history (first commit and live 2026-11-09; voice, memory
    // and research in chat 2026-11-10). Nothing else on the site reads this story, so the
    // project can be removed by deleting this entry (and its redirect in next.config.mjs).
    story: {
      lede: 'My own ChatGPT-like assistant. I built it to see if I could.',
      sections: [
        {
          id: 'what',
          title: 'What it is',
          paragraphs: [
            "Wren is a chat assistant on Google's Gemini. You can type to it or talk to it, it can research the web for you, and it keeps a memory you can see. I started it on November 9, 2026, and it went live the same day.",
            "It's a free demo on Gemini's free tier, and it says so: a notice asks you not to share anything private, and using your own Gemini key is one tap away. The key stays in your browser.",
          ],
          media: { image: 0, caption: "Wren's first screen: what are we working on?" },
        },
        {
          id: 'does',
          title: 'What it does',
          paragraphs: [
            'Ask it something as a guest, five messages a day, no sign-up. Sign in with GitHub or an email link for voice, saved chats, research and memory.',
            'Tap the mic and talk, and talk over Wren to interrupt it; every spoken turn lands in the same chat as text. Turn on Research and it searches the web, reads the pages and cites only the ones it opened, while you watch the run. Memory keeps short facts on its own and anything you save, shows a "Saved to Memory" line with Undo, and searches by meaning.',
          ],
          features: true,
          media: {
            image: 1,
            caption: 'Wren answering a guest: what to look for in an e-bike under $1,500.',
          },
        },
        {
          id: 'under',
          title: 'What it shows under the hood',
          nav: 'Under the hood',
          paragraphs: ['One Next.js app on Cloudflare Workers, and the parts I wanted to get right:'],
          points: [
            "Every signed-in person gets their own Durable Object, holding their chats, memory and daily meter in its own SQLite database, so one person's data can't be reached through another's id.",
            'Chat falls back to a second Gemini model when the first is busy.',
            "Voice is a WebSocket to Gemini Live, relayed through each person's own agent.",
            'Memory searches by meaning with Vectorize, one namespace per person, and keeps saved files in R2.',
            'Guests pass a Cloudflare Turnstile check, with daily caps per network so the free tier stays fair.',
          ],
          media: {
            image: 2,
            caption: 'How Wren works: talk or type, research, memory, and your key and limits.',
          },
        },
      ],
    },
    github: 'https://github.com/n8watkins/wren',
    liveSite: 'https://wren.n8builds.dev',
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
