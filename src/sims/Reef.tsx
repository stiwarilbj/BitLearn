import { useEffect, useRef, type ReactNode } from 'react'
import { Hit } from './kit'
import type { Hue } from './Rig'
import { Editor, Lamp } from '../run/Runner'
import type { Lang } from '../run/model'
import type { Did } from '../run/minnow/draft'
import type { Token } from '../run/minnow/words'
import { told } from '../run/minnow/run'
import { Boxes, States, Tree } from '../read/Twigs'
import type { Knot } from '../read/plan'
import './reef.css'

// Parts that many simulators of Compiler Design share.
// A small code editor. Lines can light up, and one can be marked as wrong.
export function Source(p: {
  code: string
  set: (s: string) => void
  lang?: Lang
  lit?: number[]
  wrong?: number
  was?: string
  name?: string
}) {
  return (
    <div className="rf-source">
      <Editor
        lang={p.lang ?? 'minnow'}
        name={p.name}
        code={p.code}
        original={p.was ?? p.code}
        wrong={p.wrong}
        change={p.set}
        run={() => {}}
        out={() => (document.activeElement as HTMLElement | null)?.blur()}
        lit={p.lit && new Set(p.lit)}
      />
    </div>
  )
}
// What a program did: film strips, text and maybe an error
export function Result({ did, name }: { did: Did[]; name?: string }) {
  const list = told(did.slice(0, 60))
  return (
    <div className="rf-result">
      {name && <b>{name}</b>}
      {list.length === 0 && <p className="none">Nothing to see</p>}
      {list.map((e, i) =>
        e.lamp ? (
          <Lamp key={i} film={e.lamp} />
        ) : e.error ? (
          <p key={i} className="bad">
            {e.error.text}
          </p>
        ) : (
          <pre key={i}>{e.out}</pre>
        ),
      )}
      {did.length > 60 && <p className="none">and {did.length - 60} more</p>}
    </div>
  )
}
export const looks: Record<string, string> = {
  word: 'violet',
  name: 'cool',
  number: 'good',
  text: 'good',
  sign: 'warm',
  end: 'dim',
}
// Words as small cards, colored by their kind
export function Words(p: {
  label: string
  list: Pick<Token, 'kind' | 'text'>[]
  hot?: number
  done?: number
  tap?: (i: number) => void
}) {
  return (
    <div className="rf-words" role="group" aria-label={p.label}>
      {p.list.map((t, i) => {
        const look = `${looks[t.kind] ?? 'dim'}${p.hot === i ? ' hot' : ''}${p.done !== undefined && i < p.done ? ' done' : ''}`
        const text = t.kind === 'end' ? 'end' : t.text
        return p.tap ? (
          <button key={i} className={look} aria-pressed={p.hot === i} onClick={() => p.tap!(i)}>
            {text}
          </button>
        ) : (
          <span key={i} className={look}>
            {text}
          </span>
        )
      })}
      {!p.list.length && <em>nothing yet</em>}
    </div>
  )
}
export type Text = {
  say: ReactNode
  hue?: Hue
  note?: ReactNode
  pad?: number
  key?: string
  name?: string
  // A line that can’t be tapped, although others can
  still?: boolean
}
// Lines of a draft or of machine code
export function Lines(p: {
  label: string
  list: Text[]
  hot?: number | number[]
  tap?: (i: number) => void
  numbers?: boolean
  short?: boolean
}) {
  const hot = [p.hot ?? -1].flat(),
    box = useRef<HTMLOListElement>(null)
  // In a long list, the line that lights up stays in sight.
  useEffect(() => {
    const list = box.current,
      line = list?.children[hot[0]]
    if (!list || !line || list.scrollHeight <= list.clientHeight) return
    const a = line.getBoundingClientRect(),
      b = list.getBoundingClientRect(),
      scale = b.width / list.offsetWidth,
      top = (a.top - b.top) / scale,
      bottom = (b.bottom - a.bottom) / scale
    if (top < 24) list.scrollTop -= 24 - top
    else if (bottom < 24) list.scrollTop += 24 - bottom
  }, [hot[0]])
  return (
    <ol ref={box} className={'rf-lines' + (p.short ? ' short' : '')} aria-label={p.label}>
      {p.list.map((l, i) => {
        const body = (
          <>
            {p.numbers && <small>{i}</small>}
            <code style={l.pad ? { paddingLeft: l.pad * 1.1 + 'em' } : undefined}>{l.say}</code>
            {l.note !== undefined && <em>{l.note}</em>}
          </>
        )
        return (
          <li key={l.key ?? i} className={(l.hue ?? '') + (hot.includes(i) ? ' hot' : '')}>
            {p.tap && !l.still ? (
              <button aria-label={l.name} aria-pressed={hot.includes(i)} onClick={() => p.tap!(i)}>
                {body}
              </button>
            ) : (
              body
            )}
          </li>
        )
      })}
    </ol>
  )
}
// Two or three things next to each other, and under each other on a phone
export const Side = ({ children, wide }: { children: ReactNode; wide?: number }) => (
  <div
    className="rf-side"
    style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${wide ?? 210}px), 1fr))` }}
  >
    {children}
  </div>
)
export const Part = ({ name, children }: { name: string; children: ReactNode }) => (
  <section className="rf-part">
    <h4>{name}</h4>
    {children}
  </section>
)
// A pile, with its top at the top
export function Pile(p: { label: string; list: ReactNode[]; hot?: number; hue?: Hue; empty?: string }) {
  return (
    <ol className="rf-pile" aria-label={p.label}>
      {p.list.length === 0 && <li className="none">{p.empty ?? 'empty'}</li>}
      {[...p.list].reverse().map((x, i) => (
        <li
          key={p.list.length - i}
          className={(p.hue ?? '') + (p.hot === p.list.length - 1 - i ? ' hot' : '')}
        >
          {x}
        </li>
      ))}
    </ol>
  )
}
// Drawings whose parts are buttons
type TreeProps = Parameters<typeof Tree>[0]
export const TapTree = ({
  tap,
  name,
  on,
  ...p
}: Omit<TreeProps, 'wrap'> & {
  tap: (i: number, k: Knot) => void
  name: (k: Knot) => string
  on?: (k: Knot) => boolean
}) => {
  let n = -1
  return (
    <Tree
      {...p}
      wrap={(d, body) => {
        const i = ++n
        return (
          <Hit key={i} label={name(d.knot)} run={() => tap(i, d.knot)} on={on?.(d.knot)}>
            {body}
          </Hit>
        )
      }}
    />
  )
}
type StatesProps = Parameters<typeof States>[0]
export const TapStates = ({
  tap,
  name,
  on,
  ...p
}: Omit<StatesProps, 'wrap'> & {
  tap: (s: string) => void
  name: (s: string) => string
  on?: (s: string) => boolean
}) => (
  <States
    {...p}
    wrap={(s, body) => (
      <Hit key={s.name} label={name(s.name)} run={() => tap(s.name)} on={on?.(s.name)}>
        {body}
      </Hit>
    )}
  />
)
type BoxesProps = Parameters<typeof Boxes>[0]
export const TapBoxes = ({
  tap,
  name,
  on,
  ...p
}: Omit<BoxesProps, 'wrap'> & {
  tap: (s: string) => void
  name: (s: string) => string
  on?: (s: string) => boolean
}) => (
  <Boxes
    {...p}
    wrap={(b, body) => (
      <Hit key={b.name} label={name(b.name)} run={() => tap(b.name)} on={on?.(b.name)}>
        {body}
      </Hit>
    )}
  />
)
// Flat code with arrows on its left side, from line to line
export type Way = { from: number; to: number; hot?: boolean }
export function Jumps(p: {
  list: { say: string; label?: string; to?: number; hue?: Hue }[]
  ways?: Way[]
  at?: number
  cuts?: number[]
  cut?: (i: number) => void
  tap?: (i: number) => void
}) {
  const h = 24,
    { list, at, cuts, cut } = p,
    ways = p.ways ?? list.flatMap((l, i): Way[] => (l.to === undefined ? [] : [{ from: i, to: l.to }])),
    y = (i: number) => i * h + h / 2,
    deep = (w: Way) => 54 - Math.min(46, 12 + Math.abs(w.from - w.to) * 6) * 1.3
  return (
    <div className="rf-jumps">
      <svg viewBox={`0 0 56 ${list.length * h}`} width={56} height={list.length * h} aria-hidden="true">
        {ways.map((w, i) => (
          <g
            key={i}
            className={
              (w.to <= w.from ? 'back' : '') + (w.hot || (w.from === at && !p.ways) ? ' hot' : '')
            }
          >
            <path d={`M54 ${y(w.from)}C${deep(w)} ${y(w.from)} ${deep(w)} ${y(w.to)} 49 ${y(w.to)}`} />
            <path className="tip" d={`M55 ${y(w.to)}l-7 -4v8z`} />
          </g>
        ))}
      </svg>
      <ol>
        {list.map((l, i) => (
          <li
            key={i}
            className={(l.hue ?? '') + (i === at ? ' hot' : '') + (cuts?.includes(i) ? ' cut' : '')}
          >
            {cut && i > 0 && (
              <button
                aria-label={`Cut above line ${i + 1}`}
                aria-pressed={cuts?.includes(i)}
                onClick={() => cut(i)}
              />
            )}
            <span>{i + 1}</span>
            <b>{l.label}</b>
            {p.tap ? (
              <button
                className="line"
                aria-label={`Line ${i + 1}`}
                aria-pressed={i === at}
                onClick={() => p.tap!(i)}
              >
                <code>{l.say}</code>
              </button>
            ) : (
              <code>{l.say}</code>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
// A line of text to type
export const Field = (p: { label: string; value: string; set: (s: string) => void; max?: number }) => (
  <label className="rf-field">
    <span>{p.label}</span>
    <input
      value={p.value}
      aria-label={p.label}
      spellCheck={false}
      autoCapitalize="off"
      maxLength={p.max ?? 40}
      onChange={(e) => p.set(e.target.value)}
    />
  </label>
)
// Words in a row, with a mark on the next one
export const Tape = (p: { label: string; list: string[]; at: number }) => (
  <div className="rf-tape still" aria-label={p.label}>
    {p.list.map((c, i) => (
      <span key={i} className={i < p.at ? 'read' : i === p.at ? 'next' : undefined}>
        <b>{c}</b>
      </span>
    ))}
  </div>
)
// A table with text in its cells
export type Cell = { say?: ReactNode; hue?: Hue; name?: string }
export function Board(p: {
  label: string
  rows: ReactNode[]
  cols: ReactNode[]
  cell: (row: number, col: number) => Cell | undefined
  hot?: [number, number]
  tap?: (row: number, col: number) => void
}) {
  return (
    <div className={'rf-board' + (p.cols.length > 6 ? ' tight' : '')}>
      <table aria-label={p.label}>
        <thead>
          <tr>
            <td />
            {p.cols.map((c, i) => (
              <th key={i} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {p.rows.map((r, i) => (
            <tr key={i}>
              <th scope="row">{r}</th>
              {p.cols.map((_, j) => {
                const x = p.cell(i, j),
                  hot = p.hot?.[0] === i && p.hot[1] === j
                return (
                  <td key={j} className={(x?.hue ?? '') + (hot ? ' hot' : '')}>
                    {p.tap ? (
                      <button aria-label={x?.name} onClick={() => p.tap!(i, j)}>
                        {x?.say ?? '\u00a0'}
                      </button>
                    ) : (
                      x?.say
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
// A tree as lines, for whole programs
export function Outline({ t, hot }: { t: Knot; hot?: (k: Knot) => boolean }) {
  const rows: [Knot, number][] = []
  const walk = (k: Knot, deep: number) => {
    rows.push([k, deep])
    k.kids.forEach((c) => walk(c, deep + 1))
  }
  walk(t, 0)
  return (
    <ul className="rf-outline">
      {rows.map(([k, deep], i) => (
        <li
          key={i}
          style={{ paddingLeft: deep * 1.15 + 'em' }}
          className={(k.kind ?? '') + (hot?.(k) ? ' hot' : '')}
        >
          <span>{k.name}</span>
        </li>
      ))}
    </ul>
  )
}
export { Boxes, Lamp, States, Tree }
