'use client'

import { useEffect, useState, type RefObject } from 'react'
import type { Box, StoryLayout } from '@/components/about/storyLayout'

/**
 * Where a project page's words and pictures sit, for its moving grid
 * (AboutGrid) to keep clear of: every `[data-words]` block (the breadcrumb,
 * the header's text, the stack, each section's text, the sidebar's column)
 * and every `[data-photo]` (the clip and the screenshots). Layout boxes
 * (offsets up to main), never painted ones, so a block still rising in
 * (useRise) is kept clear where it will rest. Measured again on resize,
 * never per scroll frame.
 */
export function useProjectLayout(main: RefObject<HTMLElement | null>): StoryLayout | null {
  const [layout, setLayout] = useState<StoryLayout | null>(null)
  useEffect(() => {
    const el = main.current
    if (!el) return
    let frame = 0
    const measure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const at = (node: Element, id: string): Box | null => {
          if (!(node instanceof HTMLElement) || !node.offsetWidth) return null
          let left = 0
          let top = 0
          for (let n: HTMLElement | null = node; n && n !== el; n = n.offsetParent as HTMLElement | null) {
            left += n.offsetLeft
            top += n.offsetTop
          }
          return { id, left, top, right: left + node.offsetWidth, bottom: top + node.offsetHeight }
        }
        const boxes = (selector: string) =>
          Array.from(el.querySelectorAll(selector))
            .map((node, i) => at(node, `${selector}-${i}`))
            .filter((b): b is Box => b !== null)
        const height = el.offsetHeight
        setLayout({
          height,
          width: el.offsetWidth,
          vh: window.innerHeight,
          top: el.getBoundingClientRect().top + window.scrollY,
          // One part for the whole page (the grid takes the project's colour
          // throughout); "end" stops the cells about 60px above main's bottom
          // (AboutGrid lights nothing below its bottom plus 104px).
          parts: [
            { id: 'intro', top: 0, bottom: height, left: 0, right: el.offsetWidth },
            { id: 'end', top: height - 164, bottom: height - 164, left: 0, right: el.offsetWidth },
          ],
          words: boxes('[data-words]'),
          photos: boxes('[data-photo]'),
        })
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [main])
  return layout
}

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

/**
 * The story arrives as you scroll, the way the About page's scenes do
 * (useSceneReveal): each `[data-rise]` block rises a little and fades in,
 * once, as it comes on screen, its `data-rise` number staggering it after
 * the blocks beside it. Only what starts below the fold is hidden, and only
 * once this runs, so without JavaScript, or for whatever is on screen when
 * the page opens, nothing ever hides or flashes. A block shows as soon as it
 * is on screen or has been scrolled past, so a jump down the page (a "On
 * this page" link, a fast fling) never leaves one hidden. Only opacity and
 * transform change, so nothing shifts. Off under reduced motion.
 */
export function useRise(main: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = main.current
    if (!el || !enabled || typeof IntersectionObserver === 'undefined') return
    const fold = window.innerHeight * 0.92
    const waiting = new Set<HTMLElement>()
    for (const node of el.querySelectorAll<HTMLElement>('[data-rise]')) {
      if (node.getBoundingClientRect().top < fold) continue
      const delay = Number(node.dataset.rise) * 140
      node.style.opacity = '0'
      node.style.transform = 'translate3d(0, 28px, 0)'
      node.style.transition = `opacity 800ms ${EASE} ${delay}ms, transform 900ms ${EASE} ${delay}ms`
      waiting.add(node)
    }
    const touched = [...waiting]
    const reveal = (node: HTMLElement) => {
      node.style.opacity = '1'
      node.style.transform = ''
      waiting.delete(node)
      observer.unobserve(node)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const node = entry.target as HTMLElement
          if (waiting.has(node) && (entry.isIntersecting || entry.boundingClientRect.bottom < 0)) reveal(node)
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    )
    waiting.forEach((node) => observer.observe(node))
    return () => {
      observer.disconnect()
      touched.forEach((node) => {
        node.style.opacity = ''
        node.style.transform = ''
        node.style.transition = ''
      })
    }
  }, [main, enabled])
}

/**
 * The section being read, for the sidebar to mark: the last one whose top
 * has passed a line a third of the way down the screen, or 70% of the way
 * once the last section's end is on screen. Positions are read once per
 * frame while scrolling.
 */
export function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null)
  const key = ids.join('|')
  useEffect(() => {
    const list = key.split('|').filter(Boolean)
    let frame = 0
    const update = () => {
      frame = 0
      // Once the story's end is on screen the line drops lower, since the
      // last sections can never scroll up to a third of the way down.
      const last = document.getElementById(list[list.length - 1] ?? '')
      const end = (last?.closest('section') ?? last)?.getBoundingClientRect().bottom ?? Infinity
      const line = window.innerHeight * (end <= window.innerHeight + 4 ? 0.7 : 1 / 3)
      let current: string | null = null
      for (const id of list) {
        const node = document.getElementById(id)
        if (node && node.getBoundingClientRect().top <= line) current = id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [key])
  return active
}
