import type { ReactNode } from 'react'
import { gear } from '../read/Topo'
import { paint } from './kit'
import './net.css'
import './networking.css'

// Parts that several simulators of Networking share.
export type Point = readonly [number, number]
export type Tone = 'plain' | 'hot' | 'good' | 'bad' | 'idle' | 'lit' | 'soft'

// A device with its symbol and a name below
export function Device(p: {
  at: Point
  kind: string
  name?: string
  under?: string
  tone?: Tone
  r?: number
  off?: boolean
}) {
  const Icon = gear[p.kind] ?? gear.server,
    r = p.r ?? 19,
    [x, y] = p.at,
    square = ['switch', 'server', 'firewall', 'database', 'balancer'].includes(p.kind)
  return (
    <g className={`nw-device ${p.kind} ${p.tone ?? 'plain'}${p.off ? ' off' : ''}`}>
      {square ? (
        <rect x={x - r} y={y - r} width={2 * r} height={2 * r} rx={r * 0.34} />
      ) : (
        <circle cx={x} cy={y} r={r} />
      )}
      <Icon x={x - r * 0.55} y={y - r * 0.55} width={r * 1.1} height={r * 1.1} aria-hidden />
      {p.name && (
        <text x={x} y={y + r + 14}>
          {p.name}
        </text>
      )}
      {p.under && (
        <text className="under" x={x} y={y + r + (p.name ? 27 : 13)}>
          {p.under}
        </text>
      )}
    </g>
  )
}
export function Cable(p: {
  a: Point
  b: Point
  tone?: Tone
  wide?: number
  say?: string
  bend?: number
}) {
  const [[x, y], [x2, y2]] = [p.a, p.b],
    [mx, my] = [(x + x2) / 2, (y + y2) / 2],
    bend = p.bend ?? 0,
    long = Math.hypot(x2 - x, y2 - y) || 1,
    [cx, cy] = [mx - ((y2 - y) / long) * bend * 2, my + ((x2 - x) / long) * bend * 2],
    [sx, sy] = [(mx + cx) / 2, (my + cy) / 2]
  return (
    <g className={'nw-cable ' + (p.tone ?? 'plain')}>
      <path
        d={bend ? `M${x} ${y}Q${cx} ${cy} ${x2} ${y2}` : `M${x} ${y}L${x2} ${y2}`}
        style={p.wide ? { strokeWidth: p.wide } : undefined}
      />
      {p.say && (
        <>
          <rect
            x={sx - 5 - p.say.length * 3.4}
            y={sy - 9}
            width={10 + p.say.length * 6.8}
            height={18}
            rx="9"
          />
          <text x={sx} y={sy + 4}>
            {p.say}
          </text>
        </>
      )}
    </g>
  )
}
// A packet on its way. `part` runs from 0 to 1.
export function Parcel(p: { a: Point; b: Point; part: number; tone?: number | Tone; text?: string }) {
  const x = p.a[0] + (p.b[0] - p.a[0]) * p.part,
    y = p.a[1] + (p.b[1] - p.a[1]) * p.part,
    w = p.text ? Math.max(22, p.text.length * 7 + 8) : 16
  return (
    <g className="nw-parcel" data-tone={p.tone ?? 0} transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y="-8" width={w} height="16" rx="4" />
      {p.text && <text y="4">{p.text}</text>}
    </g>
  )
}
export const Cross = ({ at: [x, y], r = 9 }: { at: Point; r?: number }) => (
  <path className="nt-x" d={`M${x - r} ${y - r}l${2 * r} ${2 * r}m0 ${-2 * r}l${-2 * r} ${2 * r}`} />
)
// A small table such as the memory of a switch
export function Memory(p: {
  title: string
  head: string[]
  rows: { key: string; cells: ReactNode[]; tone?: 'new' | 'hot' | 'bad' | 'dim' }[]
  empty?: string
}) {
  return (
    <div className="nw-memory">
      <table>
        <caption>{p.title}</caption>
        <thead>
          <tr>
            {p.head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {p.rows.map((r) => (
            <tr key={r.key} className={r.tone}>
              {r.cells.map((c, i) => (
                <td key={i}>{c}</td>
              ))}
            </tr>
          ))}
          {!p.rows.length && (
            <tr className="dim">
              <td colSpan={p.head.length}>{p.empty ?? 'Nothing yet'}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
// A bar whose pieces show where the time goes, with a legend below
export function Share(p: {
  label: string
  parts: (readonly [string, number])[]
  say: (n: number) => string
}) {
  return (
    <div className="nw-outage" role="img" aria-label={p.label}>
      <p>
        {p.parts.map(
          ([name, n], i) =>
            n > 0 && <i key={name} style={{ flexGrow: n, background: paint(i) }} title={name} />,
        )}
      </p>
      <ul>
        {p.parts.map(([name, n], i) => (
          <li key={name}>
            <i style={{ background: paint(i) }} />
            {name} <b>{p.say(n)}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}
export const Under = ({ children }: { children: ReactNode }) => <p className="nt-under">{children}</p>
export const Two = ({ children }: { children: ReactNode }) => <div className="nt-two">{children}</div>
export const n0 = (n: number) => Math.round(n).toLocaleString('en-US')
