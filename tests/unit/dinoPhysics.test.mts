// Unit tests for the dino's footing (components/features/dino/physics.ts, shared
// with n8builds.dev, which tests it with vitest): it stands only on tiles, and
// every gap is crossed in an arc that clearly leaves the row.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MIN_HOP, hopHeight, nearestTile, nextTileEdge, support, type Span } from '../../components/features/dino/physics.ts'

// Two tiles 176px wide with a 40px gap between them.
const tiles: Span[] = [
  [0, 176],
  [216, 392],
]

test('it stands only on a tile: a foot in a gap has no support', () => {
  assert.deepEqual(support(10, tiles), [0, 176])
  assert.deepEqual(support(176, tiles), [0, 176])
  assert.equal(support(200, tiles), undefined)
  assert.deepEqual(support(216, tiles), [216, 392])
  assert.equal(support(-5, tiles), undefined)
})

test('a hop over a gap always rises, even with no room overhead', () => {
  assert.equal(hopHeight(40, 0), MIN_HOP)
  assert.equal(hopHeight(40, -12), MIN_HOP)
  assert.ok(MIN_HOP >= 10)
})

test('with room, a hop grows with the gap and stays under the room overhead', () => {
  assert.equal(hopHeight(40, 100), 24)
  assert.equal(hopHeight(10, 100), 12)
  assert.equal(hopHeight(40, 18), 18)
})

test('it finds the next tile ahead in either direction, to hop to', () => {
  assert.equal(nextTileEdge(176, 1, tiles), 216)
  assert.equal(nextTileEdge(-30, 1, tiles), 0)
  assert.equal(nextTileEdge(216, -1, tiles), 176)
  assert.equal(nextTileEdge(392, 1, tiles), undefined)
})

test('a foot a few px off a tile is put back on it, but never across a gap', () => {
  assert.deepEqual(nearestTile(180, tiles, 16), { shift: -6, span: [0, 176] })
  assert.equal(nearestTile(196, tiles, 16), null)
})
