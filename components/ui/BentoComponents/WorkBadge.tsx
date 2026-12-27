'use client'
import { useLayoutEffect, useRef } from 'react'
import Image from 'next/image'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { latestEntry } from '@/lib/intersection'
import {
  HANGING,
  SWING_IN,
  carryOn,
  dragAngle,
  flingSpeed,
  isAtRest,
  isDrag,
  letGo,
  stepSwing,
  type Swing,
} from '@/lib/pendulum'
import { ROLE, SITE_NAME } from '@/lib/seo'
import { N8BUILDS } from '@/lib/sites'
import styles from './WorkBadge.module.css'

/** How much of the badge must be on screen before it swings in. */
const ENTRANCE_VISIBLE = 0.4

/**
 * A work badge on a lanyard, hung from the top of the "Have a project?" card
 * (owner, 2026-12-24). It swings in once, when it is really on screen; a drag
 * moves it and a tap pushes it. Frames run only while it swings in view
 * (`data-swinging`), and under reduced motion it just hangs straight.
 * A playful extra: hidden from screen readers, with nothing to focus. The swing
 * writes the transform itself, so React never re-renders for it.
 */
export default function WorkBadge() {
  const ref = useRef<HTMLDivElement>(null)
  const swungIn = useRef(false)
  const reducedMotion = usePrefersReducedMotion()

  useLayoutEffect(() => {
    const hang = ref.current
    if (!hang) return
    // It only ever turns about its top edge, so the strap stays where it hangs.
    const show = (angle: number) => {
      hang.style.transform = angle === 0 ? '' : `rotate(${angle.toFixed(2)}deg)`
    }
    const moving = (on: boolean) => {
      hang.dataset.swinging = String(on)
    }
    moving(false)
    if (reducedMotion) {
      swungIn.current = true
      show(0)
      return
    }

    let swing = HANGING
    // The press in progress, with the swing as it was when it began.
    let held: { id: number; x: number; y: number; from: Swing; moved: boolean; movedAt: number } | null = null
    let frame = 0
    let last = 0
    let onScreen = false
    let seen = false

    const halt = () => {
      cancelAnimationFrame(frame)
      frame = 0
      moving(false)
    }
    const hangStraight = () => {
      swing = HANGING
      show(0)
    }
    const tick = (now: number) => {
      swing = stepSwing(swing, (now - last) / 1000)
      last = now
      if (isAtRest(swing)) {
        halt()
        hangStraight()
        return
      }
      show(swing.angle)
      frame = requestAnimationFrame(tick)
    }
    // Goes on with the swing it has. The first time it is really seen, it swings in.
    const run = () => {
      if (held || !onScreen || document.hidden) return
      if (seen && !swungIn.current) {
        swungIn.current = true
        swing = carryOn(swing.angle, SWING_IN)
      }
      if (frame) return
      if (isAtRest(swing)) return hangStraight()
      last = performance.now()
      moving(true)
      frame = requestAnimationFrame(tick)
    }
    // Out of sight it is simply put straight, so it never comes back stuck at an angle.
    const settle = () => {
      halt()
      held = null
      hangStraight()
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = latestEntry(entries)
        onScreen = entry.isIntersecting
        seen = entry.intersectionRatio >= ENTRANCE_VISIBLE
        if (onScreen) run()
        else settle()
      },
      { threshold: [0, ENTRANCE_VISIBLE] }
    )
    observer.observe(hang)
    const onVisibility = () => (document.hidden ? settle() : run())
    document.addEventListener('visibilitychange', onVisibility)

    const onDown = (e: PointerEvent) => {
      if (held || !e.isPrimary || e.button !== 0) return
      halt()
      held = { id: e.pointerId, x: e.clientX, y: e.clientY, from: swing, moved: false, movedAt: e.timeStamp }
      hang.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      if (held?.id !== e.pointerId) return
      const dx = e.clientX - held.x
      if (isDrag(dx, e.clientY - held.y, e.pointerType)) held.moved = true
      const angle = dragAngle(held.from.angle, dx, hang.offsetHeight)
      swing = { angle, speed: flingSpeed(swing.angle, angle) }
      held.movedAt = e.timeStamp
      show(angle)
    }
    const onUp = (e: PointerEvent) => {
      if (held?.id !== e.pointerId) return
      swing = letGo(swing, held.moved, e.timeStamp - held.movedAt)
      held = null
      // A tap or drag is as good as having seen it swing in. Only here: a press the browser
      // takes over, a scrolling swipe, must not use up the entrance.
      swungIn.current = true
      onScreen = true
      run()
    }
    // The browser took the pointer, for a swipe that scrolls the page or a zoom.
    const onCancel = (e: PointerEvent) => {
      if (held?.id !== e.pointerId) return
      swing = carryOn(swing.angle, held.from)
      held = null
      run()
    }
    hang.addEventListener('pointerdown', onDown)
    hang.addEventListener('pointermove', onMove)
    hang.addEventListener('pointerup', onUp)
    hang.addEventListener('pointercancel', onCancel)
    hang.addEventListener('lostpointercapture', onCancel)

    return () => {
      halt()
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      hang.removeEventListener('pointerdown', onDown)
      hang.removeEventListener('pointermove', onMove)
      hang.removeEventListener('pointerup', onUp)
      hang.removeEventListener('pointercancel', onCancel)
      hang.removeEventListener('lostpointercapture', onCancel)
    }
  }, [reducedMotion])

  return (
    <div ref={ref} className={styles.hang} aria-hidden="true" data-work-badge="">
      <span className={styles.strap} />
      <span className={styles.clip} />
      <div className={styles.badge}>
        <p className={styles.site}>
          <Image src="/tab/n8-icon-96.png" alt="" width={32} height={32} draggable={false} />
          <span>{N8BUILDS.name}</span>
        </p>
        <Image
          className={styles.face}
          src="/hero/portrait.jpg"
          alt=""
          width={128}
          height={128}
          sizes="128px"
          draggable={false}
        />
        <p className={styles.name}>{SITE_NAME}</p>
        <p className={styles.role}>{ROLE}</p>
      </div>
    </div>
  )
}
