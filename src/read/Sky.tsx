import type { Art } from './model'
import type { BandRow, LogRow, Shelf, Stop } from './sky'
import { Inline } from './Text'
import './sky.css'

type Of<K extends string> = { a: Extract<Art, { art: K }> }
const Say = ({ say }: { say?: string }) =>
  say ? (
    <figcaption>
      <Inline text={say} />
    </figcaption>
  ) : null
// The same letter always gets the same color.
export const toneOf = (s: string) => {
  const c = s.toLowerCase().charCodeAt(0)
  return ((c >= 97 ? c - 97 : c - 48) + 8) % 8
}

export function LogView({ rows, label }: { rows: LogRow[]; label?: string }) {
  return (
    <div className="sk-logs" role={label ? 'img' : undefined} aria-label={label}>
      {rows.map((r, i) => {
        let n = r.first
        return (
          <div className="sk-log" key={i}>
            {r.name && <b>{r.name}</b>}
            <ol>
              {r.cells.map((c, k) => {
                if (c.how === 'seal') return <li key={k} className="seal" aria-hidden />
                const at = n++,
                  marks = r.marks.filter((m) => m.at === at)
                return (
                  <li key={k} data-tone={toneOf(c.tone || 'a')} className={c.how || undefined}>
                    {marks.map((m, j) => (
                      <em key={j} style={{ '--up': j } as React.CSSProperties}>
                        {m.say}
                      </em>
                    ))}
                    <span>{c.text}</span>
                    <small>{at}</small>
                  </li>
                )
              })}
              {r.marks
                .filter((m) => m.at === n)
                .map((m, j) => (
                  <li key={'end' + j} className="end">
                    <em>{m.say}</em>
                  </li>
                ))}
            </ol>
          </div>
        )
      })}
    </div>
  )
}
export const Logs = ({ a }: Of<'logs'>) => (
  <figure className="sk-figure">
    <LogView rows={a.rows} />
    <Say say={a.say} />
  </figure>
)

export function BandView({
  rows,
  end,
  ticks,
  marks = [],
}: {
  rows: BandRow[]
  end: number
  ticks: [number, string][]
  marks?: [number, string][]
}) {
  const at = (x: number) => (100 * x) / end + '%'
  return (
    <div className="sk-bands">
      {rows.map((r, i) => (
        <div key={i} className="sk-row">
          <b>{r.name}</b>
          <div>
            {r.bands.map((b, k) => (
              <span
                key={k}
                className={b.how || undefined}
                data-tone={i % 6}
                style={{ left: at(b.from), width: `calc(${at(b.to - b.from)} - 3px)` }}
              >
                {b.say}
              </span>
            ))}
            {marks.map(([x], k) => (
              <i key={k} style={{ left: at(x) }} />
            ))}
          </div>
        </div>
      ))}
      <div className="sk-row scale">
        <b />
        <div>
          {ticks.map(([x, say], i) => (
            <small key={i} className={x > end * 0.94 ? 'last' : undefined} style={{ left: at(x) }}>
              {say}
            </small>
          ))}
          {marks.map(([x, say], i) => (
            <small key={'m' + i} className="mark" style={{ left: at(x) }}>
              {say}
            </small>
          ))}
        </div>
      </div>
    </div>
  )
}
export const Bands = ({ a }: Of<'bands'>) => (
  <figure className="sk-figure">
    <BandView rows={a.rows} end={a.end} ticks={a.ticks} marks={a.marks} />
    <Say say={a.say} />
  </figure>
)

export function RackView({ racks }: { racks: Shelf[] }) {
  return (
    <div className="sk-racks">
      {racks.map((r, i) => (
        <div key={i} className={r.off ? 'rack off' : 'rack'}>
          <b>{r.name}</b>
          {r.boxes.map((b, k) => (
            <div key={k} className={b.off ? 'box off' : 'box'}>
              {b.name && <small>{b.name}</small>}
              <span>
                {b.items.map((x, j) => (
                  <i
                    key={j}
                    data-tone={toneOf(x)}
                    className={x.endsWith('*') ? 'hot' : x[0] === '-' ? 'none' : undefined}
                  >
                    {x[0] === '-' ? '' : x.replace('*', '')}
                  </i>
                ))}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
export const Racks = ({ a }: Of<'racks'>) => (
  <figure className="sk-figure">
    <RackView racks={a.racks} />
    <Say say={a.say} />
  </figure>
)

const around = (at: number, r: number): [number, number] => {
  const turn = (at / 100) * 2 * Math.PI - Math.PI / 2
  return [Math.cos(turn) * r, Math.sin(turn) * r]
}
// An arc in the direction of the clock
export const arc = (from: number, to: number, r: number) => {
  const long = (to - from + 100) % 100,
    [x1, y1] = around(from, r),
    [x2, y2] = around(to, r)
  return `M${x1} ${y1}A${r} ${r} 0 ${long > 50 ? 1 : 0} 1 ${x2} ${y2}`
}
export function RingView({ stops, keys, say }: { stops: Stop[]; keys: Stop[]; say?: string }) {
  const sorted = [...stops].sort((a, b) => a.at - b.at)
  return (
    <svg className="sk-ring" viewBox="-190 -132 380 264" role="img" aria-label={say || 'A ring'}>
      <circle r="82" className="track" />
      {sorted.map((s, i) => {
        const before = sorted.at(i - 1)!
        return (
          <path
            key={s.name + s.at}
            className="part"
            data-tone={toneOf(s.name)}
            d={arc(before.at + 0.6, sorted.length > 1 ? s.at - 0.6 : s.at + 98.8, 82)}
          />
        )
      })}
      {keys.map((k) => {
        const [x, y] = around(k.at, 82),
          [tx, ty] = around(k.at, 46)
        return (
          <g key={k.name} className={k.hot ? 'key hot' : 'key'}>
            <path d={`M${tx * 1.28} ${ty * 1.28}L${x * 0.9} ${y * 0.9}`} />
            <circle cx={x} cy={y} r="5.5" />
            <text x={tx} y={ty + 5}>
              {k.name}
            </text>
          </g>
        )
      })}
      {stops.map((s) => {
        const [x, y] = around(s.at, 82),
          [tx, ty] = around(s.at, 104)
        return (
          <g key={s.name + s.at} className={s.off ? 'stop off' : s.hot ? 'stop hot' : 'stop'}>
            <circle cx={x} cy={y} r={s.hot ? 13 : 10} data-tone={toneOf(s.name)} />
            <text x={tx * 1.02} y={ty + 5} textAnchor={tx > 14 ? 'start' : tx < -14 ? 'end' : 'middle'}>
              {s.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
export const Ring = ({ a }: Of<'ring'>) => (
  <figure className="sk-figure">
    <RingView stops={a.stops} keys={a.keys} say={a.say} />
    <Say say={a.say} />
  </figure>
)
