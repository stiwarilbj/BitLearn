import { build, Code, type Program } from './steps.ts'
import * as T from './things.ts'
import type { Thread, Val } from './things.ts'
import {
  alarm,
  rung,
  boot,
  called,
  describe,
  over,
  ready,
  ring,
  settle,
  step,
  stuck,
  type Said,
  type Wish,
  type World,
} from './machine.ts'

// Tries every order in which the threads of a program can take their steps, and counts them.
// Two orders that lead to the same situation go on together, so 184,756 orders need only 121 situations.
export type Outcome = {
  text: string
  kind: 'end' | 'stuck' | 'error'
  // How many orders end like this. With a loop that can turn forever, there’s no such number.
  count: bigint | null
  // The shortest order that ends like this
  way: number[]
}
export type Orders = {
  total: bigint | null
  outcomes: Outcome[]
  states: number
  // There’s an order in which everybody keeps moving, but nobody gets anywhere.
  endless: boolean
  // There were too many situations to look at all of them.
  cut: boolean
}

// A copy of a running program. What never changes, such as its code, stays shared.
export function copy(w: World): World {
  const seen = new Map<object, object>()
  const go = (v: unknown): unknown => {
    if (typeof v !== 'object' || v === null || v instanceof Code) return v
    const was = seen.get(v)
    if (was) return was
    if (Array.isArray(v)) {
      const a: unknown[] = Array(v.length)
      seen.set(v, a)
      for (let i = 0; i < v.length; i++) a[i] = go(v[i])
      return a
    }
    if (v instanceof Map) {
      const m = new Map()
      seen.set(v, m)
      v.forEach((x, k) => m.set(k, go(x)))
      return m
    }
    const { t } = v as { t?: string }
    if (
      t === 'real' ||
      t === 'module' ||
      (t === 'class' && (v as T.Cls).native) ||
      (t === 'nat' && !(v as T.Nat).of)
    )
      return v
    const o: Record<string, unknown> = {}
    seen.set(v, o)
    for (const k in v) o[k] = go((v as Record<string, unknown>)[k])
    return o
  }
  const { program, _watch, _said, ...rest } = w
  return {
    ...(go(rest) as Omit<World, 'program' | '_watch' | '_said'>),
    program,
    _watch: null,
    _said: _said && [],
  }
}
// Describes a situation completely, so that two equal ones get the same text.
const codes = new WeakMap<Code, number>()
let nextCode = 0
export function sign(w: World): string {
  const seen = new Map<object, number>()
  let s = ''
  const go = (v: unknown): void => {
    switch (typeof v) {
      case 'number':
        s += v + ','
        return
      case 'string':
        s += '"' + v + '",'
        return
      case 'boolean':
        s += v ? 'T' : 'F'
        return
      case 'undefined':
        s += '-'
        return
    }
    if (v === null) {
      s += 'N'
      return
    }
    if (v instanceof Code) {
      if (!codes.has(v)) codes.set(v, ++nextCode)
      s += 'c' + codes.get(v)
      return
    }
    const o = v as Record<string, unknown> & { t?: string }
    if (o.t === 'real') {
      s += (v as T.Real).n + 'r'
      return
    }
    const was = seen.get(o)
    if (was !== undefined) {
      s += '#' + was
      return
    }
    seen.set(o, seen.size)
    if (Array.isArray(v)) {
      s += '['
      v.forEach(go)
      s += ']'
      return
    }
    if (v instanceof Map) {
      s += '{'
      v.forEach((x, k) => {
        s += k + ':'
        go(x)
      })
      s += '}'
      return
    }
    if (o.t === 'module' || (o.t === 'class' && (v as unknown as T.Cls).native)) {
      s += o.t[0] + (v as { name: string }).name
      return
    }
    if (o.t === 'thread' && (v as unknown as Thread).state === 'done') {
      const t = v as unknown as Thread
      s += '(done' + t.id
      go(t.value)
      go(t.error)
      // What it wrote may still be on its way to the others.
      if (t.pad?.length) go(t.pad)
      if (t.last !== undefined && t.loop) s += ' '
      s += ')'
      return
    }
    s += '('
    for (const k in o) {
      if (
        k[0] === '_' ||
        k === 'label' ||
        k === 'mark' ||
        k === 'shared' ||
        k === 'last' ||
        o[k] === undefined
      )
        continue
      s += k + '='
      go(o[k])
    }
    s += ')'
  }
  go(w.vars)
  for (const t of w.threads) go(t)
  s += '|' + w.busy + '|' + w.line.join() + '|' + w.dice + '|'
  // Whoever has waited longer for the event loop goes first.
  const waiting = w.threads.filter(
    (t) => t.loop && t.state === 'on' && t.id !== w.busy && !w.line.includes(t.id),
  )
  s += waiting
    .sort((a, b) => (a._turn ?? 0) - (b._turn ?? 0))
    .map((t) => t.id)
    .join()
  return s + '|' + w.text
}
export const nobodyElse = (w: World, t: Thread) => w.threads.every((o) => o === t || !ready(w, o))

// How a program has ended, in words
export function ending(w: World): { text: string; kind: Outcome['kind'] } {
  const bad = w.threads.filter(
      (t) => t.error && !t.heard && !(t.loop && t.error.cls.name === 'CancelledError'),
    ),
    left = stuck(w)
  const parts = [w.text.replace(/\n$/, '')].filter(Boolean)
  for (const t of bad) if (!t.loop) parts.push(`${called(t)} stops with ${describe(t.error!)}`)
  if (left.length) parts.push(`Stuck: ${left.map((t) => waiting(w, t)).join(', ')}`)
  return {
    text: parts.join('\n') || 'no output',
    kind: left.length ? 'stuck' : bad.some((t) => !t.loop) ? 'error' : 'end',
  }
}
const the = (v: T.Thing | undefined, or: string) => (v && 'label' in v && v.label) || or
// What a thread that can’t go on is waiting for
export function waiting(w: World, t: Thread): string {
  const h = t.hold
  if (h?.why === 'cue') {
    const c = h.of as T.Cond
    return `${called(t)} waits for a call at ${the(c, the(c.lock, 'the condition'))}`
  }
  if (h?.why === 'gate') return `${called(t)} waits at ${the(h.of, 'the barrier')}`
  if (h?.why === 'wait') return `${called(t)} waits for the event loop`
  const f = t.frames.at(-1)
  if (!f) return called(t)
  const [op, a] = f.code.body[f.at]
  let v = f.pile.at(-1) as Val
  if (op === 'call') {
    const [n, keys, star] = a as [number, string[], boolean]
    const fn = f.pile[f.pile.length - 1 - n - keys.length - (star ? 1 : 0)]
    if (T.isThing(fn) && fn.t === 'nat' && fn.of) v = fn.of
  }
  if (!T.isThing(v)) return called(t) + ' waits'
  if (v.t === 'todo' && v.of) v = v.of
  if (v.t === 'thread') return `${called(t)} waits for ${called(v)}`
  if (v.t === 'lock' || v.t === 'cond') {
    const l = v.t === 'lock' ? v : v.lock
    return `${called(t)} waits for ${the(v, 'the lock')}${l.by === null ? '' : l.by === t.id ? ', which it has itself' : ', which ' + called(w.threads[l.by]) + ' has'}`
  }
  return `${called(t)} waits for ${the(v, v.t === 'queue' ? 'the queue' : v.t === 'pool' ? 'its jobs' : v.t === 'todo' ? 'the others' : 'it')}`
}

type Node = {
  out: [to: number, who: number[]][]
  from: number
  by: number[]
  end?: { text: string; kind: Outcome['kind'] }
  on: number[]
}
export type Search = {
  most?: number
  // How often a thread may be interrupted although it could go on
  switches?: number
}
// The search itself. It pauses once in a while, so that a page can stay responsive.
export function* search(
  program: Program,
  wish: Wish = {},
  { most = 15000, switches }: Search = {},
): Generator<number, Orders> {
  const nodes: Node[] = [],
    known = new Map<string, number>()
  const first = boot(program, { loose: true, ...wish })
  first._said = null
  const todo: { w: World; id: number; last: number; left: number }[] = []
  let cut = false
  const visit = (w: World, from: number, by: number[], last: number, left: number): number => {
    const key = sign(w) + (switches === undefined ? '' : `|${last}|${left}`),
      was = known.get(key)
    if (was !== undefined) return was
    const id = nodes.length,
      node: Node = { out: [], from, by, on: [] }
    nodes.push(node)
    known.set(key, id)
    if (over(w)) node.end = ending(w)
    else todo.push({ w, id, last, left })
    return id
  }
  visit(first, -1, [], -1, switches ?? 0)
  for (let i = 0; i < todo.length; i++) {
    if (nodes.length > most) {
      cut = true
      break
    }
    if (i % 200 === 199) yield nodes.length
    const { w, id, last, left } = todo[i],
      node = nodes[id]
    todo[i] = null!
    let who = w.threads.filter((t) => ready(w, t)).map((t) => t.id)
    const late = !who.length
    if (late) who = w.threads.filter((t) => alarm(t) !== null && !rung(w, t)).map((t) => t.id)
    if (!who.length) {
      node.end = ending(w)
      continue
    }
    node.on = who
    who.forEach((t, k) => {
      const cost = switches !== undefined && last >= 0 && t !== last && who.includes(last) ? 1 : 0
      if (cost > left) return
      const next = k < who.length - 1 ? copy(w) : w,
        it = next.threads[t]
      if (late) ring(it)
      if (late && !ready(next, it)) settle(next)
      else step(next, it)
      const to = visit(next, id, [t], t, left - cost)
      node.out.push([to, [t]])
    })
  }
  return summed(nodes, cut)
}
function summed(nodes: Node[], cut: boolean): Orders {
  // Every situation comes after the ones that lead to it, unless they go around in circles.
  const into = nodes.map(() => 0),
    count: bigint[] = nodes.map(() => 0n)
  nodes.forEach((n) => n.out.forEach(([to]) => into[to]++))
  count[0] = 1n
  const line = into[0] ? [] : [0]
  for (let i = 0; i < line.length; i++)
    for (const [to] of nodes[line[i]].out) {
      count[to] += count[line[i]]
      if (!--into[to]) line.push(to)
    }
  const loops = line.length < nodes.length
  const outcomes = new Map<string, Outcome>()
  nodes.forEach((n, i) => {
    if (!n.end) return
    const key = n.end.kind + n.end.text,
      o = outcomes.get(key)
    if (o) {
      if (o.count !== null) o.count += count[i]
      return
    }
    const way: number[] = []
    for (let k = i; k > 0; k = nodes[k].from) way.unshift(...nodes[k].by)
    outcomes.set(key, { ...n.end, count: loops || cut ? null : count[i], way })
  })
  const all = [...outcomes.values()]
  if (!loops && !cut) all.sort((a, b) => (a.count! === b.count! ? 0 : a.count! < b.count! ? 1 : -1))
  return {
    total: loops || cut ? null : all.reduce((s, o) => s + o.count!, 0n),
    outcomes: all,
    states: nodes.length,
    endless: loops && circles(nodes),
    cut,
  }
}
// Looks for a circle in which every thread that wants to move does move, and still nothing ever ends.
function circles(nodes: Node[]): boolean {
  const index: number[] = [],
    low: number[] = [],
    on: boolean[] = [],
    pile: number[] = []
  let n = 0,
    hit = false
  for (let root = 0; root < nodes.length && !hit; root++) {
    if (index[root] !== undefined) continue
    const work: [number, number][] = [[root, 0]]
    while (work.length) {
      const at = work[work.length - 1],
        [v, i] = at
      if (!i) {
        index[v] = low[v] = n++
        pile.push(v)
        on[v] = true
      }
      if (i < nodes[v].out.length) {
        at[1]++
        const [to] = nodes[v].out[i]
        if (index[to] === undefined) work.push([to, 0])
        else if (on[to]) low[v] = Math.min(low[v], index[to])
        continue
      }
      work.pop()
      if (work.length) low[work[work.length - 1][0]] = Math.min(low[work[work.length - 1][0]], low[v])
      if (low[v] !== index[v]) continue
      const ring = new Set<number>()
      for (;;) {
        const x = pile.pop()!
        on[x] = false
        ring.add(x)
        if (x === v) break
      }
      const moved = new Set<number>()
      let inside = false
      ring.forEach((x) =>
        nodes[x].out.forEach(([to, who]) => {
          if (ring.has(to)) {
            inside = true
            who.forEach((t) => moved.add(t))
          }
        }),
      )
      if (!inside) continue
      // Fair means: whoever can always move also gets a turn.
      const always = nodes[v].on.filter((t) => [...ring].every((x) => nodes[x].on.includes(t)))
      if (always.every((t) => moved.has(t))) hit = true
    }
  }
  return hit
}
export function explore(text: string | Program, wish: Wish = {}, more: Search = {}): Orders {
  const it = search(typeof text === 'string' ? build(text) : text, wish, more)
  for (;;) {
    const { done, value } = it.next()
    if (done) return value
  }
}
// Replays one certain order and says what happened.
export function replay(program: Program, way: number[], wish: Wish = {}): { w: World; said: Said[] } {
  const w = boot(program, { loose: true, ...wish })
  for (const id of way) {
    const t = w.threads[id]
    if (!w.threads.some((x) => ready(w, x))) ring(t)
    if (ready(w, t)) step(w, t)
    else settle(w)
  }
  return { w, said: w._said ?? [] }
}
