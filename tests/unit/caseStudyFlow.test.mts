import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { caseStudies, getCaseStudy } from '../../data/caseStudies/index.ts'
import type { Flow } from '../../data/caseStudies/types.ts'
import {
  choose,
  edgeGeometry,
  layoutFlow,
  toneOf,
  tracePath,
  validateFlow,
} from '../../components/case-study/flowLayout.ts'

/**
 * The case studies' flow diagrams (components/case-study/FlowDiagram.tsx):
 * a flow is data, a tree laid out left to right by column and row on a wide
 * screen and as an indented outline on a phone; a reader's answers light one
 * path and dim the others. Ported from n8builds-web's tests with the logic.
 */

const flow: Flow = {
  id: 'test',
  title: 'Test flow',
  start: 'a',
  nodes: [
    { id: 'a', kind: 'step', label: 'Start', next: 'q1' },
    { id: 'q1', kind: 'decision', label: 'First?', yes: 'ok', no: 'q2' },
    { id: 'ok', kind: 'step', label: 'Done', tone: 'good', outcome: 'It worked.' },
    { id: 'q2', kind: 'decision', label: 'Second?', yes: 'fb', no: 'wait', straight: 'no' },
    { id: 'wait', kind: 'step', label: 'Wait', outcome: 'Keeps going.' },
    { id: 'fb', kind: 'step', label: 'Fallback', tone: 'fallback', outcome: 'A cost.' },
  ],
  legend: { good: 'Good', fallback: 'Fallback' },
}

const flows = caseStudies.flatMap((study) =>
  study.problems.flatMap((problem) =>
    problem.blocks.flatMap((block) => (block.kind === 'flow' ? [block.flow] : []))
  )
)

describe('validateFlow', () => {
  test('accepts a well-formed tree', () => {
    assert.deepEqual(validateFlow(flow), [])
  })

  test('names each problem', () => {
    const broken: Flow = {
      ...flow,
      nodes: [
        { id: 'a', kind: 'step', label: 'Start', next: 'q1' },
        { id: 'q1', kind: 'decision', label: 'First?', yes: 'ok', no: 'ghost' },
        { id: 'ok', kind: 'step', label: 'Done' },
        { id: 'lost', kind: 'step', label: 'Nobody', outcome: 'x' },
        { id: 'lost', kind: 'step', label: 'Twice', outcome: 'x' },
      ],
    }
    const problems = validateFlow(broken).join('\n')
    assert.match(problems, /duplicate id "lost"/)
    assert.match(problems, /"q1" leads to missing "ghost"/)
    assert.match(problems, /end "ok" has no outcome/)
    assert.match(problems, /"lost" can't be reached/)
  })

  test('refuses a box reached twice (a flow is a tree) and a missing start', () => {
    const merged: Flow = {
      ...flow,
      nodes: [
        { id: 'a', kind: 'step', label: 'Start', next: 'q1' },
        { id: 'q1', kind: 'decision', label: 'First?', yes: 'ok', no: 'b' },
        { id: 'b', kind: 'step', label: 'B', next: 'ok' },
        { id: 'ok', kind: 'step', label: 'Done', outcome: 'x' },
      ],
    }
    assert.match(validateFlow(merged).join(), /"ok" is reached from 2 boxes/)
    assert.deepEqual(validateFlow({ ...flow, start: 'nope' }), ['start "nope" is not a box'])
    assert.throws(() => layoutFlow(merged), /a flow is a tree/)
  })
})

describe('layoutFlow', () => {
  const layout = layoutFlow(flow)
  const at = (id: string) => layout.nodes.find((n) => n.node.id === id)!

  test('puts each box one column after the box it comes from', () => {
    assert.deepEqual(
      ['a', 'q1', 'ok', 'q2', 'wait', 'fb'].map((id) => at(id).rank),
      [0, 1, 2, 2, 3, 3]
    )
    assert.equal(layout.ranks, 4)
  })

  test('keeps the straight answer in its row and turns the other into a new row below', () => {
    assert.equal(at('ok').lane, at('q1').lane)
    assert.equal(at('q2').lane, 1)
    // q2 goes straight on "no".
    assert.equal(at('wait').lane, at('q2').lane)
    assert.equal(at('fb').lane, 2)
    assert.equal(layout.lanes, 3)
  })

  test('never puts two boxes in one cell', () => {
    const cells = layout.nodes.map((n) => `${n.rank},${n.lane}`)
    assert.equal(new Set(cells).size, cells.length)
  })

  test('reads yes before no, each branch one step deeper', () => {
    assert.deepEqual(
      layout.nodes.map((n) => n.node.id),
      ['a', 'q1', 'ok', 'q2', 'fb', 'wait']
    )
    assert.deepEqual(
      layout.nodes.map((n) => n.depth),
      [0, 0, 1, 1, 2, 2]
    )
    assert.equal(at('fb').answer, 'yes')
    assert.equal(at('a').parent, undefined)
  })

  test('runs a decision’s outline line down past its yes branch to its no branch', () => {
    // q1 (depth 0): its line passes "ok" (its yes branch) to reach q2.
    assert.deepEqual(at('ok').rails, [{ level: 0, decision: 'q1' }])
    assert.deepEqual(at('q2').rails, [])
    // q2 (depth 1): its line passes "fb" (yes) to reach "wait" (no).
    assert.deepEqual(at('fb').rails, [{ level: 1, decision: 'q2' }])
    assert.deepEqual(at('wait').rails, [])
  })

  test('has one line into every box but the first, labeled with its answer after a decision', () => {
    assert.equal(layout.edges.length, flow.nodes.length - 1)
    assert.deepEqual(
      layout.edges.find((e) => e.to === 'q2'),
      { from: 'q1', to: 'q2', answer: 'no' }
    )
    assert.deepEqual(
      layout.edges.find((e) => e.to === 'q1'),
      { from: 'a', to: 'q1', answer: undefined }
    )
  })

  test('draws a line straight across in one row, and turns down between columns otherwise', () => {
    const across = edgeGeometry(layout, { from: 'a', to: 'q1' })
    assert.equal(across.d, 'M 12.5 16.666666666666668 H 37.5')
    assert.equal(across.label.along, 'across')
    const down = edgeGeometry(layout, { from: 'q1', to: 'q2', answer: 'no' })
    assert.equal(down.d, 'M 37.5 16.666666666666668 H 50 V 50 H 62.5')
    assert.deepEqual(down.label, { x: 50, y: (16.666666666666668 + 50) / 2, along: 'down' })
  })
})

describe('tracePath and choose', () => {
  test('lights nothing before the reader answers', () => {
    const path = tracePath(flow, {})
    assert.equal(path.lit.size, 0)
    assert.equal(path.dimmed.size, 0)
  })

  test('follows a yes to its end and dims the branch not taken', () => {
    const path = tracePath(flow, { q1: 'yes' })
    assert.deepEqual([...path.lit], ['a', 'q1', 'ok'])
    assert.deepEqual([...path.litEdges], ['a>q1', 'q1>ok'])
    assert.deepEqual([...path.dimmed].sort(), ['fb', 'q2', 'wait'])
    assert.equal(path.end?.id, 'ok')
  })

  test('stops at a question still waiting for an answer', () => {
    const path = tracePath(flow, { q1: 'no' })
    assert.deepEqual([...path.lit], ['a', 'q1', 'q2'])
    assert.equal(path.waiting?.id, 'q2')
    assert.equal(path.end, undefined)
  })

  test('answering a later question also answers the ones on the way to it', () => {
    const choices = choose(flow, {}, 'q2', 'yes')
    assert.deepEqual(choices, { q2: 'yes', q1: 'no' })
    assert.equal(tracePath(flow, choices).end?.id, 'fb')
  })

  test('keeps later answers that stay on the path, and drops ones that leave it', () => {
    const deep = choose(flow, {}, 'q2', 'no')
    assert.deepEqual(choose(flow, deep, 'q1', 'no'), { q1: 'no', q2: 'no' })
    assert.deepEqual(choose(flow, deep, 'q1', 'yes'), { q1: 'yes' })
  })

  test('gives an end a tone, neutral by default, and nothing else one', () => {
    assert.equal(toneOf(flow.nodes[2]), 'good')
    assert.equal(toneOf(flow.nodes[4]), 'neutral')
    assert.equal(toneOf(flow.nodes[0]), undefined)
    assert.equal(toneOf(flow.nodes[1]), undefined)
  })
})

describe('the case studies', () => {
  test('each has one or two problems, and NetTrailers is the first', () => {
    for (const study of caseStudies) {
      assert.ok(study.problems.length >= 1 && study.problems.length <= 2, study.slug)
    }
    assert.equal(getCaseStudy('net-trailers')?.project, 'net-trailers')
  })

  test('every flow is a well-formed tree, narrow enough for a phone, whose colors each have a key', () => {
    assert.ok(flows.length > 0)
    for (const f of flows) {
      assert.deepEqual(validateFlow(f), [], f.id)
      for (const node of f.nodes) {
        const tone = toneOf(node)
        if (tone && tone !== 'neutral') assert.ok(f.legend[tone], `${f.id}: ${node.id}`)
        // Readable boxes: a few words each.
        assert.ok(node.label.length <= 45, `${f.id}: ${node.id} is ${node.label.length} long`)
      }
      const layout = layoutFlow(f)
      // Room for the wide drawing: at most five columns.
      assert.ok(layout.ranks <= 5, `${f.id} has ${layout.ranks} columns`)
      // Room on a 320px phone: at most three indents in the outline.
      assert.ok(Math.max(...layout.nodes.map((n) => n.depth)) <= 3, `${f.id} is too deep`)
    }
  })

  test('uses no em dash', () => {
    assert.doesNotMatch(JSON.stringify(caseStudies), /—/)
  })
})
