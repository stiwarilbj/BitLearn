import type { Art } from './model'
import { cities, land, spot, world, type City } from './world'
import './net.css'

// Drawings of networks: the world and its cables, messages, addresses and what loads when.
type Of<K extends string> = { a: Extract<Art, { art: K }> }

export const Land = () => (
  <g className="nw-land">
    {land.map(([x, y]) => (
      <circle key={x + '-' + y} cx={x} cy={y} r="2.5" />
    ))}
  </g>
)
export const at = (c: City) => spot(cities[c][0], cities[c][1])
// A line between two cities, bent toward the nearer pole as on a real map
export function bow(a: City, b: City, high = 0.22) {
  const [[p, q], [r, s]] = [at(a), at(b)]
  const south = q > 160 && s > 160 ? 1 : -1
  return `M${p} ${q}Q${(p + r) / 2} ${(q + s) / 2 + south * high * Math.hypot(r - p, s - q)} ${r} ${s}`
}
export const middle = (a: City, b: City, high = 0.22): [number, number] => {
  const [[p, q], [r, s]] = [at(a), at(b)]
  const south = q > 160 && s > 160 ? 1 : -1
  return [(p + r) / 2, (q + s) / 2 + (south * high * Math.hypot(r - p, s - q)) / 2]
}
export function Atlas({ a }: Of<'atlas'>) {
  const put = ([x, y]: readonly [number, number]) => ({
    left: (100 * x) / world.w + '%',
    top: (100 * y) / world.h + '%',
  })
  return (
    <div className="rd-atlas">
      <svg viewBox={`0 0 ${world.w} ${world.h}`} aria-hidden>
        <Land />
        {a.lines.map((l) => (
          <path key={l.from + l.to} className={l.cut ? 'cable cut' : 'cable'} d={bow(l.from, l.to)} />
        ))}
        {a.dots.map((c) => (
          <circle key={c} className="city" cx={at(c)[0]} cy={at(c)[1]} r="6" />
        ))}
      </svg>
      {a.dots.map((c) => (
        <span
          key={c}
          style={put(at(c))}
          className={at(c)[0] > 540 ? 'left' : c === 'London' ? 'over' : undefined}
        >
          {c}
        </span>
      ))}
      {a.lines.map(
        (l) =>
          l.say && (
            <b
              key={l.from + l.to}
              className={l.cut ? 'cut' : undefined}
              style={put(middle(l.from, l.to))}
            >
              {l.say}
            </b>
          ),
      )}
    </div>
  )
}

export function Letter({ a }: Of<'letter'>) {
  return (
    <div className="rd-letter">
      {a.sheets.map((s, k) => (
        <figure key={k}>
          <figcaption>{s.name}</figcaption>
          <div>
            {s.lines.map(([kind, text], i) => {
              const [, key, rest] = (kind === 'head' && text.match(/^([^:]+:)(.*)$/)) || []
              return (
                <code key={i} className={kind}>
                  {key ? (
                    <>
                      <b>{key}</b>
                      {rest}
                    </>
                  ) : (
                    text || <i>an empty line</i>
                  )}
                </code>
              )
            })}
          </div>
        </figure>
      ))}
    </div>
  )
}

export function Nest({ a }: Of<'nest'>) {
  const layer = (i: number) => {
    const [name, say] = a.layers[i]
    return (
      <div className={i === a.hot ? 'hot' : undefined} data-tone={i % 5}>
        <p>
          <b>{name}</b>
          {say && <span>{say}</span>}
        </p>
        {i + 1 < a.layers.length && layer(i + 1)}
      </div>
    )
  }
  return <div className="rd-nest">{layer(0)}</div>
}

export function Cascade({ a }: Of<'cascade'>) {
  const end = Math.max(...a.rows.map((r) => r.at + r.long), ...a.marks.map((m) => +m[1])) * 1.02
  const share = (v: number) => (100 * v) / end + '%'
  return (
    <div className="rd-cascade">
      <div className="rows">
        {a.rows.map((r) => (
          <div key={r.name}>
            <span>{r.name}</span>
            <div>
              <i
                className={r.hot ? 'hot' : undefined}
                style={{ left: share(r.at), width: share(r.long) }}
              />
            </div>
          </div>
        ))}
        {a.marks.length > 0 && (
          <div className="marks">
            <span />
            <div>
              {a.marks.map(([name, ms], k) => (
                <u
                  key={name}
                  style={{ left: share(+ms) }}
                  className={(+ms > end * 0.6 ? 'back' : '') + (k ? ' next' : '')}
                >
                  <em>
                    {name} <b>{(+ms).toLocaleString('en-US')} ms</b>
                  </em>
                </u>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function Bits({ a }: Of<'bits'>) {
  return (
    <div className="rd-bits">
      <div>
        {a.address.map((n, k) => (
          <figure key={k}>
            <p>
              {[...n.toString(2).padStart(8, '0')].map((b, i) => (
                <i key={i} className={k * 8 + i < a.front ? 'front' : 'back'}>
                  {b}
                </i>
              ))}
            </p>
            <figcaption>{n}</figcaption>
          </figure>
        ))}
      </div>
      <p className="who">
        {a.front > 0 && (
          <span className="front">
            {a.names[0]}, {a.front} bits
          </span>
        )}
        {a.front < 32 && (
          <span className="back">
            {a.names[1]}, {32 - a.front} bits
          </span>
        )}
      </p>
    </div>
  )
}
