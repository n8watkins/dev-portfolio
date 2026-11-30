/**
 * The pixel marks drawn from the Projects section's grid squares, one per
 * project, beside its card on wide screens (owner, 2026-11-24): Portfolio
 * Rank's podium and NetTrailers' play button.
 *
 * Every pose is a bitmap, one character per 52px grid cell:
 *   X  the project's colour
 *   d  the same, dimmer (the pressed play button)
 *   H  a brighter cell (the play button's playhead, the podium's winner)
 *   P  an equaliser bar's peak, near white
 *   .  open grid
 * and, drawn on their own outside a pose (PixelMark's sprites):
 *   K  the podium winner's crown, three cells wide
 * All poses of a mark share one box, so the mark never moves on the grid;
 * going from one pose to the next flips only the cells that change.
 */
import type { Project } from '@/lib/types'

export type MarkKind = 'rank' | 'play'

/** How a mark builds: from the floor up, or swept the way it faces. */
export type MarkOrder = 'up' | 'across'

/** Portfolio Rank's three bars (left, middle, right), in cells, as a 5x7 bitmap. */
export function rankPose(heights: readonly [number, number, number]): string[] {
  const rows: string[] = []
  for (let j = 0; j < RANK_H; j++) {
    const lit = (h: number) => (RANK_H - j <= h ? 'X' : '.')
    rows.push(`${lit(heights[0])}.${lit(heights[1])}.${lit(heights[2])}`)
  }
  return rows
}
export const RANK_H = 7
/** The podium at rest: second, first, third. */
export const RANK_BASE = [4, 7, 2] as const

export const POSES = {
  rank: { base: rankPose(RANK_BASE) },
  play: {
    base: ['X.....', 'XXX...', 'XXXXX.', 'XXXXXX', 'XXXXX.', 'XXX...', 'X.....'],
    pause: ['......', 'XX.XX.', 'XX.XX.', 'XX.XX.', 'XX.XX.', 'XX.XX.', '......'],
  },
} satisfies Record<MarkKind, Record<string, string[]>>

/**
 * The play button's equaliser (its hover easter egg): six bars of these
 * heights, in cells, standing in its 6x7 box, each topped with a peak cell.
 */
export function eqPose(heights: readonly number[]): string[] {
  const rows: string[] = []
  for (let j = 0; j < 7; j++)
    rows.push(heights.map((h) => (7 - j < h ? 'X' : 7 - j === h ? 'P' : '.')).join(''))
  return rows
}

export const ORDER: Record<MarkKind, MarkOrder> = { rank: 'up', play: 'across' }

/** Which mark goes with which project, by its accent. */
export const markFor: Record<Project['accent'], MarkKind> = {
  'portfolio-rank': 'rank',
  'net-trailer': 'play',
}
