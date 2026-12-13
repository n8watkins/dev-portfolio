import Image from 'next/image'
import { N8BUILDS, TECH_FOR_PROS } from '@/lib/sites'

/**
 * A site's mark as a small rounded tile, the same size and shape for both
 * sites: n8builds.dev's n8 comes on its own dark tile, and Tech for Pros'
 * icon (the man at a laptop with a cyan arrow) on its own blue square, the
 * same full square n8builds.dev's navbar and footer show. The corners are
 * rounded here, not baked into the images. Size it with a width and height
 * class. Decorative: the link it sits in names the site.
 */
export default function SiteIcon({
  site,
  className = 'h-9 w-9',
  rounded = 'rounded-lg',
}: {
  site: 'n8builds' | 'techforpros'
  className?: string
  rounded?: string
}) {
  const { icon } = site === 'n8builds' ? N8BUILDS : TECH_FOR_PROS
  return (
    <Image
      src={icon}
      alt=""
      aria-hidden="true"
      width={72}
      height={72}
      className={`shrink-0 object-contain ${rounded} ${className}`}
    />
  )
}
