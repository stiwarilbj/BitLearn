import type { ReactNode } from 'react'
import { Stage } from './kit'
import './net.css'
import './networking.css'
import './scale.css'

// Parts that many simulators of Scalability, Security and Reliability share.
export type Hue = 'good' | 'bad' | 'warm' | 'cool' | 'violet' | 'dim'
export type Line = { name: string; at: number[]; hue: Hue; dash?: boolean; fill?: boolean }

// Something over time, with a limit to stay below and moments worth a label
export function Plot(p: {
  label: string
  rows: Line[]
  top?: number
  limit?: { at: number; say: string }
  marks?: { x: number; say: string }[]
  zones?: { from: number; to: number; hue: Hue }[]
  now?: number
  from?: string
  to?: string
  unit?: string
  h?: number
  // Without numbers at the side
  bare?: boolean
}) {
  const h = p.h ?? 176,
    [l, r, t, b] = [40, 392, 22, h - 22],
    most = Math.max(...p.rows.flatMap((x) => x.at), p.limit?.at ?? 0, 1e-9),
    top = p.top ?? most * 1.12
  const x = (part: number) => l + part * (r - l),
    y = (n: number) => b - (Math.min(n, top) / top) * (b - t),
    path = (at: number[]) =>
      at
        .map(
          (n, i) =>
            `${i ? 'L' : 'M'}${x(at.length > 1 ? i / (at.length - 1) : 0).toFixed(1)} ${y(n).toFixed(1)}`,
        )
        .join('')
  const ticks = p.bare ? [] : [nice(top), nice(top) / 2]
  return (
    <figure className="rg-plot">
      <Stage h={h} label={p.label}>
        {p.zones?.map((z, i) => (
          <rect
            key={i}
            className={'rg-zone ' + z.hue}
            x={x(z.from)}
            y={t}
            width={Math.max(1, x(z.to) - x(z.from))}
            height={b - t}
          />
        ))}
        {ticks.map((n, i) => (
          <g key={i} className="rg-tick">
            <path d={`M${l} ${y(n)}H${r}`} />
            <text x={l - 5} y={y(n) + 4}>
              {short(n)}
            </text>
          </g>
        ))}
        <path className="rg-axis" d={`M${l} ${t - 6}V${b}H${r}`} />
        {p.rows.map(
          (row) =>
            row.fill && (
              <path
                key={row.name + 'f'}
                className={'rg-area ' + row.hue}
                d={`${path(row.at)}L${x(1)} ${b}L${x(0)} ${b}Z`}
              />
            ),
        )}
        {p.limit && (
          <g className="rg-limit">
            <path d={`M${l} ${y(p.limit.at)}H${r}`} />
            <text x={r - 2} y={y(p.limit.at) - 5}>
              {p.limit.say}
            </text>
          </g>
        )}
        {p.rows.map((row) => (
          <path
            key={row.name}
            className={`rg-line ${row.hue}${row.dash ? ' dash' : ''}`}
            d={path(row.at)}
          />
        ))}
        {p.marks?.map((m, i) => (
          <g key={i} className="rg-mark">
            <path d={`M${x(m.x)} ${t}V${b}`} />
            <text x={x(m.x)} y={t - 8} textAnchor={m.x < 0.15 ? 'start' : m.x > 0.85 ? 'end' : 'middle'}>
              {m.say}
            </text>
          </g>
        ))}
        {p.now !== undefined && <path className="rg-now" d={`M${x(p.now)} ${t}V${b}`} />}
        {p.unit && !p.marks?.length && (
          <text className="rg-unit" x={l + 6} y={t - 8}>
            {p.unit}
          </text>
        )}
        <text className="rg-end" x={l} y={h - 6}>
          {p.from}
        </text>
        <text className="rg-end last" x={r} y={h - 6}>
          {p.to}
        </text>
      </Stage>
      {p.rows.length > 1 && <Key items={p.rows.map((x) => [x.name, x.hue, x.dash] as const)} />}
    </figure>
  )
}
const nice = (n: number) => {
  const p = 10 ** Math.floor(Math.log10(n || 1))
  return [5, 4, 3, 2.5, 2, 1.5, 1].map((k) => k * p).find((k) => k <= n) ?? n
}
export const short = (n: number) =>
  n >= 1e9
    ? +(n / 1e9).toFixed(1) + 'B'
    : n >= 1e6
      ? +(n / 1e6).toFixed(1) + 'M'
      : n >= 1e4
        ? +(n / 1e3).toFixed(1) + 'k'
        : String(+n.toFixed(n < 10 ? 1 : 0))

export const Key = ({ items }: { items: (readonly [string, Hue, boolean?])[] }) => (
  <ul className="rg-key">
    {items.map(([name, hue, dash]) => (
      <li key={name}>
        <i className={hue + (dash ? ' dash' : '')} />
        {name}
      </li>
    ))}
  </ul>
)
// Bars next to each other, each with a mark that it shouldn't cross
export function Bars(p: {
  label: string
  rows: { name: string; part: number; say: string; hue?: Hue; limit?: number }[]
}) {
  return (
    <div className="rg-bars" role="group" aria-label={p.label}>
      {p.rows.map((r) => (
        <p key={r.name}>
          <span>{r.name}</span>
          <i>
            <b
              className={r.hue ?? 'cool'}
              style={{ width: `${Math.max(0, Math.min(1, r.part)) * 100}%` }}
            />
            {r.limit !== undefined && <u style={{ left: `${Math.min(1, r.limit) * 100}%` }} />}
          </i>
          <em>{r.say}</em>
        </p>
      ))}
    </div>
  )
}
// A crowd: one square per visitor, request or server
export function Crowd(p: {
  label: string
  groups: (readonly [Hue, number, string?])[]
  wide?: number
  key?: string
}) {
  return (
    <div>
      <div
        className="rg-crowd"
        role="img"
        aria-label={p.label}
        style={{ gridTemplateColumns: `repeat(${p.wide ?? 25}, 1fr)` }}
      >
        {p.groups.flatMap(([hue, n], g) =>
          Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => (
            <i key={g + '-' + i} className={hue} />
          )),
        )}
      </div>
      {p.groups.some((g) => g[2]) && (
        <Key items={p.groups.flatMap(([hue, , say]) => (say ? [[say, hue] as const] : []))} />
      )}
    </div>
  )
}
// Measures to choose from, each with its price and what it does
export function Picks<K extends string>(p: {
  label: string
  items: readonly { key: K; name: string; say?: string; cost?: string }[]
  on: readonly K[]
  flip: (k: K) => void
  off?: boolean
}) {
  return (
    <div className="rg-picks" role="group" aria-label={p.label}>
      <span>{p.label}</span>
      {p.items.map((x) => (
        <button
          key={x.key}
          aria-pressed={p.on.includes(x.key)}
          disabled={p.off}
          onClick={() => p.flip(x.key)}
        >
          <i />
          <span>
            <b>{x.name}</b>
            {x.say && <small>{x.say}</small>}
          </span>
          {x.cost && <em>{x.cost}</em>}
        </button>
      ))}
    </div>
  )
}
export const flip = <K,>(on: readonly K[], k: K): K[] =>
  on.includes(k) ? on.filter((x) => x !== k) : [...on, k]
// What happened, line by line
export function Log(p: { label: string; items: { at?: string; say: ReactNode; hue?: Hue }[] }) {
  return (
    <ol className="rg-log" aria-label={p.label}>
      {p.items.map((x, i) => (
        <li key={i} className={x.hue}>
          {x.at && <time>{x.at}</time>}
          {x.say}
        </li>
      ))}
    </ol>
  )
}
// A few lines of text in a fixed font, such as a request or a row of a table
export const Mono = ({ children, hue }: { children: ReactNode; hue?: Hue }) => (
  <pre className={'rg-mono ' + (hue ?? '')}>{children}</pre>
)
// A table with short cells
export function Grid(p: {
  label: string
  head: string[]
  rows: { key: string; cells: ReactNode[]; hue?: Hue }[]
}) {
  return (
    <div className="rg-grid">
      <table aria-label={p.label}>
        <thead>
          <tr>
            {p.head.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {p.rows.map((r) => (
            <tr key={r.key} className={r.hue}>
              {r.cells.map((c, i) => (
                <td key={i}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
// A line above a row of buttons
export const Head = ({ children }: { children: string }) => (
  <div className="sim-pick">
    <span>{children}</span>
  </div>
)
// A table of switches: who (left) and what (top)
export function Matrix(p: {
  label: string
  rows: readonly string[]
  cols: readonly string[]
  cell: (i: number, j: number) => { on: boolean; hue?: Hue; say?: string }
  tap?: (i: number, j: number) => void
}) {
  return (
    <div className="rg-matrix">
      <table aria-label={p.label}>
        <thead>
          <tr>
            <td />
            {p.cols.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {p.rows.map((r, i) => (
            <tr key={r}>
              <th scope="row">{r}</th>
              {p.cols.map((c, j) => {
                const x = p.cell(i, j)
                return (
                  <td key={c}>
                    <button
                      className={x.on ? (x.hue ?? 'cool') : ''}
                      aria-pressed={x.on}
                      aria-label={`${r}: ${c}`}
                      disabled={!p.tap}
                      onClick={() => p.tap?.(i, j)}
                    >
                      {x.say ?? ''}
                    </button>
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
