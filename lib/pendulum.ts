/**
 * The work badge's swing (components/ui/BentoComponents/WorkBadge.tsx): a
 * damped pendulum in degrees, hung from the top. A positive angle is clockwise,
 * so the badge's bottom goes left. Pure maths, tested in
 * tests/unit/pendulum.test.mts.
 */
export interface Swing {
  angle: number
  /** Degrees a second. */
  speed: number
}

/** The push it swings in with: to the left, and gentle enough that it stays on its card as it swings back. */
export const SWING_IN: Swing = { angle: 0, speed: 56 }
/** How far a drag can pull it, either way. */
export const DRAG_LIMIT = 26
/** The speed a tap or click gives it, to the left too. */
export const PUSH = 75
/** The fastest a drag can fling it; a fast flick would otherwise throw it over the top. */
export const MAX_FLING = 140

const SPRING = 38
const DAMPING = 2.1
/** The maths advances in steps no longer than a 60 Hz frame. */
const STEP = 1 / 60
/** The most one frame can advance: after a stall it carries on, it does not jump. */
const MAX_FRAME = 0.1
/** Still for this long before letting go, a drag flings nothing. */
export const HELD_STILL_MS = 100

export const HANGING: Swing = { angle: 0, speed: 0 }

const within = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))

/** The swing after `seconds` of hanging free. A slow device takes several small steps a frame. */
export function stepSwing({ angle, speed }: Swing, seconds: number): Swing {
  const time = Math.max(0, Math.min(MAX_FRAME, seconds))
  const steps = Math.ceil(time / STEP - 1e-6)
  for (let i = 0; i < steps; i++) {
    const dt = time / steps
    speed += (-SPRING * angle - DAMPING * speed) * dt
    angle += speed * dt
  }
  return { angle, speed }
}

/** So close to straight and still that it can stop. */
export function isAtRest({ angle, speed }: Swing): boolean {
  return Math.abs(angle) < 0.04 && Math.abs(speed) < 0.2
}

/** Whether a press has moved far enough to be a drag. In a tap, a finger wobbles more than a mouse. */
export function isDrag(dx: number, dy: number, pointerType: string): boolean {
  return Math.hypot(dx, dy) > (pointerType === 'mouse' ? 4 : 10)
}

/** Where a drag of `dx` pixels takes a badge `height` pixels long that was at `from`. */
export function dragAngle(from: number, dx: number, height: number): number {
  return within(from - (dx / height) * 57, DRAG_LIMIT)
}

/** The speed a drag leaves it with, from its last move. */
export function flingSpeed(before: number, after: number): number {
  return within((after - before) * 14, MAX_FLING)
}

/**
 * The swing as a press ends: a tap pushes it, and a drag held still first only
 * lets it fall. However often it is tapped or flung, it never gets the speed to
 * swing out past the drag limit.
 */
export function letGo({ angle, speed }: Swing, moved: boolean, stillMs: number): Swing {
  const given = !moved ? PUSH : stillMs > HELD_STILL_MS ? 0 : speed
  const most = Math.sqrt(SPRING * Math.max(0, DRAG_LIMIT ** 2 - angle ** 2))
  return { angle, speed: within(given, most) }
}

/**
 * The swing from where it is now, at the speed of another: as the browser takes
 * a press over, to scroll the page or zoom it, that is the speed it had before.
 */
export function carryOn(angle: number, { speed }: Swing): Swing {
  return letGo({ angle, speed }, true, 0)
}
