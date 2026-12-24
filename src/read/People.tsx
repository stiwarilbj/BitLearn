import type { Art } from './model'
import './people.css'

// Drawings of people: what they see, how they react, and where their work goes wrong.
type Of<K extends string> = { a: Extract<Art, { art: K }> }

// Letters around a cross. The farther from the center, the bigger they must be to be read.
export function Glimpse({ a }: Of<'glimpse'>) {
  let k = 0
  const next = () => a.letters[k++ % a.letters.length]
  return (
    <svg className="rd-svg rd-glimpse" viewBox="0 0 640 300" aria-hidden>
      {[52, 98, 146].map((r) => (
        <ellipse key={r} cx="320" cy="150" rx={r * 1.9} ry={r} />
      ))}
      {[
        [10, 26, 12],
        [10, 74, 26],
        [12, 122, 44],
      ].map(([n, r, size]) =>
        Array.from({ length: n }, (_, i) => {
          const t = (i / n) * 2 * Math.PI + r
          return (
            <text
              key={r + '-' + i}
              x={320 + r * 1.9 * Math.cos(t)}
              y={150 + r * Math.sin(t) + size * 0.34}
              textAnchor="middle"
              style={{ fontSize: size }}
            >
              {next()}
            </text>
          )
        }),
      )}
      <path d="M312 150H328M320 142V158" />
    </svg>
  )
}

// From the eye to the finger, with the time that each part takes
export function React({ a }: Of<'react'>) {
  const wide = 600 / a.parts.length
  const total = a.parts.reduce((s, p) => s + (parseFloat(p[1]) || 0), 0)
  return (
    <svg className="rd-svg rd-react" viewBox="0 0 640 214" aria-hidden>
      {a.parts.map(([name, ms, what], i) => {
        const x = 20 + wide * (i + 0.5)
        return (
          <g key={name} transform={`translate(${x} 0)`}>
            {i > 0 && <path className="way" d={`M${-wide + 48} 62H-52M-62 54L-52 62L-62 70`} />}
            <circle cy="62" r="42" fill={['#9fc3ff', '#cbb5ff', '#ffcf4a', '#7fe5b4'][i % 4]} />
            <text y="59" textAnchor="middle" children={ms} />
            <text className="tiny" y="79" textAnchor="middle" children="ms" />
            <text className="plain" y="130" textAnchor="middle" children={name} />
            <text className="soft" y="154" textAnchor="middle" children={what} />
          </g>
        )
      })}
      <path className="way" d="M24 170V180H616V170" />
      <text className="plain" x="320" y="207" textAnchor="middle">
        {total} ms altogether
      </text>
    </svg>
  )
}

// Slices with holes. An arrow gets as far as the holes line up.
export function Slices({ a }: Of<'slices'>) {
  const n = a.names.length,
    step = 480 / n
  const end = a.stop < 0 ? 610 : 96 + a.stop * step + 6
  return (
    <svg className="rd-svg rd-slices" viewBox="0 0 640 250" aria-hidden>
      {a.names.map((name, i) => {
        const x = 90 + i * step,
          low = i === a.stop
        return (
          <g key={name}>
            <path
              className="slice"
              d={`M${x} 34L${x + 58} 14V176L${x} 200Z`}
              fill={['#ffdc77', '#ffcf4a', '#ffc233', '#ffd873'][i % 4]}
            />
            {[
              [18, 62, 7],
              [40, 52, 6],
              [36, 150, 8],
              [16, 168, 6],
            ].map(([dx, y, r], k) => (
              <ellipse
                key={k}
                className="hole"
                cx={x + dx}
                cy={y + ((i * 13 + k * 7) % 11) - 5}
                rx={r * 0.7}
                ry={r}
              />
            ))}
            <ellipse className="hole" cx={x + 29} cy={low ? 136 : 106} rx="9" ry="13" />
            <text className="plain" x={x + 30} y={i % 2 && n > 3 ? 244 : 224} textAnchor="middle">
              {name}
            </text>
          </g>
        )
      })}
      <path className={'arrow' + (a.stop < 0 ? ' bad' : '')} d={`M14 106H${end}`} />
      <path
        className={'arrow' + (a.stop < 0 ? ' bad' : '')}
        d={a.stop < 0 ? `M${end - 16} 92L${end} 106L${end - 16} 120` : `M${end} 90V122`}
      />
    </svg>
  )
}

// Two bell curves and a line between them
export function Hills({ a }: Of<'hills'>) {
  const [from, to] = [30, 610],
    x = (v: number) => from + (v / 10) * (to - from)
  const curve = (at: number, wide: number, cut?: [number, number]) => {
    const pts = []
    const [lo, hi] = cut ?? [0, 10]
    for (let v = lo; v <= hi + 1e-9; v += 0.1)
      pts.push(`${x(v).toFixed(1)} ${(170 - 128 * Math.exp(-(((v - at) / wide) ** 2) / 2)).toFixed(1)}`)
    return 'M' + pts.join('L') + (cut ? `L${x(hi)} 170L${x(lo)} 170Z` : '')
  }
  const [one, two] = a.hills
  return (
    <svg className="rd-svg rd-hills" viewBox="0 0 640 226" aria-hidden>
      <path className="one" d={curve(one.at, one.wide)} />
      <path className="two" d={curve(two.at, two.wide)} />
      {a.cut !== undefined && (
        <>
          <path className="one wrong" d={curve(one.at, one.wide, [a.cut, 10])} />
          <path className="two wrong" d={curve(two.at, two.wide, [0, a.cut])} />
          <path className="cut" d={`M${x(a.cut)} 12V170`} />
        </>
      )}
      <path className="base" d={`M${from} 170H${to}`} />
      <text className="plain" x={x(one.at)} y="33" textAnchor="middle" children={one.name} />
      <text className="plain" x={x(two.at)} y="33" textAnchor="middle" children={two.name} />
      <text className="soft" x={from} y="198" children={'← ' + a.low} />
      <text className="soft" x={to} y="198" textAnchor="end" children={a.high + ' →'} />
    </svg>
  )
}

const beat = {
  K: ['Key', 0.28, '#ffcf4a'],
  B: ['Click', 0.2, '#ffc6a8'],
  P: ['Point', 1.1, '#9fc3ff'],
  H: ['Change hands', 0.4, '#cbb5ff'],
  M: ['Think', 1.35, '#7fe5b4'],
} as const
export const beatTime = (s: string) =>
  [...s.replace(/\s/g, '')].reduce((t, k) => t + beat[k as keyof typeof beat][1], 0)
// Ways to do one task, as blocks that are as wide as the time they take
export function Beats({ a }: Of<'beats'>) {
  const most = Math.max(...a.rows.map((r) => beatTime(r[1])))
  const used = Object.entries(beat).filter(([k]) => a.rows.some((r) => r[1].includes(k)))
  return (
    <div className="rd-beats">
      {a.rows.map(([name, keys]) => (
        <div key={name}>
          <strong>{name}</strong>
          <p>
            {[...keys.replace(/\s/g, '')].map((k, i) => {
              const [, s, fill] = beat[k as keyof typeof beat]
              return (
                <span key={i} style={{ width: (88 * s) / most + '%', background: fill }}>
                  {s > most * 0.028 || a.rows.length < 3 ? k : ''}
                </span>
              )
            })}
          </p>
          <em>{beatTime(keys).toFixed(1)} s</em>
        </div>
      ))}
      <ul>
        {used.map(([k, [what, s, fill]]) => (
          <li key={k}>
            <i style={{ background: fill }}>{k}</i> {what}, {s} s
          </li>
        ))}
      </ul>
    </div>
  )
}

const shapes: Record<string, number[][]> = {
  circle: Array.from({ length: 25 }, (_, i) => [
    50 - 34 * Math.sin((i / 24) * 6.1),
    50 - 34 * Math.cos((i / 24) * 6.1),
  ]),
  check: [
    [14, 52],
    [38, 78],
    [86, 20],
  ],
  zigzag: [
    [12, 26],
    [34, 74],
    [54, 26],
    [74, 74],
    [90, 26],
  ],
  triangle: [
    [50, 14],
    [14, 82],
    [88, 82],
    [52, 16],
  ],
  arrow: [
    [12, 84],
    [78, 24],
    [50, 20],
    [80, 22],
    [80, 54],
  ],
  pigtail: Array.from({ length: 25 }, (_, i) => {
    const t = i / 24
    return [14 + 74 * t - 26 * Math.sin(t * 6.28), 62 - 40 * Math.sin(t * 3.14) ** 2 + 8 * t]
  }),
}
// Points at equal distances along a line, like the recognizer in the course does it
function even(line: number[][], n: number) {
  const far = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])
  const total = line.slice(1).reduce((s, p, i) => s + far(line[i], p), 0)
  return Array.from({ length: n }, (_, i) => {
    let left = (total * i) / (n - 1)
    for (let k = 1; k < line.length; k++) {
      const d = far(line[k - 1], line[k])
      if (left <= d + 1e-6)
        return line[k - 1].map((v, j) => v + ((line[k][j] - v) * Math.min(left, d)) / (d || 1))
      left -= d
    }
    return line.at(-1)!
  })
}
// Gestures by name: a line, a dot where it starts and, if asked for, the points along it
export function Strokes({ a }: Of<'strokes'>) {
  return (
    <div className="rd-strokes">
      {a.items.map(([shape, name, turn = '0']) => {
        const line = shapes[shape]
        return (
          <figure key={name}>
            <svg viewBox="0 0 100 100" aria-hidden>
              <g transform={`rotate(${turn} 50 50)`}>
                <polyline points={line.map((p) => p.map((v) => v.toFixed(1)).join()).join(' ')} />
                {a.dots &&
                  even(line, a.dots).map(([x, y], i) => (
                    <circle key={i} className="dot" cx={x} cy={y} r="2.6" />
                  ))}
                <circle className="start" cx={line[0][0]} cy={line[0][1]} r="5" />
              </g>
            </svg>
            <figcaption>{name}</figcaption>
          </figure>
        )
      })}
    </div>
  )
}
