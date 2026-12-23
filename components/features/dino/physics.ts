/**
 * The dino's footing rules (DinoGame.tsx), pure so they can be unit tested
 * (tests/unit/dinoPhysics.test.ts). A row's tiles are spans `[left, right]` in
 * panel px; the dino's foot is the middle of its box.
 *
 * The one rule (owner, 2026-12-17: "the dino can walk across empty space when
 * it should be jumping onto the cards"): it only ever stands or walks on a
 * tile. A gap is always crossed in the air, in an arc that clearly leaves the
 * row, never at the row's height.
 */

export type Span = [number, number]

/** The tile under its foot, if any. */
export const support = (foot: number, spans: Span[]) => spans.find(([a, b]) => foot >= a && foot <= b)

/**
 * The tile nearest its feet, if one is within `reach`: the shift that puts its
 * feet 2px inside that tile's near edge, as a landing does.
 */
export function nearestTile(foot: number, spans: Span[], reach: number) {
  let best: { shift: number; span: Span } | null = null
  for (const span of spans) {
    const [a, b] = span
    const shift = foot < a ? a + 2 - foot : foot > b ? b - 2 - foot : 0
    if (Math.abs(shift) <= reach && (!best || Math.abs(shift) < Math.abs(best.shift))) best = { shift, span }
  }
  return best
}

/** The near edge of the next tile ahead of `from` in its walking direction, if there is one. */
export function nextTileEdge(from: number, dir: 1 | -1, spans: Span[]) {
  return spans
    .map(([a, b]) => (dir > 0 ? a : b))
    .filter((e) => (e - from) * dir > 0)
    .sort((p, q) => (p - from) * dir - (q - from) * dir)[0]
}

/** The lowest a hop over a gap may rise, px: below this it reads as walking on air. */
export const MIN_HOP = 10

/**
 * How high a hop over a gap rises, px: higher for a wider gap, kept under the
 * room overhead, but never under MIN_HOP. (It used to be clamped to the room
 * overhead alone, so on a phone, where the top row had no room, a hop rose 0px:
 * the dino walked flat across the gap.) The panel leaves the top row room for
 * at least MIN_HOP (AITechStack's top padding).
 */
export const hopHeight = (gap: number, headroom: number) => Math.max(MIN_HOP, Math.min(8 + gap * 0.4, headroom))
