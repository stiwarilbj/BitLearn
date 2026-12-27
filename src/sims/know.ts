import type { Box, Knot } from '../read/plan'
import { names, writes, type Fn, type Ins } from '../run/minnow/draft.ts'
import { pure } from '../run/minnow/better.ts'
import { above, flow, live, liveAt, loops, ssa } from '../run/minnow/flow.ts'
import { compile } from '../run/minnow/index.ts'
import { every, parse, twig, type Expr } from '../run/minnow/tree.ts'
import { flat, main, type Flat } from './drafts.ts'

// Models for the unit about what can be known before a program runs
const own = (n: string) => !/^t\d+$/.test(n)

// ——— Is this still needed?
export const lampText =
  'let fog = 3\nlet gap = 2\nlet spare = fog * 8\nlet light = fog + gap\nflash(light)\ndark(gap)'
export type Life = {
  lines: Flat[]
  names: string[]
  // After each line: whose value will be read later?
  after: Set<string>[]
  dead: number[]
  width: number
}
export function lives(code: string): Life | string {
  const m = main(code)
  if (typeof m === 'string') return m
  const { fn } = m,
    w = flow(fn),
    l = live(fn, w),
    lines = flat(fn),
    by = new Map(fn.blocks.map((b) => [b.name, { b, at: liveAt(b, l.out.get(b.name)!).after }]))
  const after = lines.map((x) => {
    const { b, at } = by.get(x.block)!
    return x.at < b.ins.length ? at[x.at] : l.out.get(x.block)!
  })
  const list: string[] = []
  for (const b of fn.blocks)
    for (const x of b.ins)
      for (const n of [...names(x), writes(x)]) if (n && !list.includes(n)) list.push(n)
  const dead = lines.flatMap((x, i) => {
    const ins = by.get(x.block)!.b.ins[x.at],
      to = ins && writes(ins)
    return to && pure(ins) && !after[i].has(to) ? [i] : []
  })
  return { lines, names: list, after, dead, width: Math.max(0, ...after.map((s) => s.size)) }
}

// ——— Which value arrives?
export const arriveText = 'let fog = 7\nlet light = 1\nif fog > 5 {\n  light = 9\n}\nflash(light)'
export type Use = { line: number; name: string; from: number[] }
export function arrivals(code: string): Use[] | string {
  const m = main(code)
  if (typeof m === 'string') return m
  const { fn } = m,
    w = flow(fn),
    out = new Map<string, Set<string>>(w.order.map((n) => [n, new Set<string>()])),
    uses = new Map<string, Use>()
  const pass = (n: string, note: boolean) => {
    const now = new Set<string>()
    w.before.get(n)!.forEach((p) => out.get(p)?.forEach((d) => now.add(d)))
    const b = w.by.get(n)!
    for (const x of [...b.ins, b.end]) {
      if (note)
        for (const name of new Set(names(x).filter(own))) {
          const key = `${x.line} ${name}`,
            u = uses.get(key) ?? { line: x.line, name, from: [] }
          for (const d of now) {
            const [who, line] = d.split(' ')
            if (who === name && !u.from.includes(+line)) u.from.push(+line)
          }
          uses.set(key, u)
        }
      const to = writes(x)
      if (to && own(to)) {
        for (const d of now) if (d.split(' ')[0] === to) now.delete(d)
        now.add(`${to} ${x.line}`)
      }
    }
    const grown = now.size !== out.get(n)!.size
    out.set(n, now)
    return grown
  }
  for (let moved = true; moved;) moved = w.order.map((n) => pass(n, false)).some(Boolean)
  w.order.forEach((n) => pass(n, true))
  // A hidden counter of “repeat” isn’t something that anybody has written.
  const words = new Set(parse(code).tokens.map((t) => t.text))
  return [...uses.values()]
    .filter((u) => words.has(u.name))
    .map((u) => ({ ...u, from: u.from.sort((a, b) => a - b) }))
    .sort((a, b) => a.line - b.line)
}

// ——— Round and round, until nothing moves
export const calmText =
  'let fog = 3\nlet left = 4\nlet gap = 1\nwhile left > 0 {\n  if left > 2 {\n    flash(fog)\n  } else {\n    flash(1)\n  }\n  left = left - 1\n}\ndark(gap)'
export type Known = Record<string, string[]>
export const calmMap = () => {
  const { fn } = main(calmText) as { fn: Fn },
    w = flow(fn)
  return { fn, order: w.order, after: w.after }
}
// What a block needs at its start, going by what the next ones say at the moment
export function visit(fn: Fn, known: Known, n: string): string[] {
  const b = fn.blocks.find((x) => x.name === n)!,
    to = b.end.op === 'go' ? [b.end.go] : b.end.op === 'if' ? [b.end.yes, b.end.no] : [],
    out = new Set(to.flatMap((t) => known[t] ?? []))
  return [...liveAt(b, out).start].filter(own).sort()
}
export const calm = (fn: Fn, known: Known) =>
  fn.blocks.every((b) => visit(fn, known, b.name).join() === (known[b.name] ?? []).join())
// Somebody who goes through all blocks in a fixed order, again and again, until a whole round changes nothing
export function robot(fn: Fn, order: string[]): { visits: number; rounds: number } {
  const known: Known = {}
  let visits = 0,
    rounds = 0
  for (let moved = true; moved;) {
    moved = false
    rounds++
    for (const n of order) {
      const now = visit(fn, known, n)
      visits++
      if (now.join() !== (known[n] ?? []).join()) moved = true
      known[n] = now
    }
  }
  return { visits, rounds }
}

// ——— On every road, or on some?
export type Deed = 'nothing' | 'counts' | 'changes'
export const deeds: Deed[] = ['nothing', 'counts', 'changes']
export type Fork = Record<'B0' | 'B1' | 'B2', Deed>
export function forked(f: Fork) {
  const road = (side: 'B1' | 'B2') => {
    let known = false,
      fog = 3,
      kept: number | undefined
    for (const b of ['B0', side] as const) {
      if (f[b] === 'counts') {
        known = true
        kept = fog * 2
      }
      if (f[b] === 'changes') {
        known = false
        fog += 1
      }
    }
    return { side, known, kept, real: fog * 2 }
  }
  const roads = [road('B1'), road('B2')]
  return { roads, some: roads.some((r) => r.known), every: roads.every((r) => r.known) }
}

// ——— When in doubt, say maybe
export type Signs = string // some of “-0+”, in this order
const all = '-0+',
  sorted = (s: Iterable<string>) => [...all].filter((c) => new Set(s).has(c)).join('')
export const signName: Record<Signs, string> = {
  '-': 'negative',
  '0': 'zero',
  '+': 'positive',
  '-0': 'zero or less',
  '0+': 'zero or more',
  '-+': 'not zero',
  '-0+': 'could be anything',
  '': 'never happens',
}
const signOf = (n: number) => (n < 0 ? '-' : n > 0 ? '+' : '0')
const turn = (s: string) => (s === '-' ? '+' : s === '+' ? '-' : '0')
const one = (op: string, a: string, b: string): Signs => {
  if (op === '-') return one('+', a, turn(b))
  if (op === '+') return a === '0' ? b : b === '0' || a === b ? a : all
  if (a === '0' || b === '0') return '0'
  if (op === '*') return a === b ? '+' : '-'
  // 1 / 5 is 0, so a division can always end at zero. The rest has the sign of the left side.
  return op === '/' ? sorted('0' + (a === b ? '+' : '-')) : sorted('0' + a)
}
export type Judged = {
  tree: Knot
  signs: Map<number, Signs>
  claim: Signs
  real: Signs
  low: number
  high: number
  zero: boolean
  tried: number
}
export function judged(text: string, given: Record<string, Signs>): Judged | string {
  const t = parse(`show(${text})`)
  if (t.troubles.length || t.body.length !== 1) return t.troubles[0]?.say ?? 'One value, please'
  const top = (t.body[0] as { value: Expr & { is: 'call' } }).value.args[0],
    signs = new Map<number, Signs>()
  let trouble = '',
    zero = false
  const look = (e: Expr): Signs => {
    let s: Signs = all
    if (e.is === 'number') s = signOf(e.value)
    else if (e.is === 'name' && given[e.name] !== undefined) s = given[e.name]
    else if (e.is === 'single' && e.op === '-') s = sorted([...look(e.inner)].map(turn))
    else if (e.is === 'pair' && '+-*/%'.includes(e.op)) {
      const a = look(e.left)
      let b = look(e.right)
      if ('/%'.includes(e.op)) {
        if (b.includes('0')) zero = true
        b = b.replace('0', '')
      }
      s = sorted([...a].flatMap((x) => [...b].flatMap((y) => [...one(e.op, x, y)])))
    } else trouble ||= 'Only numbers, fog, gap and + - * / % here'
    signs.set(e.id, s)
    return s
  }
  const claim = look(top)
  if (trouble) return trouble
  const value = (e: Expr, env: Record<string, number>): number => {
    if (e.is === 'number') return e.value
    if (e.is === 'name') return env[e.name]
    if (e.is === 'single') return -value(e.inner, env)
    const p = e as Expr & { is: 'pair' },
      a = value(p.left, env),
      b = value(p.right, env)
    switch (p.op) {
      case '+':
        return a + b
      case '-':
        return a - b
      case '*':
        return a * b
      case '/':
        return b ? Math.trunc(a / b) : NaN
      default:
        return b ? a % b : NaN
    }
  }
  const some = (s: Signs) =>
      Array.from({ length: 41 }, (_, i) => i - 20).filter((n) => s.includes(signOf(n))),
    seen: number[] = []
  for (const fog of some(given.fog))
    for (const gap of some(given.gap)) seen.push(value(top, { fog, gap }))
  const good = seen.filter((n) => !Number.isNaN(n)).map((n) => n + 0)
  return {
    tree: twig(top),
    signs,
    claim,
    real: sorted(good.map(signOf)),
    low: Math.min(...good),
    high: Math.max(...good),
    zero,
    tried: seen.length,
  }
}

// ——— Two names, one box
export const pointers = ['p', 'q', 'r'] as const
export type Aim = Record<(typeof pointers)[number], number>
export const steps = ['*p = 1', '*q = 2', '*r = *p + *q', 'show(*p)']
export function through(aim: Aim) {
  // The careful program looks into memory each time. The hasty one believes that all three are different.
  const careful: number[][] = [],
    hasty: number[][] = []
  let a = [0, 0, 0],
    b = [0, 0, 0]
  const put = (m: number[], i: number, v: number) => m.map((x, k) => (k === i ? v : x))
  const plan = [
    () => [(a = put(a, aim.p, 1)), (b = put(b, aim.p, 1))],
    () => [(a = put(a, aim.q, 2)), (b = put(b, aim.q, 2))],
    () => [(a = put(a, aim.r, a[aim.p] + a[aim.q])), (b = put(b, aim.r, 1 + 2))],
    () => [a, b],
  ]
  for (const go of plan) {
    go()
    careful.push(a)
    hasty.push(b)
  }
  return {
    careful,
    hasty,
    says: [a[aim.p], 1] as [number, number],
    same: a[aim.p] === 1 && a.join() === b.join(),
    shared: new Set(Object.values(aim)).size < 3,
  }
}

// ——— A warning before it happens
export type Warning = { kind: string; say: string; line: number }
export const warnKinds: [string, string][] = [
  ['unused', 'A value that nobody reads'],
  ['always', 'A question with only one answer'],
  ['never', 'Code that never runs'],
  ['twice', 'The same calculation again'],
  ['stuck', 'A loop that can’t end'],
  ['nothing', 'A line that does nothing'],
  ['alike', 'Two ways that are the same'],
]
export const quietText = 'let fog = 3\nif fog > 2 {\n  flash(fog)\n} else {\n  dark(1)\n}'
export function warnings(code: string): Warning[] | string {
  const m = main(code)
  if (typeof m === 'string') return m
  const c = compile(code),
    fn = c.draft!.find((f) => f.name === 'main') ?? c.draft!.at(-1)!,
    out: Warning[] = [],
    warn = (kind: string, line: number, say: string) =>
      out.some((w) => w.kind === kind && w.line === line) || out.push({ kind, line, say })
  const s = ssa(m.fn, false),
    w = flow(s),
    l = live(s, w)
  // Values that are the same every time
  const fixed = new Map<string, number>(),
    value = (v: number | string | undefined) => (typeof v === 'number' ? v : fixed.get(v as string))
  for (let i = 0; i < 4; i++)
    for (const b of s.blocks)
      for (const x of b.ins) {
        if (x.op === 'copy' && value(x.a) !== undefined) fixed.set(x.to, value(x.a)!)
        if (x.op === 'pair' && value(x.a) !== undefined && value(x.b) !== undefined) {
          const [p, q] = [value(x.a)!, value(x.b)!]
          if (q || !'/%'.includes(x.sign)) fixed.set(x.to, calc(x.sign, p, q))
        }
      }
  const dark = new Set<string>()
  for (const b of s.blocks)
    if (b.end.op === 'if' && value(b.end.a) !== undefined) {
      const yes = !!value(b.end.a)
      warn('always', b.end.line, `This is always ${yes}`)
      const seen = new Set<string>()
      const go = (n: string) => {
        if (seen.has(n)) return
        seen.add(n)
        const e = w.by.get(n)!.end
        if (e.op === 'go') go(e.go)
        if (e.op === 'if') (n === b.name ? [yes ? e.yes : e.no] : [e.yes, e.no]).forEach(go)
      }
      go(s.blocks[0].name)
      s.blocks.forEach((x) => !seen.has(x.name) && dark.add(x.name))
    }
  fn.blocks.forEach(
    (b) => !w.order.includes(b.name) && b.ins.length && warn('never', b.ins[0].line, 'Nobody gets here'),
  )
  s.blocks.forEach(
    (b) => dark.has(b.name) && b.ins.length && warn('never', b.ins[0].line, 'Nobody gets here'),
  )
  for (const b of s.blocks) {
    const { after } = liveAt(b, l.out.get(b.name)!)
    b.ins.forEach((x, i) => {
      const to = writes(x)
      if (to && own(to) && x.op !== 'phi' && pure(x) && !after[i].has(to))
        warn('unused', x.line, `Nobody reads this ${to.replace(/\.\d+$/, '')}`)
    })
  }
  // The same calculation with the same values, in a place that everybody has passed
  const done: { key: string; block: string; line: number }[] = []
  for (const n of w.order)
    for (const x of w.by.get(n)!.ins)
      if (x.op === 'pair') {
        const key = `${x.a} ${x.sign} ${x.b}`,
          old = done.find((d) => d.key === key && above(w, d.block, n))
        if (old && old.line !== x.line && !'<>=!'.includes(x.sign[0]))
          warn('twice', x.line, `Line ${old.line} has calculated this already`)
        done.push({ key, block: n, line: x.line })
      }
  for (const o of loops(m.fn)) {
    const f = flow(m.fn),
      head = f.by.get(o.head)!,
      asks = new Set<string>(),
      made = new Map<string, Ins>()
    head.ins.forEach((x) => writes(x) && made.set(writes(x)!, x))
    const dig = (v: string) => (made.has(v) && !own(v) ? names(made.get(v)!).forEach(dig) : asks.add(v))
    names(head.end).forEach(dig)
    const moved = [...o.body].some((n) => f.by.get(n)!.ins.some((x) => asks.has(writes(x) ?? '')))
    if (!moved && head.end.op === 'if')
      warn('stuck', head.end.line, 'What this asks for never changes in the loop')
  }
  const text = code.split('\n').map((t) => t.trim())
  text.forEach(
    (t, i) => /^(\w+) = \1( [+-] 0| \* 1)?$/.test(t) && warn('nothing', i + 1, 'This changes nothing'),
  )
  for (const e of every(c.tree.body))
    if (e.is === 'if' && Array.isArray((e as { other?: unknown }).other)) {
      const [a, b] = [
        (e as { then: { at: number; till: number }[] }).then,
        (e as { other: { at: number; till: number }[] }).other,
      ]
      const words = (l2: { at: number; till: number }[]) =>
        l2.map((x) => code.slice(x.at, x.till).replace(/\s+/g, ' ')).join(';')
      if (a.length && words(a) === words(b)) warn('alike', e.line, 'Both ways do the same')
    }
  return out.sort((a, b) => a.line - b.line)
}
const calc = (sign: string, a: number, b: number) => {
  switch (sign) {
    case '+':
      return a + b
    case '-':
      return a - b
    case '*':
      return a * b
    case '/':
      return Math.trunc(a / b)
    case '%':
      return a % b
    case '<':
      return +(a < b)
    case '<=':
      return +(a <= b)
    case '>':
      return +(a > b)
    case '>=':
      return +(a >= b)
    case '==':
      return +(a === b)
    default:
      return +(a !== b)
  }
}
export type { Box }
