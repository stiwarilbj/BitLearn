import {
  createContext,
  Fragment,
  use,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Check, Minus, Pause, Play, Plus, RotateCcw, StepForward, Target } from 'lucide-react'
import { meets } from './goal'

// Shared controls. Every simulator is built from these, so they all look and behave alike.
export const paints = [
  '#ffcf4a',
  '#9fc3ff',
  '#7fe5b4',
  '#ffa593',
  '#cbb5ff',
  '#8fe3ee',
  '#f7b6dc',
  '#d3dc6b',
]
export const paint = (i: number) => paints[((i % paints.length) + paints.length) % paints.length]
export const plural = (n: number, one: string, many = one + 's') =>
  n.toLocaleString('en-US') + ' ' + (n === 1 ? one : many)
// a, b, and c
export const listed = (all: string[], word = 'and') =>
  all.length < 3 ? all.join(` ${word} `) : `${all.slice(0, -1).join(', ')}, ${word} ${all.at(-1)}`
export const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i)

export function Slide(p: {
  label: string
  value: number
  set: (n: number) => void
  min?: number
  max: number
  step?: number
  show?: string
  off?: boolean
}) {
  return (
    <label className="sim-slide">
      <span>{p.label}</span>
      <input
        type="range"
        min={p.min ?? 0}
        max={p.max}
        step={p.step ?? 1}
        value={p.value}
        disabled={p.off}
        aria-label={p.label}
        aria-valuetext={p.show ?? String(p.value)}
        onChange={(e) => p.set(+e.target.value)}
      />
      <b>{p.show ?? p.value}</b>
    </label>
  )
}
// One of several, as a row of buttons.
export function Pick<T extends string | number>(p: {
  label: string
  options: readonly (readonly [T, string])[]
  value: T
  set: (v: T) => void
}) {
  return (
    <div className="sim-pick" role="group" aria-label={p.label}>
      <span>{p.label}</span>
      <div>
        {p.options.map(([v, name]) => (
          <button key={v} aria-pressed={v === p.value} onClick={() => p.set(v)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}
export function Toggle(p: { on: boolean; set: (on: boolean) => void; children: ReactNode }) {
  return (
    <button className="sim-toggle" aria-pressed={p.on} onClick={() => p.set(!p.on)}>
      <i />
      {p.children}
    </button>
  )
}
export function Count(p: {
  label: string
  value: number
  set: (n: number) => void
  min?: number
  max: number
}) {
  const min = p.min ?? 1
  return (
    <div className="sim-count" role="group" aria-label={p.label}>
      <span>{p.label}</span>
      <button
        aria-label={'Fewer: ' + p.label}
        disabled={p.value <= min}
        onClick={() => p.set(p.value - 1)}
      >
        <Minus />
      </button>
      <b>{p.value}</b>
      <button
        aria-label={'More: ' + p.label}
        disabled={p.value >= p.max}
        onClick={() => p.set(p.value + 1)}
      >
        <Plus />
      </button>
    </div>
  )
}
export const Row = ({ children }: { children: ReactNode }) => <div className="sim-row">{children}</div>
export function Do(p: {
  children: ReactNode
  run: () => void
  off?: boolean
  main?: boolean
  label?: string
}) {
  return (
    <button
      className={p.main ? 'sim-do main' : 'sim-do'}
      data-main={p.main || undefined}
      disabled={p.off}
      aria-label={p.label}
      onClick={p.run}
    >
      {p.children}
    </button>
  )
}
export const Reset = ({
  run,
  off,
  name = 'Start over',
}: {
  run: () => void
  off?: boolean
  name?: string
}) => (
  <Do run={run} off={off}>
    <RotateCcw />
    {name}
  </Do>
)
// Calls `tick` at a steady pace while it is on. Returning false stops it.
export function useClock(tick: () => boolean | void, pace = 500) {
  const [on, turn] = useState(false)
  const latest = useRef(tick)
  useEffect(() => {
    latest.current = tick
  })
  useEffect(() => {
    if (!on) return
    const id = setInterval(() => {
      if (latest.current() === false) turn(false)
    }, pace)
    return () => clearInterval(id)
  }, [on, pace])
  return [on, turn] as const
}
export function Transport(p: {
  on: boolean
  turn: (on: boolean) => void
  step: () => void
  reset: () => void
  done?: boolean
  fresh?: boolean
  play?: string
}) {
  return (
    <Row>
      <Do main run={p.step} off={p.done || p.on}>
        <StepForward />
        Step
      </Do>
      <Do run={() => p.turn(!p.on)} off={p.done && !p.on}>
        {p.on ? <Pause /> : <Play />}
        {p.on ? 'Pause' : (p.play ?? 'Play')}
      </Do>
      <Reset run={p.reset} off={p.fresh} />
    </Row>
  )
}
export function Stats({ items }: { items: (readonly [string, ReactNode])[] }) {
  return (
    <dl className="sim-stats">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
export const Say = ({ children }: { children: ReactNode }) => (
  <p className="sim-say" aria-live="polite">
    {children}
  </p>
)
// A drawing that scales with the page. Its text stays readable at 390 pixels.
// A board of squares is one stop for the Tab key. Inside, the arrow keys move from square to square.
const Board = createContext<{ spot: number; go: (i: number) => void }>({ spot: 0, go: () => {} })
export function Stage(p: {
  w?: number
  columns?: number
  h: number
  label: string
  children: ReactNode
  live?: boolean
  small?: boolean
  tap?: (x: number, y: number) => void
}) {
  const w = p.w ?? 400
  const [spot, go] = useState(0)
  const steer = (e: KeyboardEvent<SVGSVGElement>) => {
    const wide = p.columns!,
      step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -wide, ArrowDown: wide }[e.key]
    if (!step) return
    e.preventDefault()
    const next = spot + step
    if (Math.abs(step) === 1 && Math.floor(next / wide) !== Math.floor(spot / wide)) return
    e.currentTarget.querySelector<SVGGElement>(`[data-cell="${next}"]`)?.focus()
  }
  return (
    <svg
      onKeyDown={p.columns ? steer : undefined}
      className={'sim-stage' + (p.tap ? ' tap' : '') + (p.small ? ' small' : '')}
      style={{
        maxWidth: `min(${p.small ? 230 : Math.round(Math.min(560, (440 * w) / p.h))}px, ${Math.round((64 * w) / p.h)}vh)`,
      }}
      viewBox={`0 0 ${w} ${p.h}`}
      role={p.live ? 'group' : 'img'}
      aria-label={
        p.columns ? p.label.replace(/\.$/, '') + '. The arrow keys move from square to square.' : p.label
      }
      onClick={
        p.tap &&
        ((e) => {
          const box = e.currentTarget.getBoundingClientRect()
          p.tap!(((e.clientX - box.left) / box.width) * w, ((e.clientY - box.top) / box.height) * p.h)
        })
      }
    >
      {p.columns ? <Board value={{ spot, go }}>{p.children}</Board> : p.children}
    </svg>
  )
}
// Something inside a drawing that acts like a button.
export function Hit(p: {
  label: string
  run: () => void
  on?: boolean
  off?: boolean
  children: ReactNode
  at?: string
  cell?: number
}) {
  const board = use(Board)
  if (p.off) return <g transform={p.at}>{p.children}</g>
  return (
    <g
      className="sim-hit"
      role="button"
      tabIndex={p.cell === undefined || p.cell === board.spot ? 0 : -1}
      data-cell={p.cell}
      onFocus={() => p.cell !== undefined && board.go(p.cell)}
      transform={p.at}
      aria-label={p.label}
      aria-pressed={p.on}
      onClick={(e) => {
        e.stopPropagation()
        p.run()
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        e.preventDefault()
        p.run()
      }}
    >
      {p.children}
    </g>
  )
}

export const Task = createContext<{ text?: string; reach?: string; open?: boolean }>({})
// Controls that a page asks for are in plain view. The rest waits behind a button, so that a lesson
// isn’t buried under switches. In the gallery, everything is open.
export function Options({ set, items }: { set: object; items: (readonly [string, ReactNode])[] }) {
  const { open } = use(Task)
  const [out, inside] = [true, false].map((want) => items.filter(([key]) => key in set === want))
  return (
    <>
      {out.map(([key, node]) => (
        <Fragment key={key}>{node}</Fragment>
      ))}
      {!!inside.length && (
        <details className="sim-more" open={open}>
          <summary>More to try</summary>
          <div>
            {inside.map(([key, node]) => (
              <Fragment key={key}>{node}</Fragment>
            ))}
          </div>
        </details>
      )}
    </>
  )
}
// The task of this page. It is ticked off once the numbers meet it, and stays that way.
export function Goal({ now }: { now: Record<string, number> }) {
  const { text, reach } = use(Task)
  const [won, win] = useState(false)
  const met = !!reach && meets(reach, now)
  if (met && !won) win(true)
  if (!text) return null
  return (
    <p className={won ? 'sim-goal done' : 'sim-goal'} role={won ? 'status' : undefined}>
      {won ? <Check /> : <Target />}
      <span>
        <b>{won ? 'You did it. ' : 'Try this: '}</b>
        {text
          .split(/(\*[^*]+\*|`[^`]+`)/)
          .map((s, i) =>
            s[0] === '*' ? (
              <em key={i}>{s.slice(1, -1)}</em>
            ) : s[0] === '`' ? (
              <code key={i}>{s.slice(1, -1)}</code>
            ) : (
              s
            ),
          )}
      </span>
    </p>
  )
}
