import { lazy, Suspense, useId, useState } from 'react'
import { ArrowRight, ChevronDown, CodeXml } from 'lucide-react'
import type { Board, Interview } from './model'
import './board.css'
const Python = lazy(() => import('../Python').then((m) => ({ default: m.Python })))
function layout(kind: Board['kind'], n: number): number[][] {
  if (kind === 'tree')
    return [
      [240, 36],
      [128, 130],
      [352, 130],
      [66, 224],
      [187, 224],
      [293, 224],
      [414, 224],
    ]
  if (n === 6)
    return [
      [80, 48],
      [243, 48],
      [410, 48],
      [80, 204],
      [243, 204],
      [410, 204],
    ]
  if (n === 4)
    return [
      [52, 130],
      [240, 36],
      [240, 224],
      [428, 130],
    ]
  return [
    [46, 130],
    [173, 36],
    [173, 224],
    [304, 130],
    [434, 130],
  ]
}

type Props = {
  board: Board
  marked?: number[]
  order?: boolean
}
export function BoardView({ board, marked = [], order }: Props) {
  const { kind, cells, caption } = board
  const id = useId()
  const diagram = kind === 'tree' || kind === 'graph'
  const points = layout(kind, cells.length)
  const directed = board.directed
  const edges =
    board.edges?.map((e) => [+e[0], +e[1]]) ?? cells.slice(1).map((_, i) => [Math.floor(i / 2), i + 1])
  const top = kind === 'bars' ? Math.max(...cells.map(Number), 1) : 1
  const end = kind === 'intervals' ? Math.max(...cells.map((x) => +x.split('-')[1])) : 1
  return (
    <figure className={'dsa-board ' + kind + '-board'}>
      {caption && <figcaption>{caption}</figcaption>}
      <div
        className="dsa-items"
        style={
          kind === 'grid' ? { gridTemplateColumns: 'repeat(' + board.columns + ',1fr)' } : undefined
        }
      >
        {diagram && (
          <svg viewBox="0 0 480 260" aria-hidden="true">
            <defs>
              <marker id={id} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                <path d="M0 0 L6 3.5 L0 7Z" fill="currentColor" />
              </marker>
            </defs>
            {edges.map(([a, b], i) => {
              const [x, y] = points[a],
                [u, v] = points[b]
              const d = Math.hypot(u - x, v - y)
              const cut = (directed ? 36 : 28) / d
              const at = marked.indexOf(a),
                next = marked.indexOf(b)
              const traced =
                order && at >= 0 && next >= 0 && (next === at + 1 || (!directed && at === next + 1))
              return (
                <line
                  key={i}
                  x1={x}
                  y1={y}
                  x2={u + (x - u) * cut}
                  y2={v + (y - v) * cut}
                  stroke={traced ? 'var(--accent)' : 'currentColor'}
                  strokeWidth={traced ? 6 : 3.5}
                  markerEnd={directed ? 'url(#' + id + ')' : undefined}
                />
              )
            })}
          </svg>
        )}
        {diagram && (
          <span className="dsa-sr">
            {edges
              .map(([a, b]) => cells[a] + (directed ? ' to ' : ' connects to ') + cells[b])
              .join(', ')}
          </span>
        )}
        {cells.map((v, i) => {
          const index = marked.indexOf(i),
            on = index !== -1
          const pos = diagram
            ? { left: points[i][0] / 4.8 + '%', top: points[i][1] / 2.6 + '%' }
            : undefined
          const [lo, hi] = kind === 'intervals' ? v.split('-').map(Number) : [0, 0]
          return (
            <div key={i} className={'dsa-cell ' + (on ? 'lit' : '')} style={pos}>
              {kind === 'bars' && <i style={{ height: Math.max(5, (+v / top) * 100) + '%' }} />}
              {kind === 'intervals' && (
                <i style={{ left: (lo / end) * 100 + '%', width: ((hi - lo) / end) * 100 + '%' }} />
              )}
              <b>{v}</b>
              {(kind === 'row' || kind === 'bars') && <small>{i}</small>}
              {kind === 'links' && i < cells.length - 1 && <ArrowRight aria-hidden />}
              {on && order && <em>{index + 1}</em>}
            </div>
          )
        })}
      </div>
    </figure>
  )
}

export function InterviewTask({
  action: a,
  value,
  choose,
}: {
  action: NonNullable<Interview['action']>
  value: string
  choose: (s: string) => void
}) {
  return (
    <div className="dsa-task">
      <BoardView board={a.board} />
      <div className="dsa-dial">
        <output>{value || 0}</output>
        <input
          aria-label="Adjust value"
          type="range"
          min={0}
          max={a.max}
          value={value || '0'}
          onChange={(e) => choose(e.target.value)}
        />
        <b>{a.preview(+value)}</b>
      </div>
    </div>
  )
}

export function Explore({ lesson }: { lesson: Interview }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <section className="dsa-explore">
      <button aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <CodeXml />
        Explore Python
        <ChevronDown />
      </button>
      <div id={id} hidden={!open}>
        {open && (
          <Suspense fallback={<p>Preparing Python…</p>}>
            <Python lesson={lesson} />
          </Suspense>
        )}
      </div>
    </section>
  )
}
