import type { ReactNode } from 'react'
import type { Art } from './model'
import { layBoxes, layTree, type Box, type Dot, type Knot, type Path, type State } from './plan'
import { strips } from '../run/minnow/lamp'
import './twigs.css'

// Pictures for Compiler Design: trees, states with arrows between them, and blocks of code.
// The simulators use them as well. There, `wrap` turns a part into a button.
type Wrap<T> = (part: T, body: ReactNode) => ReactNode
type Of<K extends Art['art']> = Extract<Art, { art: K }>
const fit = (w: number, h: number, most = 560) => ({
  maxWidth: `min(${Math.round(Math.min(most, w * 1.25))}px, ${Math.round((62 * w) / h)}vh)`,
})

export function Tree(p: {
  t: Knot
  label?: string
  // Which nodes light up, and how a node looks
  hot?: (d: Dot, i: number) => boolean
  look?: (d: Dot, i: number) => string | undefined
  wrap?: Wrap<Dot>
}) {
  const { dots, w, h } = layTree(p.t),
    // A single circle shouldn’t fill the whole page.
    wide = Math.max(w, 150)
  return (
    <svg
      className="tw-tree"
      viewBox={`${(w - wide) / 2} 0 ${wide} ${h}`}
      style={fit(wide, h)}
      role={p.wrap ? 'group' : p.label ? 'img' : undefined}
      aria-label={p.label}
      aria-hidden={!p.label || undefined}
    >
      {dots.map(
        (d, i) =>
          d.up >= 0 && (
            <path
              key={'l' + i}
              className={p.look?.(d, i) === 'gone' ? 'gone' : undefined}
              d={`M${dots[d.up].x} ${dots[d.up].y}L${d.x} ${d.y}`}
            />
          ),
      )}
      {dots.map((d, i) => {
        const body = (
          <g
            key={i}
            className={['node', d.kind, p.hot?.(d, i) ? 'hot' : '', p.look?.(d, i) ?? ''].join(' ')}
          >
            <rect x={d.x - d.w / 2} y={d.y - 13} width={d.w} height={26} rx={13} />
            <text x={d.x} y={d.y + 5}>
              {d.name}
            </text>
            {d.sub && (
              <text className="sub" x={d.x} y={d.y + 25}>
                {d.sub}
              </text>
            )}
          </g>
        )
        return p.wrap ? p.wrap(d, body) : body
      })}
    </svg>
  )
}

const R = 21
export function States(p: {
  states: State[]
  paths: Path[]
  label?: string
  at?: string[]
  // The arrow that was just taken
  way?: (w: Path) => boolean
  look?: (s: State) => string | undefined
  wrap?: Wrap<State>
  step?: [number, number]
}) {
  const [sx, sy] = p.step ?? [98, 84],
    loops = p.paths.some((w) => w.from === w.to && p.states.find((s) => s.name === w.from)?.y === 0),
    top = loops ? 62 : 32,
    rows = Math.max(...p.states.map((s) => s.y)),
    w = Math.max(...p.states.map((s) => s.x)) * sx + 92,
    bends = p.paths.some(
      (a) => a.from !== a.to && p.paths.some((b) => b.to === a.from && b.from === a.to),
    ),
    deep = p.paths.some(
      (w) => w.from === w.to && rows > 0 && p.states.find((s) => s.name === w.from)!.y >= rows - 0.4,
    ),
    h = top + rows * sy + (deep ? 66 : bends ? 44 : 36),
    at = (n: string) => {
      const s = p.states.find((s) => s.name === n)!
      return [50 + s.x * sx, top + s.y * sy]
    }
  const first = p.states[0]
  const words: ReactNode[] = []
  return (
    <svg
      className="tw-states"
      viewBox={`0 0 ${w} ${h}`}
      style={fit(w, h)}
      role={p.wrap ? 'group' : p.label ? 'img' : undefined}
      aria-label={p.label}
      aria-hidden={!p.label || undefined}
    >
      {first && (
        <g className="way">
          <path d={`M${at(first.name)[0] - R - 24} ${at(first.name)[1]}h20`} />
          <path
            className="tip"
            d="M-9 -5L0 0L-9 5Z"
            transform={`translate(${at(first.name)[0] - R - 1} ${at(first.name)[1]})`}
          />
        </g>
      )}
      {p.paths.map((e, i) => {
        const hot = p.way?.(e) ? ' hot' : ''
        if (e.from === e.to) {
          const [x, y] = at(e.from),
            // On the lowest row, the loop hangs below its circle.
            down = rows > 0 && p.states.find((s) => s.name === e.from)!.y >= rows - 0.4,
            k = down ? -1 : 1
          words.push(
            <text key={i} className={'say' + hot} x={x} y={down ? y + R + 33 : y - R - 23}>
              {e.say}
            </text>,
          )
          return (
            <g key={i} className={'way' + hot}>
              <path
                d={`M${x - 9} ${y - k * (R - 2)}C${x - 26} ${y - k * (R + 25)} ${x + 26} ${y - k * (R + 25)} ${x + 9} ${y - k * (R - 1)}`}
              />
              <path
                className="tip"
                d="M-9 -5L0 0L-9 5Z"
                transform={`translate(${x + 8.5} ${y - k * (R - 1.5)}) rotate(${k * 118})`}
              />
            </g>
          )
        }
        const [x1, y1] = at(e.from),
          [x2, y2] = at(e.to),
          both = p.paths.some((b) => b.from === e.to && b.to === e.from),
          // A line that would run through another circle bends around it.
          through = p.states.some((s) => {
            if (s.name === e.from || s.name === e.to) return false
            const [x, y] = at(s.name),
              t = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2)
            return t > 0 && t < 1 && Math.hypot(x1 + t * (x2 - x1) - x, y1 + t * (y2 - y1) - y) < R + 4
          }),
          far = Math.hypot(x2 - x1, y2 - y1),
          bend = through ? Math.min(64, 24 + far * 0.18) : both ? 20 : 0,
          [ux, uy] = [(x2 - x1) / far, (y2 - y1) / far],
          [cx, cy] = [(x1 + x2) / 2 + uy * bend, (y1 + y2) / 2 - ux * bend],
          a1 = Math.atan2(cy - y1, cx - x1),
          a2 = Math.atan2(y2 - cy, x2 - cx),
          [sx1, sy1] = [x1 + Math.cos(a1) * R, y1 + Math.sin(a1) * R],
          [ex, ey] = [x2 - Math.cos(a2) * (R + 1), y2 - Math.sin(a2) * (R + 1)]
        words.push(
          <text
            key={i}
            className={'say' + hot}
            x={(sx1 + 2 * cx + ex) / 4 + uy * 10}
            y={(sy1 + 2 * cy + ey) / 4 - Math.abs(ux) * (bend < 0 ? -12 : 7) + 4 * Math.abs(uy)}
          >
            {e.say}
          </text>,
        )
        return (
          <g key={i} className={'way' + hot}>
            <path
              d={`M${sx1.toFixed(1)} ${sy1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`}
            />
            <path
              className="tip"
              d="M-9 -5L0 0L-9 5Z"
              transform={`translate(${ex.toFixed(1)} ${ey.toFixed(1)}) rotate(${((a2 * 180) / Math.PI).toFixed(1)})`}
            />
          </g>
        )
      })}
      {words}
      {p.states.map((s) => {
        const [x, y] = at(s.name)
        const body = (
          <g
            key={s.name}
            className={['state', p.at?.includes(s.name) ? 'here' : '', p.look?.(s) ?? ''].join(' ')}
          >
            <circle cx={x} cy={y} r={R} />
            {s.end && <circle className="end" cx={x} cy={y} r={R - 4} />}
            <text
              x={x}
              y={y + 4.5}
              className={s.name.length > 4 ? 'long' : s.name.length > 3 ? 'mid' : undefined}
            >
              {s.name}
            </text>
            {s.say && (
              <text className="sub" x={x} y={y + R + 13}>
                {s.say}
              </text>
            )}
          </g>
        )
        return p.wrap ? p.wrap(s, body) : body
      })}
    </svg>
  )
}

export function Boxes(p: {
  boxes: Box[]
  label?: string
  hot?: string[]
  // One line of one block
  line?: [block: string, line: number]
  look?: (b: Box) => string | undefined
  way?: (from: string, to: string) => boolean
  // Something small next to the name of a block
  tag?: (b: Box) => string | undefined
  wrap?: Wrap<Box>
}) {
  const { boxes, roads, w, h } = layBoxes(p.boxes)
  return (
    <svg
      className="tw-boxes"
      viewBox={`0 0 ${w} ${h}`}
      style={{ maxWidth: `min(${Math.round(Math.min(560, w * 1.3))}px, ${Math.round((78 * w) / h)}vh)` }}
      role={p.wrap ? 'group' : p.label ? 'img' : undefined}
      aria-label={p.label}
      aria-hidden={!p.label || undefined}
    >
      {roads.map((r, i) => (
        <g
          key={i}
          className={
            'way' +
            (r.back ? ' back' : '') +
            (p.way?.(boxes[r.from].name, boxes[r.to].name) ? ' hot' : '')
          }
        >
          <path d={r.d} />
          <path
            className="tip"
            d="M-9 -5L0 0L-9 5Z"
            transform={`translate(${r.at[0]} ${r.at[1]}) rotate(${r.turn})`}
          />
          {r.say && (
            <text
              x={r.tag?.[0] ?? r.at[0] + (r.turn ? 7 : -4)}
              y={r.tag?.[1] ?? r.at[1] - 6}
              className={r.turn ? '' : 'left'}
            >
              {r.say}
            </text>
          )}
        </g>
      ))}
      {boxes.map((b) => {
        const tag = p.tag?.(b)
        const body = (
          <g
            key={b.name}
            className={['box', p.hot?.includes(b.name) ? 'hot' : '', p.look?.(b) ?? ''].join(' ')}
          >
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={8} />
            <text className="name" x={b.x + 8} y={b.y + 15}>
              {b.name}
            </text>
            {tag && (
              <text className="tag" x={b.x + b.w - 8} y={b.y + 15}>
                {tag}
              </text>
            )}
            {b.lines.map((l, i) => {
              const on = p.line?.[0] === b.name && p.line[1] === i
              return (
                <g key={i}>
                  {on && (
                    <rect
                      className="now"
                      x={b.x + 3}
                      y={b.y + 20 + i * 14}
                      width={b.w - 6}
                      height={15}
                      rx={4}
                    />
                  )}
                  <text className="code" x={b.x + 9} y={b.y + 31 + i * 14} xmlSpace="preserve">
                    {l}
                  </text>
                </g>
              )
            })}
          </g>
        )
        return p.wrap ? p.wrap(b, body) : body
      })}
    </svg>
  )
}

// ——— The versions for pages
export function TwigArt({ a }: { a: Of<'twig'> }) {
  return (
    <figure className="tw-art">
      <div className="tw-row">
        {a.trees.map((t, i) => (
          <figure key={i}>
            <Tree t={t.knot} hot={(d) => t.hot.includes(d.name)} />
            {t.say && <figcaption>{t.say}</figcaption>}
          </figure>
        ))}
      </div>
    </figure>
  )
}
export const StatesArt = ({ a }: { a: Of<'states'> }) => (
  <figure className="tw-art">
    <States states={a.states} paths={a.paths} at={a.hot} />
    {a.say && <figcaption>{a.say}</figcaption>}
  </figure>
)
export const BoxesArt = ({ a }: { a: Of<'boxes'> }) => (
  <figure className="tw-art">
    <Boxes boxes={a.boxes} hot={a.hot} />
    {a.say && <figcaption>{a.say}</figcaption>}
  </figure>
)
// A strip of film for every program, one under the other
export const FilmArt = ({ a }: { a: Of<'film'> }) => (
  <div className="tw-film">
    {a.rows.map(([name, beats, say], i) => (
      <p key={i}>
        <b>{name}</b>
        <span>
          {strips(beats).map(([on, n], j) => (
            <i key={j} className={on ? 'on' : undefined} style={{ flexGrow: n }}>
              {n > 1 || strips(beats).length < 9 ? n : ''}
            </i>
          ))}
        </span>
        {say && <small>{say}</small>}
      </p>
    ))}
  </div>
)
