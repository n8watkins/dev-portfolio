// Unit tests for the work badge's swing (lib/pendulum.ts): it swings in, comes
// to rest, takes a push, and a drag stays within its limit.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DRAG_LIMIT,
  HANGING,
  HELD_STILL_MS,
  MAX_FLING,
  PUSH,
  SWING_IN,
  carryOn,
  dragAngle,
  flingSpeed,
  isAtRest,
  isDrag,
  letGo,
  stepSwing,
  type Swing,
} from '../../lib/pendulum.ts'

/** Swings at `fps` until it rests: the time it took and the furthest it went each way. */
function run(from: Swing, fps = 60) {
  let swing = from
  let min = swing.angle
  let max = swing.angle
  let seconds = 0
  while (!isAtRest(swing) && seconds < 60) {
    swing = stepSwing(swing, 1 / fps)
    seconds += 1 / fps
    min = Math.min(min, swing.angle)
    max = Math.max(max, swing.angle)
  }
  return { swing, seconds, min, max }
}

test('it swings in to the left, back without leaving its card, and comes to rest', () => {
  for (const fps of [10, 30, 60, 120]) {
    const { swing, seconds, min, max } = run(SWING_IN, fps)
    assert.ok(isAtRest(swing))
    assert.ok(seconds > 2 && seconds < 8, `${seconds} s at ${fps} frames a second`)
    assert.ok(max > 6, `${max} degrees at ${fps} frames a second`)
    // At 4.2 degrees all of it is still on the card (tests/home.spec.ts, at every width).
    assert.ok(min < -3 && min > -4.2, `${min} degrees back at ${fps} frames a second`)
  }
})

test('a slow device swings for about as long as a fast one', () => {
  const fast = run(SWING_IN, 120).seconds
  const slow = run(SWING_IN, 10).seconds
  assert.ok(Math.abs(fast - slow) < 0.8, `${fast} s and ${slow} s`)
})

test('a tap pushes a badge at rest well off straight, and it settles again', () => {
  const { swing, max, min } = run({ angle: 0, speed: PUSH })
  assert.ok(max > 7 && max < DRAG_LIMIT, `${max} degrees`)
  assert.ok(min < -4)
  assert.ok(isAtRest(swing))
})

test('a long stall or a timestamp from the past cannot throw it', () => {
  const from = { angle: -13, speed: 0 }
  assert.deepEqual(stepSwing(from, 30), stepSwing(from, 0.1))
  assert.deepEqual(stepSwing(from, -0.04), from)
  assert.ok(isAtRest(stepSwing(HANGING, 0.1)))
})

test('a drag pulls it toward the pointer, no further than the limit either way', () => {
  assert.ok(dragAngle(0, 40, 300) < 0, 'dragged right, its bottom goes right')
  assert.ok(dragAngle(0, -40, 300) > 0)
  assert.equal(dragAngle(0, -4000, 300), DRAG_LIMIT)
  assert.equal(dragAngle(0, 4000, 300), -DRAG_LIMIT)
})

test('a fast flick is capped', () => {
  assert.equal(flingSpeed(0, 2), 28)
  assert.equal(flingSpeed(-26, 26), MAX_FLING)
  assert.equal(flingSpeed(26, -26), -MAX_FLING)
})

test('let go, a tap pushes it, a drag flings it, and one held still first only falls', () => {
  const dragged = { angle: 10, speed: 90 }
  assert.deepEqual(letGo({ angle: 3, speed: 8 }, false, 0), { angle: 3, speed: PUSH })
  assert.deepEqual(letGo(dragged, true, HELD_STILL_MS), dragged)
  assert.deepEqual(letGo(dragged, true, HELD_STILL_MS + 1), { angle: 10, speed: 0 })
})

test('a press the browser takes over leaves it where the finger had it, at the speed it had before', () => {
  assert.deepEqual(carryOn(6, HANGING), { angle: 6, speed: 0 })
  assert.deepEqual(carryOn(-4, { angle: -3, speed: 8 }), { angle: -4, speed: 8 })
  const { min, max } = run(carryOn(24, { angle: 0, speed: MAX_FLING }))
  assert.ok(Math.max(-min, max) <= DRAG_LIMIT, `${min} to ${max} degrees`)
})

test('a finger that wobbles taps, and one that moves further drags', () => {
  assert.equal(isDrag(-6, 5, 'touch'), false)
  assert.equal(isDrag(-6, 5, 'mouse'), true)
  assert.equal(isDrag(0, 11, 'touch'), true)
})

test('however often it is tapped, or hard it is flung, it stays within the drag limit', () => {
  for (const framesApart of [1, 3, 5, 7, 11, 15, 24]) {
    let swing = HANGING
    let furthest = 0
    for (let frame = 0; frame < 600; frame++) {
      if (frame % framesApart === 0) swing = letGo(swing, false, 0)
      swing = stepSwing(swing, 1 / 60)
      furthest = Math.max(furthest, Math.abs(swing.angle))
    }
    assert.ok(furthest <= DRAG_LIMIT, `${furthest} degrees, tapped every ${framesApart} frames`)
  }
  for (const angle of [-DRAG_LIMIT, -20, 0, 20, DRAG_LIMIT]) {
    for (const speed of [-MAX_FLING, MAX_FLING]) {
      const { min, max } = run(letGo({ angle, speed }, true, 0))
      assert.ok(Math.max(-min, max) <= DRAG_LIMIT, `${min} to ${max} degrees, flung from ${angle} at ${speed}`)
    }
  }
})
