import type { CSSProperties, ReactNode } from 'react'
import { shade } from '../read/Strings'
import './cast.css'

// Parts that many simulators of Concurrency share.
const tint = (name: string, i = 0) => ({ '--who': shade(name, i) }) as CSSProperties

// Whoever is tapped makes the next move. The button says which one that is.
export function Movers(p: {
  list: { name: string; next: ReactNode; off?: boolean; note?: ReactNode }[]
  go: (i: number) => void
}) {
  return (
    <div className="ct-movers">
      {p.list.map((m, i) => (
        <button
          key={m.name}
          style={tint(m.name, i)}
          disabled={m.off}
          aria-label={`${m.name}’s move`}
          onClick={() => p.go(i)}
        >
          <b>{m.name}</b>
          <span>{m.next}</span>
          {m.note && <small>{m.note}</small>}
        </button>
      ))}
    </div>
  )
}
// Who made the moves so far, in order
export const Beads = (p: { names: string[]; way: number[]; total?: number; label?: string }) => (
  <p
    className="ct-beads"
    role="img"
    aria-label={p.label ?? (p.way.map((i) => p.names[i]).join(', ') || 'No moves yet')}
  >
    {p.way.map((i, k) => (
      <i key={k} style={tint(p.names[i], i)}>
        {p.names[i][0]}
      </i>
    ))}
    {Array.from({ length: Math.max(0, (p.total ?? 0) - p.way.length) }, (_, k) => (
      <i key={'x' + k} className="none" />
    ))}
  </p>
)
// Small cards with one fact each: the number on the wall, what somebody has in mind, who wears the crown
export type Fact = {
  name: ReactNode
  say: ReactNode
  who?: string
  hue?: 'good' | 'bad' | 'hot' | 'dim'
}
export const Facts = ({ list }: { list: Fact[] }) => (
  <dl className="ct-facts">
    {list.map((f, i) => (
      <div
        key={i}
        className={f.hue}
        style={f.who ? tint(f.who, i) : undefined}
        data-who={f.who ? '' : undefined}
      >
        <dt>{f.name}</dt>
        <dd>{f.say}</dd>
      </div>
    ))}
  </dl>
)
// Everyone has a column with their lines of code, and the next one is marked.
export function Scripts(p: {
  list: { name: string; lines: string[]; at?: number; note?: ReactNode; off?: boolean }[]
  go?: (i: number) => void
}) {
  return (
    <div className="ct-scripts">
      {p.list.map((c, i) => (
        <section key={c.name} style={tint(c.name, i)}>
          <h4>
            {c.name}
            {c.note && <small>{c.note}</small>}
          </h4>
          <ol>
            {c.lines.map((l, k) => (
              <li key={k} className={k === c.at ? 'at' : c.at !== undefined && k < c.at ? 'done' : ''}>
                <code>{l || ' '}</code>
              </li>
            ))}
          </ol>
          {p.go && (
            <button disabled={c.off} aria-label={`${c.name}’s move`} onClick={() => p.go!(i)}>
              {c.off
                ? c.at === undefined || c.at >= c.lines.length
                  ? 'Done'
                  : 'Has to wait'
                : `Next move`}
            </button>
          )}
        </section>
      ))}
    </div>
  )
}
