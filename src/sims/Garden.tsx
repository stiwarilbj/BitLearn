import { Hit, Stage } from './kit'
import type { Hue } from './Rig'
import './native.css'

// Parts that many simulators of Cloud-Native Architecture share.
// Services as boxes, and vines between them. Places are given in a drawing that’s 400 wide.
export type Spot = {
  key: string
  name: string
  x: number
  y: number
  hue?: Hue
  // A second, smaller line
  sub?: string
  w?: number
  off?: boolean
  // With `run`, the box is a button.
  run?: () => void
  label?: string
  on?: boolean
}
export type Vine = {
  from: string
  to: string
  hue?: Hue
  dash?: boolean
  cut?: boolean
  // A few words halfway, and how thick the line is
  say?: string
  thick?: number
  // Dots on the way, from 0 to 1
  dots?: number[]
  // No arrowhead
  plain?: boolean
  // Bends to one side, so that two lines between the same boxes don’t cover each other
  bend?: number
}
const [tall, slim] = [38, 26]
const high = (s: Spot) => (s.sub ? tall : slim) / 2 + 2
const wide = (s: Spot) => (s.w ?? Math.max(52, s.name.length * 7.4 + 18)) / 2
// Where a line toward (x, y) leaves the box
function edge(s: Spot, x: number, y: number): [number, number] {
  const [dx, dy] = [x - s.x, y - s.y],
    k = Math.min(wide(s) / Math.abs(dx || 1e-6), high(s) / Math.abs(dy || 1e-6))
  return [s.x + dx * Math.min(1, k), s.y + dy * Math.min(1, k)]
}
export function Garden(p: {
  label: string
  h: number
  spots: Spot[]
  vines?: Vine[]
  zones?: { x: number; y: number; w: number; h: number; name: string; hue?: Hue }[]
}) {
  // Labels are drawn on top of all lines.
  const words: [x: number, y: number, say: string, look: string][] = []
  const find = (k: string) => p.spots.find((s) => s.key === k)
  return (
    <Stage h={p.h} label={p.label} live={p.spots.some((s) => s.run)}>
      {p.zones?.map((z) => (
        <g key={z.name} className={'gd-zone ' + (z.hue ?? '')}>
          <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="12" />
          <text x={z.x + 10} y={z.y + 15}>
            {z.name}
          </text>
        </g>
      ))}
      {p.vines?.map((v, i) => {
        const [a, b] = [find(v.from), find(v.to)]
        if (!a || !b) return null
        const bend = v.bend ?? 0,
          [mx, my] = [(a.x + b.x) / 2, (a.y + b.y) / 2],
          far = Math.hypot(b.x - a.x, b.y - a.y) || 1,
          [cx, cy] = [mx - ((b.y - a.y) / far) * bend, my + ((b.x - a.x) / far) * bend],
          [x1, y1] = edge(a, cx, cy),
          [x2, y2] = edge(b, cx, cy),
          turn = (Math.atan2(y2 - cy, x2 - cx) * 180) / Math.PI,
          at = (t: number) => [
            (1 - t) ** 2 * x1 + 2 * t * (1 - t) * cx + t * t * x2,
            (1 - t) ** 2 * y1 + 2 * t * (1 - t) * cy + t * t * y2,
          ],
          [hx, hy] = at(0.5)
        if (v.say) words.push([hx, hy + 4, v.say, v.hue ?? 'dim'])
        return (
          <g key={i} className={`gd-vine ${v.hue ?? 'dim'}${v.dash ? ' dash' : ''}`}>
            <path
              d={`M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`}
              strokeWidth={v.thick ?? 2.6}
            />
            {!v.plain && (
              <path
                className="gd-head"
                d="M-9 -5.5L0 0L-9 5.5Z"
                transform={`translate(${x2.toFixed(1)} ${y2.toFixed(1)}) rotate(${turn.toFixed(1)})`}
              />
            )}
            {v.cut && (
              <path className="gd-cut" d={`M${hx - 7} ${hy - 7}l14 14M${hx + 7} ${hy - 7}l-14 14`} />
            )}
            {v.dots?.map((t, j) => {
              const [x, y] = at(Math.max(0, Math.min(1, t)))
              return <circle key={j} className="gd-dot" cx={x} cy={y} r="5.5" />
            })}
          </g>
        )
      })}
      {words.map(([x, y, say, look], i) => (
        <g key={i} className={'gd-vine ' + look}>
          <text x={x} y={y}>
            {say}
          </text>
        </g>
      ))}
      {p.spots.map((s) => {
        const [w, h] = [wide(s) * 2, high(s) * 2 - 4]
        const body = (
          <>
            <rect className="gd-shade" x={s.x - w / 2} y={s.y - h / 2 + 3} width={w} height={h} rx="9" />
            <rect className="gd-box" x={s.x - w / 2} y={s.y - h / 2} width={w} height={h} rx="9" />
            <text x={s.x} y={s.y + (s.sub ? -2 : 4.5)}>
              {s.name}
            </text>
            {s.sub && (
              <text className="sub" x={s.x} y={s.y + 12.5}>
                {s.sub}
              </text>
            )}
          </>
        )
        const look = `gd-spot ${s.hue ?? 'plain'}${s.off ? ' off' : ''}${s.on ? ' on' : ''}`
        return s.run ? (
          <g key={s.key} className={look}>
            <Hit label={s.label ?? s.name} run={s.run} on={s.on}>
              {body}
            </Hit>
          </g>
        ) : (
          <g key={s.key} className={look}>
            {body}
          </g>
        )
      })}
    </Stage>
  )
}
// Cards next to each other, each with a head, some lines and a mood
export function Cards(p: {
  label: string
  wide?: number
  list: { key: string; name: string; hue?: Hue; big?: string; children?: React.ReactNode }[]
}) {
  return (
    <div
      className="gd-cards"
      role="group"
      aria-label={p.label}
      style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${p.wide ?? 130}px), 1fr))` }}
    >
      {p.list.map((c) => (
        <section key={c.key} className={c.hue ?? ''}>
          <h4>{c.name}</h4>
          {c.big !== undefined && <b>{c.big}</b>}
          {c.children}
        </section>
      ))}
    </div>
  )
}
