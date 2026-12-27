'use client'

import React, { useEffect, useRef, type RefObject } from 'react'
import Image from 'next/image'
import { FiX } from 'react-icons/fi'
import { lockPageScroll } from '@/lib/pageScrollLock'
import { trackModalEvent } from '@/lib/analytics'
import ContactForm from './ContactForm'
import styles from './ContactPanel.module.css'

export interface ContactPanelProps {
  open: boolean
  /** Escape, the close button or a press on the dimmed page: the loader updates the state and the address. */
  onClose: () => void
  /** The link that opened it, where focus goes back on closing. */
  opener: RefObject<HTMLElement | null>
}

/**
 * The contact panel, loaded by ContactPanelLoader when first wanted: the
 * contact form in a native modal <dialog>, in the middle of the page (rising
 * from the bottom on a phone; ContactPanel.module.css). `roomy` (app/globals.css)
 * is a window with room for its full spacing; others get the phone's.
 * As on n8builds.dev.
 *
 * The dialog keeps focus inside, closes on Escape, its close button and a
 * press on the dimmed page, and makes the page behind inert; the page does not
 * scroll (`html.modal-open`). Opening focuses the Name field, or on a touch
 * screen the heading, so the keyboard stays down until a field is tapped;
 * closing returns focus to the link that opened it. The form stays mounted
 * while closed.
 */
export default function ContactPanel({ open, onClose, opener }: ContactPanelProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      const touch = window.matchMedia('(pointer: coarse)').matches
      const name = dialog.querySelector<HTMLInputElement>('#contact-form input[name="name"]')
      // After a send there are no fields: the heading then.
      ;(touch || !name ? heading.current : name)?.focus({ preventScroll: true })
    }
    if (!open && dialog.open) dialog.close()
    lockPageScroll(open)
    if (!open && wasOpen.current) {
      const back = opener.current
      // After the dialog has closed and the page is no longer inert.
      requestAnimationFrame(() => {
        if (back?.isConnected) back.focus({ preventScroll: true })
      })
    }
    if (open !== wasOpen.current) trackModalEvent(open ? 'open' : 'close', 'contact')
    wasOpen.current = open
  }, [open, opener])
  useEffect(() => () => lockPageScroll(false), [])

  // On a phone, the sheet rides on top of the on-screen keyboard: the visual
  // viewport says how much of the screen the keyboard covers.
  useEffect(() => {
    const dialog = ref.current
    const viewport = window.visualViewport
    if (!open || !dialog || !viewport) return
    const update = () => {
      const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
      dialog.style.setProperty('--kb', `${Math.round(covered)}px`)
      dialog.style.setProperty('--vvh', `${Math.round(viewport.height)}px`)
      // Keep the field being typed in on screen once the sheet has moved.
      const field = document.activeElement
      if (covered > 0 && field instanceof HTMLElement && dialog.contains(field) && field.matches('input, textarea')) {
        requestAnimationFrame(() => field.scrollIntoView({ block: 'nearest' }))
      }
    }
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [open])

  // A press that starts and ends on the dimmed page closes it; dragging out of a field does not.
  const outside = useRef(false)
  const isOutside = (e: React.PointerEvent | React.MouseEvent) => {
    const box = e.currentTarget.getBoundingClientRect()
    return (
      e.target === e.currentTarget &&
      (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
    )
  }

  return (
    <dialog
      ref={ref}
      id="contact-panel"
      aria-labelledby="contact-panel-title"
      className={styles.panel}
      // Escape: the dialog closes itself; the state and the address follow.
      onClose={() => {
        if (open) onClose()
      }}
      onPointerDown={(e) => {
        outside.current = isOutside(e)
      }}
      onClick={(e) => {
        if (outside.current && isOutside(e)) onClose()
      }}
    >
      {/* The footer card's cyan-to-blue, across the panel's top. */}
      <div aria-hidden className="h-1 bg-linear-to-r from-cyan-400 via-blue-500 to-cyan-400" />

      {/* Who it goes to, and close, pinned while the panel scrolls. */}
      <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/8 bg-[#0b1324]/95 px-5 py-2 backdrop-blur-sm sm:px-7 roomy:py-3">
        <Image
          src="/hero/portrait.jpg"
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-white/15"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-slate-50">Nathan &quot;n8&quot; Watkins</p>
          <p className="truncate text-xs text-sky-300">Full-stack developer</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/8 hover:text-white"
        >
          <FiX aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      {/* It has to fit without scrolling: tighter on a phone and in a short window, with no intro on a phone or under 41rem tall. */}
      <div className="px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-7 roomy:pt-6 roomy:pb-6">
        <div className="@container">
          {/* One line at every width: 22px, or as much as the panel has room for. */}
          <h2
            ref={heading}
            id="contact-panel-title"
            tabIndex={-1}
            className="text-[min(1.375rem,6.6cqi)] leading-tight font-bold tracking-tight whitespace-nowrap text-slate-50 focus:outline-hidden"
          >
            Let&apos;s build something <span className="text-sky-400">together</span>
          </h2>
        </div>
        <p className="mt-2 hidden text-[15px] leading-relaxed text-pretty text-slate-400 sm:[@media(min-height:41rem)]:block">
          Hiring a full-stack developer, or have a project in mind? This goes straight to my inbox.
        </p>
        <div className="mt-3 roomy:mt-5">
          <ContactForm />
        </div>
      </div>
    </dialog>
  )
}
