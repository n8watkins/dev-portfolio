'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useHydrated } from '@/hooks/useHydrated'
import type { Music } from './music'
import { latestEntry } from '@/lib/intersection'

/**
 * The dino game's sound toggle: a small on/off switch in the top right corner
 * of the game panel (an element with `data-dino-panel`) that plays "Desert Run"
 * (./music.ts) on a loop. Off by default.
 *
 * Nothing audio happens before a click: the first press creates the
 * AudioContext (inside the click, the only time browsers let sound start) and
 * loads the synth. The choice is remembered in this browser, but a visit never
 * starts the music by itself: remembered as on, the button shows it is ready
 * (a cyan dot) and the music starts with the visitor's next catch of the dino
 * or press of the button, whichever comes first.
 *
 * It fades out while the panel is off screen or the tab is hidden, and back in
 * when it returns. It never takes the game's clicks or keys: it only listens
 * (in the capture phase, without stopping anything) for a click on the dino.
 */

const KEY = 'n8-dino-music'

// The remembered choice: '1' on, '0' (or nothing) off.
const readOn = () => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}
const saveOn = (on: boolean) => {
  try {
    localStorage.setItem(KEY, on ? '1' : '0')
  } catch {
    // Storage blocked: the choice lasts this page view only.
  }
}
const noSubscribe = () => () => {}

export default function DinoMusic() {
  const button = useRef<HTMLButtonElement>(null)
  // Disabled until its handler exists, so an early press is never lost.
  const hydrated = useHydrated()
  const [on, setOn] = useState(false)
  // Remembered as on from an earlier visit (read after hydration).
  const remembered = useSyncExternalStore(noSubscribe, readOn, () => false)
  const ready = !on && remembered
  const engine = useRef<{
    ctx: AudioContext
    music: Music | null
    wanted: boolean
    inView: boolean
    sync: () => void
  } | null>(null)

  // Start in the visitor's click: the context is made (or woken) right here,
  // then the synth loads and plays.
  const start = () => {
    if (typeof AudioContext === 'undefined') return
    // On an iPhone, Web Audio is silenced by the ring/silent switch unless the page says it
    // plays media (Safari 16.4+): asked for with a press, so it plays like a video would.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
    if (session) {
      try {
        session.type = 'playback'
      } catch {
        // Not settable here: it plays as before.
      }
    }
    let e = engine.current
    if (!e) {
      const ctx = new AudioContext()
      const made: NonNullable<typeof engine.current> = {
        ctx,
        music: null,
        wanted: true,
        inView: true,
        sync: () => {
          if (!made.music) return
          if (made.wanted && made.inView && !document.hidden) made.music.play()
          else made.music.pause()
        },
      }
      e = engine.current = made
      void import('./music').then(({ createMusic }) => {
        if (engine.current !== made) return
        made.music = createMusic(ctx)
        made.sync()
      })
    }
    e.wanted = true
    // Woken inside the click, so it may make sound again.
    if (e.ctx.state === 'suspended') void e.ctx.resume().catch(() => {})
    // Turned back on: from the top of the loop.
    e.music?.play(true)
    saveOn(true)
    setOn(true)
  }

  const stop = () => {
    const e = engine.current
    if (e) {
      e.wanted = false
      e.sync()
    }
    saveOn(false)
    setOn(false)
  }

  // Remembered as on: the next catch of the dino starts it too.
  const startRef = useRef(start)
  useEffect(() => {
    startRef.current = start
  })
  useEffect(() => {
    const panel = button.current?.closest<HTMLElement>('[data-dino-panel]')
    if (!ready || !panel) return
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest?.('[data-dino]')) startRef.current()
    }
    panel.addEventListener('click', onClick, { capture: true, passive: true })
    return () => panel.removeEventListener('click', onClick, { capture: true })
  }, [ready])

  // Off screen or in a hidden tab: fade out; back: fade in again if it was on.
  useEffect(() => {
    const panel = button.current?.closest<HTMLElement>('[data-dino-panel]')
    if (!panel) return
    const observer = new IntersectionObserver((entries) => {
      const e = engine.current
      if (!e) return
      e.inView = latestEntry(entries).isIntersecting
      e.sync()
    })
    observer.observe(panel)
    const onVisibility = () => engine.current?.sync()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      const e = engine.current
      engine.current = null
      if (e) {
        e.music?.dispose()
        if (!e.music) void e.ctx.close().catch(() => {})
      }
    }
  }, [])

  const state = on ? 'on' : ready ? 'ready' : 'off'
  // A clear on/off switch (owner, 2026-12-17: "a visible sound control"): a speaker, the word
  // Sound where the panel has room, and a switch whose knob slides over and lights up when on.
  return (
    <button
      ref={button}
      type="button"
      disabled={!hydrated}
      data-dino-music={state}
      aria-pressed={on}
      aria-label="Game sound"
      title={on ? 'Sound on: press to stop' : ready ? 'Sound ready: press, or catch the dino' : 'Sound off: press to play'}
      onClick={() => (on ? stop() : start())}
      className="group/music absolute top-2.5 right-2.5 z-20 flex h-[1.625rem] items-center gap-1.5 rounded-full border border-white/12 bg-[#081427]/85 pr-1 pl-2 text-[11px] font-semibold text-slate-300 backdrop-blur-sm before:absolute before:-inset-2 before:content-[''] hover:border-white/25 hover:text-slate-100 focus-visible:focus-ring motion-safe:transition-colors data-[dino-music=on]:border-cyan-300/45 data-[dino-music=on]:text-cyan-100"
    >
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H2v6h4l5 4V5z" />
        {/* On: sound waves. Off or ready: a cross. */}
        <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" className="hidden group-data-[dino-music=on]/music:inline" />
        <path d="m16 9 6 6m0-6-6 6" className="group-data-[dino-music=on]/music:hidden" />
      </svg>
      {/* The word where the panel has room (AITechStack's panel is a size container). */}
      <span className="hidden @[28rem]/kit:inline">Sound</span>
      {/* The switch: its knob on the left and dim when off, on the right and lit when on. */}
      <span
        aria-hidden="true"
        className="relative flex h-4 w-7 items-center rounded-full bg-white/12 px-0.5 motion-safe:transition-colors group-data-[dino-music=on]/music:bg-cyan-400/80"
      >
        <span className="size-3 rounded-full bg-slate-300 motion-safe:transition-transform group-data-[dino-music=on]/music:translate-x-3 group-data-[dino-music=on]/music:bg-white" />
      </span>
      {/* Ready (remembered as on): a dot that says the next catch starts it. */}
      <span
        aria-hidden="true"
        className="absolute -top-0.5 -right-0.5 hidden size-2 rounded-full border border-[#081427] bg-cyan-300 group-data-[dino-music=ready]/music:block"
      />
    </button>
  )
}
