'use client'

import { useId, useMemo, useState, type CSSProperties } from 'react'
import { FiRotateCcw } from 'react-icons/fi'
import type { Flow, FlowNode, FlowTone } from '@/data/caseStudies/types'
import {
  choose,
  edgeGeometry,
  edgeKey,
  isEnd,
  layoutFlow,
  toneOf,
  tracePath,
  type Answer,
  type Choices,
} from './flowLayout'
import styles from './FlowDiagram.module.css'

const TONES: FlowTone[] = ['good', 'neutral', 'fallback']

/**
 * A flow diagram drawn from data (data/caseStudies/types.ts) with our own HTML
 * and SVG, no diagram library. Left to right from 1024px, top to bottom as an
 * outline below that. It reads whole without touching it; answering yes or no
 * at a question lights the path those answers take and says what happens at its
 * end. The boxes are a list in reading order with their answers spelled out, so
 * a screen reader hears the whole flow, outcomes included. Colors mean
 * something: sky blue is the reader's path, and an end is green when things go
 * as planned and amber for a fallback. Ported from n8builds.dev's case study
 * (n8builds-web, pull request #363) with the portfolio's colors.
 */
export default function FlowDiagram({ flow }: { flow: Flow }) {
  const layout = useMemo(() => layoutFlow(flow), [flow])
  const [choices, setChoices] = useState<Choices>({})
  const path = useMemo(() => tracePath(flow, choices), [flow, choices])
  const uid = useId()
  const titleId = `${uid}-title`
  const tracing = path.lit.size > 0

  const stateOf = (id: string) => (path.lit.has(id) ? 'lit' : path.dimmed.has(id) ? 'dim' : 'idle')
  const answer = (decision: string, a: Answer) =>
    setChoices((current) => choose(flow, current, decision, a))
  const tones = TONES.filter(
    (tone) => flow.nodes.some((node) => toneOf(node) === tone) && flow.legend[tone]
  )

  return (
    <figure
      className={styles.figure}
      aria-labelledby={titleId}
      data-flow={flow.id}
      data-tracing={tracing ? '' : undefined}
    >
      <figcaption id={titleId} className={styles.title}>
        {flow.title}
      </figcaption>

      <div
        className={styles.canvas}
        style={{ '--ranks': layout.ranks, '--lanes': layout.lanes } as CSSProperties}
        data-flow-canvas=""
      >
        <svg
          className={styles.lines}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
          focusable="false"
        >
          {layout.edges.map((edge) => (
            <path
              key={edgeKey(edge)}
              d={edgeGeometry(layout, edge).d}
              vectorEffect="non-scaling-stroke"
              data-state={
                path.litEdges.has(edgeKey(edge)) ? 'lit' : path.dimmed.has(edge.to) ? 'dim' : 'idle'
              }
            />
          ))}
        </svg>
        {layout.edges
          .filter((edge) => edge.answer)
          .map((edge) => {
            const { label } = edgeGeometry(layout, edge)
            return (
              <span
                key={edgeKey(edge)}
                aria-hidden
                className={styles.edgeLabel}
                data-along={label.along}
                data-state={
                  path.litEdges.has(edgeKey(edge))
                    ? 'lit'
                    : path.dimmed.has(edge.to)
                      ? 'dim'
                      : 'idle'
                }
                style={{ left: `${label.x}%`, top: `${label.y}%` }}
              >
                {/* Written out, not CSS capitalize: in Chromium's screenshots only some labels came out capitalized. */}
                {edge.answer === 'yes' ? 'Yes' : 'No'}
              </span>
            )
          })}

        <ol className={styles.list}>
          {layout.nodes.map((placed) => {
            const { node } = placed
            const state = stateOf(node.id)
            return (
              <li
                key={node.id}
                className={styles.item}
                style={
                  {
                    '--rank': placed.rank,
                    '--lane': placed.lane,
                    '--depth': placed.depth,
                  } as CSSProperties
                }
                data-flow-node={node.id}
                data-kind={node.kind}
                data-tone={toneOf(node)}
                data-state={state}
                data-first={placed.parent ? undefined : ''}
              >
                {placed.rails.map((rail) => (
                  <span
                    key={rail.level}
                    aria-hidden
                    className={styles.rail}
                    // Lit when the reader's path takes this decision's no branch, which the line leads to.
                    data-state={
                      path.lit.has(rail.decision) && choices[rail.decision] === 'no'
                        ? 'lit'
                        : undefined
                    }
                    style={{ '--level': rail.level } as CSSProperties}
                  />
                ))}
                {placed.parent && (
                  <span className={styles.lead} data-branch={placed.answer} aria-hidden>
                    {placed.answer ? (
                      <>
                        <span className={styles.elbow} />
                        <span className={styles.pill}>If {placed.answer}</span>
                      </>
                    ) : (
                      <span className={styles.stem} />
                    )}
                  </span>
                )}
                <div className={styles.box}>
                  <span className="sr-only">
                    {placed.answer ? `If ${placed.answer}: ` : ''}
                    {node.kind === 'decision' ? 'Question: ' : isEnd(node) ? 'Ends: ' : ''}
                  </span>
                  <span className={styles.label} id={`${uid}-${node.id}`}>
                    {node.label}
                  </span>
                  {node.kind === 'step' && node.outcome && (
                    <span className="sr-only"> {node.outcome}</span>
                  )}
                  {node.kind === 'decision' && (
                    <span
                      role="group"
                      aria-labelledby={`${uid}-${node.id}`}
                      className={styles.answers}
                    >
                      {(['yes', 'no'] as const).map((a) => (
                        <button
                          key={a}
                          type="button"
                          className={styles.answer}
                          aria-pressed={choices[node.id] === a}
                          data-flow-answer={a}
                          onClick={() => answer(node.id, a)}
                        >
                          {a === 'yes' ? 'Yes' : 'No'}
                        </button>
                      ))}
                    </span>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>

      <div className={styles.result}>
        <p
          aria-live="polite"
          className={styles.outcome}
          data-flow-outcome={path.end?.id ?? ''}
          data-tone={path.end ? toneOf(path.end) : undefined}
        >
          {path.end ? (
            <Outcome node={path.end} />
          ) : path.waiting ? (
            <>Now answer “{path.waiting.label}”</>
          ) : (
            <>Tap yes or no at a question to follow one path.</>
          )}
        </p>
        {tracing && (
          <button
            type="button"
            className={styles.reset}
            onClick={() => setChoices({})}
            data-flow-reset=""
          >
            <FiRotateCcw aria-hidden className="h-3.5 w-3.5" />
            Show every path
          </button>
        )}
      </div>

      {tones.length > 0 && (
        <ul className={styles.legend} aria-label="What the colors mean">
          {tones.map((tone) => (
            <li key={tone} data-tone={tone}>
              <span className={styles.swatch} aria-hidden />
              {flow.legend[tone]}
            </li>
          ))}
          <li data-tone="path">
            <span className={styles.swatch} aria-hidden />
            The path you picked
          </li>
        </ul>
      )}
    </figure>
  )
}

function Outcome({ node }: { node: FlowNode }) {
  return (
    <>
      <span className={styles.outcomeLabel}>{node.label}.</span>{' '}
      {node.kind === 'step' ? node.outcome : null}
    </>
  )
}
