import type { CSSProperties, ReactNode } from 'react'
import type { Art } from './model'
import { cabinTones, hueOf, type Dot, type Fate, type Task } from './cable'
import { Inline } from './Text'
import './cable.css'

// Pictures for the CI/CD course: a mountain with cabins, jobs, branches, machines and a package. The
// simulators use them as well.
type Of<K extends Art['art']> = Extract<Art, { art: K }>
const words: Record<Fate, string> = {
  ok: 'fine',
  bad: 'broken',
  skip: 'skipped',
  on: 'running',
  wait: 'waiting',
}
const Say = ({ say }: { say: string }) =>
  say ? (
    <figcaption>
      <Inline text={say} />
    </figcaption>
  ) : null
// A small round sign: a tick, a cross, a dash, or a dot for something that’s under way
export function Sign({ x, y, r = 7, fate }: { x: number; y: number; r?: number; fate: Fate }) {
  return (
    <g className={'cb-sign ' + fate} transform={`translate(${x} ${y}) scale(${r / 7})`}>
      <circle r="7" />
      <path
        d={
          {
            ok: 'M-3 .3L-1 2.6L3.2 -2.4',
            bad: 'M-2.6 -2.6L2.6 2.6M2.6 -2.6L-2.6 2.6',
            skip: 'M-3 0H3',
            on: 'M-1.6 -2.8L2.6 0L-1.6 2.8Z',
            wait: 'M0 -3.4V.4L2.2 1.8',
          }[fate]
        }
      />
    </g>
  )
}
// One cabin. The middle of its wheel is at x, y.
export function Cabin(p: {
  x: number
  y: number
  k?: number
  fill: string
  bad?: boolean
  faint?: boolean
  children?: ReactNode
}) {
  return (
    <g
      className={'cb-cabin' + (p.bad ? ' bad' : '') + (p.faint ? ' faint' : '')}
      transform={`translate(${p.x} ${p.y}) scale(${p.k ?? 1})`}
    >
      <path d="M0 0V9" />
      <circle r="3.2" className="wheel" />
      <g transform={p.bad ? 'rotate(9 0 9)' : undefined}>
        <path
          d="M-11 9H11Q15.5 9 16.3 13.500L18.5 31Q19 37 13.5 37H-13.500Q-19 37 -18.5 31L-16.3 13.500Q-15.5 9 -11 9Z"
          style={{ fill: p.fill }}
        />
        <rect className="pane" x="-12.5" y="13.5" width="25" height="12.5" rx="2.5" />
        {p.children}
      </g>
    </g>
  )
}
export const cable = (at: number) => ({ x: 34 + at * 332, y: 150 - at * 104 })
export function Mountain(p: {
  stations: { name: string; say?: string }[]
  label: string
  two?: boolean
  children?: ReactNode
}) {
  const n = p.stations.length
  return (
    <svg
      className="cb-ride"
      viewBox={p.two ? '0 0 400 236' : '0 28 400 208'}
      role="img"
      aria-label={p.label}
    >
      <path className="far" d="M0 214L70 128L112 168L190 92L262 150L330 74L400 140V214Z" />
      <path className="near" d="M0 214L58 176L128 184L200 138L268 148L340 88L400 104V214Z" />
      <path className="snow" d="M340 88L306 116L322 122L340 110L356 122L378 97.500Z" />
      <path className="rope" d={`M${cable(0).x} ${cable(0).y}L${cable(1).x} ${cable(1).y}`} />
      {p.two && (
        <path
          className="rope"
          d={`M${cable(0).x} ${cable(0).y - 34}L${cable(1).x} ${cable(1).y - 34}`}
        />
      )}
      {p.stations.map((s, i) => {
        const { x, y } = cable(n > 1 ? i / (n - 1) : 0)
        return (
          <g key={s.name}>
            <path className="post" d={`M${x} ${y - (p.two ? 38 : 4)}V206`} />
            <circle className="knob" cx={x} cy={y} r="4.5" />
            <text
              x={i === 0 ? 6 : i === n - 1 ? 394 : x}
              y="220"
              textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}
            >
              {s.name}
            </text>
            {s.say && (
              <text
                className="soft"
                x={i === 0 ? 6 : i === n - 1 ? 394 : x}
                y="233"
                textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}
              >
                {s.say}
              </text>
            )}
          </g>
        )
      })}
      {p.children}
    </svg>
  )
}
export function RideArt({ a }: { a: Of<'ride'> }) {
  const label =
    a.stations.map((s) => s.name + (s.say ? ': ' + s.say : '')).join(', ') +
    '. ' +
    a.rides
      .map(
        (r) =>
          `Cabin at ${Math.round(r.at * 100)}%${r.say ? ': ' + r.say : ''}${r.bad ? ', broken' : ''}`,
      )
      .join('. ')
  return (
    <figure className="cb-art">
      <Mountain stations={a.stations} label={label} two={a.rides.some((r) => r.second)}>
        {a.rides.map((r, i) => {
          const { x, y } = cable(r.at)
          return (
            <g key={i}>
              <Cabin
                x={x}
                y={y - (r.second ? 34 : 0)}
                fill={cabinTones[r.tone] ?? r.tone}
                bad={r.bad}
                k={1.05}
              >
                {r.bad && <path className="cross" d="M-4 16L4 24M4 16L-4 24" />}
              </Cabin>
              {r.say && (
                <text
                  className="tag"
                  x={Math.min(Math.max(x, 48), 352)}
                  y={y + 53 - (r.second ? 104 : 0)}
                  textAnchor="middle"
                >
                  {r.say}
                </text>
              )}
            </g>
          )
        })}
      </Mountain>
      <Say say={a.say} />
    </figure>
  )
}

// Jobs in columns. Whatever a job waits for stands to its left.
export function Plan({ tasks, label }: { tasks: Task[]; label: string }) {
  const cols = 1 + Math.max(...tasks.map((t) => t.col)),
    count = (c: number) => tasks.filter((t) => t.col === c).length,
    rows = Math.max(...Array.from({ length: cols }, (_, c) => count(c)))
  const gap = cols > 3 ? 22 : 30,
    w = Math.min(150, (396 - gap * (cols - 1)) / cols),
    left = (400 - (w * cols + gap * (cols - 1))) / 2,
    h = 40,
    high = rows * (h + 12) - 12
  const at = (t: Task) => ({
    x: left + t.col * (w + gap),
    y: 4 + ((t.row + 0.5) * (high + 12)) / count(t.col) - h / 2 - 6,
  })
  return (
    <svg className="cb-plan" viewBox={`0 0 400 ${high + 8}`} role="img" aria-label={label}>
      {tasks.flatMap((t, i) =>
        t.needs.map((k) => {
          const a = at(tasks[k]),
            b = at(t),
            [x, y, u, v] = [a.x + w, a.y + h / 2, b.x, b.y + h / 2]
          return (
            <path
              key={i + '-' + k}
              className={'line' + (t.fate === 'skip' ? ' off' : '')}
              d={`M${x} ${y}C${x + gap * 0.6} ${y} ${u - gap * 0.6} ${v} ${u} ${v}`}
            />
          )
        }),
      )}
      {tasks.map((t) => {
        const { x, y } = at(t)
        return (
          <g key={t.name} className={'job ' + (t.fate ?? 'none')}>
            <rect x={x} y={y} width={w} height={h} rx="9" />
            {t.fate && <Sign x={x + 14} y={y + h / 2} fate={t.fate} />}
            <text x={x + (t.fate ? 26 : 10)} y={y + (t.note ? 17.5 : 24.5)}>
              {t.name}
            </text>
            {t.note && (
              <text className="soft" x={x + (t.fate ? 26 : 10)} y={y + 31}>
                {t.note}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
export function JobsArt({ a }: { a: Of<'jobs'> }) {
  const label = a.tasks
    .map(
      (t) =>
        t.name +
        (t.note ? ` (${t.note})` : '') +
        (t.fate ? ', ' + words[t.fate] : '') +
        (t.needs.length ? ', after ' + t.needs.map((k) => a.tasks[k].name).join(' and ') : ''),
    )
    .join('. ')
  return (
    <figure className="cb-art">
      <Plan tasks={a.tasks} label={label} />
      <Say say={a.say} />
    </figure>
  )
}

// Commits as dots on lines
export function TrunkArt({ a }: { a: Of<'trunk'> }) {
  const last = Math.max(
      ...a.limbs.flatMap((l) => [...l.dots.map((d) => d.at), l.into ?? 0, l.from ?? 0]),
      1,
    ),
    left = 12 + 7.2 * Math.max(...a.limbs.map((l) => l.name.length)) + 16,
    x = (at: number) => left + (at / last) * (378 - left),
    y = (row: number) => 30 + row * 48
  const said = (d: Dot) => (d.say || 'commit') + (d.fate ? ` (${words[d.fate]})` : '')
  const label = a.limbs
    .map((l) => `${l.name}: ${l.dots.map(said).join(', ') || 'nothing yet'}`)
    .join('. ')
  return (
    <figure className="cb-art">
      <svg
        className="cb-trunk"
        viewBox={`0 0 400 ${y(a.limbs.length - 1) + 32}`}
        role="img"
        aria-label={label}
      >
        {a.limbs.map((l, i) => {
          const all = l.dots.map((d) => d.at),
            c = cabinTones[['gray', 'blue', 'coral', 'violet', 'green', 'sun'][i % 6]],
            first = Math.min(...all),
            end = Math.max(...all)
          return (
            <g key={l.name} style={{ '--tone': c } as CSSProperties}>
              <path
                className="limb"
                d={
                  l.from === undefined
                    ? `M${x(first)} ${y(i)}H${x(Math.max(end, last))}`
                    : `M${x(l.from)} ${y(0)}C${x(l.from) + 14} ${y(0)} ${x(l.from) + 4} ${y(i)} ${x(first)} ${y(i)}H${x(end)}` +
                      (l.into === undefined
                        ? ''
                        : `C${x(l.into) - 4} ${y(i)} ${x(l.into) - 14} ${y(0)} ${x(l.into)} ${y(0)}`)
                }
              />
            </g>
          )
        })}
        {a.limbs.map((l, i) => (
          <g
            key={l.name}
            style={
              {
                '--tone': cabinTones[['gray', 'blue', 'coral', 'violet', 'green', 'sun'][i % 6]],
              } as CSSProperties
            }
          >
            <text x="6" y={y(i) + 4.5}>
              {l.name}
            </text>
            {l.dots.map((d) => (
              <g key={d.at}>
                {d.fate ? (
                  <Sign x={x(d.at)} y={y(i)} r={8.5} fate={d.fate} />
                ) : (
                  <circle className="dot" cx={x(d.at)} cy={y(i)} r="7" />
                )}
                {d.say && (
                  <text
                    className="soft"
                    x={Math.min(x(d.at), 396 - d.say.length * 3)}
                    y={y(i) + (i ? 22 : -14)}
                    textAnchor="middle"
                  >
                    {d.say}
                  </text>
                )}
              </g>
            ))}
          </g>
        ))}
      </svg>
      <Say say={a.say} />
    </figure>
  )
}

// Machines, each a cabin with its version in the window
export function Fleet({ packs }: { packs: Of<'fleet'>['packs'] }) {
  const all = packs.flatMap((p) => p.posts.flatMap((x) => (x ? [x.version] : [])))
  return (
    <div className="cb-fleet">
      {packs.map((p) => (
        <div key={p.name}>
          <span>
            <b>{p.name}</b>
            {p.share && <small>{p.share}</small>}
          </span>
          <ul>
            {p.posts.map((x, i) => (
              <li key={i} className={x ? undefined : 'none'}>
                <svg
                  viewBox="-21 -5 42 44"
                  role="img"
                  aria-label={x ? x.version + (x.fate ? ', ' + words[x.fate] : '') : 'empty place'}
                >
                  {x ? (
                    <Cabin
                      x={0}
                      y={0}
                      fill={x.fate === 'skip' ? cabinTones.gray : hueOf(all, x.version)}
                      bad={x.fate === 'bad'}
                      faint={x.fate === 'on' || x.fate === 'wait' || x.fate === 'skip'}
                    >
                      <text y="22.7">{x.version}</text>
                    </Cabin>
                  ) : (
                    <rect className="gap" x="-16" y="10" width="32" height="26" rx="5" />
                  )}
                </svg>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
export const FleetArt = ({ a }: { a: Of<'fleet'> }) => (
  <figure className="cb-art">
    <Fleet packs={a.packs} />
    <Say say={a.say} />
  </figure>
)

// A package with everything that’s written on it
export const CrateArt = ({ a }: { a: Of<'crate'> }) => (
  <figure className="cb-art">
    <div className="cb-crate">
      <svg viewBox="-60 -8 120 116" aria-hidden="true">
        <path className="rope" d="M-60 6L60 -8" />
        <Cabin x={0} y={-1} k={2.7} fill={cabinTones[a.tone] ?? cabinTones.sun}>
          <path
            className="pack"
            d="M-6 17L0 14.800L6 17V22.800L0 25L-6 22.800ZM-6 17L0 19.200L6 17M0 19.200V25"
          />
        </Cabin>
      </svg>
      <div>
        <b>
          <Inline text={a.name} />
        </b>
        <dl>
          {a.tags.map((t) => (
            <div key={t[0]} data-bad={t[2] || undefined}>
              <dt>{t[0]}</dt>
              <dd>
                <Inline text={t[1]} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
    <Say say={a.say} />
  </figure>
)
