// Shared pieces of the simulators about CI/CD
import './lift.css'

export type Bar = { from: number; to: number; name?: string; tone?: string }
const nice = [1, 2, 5, 10, 15, 20, 30, 60, 120, 240]
// Who works when: one row for each job or machine
export function Timeline(p: {
  label: string
  rows: { name: string; bars: Bar[] }[]
  span: number
  unit?: string
  limit?: number
}) {
  const gap = nice.find((n) => p.span / n <= 6) ?? 480,
    at = (t: number) => `${(t / p.span) * 100}%`
  return (
    <div className="lf-time" role="group" aria-label={p.label}>
      {p.rows.map((r) => (
        <div key={r.name}>
          <span>{r.name}</span>
          <i>
            {r.bars.map((b, i) => (
              <b
                key={i}
                className={b.tone}
                style={{ left: at(b.from), width: at(b.to - b.from) }}
                title={b.name}
              >
                {b.name}
              </b>
            ))}
            {p.limit !== undefined && <u style={{ left: at(p.limit) }} />}
          </i>
        </div>
      ))}
      <div className="ticks" aria-hidden="true">
        <span />
        <i>
          {Array.from({ length: Math.floor(p.span / gap) + 1 }, (_, i) => (
            <small key={i} style={{ left: at(i * gap) }}>
              {i * gap}
              {i === 0 && p.unit && <em> {p.unit}</em>}
            </small>
          ))}
        </i>
      </div>
    </div>
  )
}
// A few lines of a workflow file, written by the settings above it
export const Paper = ({ name, lines, hot }: { name: string; lines: string[]; hot?: string[] }) => (
  <figure className="lf-paper">
    <figcaption>{name}</figcaption>
    <pre>
      {lines.map((l, i) => (
        <span key={i} className={hot?.some((h) => l.includes(h)) ? 'hot' : undefined}>
          {l || ' '}
          {'\n'}
        </span>
      ))}
    </pre>
  </figure>
)
