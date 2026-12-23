import { useRef, useState, type DragEvent, type PointerEvent } from 'react'
import { ArrowDown, ArrowUp, Check, GripVertical, RotateCcw } from 'lucide-react'
import {
  digits,
  shuffled,
  slots,
  solution,
  startRank,
  total,
  type Build,
  type Fill,
  type Match,
  type Place,
  type Play,
  type Rank,
  type Sketch,
  type Sort,
  type Spot,
} from './model'
import { Runner } from '../run/Runner'
import './play.css'

const colors = ['#ffcf4a', '#9fc3ff', '#7fe5b4', '#ffa593', '#cbb5ff', '#8fe3ee']
type Props<T> = { d: T; draft: string; set: (s: string) => void; locked: boolean }
const put = (s: string, i: number, c: string) => s.slice(0, i) + c + s.slice(i + 1)
// Native dragging is a shortcut. Every format can also be completed with clicks or the keyboard.
const drag = (i: number, locked: boolean) => ({
  draggable: !locked,
  onDragStart: (e: DragEvent) => e.dataTransfer.setData('text/plain', String(i)),
})
const drop = (act: (i: number) => void, locked: boolean) => ({
  onDragOver: (e: DragEvent) => {
    if (!locked) e.preventDefault()
  },
  onDrop: (e: DragEvent) => {
    e.preventDefault()
    const text = e.dataTransfer.getData('text/plain')
    if (!locked && /^\d$/.test(text)) act(+text)
  },
})

function SortBoard({ d, draft, set, locked }: Props<Sort>) {
  const [held, hold] = useState<number>()
  const order = shuffled(d.cards.length, d.cards.join())
  const waiting = order.filter((i) => draft[i] === '_')
  // With nothing picked up, a group takes the next waiting card.
  const send = (bin: number, card = held ?? waiting[0]) => {
    if (card === undefined || card >= d.cards.length) return
    set(put(draft, card, String(bin)))
    hold(undefined)
  }
  const card = (i: number) => (
    <button
      key={i}
      className="play-card"
      disabled={locked}
      aria-pressed={held === i}
      {...drag(i, locked)}
      onClick={() => hold(held === i ? undefined : i)}
    >
      {d.cards[i]}
    </button>
  )
  return (
    <>
      {!locked && (
        <div
          className="play-tray"
          {...drop((i) => i < d.cards.length && set(put(draft, i, '_')), locked)}
        >
          {waiting.length ? (
            waiting.map(card)
          ) : (
            <span className="play-note">Every card has a group.</span>
          )}
        </div>
      )}
      <div className="play-bins">
        {d.bins.map((b, i) => (
          <div key={b} className="play-bin" {...drop((n) => send(i, n), locked)}>
            <button
              className="play-label"
              style={{ background: colors[i] }}
              disabled={locked || (held === undefined && !waiting.length)}
              onClick={() => send(i)}
            >
              {b}
            </button>
            {order.filter((c) => draft[c] === String(i)).map(card)}
          </div>
        ))}
      </div>
      {!locked && <p className="play-note">Pick a card, then choose its group. You can also drag.</p>}
    </>
  )
}

// One token, two tokens.
const amount = (n: number, unit: string) => {
  const v = +n.toFixed(4)
  return (
    String(v).replace('-', '−') +
    (v === 1 && unit.startsWith(' ') ? unit.replace(/(\w{2,})s$/, '$1') : unit)
  )
}
function PlaceBoard({ d, draft, set, locked }: Props<Place>) {
  const middle = d.min + Math.round((d.max - d.min) / 2 / d.step) * d.step
  const value = draft ? +draft : middle
  const at = ((value - d.min) / (d.max - d.min)) * 100
  const show = (n: number) => amount(n, d.unit)
  return (
    <div className="play-line">
      <output style={{ left: at + '%', translate: -at + '%' }} className={draft ? '' : 'unset'}>
        {draft ? show(value) : '?'}
      </output>
      <input
        type="range"
        aria-label="Your answer"
        aria-valuetext={draft ? show(value) : 'Not placed yet'}
        min={d.min}
        max={d.max}
        step={d.step}
        value={value}
        disabled={locked}
        onChange={(e) => set(e.target.value)}
        onClick={(e) => set(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') set(e.currentTarget.value)
        }}
      />
      <div className="play-ends">
        <span>{show(d.min)}</span>
        <span>{show(d.max)}</span>
      </div>
    </div>
  )
}

function MatchBoard({ d, draft, set, locked }: Props<Match>) {
  const [held, hold] = useState<number>()
  const order = shuffled(d.right.length, d.right.join())
  const next = draft.indexOf('_')
  const active = held ?? (next < 0 ? undefined : next)
  function link(l: number, r: number) {
    set(put(draft.replace(String(r), '_'), l, String(r)))
    hold(undefined)
  }
  return (
    <>
      <div className="play-match">
        <div>
          {d.left.map((t, i) => (
            <button
              key={i}
              className={'play-card' + (active === i && !locked ? ' active' : '')}
              style={draft[i] === '_' ? undefined : { background: colors[i], color: '#111' }}
              disabled={locked}
              aria-pressed={active === i}
              {...drop((r) => r < d.right.length && link(i, r), locked)}
              onClick={() => {
                set(put(draft, i, '_'))
                hold(i)
              }}
            >
              <b className="play-tag">{i + 1}</b>
              {t}
            </button>
          ))}
        </div>
        <div>
          {order.map((r) => {
            const owner = draft.indexOf(String(r))
            return (
              <button
                key={r}
                className="play-card"
                style={owner < 0 ? undefined : { background: colors[owner], color: '#111' }}
                disabled={locked || active === undefined}
                {...drag(r, locked)}
                onClick={() => active !== undefined && link(active, r)}
              >
                {owner >= 0 && <b className="play-tag">{owner + 1}</b>}
                {d.right[r]}
              </button>
            )
          })}
        </div>
      </div>
      {!locked && (
        <p className="play-note">The outlined item is waiting for a partner on the other side.</p>
      )}
    </>
  )
}

function SpotBoard({ d, draft, set, locked }: Props<Spot>) {
  const single = d.key.length === 1
  const toggle = (c: string) =>
    set(single ? c : draft.includes(c) ? draft.replace(c, '') : [...draft, c].sort().join(''))
  return (
    <>
      <div
        className={'play-spot' + (d.cols === 1 ? ' lines' : '')}
        style={{ gridTemplateColumns: 'repeat(' + d.cols + ', minmax(0, 1fr))' }}
      >
        {d.top?.map((t, i) => (
          <small key={'t' + i}>{t}</small>
        ))}
        {d.cells.map((c, i) => (
          <button
            key={i}
            disabled={locked}
            aria-pressed={draft.includes(String(i))}
            onClick={() => toggle(String(i))}
          >
            {d.cols === 1 && <i>{i + 1}</i>}
            {c}
          </button>
        ))}
      </div>
      {!locked && <p className="play-note">{single ? 'Tap one.' : 'Tap ' + d.key.length + '.'}</p>}
    </>
  )
}

function FillBoard({ d, draft, set, locked }: Props<Fill>) {
  const [held, hold] = useState<number>()
  const order = shuffled(d.tiles.length, d.tiles.join())
  const next = draft.indexOf('_')
  const target = held ?? next
  const drops = (slot: number, tile: number) => {
    if (slot < 0 || tile >= d.tiles.length) return
    set(put(draft.replace(String(tile), '_'), slot, String(tile)))
    hold(undefined)
  }
  return (
    <>
      <p className="play-sentence">
        {d.parts.map((p, i) => (
          <span key={i}>
            {p}
            {i < d.parts.length - 1 && (
              <button
                className={
                  (draft[i] === '_' ? 'empty' : '') + (target === i && !locked ? ' active' : '')
                }
                disabled={locked}
                aria-label={'Blank ' + (i + 1) + (draft[i] === '_' ? '' : ', ' + d.tiles[+draft[i]])}
                {...drop((t) => drops(i, t), locked)}
                onClick={() => {
                  set(put(draft, i, '_'))
                  hold(i)
                }}
              >
                {draft[i] === '_' ? i + 1 : d.tiles[+draft[i]]}
              </button>
            )}
          </span>
        ))}
      </p>
      <div className="play-tray">
        {order.map((t) => (
          <button
            key={t}
            className="play-card"
            disabled={locked || draft.includes(String(t)) || target < 0}
            {...drag(t, locked)}
            onClick={() => drops(target, t)}
          >
            {d.tiles[t]}
          </button>
        ))}
      </div>
    </>
  )
}

const X = (i: number, n: number) => 70 + (i * 480) / (n - 1)
const Y = (v: number) => 232 - v * 22
function SketchBoard({ d, draft, set, locked }: Props<Sketch>) {
  const n = d.marks.length
  const area = useRef<SVGSVGElement>(null)
  const last = useRef(draft)
  last.current = draft
  function draw(e: PointerEvent) {
    const m = area.current?.getScreenCTM()
    if (!m) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    const i = Math.round(((p.x - 70) / 480) * (n - 1))
    if (i < 1 || i >= n) return
    const v = Math.max(0, Math.min(9, Math.round((232 - p.y) / 22)))
    if (last.current[i] !== String(v)) {
      last.current = put(last.current, i, String(v))
      set(last.current)
    }
  }
  const points = digits(n).filter((i) => draft[i] !== '_')
  const line = (v: (i: number) => number, ids: number[]) =>
    ids.map((i) => X(i, n) + ',' + Y(v(i))).join(' ')
  return (
    <div className="play-sketch">
      <svg
        ref={area}
        viewBox="0 0 600 290"
        role="img"
        aria-label={'Drawing area. ' + d.y + ' against ' + d.x}
        onPointerDown={(e) => {
          if (locked) return
          e.currentTarget.setPointerCapture(e.pointerId)
          draw(e)
        }}
        onPointerMove={(e) => {
          if (!locked && e.currentTarget.hasPointerCapture(e.pointerId)) draw(e)
        }}
      >
        {digits(4).map((i) => (
          <path key={i} d={'M70 ' + Y(i * 3) + 'H550'} stroke="var(--grid)" strokeWidth="1.5" />
        ))}
        <path d="M70 20V232H556" fill="none" stroke="currentColor" strokeWidth="2.6" />
        {d.marks.map((m, i) => (
          <g key={i}>
            <path d={'M' + X(i, n) + ' 28V232'} stroke="var(--grid)" strokeDasharray="4 6" />
            <text x={X(i, n)} y="254">
              {m}
            </text>
          </g>
        ))}
        <text x="310" y="282" className="axis">
          {d.x}
        </text>
        <text transform="translate(36 130) rotate(-90)" className="axis">
          {d.y}
        </text>
        {locked && <polyline points={line((i) => d.target[i], digits(n))} className="actual" />}
        <polyline points={line((i) => +draft[i], points)} className="mine" />
        {points.map((i) => (
          <circle key={i} cx={X(i, n)} cy={Y(+draft[i])} r={i ? 9 : 11} className={i ? '' : 'given'} />
        ))}
      </svg>
      <div className="play-levels">
        {d.marks.slice(1).map((m, k) => (
          <label key={m}>
            <span>{m}</span>
            <input
              type="range"
              min="0"
              max="9"
              disabled={locked}
              value={draft[k + 1] === '_' ? '0' : draft[k + 1]}
              aria-label={d.y + ' at ' + m}
              onChange={(e) => set(put(draft, k + 1, e.target.value))}
              onClick={(e) => set(put(draft, k + 1, e.currentTarget.value))}
            />
          </label>
        ))}
      </div>
      <p className="play-note">
        {locked
          ? 'Yellow is your line. Green is the actual shape.'
          : 'Drag across the chart, or use the sliders.'}
      </p>
    </div>
  )
}

function BuildBoard({ d, draft, set, locked }: Props<Build>) {
  const now = total(d, draft)
  const show = (n: number) => amount(n, d.unit)
  const peak = Math.max(
    d.goal,
    d.values.reduce((s, v) => s + Math.max(0, v), 0),
  )
  return (
    <>
      <div className="play-pieces">
        {d.names.map((name, i) => {
          const on = draft[i] === '1'
          return (
            <button
              key={i}
              disabled={locked}
              aria-pressed={on}
              style={on ? { background: colors[i % 6], color: '#111' } : undefined}
              onClick={() => set(put(draft, i, on ? '0' : '1'))}
            >
              <b>{name}</b>
              {name !== String(d.values[i]) && <small>{show(d.values[i])}</small>}
            </button>
          )
        })}
      </div>
      <div className="play-total">
        <div>
          <i
            style={{ width: (Math.max(0, now) / peak) * 100 + '%' }}
            className={Math.abs(now - d.goal) < 1e-9 ? 'hit' : ''}
          />
          <span style={{ left: (d.goal / peak) * 100 + '%' }} />
        </div>
        <output aria-live="polite">
          {show(now)} of {show(d.goal)}
        </output>
      </div>
    </>
  )
}

function RankBoard({ d, draft, set, locked }: Props<Rank>) {
  const order = Array.from(draft, Number)
  function move(from: number, to: number) {
    if (to < 0 || to >= order.length || from < 0) return
    const next = order.slice()
    next.splice(to, 0, ...next.splice(from, 1))
    set(next.join(''))
  }
  return (
    <div className="play-rank">
      <small>{d.low}</small>
      <ol>
        {order.map((item, i) => (
          <li key={item} {...drag(item, locked)} {...drop((n) => move(order.indexOf(n), i), locked)}>
            <GripVertical aria-hidden />
            <span>{d.items[item]}</span>
            <button
              disabled={locked || i === 0}
              aria-label={'Move ' + d.items[item] + ' up'}
              onClick={() => move(i, i - 1)}
            >
              <ArrowUp />
            </button>
            <button
              disabled={locked || i === order.length - 1}
              aria-label={'Move ' + d.items[item] + ' down'}
              onClick={() => move(i, i + 1)}
            >
              <ArrowDown />
            </button>
          </li>
        ))}
      </ol>
      <small>{d.high}</small>
    </div>
  )
}

const blank = (d: Play) =>
  d.kind === 'build'
    ? '0'.repeat(d.names.length)
    : d.kind === 'sketch'
      ? d.target[0] + '_'.repeat(d.marks.length - 1)
      : d.kind === 'rank'
        ? startRank(d).join('')
        : '_'.repeat(slots(d))

export function PlayBoard({
  d,
  draft,
  locked,
  change,
}: {
  d: Play
  draft?: string
  locked: boolean
  change: (s?: string) => void
}) {
  // A solved question from an earlier version has no draft, so show the solution.
  const value = draft || (locked ? solution(d) : blank(d))
  const shared = { draft: value, set: (s: string) => change(s), locked }
  return (
    <section className={locked ? 'play done' : 'play'} data-kind={d.kind}>
      {d.kind === 'sort' && <SortBoard d={d} {...shared} />}
      {d.kind === 'place' && <PlaceBoard d={d} {...shared} />}
      {d.kind === 'match' && <MatchBoard d={d} {...shared} />}
      {d.kind === 'spot' && <SpotBoard d={d} {...shared} />}
      {d.kind === 'fill' && <FillBoard d={d} {...shared} />}
      {d.kind === 'sketch' && <SketchBoard d={d} {...shared} />}
      {d.kind === 'build' && <BuildBoard d={d} {...shared} />}
      {d.kind === 'rank' && <RankBoard d={d} {...shared} />}
      {d.kind === 'run' && <Runner r={d.run} solved={() => !locked && shared.set('1')} />}
      {locked ? (
        <span className="play-done">
          <Check /> Solved
        </span>
      ) : (
        draft &&
        d.kind !== 'place' && (
          <button className="play-reset" onClick={() => change(undefined)}>
            <RotateCcw />
            Start over
          </button>
        )
      )}
    </section>
  )
}
