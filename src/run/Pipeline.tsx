import { useState, type CSSProperties } from 'react'
import { Check, ChevronRight, Ellipsis, FileText, Minus, Square, TriangleAlert, X } from 'lucide-react'
import {
  ended,
  lasted,
  type Flow,
  type Job,
  type Lang,
  type Mark,
  type Run,
  type Stepped,
} from './model'
import { Inline } from '../read/Text'
import { shelves } from './flow/shelf'

// What the practice pipeline shows: a card for every run, with its jobs on a clock and their steps below.
const icons: Record<Mark, typeof Check> = {
  ok: Check,
  bad: X,
  soft: TriangleAlert,
  skip: Minus,
  stop: Square,
  wait: Ellipsis,
}
const Badge = ({ of }: { of: Mark }) => {
  const Icon = icons[of]
  return (
    <i className="flow-badge" data-mark={of} role="img" aria-label={ended[of]}>
      <Icon />
    </i>
  )
}
// Runs that overlap share one clock, so that the picture shows who was first.
export type Clock = { from: number; to: number }
export function clocks(all: Flow[]): Clock[] {
  const out: Clock[] = []
  let now: Clock | undefined
  for (const f of all) {
    const end = Math.max(f.at + f.took, ...f.jobs.map((j) => f.at + j.to))
    if (now && f.jobs.length && f.at <= now.to) now.to = Math.max(now.to, end)
    else now = { from: f.at, to: Math.max(end, f.at + 1) }
    out.push(now)
  }
  return out
}
const steps = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 21600, 86400, 604800]
function ticks(span: number) {
  const gap = steps.find((s) => span / s <= 5) ?? span
  return Array.from({ length: Math.floor(span / gap) + 1 }, (_, i) => i * gap)
}
// The job and the step that are open at first: what the program names, or what went wrong
const firstJob = (f: Flow) => {
  const named = f.jobs.find((j) => j.id === f.show?.job || j.name === f.show?.job)
  return (
    named ??
    f.jobs.find((j) => j.state === 'bad' && !j.kept) ??
    f.jobs.findLast((j) => j.steps.length && !j.kept) ??
    f.jobs[0]
  )
}
const firstStep = (f: Flow, j: Job) =>
  j.steps.find((s) => f.show?.step && s.name.startsWith(f.show.step)) ??
  j.steps.find((s) => s.state === 'bad' || s.state === 'stop') ??
  j.steps.findLast((s) => s.state !== 'skip' && s.log.length > 1 && !/^(Post |Set up job)/.test(s.name))

// With `calm`, a run that went well keeps its steps to itself until somebody asks.
export function FlowView({ f, clock, calm }: { f: Flow; clock: Clock; calm?: boolean }) {
  const [open, set] = useState<string | null>(() =>
    calm && f.state === 'ok' && !f.show ? null : (firstJob(f)?.name ?? null),
  )
  const span = clock.to - clock.from,
    job = f.jobs.find((j) => j.name === open),
    late = f.at - clock.from
  const at = (s: number) => ((late + s) / span) * 100
  return (
    <figure className="flow" data-mark={f.state}>
      <figcaption>
        <Badge of={f.state} />
        <span>
          <b>
            {f.name}
            {f.no ? ` #${f.no}` : ''}
          </b>
          {f.again && <em>Attempt {f.again}</em>}
          <small>
            {f.say} · {f.cause} · {f.by}
          </small>
        </span>
        {f.jobs.length > 0 && <time>{lasted(f.took)}</time>}
      </figcaption>
      {f.why && (
        <p className="flow-why">
          <Inline text={f.why} />
        </p>
      )}
      {f.jobs.length > 0 && (
        <div className="flow-chart">
          <div className="flow-axis" aria-hidden="true">
            {ticks(span).map((t) => (
              <span
                key={t}
                style={{ '--at': (t / span) * 100 + '%' } as CSSProperties}
                data-end={t / span > 0.94 || undefined}
              >
                {lasted(t).replace(/ 0s$/, '')}
              </span>
            ))}
          </div>
          <ul>
            {f.jobs.map((j) => (
              <li key={j.name}>
                <button
                  aria-expanded={open === j.name}
                  aria-label={`${j.name}: ${ended[j.state]}${j.to > j.from ? `, ${lasted(j.to - j.from)}` : ''}`}
                  onClick={() => set(open === j.name ? null : j.name)}
                >
                  <span className="flow-name">
                    <Badge of={j.state} />
                    <span>{j.name}</span>
                    {j.to > j.from && <time>{lasted(j.to - j.from)}</time>}
                  </span>
                  <span className="flow-track">
                    {j.from > j.ready && (
                      <i
                        className="flow-idle"
                        style={
                          {
                            '--at': at(j.ready) + '%',
                            '--long': ((j.from - j.ready) / span) * 100 + '%',
                          } as CSSProperties
                        }
                      />
                    )}
                    {j.state === 'wait' && (
                      <i
                        className="flow-idle"
                        style={
                          {
                            '--at': at(j.ready) + '%',
                            '--long': 100 - at(j.ready) + '%',
                          } as CSSProperties
                        }
                      />
                    )}
                    {j.steps.map((s, i) =>
                      s.to > s.from ? (
                        <i
                          key={i}
                          className="flow-bar"
                          data-mark={s.state}
                          data-setup={/^(Set up job|Post )/.test(s.name) || undefined}
                          style={
                            {
                              '--at': at(s.from) + '%',
                              '--long': ((s.to - s.from) / span) * 100 + '%',
                              '--when': at(s.from) / 100,
                              '--much': (s.to - s.from) / span,
                            } as CSSProperties
                          }
                        />
                      ) : null,
                    )}
                  </span>
                </button>
                {open === j.name && <Steps key={j.name} f={f} j={j} />}
                {open !== j.name && j.why && j.state !== 'ok' && j.why !== f.why && (
                  <p className="flow-why">
                    <Inline text={j.why} />
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {job === undefined && f.jobs.length > 0 && (
        <p className="flow-hint">Tap a job to see its steps.</p>
      )}
      {f.summary && (
        <div className="flow-note">
          <b>Summary</b>
          <pre>{f.summary.join('\n')}</pre>
        </div>
      )}
      {f.checks && (
        <div className="flow-note" data-open={f.checks.open || undefined}>
          <b>{f.checks.open ? 'This pull request can be merged' : 'Merging is blocked'}</b>
          <ul>
            {f.checks.rows.map((r) => (
              <li key={r.name}>
                <Badge of={r.state} />
                <span>
                  {r.name} <small>{r.say}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </figure>
  )
}
function Steps({ f, j }: { f: Flow; j: Job }) {
  const first = firstStep(f, j)
  return (
    <div className="flow-steps">
      {j.why && j.why !== f.why && (
        <p className="flow-why">
          <Inline text={j.why} />
        </p>
      )}
      {j.kept && <p className="flow-why">Kept from the attempt before.</p>}
      {j.steps.map((s, i) => (
        <Step key={i} s={s} open={s === first} />
      ))}
    </div>
  )
}
function Step({ s, open }: { s: Stepped; open: boolean }) {
  const head = (
    <>
      <Badge of={s.state} />
      <span>
        {s.name}
        {s.why && <small> {s.why}</small>}
      </span>
      {s.state !== 'skip' && <time>{lasted(s.to - s.from)}</time>}
    </>
  )
  if (!s.log.length) return <p className="flow-step">{head}</p>
  return (
    <details open={open}>
      <summary className="flow-step">
        <ChevronRight />
        {head}
      </summary>
      <pre tabIndex={0} aria-label={'Log of ' + s.name}>
        {s.log.map((l, i) => (
          <span key={i} data-tone={l.tone} children={(l.text || ' ') + '\n'} />
        ))}
      </pre>
    </details>
  )
}

// The commits, files and settings that are there before anything runs
export function Shelves({ r }: { r: Run }) {
  const { groups, notes } = shelves(r.before)
  const [seen, see] = useState('')
  const all = groups.flatMap((g, i) => g.files.map((x) => ({ ...x, key: i + x.name }))),
    text = all.find((x) => x.key === seen)?.text
  return (
    <div className="run-shelf flow-shelf">
      {groups.map((g, i) => (
        <p className="run-files" key={i}>
          <span>{g.title}</span>
          {g.files.map((x) => (
            <button
              key={x.name}
              aria-expanded={seen === i + x.name}
              onClick={() => see(seen === i + x.name ? '' : i + x.name)}
            >
              <FileText />
              {x.name}
            </button>
          ))}
        </p>
      ))}
      {notes.length > 0 && <p className="flow-notes">{notes.join(' · ')}</p>}
      {text !== undefined && <pre tabIndex={0} aria-label={seen.slice(1)} children={text} />}
    </div>
  )
}
// How the edited file is colored
export const tongue = (name: string): Lang =>
  /\.py$/.test(name)
    ? 'python'
    : /\.ya?ml$/.test(name)
      ? 'yaml'
      : /Dockerfile$/.test(name)
        ? 'docker'
        : 'shell'
