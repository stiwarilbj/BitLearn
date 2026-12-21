import { lazy, Suspense, useId, useState } from 'react'
import { ArrowRight, ChevronDown, CodeXml, RotateCcw, Undo2 } from 'lucide-react'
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
  pick?: (i: number) => void
  locked?: boolean
}
export function BoardView({ board, marked = [], order, pick, locked }: Props) {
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
        style={kind === 'grid' ? { gridTemplateColumns: 'repeat(' + board.columns + ',1fr)' } : undefined}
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
          const content = (
            <>
              {kind === 'bars' && <i style={{ height: Math.max(5, (+v / top) * 100) + '%' }} />}
              {kind === 'intervals' && (
                <i style={{ left: (lo / end) * 100 + '%', width: ((hi - lo) / end) * 100 + '%' }} />
              )}
              <b>{v}</b>
              {(kind === 'row' || kind === 'bars') && <small>{i}</small>}
              {kind === 'links' && i < cells.length - 1 && <ArrowRight aria-hidden />}
              {on && order && <em>{index + 1}</em>}
            </>
          )
          const classes = 'dsa-cell ' + (on ? 'lit' : '')
          return pick ? (
            <button
              key={i}
              type="button"
              className={classes}
              style={pos}
              disabled={locked}
              aria-label={v + ', index ' + i}
              aria-pressed={on}
              onClick={() => pick(i)}
            >
              {content}
            </button>
          ) : (
            <div key={i} className={classes} style={pos}>
              {content}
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
  locked,
}: {
  action: Interview['action']
  value: string
  choose: (s: string) => void
  locked: boolean
}) {
  const { mode, board } = a
  if (mode === 'dial')
    return (
      <div className="dsa-task">
        <BoardView board={board} />
        <div className="dsa-dial">
          <output>{value || 0}</output>
          <input
            aria-label="Adjust value"
            type="range"
            min={0}
            max={a.max}
            value={value || '0'}
            disabled={locked}
            onChange={(e) => choose(e.target.value)}
          />
          <b>{a.preview?.(+value)}</b>
        </div>
      </div>
    )
  const ordered = mode === 'path',
    windowed = mode === 'span'
  const selected = Array.from(value, Number)
  const marked =
    windowed && value.length === 2
      ? board.cells.map((_, i) => i).filter((i) => i >= selected[0] && i <= selected[1])
      : selected
  function toggle(i: number) {
    const c = String(i)
    if (windowed) choose(value.length === 1 && i >= selected[0] ? value + c : c)
    else if (ordered) choose(value.includes(c) ? value.slice(0, value.indexOf(c)) : value + c)
    else choose(value.includes(c) ? value.replace(c, '') : [...value, c].sort().join(''))
  }
  const labels = marked.map((i) => board.cells[i])
  const metric = labels.length > 0 && a.observe?.(marked, labels.map(Number))
  const prompt = ordered
    ? 'Pick in order'
    : windowed
      ? 'Pick the first and last cells'
      : 'Select on the diagram'
  return (
    <div className="dsa-task">
      <BoardView board={board} marked={marked} order={ordered} pick={toggle} locked={locked} />
      <div className="dsa-selection">
        <output aria-live="polite">
          {!value
            ? prompt
            : windowed && value.length === 1
              ? 'Start at ' + selected[0] + ' · pick the last cell'
              : (ordered ? labels.join(' → ') : marked.length + ' selected') +
                (metric ? ' · ' + metric : '')}
        </output>
        {(ordered || windowed) && (
          <button disabled={locked || !value} onClick={() => choose(value.slice(0, -1))}>
            <Undo2 />
            Undo
          </button>
        )}
        <button disabled={locked || !value} onClick={() => choose('')}>
          <RotateCcw />
          Clear
        </button>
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
