import type { CSSProperties } from 'react'
import type { Lanes, Orders } from './model'

// What a program with threads shows: who did what, and how often each ending happens.
export const threadColors = ['#3f7de8', '#e0702f', '#12a66a', '#a35be0', '#d9a514', '#e0528b', '#5a8f8f']
const tint = (i: number) => ({ '--who': threadColors[i % threadColors.length] }) as CSSProperties

export function LaneView({ l }: { l: Lanes }) {
  return (
    <figure className="run-chart run-lanes">
      <figcaption>{l.title ?? 'Step by step'}</figcaption>
      <ol style={{ '--lanes': l.names.length } as CSSProperties}>
        {l.steps.map((s, i) => (
          <li key={i} data-kind={s.kind} style={tint(s.who)}>
            <span aria-hidden="true" className="run-rail" style={{ '--at': s.who } as CSSProperties}>
              {l.names.map((n, j) => (
                <i key={n + j} />
              ))}
            </span>
            <span>
              <b>{l.names[s.who]}</b> {s.say}
            </span>
            {s.line && <small>line {s.line}</small>}
          </li>
        ))}
      </ol>
      {l.more && <p className="run-more">and {l.more.toLocaleString('en-US')} more steps</p>}
    </figure>
  )
}
const percent = (n: number) =>
  n >= 10 || n === 0 ? Math.round(n) : n >= 1 ? +n.toFixed(1) : +n.toPrecision(2)
export function OrderView({ o }: { o: Orders }) {
  const title = o.runs
    ? `${o.runs} runs`
    : o.total === '1'
      ? 'The only possible order'
      : o.total
        ? `All ${o.total} possible orders`
        : 'The possible endings'
  return (
    <figure className="run-chart run-orders">
      <figcaption>{title}</figcaption>
      <ul>
        {o.rows.map((r) => (
          <li key={r.say} data-bad={r.bad || undefined}>
            <span>{r.say}</span>
            {r.count && (
              <small>
                {r.count} of {o.runs ?? o.total}
              </small>
            )}
            {r.share !== undefined && (
              <i
                style={{ '--share': Math.max(r.share, 0.6) + '%' } as CSSProperties}
                role="img"
                aria-label={percent(r.share) + '%'}
              />
            )}
          </li>
        ))}
      </ul>
      {o.more && <p className="run-more">and {o.more} other endings</p>}
      {o.endless && (
        <p className="run-more bad">
          There’s also an order in which everybody keeps moving and it never ends.
        </p>
      )}
      {o.cut && (
        <p className="run-more">There are too many orders to look at all of them. This is a part.</p>
      )}
    </figure>
  )
}
