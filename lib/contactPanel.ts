/**
 * The contact panel's address and history, as on n8builds.dev: `#contact` is
 * the panel, on any page. A link to `#contact` (or `/#contact`) opens it in
 * place; arriving at such an address opens it on load. The footer's contact
 * block carries `id="contact"`, so before the scripts have loaded the same
 * link still goes somewhere useful: to the email address.
 *
 * Opening pushes one history entry at `#contact`, so Back closes the panel, and
 * closing it any other way steps back off that entry, so none is left behind.
 * An arrival at `#contact` becomes the page without the hash, with the panel's
 * entry over it.
 *
 * Kept small: the loader that imports it is on every page.
 */

export const CONTACT_HASH = '#contact'

/** Marks the history entries the panel pushed (Next copies its own state in beside it). */
const OURS = 'contactPanel'

const base = () => window.location.pathname + window.location.search

export const atContact = () => window.location.hash === CONTACT_HASH

/**
 * Inline in the root layout's head: a contact link tapped before the page
 * hydrates (a slow phone) turns the address to `#contact`, and Next's router,
 * hydrating, can then write back the address it started from. This notes the
 * tap on <html> for the loader to read; once the loader listens
 * (`data-contact-ready`) it does nothing.
 */
export const EARLY_TAP_ATTR = 'data-contact-tap'
export const EARLY_TAP_SCRIPT = `addEventListener('hashchange',function(e){var d=document.documentElement;if(e.newURL.split('#')[1]==='${CONTACT_HASH.slice(1)}'&&!d.hasAttribute('data-contact-ready'))d.setAttribute('${EARLY_TAP_ATTR}','')})`

/** A hashchange that went to `#contact`, judged by the event's own address (the router may have undone it since). */
export const hashChangedToContact = (e: HashChangeEvent) => e.newURL.split('#')[1] === CONTACT_HASH.slice(1)

export const isOurs = () => !!(window.history.state as Record<string, unknown> | null)?.[OURS]

/** An entry's state: the router's own (copied whole, so Back to it is one the router can restore), with or without the mark. */
function entryState(ours: boolean) {
  const { [OURS]: _mark, ...router } = (window.history.state as Record<string, unknown> | null) ?? {}
  return ours ? { ...router, [OURS]: true } : router
}

/** Writes the address: a new entry (`push`) or the current one, with `#contact` or the page alone. */
export function writeEntry(how: 'push' | 'replace', panel: boolean) {
  const url = base() + (panel ? CONTACT_HASH : '')
  if (how === 'push') window.history.pushState(entryState(true), '', url)
  else window.history.replaceState(entryState(panel), '', url)
}

/** The link a click or hover is on, if it is a same-site link to `#contact`, on any path. */
export function contactLink(target: EventTarget | null): HTMLAnchorElement | null {
  if (!(target instanceof Element)) return null
  const link = target.closest('a[href]')
  if (!(link instanceof HTMLAnchorElement)) return null
  if (link.target && link.target !== '_self') return null
  if (link.hasAttribute('download')) return null
  const url = new URL(link.href, window.location.href)
  return url.origin === window.location.origin && url.hash === CONTACT_HASH ? link : null
}
