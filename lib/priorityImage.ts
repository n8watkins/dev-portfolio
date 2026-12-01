/**
 * The props of the image that is a page's first big paint (its LCP element):
 * preloaded, eager and fetched at high priority. Next 16's own `priority`
 * preloads at the default low priority for images, so it is spelled out, as
 * in the home hero (components/sections/PortraitRotator.tsx).
 */
export const PRIORITY_IMAGE = {
  preload: true,
  loading: 'eager',
  fetchPriority: 'high',
} as const

/** `PRIORITY_IMAGE` for the first image on a page, nothing (lazy) for the rest. */
export const priorityImage = (first?: boolean) => (first ? PRIORITY_IMAGE : {})
