import { dataUrl, OG_SIZE, shareCard } from '@/lib/family-card'
import { readPublicFile } from '@/lib/publicFile'
import { SITE_NAME } from '@/lib/seo'

/**
 * The share card for the site (Open Graph and Twitter), in the n8builds family
 * layout every app's card uses: name on one line, the role as an accent line
 * under it, one body line and the n8builds.dev mark, with the portrait on the
 * right. Generated at build time so it can't drift the way a screenshot did.
 */

export const alt = `${SITE_NAME}, full-stack developer: voice agents, research agents and client sites.`
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image() {
  // Inter (OFL, public/og/Inter-LICENSE.txt), the portrait (cropped to the
  // shoulders) and the tab icon, from public/: static assets on Workers, the
  // disk at build time.
  const [medium, extraBold, portrait, icon] = await Promise.all([
    readPublicFile('/og/Inter-Medium.ttf'),
    readPublicFile('/og/Inter-ExtraBold.ttf'),
    readPublicFile('/og/portrait.jpg'),
    readPublicFile('/tab/n8-icon.png'),
  ])
  const n8Icon = dataUrl(icon, 'image/png')

  return shareCard({
    colors: {
      bg: '#0b1628',
      bgImage: 'radial-gradient(circle at 78% 45%, rgba(56,189,248,0.18), rgba(11,22,40,0) 55%)',
      ink: '#f8fafc',
      muted: '#94a3b8',
      body: '#cbd5e1',
      accent: '#38bdf8',
    },
    font: 'Inter',
    fonts: [
      { name: 'Inter', data: medium, weight: 500 },
      { name: 'Inter', data: extraBold, weight: 800 },
    ],
    logo: n8Icon,
    n8Icon,
    host: 'portfolio.n8builds.dev',
    name: SITE_NAME,
    nameSize: 66,
    nameNowrap: true,
    textWidth: 600,
    subheader: 'Full-stack developer',
    tagline: 'Voice agents, research agents and client sites, built with React, Next.js and AI.',
    taglineSize: 29,
    visual: (
      <div
        style={{
          display: 'flex',
          position: 'absolute',
          left: 790,
          top: 135,
          width: 360,
          height: 360,
          padding: 7,
          borderRadius: 360,
          background: 'linear-gradient(135deg, #38bdf8, #2563eb)',
          boxShadow: '0 0 70px rgba(56,189,248,0.35)',
        }}
      >
        <img src={dataUrl(portrait, 'image/jpeg')} width={346} height={346} alt="" style={{ borderRadius: 346 }} />
      </div>
    ),
  })
}
