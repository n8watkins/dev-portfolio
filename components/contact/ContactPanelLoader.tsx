'use client'

import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import {
  CONTACT_HASH,
  EARLY_TAP_ATTR,
  atContact,
  contactLink,
  hashChangedToContact,
  isOurs,
  writeEntry,
} from '@/lib/contactPanel'
import type { ContactPanelProps } from './ContactPanel'

/**
 * The contact panel's trigger, on every page (app/layout.tsx). It is all a page
 * downloads up front: a few listeners, no form. The panel itself (the form and
 * Turnstile) is fetched when a contact link is first hovered, focused or
 * clicked, or on arrival at `#contact`, and stays mounted once open, so what
 * was typed survives closing and reopening it.
 *
 * Every link to `#contact` on the site opens it in place (lib/contactPanel.ts);
 * a click with a modifier key (a new tab) is left alone.
 */

let loading: Promise<ComponentType<ContactPanelProps>> | null = null
const loadPanel = () => {
  loading ??= import('./ContactPanel').then((mod) => mod.default)
  // A failed load (a deploy since the page was opened) can be tried again.
  loading.catch(() => (loading = null))
  return loading
}

/** Tried once a session: a page whose panel chunk can't load reloads at `#contact` to get the new build. */
const RELOADED = 'contact-panel-reloaded'

export default function ContactPanelLoader() {
  const [Panel, setPanel] = useState<ComponentType<ContactPanelProps> | null>(null)
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLElement | null>(null)
  /** Counts the times the panel was asked to close, so a slow chunk fetch does not open it after that. */
  const closes = useRef(0)

  /** Fetch the panel if needed, then show it. */
  const show = useCallback(() => {
    const asked = closes.current
    loadPanel().then(
      (component) => {
        try {
          sessionStorage.removeItem(RELOADED)
        } catch {}
        setPanel(() => component)
        // Asked for when called, so not left to the address: Next's router can write its own
        // address (without `#contact`) back while the chunk loads. Only a close since then cancels it.
        if (closes.current !== asked) return
        // Put the hash back if the router took it, so closing and Back behave as for any open panel.
        if (!atContact()) writeEntry('replace', true)
        setOpen(true)
      },
      () => {
        try {
          if (sessionStorage.getItem(RELOADED)) return
          sessionStorage.setItem(RELOADED, '1')
        } catch {
          return
        }
        window.location.reload()
      }
    )
  }, [])

  const close = useCallback(() => {
    closes.current++
    setOpen(false)
    if (!atContact()) return
    if (isOurs()) window.history.back()
    else writeEntry('replace', false)
  }, [])

  useEffect(() => {
    // A click on a link to the panel opens it in place. Capture phase on the
    // window, so it runs before the link's own handlers.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = contactLink(e.target)
      if (!link) return
      e.preventDefault()
      opener.current = link
      if (!atContact()) writeEntry('push', true)
      show()
    }
    // Hovering or focusing a contact link fetches the panel, so it opens at once.
    const onIntent = (e: Event) => {
      if (contactLink(e.target)) loadPanel().catch(() => {})
    }
    // Back and Forward, and a typed or pre-hydration `#contact`, decide too.
    const sync = () => {
      if (atContact()) {
        // A hash link the click handler did not see: mark its entry, so closing steps back off it.
        if (!isOurs()) writeEntry('replace', true)
        show()
      } else {
        closes.current++
        setOpen(false)
      }
    }
    // A hash change to `#contact` counts even if the router wrote the old address back before this ran.
    const onHashChange = (e: HashChangeEvent) => {
      if (hashChangedToContact(e) && !atContact()) writeEntry('replace', true)
      sync()
    }
    window.addEventListener('click', onClick, true)
    window.addEventListener('pointerover', onIntent, { capture: true, passive: true })
    window.addEventListener('focusin', onIntent, true)
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', onHashChange)
    // Listening: a click from here on opens the panel in place (the tests wait for it).
    const root = document.documentElement
    root.dataset.contactReady = ''

    // Arrival at `#contact`, or a tap before hydration, noted by the head script: read once.
    const early = root.hasAttribute(EARLY_TAP_ATTR)
    root.removeAttribute(EARLY_TAP_ATTR)
    if (atContact() || early) {
      // A tap the router's hydration undid opens the panel too.
      if (!atContact()) {
        window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search + CONTACT_HASH)
      }
      show()
      // The arrival entry becomes the page itself, with the panel's own entry over
      // it, so Back closes the panel. Only once the router has written its state
      // into the entry: an entry without it makes the router reload the page when
      // Back reaches it.
      let tries = 0
      const restructure = () => {
        const state = window.history.state as Record<string, unknown> | null
        if (!state?.__NA && tries++ < 120) {
          requestAnimationFrame(restructure)
          return
        }
        // Not if the panel was closed meanwhile, or a click already pushed its entry.
        if (!atContact() || isOurs() || !state?.__NA) return
        writeEntry('replace', false)
        writeEntry('push', true)
      }
      restructure()
    }

    return () => {
      window.removeEventListener('click', onClick, true)
      window.removeEventListener('pointerover', onIntent, true)
      window.removeEventListener('focusin', onIntent, true)
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', onHashChange)
      delete root.dataset.contactReady
    }
  }, [show])

  if (!Panel) return null
  return <Panel open={open} onClose={close} opener={opener} />
}
