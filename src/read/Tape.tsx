import { type CSSProperties } from 'react'
import {
  Archive,
  ArrowRight,
  Check,
  Cloud,
  GitMerge,
  GitPullRequest,
  GitPullRequestClosed,
  Inbox,
  PenLine,
  X,
} from 'lucide-react'
import type { Art } from './model'
import {
  crew,
  type Knot,
  type Line,
  type Note,
  type Past,
  type Sheet,
  type Tray,
  type Word,
} from './tape'
import { Inline } from './Text'
import './tape.css'

// Pictures for the course on version control: a history with sticky notes, papers in several places, pages
// of a song with their authors, what Git keeps, and pull requests. The simulators use them as well.
type Of<K extends Art['art']> = Extract<Art, { art: K }>
const Say = ({ say }: { say: string }) =>
  say ? (
    <figcaption>
      <Inline text={say} />
    </figcaption>
  ) : null
export const Face = ({ who }: { who: string }) => (
  <i className="tp-face" data-who={who} title={crew[who]}>
    {who}
  </i>
)

// ——— The history from left to right. A line leads from every commit back to the one it’s built on.
const letter = 6.7,
  wideOf = (n: Note) =>
    n.name.length * letter +
    15 +
    (n.here ? 45 : 0) +
    { tag: 7, head: 6, branch: 0, far: 0, past: 0 }[n.kind]
function wrap(text: string, room: number) {
  const out: string[] = []
  for (const w of text.split(' ')) {
    const last = out.at(-1)
    if (last !== undefined && (last + ' ' + w).length * 6.1 <= room) out[out.length - 1] = last + ' ' + w
    else out.push(w)
  }
  return out
}
export function PastView({
  p,
  width = 360,
  label,
  pick,
  on,
}: {
  p: Past
  width?: number
  label?: string
  // Makes the commits buttons
  pick?: (at: number) => void
  on?: number
}) {
  const ats = p.knots.map((k) => k.at),
    [first, last] = [Math.min(...ats), Math.max(...ats)],
    side = 34,
    x = (at: number) =>
      last === first ? width / 2 : side + ((at - first) / (last - first)) * (width - 2 * side),
    lanes = p.lanes.length
  // How much room the words below a commit have before they touch the ones next to them
  const room = (k: Knot) => {
    const near = p.knots
      .filter((o) => o.lane === k.lane && o !== k)
      .map((o) => Math.abs(x(o.at) - x(k.at)))
    return Math.min(104, ...near, 2 * (x(k.at) + 0), 2 * (width - x(k.at))) - 6
  }
  const said = new Map(p.knots.map((k) => [k, k.say ? wrap(k.say, room(k)) : []]))
  // Sticky notes hang above the first line and below all others.
  const rows: { left: number; right: number; stem: number }[][][] = Array.from(
      { length: lanes },
      () => [],
    ),
    spots = p.notes.map((n) => {
      const k = p.knots.find((q) => q.at === n.at)!,
        w = wideOf(n),
        left = Math.max(1, Math.min(width - w - 1, x(k.at) - w / 2)),
        shelf = rows[k.lane]
      let level = 0
      const free = (l: number) =>
        !(shelf[l] ?? []).some((o) => left < o.right + 4 && o.left < left + w + 4) &&
        shelf
          .slice(0, l)
          .every((r) =>
            r.every((o) => o.stem === x(k.at) || x(k.at) < o.left - 3 || x(k.at) > o.right + 3),
          )
      while (!free(level)) level++
      ;(shelf[level] ??= []).push({ left, right: left + w, stem: x(k.at) })
      return { n, k, w, left, level }
    })
  // With lines below it, the first one has its words on top, where no line crosses them.
  const over = lanes > 1,
    tall = (l: number) =>
      Math.max(0, ...p.knots.filter((k) => k.lane === l).map((k) => said.get(k)!.length)) * 14.5
  const ys: number[] = []
  let y = 0
  for (let l = 0; l < lanes; l++) {
    const notes = rows[l].length * 25,
      top = !l && over
    y += l ? 26 : 16 + notes + (top ? tall(0) + 3 : 2)
    ys.push(y)
    y += 18 + (top ? 0 : tall(l) + 2) + (l && notes ? notes + 4 : 0)
  }
  const high = y + 2,
    noteY = (s: (typeof spots)[number]) =>
      s.k.lane
        ? ys[s.k.lane] + 20 + said.get(s.k)!.length * 14.5 + s.level * 25
        : ys[0] - (over ? 40 + said.get(s.k)!.length * 14.5 : 39) - s.level * 25
  const text =
    label ??
    p.knots
      .map(
        (k) =>
          `${k.say || 'commit'} by ${crew[k.who]}${k.ghost ? ', which nobody points to' : ''}${p.notes
            .filter((n) => n.at === k.at)
            .map((n) => `, here: ${n.name}${n.here ? ' and HEAD' : ''}`)
            .join('')}`,
      )
      .join('. ')
  return (
    <svg
      className="tp-past"
      viewBox={`0 0 ${width} ${high}`}
      role={pick ? 'group' : 'img'}
      aria-label={text}
    >
      <defs>
        <marker
          id="tp-tip"
          viewBox="0 0 8 8"
          refX="5"
          refY="4"
          markerWidth="4.6"
          markerHeight="4.6"
          orient="auto"
        >
          <path d="M0 0L8 4L0 8Z" />
        </marker>
      </defs>
      {p.knots.flatMap((k) =>
        k.from.map((f, i) => {
          const o = p.knots.find((q) => q.at === f)!,
            [xa, ya, xb, yb] = [x(k.at), ys[k.lane], x(o.at), ys[o.lane]],
            gap = 17
          let d = `M${xa} ${ya}H${xb + gap}`
          if (ya !== yb) {
            // Leaves steeply on the side of the shorter way and runs along the longer line
            const s = Math.sign(yb - ya),
              deep = k.lane > o.lane
            d = deep
              ? `M${xa} ${ya}H${Math.min(xa, xb + 34)}C${xb + 12} ${ya} ${xb + 6} ${ya + s * 14} ${xb + 5} ${yb - s * gap}`
              : `M${xa} ${ya}C${xa - 3} ${ya + s * 16} ${xa - 10} ${yb} ${Math.max(xb + gap, xa - 34)} ${yb}H${xb + gap}`
          }
          return <path key={k.at + '-' + i} className="edge" data-ghost={k.ghost || undefined} d={d} />
        }),
      )}
      {spots.map((s, i) => (
        <path
          key={i}
          className="stem"
          d={`M${x(s.k.at)} ${s.k.lane ? noteY(s) : noteY(s) + 20}V${s.k.lane ? ys[s.k.lane] + 16 + said.get(s.k)!.length * 14.5 : ys[0] - (over ? 17 + said.get(s.k)!.length * 14.5 : 13)}`}
        />
      ))}
      {spots.map((s, i) => (
        <g
          key={i}
          className="tp-note"
          data-kind={s.n.kind}
          transform={`translate(${s.left} ${noteY(s)})`}
        >
          <rect width={s.w} height="20" rx={s.n.kind === 'branch' || s.n.kind === 'past' ? 3 : 7} />
          {s.n.here && (
            <>
              <path className="head" d="M7 0H40L46 10L40 20H7Q0 20 0 13V7Q0 0 7 0Z" />
              <text className="head" x="6" y="14.4">
                HEAD
              </text>
            </>
          )}
          {s.n.kind === 'tag' && <circle cx="8" cy="10" r="2.3" />}
          <text x={(s.n.here ? 45 : 0) + (s.n.kind === 'tag' ? 7 : 0) + 7.5} y="14.4">
            {s.n.name}
          </text>
        </g>
      ))}
      {p.knots.map((k) => (
        <g
          key={k.at}
          className="tp-knot"
          data-who={k.who}
          data-ghost={k.ghost || undefined}
          data-on={on === k.at || undefined}
          {...(pick
            ? {
                role: 'button',
                tabIndex: 0,
                'aria-pressed': on === k.at,
                'aria-label': `${k.say || 'commit'} by ${crew[k.who]}`,
                onClick: () => pick(k.at),
                onKeyDown: (e) =>
                  (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(k.at)),
              }
            : {})}
        >
          {pick && <circle className="reach" cx={x(k.at)} cy={ys[k.lane]} r="22" />}
          <circle cx={x(k.at)} cy={ys[k.lane]} r="12.5" />
          <text className="who" x={x(k.at)} y={ys[k.lane] + 4.7}>
            {k.who}
          </text>
          {said.get(k)!.map((t, i) => (
            <text
              key={i}
              className="say"
              x={Math.max(t.length * 3.05, Math.min(width - t.length * 3.05, x(k.at)))}
              y={
                ys[k.lane] +
                (!k.lane && over ? -19 - (said.get(k)!.length - 1 - i) * 14.5 : 28 + i * 14.5)
              }
            >
              {t}
            </text>
          ))}
        </g>
      ))}
    </svg>
  )
}
export const PastArt = ({ a }: { a: Of<'past'> }) => (
  <figure className="tp-art">
    <PastView p={a.past} />
    <Say say={a.say} />
  </figure>
)

// ——— Papers. Version 3 has three lines of text on it, so nobody has to rely on the color.
export function Paper({ v }: { v: number }) {
  return (
    <svg className="tp-paper" viewBox="0 0 24 28" data-v={v % 6} aria-hidden="true">
      <path d="M3 2H15L21 8V26H3Z" />
      <path className="fold" d="M15 2V8H21" />
      {Array.from({ length: Math.min(v, 4) }, (_, i) => (
        <path key={i} className="line" d={`M7 ${12.5 + i * 3.6}H${i % 2 ? 14 : 17}`} />
      ))}
    </svg>
  )
}
const spots = [PenLine, Inbox, Archive]
export function TraysView({ trays, steps = [] }: { trays: Tray[]; steps?: Of<'trays'>['steps'] }) {
  return (
    <div className="tp-trays" style={{ '--n': trays.length } as CSSProperties}>
      {trays.map((t, i) => {
        const Icon = t.name === 'GitHub' ? Cloud : (spots[i] ?? Archive)
        return (
          <section key={t.name}>
            <b>
              {/^(Tilda|Kofi|June)$/.test(t.name) ? <Face who={t.name[0]} /> : <Icon />}
              {t.name}
            </b>
            <ul>
              {t.papers.map((p) => (
                <li key={p.file} aria-label={`${p.file}, version ${p.v}`}>
                  <Paper v={p.v} />
                  <code>{p.file}</code>
                </li>
              ))}
              {!t.papers.length && <li className="none">empty</li>}
            </ul>
          </section>
        )
      })}
      {steps.map((s) => {
        const [a, b] = [Math.min(s.from, s.to), Math.max(s.from, s.to)]
        return (
          <p
            key={s.say}
            data-back={s.to < s.from || undefined}
            style={{ gridColumn: `${a + 1} / ${b + 2}`, marginInline: `${50 / (b - a + 1)}%` }}
          >
            <code>{s.say}</code>
          </p>
        )
      })}
    </div>
  )
}
export const TraysArt = ({ a }: { a: Of<'trays'> }) => (
  <figure className="tp-art">
    <TraysView trays={a.trays} steps={a.steps} />
    <Say say={a.say} />
  </figure>
)

// ——— Pages of a song
const signs = { '': '', '+': '+', '-': '−', '!': '', '=': '' }
export function SheetView({ lines }: { lines: Line[] }) {
  return (
    <ol className="tp-sheet" data-faces={lines.some((l) => l.who) || undefined}>
      {lines.map((l, i) => (
        <li key={i} data-mark={l.mark || undefined}>
          {l.mark === '!' ? (
            <code>{l.text}</code>
          ) : (
            <>
              {l.who ? <Face who={l.who} /> : <i />}
              {(l.mark === '+' || l.mark === '-') && (
                <b aria-label={l.mark === '+' ? 'new' : 'gone'}>{signs[l.mark]}</b>
              )}
              <span>{l.text || ' '}</span>
            </>
          )}
        </li>
      ))}
    </ol>
  )
}
export function SheetsView({ list }: { list: Sheet[] }) {
  return (
    <div className="tp-sheets" data-n={list.length}>
      {list.map((s) => (
        <section key={s.name}>
          {s.name && (
            <b>
              <Inline text={s.name} />
            </b>
          )}
          <SheetView lines={s.lines} />
        </section>
      ))}
    </div>
  )
}
export const SheetsArt = ({ a }: { a: Of<'sheets'> }) => (
  <figure className="tp-art">
    <SheetsView list={a.sheets} />
    <Say say={a.say} />
  </figure>
)

// ——— What Git keeps: commits know their folder and the commit before, folders know their texts.
export function VaultView({ columns }: { columns: Of<'vault'>['columns'] }) {
  const wide = 104,
    x = [12, 129, 246],
    tall = (t: Of<'vault'>['columns'][number][1][number], c: number) =>
      34 + (c === 1 ? t.needs.length * 15 + 3 : 15),
    heights = columns.map(([, list], c) => list.reduce((n, t) => n + tall(t, c) + 12, -12)),
    high = Math.max(...heights),
    place = new Map<string, { x: number; y: number; h: number; c: number }>()
  columns.forEach(([, list], c) => {
    const spare = list.length > 1 ? (high - heights[c]) / (list.length - 1) : 0
    let y = 26 + (list.length > 1 ? 0 : (high - heights[c]) / 2)
    for (const t of list) {
      place.set(t.id, { x: x[c], y, h: tall(t, c), c })
      y += tall(t, c) + 12 + spare
    }
  })
  const label = columns
    .flatMap(([name, list]) =>
      list.map(
        (t) =>
          `${name.slice(0, -1)} ${t.id} ${t.say}${t.needs.length ? ' needs ' + t.needs.map((n) => n.id).join(' and ') : ''}`,
      ),
    )
    .join('. ')
  return (
    <svg className="tp-vault" viewBox={`0 0 352 ${high + 34}`} role="img" aria-label={label}>
      <defs>
        <marker
          id="tp-tip2"
          viewBox="0 0 8 8"
          refX="6"
          refY="4"
          markerWidth="5"
          markerHeight="5"
          orient="auto"
        >
          <path d="M0 0L8 4L0 8Z" />
        </marker>
      </defs>
      {columns.map(([name], c) => (
        <text key={name} className="name" x={x[c] + 2} y="14">
          {name}
        </text>
      ))}
      {columns.flatMap(([, list], c) =>
        list.flatMap((t) =>
          t.needs.map((n, i) => {
            const a = place.get(t.id)!,
              b = place.get(n.id)
            if (!b) throw new Error('Nothing is called ' + n.id)
            const ya = c === 1 ? a.y + 37 + i * 15 : a.y + 17
            return (
              <path
                key={t.id + n.id + i}
                className="edge"
                d={
                  b.c === a.c
                    ? `M${a.x} ${a.y + a.h / 2}C${a.x - 13} ${a.y + a.h / 2} ${a.x - 13} ${b.y + b.h / 2} ${a.x - 1} ${b.y + b.h / 2}`
                    : `M${a.x + wide} ${ya}C${a.x + wide + 11} ${ya} ${b.x - 13} ${b.y + 17} ${b.x - 1} ${b.y + 17}`
                }
              />
            )
          }),
        ),
      )}
      {columns.flatMap(([, list], c) =>
        list.map((t) => {
          const p = place.get(t.id)!
          return (
            <g key={t.id} className="thing" data-kind={c} transform={`translate(${p.x} ${p.y})`}>
              <rect width={wide} height={p.h} rx="8" />
              <text className="id" x="9" y="20">
                {t.id}
              </text>
              {c === 1 ? (
                t.needs.map((n, i) => (
                  <text key={i} x="9" y={41 + i * 15}>
                    {n.say}
                  </text>
                ))
              ) : (
                <text x="9" y="39">
                  {t.say}
                </text>
              )}
            </g>
          )
        }),
      )}
    </svg>
  )
}
export const VaultArt = ({ a }: { a: Of<'vault'> }) => (
  <figure className="tp-art">
    <VaultView columns={a.columns} />
    <Say say={a.say} />
  </figure>
)

// ——— A pull request with everything that was said
const states: Record<string, [typeof Check, string]> = {
  open: [GitPullRequest, 'Open'],
  merged: [GitMerge, 'Merged'],
  closed: [GitPullRequestClosed, 'Closed'],
}
export function Talk({ words }: { words: Word[] }) {
  return (
    <ul className="tp-talk">
      {words.map((w, i) => (
        <li key={i} data-kind={w.kind}>
          {w.who ? (
            <Face who={w.who} />
          ) : (
            <i>{w.kind === 'good' ? <Check /> : w.kind === 'bad' ? <X /> : null}</i>
          )}
          <span>
            {w.who && (
              <b>
                {crew[w.who]}
                {w.kind === 'yes' ? ' approved' : w.kind === 'no' ? ' asks for changes' : ''}
              </b>
            )}
            <Inline text={w.text} />
          </span>
        </li>
      ))}
    </ul>
  )
}
export function RequestView(p: {
  no: number
  title: string
  from: string
  to: string
  state: string
  words: Word[]
}) {
  const [Icon, name] = states[p.state] ?? states.open
  return (
    <div className="tp-request" data-state={p.state}>
      <header>
        <b>
          {p.title} <small>#{p.no}</small>
        </b>
        <p>
          <em>
            <Icon />
            {name}
          </em>
          <code>{p.from}</code>
          <ArrowRight aria-label="into" />
          <code>{p.to}</code>
        </p>
      </header>
      <Talk words={p.words} />
    </div>
  )
}
export const RequestArt = ({ a }: { a: Of<'request'> }) => (
  <figure className="tp-art">
    <RequestView {...a} />
    <Say say={a.say} />
  </figure>
)
