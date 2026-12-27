import type { CSSProperties } from 'react'
import type { Meter, Pic, Strands, Tracks, Trays } from './model'

// What the practice GPU shows: pictures made of stones, tables of what a kernel cost, the lanes of a
// warp, the lines it fetched, and who worked when.
export function PicView({ p }: { p: Pic }) {
  const high = Math.ceil(p.cells.length / p.wide),
    gap = p.wide <= 72 ? 0.07 : 0,
    by = new Map<string | null, string>()
  p.cells.forEach((c, i) => {
    const x = i % p.wide,
      y = Math.floor(i / p.wide),
      w = 1 - 2 * gap
    by.set(c, (by.get(c) ?? '') + `M${x + gap} ${y + gap}h${w}v${w}h${-w}z`)
  })
  const strange = p.cells.filter((c) => c === null).length
  return (
    <figure className="run-chart run-pic">
      {p.title && <figcaption>{p.title}</figcaption>}
      <svg
        viewBox={`0 0 ${p.wide} ${high}`}
        role="img"
        aria-label={`${p.title || 'Picture'}, ${p.wide} by ${high} stones, ${p.laid} of them laid`}
        style={{ '--wide': p.wide } as CSSProperties}
      >
        {[...by].map(([c, d]) => (
          <path key={c} d={d} style={c === '#000000' ? undefined : { fill: c ?? '#a9adb5' }} />
        ))}
      </svg>
      {strange > 0 && (
        <p className="run-more">
          {strange === p.cells.length ? 'All' : strange.toLocaleString('en-US')} gray places hold
          leftovers that aren’t a color.
        </p>
      )}
    </figure>
  )
}

export function MeterView({ m }: { m: Meter }) {
  return (
    <div className="run-table run-meter" tabIndex={0} role="group" aria-label="What the kernels needed">
      <table>
        <thead>
          <tr>
            <th>Kernel</th>
            {m.columns.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {m.rows.map((r, i) => (
            <tr key={i}>
              <th scope="row">{r.name}</th>
              {r.values.map((v, j) => (
                <td
                  key={j}
                  className={v.share === undefined ? 'num' : 'num part'}
                  style={
                    v.share === undefined
                      ? undefined
                      : ({ '--share': Math.round(v.share * 100) + '%' } as CSSProperties)
                  }
                >
                  {v.say}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function StrandView({ s }: { s: Strands }) {
  return (
    <figure className="run-chart run-strands">
      <figcaption>{s.title}</figcaption>
      <ol>
        {s.rows.map((r, i) => {
          const n = r.on.filter(Boolean).length
          return (
            <li key={i}>
              <small>line {r.line}</small>
              <span
                role="img"
                aria-label={`${n} of ${r.on.length} lanes`}
                style={{ '--lanes': r.on.length } as CSSProperties}
              >
                {r.on.map((v, j) => (
                  <i key={j} className={v ? 'on' : undefined} />
                ))}
              </span>
              <small>{r.n > 1 ? '× ' + r.n : ''}</small>
            </li>
          )
        })}
      </ol>
      {s.more && <p className="run-more">and {s.more.toLocaleString('en-US')} more lines</p>}
    </figure>
  )
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
export function TrayView({ t }: { t: Trays }) {
  return (
    <figure className="run-chart run-trays">
      <figcaption>{t.title}</figcaption>
      {t.rows.map((r, i) => {
        const used = r.trays.reduce((n, x) => n + x.on.length, 0) * 4,
          all = r.trays.length * 128
        return (
          <div key={i}>
            <p>
              Line {r.line} {r.write ? 'writes' : 'reads'} <b>{r.room}</b>:{' '}
              {plural(r.trays.length, 'line')} of 128 bytes, {used} of {all.toLocaleString('en-US')}{' '}
              bytes used
            </p>
            <div role="img" aria-label={`${r.trays.length} lines of 128 bytes`}>
              {r.trays.slice(0, 32).map((x) => (
                <span key={x.at}>
                  {Array.from({ length: 32 }, (_, j) => (
                    <i key={j} className={x.on.includes(j) ? 'on' : undefined} />
                  ))}
                </span>
              ))}
            </div>
          </div>
        )
      })}
      {t.more && <p className="run-more">and {t.more.toLocaleString('en-US')} more steps to memory</p>}
    </figure>
  )
}

export function TrackView({ t }: { t: Tracks }) {
  const at = (n: number) => (100 * n) / (t.end || 1) + '%',
    say = (n: number) => (n >= 1000 ? +(n / 1000).toPrecision(3) + ' ms' : Math.round(n) + ' µs')
  return (
    <figure className="run-chart run-tracks">
      <figcaption>Who worked when</figcaption>
      {t.rows.map((r) => (
        <div key={r.name}>
          <span>{r.name}</span>
          <span>
            {r.bars.map((b, i) => (
              <i
                key={i}
                data-kind={b.kind}
                title={`${b.say}: ${say(b.from)} to ${say(b.to)}`}
                style={{ left: at(b.from), width: at(b.to - b.from) }}
              >
                {b.say}
              </i>
            ))}
          </span>
        </div>
      ))}
      <p className="run-more">
        <span>0</span>
        <span>{say(t.end)}</span>
      </p>
    </figure>
  )
}
