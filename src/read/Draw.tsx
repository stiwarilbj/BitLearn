import type { CSSProperties } from 'react'
import { Drawing, Lines, ink, paint, wrap } from './Art'
import type { Send, Twig } from './model'

const Arrowhead = ({ x, y, turn, fill }: { x: number; y: number; turn: number; fill: string }) => (
  <path d="M-13 -8L2 0L-13 8Z" fill={fill} transform={`translate(${x} ${y}) rotate(${turn})`} />
)
const order = (i: number) => ({ '--i': i }) as CSSProperties

// Curves over time or size, scaled to the largest value.
export function Chart({
  series,
  x,
  y,
}: {
  series: { name: string; v: number[] }[]
  x: string
  y: string
}) {
  const all = series.flatMap((s) => s.v)
  const key = series.length > 1
  const edge = key ? 356 : 372
  const top = Math.max(...all),
    low = Math.min(0, ...all)
  const at = (v: number[], i: number) => [
    64 + (i / (v.length - 1)) * edge,
    208 - ((v[i] - low) / (top - low || 1)) * 178,
  ]
  // Keep the labels at the right edge from covering each other.
  const names = series.map((s) => wrap(s.name))
  const ends = series.map((s, i) => ({ i, y: at(s.v, s.v.length - 1)[1] + 6 })).sort((a, b) => a.y - b.y)
  ends.forEach((e, i) => {
    if (i) e.y = Math.max(e.y, ends[i - 1].y + 22 * names[ends[i - 1].i].length + 3)
  })
  const last = ends[ends.length - 1]
  const over = last ? Math.max(0, last.y + 22 * names[last.i].length - 236) : 0
  return (
    <Drawing
      box="0 0 580 258"
      label={y + ' against ' + x + '. ' + series.map((s) => s.name + ': ' + s.v.join(', ')).join('. ')}
    >
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M64 ${30 + i * 59.3}H436`} stroke="var(--grid)" strokeWidth="2" />
      ))}
      <path d="M64 24V208H444" fill="none" stroke="var(--ink)" strokeWidth="3" />
      {series.map((s, i) => (
        <g key={s.name}>
          <polyline
            className="rd-draw"
            pathLength="1"
            points={s.v.map((_, k) => at(s.v, k).join(',')).join(' ')}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="9"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <polyline
            className="rd-draw"
            pathLength="1"
            points={s.v.map((_, k) => at(s.v, k).join(',')).join(' ')}
            fill="none"
            stroke={paint(i + 1)}
            strokeWidth="5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </g>
      ))}
      {ends.map((e) =>
        names[e.i].map((s, k) => (
          <g key={e.i + s}>
            {key && !k && (
              <circle
                cx="437"
                cy={e.y - over - 6}
                r="6"
                fill={paint(e.i + 1)}
                stroke={ink}
                strokeWidth="2.5"
              />
            )}
            <text x="450" y={e.y - over + 22 * k} className="plain">
              {s}
            </text>
          </g>
        )),
      )}
      <text x="250" y="244" textAnchor="middle" className="plain">
        {x}
      </text>
      <text transform="translate(36 118) rotate(-90)" textAnchor="middle" className="plain">
        {y}
      </text>
    </Drawing>
  )
}

export function Lanes({ names, sends }: { names: string[]; sends: Send[] }) {
  const gap = 560 / names.length
  const X = (i: number) => gap * (i + 0.5)
  const row = 50,
    height = 62 + sends.length * row + 8
  return (
    <Drawing
      box={`0 0 560 ${height}`}
      label={sends
        .map((s) =>
          s.to === undefined
            ? names[s.from] + ': ' + s.text
            : names[s.from] + ' to ' + names[s.to] + (s.lost ? ', lost: ' : ': ') + s.text,
        )
        .join('. ')}
    >
      {names.map((n, i) => (
        <g key={i}>
          <path
            d={`M${X(i)} 44V${height}`}
            stroke="var(--line)"
            strokeWidth="5"
            strokeDasharray="2 9"
            strokeLinecap="round"
          />
          <rect
            x={X(i) - Math.min(gap - 10, n.length * 12 + 34) / 2}
            y="4"
            width={Math.min(gap - 10, n.length * 12 + 34)}
            height="42"
            rx="12"
            fill={paint(i)}
            stroke={ink}
            strokeWidth="3"
          />
          <text x={X(i)} y="32" textAnchor="middle">
            {n}
          </text>
        </g>
      ))}
      {sends.map((s, i) => {
        const y = 74 + i * row,
          a = X(s.from)
        if (s.to === undefined) {
          const w = Math.max(60, s.text.length * 10.4 + 24)
          const x = Math.min(556 - w / 2, Math.max(4 + w / 2, a))
          return (
            <g key={i} className="rd-pop" style={order(i)}>
              <rect
                x={x - w / 2}
                y={y - 9}
                width={w}
                height="36"
                rx="9"
                fill="var(--bg)"
                stroke="var(--ink)"
                strokeWidth="2.5"
              />
              <text x={x} y={y + 16} textAnchor="middle" className="plain">
                {s.text}
              </text>
            </g>
          )
        }
        const b = X(s.to),
          way = Math.sign(b - a),
          end = s.lost ? a + (b - a) * 0.62 : b - way * 6
        return (
          <g key={i} className="rd-pop" style={order(i)}>
            <path
              d={`M${a + way * 5} ${y + 18}H${end - way * 6}`}
              stroke="var(--ink)"
              strokeWidth="4"
              strokeDasharray={s.lost ? '9 7' : undefined}
            />
            {s.lost ? (
              <path
                d={`M${end - 8} ${y + 10}l16 16m0 -16l-16 16`}
                stroke="#e4473f"
                strokeWidth="6"
                strokeLinecap="round"
              />
            ) : (
              <Arrowhead x={end} y={y + 18} turn={way > 0 ? 0 : 180} fill="var(--ink)" />
            )}
            <text
              x={(a + b) / 2}
              y={y + 7}
              textAnchor="middle"
              className="plain"
              paintOrder="stroke"
              stroke="var(--bg)"
              strokeWidth="6"
            >
              {s.text}
            </text>
          </g>
        )
      })}
    </Drawing>
  )
}

export const Code = ({ lines, hot, caption }: { lines: string[]; hot: number[]; caption: string }) => (
  <figure className="rd-code">
    <ol>
      {lines.map((l, i) => (
        <li key={i} className={hot.includes(i) ? 'hot' : ''}>
          <code>{l || ' '}</code>
        </li>
      ))}
    </ol>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
)

export function Waffle({ groups }: { groups: string[][] }) {
  const cells = groups.flatMap(([, n], i) => Array<number>(+n).fill(i))
  return (
    <div className="rd-waffle">
      <div aria-hidden style={{ '--cols': cells.length > 50 ? 20 : 10 } as CSSProperties}>
        {cells.map((g, i) => (
          <i key={i} className="rd-pop" style={{ background: paint(g), ...order(i / 12) }} />
        ))}
      </div>
      <p>
        {groups.map(([name, n], i) => (
          <span key={name}>
            <i style={{ background: paint(i) }} />
            {name} <b>{n}</b>
          </span>
        ))}
      </p>
    </div>
  )
}

type Placed = { t: Twig; x: number; y: number; kids: Placed[] }
export function Branch({ root }: { root: Twig }) {
  const measure = (t: Twig): number =>
    Math.max(
      Math.max(...wrap(t.name, 11).map((r) => r.length)) * 11 + 38,
      t.kids.reduce((s, k) => s + measure(k), 0),
    )
  const depth = (t: Twig): number => 1 + Math.max(0, ...t.kids.map(depth))
  const total = measure(root)
  const width = Math.max(460, total)
  const place = (t: Twig, left: number, room: number, level: number): Placed => {
    const need = t.kids.reduce((s, k) => s + measure(k), 0)
    let x = left + (room - need) / 2
    const kids = t.kids.map((k) => {
      const w = measure(k)
      x += w
      return place(k, x - w, w, level + 1)
    })
    const middle = kids.length ? (kids[0].x + kids[kids.length - 1].x) / 2 : left + room / 2
    return { t, x: middle, y: 34 + level * 92, kids }
  }
  const tree = place(root, (width - total) / 2, total, 0)
  const speak = (t: Twig): string =>
    t.name + (t.kids.length ? ' leads to ' + t.kids.map((k) => k.name).join(' and ') + '. ' : '. ')
  const all: Placed[] = []
  const collect = (p: Placed) => {
    all.push(p)
    p.kids.forEach(collect)
  }
  collect(tree)
  return (
    <Drawing
      box={`0 0 ${width} ${depth(root) * 92 - 22}`}
      label={all
        .filter((p) => p.kids.length)
        .map((p) => speak(p.t))
        .join('')}
    >
      {all.flatMap((p) =>
        p.kids.map((k, i) => (
          <g key={p.x + '-' + p.y + '-' + i}>
            <path
              d={`M${p.x} ${p.y + 20}C${p.x} ${p.y + 56},${k.x} ${k.y - 56},${k.x} ${k.y - 24}`}
              fill="none"
              stroke="var(--ink)"
              strokeWidth="3.5"
            />
            {k.t.edge && (
              <text
                x={(p.x + k.x) / 2 + (k.x < p.x ? -14 : 14)}
                y={(p.y + k.y) / 2 + 5}
                textAnchor={k.x < p.x ? 'end' : 'start'}
                className="plain"
                paintOrder="stroke"
                stroke="var(--bg)"
                strokeWidth="6"
              >
                {k.t.edge}
              </text>
            )}
          </g>
        )),
      )}
      {all.map((p, i) => {
        const rows = wrap(p.t.name, 11)
        const w = Math.max(...rows.map((r) => r.length)) * 11 + 26,
          h = rows.length * 21 + 18
        return (
          <g key={i} className="rd-pop" style={order(i)}>
            <rect
              x={p.x - w / 2}
              y={p.y - h / 2}
              width={w}
              height={h}
              rx="11"
              fill={paint(Math.round((p.y - 34) / 92))}
              stroke={ink}
              strokeWidth="3"
            />
            <Lines x={p.x} y={p.y} s={p.t.name} limit={11} />
          </g>
        )
      })}
    </Drawing>
  )
}

export function Ruler({ marks, unit, log }: { marks: string[][]; unit: string; log: boolean }) {
  const f = (n: number) => (log ? Math.log10(n) : n)
  const v = marks.map((m) => f(+m[0]))
  const low = Math.min(...v),
    span = Math.max(...v) - low || 1
  const spots = marks.map((m, i) => ({ m, i, x: 70 + ((v[i] - low) / span) * 440 }))
  return (
    <Drawing
      box="0 0 580 196"
      label={marks.map(([n, name]) => name + ' at ' + n + (unit ? ' ' + unit : '')).join(', ')}
    >
      <path d="M40 98H540" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
      {Array.from({ length: 21 }, (_, i) => (
        <path key={i} d={`M${70 + i * 22} 98v${i % 5 ? 7 : 12}`} stroke="var(--ink)" strokeWidth="2.5" />
      ))}
      {spots
        .sort((a, b) => a.x - b.x)
        .map(({ m: [n, name], i, x }, k) => {
          const up = k % 2 === 0
          const size = (+n).toLocaleString('en-US') + ' ' + unit
          const half = Math.max(name.length, size.length) * 5.4
          const mid = Math.min(576 - half, Math.max(4 + half, x))
          return (
            <g key={i} className="rd-pop" style={order(k)}>
              <path d={`M${x} 98V${up ? 64 : 132}`} stroke="var(--ink)" strokeWidth="3" />
              <circle cx={x} cy="98" r="11" fill={paint(i)} stroke={ink} strokeWidth="3" />
              <text x={mid} y={up ? 30 : 154} textAnchor="middle" className="plain">
                {name}
              </text>
              <text x={mid} y={up ? 54 : 178} textAnchor="middle" className="plain soft">
                {size}
              </text>
            </g>
          )
        })}
    </Drawing>
  )
}

export function Strip({ cells, hot, under }: { cells: string[]; hot: number[]; under: string[] }) {
  const names = [...new Set(cells.filter((c) => c !== '-'))]
  return (
    <div className="rd-strip">
      {cells.map((c, i) => (
        <span key={i} className={(c === '-' ? 'free ' : '') + (hot.includes(i) ? 'hot' : '')}>
          <b style={c === '-' ? undefined : { background: paint(names.indexOf(c)) }}>
            {c === '-' ? '' : c}
          </b>
          {under[i] && <small>{under[i]}</small>}
        </span>
      ))}
    </div>
  )
}

export function Runs({
  rows,
  hot,
  steps,
}: {
  rows: { name: string; cells: string[] }[]
  hot: number[]
  steps: boolean
}) {
  const names = [...new Set(rows.flatMap((r) => r.cells).filter((c) => c !== '-'))]
  const n = Math.max(...rows.map((r) => r.cells.length))
  return (
    <div
      className="rd-runs"
      role="img"
      aria-label={rows.map((r) => r.name + ': ' + r.cells.join(' ').replace(/-/g, 'idle')).join('. ')}
      style={{ '--n': n } as CSSProperties}
    >
      {rows.map((r) => (
        <div key={r.name}>
          <strong>{r.name}</strong>
          {Array.from({ length: n }, (_, i) => {
            const c = r.cells[i] ?? '-'
            return (
              <b
                key={i}
                className={(c === '-' ? 'free ' : '') + (hot.includes(i) ? 'hot' : '')}
                style={c === '-' ? undefined : { background: paint(names.indexOf(c)) }}
              >
                {c === '-' ? '' : c}
              </b>
            )
          })}
        </div>
      ))}
      <div className={steps ? 'steps' : 'times'}>
        <strong />
        {Array.from({ length: n + (steps ? 0 : 1) }, (_, i) => (
          <small key={i}>{steps ? i + 1 : i}</small>
        ))}
      </div>
    </div>
  )
}

const rules: Record<string, (a: number, b: number) => number> = {
  AND: (a, b) => a & b,
  OR: (a, b) => a | b,
  XOR: (a, b) => a ^ b,
  NAND: (a, b) => 1 - (a & b),
  NOR: (a, b) => 1 - (a | b),
  NOT: (a) => 1 - a,
}
// The usual symbols, 100 units wide and 80 high. An inverting gate gets a small circle at its tip.
function symbol(kind: string) {
  if (kind === 'NOT') return 'M0 0L86 40L0 80Z'
  if (/AND/.test(kind)) return 'M0 0H56A40 40 0 0 1 56 80H0Z'
  return 'M0 0H26Q74 2 98 40Q74 78 26 80H0Q22 40 0 0Z'
}
export function Gates({
  kinds,
  bits,
  names,
  outs,
}: {
  kinds: string[]
  bits: number[]
  names: string[]
  outs: string[]
}) {
  const wire = (v: number) => (v ? 'var(--accent)' : 'var(--soft)')
  const pin = (i: number) => (bits.length > 1 ? 18 + 44 * i : 40)
  const top = (g: number) => 6 + g * 104
  const out = kinds.map((k) => rules[k](bits[0], bits[1]))
  // Long input names push the drawing to the right.
  const room = Math.max(0, Math.max(...names.map((n) => n.length)) * 14 - 24)
  return (
    <Drawing
      box={`${-room} 0 ${560 + room} ${kinds.length * 104 - 12}`}
      label={kinds.map((k, g) => bits.join(' ' + k + ' ') + ' gives ' + out[g]).join('. ')}
    >
      {bits.map((v, i) => (
        <g key={i} fill="none" stroke={wire(v)} strokeWidth="6">
          {kinds.map((_, g) => (
            <path key={g} d={`M${g ? 128 + i * 32 : 70} ${top(g) + pin(i)}H238`} />
          ))}
          {kinds.length > 1 && (
            <>
              <path d={`M${128 + i * 32} ${top(0) + pin(i)}V${top(kinds.length - 1) + pin(i)}`} />
              <circle cx={128 + i * 32} cy={top(0) + pin(i)} r="5" fill={wire(v)} />
            </>
          )}
        </g>
      ))}
      {bits.map((v, i) => (
        <g key={i}>
          <text x="28" y={top(0) + pin(i) + 7} textAnchor="end" className="plain">
            {names[i]}
          </text>
          <rect
            x="38"
            y={top(0) + pin(i) - 18}
            width="36"
            height="36"
            rx="9"
            fill={v ? paint(2) : 'var(--shade)'}
            stroke={v ? ink : 'var(--soft)'}
            strokeWidth="3"
          />
          <text x="56" y={top(0) + pin(i) + 7} textAnchor="middle" className={v ? '' : 'plain'}>
            {v}
          </text>
        </g>
      ))}
      {kinds.map((k, g) => {
        const flips = /^N/.test(k)
        return (
          <g key={g} transform={`translate(226 ${top(g)})`}>
            <path d="M96 40H196" stroke={wire(out[g])} strokeWidth="6" />
            {k === 'XOR' && (
              <path d="M-12 0Q10 40 -12 80" fill="none" stroke="var(--ink)" strokeWidth="4" />
            )}
            <path d={symbol(k)} fill={paint(1)} stroke={ink} strokeWidth="4" />
            {flips && (
              <circle
                cx={k === 'NOT' ? 95 : 106}
                cy="40"
                r="9"
                fill={paint(1)}
                stroke={ink}
                strokeWidth="4"
              />
            )}
            <text x={k === 'NOT' ? 30 : /AND/.test(k) ? 46 : 52} y="47" textAnchor="middle">
              {k}
            </text>
            <circle
              cx="216"
              cy="40"
              r="24"
              fill={out[g] ? paint(0) : 'var(--shade)'}
              stroke={out[g] ? ink : 'var(--soft)'}
              strokeWidth="4"
            />
            <text x="216" y="47" textAnchor="middle" className={out[g] ? '' : 'plain'}>
              {out[g]}
            </text>
            {outs[g] && (
              <text x="250" y="47" className="plain">
                {outs[g]}
              </text>
            )}
          </g>
        )
      })}
    </Drawing>
  )
}

export function Waves({ rows, hot }: { rows: string[][]; hot: number[] }) {
  const n = rows[0][1].length,
    dx = 456 / n,
    tall = rows.length * 58
  const level: Record<string, number> = { 0: 42, 1: 8, '?': 25 }
  return (
    <Drawing
      box={`0 0 580 ${tall + 22}`}
      label={rows.map(([name, v]) => name + ': ' + [...v].join(' ')).join('. ')}
    >
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          {hot.includes(i) && (
            <rect x={116 + i * dx} y="0" width={dx} height={tall} fill="var(--accent)" opacity=".18" />
          )}
          <path d={`M${116 + i * dx} 0V${tall}`} stroke="var(--grid)" strokeWidth="2" />
          <text x={116 + (i + 0.5) * dx} y={tall + 17} textAnchor="middle" className="soft">
            {i}
          </text>
        </g>
      ))}
      {rows.map(([name, v], r) => {
        const y = r * 58
        const line = [...v]
          .map((c, i) => `${i ? 'L' : 'M'}${116 + i * dx} ${y + level[c]}H${116 + (i + 1) * dx}`)
          .join('')
        return (
          <g key={name}>
            <text x="4" y={y + 32} className="plain">
              {name}
            </text>
            <path d={`${line}V${y + 42}H116Z`} fill={paint(r + 1)} opacity=".45" />
            <path d={line} fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round" />
          </g>
        )
      })}
    </Drawing>
  )
}

export function Links({
  sides,
  joins,
  heads,
  hot,
}: {
  sides: string[][]
  joins: number[][]
  heads: string[]
  hot: number[]
}) {
  const tall = Math.max(...sides.map((s) => s.length)),
    top = heads.length ? 34 : 4
  const Y = (side: number, i: number) => top + (tall - sides[side].length) * 27 + i * 54
  // A box on the right takes the color of whatever leads to it.
  const color = (side: number, i: number) => {
    const j = joins.find((x) => x[side] === i)
    return j ? paint(j[0]) : 'var(--shade)'
  }
  return (
    <Drawing
      box={`0 0 580 ${top + tall * 54 - 6}`}
      label={
        joins.map(([a, b]) => sides[0][a] + ' leads to ' + sides[1][b]).join('. ') ||
        'Nothing is connected'
      }
    >
      {heads.map((h, i) => (
        <text key={h} x={i ? 465 : 115} y="20" textAnchor="middle" className="plain">
          {h}
        </text>
      ))}
      {sides.map((side, s) =>
        side.map((name, i) => {
          const used = joins.some((j) => j[s] === i)
          return (
            <g key={s + name + i}>
              <rect
                x={s ? 352 : 2}
                y={Y(s, i)}
                width="226"
                height="44"
                rx="9"
                fill={color(s, i)}
                stroke={used ? ink : 'var(--soft)'}
                strokeWidth="3"
                strokeDasharray={used ? undefined : '7 6'}
              />
              <text
                x={s ? 465 : 115}
                y={Y(s, i) + 29}
                textAnchor="middle"
                className={used ? '' : 'plain'}
                textLength={name.length > 22 ? 208 : undefined}
                lengthAdjust="spacingAndGlyphs"
              >
                {name}
              </text>
            </g>
          )
        }),
      )}
      {joins.map(([a, b], i) => {
        const y = Y(0, a) + 22,
          v = Y(1, b) + 22
        return (
          <g key={i} className="rd-pop" style={order(i)}>
            <path
              d={`M230 ${y}C288 ${y} 276 ${v} 338 ${v}`}
              fill="none"
              stroke={hot.includes(i) ? 'var(--accent)' : 'var(--ink)'}
              strokeWidth={hot.includes(i) ? 7 : 4}
            />
            <Arrowhead x={349} y={v} turn={0} fill={hot.includes(i) ? 'var(--accent)' : 'var(--ink)'} />
          </g>
        )
      })}
    </Drawing>
  )
}

export function Venn({
  left,
  both,
  right,
  lit,
}: {
  left: string
  both: string
  right: string
  lit: string
}) {
  const a = 'M280 40A100 100 0 1 0 280 200A124 124 0 0 1 280 40Z',
    b = 'M280 40A100 100 0 1 1 280 200A124 124 0 0 0 280 40Z',
    c = 'M280 40A124 124 0 0 1 280 200A124 124 0 0 1 280 40Z'
  const part = (d: string, key: string, i: number) => (
    <path
      d={d}
      fill={lit.includes(key) ? paint(i) : 'var(--shade)'}
      stroke="var(--ink)"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
  )
  const label = (x: number, s: string, key: string, limit: number) => {
    const rows = wrap(s, limit)
    return (
      <text
        x={x}
        y={128 - (rows.length - 1) * 11}
        textAnchor="middle"
        className={lit.includes(key) ? '' : 'plain'}
      >
        {rows.map((r, i) => (
          <tspan key={i} x={x} dy={i ? 22 : 0}>
            {r}
          </tspan>
        ))}
      </text>
    )
  }
  return (
    <Drawing box="10 6 540 230" label={`Two overlapping groups: ${left}, ${both} and ${right}`}>
      {part(a, 'l', 1)}
      {part(b, 'r', 3)}
      {part(c, 'b', 0)}
      {label(184, left, 'l', 10)}
      {label(280, both, 'b', 7)}
      {label(376, right, 'r', 10)}
    </Drawing>
  )
}

export function Columns(p: { bars: string[][]; unit: string; say: string; top?: number }) {
  const { bars, unit, say } = p
  const top = Math.max(p.top ?? 0, ...bars.map((b) => +b[1])) || 1,
    gap = 500 / bars.length,
    wide = Math.min(92, gap * 0.62)
  const amount = (v: number) => {
    const n = v.toLocaleString('en-US')
    return unit === '$' ? '$' + n : /^[%¢k×]$/.test(unit) ? n + unit : unit ? `${n} ${unit}` : n
  }
  return (
    <>
      <Drawing box="0 0 560 216" label={bars.map(([n, v]) => `${n}: ${amount(+v)}`).join(', ')}>
        <path d="M22 168h516" stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round" />
        {bars.map(([name, value], i) => {
          const h = Math.max(5, (+value / top) * 126),
            x = 30 + gap * (i + 0.5)
          const rows = wrap(name, Math.max(7, Math.round(gap / 11)))
          return (
            <g key={i}>
              <rect
                className="rd-column"
                x={x - wide / 2}
                y={168 - h}
                width={wide}
                height={h}
                rx={Math.min(8, h / 2)}
                fill={paint(bars.length > 4 ? 0 : i)}
                stroke="var(--ink)"
                strokeWidth="3"
              />
              <text x={x} y={158 - h} textAnchor="middle" className="plain">
                {amount(+value)}
              </text>
              <text x={x} y="192" textAnchor="middle" className="plain">
                {rows.map((r, k) => (
                  <tspan key={k} x={x} dy={k ? 20 : 0}>
                    {r}
                  </tspan>
                ))}
              </text>
            </g>
          )
        })}
      </Drawing>
      {say && <small className="rd-say">{say}</small>}
    </>
  )
}

// Three circles on the corners of a triangle. The curved triangle in the middle belongs to all of them.
export function Trio({ names, both }: { names: string[]; both: string }) {
  const r = 104,
    d = 118,
    mid = [280, 178]
  const spots = [-150, -30, 90].map((deg) => {
    const t = (deg * Math.PI) / 180
    return [mid[0] + (d / Math.sqrt(3)) * Math.cos(t), mid[1] + (d / Math.sqrt(3)) * Math.sin(t)]
  })
  // Where two circles meet inside the third one
  const deep = Math.sqrt(r * r - (d * d) / 4) - (d * Math.sqrt(3)) / 6
  const corners = [90, 210, 330].map((deg) => {
    const t = (deg * Math.PI) / 180
    return `${mid[0] + deep * Math.cos(t)} ${mid[1] + deep * Math.sin(t)}`
  })
  const arc = `A${r} ${r} 0 0 1 `
  const text = (x: number, y: number, s: string, limit: number, look = 'plain') => {
    const rows = wrap(s, limit)
    return (
      <text key={s} x={x} y={y - (rows.length - 1) * 11} textAnchor="middle" className={look}>
        {rows.map((row, i) => (
          <tspan key={i} x={x} dy={i ? 22 : 0}>
            {row}
          </tspan>
        ))}
      </text>
    )
  }
  return (
    <Drawing box="40 34 480 326" label={`Three overlapping circles: ${names.join(', ')}. All: ${both}`}>
      {spots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={paint(i + 1)} opacity="0.35" />
      ))}
      {spots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="none" stroke="var(--ink)" strokeWidth="3.5" />
      ))}
      <path
        d={`M${corners[0]}${arc}${corners[1]}${arc}${corners[2]}${arc}${corners[0]}Z`}
        fill={paint(0)}
        stroke="var(--ink)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {text(178, 122, names[0], 9)}
      {text(382, 122, names[1], 9)}
      {text(280, 304, names[2], 12)}
      {text(mid[0], mid[1] + 6, both, 8, '')}
    </Drawing>
  )
}

// Circles, triangles, squares and an outlined question mark for a new point.
export function Cloud({
  dots,
  lines,
  x,
  y,
}: {
  dots: string[][]
  lines: number[][]
  x: string
  y: string
}) {
  const X = (n: number) => 62 + n * 44,
    Y = (n: number) => 226 - n * 21
  const kinds = [...new Set(dots.map((d) => d[2] ?? 'a').filter((k) => k !== '?'))].sort()
  return (
    <Drawing
      box="0 0 560 266"
      label={`${dots.length} points, ${x || 'left to right'} against ${y || 'bottom to top'}`}
    >
      <rect x="54" y="8" width="452" height="226" rx="14" fill="var(--shade)" />
      {[2, 4, 6, 8].map((n) => (
        <path
          key={n}
          d={`M${X(n)} 8v226M54 ${Y(n)}h452`}
          stroke="var(--grid)"
          strokeWidth="2"
          fill="none"
        />
      ))}
      {lines.map(([a, b, c, d], i) => (
        <path
          key={i}
          className="rd-draw"
          pathLength="1"
          d={`M${X(a)} ${Y(b)}L${X(c)} ${Y(d)}`}
          stroke={i ? '#e4473f' : 'var(--accent)'}
          strokeWidth="5"
          strokeLinecap="round"
        />
      ))}
      {dots.map(([a, b, k = 'a', name], i) => {
        const u = X(+a),
          v = Y(+b),
          n = kinds.indexOf(k)
        const look = { fill: paint(n + 1), stroke: ink, strokeWidth: 3 }
        return (
          <g key={i} className="rd-pop" style={order(i / 2)}>
            {k === '?' ? (
              <>
                <circle cx={u} cy={v} r="15" fill="var(--bg)" stroke="var(--ink)" strokeWidth="3" />
                <text x={u} y={v + 7} textAnchor="middle" className="plain">
                  ?
                </text>
              </>
            ) : n === 0 ? (
              <circle cx={u} cy={v} r="10" {...look} />
            ) : n === 1 ? (
              <path d={`M${u} ${v - 12}l12 21h-24Z`} strokeLinejoin="round" {...look} fill={paint(3)} />
            ) : (
              <rect x={u - 9} y={v - 9} width="18" height="18" rx="3" {...look} fill={paint(2)} />
            )}
            {name && (
              <text x={u} y={v - 17} textAnchor="middle" className="plain">
                {name.replaceAll('_', ' ')}
              </text>
            )}
          </g>
        )
      })}
      <text x="280" y="259" textAnchor="middle" className="plain">
        {x}
      </text>
      <text transform="translate(38 120) rotate(-90)" textAnchor="middle" className="plain">
        {y}
      </text>
    </Drawing>
  )
}
