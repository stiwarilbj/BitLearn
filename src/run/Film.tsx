import { useEffect, useState, type CSSProperties } from 'react'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  GitBranch,
  GitMerge,
  GitPullRequest,
  GitPullRequestClosed,
  Laptop,
  Layers,
  Play,
  Tag,
  X,
} from 'lucide-react'
import type { Edge, Film, Place, Row, Slip, Tip } from './flow/film'
import './film.css'

// The history of a repository after every command: the newest commit at the top, a lane for every line of
// work, and labels for what points where.
const wide = 26,
  high = 40,
  x = (lane: number) => 15 + lane * wide,
  hues: Record<string, number> = { tilda: 0, kofi: 1, june: 2, github: 3 },
  hue = (who: string) =>
    hues[who.toLowerCase().split(' ')[0]] ?? 4 + ([...who].reduce((n, c) => n + c.charCodeAt(0), 0) % 3)

function Lanes({ row, i, p }: { row: Row; i: number; p: Place }) {
  const mid = high / 2,
    lines: { d?: string; at?: [lane: number, from: string, to: string]; ghost?: boolean }[] = []
  const lane = (n: number) => p.rows[n].lane
  // A merge leaves its lane right away. A branch comes back to the one it started from at the last moment.
  const way = (e: Edge) =>
    e.join ? (lane(e.to) === lane(e.from) ? lane(e.from) + 1 : lane(e.to)) : lane(e.from)
  for (const e of p.edges) {
    const w = way(e),
      { ghost } = e
    if (e.from === i) {
      if (w === row.lane) lines.push({ at: [w, mid + 'px', '100%'], ghost })
      else {
        lines.push({
          d: `M${x(row.lane)} ${mid}C${x(row.lane)} ${high} ${x(w)} ${mid} ${x(w)} ${high}`,
          ghost,
        })
        lines.push({ at: [w, high + 'px', '100%'], ghost })
      }
    } else if (e.to === i) {
      if (w === row.lane) lines.push({ at: [w, '0', mid + 'px'], ghost })
      else lines.push({ d: `M${x(w)} 0C${x(w)} ${mid} ${x(row.lane)} 2 ${x(row.lane)} ${mid}`, ghost })
    } else if (e.from < i && i < e.to) lines.push({ at: [w, '0', '100%'], ghost })
  }
  return (
    <svg aria-hidden="true">
      {lines.map((l, n) =>
        l.at ? (
          <line key={n} x1={x(l.at[0])} x2={x(l.at[0])} y1={l.at[1]} y2={l.at[2]} data-ghost={l.ghost} />
        ) : (
          <path key={n} d={l.d} data-ghost={l.ghost} />
        ),
      )}
      <circle cx={x(row.lane)} cy={mid} r="10.5" />
      <text x={x(row.lane)} y={mid + 4.6}>
        {row.who[0]}
      </text>
    </svg>
  )
}
const icon = { branch: GitBranch, far: Cloud, tag: Tag, stash: Layers }
export function Tips({ list }: { list: Tip[] }) {
  return list.map((t, i) => {
    const Icon = t.kind === 'head' ? undefined : icon[t.kind],
      on = t.kind === 'head' && list[i + 1]?.kind === 'branch'
    return (
      <em key={t.kind + t.name} data-kind={t.kind} data-on={on || undefined}>
        {Icon && <Icon />}
        {t.name}
        {on && ' →'}
      </em>
    )
  })
}
export function History({ p }: { p: Place }) {
  return (
    <ol className="film-rows" style={{ '--lanes': p.lanes * wide + 6 + 'px' } as CSSProperties}>
      {p.rows.map((row, i) => (
        <li
          key={row.id}
          data-ghost={row.ghost}
          data-new={row.new}
          data-hue={hue(row.who)}
          aria-label={`${row.say}, by ${row.who}${row.tips.length ? ', here: ' + row.tips.map((t) => t.name).join(', ') : ''}${row.ghost ? ', nothing points here anymore' : ''}`}
        >
          <Lanes row={row} i={i} p={p} />
          <span>
            <Tips list={row.tips} />
            <span>
              <b>{row.say}</b> <code>{row.id}</code>
            </span>
          </span>
        </li>
      ))}
      {p.more > 0 && (
        <li className="film-more">
          and {p.more} older one{p.more > 1 ? 's' : ''}
        </li>
      )}
    </ol>
  )
}
function Slips({ list }: { list: Slip[] }) {
  return (
    <table className="film-slips">
      <thead>
        <tr>
          <th>File</th>
          <th>Desk</th>
          <th>Staged</th>
          <th>Last commit</th>
        </tr>
      </thead>
      <tbody>
        {list.map((s) => {
          const kinds = [...new Set([s.last, s.stage, s.desk].filter(Boolean))]
          return (
            <tr key={s.file}>
              <th>{s.file}</th>
              {[s.desk, s.stage, s.last].map((f, i) => (
                <td key={i}>
                  {f ? <code data-tint={kinds.indexOf(f)}>{f}</code> : <small>not here</small>}
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
function Requests({ list }: { list: NonNullable<Place['pulls']> }) {
  const Icon = { open: GitPullRequest, merged: GitMerge, closed: GitPullRequestClosed }
  return (
    <ul className="film-pulls">
      {list.map((q) => {
        const Now = Icon[q.state]
        return (
          <li key={q.no} data-state={q.state}>
            <Now />
            <span>
              <b>
                #{q.no} {q.title}
              </b>
              <small>
                {q.from} → {q.to}, {q.state}
              </small>
              {q.notes.map((n) => (
                <small key={n.say} data-ok={n.ok}>
                  {n.ok === undefined ? null : n.ok ? <Check /> : <X />}
                  {n.say}
                </small>
              ))}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
export function FilmView({ f, start }: { f: Film; start?: boolean }) {
  const last = f.frames.length - 1,
    [at, go] = useState(last),
    [on, play] = useState(false),
    now = f.frames[Math.min(at, last)],
    names = now.places.some((p) => p.name)
  useEffect(() => {
    if (!on) return
    const id = setTimeout(() => (at < last ? go(at + 1) : play(false)), 1300)
    return () => clearTimeout(id)
  }, [on, at, last])
  const step = (to: number) => {
    play(false)
    go(to)
  }
  return (
    <figure className="film" data-many={now.places.length > 1 || undefined} data-kind={f.kind}>
      <div className="film-places">
        {now.places.map((p) => (
          <section key={p.name} aria-label={p.name || 'The history'} data-server={p.server}>
            {(names || p.note) && (
              <header>
                {names && (
                  <b>
                    {p.server ? <Cloud /> : <Laptop />}
                    {p.name}
                  </b>
                )}
                {p.note && <small>{p.note}</small>}
              </header>
            )}
            {p.slips && p.slips.length > 0 && <Slips list={p.slips} />}
            {p.rows.length ? <History p={p} /> : <p className="film-none">No commits yet</p>}
            {p.pulls && <Requests list={p.pulls} />}
          </section>
        ))}
      </div>
      {!start && last > 0 && (
        <div className="film-steps">
          <button aria-label="One step back" disabled={!at} onClick={() => step(at - 1)}>
            <ChevronLeft />
          </button>
          <p aria-live="polite">
            <small>{at ? `Step ${at} of ${last}` : 'Before'}</small>
            <code>{at ? now.say : 'the first command'}</code>
          </p>
          <button aria-label="One step forward" disabled={at === last} onClick={() => step(at + 1)}>
            <ChevronRight />
          </button>
          <button
            aria-label="Play from the beginning"
            data-on={on || undefined}
            onClick={() => {
              go(0)
              play(true)
            }}
          >
            <Play />
          </button>
        </div>
      )}
    </figure>
  )
}
