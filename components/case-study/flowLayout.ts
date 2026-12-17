import type { Flow, FlowNode, FlowTone } from '@/data/caseStudies/types'

/**
 * Pure layout and path logic for FlowDiagram, from a flow described as data
 * (data/caseStudies/types.ts). Nothing here draws: the component turns these
 * numbers into HTML boxes and SVG lines.
 *
 * A flow is a tree read from its start. On a wide screen it runs left to right:
 * each box sits in a column (`rank`, its distance from the start) and a row
 * (`lane`); a decision's straight answer keeps its row and the other answer
 * turns down into a new row below everything so far. On a phone it runs top to
 * bottom as an outline: boxes in reading order (a decision's yes branch, then
 * its no branch), each branch indented one step (`depth`).
 *
 * Ported unchanged from n8builds.dev (n8builds-web, pull request #363).
 * Type-only imports, so tests/unit runs it under plain `node --test`.
 */

export type Answer = 'yes' | 'no'
export type Choices = Record<string, Answer>

export interface PlacedNode {
  node: FlowNode
  rank: number
  lane: number
  /** Indent in the top-to-bottom outline: how many branches deep it is. */
  depth: number
  /**
   * In the outline, the indent levels whose line runs down past this box: a
   * decision's line runs past its yes branch to reach its no branch.
   */
  rails: { level: number; decision: string }[]
  /** The box it comes from, and the answer that leads here when that box is a decision. */
  parent?: string
  answer?: Answer
}

export interface FlowEdge {
  from: string
  to: string
  answer?: Answer
}

export interface FlowLayout {
  /** In reading order: the order of the page, of screen readers and of the phone outline. */
  nodes: PlacedNode[]
  edges: FlowEdge[]
  ranks: number
  lanes: number
}

/** The boxes a node leads to, with the answer for each when it is a decision. */
export function children(node: FlowNode): { id: string; answer?: Answer }[] {
  if (node.kind === 'decision')
    return [
      { id: node.yes, answer: 'yes' },
      { id: node.no, answer: 'no' },
    ]
  return node.next ? [{ id: node.next }] : []
}

/** A box with nowhere to go: the end of a path. */
export const isEnd = (node: FlowNode) => node.kind === 'step' && !node.next

/** What an end means, for its color: a box with no tone reads as neutral. */
export const toneOf = (node: FlowNode): FlowTone | undefined =>
  isEnd(node) ? (node.kind === 'step' && node.tone) || 'neutral' : undefined

/**
 * Problems with a flow's data, empty when it is a well-formed tree: unique ids,
 * a start that exists, every link pointing at a box, every box reached exactly
 * once from the start, and every end saying what happens there.
 */
export function validateFlow(flow: Flow): string[] {
  const problems: string[] = []
  const byId = new Map<string, FlowNode>()
  for (const node of flow.nodes) {
    if (byId.has(node.id)) problems.push(`duplicate id "${node.id}"`)
    byId.set(node.id, node)
  }
  if (!byId.has(flow.start)) return [...problems, `start "${flow.start}" is not a box`]
  const incoming = new Map<string, number>()
  for (const node of flow.nodes) {
    for (const child of children(node)) {
      if (!byId.has(child.id)) problems.push(`"${node.id}" leads to missing "${child.id}"`)
      incoming.set(child.id, (incoming.get(child.id) ?? 0) + 1)
    }
    if (node.kind === 'decision' && node.yes === node.no)
      problems.push(`decision "${node.id}" has one box for yes and no`)
    if (isEnd(node) && node.kind === 'step' && !node.outcome)
      problems.push(`end "${node.id}" has no outcome`)
    if (!isEnd(node) && node.kind === 'step' && (node.tone || node.outcome))
      problems.push(`"${node.id}" is not an end but has a tone or outcome`)
  }
  if (incoming.get(flow.start)) problems.push(`start "${flow.start}" has a box leading to it`)
  for (const [id, count] of incoming)
    if (count > 1) problems.push(`"${id}" is reached from ${count} boxes; a flow is a tree`)
  const seen = new Set<string>()
  const visit = (id: string) => {
    const node = byId.get(id)
    if (!node || seen.has(id)) return
    seen.add(id)
    for (const child of children(node)) visit(child.id)
  }
  visit(flow.start)
  for (const node of flow.nodes)
    if (!seen.has(node.id)) problems.push(`"${node.id}" can't be reached from the start`)
  return problems
}

/** Places every box. Throws on a flow that is not a well-formed tree (see validateFlow). */
export function layoutFlow(flow: Flow): FlowLayout {
  const problems = validateFlow(flow)
  if (problems.length) throw new Error(`Flow "${flow.id}": ${problems.join('; ')}`)
  const byId = new Map(flow.nodes.map((node) => [node.id, node]))

  // Rows: the straight answer's subtree first, so the turn takes a row below all of it.
  const lanes = new Map<string, number>()
  const ranks = new Map<string, number>()
  let lastLane = 0
  const place = (id: string, rank: number, lane: number) => {
    const node = byId.get(id)!
    ranks.set(id, rank)
    lanes.set(id, lane)
    if (node.kind !== 'decision') {
      if (node.next) place(node.next, rank + 1, lane)
      return
    }
    const straight = node.straight ?? 'yes'
    place(node[straight], rank + 1, lane)
    lastLane += 1
    place(node[straight === 'yes' ? 'no' : 'yes'], rank + 1, lastLane)
  }
  place(flow.start, 0, 0)

  // Reading order: yes before no, each branch one step deeper.
  const nodes: PlacedNode[] = []
  const edges: FlowEdge[] = []
  const read = (
    id: string,
    depth: number,
    rails: PlacedNode['rails'],
    parent?: string,
    answer?: Answer
  ) => {
    const node = byId.get(id)!
    nodes.push({ node, rank: ranks.get(id)!, lane: lanes.get(id)!, depth, rails, parent, answer })
    if (parent) edges.push({ from: parent, to: id, answer })
    if (node.kind === 'decision') {
      // The yes branch is read first, so the decision's line carries on past it down to the no branch.
      read(node.yes, depth + 1, [...rails, { level: depth, decision: id }], id, 'yes')
      read(node.no, depth + 1, rails, id, 'no')
    } else if (node.next) read(node.next, depth, rails, id)
  }
  read(flow.start, 0, [])

  return {
    nodes,
    edges,
    ranks: Math.max(...ranks.values()) + 1,
    lanes: lastLane + 1,
  }
}

/**
 * The line between two boxes on the wide drawing, in an SVG whose width and
 * height are both 100 (stretched over the grid): from the middle of the first
 * box's cell to the middle of the next one's, turning down in the gap between
 * the columns when it changes rows. The boxes sit on top and hide the parts of
 * the line under them. Also where the answer's label goes.
 */
export function edgeGeometry(layout: FlowLayout, edge: FlowEdge) {
  const from = layout.nodes.find((n) => n.node.id === edge.from)!
  const to = layout.nodes.find((n) => n.node.id === edge.to)!
  const cw = 100 / layout.ranks
  const rh = 100 / layout.lanes
  const x1 = (from.rank + 0.5) * cw
  const y1 = (from.lane + 0.5) * rh
  const x2 = (to.rank + 0.5) * cw
  const y2 = (to.lane + 0.5) * rh
  // The gap between the two columns.
  const gap = (from.rank + 1) * cw
  const turns = y1 !== y2
  const d = turns ? `M ${x1} ${y1} H ${gap} V ${y2} H ${x2}` : `M ${x1} ${y1} H ${x2}`
  const label = turns
    ? { x: gap, y: (y1 + y2) / 2, along: 'down' as const }
    : { x: gap, y: y1, along: 'across' as const }
  return { d, label }
}

export interface PathState {
  /** Boxes on the path the reader's answers trace from the start. Empty before any answer. */
  lit: Set<string>
  /** Lines on that path, as "from>to". */
  litEdges: Set<string>
  /** Boxes on the answers not taken. */
  dimmed: Set<string>
  /** The end the path reaches, when the answers lead all the way to one. */
  end?: FlowNode
  /** The first decision on the path still waiting for an answer. */
  waiting?: FlowNode
}

export const edgeKey = (edge: { from: string; to: string }) => `${edge.from}>${edge.to}`

/** Follows the reader's answers from the start. */
export function tracePath(flow: Flow, choices: Choices): PathState {
  const byId = new Map(flow.nodes.map((node) => [node.id, node]))
  const state: PathState = { lit: new Set(), litEdges: new Set(), dimmed: new Set() }
  if (Object.keys(choices).length === 0) return state
  const subtree = (id: string, into: Set<string>) => {
    into.add(id)
    for (const child of children(byId.get(id)!)) subtree(child.id, into)
  }
  let id: string | undefined = flow.start
  while (id) {
    const node: FlowNode = byId.get(id)!
    state.lit.add(id)
    let next: string | undefined
    if (node.kind === 'decision') {
      const answer: Answer | undefined = choices[node.id]
      if (!answer) {
        state.waiting = node
        break
      }
      next = node[answer]
      subtree(node[answer === 'yes' ? 'no' : 'yes'], state.dimmed)
    } else {
      next = node.next
      if (!next) state.end = node
    }
    if (next) state.litEdges.add(edgeKey({ from: id, to: next }))
    id = next
  }
  return state
}

/**
 * The reader answered `answer` at `decision`: that answer, and the answers on
 * the way there from the start, so the lit path always reaches the box they
 * touched. Answers further along the same path are kept; others are dropped.
 */
export function choose(flow: Flow, choices: Choices, decision: string, answer: Answer): Choices {
  const layout = layoutFlow(flow)
  const placed = new Map(layout.nodes.map((n) => [n.node.id, n]))
  const next: Choices = { [decision]: answer }
  let at = placed.get(decision)
  while (at?.parent) {
    const parent = placed.get(at.parent)!
    if (parent.node.kind === 'decision' && at.answer) next[parent.node.id] = at.answer
    at = parent
  }
  // Keep answers below this one that are still on the path.
  const kept = tracePath(flow, { ...choices, ...next })
  for (const [id, a] of Object.entries(choices)) if (kept.lit.has(id) && !(id in next)) next[id] = a
  return next
}
