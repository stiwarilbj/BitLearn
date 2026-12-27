import type { ReactNode } from 'react'
import type { Art } from './model'
import { fields, type Role, type Shift, type Tie, type Wall } from './stage'
import './strings.css'

// Pictures for Concurrency: a small stage with puppets, the map of all orders of two threads, who waits
// for whom, and who works when. The simulators use them as well.
type Of<K extends Art['art']> = Extract<Art, { art: K }>
const ink = '#15171b'
// Everyone keeps the same color through the whole course.
export const folks: Record<string, string> = {
  Ivo: '#8fbbff',
  Mara: '#7fe0b0',
  Pim: '#ffcf4a',
  Bo: '#ffa593',
}
const spare = ['#cbb5ff', '#8fe3ee', '#ffd9a0', '#f3b0d3']
export const shade = (name: string, i = 0) => folks[name] ?? spare[i % spare.length]

// ——— Puppets, about 50 wide and 84 high. (0, 0) is where the strings meet the head.
const Fox = () => (
  <>
    <path d="M-17 78C-22 62-18 46 0 46C18 46 22 62 17 78Z" fill="#ff9d5c" />
    <path d="M17 72C30 73 33 62 29 54" fill="none" />
    <path d="M-26 20L-22 1L-11 12H11L22 1L26 20C27 38 16 49 0 49C-16 49-27 38-26 20Z" fill="#ff9d5c" />
    <path
      d="M-24 31C-14 31-4 37 0 45C4 37 14 31 24 31C22 42 12 49 0 49C-12 49-22 42-24 31Z"
      fill="#fff"
    />
    <path d="M-9 24V24.1M9 24V24.1" strokeWidth="5.5" />
    <path d="M-2.5 40H2.5L0 43Z" fill={ink} />
  </>
)
const King = () => (
  <>
    <path d="M-15 46H15L22 78H-22Z" fill="#b18cff" />
    <path d="M0 52V78" fill="none" />
    <circle cy="31" r="19" fill="#ffd9bd" />
    <path d="M-17 34C-17 46-8 52 0 52C8 52 17 46 17 34C10 39 6 34 0 34C-6 34-10 39-17 34Z" fill="#fff" />
    <path d="M-7 27V27.1M7 27V27.1" strokeWidth="5" />
    <path d="M-18 18L-21-1L-9 7L0-5L9 7L21-1L18 18C10 14-10 14-18 18Z" fill="#ffcf4a" />
  </>
)
const Dragon = () => (
  <>
    <path d="M-16 78C-24 62-14 50 0 50C14 50 24 62 16 78Z" fill="#6fd39c" />
    <path d="M15 72C28 74 33 66 27 56L36 58" fill="none" />
    <path d="M-8 60C-3 63 3 63 8 60M-9 68C-3 71 3 71 9 68" fill="none" />
    <path
      d="M-24 28C-24 12-14 6 0 6C14 6 24 12 24 28C24 44 13 53 0 53C-13 53-24 44-24 28Z"
      fill="#6fd39c"
    />
    <path d="M-13 8L-15-5L-5 5M13 8L15-5L5 5" fill="#ffcf4a" />
    <path d="M-10 24V24.1M10 24V24.1" strokeWidth="5.5" />
    <path d="M-5 36V36.1M5 36V36.1" strokeWidth="4" />
    <path d="M-12 44C-5 49 5 49 12 44" fill="none" />
  </>
)
const Moon = () => (
  <>
    <circle cy="34" r="30" fill="#ffe48a" />
    <path d="M-10 29V29.1M10 29V29.1" strokeWidth="5.5" />
    <path d="M-8 42C-3 47 3 47 8 42" fill="none" />
  </>
)
const Tree = () => (
  <>
    <path d="M-6 50H6V78H-6Z" fill="#c08a55" />
    <path d="M0 0L26 52H-26Z" fill="#6fd39c" />
  </>
)
const bodies: Record<string, () => ReactNode> = {
  fox: Fox,
  king: King,
  dragon: Dragon,
  moon: Moon,
  tree: Tree,
}
export const puppets = Object.keys(bodies)
export function Puppet(p: {
  who: string
  x: number
  y: number
  k?: number
  gone?: boolean
  lies?: boolean
}) {
  const Body = bodies[p.who] ?? King
  return (
    <g
      className={'st-puppet' + (p.gone ? ' gone' : '')}
      transform={`translate(${p.x + (p.lies ? 44 : 0)} ${p.y + (p.lies ? 58 : 0)}) scale(${p.k ?? 1})${p.lies ? ' rotate(90)' : ''}`}
    >
      <Body />
    </g>
  )
}
// A wooden cross with a hand on it, and strings down to the puppet
export const Cross = (p: { x: number; name: string; drop: number; i?: number }) => (
  <g className="st-cross">
    <path
      className="string"
      d={`M${p.x - 17} 34L${p.x - 12} ${p.drop + 8}M${p.x + 17} 34L${p.x + 12} ${p.drop + 8}M${p.x} 34V${p.drop}`}
    />
    <path d={`M${p.x - 24} 34H${p.x + 24}`} strokeWidth="8.5" />
    <path d={`M${p.x - 24} 34H${p.x + 24}`} strokeWidth="3.5" stroke="#d99a52" />
    <rect
      x={p.x - Math.max(24, p.name.length * 4.8 + 9)}
      y="4"
      width={Math.max(48, p.name.length * 9.6 + 18)}
      height="24"
      rx="8"
      fill={shade(p.name, p.i)}
    />
    <text x={p.x} y="21.5">
      {p.name}
    </text>
  </g>
)
export const Bubble = (p: { x: number; y: number; say: string; hue?: string }) => {
  const w = Math.max(34, p.say.length * 7.9 + 18)
  return (
    <g className="st-bubble">
      <path
        d={`M${p.x - w / 2 + 8} ${p.y}H${p.x + w / 2 - 8}q8 0 8 8v10q0 8 -8 8H${p.x + 6}l-6 7l-6 -7H${p.x - w / 2 + 8}q-8 0 -8 -8v-10q0 -8 8 -8Z`}
        fill={p.hue ?? '#fff'}
      />
      <text x={p.x} y={p.y + 18}>
        {p.say}
      </text>
    </g>
  )
}
// The small stage. `closed` pulls the curtain shut, from 0 to 1.
export function Theater(p: { roles: Role[]; label?: string; closed?: number; dark?: boolean }) {
  const n = p.roles.length,
    W = Math.max(300, n * 118 + 56),
    X = (i: number) => W / 2 + (i - (n - 1) / 2) * 118,
    pull = 24 + (W / 2 - 30) * (p.closed ?? 0)
  return (
    <svg
      className="st-stage"
      viewBox={`0 0 ${W} 212`}
      style={{ maxWidth: W * 1.25 }}
      role={p.label ? 'img' : undefined}
      aria-label={p.label}
      aria-hidden={!p.label || undefined}
    >
      <rect x="10" y="34" width={W - 20} height="154" rx="4" fill={p.dark ? '#5b5f86' : '#fff6d8'} />
      <path
        d={`M10 158C${W * 0.3} 140 ${W * 0.6} 160 ${W - 10} 144V188H10Z`}
        fill={p.dark ? '#474b70' : '#cdeeff'}
      />
      {p.roles.map((r, i) => (
        <g key={i}>
          {r.hand && <Cross x={X(i)} name={r.hand} drop={102} i={i} />}
          <Puppet who={r.who} x={X(i)} y={104} gone={r.gone} lies={r.lies} />
        </g>
      ))}
      <path
        className="cloth"
        d={`M10 34H${10 + pull}C${10 + pull} 90 ${10 + pull * (p.closed ? 1 : 0.8)} 130 ${p.closed ? 10 + pull : 10} ${p.closed ? 188 : 150}${p.closed ? 'H10' : ''}Z`}
      />
      <path
        className="cloth"
        d={`M${W - 10} 34H${W - 10 - pull}C${W - 10 - pull} 90 ${W - 10 - pull * (p.closed ? 1 : 0.8)} 130 ${p.closed ? W - 10 - pull : W - 10} ${p.closed ? 188 : 150}${p.closed ? `H${W - 10}` : ''}Z`}
      />
      <rect x="4" y="184" width={W - 8} height="22" rx="4" fill="#8fdcc0" />
      {p.roles.map((r, i) => r.say && <Bubble key={i} x={X(i)} y={62} say={r.say} />)}
    </svg>
  )
}

// ——— The map of all orders. One thread moves to the right, the other one up.
export function Plane(p: {
  x: string[]
  y: string[]
  names: [string, string]
  walls: Wall[]
  path: string
  label?: string
  // Paint the points that lead nowhere
  doom?: boolean
}) {
  const [cw, ch] = [58, 40],
    [w, h] = [p.x.length, p.y.length],
    left = 28 + Math.max(...p.y.map((s) => s.length)) * 7.6,
    top = 12,
    X = (i: number) => left + i * cw,
    Y = (j: number) => top + (h - j) * ch,
    tall = Math.max(...p.x.map((s) => s.split(' ').length)),
    H = Y(0) + 14 + tall * 15 + 26,
    f = fields(w, h, p.walls)
  let [i, j] = [0, 0]
  const dots = [[0, 0]]
  for (const c of p.path) dots.push(c === 'R' ? [++i, j] : [i, ++j])
  return (
    <svg
      className="st-plane"
      viewBox={`0 0 ${X(w) + 16} ${H}`}
      style={{ maxWidth: `min(${(X(w) + 16) * 1.2}px, ${(60 * (X(w) + 16)) / H}vh)` }}
      role={p.label ? 'img' : undefined}
      aria-label={p.label}
      aria-hidden={!p.label || undefined}
    >
      {p.x.map((s, k) => (
        <g key={k}>
          <path className="grid" d={`M${X(k + 1)} ${Y(0)}V${Y(h)}`} />
          {s.split(' ').map((word, r) => (
            <text key={r} x={X(k + 0.5)} y={Y(0) + 17 + r * 15}>
              {word}
            </text>
          ))}
        </g>
      ))}
      {p.y.map((s, k) => (
        <g key={k}>
          <path className="grid" d={`M${X(0)} ${Y(k + 1)}H${X(w)}`} />
          <text className="side" x={left - 9} y={Y(k + 0.5) + 5}>
            {s}
          </text>
        </g>
      ))}
      {p.doom &&
        range(w + 1).map((a) =>
          range(h + 1).map(
            (b) =>
              f.doomed(a, b) && (
                <rect
                  key={a + '-' + b}
                  className="doom"
                  x={X(a) - cw * 0.42}
                  y={Y(b) - ch * 0.42}
                  width={cw * 0.84}
                  height={ch * 0.84}
                  rx={7}
                />
              ),
          ),
        )}
      {p.walls.map((r, k) => (
        <g key={k}>
          <rect
            className="wall"
            x={X(r.x[0] - 0.5)}
            y={Y(r.y[1] + 0.5)}
            width={(r.x[1] - r.x[0] + 1) * cw}
            height={(r.y[1] - r.y[0] + 1) * ch}
            rx={8}
          />
          {r.say && (
            <text
              className="wallname"
              x={X(r.x[1] - r.x[0] > r.y[1] - r.y[0] ? r.x[0] + 0.5 : (r.x[0] + r.x[1]) / 2)}
              y={Y(r.y[1] - r.y[0] > r.x[1] - r.x[0] ? r.y[0] + 0.5 : (r.y[0] + r.y[1]) / 2) + 5}
            >
              {r.say}
            </text>
          )}
        </g>
      ))}
      <path className="axis" d={`M${X(0)} ${Y(h) - 4}V${Y(0)}H${X(w) + 6}`} />
      <text className="who" x={X(w / 2)} y={H - 8} style={{ fill: 'var(--ink)' }}>
        {p.names[0]} →
      </text>
      <text className="who" transform={`translate(14 ${Y(h / 2)}) rotate(-90)`}>
        {p.names[1]} →
      </text>
      <circle className="end" cx={X(w)} cy={Y(h)} r="7" />
      {dots.length > 1 && (
        <path className="way" d={'M' + dots.map(([a, b]) => `${X(a)} ${Y(b)}`).join('L')} />
      )}
      <circle className="here" cx={X(i)} cy={Y(j)} r="7.5" />
    </svg>
  )
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// ——— Who waits for whom. People are round, things are square.
export function Knots(p: { nodes: string[]; ties: Tie[]; label?: string; cut?: string[] }) {
  const n = p.nodes.length,
    names = p.nodes.map((s) => s.replace('#', '')),
    R = n < 4 ? 74 : 62 + n * 9,
    W = 2 * R + 150,
    H = 2 * R + 64
  const at = (k: number) => {
    const a = (2 * Math.PI * k) / n - Math.PI / 2 - (n === 4 ? Math.PI / 4 : 0)
    return [W / 2 + R * 1.18 * Math.cos(a), H / 2 + R * Math.sin(a)]
  }
  return (
    <svg
      className="st-knots"
      viewBox={`0 0 ${W} ${H}`}
      style={{ maxWidth: `min(${W * 1.25}px, ${(56 * W) / H}vh)` }}
      role={p.label ? 'img' : undefined}
      aria-label={p.label}
      aria-hidden={!p.label || undefined}
    >
      {p.ties.map((t, k) => {
        const [a, b] = [names.indexOf(t.from), names.indexOf(t.to)],
          [x1, y1] = at(a),
          [x2, y2] = at(b),
          d = Math.hypot(x2 - x1, y2 - y1) || 1,
          both = p.ties.some((o) => o.from === t.to && o.to === t.from) ? 15 : 0,
          [ux, uy] = [(x2 - x1) / d, (y2 - y1) / d],
          [mx, my] = [(x1 + x2) / 2 - uy * both * 1.6, (y1 + y2) / 2 + ux * both * 1.6],
          tip = [x2 - ux * 29 - uy * both * 0.7, y2 - uy * 25 + ux * both * 0.7],
          angle = (Math.atan2(tip[1] - my, tip[0] - mx) * 180) / Math.PI
        return (
          <g key={k} className={'tie' + (t.wants ? ' wants' : '') + (t.hot ? ' hot' : '')}>
            <path
              d={`M${x1 + ux * 24 - uy * both * 0.7} ${y1 + uy * 20 + ux * both * 0.7}Q${mx} ${my} ${tip[0]} ${tip[1]}`}
            />
            <path
              className="tip"
              d="M-10 -6.5L0 0L-10 6.5"
              transform={`translate(${tip[0]} ${tip[1]}) rotate(${angle})`}
            />
            {t.say && (
              <text x={mx + (both ? -uy * 14 : 0)} y={my + 4 + (both ? ux * 12 : 0)}>
                {t.say}
              </text>
            )}
          </g>
        )
      })}
      {p.nodes.map((s, k) => {
        const [x, y] = at(k),
          thing = s[0] === '#',
          w = Math.max(46, names[k].length * 9 + 20)
        return (
          <g key={k} className={'knot' + (p.cut?.includes(names[k]) ? ' gone' : '')}>
            <rect
              x={x - w / 2}
              y={y - 17}
              width={w}
              height="34"
              rx={thing ? 5 : 17}
              fill={thing ? '#e6eaf2' : shade(names[k], k)}
            />
            <text x={x} y={y + 5}>
              {names[k]}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// ——— Who works when. A bar can be work, waiting or somebody else’s problem.
export function Shifts(p: {
  rows: Shift[]
  end?: number
  unit?: string
  label?: string
  now?: number
  mark?: { at: number; say: string }
  small?: boolean
}) {
  const end = p.end ?? Math.max(1, ...p.rows.flatMap((r) => r.bars.map((b) => b.to))),
    side = Math.max(...p.rows.map((r) => r.name.length)) * 8.2 + 14,
    W = 420,
    row = p.small ? 26 : 36,
    X = (t: number) => side + (t / end) * (W - side - 16),
    bottom = 8 + p.rows.length * row,
    gap =
      [1, 2, 5, 10, 15, 20, 30, 50, 60, 100, 200, 250, 500, 1000, 2000, 5000, 10000].find(
        (g) => end / g <= 7,
      ) ?? end
  return (
    <svg
      className="st-shifts"
      viewBox={`0 0 ${W} ${bottom + 26 + (p.mark ? 18 : 0)}`}
      role={p.label ? 'img' : undefined}
      aria-label={p.label}
      aria-hidden={!p.label || undefined}
    >
      {range(Math.floor(end / gap + 1e-9) + 1).map((k) => (
        <g key={k}>
          <path className="grid" d={`M${X(k * gap)} 4V${bottom + 4}`} />
          <text
            className="tick"
            x={X(k * gap)}
            y={bottom + 19}
            style={p.unit && X(k * gap) > W - 34 ? { textAnchor: 'end' } : undefined}
            dx={p.unit && X(k * gap) > W - 34 ? 14 : undefined}
          >
            {k * gap}
            {k * gap === Math.floor(end / gap + 1e-9) * gap && p.unit ? ' ' + p.unit : ''}
          </text>
        </g>
      ))}
      {p.rows.map((r, i) => (
        <g key={i}>
          <text className="name" x={side - 9} y={8 + i * row + row / 2 + 4}>
            {r.name}
          </text>
          {r.bars.map((b, k) => {
            const w = Math.max(2.5, X(b.to) - X(b.from) - 1.5)
            return (
              <g key={k} className={'bar ' + (b.kind ?? '')}>
                <rect
                  x={X(b.from)}
                  y={8 + i * row + 3}
                  width={w}
                  height={row - 7}
                  rx={Math.min(6, w / 2)}
                  style={b.kind && b.kind !== 'done' ? undefined : { fill: r.tone ?? shade(r.name, i) }}
                />
                {b.say && b.say.length * 7.4 < w - 4 && (
                  <text x={X(b.from) + w / 2} y={8 + i * row + row / 2 + 4}>
                    {b.say}
                  </text>
                )}
              </g>
            )
          })}
        </g>
      ))}
      {p.now !== undefined && <path className="now" d={`M${X(p.now)} 2V${bottom + 6}`} />}
      {p.mark && (
        <g className="mark">
          <path d={`M${X(p.mark.at)} 2V${bottom + 7}`} />
          <text
            x={Math.min(W - 4, Math.max(side, X(p.mark.at)))}
            y={bottom + 38}
            style={{ textAnchor: p.mark.at / end > 0.6 ? 'end' : 'middle' }}
          >
            {p.mark.say}
          </text>
        </g>
      )}
    </svg>
  )
}

// ——— The versions for pages
const Under = ({ children, say }: { children: ReactNode; say: string }) => (
  <figure className="st-art">
    {children}
    {say && <figcaption>{say}</figcaption>}
  </figure>
)
export const StageArt = ({ a }: { a: Of<'stage'> }) => (
  <Under say={a.say}>
    <Theater roles={a.roles} closed={a.closed} dark={a.dark} />
  </Under>
)
export const PlaneArt = ({ a }: { a: Of<'plane'> }) => (
  <Under say={a.say}>
    <Plane {...a} doom={a.doom} />
  </Under>
)
export const KnotsArt = ({ a }: { a: Of<'knots'> }) => (
  <Under say={a.say}>
    <Knots nodes={a.nodes} ties={a.ties} />
  </Under>
)
export const ShiftsArt = ({ a }: { a: Of<'shifts'> }) => (
  <Under say={a.say}>
    <Shifts rows={a.rows} unit={a.unit} mark={a.mark} end={a.end} />
  </Under>
)
