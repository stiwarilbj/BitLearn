import { useMemo, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Pause, Pencil, Play, RotateCcw } from 'lucide-react'
import type { Sims } from './model'
import { Do, Goal, Row, paint, useClock } from './kit'
import { execute, pointers, type Seen } from './python'

const flat = (v: Seen): string =>
  v.k === 'text'
    ? v.v
    : v.k === 'list'
      ? (v.kind === 'tuple' ? '(' : '[') +
        v.items.map(flat).join(', ') +
        (v.kind === 'tuple' ? ')' : ']')
      : v.k === 'dict'
        ? '{' + v.pairs.map(([a, b]) => flat(a) + (v.set ? '' : ': ' + flat(b))).join(', ') + '}'
        : v.name + ' #' + v.id
const Tag = ({ id }: { id: number }) => (
  <i className="code-tag" style={{ background: paint(id - 1) }}>
    #{id}
  </i>
)
function Value({
  v,
  old,
  marks,
  ids,
}: {
  v: Seen
  old?: Seen
  marks?: [string, number][]
  ids: boolean
}) {
  const deep = (x: Seen): ReactNode =>
    ids && x.k !== 'text' ? <Tag id={x.id} /> : x.k === 'thing' ? <Tag id={x.id} /> : flat(x)
  if (v.k === 'text') return <span className="code-one">{v.v}</span>
  if (v.k === 'thing')
    return (
      <span className="code-cells">
        {v.vars.map(([k, x]) => (
          <span key={k} className="code-pair">
            <small>{k}</small>
            <b>{deep(x)}</b>
          </span>
        ))}
      </span>
    )
  if (v.k === 'dict')
    return (
      <span className="code-cells">
        {!v.pairs.length && <em>empty</em>}
        {v.pairs.map(([k, x], i) => {
          const before = old?.k === 'dict' ? old.pairs.find((p) => flat(p[0]) === flat(k)) : undefined
          const fresh = old && (!before || flat(before[1]) !== flat(x))
          return (
            <span key={i} className={fresh ? 'code-pair new' : 'code-pair'}>
              {!v.set && <small>{flat(k)}</small>}
              <b>{v.set ? flat(k) : deep(x)}</b>
            </span>
          )
        })}
        {!!v.more && <em>and {v.more} more</em>}
      </span>
    )
  return (
    <span className="code-cells">
      {!v.items.length && <em>empty</em>}
      {v.items.map((x, i) => {
        const here = marks?.filter((m) => m[1] === i || (m[1] < 0 && m[1] + v.items.length === i)) ?? []
        const fresh = old?.k === 'list' && (!old.items[i] || flat(old.items[i]) !== flat(x))
        return (
          <span key={i} className={'code-cell' + (fresh ? ' new' : '') + (here.length ? ' here' : '')}>
            <b>{deep(x)}</b>
            <small>{here.length ? '↑ ' + here.map((m) => m[0]).join(', ') : i}</small>
          </span>
        )
      })}
      {!!v.more && <em>and {v.more} more</em>}
    </span>
  )
}
// Every object the current names can reach, once each.
function objects(vars: [string, Seen][]) {
  const all = new Map<number, Seen>()
  const go = (v: Seen) => {
    if (v.k === 'text' || all.has(v.id)) return
    all.set(v.id, v)
    if (v.k === 'list') v.items.forEach(go)
    else if (v.k === 'dict') v.pairs.forEach(([a, b]) => (go(a), go(b)))
    else v.vars.forEach((x) => go(x[1]))
  }
  vars.forEach((v) => go(v[1]))
  return [...all].sort((a, b) => a[0] - b[0])
}
export function CodeSim({ set }: { set: Sims['code'] }) {
  const [code, write] = useState(set.code),
    [draft, type] = useState<string | null>(null),
    [at, move] = useState(0)
  const run = useMemo(() => execute(code), [code])
  const marks = useMemo(() => pointers(code), [code])
  const last = run.steps.length - 1,
    now = run.steps[Math.min(at, last)],
    before = run.steps[Math.min(at, last) - 1]
  const [playing, turn] = useClock(() => {
    if (at >= last) return false
    move(at + 1)
  }, 420)
  const lines = code.split('\n')
  const ids = !!set.objects
  const failed = run.error && at === last
  const out = run.out.slice(0, now?.out ?? 0)
  const answer = Number(out.at(-1)?.match(/-?[\d.]+(?!.*\d)/)?.[0])
  return (
    <>
      <Goal
        now={{
          ended: +(at === last && !run.error && !run.cut),
          failed: +!!failed,
          steps: at === last && !run.error ? last : NaN,
          answer: at === last ? answer : NaN,
          edited: +(code !== set.code),
        }}
      />
      {draft !== null ? (
        <>
          <textarea
            className="code-edit"
            aria-label="Python code"
            value={draft}
            rows={Math.max(6, draft.split('\n').length + 1)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') type(null)
            }}
          />
          <Row>
            <Do
              main
              run={() => {
                write(draft)
                move(0)
                type(null)
              }}
            >
              <Play />
              Run this version
            </Do>
            <Do run={() => type(set.code)} off={draft === set.code}>
              <RotateCcw />
              Original code
            </Do>
          </Row>
        </>
      ) : (
        <>
          <div className="code-split">
            <ol className="code-lines" aria-label="Code">
              {lines.map((l, i) => (
                <li
                  key={i}
                  className={now?.line === i + 1 ? (failed ? 'here bad' : 'here') : ''}
                  aria-current={now?.line === i + 1 ? 'step' : undefined}
                >
                  <code>{l || ' '}</code>
                </li>
              ))}
            </ol>
            <div className="code-bar">
              <label className="sim-slide">
                <span>
                  Step {Math.min(at, last) + 1} of {last + 1}
                  {run.cut && '+'}
                </span>
                <input
                  type="range"
                  aria-label="Step"
                  max={last}
                  value={Math.min(at, last)}
                  onChange={(e) => {
                    turn(false)
                    move(+e.target.value)
                  }}
                />
              </label>
              <Row>
                <Do off={!at || playing} run={() => move(at - 1)}>
                  <ChevronLeft />
                  Back
                </Do>
                <Do main off={at >= last || playing} run={() => move(at + 1)}>
                  Next
                  <ChevronRight />
                </Do>
                <Do
                  off={last < 1}
                  run={() => {
                    if (at >= last) move(0)
                    turn(!playing)
                  }}
                >
                  {playing ? <Pause /> : <Play />}
                  {playing ? 'Pause' : 'Play'}
                </Do>
                <Do
                  run={() => {
                    turn(false)
                    type(code)
                  }}
                >
                  <Pencil />
                  Edit the code
                </Do>
              </Row>
              {run.cut && at >= last && (
                <p className="sim-note">
                  Stopped after {last + 1} steps. Is there a loop that never ends?
                </p>
              )}
            </div>
            <div className="code-state" aria-live="off">
              {(now?.frames ?? []).slice(-4).map((f, d, shown) => {
                const level = now.frames.length - shown.length + d
                const old = before?.frames[level]?.name === f.name ? before.frames[level] : undefined
                const names = new Map(f.vars)
                return (
                  <section key={level} className={d === shown.length - 1 ? 'top' : ''}>
                    <h4>
                      {f.name}
                      {level > 0 && '()'}
                    </h4>
                    {!f.vars.length && <em>Nothing stored yet</em>}
                    {f.vars.map(([name, v]) => {
                      const was = old?.vars.find((o) => o[0] === name)?.[1]
                      const spots = marks
                        .filter((m) => m[0] === name && names.has(m[1]))
                        .map((m): [string, number] => [m[1], Number(flat(names.get(m[1])!))])
                        .filter((m) => Number.isInteger(m[1]))
                      const fresh = before && (!was || flat(was) !== flat(v))
                      return (
                        <div key={name} className={fresh ? 'code-var new' : 'code-var'}>
                          <span>{name}</span>
                          {ids && v.k !== 'text' ? (
                            <Tag id={v.id} />
                          ) : (
                            <Value v={v} old={was} marks={spots} ids={ids} />
                          )}
                        </div>
                      )
                    })}
                  </section>
                )
              })}
              {ids && !!now && (
                <section className="top">
                  <h4>Objects in memory</h4>
                  {objects(now.frames.flatMap((f) => f.vars)).map(([id, v]) => (
                    <div key={id} className="code-var">
                      <Tag id={id} />
                      <Value v={v} ids />
                    </div>
                  ))}
                </section>
              )}
            </div>
            <pre className="code-out" aria-live="polite">
              {failed
                ? out.concat(run.error!.text).join('\n')
                : now?.back !== undefined
                  ? out.concat('↩ returns ' + now.back).join('\n')
                  : out.join('\n') || 'Nothing printed yet'}
            </pre>
          </div>
        </>
      )}
    </>
  )
}
