import type { ReactNode } from 'react'
import './net.css'
import './scale.css'
import './webapp.css'

// Parts that many simulators of Web Applications share.
// A small browser window. What's inside is always on white paper, as on most of the web.
export function Win(p: {
  address?: string
  children: ReactNode
  narrow?: boolean
  label?: string
  off?: boolean
}) {
  return (
    <div
      className={'wb-win' + (p.narrow ? ' narrow' : '') + (p.off ? ' off' : '')}
      role="group"
      aria-label={p.label ?? 'A browser window'}
    >
      <header aria-hidden>
        <i />
        <i />
        <i />
        <span>{p.address}</span>
      </header>
      <div>{p.children}</div>
    </div>
  )
}
export type Look = 'good' | 'bad' | 'warm' | 'cool' | 'violet' | 'dim' | ''
// Small labels in a row, such as the steps of something
export const Tags = (p: { label: string; items: (readonly [string, Look])[] }) => (
  <ul className="wb-tags" aria-label={p.label}>
    {p.items.map(([name, look], i) => (
      <li key={i} className={look}>
        {name}
      </li>
    ))}
  </ul>
)
// Several rows over the same stretch of time, with bars that have a name
export type Span = { from: number; to: number; look: Look; say?: string }
export function Times(p: {
  label: string
  end: number
  rows: { name: string; spans: Span[] }[]
  // `show` replaces the number, for example with a clock time.
  marks?: { at: number; say: string; show?: string }[]
  unit?: string
}) {
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((k) => Math.round(p.end * k))
  const at = (n: number) => `${Math.max(0, Math.min(100, (100 * n) / p.end))}%`
  // On a phone, the row is about 200 pixels wide. A word that would be cut in half stays away.
  const narrow = (s: Span) => !!s.say && ((s.to - s.from) / p.end) * 200 < 6.2 * s.say.length + 9
  return (
    <div className="wb-times" role="group" aria-label={p.label}>
      {p.rows.map((r) => (
        <p key={r.name}>
          <span>{r.name}</span>
          <i>
            {r.spans.map((s, i) => (
              <b
                key={i}
                className={[s.look, narrow(s) && 'narrow'].filter(Boolean).join(' ')}
                style={{
                  left: at(s.from),
                  width: `max(3px, ${(100 * (Math.min(p.end, s.to) - s.from)) / p.end}%)`,
                }}
              >
                {s.say}
              </b>
            ))}
            {p.marks?.map((m, i) => (
              <u key={i} style={{ left: at(m.at) }} />
            ))}
          </i>
        </p>
      ))}
      <p className="wb-ticks" aria-hidden>
        <span />
        <i>
          {ticks.map((t, i) => (
            <small key={i} style={{ left: at(t) }}>
              {t.toLocaleString('en-US')}
              {i === 4 ? ' ' + (p.unit ?? 'ms') : ''}
            </small>
          ))}
        </i>
      </p>
      {!!p.marks?.length && (
        <ul>
          {p.marks.map((m, i) => (
            <li key={i}>
              <b>{m.show ?? m.at.toLocaleString('en-US')}</b> {m.say}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
// A field to type into, with its name above
export const Field = (p: {
  label: string
  value: string
  set: (s: string) => void
  long?: number
  code?: boolean
  hint?: string
}) => (
  <label className={'wb-field' + (p.code ? ' code' : '')}>
    <span>{p.label}</span>
    {p.long ? (
      <textarea
        rows={p.long}
        value={p.value}
        spellCheck={false}
        aria-label={p.label}
        onChange={(e) => p.set(e.target.value)}
      />
    ) : (
      <input
        value={p.value}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        aria-label={p.label}
        placeholder={p.hint}
        onChange={(e) => p.set(e.target.value)}
      />
    )}
  </label>
)
