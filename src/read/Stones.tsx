import type { CSSProperties, ReactNode } from 'react'
import type { Art } from './model'
import { glows, gridOf, roofAt, tones, type Grid, type Side, type Team } from './stones'
import './stones.css'

// Pictures for the GPU course: walls made of stones, crews, trolleys, chips, the roof over a kernel, and
// tables that are multiplied. The simulators use them as well.
type Of<K extends Art['art']> = Extract<Art, { art: K }>
export function Wall(p: {
  g: Grid
  label: string
  blocks?: [number, number]
  hot?: number[]
  // One name for each block
  names?: ReactNode[]
  gap?: number
  most?: number
}) {
  const { wide, high, cells } = p.g,
    gap = p.gap ?? (wide > 80 ? 0 : 0.06),
    w = 1 - 2 * gap,
    by = new Map<string | null, string>()
  const [bw, bh] = p.blocks ?? [wide, high],
    across = Math.ceil(wide / bw),
    of = (x: number, y: number) => Math.floor(y / bh) * across + Math.floor(x / bw)
  cells.forEach((c, i) => {
    const x = i % wide,
      y = Math.floor(i / wide),
      key = c && p.hot?.length && !p.hot.includes(of(x, y)) ? c + ' dim' : c
    by.set(key, (by.get(key) ?? '') + `M${x + gap} ${y + gap}h${w}v${w}h${-w}z`)
  })
  const thick = wide / 150,
    line = Math.min(thick, Math.min(bw, bh) / 14)
  return (
    <svg
      className="sn-wall"
      viewBox={`${-thick} ${-thick} ${wide + 2 * thick} ${high + 2 * thick}`}
      role="img"
      aria-label={p.label}
      style={{ maxWidth: p.most, '--thick': thick, '--rule': line } as CSSProperties}
    >
      <rect className="mortar" width={wide} height={high} />
      {[...by].map(([c, d]) => (
        <path
          key={c}
          d={d}
          className={c === null ? 'open' : c.endsWith('dim') ? 'dim' : undefined}
          style={c ? { fill: c.slice(0, 7) } : undefined}
        />
      ))}
      {p.blocks &&
        Array.from({ length: across * Math.ceil(high / bh) }, (_, i) => {
          const x = (i % across) * bw,
            y = Math.floor(i / across) * bh
          return (
            <g key={i}>
              <rect
                className={'block' + (p.hot?.includes(i) ? ' hot' : '')}
                {...{ x, y }}
                width={bw}
                height={bh}
              />
              {p.names && (
                <text x={x + bw / 2} y={y + bh / 2} style={{ fontSize: Math.min(bw, bh) * 0.42 }}>
                  {p.names[i]}
                </text>
              )}
            </g>
          )
        })}
    </svg>
  )
}

// One line of people. Whoever has nothing to do is only an outline.
export const Lanes = (p: { on: readonly number[]; wide: number; tone?: string; label?: string }) => {
  const busy = new Set(p.on)
  return (
    <span
      className="sn-lanes"
      role="img"
      aria-label={p.label ?? `${busy.size} of ${p.wide} busy`}
      style={{ '--wide': p.wide, '--tone': tones[p.tone ?? 'blue'] ?? p.tone } as CSSProperties}
    >
      {Array.from({ length: p.wide }, (_, i) => (
        <i key={i} className={busy.has(i) ? 'on' : undefined} />
      ))}
    </span>
  )
}
export const Crew = ({ rows, wide }: { rows: Team[]; wide: number }) => (
  <ol className="sn-crew">
    {rows.map((r, i) => (
      <li key={i}>
        <span>{r.name}</span>
        <Lanes on={r.on} wide={wide} tone={r.tone} />
        <small>{r.say}</small>
      </li>
    ))}
  </ol>
)
// A trolley has four trays with eight stones each.
export const Trolley = (p: { on: readonly number[]; tone?: string; name?: string }) => {
  const used = new Set(p.on)
  return (
    <span
      className="sn-trolley"
      role="img"
      aria-label={`${p.name ? p.name + ': ' : ''}${used.size} of 32 stones used`}
      style={{ '--tone': tones[p.tone ?? 'coral'] ?? p.tone } as CSSProperties}
    >
      {[0, 1, 2, 3].map((t) => (
        <b key={t}>
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} className={used.has(t * 8 + i) ? 'on' : undefined} />
          ))}
        </b>
      ))}
    </span>
  )
}

const Under = ({ children, say }: { children: ReactNode; say: string }) => (
  <figure className="sn-art">
    {children}
    {say && <figcaption>{say}</figcaption>}
  </figure>
)
const titles: Record<string, string> = { fish: 'A fish', sun: 'The sun over the sea', bird: 'A bird' }
export const MosaicArt = ({ a }: { a: Of<'mosaic'> }) => (
  <Under say={a.say}>
    <div className="sn-row">
      {a.walls.map((m, i) => (
        <div key={i}>
          <Wall
            g={gridOf(m)}
            blocks={m.blocks}
            hot={m.hot}
            label={`${titles[m.motif] ?? 'A pattern'} made of ${m.wide} by ${m.high} stones${m.laid < 100 ? `, ${m.laid}% laid` : ''}`}
          />
          {a.names[i] && <span>{a.names[i]}</span>}
        </div>
      ))}
    </div>
  </Under>
)
export const CrewArt = ({ a }: { a: Of<'crew'> }) => (
  <Under say={a.say}>
    <Crew rows={a.rows} wide={a.wide} />
  </Under>
)
export const TrolleyArt = ({ a }: { a: Of<'trolley'> }) => (
  <Under say={a.say}>
    <ol className="sn-trolleys">
      {a.rows.map((r, i) => (
        <li key={i}>
          <span>{r.name}</span>
          <Trolley on={r.on} tone={r.tone === 'blue' ? 'coral' : r.tone} name={r.name} />
          <small>{r.say}</small>
        </li>
      ))}
    </ol>
  </Under>
)

// Where the area of a chip goes: a few large rooms, or many small ones
const parts = {
  cpu: { cores: 4, look: 26, lanes: 4, cache: 40, name: 'CPU' },
  gpu: { cores: 12, look: 7, lanes: 16, cache: 9, name: 'GPU' },
}
export const DieArt = ({ a }: { a: Of<'die'> }) => (
  <Under say={a.say}>
    <div className="sn-row">
      {a.kinds.map((k) => {
        const p = parts[k],
          across = k === 'cpu' ? 2 : 4,
          down = p.cores / across,
          w = 184 / across,
          h = (150 - p.cache) / down
        return (
          <div key={k}>
            <svg
              className="sn-die"
              viewBox="0 0 200 166"
              role="img"
              aria-label={`The area of a ${p.name}`}
            >
              <rect className="body" x="2" y="2" width="196" height="162" rx="8" />
              {Array.from({ length: p.cores }, (_, i) => {
                const x = 8 + (i % across) * w,
                  y = 8 + Math.floor(i / across) * h,
                  side = Math.sqrt(p.lanes),
                  top = y + 2 + p.look,
                  iw = (w - 4) / side,
                  ih = (h - 6 - p.look) / side
                return (
                  <g key={i}>
                    <rect
                      className="look"
                      {...{ x: x + 2, y: y + 2 }}
                      width={w - 4}
                      height={p.look}
                      rx="2"
                    />
                    {Array.from({ length: p.lanes }, (_, j) => (
                      <rect
                        key={j}
                        className="sum"
                        x={x + 2 + (j % side) * iw + 0.8}
                        y={top + 1 + Math.floor(j / side) * ih + 0.8}
                        width={iw - 1.6}
                        height={ih - 1.6}
                        rx="1.5"
                      />
                    ))}
                  </g>
                )
              })}
              <rect className="cache" x="10" y={158 - p.cache} width="180" height={p.cache - 1} rx="2" />
            </svg>
            <span>{p.name}</span>
          </div>
        )
      })}
    </div>
    <ul className="sn-key">
      <li className="sum">Does the sums</li>
      <li className="look">Decides what comes next</li>
      <li className="cache">Keeps things close (cache)</li>
    </ul>
  </Under>
)

// The roofline: how quick a kernel can be, depending on how much it calculates for each byte it fetches.
export function Roof(p: {
  peak: number
  wide: number
  dots: { name: string; per: number; at?: number; hot?: boolean }[]
  label: string
}) {
  // Powers of two from 1/8 to 256 on both axes
  const [l, r, t, b] = [52, 420, 16, 196],
    x = (n: number) => l + ((Math.log2(n) + 4) / 12) * (r - l),
    low = p.wide / 16,
    y = (n: number) => b - (Math.log(n / low) / Math.log((p.peak * 1.6) / low)) * (b - t),
    bend = p.peak / p.wide,
    say = (n: number) => (n < 1 ? '1/' + 1 / n : String(n))
  const tall = (n: number) => (n >= 1000 ? +(n / 1000).toPrecision(3) + ' T' : +n.toPrecision(3) + ' G')
  return (
    <svg className="sn-roof" viewBox="0 0 440 236" role="img" aria-label={p.label}>
      {[0.25, 1, 4, 16, 64].map((n) => (
        <g key={n}>
          <path className="rule" d={`M${x(n)} ${t}V${b}`} />
          <text x={x(n)} y={b + 17}>
            {say(n)}
          </text>
        </g>
      ))}
      <path
        className="under"
        d={`M${x(1 / 16)} ${y(p.wide / 16)}L${x(bend)} ${y(p.peak)}H${r}V${b}H${l}Z`}
      />
      <path className="line" d={`M${x(1 / 16)} ${y(p.wide / 16)}L${x(bend)} ${y(p.peak)}H${r}`} />
      <text className="top" x={r - 4} y={y(p.peak) - 13}>
        {tall(p.peak)} sums per second
      </text>
      <text x={(l + r) / 2} y={232}>
        Sums for each byte that’s fetched
      </text>
      {p.dots.map((d) => {
        const v = Math.max(low, d.at ?? roofAt(p.peak, p.wide, d.per))
        return (
          <g key={d.name} className={d.hot ? 'dot hot' : 'dot'}>
            <path d={`M${x(d.per)} ${y(v)}V${y(roofAt(p.peak, p.wide, d.per))}`} />
            <circle cx={x(d.per)} cy={y(v)} r="6.5" />
            <text
              x={x(d.per) + (d.per > 20 ? -11 : 11)}
              y={y(v) + (d.per > 20 ? 20 : 15)}
              textAnchor={d.per > 20 ? 'end' : 'start'}
            >
              {d.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
export const RoofArt = ({ a }: { a: Of<'roof'> }) => (
  <Under say={a.say}>
    <Roof
      peak={a.peak}
      wide={a.wide}
      dots={a.dots}
      label={`The roof: ${a.wide} GB per second and ${a.peak} billion sums per second. ${a.dots.map((d) => `${d.name}: ${d.per} sums per byte`).join(', ')}`}
    />
  </Under>
)

// Tables of numbers next to each other, with rows, columns or tiles that glow
export const Table = ({ s, cells }: { s: Side; cells?: (string | number)[] }) => (
  <svg
    className="sn-table"
    viewBox={`-1 -1 ${s.cols * 20 + 2} ${s.rows * 20 + 2}`}
    role="img"
    aria-label={`${s.name}: ${s.rows} rows, ${s.cols} columns${s.hot.length ? `, ${s.hot.join(' and ')} marked` : ''}`}
    style={{ '--cols': s.cols } as CSSProperties}
  >
    {Array.from({ length: s.rows * s.cols }, (_, i) => {
      const x = i % s.cols,
        y = Math.floor(i / s.cols)
      return (
        <g key={i}>
          <rect
            className={glows(s.hot, y, x) ? 'hot' : undefined}
            x={x * 20 + 1}
            y={y * 20 + 1}
            width="18"
            height="18"
            rx="3"
          />
          {cells?.[i] !== undefined && (
            <text x={x * 20 + 10} y={y * 20 + 14}>
              {cells[i]}
            </text>
          )}
        </g>
      )
    })}
  </svg>
)
export const TablesArt = ({ a }: { a: Of<'tables'> }) => (
  <Under say={a.say}>
    <div className="sn-tables">
      {a.sides.map((s, i) => (
        <div key={i}>
          {i > 0 && <b>{a.signs[i - 1] ?? ''}</b>}
          <span style={{ '--cols': s.cols } as CSSProperties}>
            <Table s={s} cells={s.cells} />
            <small>{s.name}</small>
          </span>
        </div>
      ))}
    </div>
  </Under>
)
