'use client'

import React, { createContext, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useHydrated } from '@/hooks/useHydrated'

/**
 * True inside the loop's duplicate copies. Focusable children should leave the
 * tab order there (tabIndex -1), so keyboard users reach each item once.
 */
export const MarqueeCopyContext = createContext(false)

/** The row's edges fade out over this much of its width (the AI kit's panel), so a focused item is kept clear of them. */
const EDGE = 0.25

interface MarqueeProps {
  /** Accessible name for the list, used when it becomes a scrollable region. */
  label: string
  className?: string
  reverse?: boolean
  pauseOnHover?: boolean
  children?: React.ReactNode
  vertical?: boolean
  repeat?: number
  [key: string]: any
}

/**
 * How far to slide a row (px) so that `item` sits clear of the faded edges:
 * nothing when it already does, and to the middle when the row is too narrow
 * for it to clear both.
 */
export function shiftIntoView(item: { left: number; right: number }, row: { left: number; right: number }): number {
  const width = row.right - row.left
  const from = row.left + width * EDGE
  const to = row.right - width * EDGE
  if (item.right - item.left > to - from) return (row.left + row.right) / 2 - (item.left + item.right) / 2
  if (item.left < from) return from - item.left
  if (item.right > to) return to - item.right
  return 0
}

/**
 * A row of items that slides along in an endless loop.
 *
 * Reduced motion shows every item once instead, a row to swipe on a small
 * screen and a centered grid on a wider one. That is CSS (`motion-reduce:`) on
 * the same markup, so the server's HTML already has the final height and
 * nothing below moves when the page hydrates.
 */
export default function Marquee({
  label,
  className,
  reverse,
  pauseOnHover = false,
  children,
  vertical = false,
  repeat = 4,
  ...props
}: MarqueeProps) {
  const [isHovered, setIsHovered] = useState(false)
  // Focus inside (a keyboard user, or a tapped tile) always pauses, so the
  // focused item doesn't slide out from under the visitor.
  const [hasFocus, setHasFocus] = useState(false)
  // How far the held row is slid aside (px) to show the item the keyboard is on.
  const [shift, setShift] = useState(0)
  const isPaused = (pauseOnHover && isHovered) || hasFocus
  const rowRef = useRef<HTMLDivElement>(null)
  const firstCopy = useRef<HTMLDivElement>(null)
  const reduceMotion = usePrefersReducedMotion()

  // Tab goes through the items in order, wherever the loop has carried them,
  // so the row slides to each one. Only for the keyboard (:focus-visible): a
  // tapped item is already under the finger.
  const showFocused = (target: Element) => {
    const track = firstCopy.current
    if (vertical || !track || !rowRef.current || !target.matches(':focus-visible')) return
    const item = [...track.children].find((child) => child.contains(target))
    if (!item) return
    // What shows of the row: in a frame that centers it, the row is as wide as its items and the frame cuts it off.
    const row = rowRef.current.getBoundingClientRect()
    const frame = rowRef.current.parentElement?.getBoundingClientRect() ?? row
    const shown = { left: Math.max(row.left, frame.left), right: Math.min(row.right, frame.right) }
    const by = shiftIntoView(item.getBoundingClientRect(), shown)
    if (by) setShift((now) => now + by)
  }

  // The items are server-rendered, so a visitor can focus one, or rest the
  // pointer on the row, before the page hydrates, when React isn't listening
  // yet: onFocus and onMouseEnter never fire (the pointer doesn't move again).
  // Catch both once hydrated, or the row runs on under them.
  useEffect(() => {
    const focused = document.activeElement
    if (focused && firstCopy.current?.contains(focused)) {
      setHasFocus(true)
      showFocused(focused)
    }
    if (rowRef.current?.matches(':hover')) setIsHovered(true)
    // Once, as the page hydrates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The server sends one copy of the items; the loop's duplicates are added
  // once the page hydrates. They only make the loop seamless, and repeating
  // every tile in the HTML made the page heavy to download and parse.
  const copies = useHydrated() && !reduceMotion ? repeat : 1
  // The last pointer pressed on the row: a mouse click on an item does nothing
  // (only hovering pauses), so it mustn't leave focus behind to hold the row.
  const pointerType = useRef('')

  // The first copy started animating at first paint; the loop's copies join
  // after hydration. Line them up with it, or they run out of step and the
  // copies drift over each other.
  useEffect(() => {
    const tracks = rowRef.current ? [...rowRef.current.children] : []
    const animations = tracks.map((track) => track.getAnimations()[0]).filter(Boolean)
    const lead = animations[0]
    if (!lead || animations.length < 2) return
    let cancelled = false
    // Once every copy has started, give them the lead's clock.
    Promise.all(animations.map((animation) => animation.ready))
      .then(() => {
        if (cancelled) return
        for (const animation of animations.slice(1)) {
          if (lead.startTime !== null && animation.startTime !== null)
            animation.startTime = lead.startTime
          else animation.currentTime = lead.currentTime
        }
      })
      // A copy replaced or cancelled mid-way has nothing left to sync.
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [copies])

  return (
    <div
      {...props}
      ref={rowRef}
      // Under reduced motion the row scrolls on small screens, so it must be reachable by keyboard.
      {...(reduceMotion ? { role: 'region', 'aria-label': label, tabIndex: 0 } : {})}
      // Read by the AI kit's dino (components/features/dino/): a row the visitor holds
      // still makes it miss a jump. Its own state, so a slow machine can't fake a pause.
      data-paused={(isPaused && !reduceMotion) || undefined}
      className={cn(
        // Clipped, not `overflow-hidden`: that is still a scroll container, and the browser scrolled
        // it to a focused item, on top of the loop's own movement.
        'flex overflow-clip p-2 [--duration:40s] [--gap:1rem] gap-(--gap)',
        vertical
          ? 'flex-col motion-reduce:items-center motion-reduce:overflow-visible'
          : 'flex-row motion-reduce:w-full motion-reduce:snap-x motion-reduce:overflow-x-auto motion-reduce:md:flex-wrap motion-reduce:md:justify-center motion-reduce:md:overflow-visible',
        className
      )}
      onPointerDown={(e) => {
        pointerType.current = e.pointerType
      }}
      onMouseDown={(e) => {
        // Mouse and pen only: a tap still focuses an item, which pauses the row
        // and shows its details on a touch screen (no hover there).
        if (!reduceMotion && pointerType.current !== 'touch') e.preventDefault()
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={(e) => {
        setHasFocus(true)
        if (!reduceMotion) showFocused(e.target)
      }}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
        setHasFocus(false)
        setShift(0)
      }}
    >
      {Array(copies)
        .fill(0)
        .map((_, i) => (
          <div
            key={i}
            ref={i === 0 ? firstCopy : undefined}
            // Off screen it is held through `animation-play-state` too (lib/offscreenAnimations.ts).
            data-hold="css"
            // The copies only make the loop seamless: hide them from assistive
            // tech so each item is announced once (see MarqueeCopyContext).
            aria-hidden={i > 0 || undefined}
            // `translate` adds to the loop's own `transform`, so the held row keeps its place in the loop.
            style={shift && !reduceMotion ? { translate: `${shift}px` } : undefined}
            className={cn(
              // Under reduced motion the track's box goes, and the items are the row's own.
              'flex shrink-0 justify-around gap-(--gap) motion-reduce:contents motion-reduce:*:shrink-0 motion-reduce:*:snap-start',
              {
                'animate-marquee flex-row': !vertical,
                'animate-marquee-vertical flex-col': vertical,
                '[animation-play-state:paused]': isPaused,
                '[animation-direction:reverse]': reverse,
              }
            )}
          >
            <MarqueeCopyContext.Provider value={i > 0}>{children}</MarqueeCopyContext.Provider>
          </div>
        ))}
    </div>
  )
}
