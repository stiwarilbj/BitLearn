import { Fragment, type CSSProperties } from 'react'
import { ArrowDown, CornerDownRight, FileText, Folder, UserRound, UsersRound, Globe } from 'lucide-react'
import type { Art } from './model'
import { words } from './Text'
import './term.css'

type Of<K extends Art['art']> = { a: Extract<Art, { art: K }> }

export function Term({ a }: Of<'term'>) {
  // Lines with columns get smaller on a phone, because a wrapped table can't be read.
  const wide = Math.max(0, ...a.lines.filter(([, l]) => /\S {2,}\S/.test(l)).map(([, l]) => l.length))
  return (
    <figure
      className="rd-shell"
      aria-label={'A terminal in ' + a.name}
      style={wide ? ({ '--cols': wide } as CSSProperties) : undefined}
    >
      <figcaption>
        <i />
        <i />
        <i />
        <span>{a.name}</span>
      </figcaption>
      <pre>
        {a.lines.map(([kind, text], i) => (
          <span key={i} className={kind + (a.hot.includes(i) ? ' hot' : '')}>
            {kind === 'ask' && <b>$ </b>}
            {kind === 'ask' ? words(text) : text || ' '}
            {'\n'}
          </span>
        ))}
      </pre>
    </figure>
  )
}

const faces = { dir: Folder, file: FileText, link: CornerDownRight }
export function Folders({ a }: Of<'folders'>) {
  return (
    <ul className="rd-folders">
      {a.rows.map((r, i) => {
        const Face = faces[r.kind]
        return (
          <li key={i} className={(r.hot ? 'hot ' : '') + (r.gone ? 'gone' : '')}>
            {r.last.map((end, d) => (
              <i
                key={d}
                className={d === r.last.length - 1 ? (end ? 'turn' : 'fork') : end ? '' : 'line'}
              />
            ))}
            <Face className={r.kind} aria-hidden />
            <code>{r.name}</code>
            {r.note && <small>{r.note}</small>}
          </li>
        )
      })}
    </ul>
  )
}

const tones = ['#7fe5b4', '#9fc3ff', '#ffcf4a', '#cbb5ff', '#ffa593', '#8fe3ee']
export function Belt({ a }: Of<'belt'>) {
  return (
    <ol className="rd-belt">
      {a.stops.map((s, i) => (
        <li key={i} className={a.hot.includes(i) ? 'hot' : undefined}>
          <code style={{ background: tones[i % tones.length] }}>
            {i > 0 && <b>| </b>}
            {words(s.command)}
          </code>
          <ArrowDown aria-hidden />
          <pre>{s.rows.join('\n') || '(nothing)'}</pre>
        </li>
      ))}
    </ol>
  )
}

export function Anatomy({ a }: Of<'anatomy'>) {
  return (
    <div className="rd-anatomy">
      {a.parts.map(([piece, name], i) => (
        <span key={i}>
          <code style={{ background: tones[(i + 2) % tones.length] }}>{piece}</code>
          <small>{name}</small>
        </span>
      ))}
    </div>
  )
}

const people = [UserRound, UsersRound, Globe]
const names = {
  file: { r: 'read', w: 'change', x: 'run' },
  folder: { r: 'list', w: 'add, delete', x: 'enter' },
}
export function Keys({ a }: Of<'keys'>) {
  const what = names[a.folder ? 'folder' : 'file']
  return (
    <div className="rd-keys">
      {a.groups.map((g, i) => {
        const Face = people[i] ?? Globe
        const digit = [...g.on].reduce((s, c, k) => s + (c === '-' ? 0 : 4 >> k), 0)
        return (
          <Fragment key={i}>
            <div>
              <Face aria-hidden />
              <strong>{g.who}</strong>
              <p>
                {(['r', 'w', 'x'] as const).map((k, n) => {
                  const on = g.on[n] !== '-'
                  return (
                    <span key={k} className={on ? 'on' : undefined}>
                      <b>{on ? k : '-'}</b>
                      <small>{on ? what[k] : 'no'}</small>
                    </span>
                  )
                })}
              </p>
              <em>{digit}</em>
            </div>
          </Fragment>
        )
      })}
    </div>
  )
}
