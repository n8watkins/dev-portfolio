// Unit tests for the work badge's swing (lib/pendulum.ts): it swings in, comes
// to rest, takes a push, and a drag stays within its limit.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DRAG_LIMIT,
  HANGING,
  MAX_FLING,
  PUSH,
  START_ANGLE,
  dragAngle,
  flingSpeed,
  isAtRest,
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

test('it swings in from the start angle, past straight, and comes to rest', () => {
  const { swing, seconds, min, max } = run({ angle: START_ANGLE, speed: 0 })
  assert.ok(isAtRest(swing))
  assert.ok(seconds > 2 && seconds < 8, `${seconds} s`)
  assert.equal(min, START_ANGLE)
  assert.ok(max > 5 && max < -START_ANGLE, `${max} degrees the other way`)
})

test('a slow device swings for about as long as a fast one', () => {
  const start = { angle: START_ANGLE, speed: 0 }
  const fast = run(start, 120).seconds
  const slow = run(start, 10).seconds
  assert.ok(Math.abs(fast - slow) < 0.8, `${fast} s and ${slow} s`)
})

test('a tap pushes a badge at rest well off straight, and it settles again', () => {
  const { swing, max, min } = run({ angle: 0, speed: PUSH })
  assert.ok(max > 7 && max < DRAG_LIMIT, `${max} degrees`)
  assert.ok(min < -4)
  assert.ok(isAtRest(swing))
})

test('a long stall or a timestamp from the past cannot throw it', () => {
  const from = { angle: START_ANGLE, speed: 0 }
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
