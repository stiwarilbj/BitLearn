import type { ReactNode } from 'react'
import type { Hue } from './Rig'
import './cloud.css'

// Parts that many simulators of Cloud Computing share: machines, houses, receipts and stations.

// Machines with whatever is inside them. Each row is a kind of space, such as cores or memory.
export type Slab = { part: number; hue: Hue; say?: string }
export function Racks(p: {
  label: string
  list: { name: string; rows: { say: string; parts: Slab[] }[]; off?: boolean; foot?: ReactNode }[]
  wide?: number
}) {
  return (
    <div
      className="cl-racks"
      role="group"
      aria-label={p.label}
      style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${p.wide ?? 150}px), 1fr))` }}
    >
      {p.list.map((r) => (
        <section key={r.name} className={r.off ? 'off' : ''}>
          <h4>{r.name}</h4>
          {r.rows.map((row, i) => (
            <p key={i}>
              <span>{row.say}</span>
              <i>
                {row.parts.map((x, j) => (
                  <b key={j} className={x.hue} style={{ width: Math.max(0, x.part) * 100 + '%' }}>
                    {x.say}
                  </b>
                ))}
              </i>
            </p>
          ))}
          {r.foot}
        </section>
      ))}
    </div>
  )
}
// Small boxes in a row: programs, helpers or machines, each with a state
export type Unit = {
  key: string | number
  say: ReactNode
  hue: Hue
  sub?: string
  run?: () => void
  label?: string
}
export function Units(p: { label: string; items: Unit[]; wide?: number; empty?: string }) {
  return (
    <div
      className="cl-units"
      role="group"
      aria-label={p.label}
      style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${p.wide ?? 64}px, 1fr))` }}
    >
      {!p.items.length && <em>{p.empty ?? 'Nothing is running.'}</em>}
      {p.items.map((x) =>
        x.run ? (
          <button key={x.key} className={x.hue} aria-label={x.label} onClick={x.run}>
            <b>{x.say}</b>
            {x.sub && <small>{x.sub}</small>}
          </button>
        ) : (
          <span key={x.key} className={x.hue}>
            <b>{x.say}</b>
            {x.sub && <small>{x.sub}</small>}
          </span>
        ),
      )}
    </div>
  )
}
// Data centers as houses. A press turns the light off.
export function Houses(p: {
  label: string
  list: { name: string; dark?: boolean; inside: ReactNode; hue?: Hue; flip?: () => void }[]
}) {
  return (
    <div
      className="cl-houses"
      role="group"
      aria-label={p.label}
      style={{ gridTemplateColumns: `repeat(${p.list.length}, minmax(0, 1fr))` }}
    >
      {p.list.map((h, i) => (
        <section key={h.name} className={(h.dark ? 'dark ' : '') + (h.hue ?? 'cool')}>
          <svg viewBox="0 0 100 26" aria-hidden preserveAspectRatio="none">
            <path className={'roof' + (i % 4)} d="M3 24L50 3L97 24Z" />
          </svg>
          <div>
            <h4>{h.name}</h4>
            {h.inside}
            {h.flip && (
              <button aria-pressed={!!h.dark} onClick={h.flip}>
                {h.dark ? 'Light on' : 'Light off'}
              </button>
            )}
          </div>
        </section>
      ))}
    </div>
  )
}
// A printed receipt
export function Receipt(p: {
  title: string
  rows: { name: string; sum: string; hue?: Hue; run?: () => void; on?: boolean }[]
  total?: readonly [string, string]
}) {
  return (
    <div className="cl-receipt" role="group" aria-label={p.title}>
      <h4>{p.title}</h4>
      {p.rows.map((r) => {
        const inside = (
          <>
            <span>{r.name}</span>
            <i />
            <b>{r.sum}</b>
          </>
        )
        return r.run ? (
          <button key={r.name} aria-pressed={!!r.on} className={r.hue} onClick={r.run}>
            {inside}
          </button>
        ) : (
          <p key={r.name} className={r.hue}>
            {inside}
          </p>
        )
      })}
      {p.total && (
        <p className="total">
          <span>{p.total[0]}</span>
          <i />
          <b>{p.total[1]}</b>
        </p>
      )}
    </div>
  )
}
// Stations one after another, each with what's there right now
export function Stations(p: {
  label: string
  list: { name: string; say: ReactNode; hue?: Hue; note?: string; run?: () => void; on?: boolean }[]
}) {
  return (
    <ol className="cl-stations" aria-label={p.label}>
      {p.list.map((s) => (
        <li key={s.name} className={s.hue ?? 'cool'}>
          {s.run ? (
            <button aria-pressed={!!s.on} onClick={s.run}>
              <b>{s.name}</b>
              <span>{s.say}</span>
              {s.note && <small>{s.note}</small>}
            </button>
          ) : (
            <div>
              <b>{s.name}</b>
              <span>{s.say}</span>
              {s.note && <small>{s.note}</small>}
            </div>
          )}
        </li>
      ))}
    </ol>
  )
}
// The hours of a day as columns of small blocks
export function Hours(p: {
  label: string
  cols: { hue: Hue; n: number }[][]
  most: number
  marks?: Record<number, string>
}) {
  return (
    <div className="cl-hours" role="img" aria-label={p.label}>
      {p.cols.map((col, h) => (
        <div key={h}>
          <span style={{ height: 150 }}>
            {col.map((x, i) =>
              x.n > 0 ? (
                <b key={i} className={x.hue} style={{ height: (x.n / p.most) * 100 + '%' }} />
              ) : null,
            )}
          </span>
          <small>{p.marks ? (p.marks[h] ?? '') : h % 6 ? '' : h}</small>
        </div>
      ))}
    </div>
  )
}
export const dollars = (n: number) =>
  (n < 0 ? '−' : '') +
  '$' +
  Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: Math.abs(n) < 100 && n % 1 ? 2 : 0,
    maximumFractionDigits: Math.abs(n) < 100 ? 2 : 0,
  })
export const clock = (minutes: number) =>
  minutes < 60
    ? Math.round(minutes) + ' min'
    : minutes < 2880
      ? +(minutes / 60).toFixed(minutes < 600 ? 1 : 0) + ' h'
      : +(minutes / 1440).toFixed(1) + ' days'
