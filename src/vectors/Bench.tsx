import { useState, type ReactNode, type PointerEvent } from 'react'
import { Surface } from '../sims/Surface'
import { Slide } from '../sims/kit'
import { examples, frame } from './experiments'
import { VectorFrame } from './Frame'
import {
  search,
  rounding,
  graph,
  hybrid,
  update,
  latest,
  initial,
  actions,
  passages,
  catalog,
  metrics,
  centers,
  nodes,
  edges,
  upperEdges,
  letter,
  type Hit,
  type Point,
  type Metric,
  type Revision,
} from './models'
import './studio.css'

const ink = '#18223a',
  mint = '#63dfb9',
  lilac = '#ac99ff',
  coral = '#ff917c',
  sun = '#ffce56'
const x = (p: Point) => 20 + p[0] * 4
const y = (p: Point) => 260 - p[1] * 4
const pct = (v: number) => Math.round(v * 100) + '%'
const ids = (hits: Hit[]) => hits.map((h) => letter(h.id)).join(' ')
function Stats({ items }: { items: [string, number | string][] }) {
  return (
    <div className="nn-measures" aria-live="polite">
      {items.map(([label, value]) => (
        <span key={label}>
          {label}
          <b>{value}</b>
        </span>
      ))}
    </div>
  )
}
function Options<T extends string>({
  names,
  value,
  set,
}: {
  names: readonly T[]
  value: T
  set: (v: T) => void
}) {
  return (
    <div className="nn-bar">
      {names.map((n) => (
        <button className="sim-do" key={n} aria-pressed={value === n} onClick={() => set(n)}>
          {n}
        </button>
      ))}
    </div>
  )
}
function Row({ label, hits }: { label: string; hits: Hit[] }) {
  return (
    <div className="vec-order" data-ranking={ids(hits)}>
      <strong>{label}</strong>
      {hits.map((h) => (
        <span key={h.id}>
          {letter(h.id)} <b>{+h.value.toFixed(3)}</b>
        </span>
      ))}
    </div>
  )
}
function Edge({
  a,
  b,
  color = ink,
  dash = false,
}: {
  a: Point
  b: Point
  color?: string
  dash?: boolean
}) {
  return (
    <line
      x1={x(a)}
      x2={x(b)}
      y1={y(a)}
      y2={y(b)}
      stroke={color}
      strokeWidth={2.4}
      strokeDasharray={dash ? '6 4' : undefined}
    />
  )
}
function Node({ p, id, fill, ring }: { p: Point; id: number; fill: string; ring?: boolean }) {
  return (
    <g transform={`translate(${x(p)} ${y(p)})`}>
      {ring && <circle r="16" stroke="#7852e6" strokeWidth="3" fill="none" />}
      <circle r="11.8" fill={fill} stroke={ink} strokeWidth={1.75} />
      <text y="5" fontWeight="800" fill={ink} fontSize="14" textAnchor="middle">
        {letter(id)}
      </text>
    </g>
  )
}
function Map({
  q,
  set,
  children,
  summary,
}: {
  q: Point
  set: (p: Point) => void
  children: ReactNode
  summary: string
}) {
  function move(e: PointerEvent<SVGSVGElement>) {
    const svg = e.currentTarget
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
    set([
      Math.min(100, Math.max(1, Math.round((p.x - 20) / 4))),
      Math.min(60, Math.max(1, Math.round((260 - p.y) / 4))),
    ])
  }
  return (
    <>
      <svg
        className="vec-map"
        role="img"
        aria-label={summary + ' Query ' + q.join(', ')}
        viewBox="0 0 440 280"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          move(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e)
        }}
      >
        <rect width={440} height={280} rx={18} fill="#f2f6ff" />
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i} stroke="#d9e1f4" strokeWidth="1.2">
            <path d={`M${20 + i * 40} 20v240`} />
            {i <= 6 && <path d={`M20 ${20 + i * 40}h400`} />}
          </g>
        ))}
        {children}
        <g transform={`translate(${x(q)} ${y(q)})`}>
          <path d="M0 -11L10 0 0 11 -10 0Z" fill={sun} stroke={ink} strokeWidth="2" />
          <circle r="2.8" fill={ink} />
        </g>
      </svg>
      <div className="nn-two">
        <Slide label="Query x" min={1} max={100} value={q[0]} set={(a) => set([a, q[1]])} />
        <Slide label="Query y" min={1} max={60} value={q[1]} set={(b) => set([q[0], b])} />
      </div>
    </>
  )
}
function Search({ quant = false }: { quant?: boolean }) {
  const [q, move] = useState<Point>([49, 18]),
    [mode, metric] = useState<Metric>('L2'),
    [k, top] = useState(3),
    [count, probe] = useState(1)
  const [bits, encode] = useState(1),
    [pool, fetchCount] = useState(3)
  const s = search(q, mode, k, count),
    r = rounding(q, bits, pool)
  const exact = quant ? r.exact.slice(0, 3) : s.exact,
    result = quant ? r.reranked.slice(0, 3) : s.found
  const answers = exact.map((h) => h.id),
    seen = result.map((h) => h.id),
    miss = answers.filter((i) => !seen.includes(i))
  const reset = () => {
    move([49, 18])
    metric('L2')
    top(3)
    probe(1)
    encode(1)
    fetchCount(3)
  }
  return (
    <div className="nn-lab">
      <small>
        {quant
          ? 'Drag the gold query. Lines connect original vectors to their rounded positions. Several records can share one code.'
          : 'Drag the gold query. Tinted green cells are searched. Each cross is a center. Purple rings mark exact winners and mint dots are returned hits.'}
      </small>
      <div className="nn-bar">
        {!quant && <Options names={metrics} value={mode} set={metric} />}
        <button className="sim-do" onClick={reset}>
          Border preset
        </button>
      </div>
      <Map q={q} set={move} summary={'Exact ' + ids(exact) + '. Returned ' + ids(result) + '.'}>
        {!quant &&
          centers.map((p, i) => (
            <g key={i}>
              <rect
                x={x(p) - 100}
                y={y(p) - 60}
                width={200}
                height={120}
                fill={s.open.includes(i) ? '#66dbb848' : '#9badd11f'}
                stroke="#98a6c8"
                strokeDasharray="5 4"
              />
              <path
                d={`M${x(p) - 5} ${y(p)}h10 M${x(p)} ${y(p) - 5}v10`}
                stroke={ink}
                strokeWidth="2.5"
              />
            </g>
          ))}
        {quant
          ? r.decoded.map((p, i) => (
              <g key={i}>
                <Edge a={catalog[i]} b={p} color="#876ae3" dash />
                <rect x={x(p) - 5} y={y(p) - 5} width={10} height={10} fill={lilac} stroke={ink} />
              </g>
            ))
          : result.map((h) => (
              <Edge key={h.id} a={mode === 'L2' ? q : [0, 0]} b={catalog[h.id]} color="#278c77" />
            ))}
        {!quant && mode !== 'L2' && <Edge a={[0, 0]} b={q} color="#ce721d" />}
        {catalog.map((p, i) => (
          <Node
            key={i}
            p={p}
            id={i}
            fill={seen.includes(i) ? mint : miss.includes(i) ? coral : 'white'}
            ring={answers.includes(i)}
          />
        ))}
      </Map>
      <div className="nn-two">
        {quant ? (
          <>
            <Slide label="Bits per axis" min={1} max={8} value={bits} set={encode} />
            <Slide label="Rescore pool" min={3} max={12} value={pool} set={fetchCount} />
          </>
        ) : (
          <>
            <Slide label="Lists probed" min={1} max={4} value={count} set={probe} />
            <Slide label="Top count" min={1} max={5} value={k} set={top} />
          </>
        )}
      </div>
      <Stats
        items={[
          [quant ? 'Exact fetches' : 'Rows scored', quant ? pool : s.ids.length],
          ['Recall @ ' + exact.length, pct(quant ? r.recall : s.recall)],
          ['Missing', miss.map(letter).join(' ') || 'None'],
        ]}
      />
      <Row label="Exact" hits={exact} />
      {quant && <Row label="Rounded" hits={r.approx.slice(0, 3)} />}
      <Row label={quant ? 'Rescored' : 'Probed'} hits={result} />
      <small>
        {quant
          ? 'The query stays precise. Rank all decoded rows by L2, fetch the originals for the prefix and rerank. A purple ring marks each true top-three record. Ties use ID order.'
          : (mode === 'L2'
              ? 'Shorter distances win.'
              : 'Larger scores win. Rays start at the origin.') +
            ' Routing always uses the closest L2 centers. Record scores use ' +
            mode +
            '. Try all four lists to remove the routing error.'}
      </small>
    </div>
  )
}
function Graph() {
  const [q, change] = useState<Point>([95, 9]),
    [ef, widen] = useState(1),
    [upper, toggle] = useState(false),
    [entry, enter] = useState(0),
    [step, seek] = useState(0)
  const { frames, winner, exact } = graph(q, ef, upper, entry)
  const n = Math.min(frames.length - 1, step),
    f = frames[n],
    path = frames.slice(0, n + 1).map((t) => t.expanded)
  const list = (a: number[]) => a.map(letter).join(' → ') || 'Empty'
  return (
    <div className="nn-lab">
      <small>
        Search a two-layer graph inspired by HNSW. Start with breadth one. Step through the dead end at
        C, then widen the retained set or try upper links.
      </small>
      <div className="nn-bar">
        <button
          className="sim-do"
          aria-pressed={upper}
          onClick={() => {
            toggle(!upper)
            seek(0)
          }}
        >
          Upper links
        </button>
        <button
          className="sim-do"
          onClick={() => {
            enter(entry === 0 ? 6 : 0)
            seek(0)
          }}
        >
          Enter at {entry === 0 ? 'G' : 'A'}
        </button>
        <button
          className="sim-do"
          onClick={() => {
            change([95, 9])
            enter(0)
            toggle(false)
            widen(1)
            seek(0)
          }}
        >
          Reset graph
        </button>
      </div>
      <Map
        q={q}
        set={(p) => {
          change(p)
          seek(0)
        }}
        summary={'Expanding ' + letter(f.expanded) + ' with retained candidates ' + list(f.kept)}
      >
        {edges.map(([a, b]) => (
          <Edge
            key={a + '-' + b}
            a={nodes[a]}
            b={nodes[b]}
            color={path.includes(a) || path.includes(b) ? '#3977a7' : '#bdcce1'}
          />
        ))}
        {upper &&
          upperEdges.map(([a, b]) => <Edge key={a} a={nodes[a]} b={nodes[b]} color="#7651cf" dash />)}
        {nodes.map((p, i) => (
          <Node
            key={i}
            p={p}
            id={i}
            fill={
              f.expanded === i
                ? sun
                : f.kept.includes(i)
                  ? mint
                  : f.seen.includes(i)
                    ? '#b7dafa'
                    : 'white'
            }
            ring={exact === i}
          />
        ))}
      </Map>
      <Slide
        label="Search breadth"
        value={ef}
        min={1}
        max={9}
        set={(v) => {
          widen(v)
          seek(0)
        }}
      />
      <div className="nn-bar">
        <button className="sim-do" disabled={!n} onClick={() => seek(n - 1)}>
          Back one
        </button>
        <b>
          {n + 1} / {frames.length}
        </b>
        <button className="sim-do" disabled={n === frames.length - 1} onClick={() => seek(n + 1)}>
          Next expansion
        </button>
        <button className="sim-do" onClick={() => seek(frames.length - 1)}>
          Finish search
        </button>
      </div>
      <Stats
        items={[
          [f.layer + ' layer', letter(f.expanded)],
          ['Points scored', f.seen.length],
          ['Exact winner', letter(exact)],
        ]}
      />
      <div className="vec-read" aria-live="polite">
        <div>Expanded · {list(path)}</div>
        <div>
          {f.layer === 'Upper' ? 'Upper links' : 'Queue'} · {list(f.frontier)}
        </div>
        <div>Retained by distance · {list(f.kept)}</div>
        {n === frames.length - 1 && (
          <b>
            Returned {letter(winner)} · {winner === exact ? 'exact match' : 'missed ' + letter(exact)}
          </b>
        )}
      </div>
      <small>
        The gold circle marks the expansion. Green marks other retained nodes. The ring shows the exact
        winner. Dashed edges route greedily above the base. Below, stop when the next queued node is
        worse than the full retained set or the queue empties.
      </small>
    </div>
  )
}
function Hybrid() {
  const [french, filter] = useState(true),
    [pre, first] = useState(false),
    [depth, take] = useState(3),
    [offset, adjust] = useState(10),
    [unique, collapse] = useState(false)
  const { vector, lexical, found, eligible } = hybrid(french, pre, depth, offset, unique)
  return (
    <div className="nn-lab">
      <small>
        Search for “battery E42” across eight passages. Start with two fixed rankings. A language filter
        removes crossed-out passages. Compare applying it before or after the candidate limit.
      </small>
      <div className="nn-bar">
        <button className="sim-do" aria-pressed={french} onClick={() => filter(!french)}>
          French only
        </button>
        <button className="sim-do" aria-pressed={pre} onClick={() => first(!pre)}>
          Filter first
        </button>
        <button className="sim-do" aria-pressed={unique} onClick={() => collapse(!unique)}>
          One per guide
        </button>
      </div>
      <div className="nn-two">
        <Slide label="Depth per list" min={1} max={8} value={depth} set={take} />
        <Slide label="Rank offset" min={1} max={60} value={offset} set={adjust} />
      </div>
      {[vector, lexical].map((row, i) => (
        <div className="vec-strip" key={i}>
          <b>{i ? 'Keyword' : 'Dense'}</b>
          {row.map((id) => (
            <span
              className={!eligible(id) ? 'skip' : ''}
              key={id}
              title={passages[id][2]}
              style={{ background: i ? sun : '#9dcaff' }}
            >
              {letter(id)}
            </span>
          ))}
        </div>
      ))}
      <div className="vec-read" aria-live="polite">
        {found.map((h) => (
          <div key={h.id} className="vec-hit">
            <b>
              {letter(h.id)} · {passages[h.id][2]}
            </b>
            <span>
              {passages[h.id][0]} · {passages[h.id][1]}
            </span>
            <div className="vec-track">
              <span style={{ background: '#87beff', width: pct((h.v * (offset + 1)) / 2) }} />
              <span style={{ background: sun, width: pct((h.w * (offset + 1)) / 2) }} />
            </div>
            <span>
              {h.v.toFixed(4)} + {h.w.toFixed(4)} ≈ {h.total.toFixed(4)}
            </span>
          </div>
        ))}
        {!found.length && (
          <strong>No French passages survived. Try a deeper list or filter first.</strong>
        )}
      </div>
      <small>
        Blue and gold each contribute 1 ÷ (offset + rank) for a hit. Missing entries add zero. Bars are
        relative to two first-place hits. Grouping keeps the best passage from each guide.
      </small>
    </div>
  )
}
const version = (e: Revision) => 'v' + e.version + (e.deleted ? ' deleted' : '')
function Updates() {
  const [s, save] = useState(initial),
    head = latest(s),
    waiting = s.events.length - s.offset
  const serve = head.deleted
    ? 'Hidden'
    : s.visible.version !== head.version
      ? 'Waiting'
      : version(s.visible)
  return (
    <div className="nn-lab">
      <small>
        One guide starts at v1. Publish an edit and take a snapshot before applying it. Delete the
        guide, replay the log, then deliver an old copy. Can it come back?
      </small>
      <Stats
        items={[
          ['Accepted', version(head)],
          ['Indexed', version(s.visible)],
          ['Reader sees', serve],
        ]}
      />
      <div className="vec-read">
        <b>Update log · {waiting} waiting</b>
        <div className="vec-strip">
          {!s.events.length
            ? 'No changes yet'
            : s.events.map((e, i) => (
                <span
                  key={i}
                  title={'Offset ' + (i + 1)}
                  style={{ background: i < s.offset ? mint : sun }}
                >
                  {i + 1} · {version(e)}
                </span>
              ))}
        </div>
        <small>
          Green has been processed. Gold is pending. Older revisions never replace newer ones.
        </small>
      </div>
      <div className="nn-bar">
        {actions.map((a, i) => (
          <button
            key={a}
            className="sim-do"
            disabled={
              i < 3
                ? s.events.length >= 24
                : i === 3 || i === 7
                  ? !waiting
                  : i === 6
                    ? !s.snapshot
                    : false
            }
            onClick={() => save(update(s, a))}
          >
            {a}
          </button>
        ))}
        <button className="sim-do" onClick={() => save(initial)}>
          Reset log
        </button>
      </div>
      <Stats
        items={[
          ['Stored vectors', s.rows],
          ['Log position', s.offset],
          ['Snapshot', s.snapshot ? '#' + s.snapshot.offset : 'None'],
        ]}
      />
      <small>
        Only the latest accepted version can be served. Compact removes obsolete vector payloads while
        retaining the version watermark. Restore rewinds the index but keeps the log. This exercise
        holds up to 24 events.
      </small>
    </div>
  )
}
const tabs = ['Response map', 'Search', 'Graph', 'Rounding', 'Hybrid', 'Updates'] as const
export default function Bench({ set }: { set: { index?: number } }) {
  const [tab, select] = useState<(typeof tabs)[number]>(set.index == null ? 'Search' : 'Response map')
  const [index, pick] = useState(set.index ?? 0)
  return (
    <div className="nn-bench vec-lab">
      <Options names={tabs} value={tab} set={select} />
      <div hidden={tab !== 'Response map'}>
        {set.index == null && (
          <div className="nn-bar">
            <select aria-label="Experiment" value={index} onChange={(e) => pick(+e.target.value)}>
              {examples.map((v, i) => (
                <option key={i} value={i}>
                  {i + 1}. {v.metric}
                </option>
              ))}
            </select>
          </div>
        )}
        <Surface
          key={index}
          sample={examples[index]}
          render={(r, c) => <VectorFrame {...frame(index, r, c)} />}
        />
      </div>
      <div hidden={tab !== 'Search'}>
        <Search />
      </div>
      <div hidden={tab !== 'Graph'}>
        <Graph />
      </div>
      <div hidden={tab !== 'Rounding'}>
        <Search quant />
      </div>
      <div hidden={tab !== 'Hybrid'}>
        <Hybrid />
      </div>
      <div hidden={tab !== 'Updates'}>
        <Updates />
      </div>
    </div>
  )
}
