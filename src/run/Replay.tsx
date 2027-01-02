import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { Shapes } from '../structures/Shapes'
import type { Part, TreeNode } from '../structures/scene'
import type { Replay } from './model'

const most = 42
// “[5, 2, 8]” is “5 2 8” in the small boxes of the tree.
const small = (s: string, room = 13) => {
  const text = s.replace(/[[\](){}',]/g, '').replace(/ … .*/, ' …')
  if (text.length <= room) return text
  const cut = text.slice(0, room - 1)
  return (cut.includes(' ') ? cut.slice(0, cut.lastIndexOf(' ')) : cut) + ' …'
}
// The calls of a function that calls itself. The one at work is yellow, the ones that wait for it are
// white, and finished ones are green, with their result below.
export function callTree(r: Replay, at: number): { part?: Part; made: number; again: number } {
  const again = new Set<string>()
  const up = (i: number): number[] => (i ? [i, ...up(r.calls[i - 1]?.[0] ?? 0)] : [])
  for (const [by, name] of r.calls) if (up(by).some((i) => r.calls[i - 1]?.[1] === name)) again.add(name)
  const own = r.calls.flatMap((c, i) => (again.has(c[1]) ? [i + 1] : []))
  if (!own.length) return { made: 0, again: 0 }
  const seen = new Set<string>()
  let twice = 0
  for (const i of own) {
    const key = r.calls[i - 1][1] + r.calls[i - 1][2]
    if (seen.has(key)) twice++
    seen.add(key)
  }
  if (r.made > r.calls.length || own.length > most) return { made: r.made, again: twice }
  const several = new Set(own.map((i) => r.calls[i - 1][1])).size > 1
  const nodes = new Map<number, TreeNode>(),
    roots: string[] = []
  const here = r.steps[at]?.[1] ?? 0
  const results = own.some((i) => r.calls[i - 1][3] !== null)
  for (const i of own) {
    const [by, name, given, result, from, to] = r.calls[i - 1]
    const begun = from <= at,
      over = to >= 0 && to <= at
    nodes.set(i, {
      id: 'c' + i,
      text: several || !given ? small(name + ' ' + given) : small(given),
      sub:
        !results || !begun ? undefined : !over ? '…' : result === null ? undefined : small(result, 12),
      tone: !begun ? 'gone' : over ? 'good' : i === here ? 'hot' : undefined,
      kids: [],
    })
    const parent = up(by).find((k) => nodes.has(k))
    if (parent) nodes.get(parent)!.kids.push(['c' + i, ''])
    else roots.push('c' + i)
  }
  // The results below the boxes need the same room from the first step on.
  const list = [...nodes.values()]
  if (results) list[0].sub ??= '…'
  return { part: { kind: 'tree', calls: true, nodes: list, roots }, made: own.length, again: twice }
}

// The run of a program, one line after the other
// A program with a handful of steps, and nothing that repeats, is clear without a film.
export const worth = (r: Replay) => r.steps.length > 5 || r.calls.length > 0
export function ReplayView({
  r,
  at,
  go,
  code,
}: {
  r: Replay
  at: number
  go: (n: number) => void
  code: string[]
}) {
  const last = r.steps.length - 1
  const [on, play] = useState(false)
  useEffect(() => {
    if (!on) return
    if (at >= last) return play(false)
    const id = setTimeout(() => go(at + 1), last > 120 ? 160 : last > 40 ? 320 : 650)
    return () => clearTimeout(id)
  }, [on, at, last])
  const [line, call] = r.steps[at] ?? [0, 0]
  const names = useMemo(() => {
    const all = new Map<string, { value: string; fresh: boolean }>()
    r.steps.slice(0, at + 1).forEach(([, who, now], i) => {
      if (who !== call) return
      // What the last line of this call has changed
      for (const v of all.values()) v.fresh = false
      for (const [name, value] of now) all.set(name, { value, fresh: i === at })
    })
    return [...all]
  }, [r, at, call])
  const path: string[] = []
  for (let i = call; i; i = r.calls[i - 1]?.[0] ?? 0) {
    const c = r.calls[i - 1]
    path.unshift(c ? `${c[1]}(${c[2]})` : '…')
  }
  const tree = useMemo(() => callTree(r, at), [r, at])
  const step = (to: number) => {
    play(false)
    go(Math.min(last, Math.max(0, to)))
  }
  const whole = r.total >= r.steps.length + 1
  return (
    <section className="run-replay" aria-label="Step by step">
      <div className="shape-steps">
        <button aria-label="One step back" disabled={at === 0} onClick={() => step(at - 1)}>
          <ChevronLeft />
        </button>
        <button
          aria-label={on ? 'Pause' : 'Play the steps'}
          onClick={() => {
            if (!on && at >= last) go(0)
            play(!on)
          }}
        >
          {on ? <Pause /> : <Play />}
        </button>
        <button aria-label="One step on" disabled={at >= last} onClick={() => step(at + 1)}>
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Step"
          min={0}
          max={last}
          value={at}
          onChange={(e) => step(+e.target.value)}
        />
      </div>
      <p className="run-now">
        {line ? (
          <>
            <b>Next is line {line}</b> <code>{code[line - 1]?.trim()}</code>
          </>
        ) : (
          <b>
            {r.total.toLocaleString('en-US')} {r.total === 1 ? 'step' : 'steps'} in all
          </b>
        )}
      </p>
      {path.length > 0 && <p className="run-path">{path.slice(-3).join(' › ')}</p>}
      {names.length > 0 && (
        <dl className="run-names">
          {names.map(([name, { value, fresh }]) => (
            <div key={name} data-fresh={fresh || undefined}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {tree.part && <Shapes scene={{ parts: [tree.part] }} />}
      {tree.made > 0 && (
        <p className="run-calls">
          {tree.made.toLocaleString('en-US')} calls
          {!tree.part && ', too many to draw'}
          {tree.again > 0 && `, and ${tree.again} of them ask something again`}
        </p>
      )}
      {whole && (
        <p className="run-calls">You can step through the first {last}. All of them are counted.</p>
      )}
    </section>
  )
}
