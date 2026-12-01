// Unit tests for lib/priorityImage.ts (node --test; Node strips the types).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { priorityImage, PRIORITY_IMAGE } from '../../lib/priorityImage.ts'

test('the first image is preloaded, eager and fetched at high priority', () => {
  assert.deepEqual(priorityImage(true), { preload: true, loading: 'eager', fetchPriority: 'high' })
  assert.equal(priorityImage(true), PRIORITY_IMAGE)
})

test('any other image gets no props, so it stays lazy', () => {
  assert.deepEqual(priorityImage(false), {})
  assert.deepEqual(priorityImage(), {})
})
