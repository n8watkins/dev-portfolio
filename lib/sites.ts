/**
 * The two sites this one leads to: n8builds.dev, where I build in public, and
 * Tech for Pros (techforpros.com), my SaaS for service businesses (owner,
 * 2026-11-01). Each with its mark, for components/ui/SiteIcon.tsx.
 */
export const N8BUILDS = {
  name: 'n8builds.dev',
  url: 'https://n8builds.dev',
  /** The lowercase n8 mark, on its own dark rounded tile. */
  icon: '/tab/n8-icon.png',
}

/**
 * Open source builds on n8builds.dev, for the hero card's "13 builds · all
 * open source": the build pages its /builds index links to (counted on the
 * live site, 2026-12-13: release-kit, Scribe, Pulse, Traybay, n8builds.dev,
 * the developer portfolio, Portfolio Rank, n8games, VoiceDock, OpenPing,
 * TL;DW, TubeVault and Solara), each with a public repo on GitHub. Not the
 * number of builds in the teaser under the projects, which picks a few.
 */
export const N8BUILDS_BUILD_COUNT = 13

export const TECH_FOR_PROS = {
  name: 'Tech for Pros',
  domain: 'techforpros.com',
  url: 'https://techforpros.com',
  /**
   * Its own icon (owner, 2026-12-12): the man at a laptop with a cyan arrow, on
   * its blue square, 256px. A copy of n8builds-web's public/brands/techforpros.webp
   * (made by its scripts/gen-techforpros-icon.mjs); the corners are rounded in CSS.
   * A new name, not the old worker's, so no browser or image cache keeps showing the worker.
   */
  icon: '/brand/techforpros-icon-2026-12.webp',
}

/** Two more sites of mine that the footer links to (owner, 2026-12-27). */
export const PORTFOLIO_RANK = { name: 'Portfolio Rank', domain: 'portfoliorank.dev', url: 'https://portfoliorank.dev' }
export const N8GAMES = { name: 'n8games', url: 'https://partygames.n8builds.dev' }
