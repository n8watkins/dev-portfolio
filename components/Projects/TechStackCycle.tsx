'use client'
import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import Image, { getImageProps } from 'next/image'

import { techNameMapping } from '@/data/projects'
import { Technologies, TechNameMappingInterface } from '@/lib/types'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { latestEntry } from '@/lib/intersection'

interface TechStackCycleProps {
  technologies: Technologies
}

interface FlatIcon {
  icon: string
  category: keyof Technologies
  partIndex: number
}

const CYCLE_INTERVAL = 3000

const getTechName = (icon: string): string =>
  (techNameMapping as TechNameMappingInterface)[icon] || icon

/** The dock icon's image props: the preload must ask for the very same URLs as the `<Image>` below. */
const ICON_IMAGE = { alt: '', fill: true, sizes: '48px' } as const
const iconSrc = (icon: string) => `/projectIcons/${icon}`
/** An SVG is already vector: the optimizer would only wrap it again. */
const iconProps = (icon: string) => ({ ...ICON_IMAGE, src: iconSrc(icon), unoptimized: icon.endsWith('.svg') })

/**
 * Fetches each icon after the load event, in an idle moment (with a timeout,
 * as a page that is never idle would otherwise never fetch them), so the
 * first paint is untouched. The browser picks from the same srcset and sizes
 * as the dock's `<img>`, so a click finds the icon already in its cache.
 * Once they are asked for, the panel carries `data-icons-fetched`, set to how
 * many (the projects spec waits for it).
 */
function useIdlePreload(icons: FlatIcon[], root: React.RefObject<HTMLElement | null>) {
  const key = [...new Set(icons.map((tech) => tech.icon))].join('|')
  useEffect(() => {
    if (!key) return
    let cancelled = false
    let idleId: number | undefined
    let timerId: ReturnType<typeof setTimeout> | undefined
    // Held until unmount, so the browser does not drop a fetch halfway.
    const held: HTMLImageElement[] = []
    const fetchAll = () => {
      if (cancelled) return
      for (const icon of key.split('|')) {
        const { props } = getImageProps(iconProps(icon))
        const img = new window.Image()
        img.decoding = 'async'
        if (props.sizes) img.sizes = props.sizes
        if (props.srcSet) img.srcset = props.srcSet
        img.src = props.src
        held.push(img)
      }
      root.current?.setAttribute('data-icons-fetched', String(held.length))
    }
    const whenIdle = () => {
      if (cancelled) return
      if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(fetchAll, { timeout: 2000 })
      else timerId = setTimeout(fetchAll, 200)
    }
    if (document.readyState === 'complete') whenIdle()
    else window.addEventListener('load', whenIdle, { once: true })
    return () => {
      cancelled = true
      window.removeEventListener('load', whenIdle)
      if (idleId !== undefined) window.cancelIdleCallback(idleId)
      if (timerId !== undefined) clearTimeout(timerId)
      held.length = 0
    }
  }, [key, root])
}

const TechStackCycle: React.FC<TechStackCycleProps> = ({ technologies }) => {
  const categories = useMemo(
    () => Object.keys(technologies) as (keyof Technologies)[],
    [technologies]
  )

  const allIcons = useMemo<FlatIcon[]>(
    () =>
      categories.flatMap((category) =>
        technologies[category].descriptionParts.flatMap((part, partIndex) =>
          part.icons.map((tech) => ({ icon: tech.icon, category, partIndex }))
        )
      ),
    [technologies, categories]
  )

  const [activeIndex, setActiveIndex] = useState(0)
  const [hoveredIcons, setHoveredIcons] = useState<string[]>([])
  const pausedRef = useRef(false)
  const reduceMotion = usePrefersReducedMotion()
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const active = allIcons[activeIndex] ?? allIcons[0]
  const currentCategory = active.category
  const highlightedPart = active.partIndex

  const root = useRef<HTMLDivElement>(null)

  // Every tab's icons, fetched once the page has loaded and the browser is
  // idle (owner, 2026-11-29: the icons "should already be immediately
  // loaded" when a tab is clicked). Only the current tab's dock is mounted,
  // so without this the other tabs' icons were first asked for on the click,
  // each through the image optimizer, and on a phone even the first tab's
  // waited, its lazy images hidden behind "How it is built".
  useIdlePreload(allIcons, root)

  // Cycle only while on screen: inside a closed Details dialog it would
  // re-render every few seconds for no one.
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => setVisible(latestEntry(entries).isIntersecting))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const startCycle = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (reduceMotion || !visible) return
    intervalRef.current = setInterval(() => {
      if (!pausedRef.current) {
        setActiveIndex((prev) => (prev + 1) % allIcons.length)
      }
    }, CYCLE_INTERVAL)
  }, [allIcons.length, reduceMotion, visible])

  useEffect(() => {
    startCycle()
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [startCycle])

  const pause = useCallback(() => {
    pausedRef.current = true
  }, [])

  const resume = useCallback(() => {
    pausedRef.current = false
    setHoveredIcons([])
    startCycle()
  }, [startCycle])

  const jumpTo = useCallback(
    (predicate: (tech: FlatIcon) => boolean) => {
      const index = allIcons.findIndex(predicate)
      if (index !== -1) setActiveIndex(index)
    },
    [allIcons]
  )

  const handleCategoryClick = useCallback(
    (category: keyof Technologies) => {
      jumpTo((tech) => tech.category === category)
      setHoveredIcons([])
      startCycle()
    },
    [jumpTo, startCycle]
  )

  const handleIconHover = useCallback(
    (icon: string) => {
      pause()
      setHoveredIcons([icon])
      jumpTo((tech) => tech.icon === icon && tech.category === currentCategory)
    },
    [pause, jumpTo, currentCategory]
  )

  const handlePartHover = useCallback(
    (partIndex: number) => {
      pause()
      const icons = technologies[currentCategory].descriptionParts[partIndex].icons.map(
        (tech) => tech.icon
      )
      setHoveredIcons(icons)
      jumpTo((tech) => tech.category === currentCategory && tech.partIndex === partIndex)
    },
    [pause, technologies, currentCategory, jumpTo]
  )

  // Each tech once in the dock: two parts of a category can use the same one
  // (Next.js in both), and hovering it lights every part that uses it anyway.
  const categoryIcons = allIcons.filter(
    (tech, i) =>
      tech.category === currentCategory &&
      allIcons.findIndex((t) => t.category === currentCategory && t.icon === tech.icon) === i
  )

  const isActive = (tech: FlatIcon) =>
    hoveredIcons.includes(tech.icon) || allIcons[activeIndex]?.icon === tech.icon

  return (
    <div ref={root} className="flex flex-col gap-4 select-none">
      {/* Category tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => handleCategoryClick(category)}
            className={`text-sm font-semibold px-3.5 py-1.5 rounded-full border transition-all duration-200 ${
              category === currentCategory
                ? 'bg-blue-500/15 border-blue-400/40 text-blue-300'
                : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/8 hover:text-slate-300'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Description bullets */}
      {/* The list slides in from the right when the category changes (a
          keyed CSS entrance, `slide-in` in app/globals.css; the animations
          here are CSS, so the Lab's Details dialogs don't load motion). Clip
          it sideways so the slide can't widen the page. */}
      <div className="min-h-26 overflow-x-clip">
        <ul key={currentCategory} className="slide-in flex flex-col gap-1">
          {technologies[currentCategory].descriptionParts.map((part, index) => (
            <li
              key={index}
              onMouseEnter={() => handlePartHover(index)}
              onMouseLeave={resume}
              className={`flex items-start gap-2.5 text-[0.95rem] leading-relaxed text-[#9cadc5] cursor-pointer rounded-lg px-2.5 py-1.5 w-fit max-w-[calc(100%-0.5rem)] transition-[translate,opacity] duration-200 ${
                index === highlightedPart ? 'translate-x-1.5 bg-blue-500/10 text-slate-200 opacity-100' : 'opacity-65'
              }`}
            >
              {/* A dot centred on the first line of text. */}
              <span aria-hidden="true" className="mt-[0.7em] h-1.5 w-1.5 shrink-0 -translate-y-1/2 rounded-full bg-blue-400" />
              <span>{part.text}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Icon dock: each tech's icon centred over its name. The active one
          lights up in place (no lift), so icons and names stay aligned. */}
      <ul className="flex flex-wrap items-start gap-x-2 gap-y-3 pt-1">
        {categoryIcons.map((tech) => {
          const on = isActive(tech)
          return (
            <li
              key={`${currentCategory}-${tech.icon}`}
              onMouseEnter={() => handleIconHover(tech.icon)}
              onMouseLeave={resume}
              className="flex w-20 cursor-pointer flex-col items-center gap-1.5 text-center"
            >
              <span
                className={`relative flex h-12 w-12 items-center justify-center rounded-full border bg-[#0a1428] p-2.5 transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none ${
                  on ? 'border-blue-400 shadow-[0_0_0_3px_rgba(96,165,250,0.18)]' : 'border-white/15'
                }`}
              >
                <span className="relative h-full w-full">
                  <Image {...iconProps(tech.icon)} alt="" style={{ objectFit: 'contain' }} />
                </span>
              </span>
              <span className={`text-xs font-semibold leading-tight transition-colors duration-200 ${on ? 'text-blue-200' : 'text-slate-400'}`}>
                {getTechName(tech.icon)}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default TechStackCycle
