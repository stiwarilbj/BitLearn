import type { Box, Knot } from '../read/plan'
import { compile } from '../run/minnow/index.ts'
import {
  names,
  play,
  reads,
  say,
  shown,
  work,
  writes,
  type Did,
  type End,
  type Fn,
  type Ins,
} from '../run/minnow/draft.ts'
import { above, flow, reached, ssa, type Flow } from '../run/minnow/flow.ts'
import { bytecode, spellCode, tick, wake, type Code } from '../run/minnow/stack.ts'
import { parse, twig, type Expr } from '../run/minnow/tree.ts'

// Models for the unit about the draft. All of them work on what Minnow’s real compiler makes.
export const main = (code: string): { fn: Fn; did: Did[] } | string => {
  const m = compile(code)
  if (m.troubles.length) return `Line ${m.troubles[0].line}: ${m.troubles[0].say}.`
  let did: Did[]
  try {
    did = play(m.draft!, 4000).did
  } catch {
    return 'This program never ends.'
  }
  const fn = m.draft!.find((f) => f.name === 'main') ?? m.draft!.at(-1)!
  return { fn: reached(fn), did }
}

// ——— Three names per line
export const things: Record<string, number> = { fog: 3, gap: 2, turns: 4, boats: 5 }
export type Three = { id: number; to: string; say: string; value: number; reads: string[] }
export function threes(text: string): { tree: Knot; list: Three[]; wide: number } | string {
  const t = parse(`show(${text})`)
  if (t.troubles.length || t.body.length !== 1) return t.troubles[0]?.say ?? 'One value, please'
  const top = (t.body[0] as { value: Expr & { is: 'call' } }).value.args[0],
    list: Three[] = []
  let trouble = ''
  const go = (e: Expr): [string, number] => {
    if (e.is === 'number') return [String(e.value), e.value]
    if (e.is === 'name') {
      if (!(e.name in things)) trouble ||= `There’s no ${e.name} here`
      return [e.name, things[e.name]]
    }
    if (e.is === 'pair' && '+-*/%'.includes(e.op)) {
      const [a, x] = go(e.left),
        [b, y] = go(e.right),
        to = `t${list.length + 1}`
      if (!y && '/%'.includes(e.op)) trouble ||= 'Nobody can divide by 0'
      const value = trouble ? 0 : work(e.op, x, y)
      list.push({ id: e.id, to, say: `${to} = ${a} ${e.op} ${b}`, value, reads: [a, b] })
      return [to, value]
    }
    if (e.is === 'single' && e.op === '-') {
      const [a, x] = go(e.inner),
        to = `t${list.length + 1}`
      list.push({ id: e.id, to, say: `${to} = 0 - ${a}`, value: -x, reads: ['0', a] })
      return [to, -x]
    }
    trouble ||= 'Only numbers, names and + - * / % here'
    return ['?', 0]
  }
  go(top)
  if (trouble) return trouble
  return { tree: twig(top), list, wide: Math.max(0, ...list.map((_, i) => waiting(list, i + 1).length)) }
}
// Notes that somebody still has to read after line n
export const waiting = (list: Three[], n: number) =>
  list
    .slice(0, n)
    .filter(
      (l) =>
        list.slice(n).some((m) => m.reads.includes(l.to)) || (n === list.length && l === list[n - 1]),
    )
    .map((l) => l.to)

// ——— Jumps instead of brackets
export type Flat = { say: string; label?: string; to?: number; block: string; at: number; line: number }
export function flat(f: Fn): Flat[] {
  const out: (Flat & { go?: string })[] = [],
    aim = new Set<string>(),
    list = f.blocks
  const after = (i: number) => list[i + 1]?.name
  list.forEach((b, i) => {
    if (b.end.op === 'go' && b.end.go !== after(i)) aim.add(b.end.go)
    if (b.end.op === 'if') {
      if (b.end.yes !== after(i)) aim.add(b.end.yes)
      if (b.end.no !== after(i)) aim.add(b.end.no)
    }
  })
  const label = new Map([...list].filter((b) => aim.has(b.name)).map((b, i) => [b.name, 'L' + (i + 1)]))
  list.forEach((b, i) => {
    const from = out.length
    const put = (text: string, at: number, line: number, go?: string) =>
      out.push({ say: text, block: b.name, at, line, go })
    b.ins.forEach((x, k) => put(say(x), k, x.line))
    const e = b.end,
      k = b.ins.length
    if (e.op === 'back') put(e.a === undefined ? 'stop' : say(e), k, e.line)
    else if (e.op === 'go') {
      if (e.go !== after(i)) put(`jump ${label.get(e.go)}`, k, e.line, e.go)
    } else {
      if (e.yes === after(i)) put(`unless ${shown(e.a)} jump ${label.get(e.no)}`, k, e.line, e.no)
      else {
        put(`if ${shown(e.a)} jump ${label.get(e.yes)}`, k, e.line, e.yes)
        if (e.no !== after(i)) put(`jump ${label.get(e.no)}`, k + 1, e.line, e.no)
      }
    }
    if (out.length === from) put('…', 0, e.line)
    out[from].label = label.get(b.name)
  })
  return out.map(({ go, ...l }) => ({
    ...l,
    ...(go && { to: out.findIndex((x) => x.block === go) }),
  }))
}
export type Stop = {
  at: number
  jumped: boolean
  did: Did[]
  env: Map<string, number | string | number[]>
}
// Every line that runs, in order, with what the names stand for afterwards
export function ride(f: Fn, list: Flat[], most = 400): Stop[] {
  const env: Stop['env'] = new Map(),
    by = new Map(f.blocks.map((b) => [b.name, b])),
    out: Stop[] = []
  const get = (v: number | string) => (typeof v === 'string' && v[0] !== '"' ? env.get(v)! : v)
  let at = 0
  const run = (x: Ins): Did[] => {
    if (x.op === 'copy') env.set(x.to, get(x.a))
    else if (x.op === 'pair') {
      const [a, b] = [get(x.a), get(x.b)]
      env.set(x.to, typeof a === 'number' && typeof b === 'number' ? work(x.sign, a, b) : +(a === b))
    } else if (x.op === 'list') env.set(x.to, x.items.map(get) as number[])
    else if (x.op === 'load') env.set(x.to, (env.get(x.list) as number[])[get(x.a) as number] ?? 0)
    else if (x.op === 'store') (env.get(x.list) as number[])[get(x.a) as number] = get(x.b) as number
    else if (x.op === 'call') {
      const a = x.args.map(get)
      if (x.name === 'flash' || x.name === 'dark') return [{ [x.name]: a[0] } as Did]
      if (x.name === 'show') return [{ show: String(a[0]).replace(/^"/, '') } as Did]
      if (x.name === 'size' && x.to) env.set(x.to, (a[0] as number[]).length)
    }
    return []
  }
  while (out.length < most) {
    const l = list[at],
      b = by.get(l.block)!,
      did = l.at < b.ins.length ? run(b.ins[l.at]) : []
    let jumped = false
    if (l.to !== undefined) {
      const t = l.say.match(/^(unless|if) /)?.[1],
        yes = b.end.op === 'if' && !!get(b.end.a)
      jumped = !t || (t === 'if' ? yes : !yes)
    }
    out.push({ at, jumped, did, env: new Map(env) })
    if (l.say === 'stop' || l.say.startsWith('return')) break
    at = jumped ? l.to! : at + 1
    if (at >= list.length) break
  }
  return out
}

// ——— One way in, one way out
export const slabs = [
  {
    name: 'Countdown',
    text: 'let left = 3\nwhile left > 0 {\n  flash(left)\n  dark(1)\n  left = left - 1\n}\nflash(9)',
  },
  {
    name: 'Fog or not',
    text: 'let fog = 7\nif fog > 5 {\n  flash(9)\n} else {\n  flash(1)\n}\ndark(2)\nflash(1)',
  },
  {
    name: 'Both',
    text: 'let boats = 4\nwhile boats > 0 {\n  if boats > 2 {\n    flash(3)\n  }\n  boats = boats - 1\n  dark(1)\n}\nshow("Quiet")',
  },
]
export const slab = (i: number) => {
  const m = main(slabs[i].text) as { fn: Fn }
  return flat(m.fn)
}
export type Cut = {
  boxes: Box[]
  // Lines where something is wrong, and what
  into: number[]
  after: number[]
  needless: number[]
  exact: boolean
}
// `cuts` holds the lines in front of which somebody has cut.
export function sliced(list: Flat[], cuts: number[]): Cut {
  const starts = [
      0,
      ...[...new Set(cuts)].filter((c) => c > 0 && c < list.length).sort((a, b) => a - b),
    ],
    aims = new Set(list.flatMap((l) => (l.to === undefined ? [] : [l.to]))),
    ends = new Set(list.flatMap((l, i) => (l.to !== undefined || l.say === 'stop' ? [i + 1] : [])))
  const home = (i: number) => starts.filter((s) => s <= i).length - 1,
    name = (k: number) => 'ABCDEFGHIJKLMNOP'[k]
  const into = [...aims].filter((a) => !starts.includes(a)).sort((a, b) => a - b),
    after = [...ends].filter((e) => e < list.length && !starts.includes(e)).sort((a, b) => a - b),
    needless = starts.filter((s) => s && !aims.has(s) && !ends.has(s))
  const boxes = starts.map((s, k): Box => {
    const till = starts[k + 1] ?? list.length,
      own = list.slice(s, till),
      last = own.at(-1)!,
      to = new Map<string, string | undefined>()
    own.forEach((l) => {
      if (l.to !== undefined) to.set(name(home(l.to)), /^jump/.test(l.say) ? undefined : 'jump')
    })
    if (till < list.length && last.say !== 'stop' && !/^jump/.test(last.say) && !to.has(name(k + 1)))
      to.set(name(k + 1), undefined)
    return {
      name: name(k),
      lines: own.map((l) => l.say),
      to: [...to].map(([t, s2]) => ({ to: t, ...(s2 && { say: s2 }) })),
    }
  })
  return { boxes, into, after, needless, exact: !into.length && !after.length && !needless.length }
}

// ——— Maps of blocks
export const shape = (f: Fn, full = true): Box[] =>
  f.blocks.map((b) => ({
    name: b.name,
    lines: full
      ? [...b.ins, ...(b.end.op === 'if' ? [b.end] : [])].map((x) =>
          say(x as Ins | End).replace(/ go B\d+ else B\d+$/, '?'),
        )
      : [],
    to:
      b.end.op === 'go'
        ? [{ to: b.end.go }]
        : b.end.op === 'if'
          ? [
              { to: b.end.yes, say: full ? 'yes' : undefined },
              { to: b.end.no, say: full ? 'no' : undefined },
            ]
          : [],
  }))

// ——— Nobody gets past this one
export const houses = [
  {
    name: 'A loop with a choice',
    text: 'let left = 3\nwhile left > 0 {\n  if left > 2 {\n    flash(3)\n  } else {\n    flash(1)\n  }\n  left = left - 1\n}\ndark(1)',
    way: ['B0', 'B5'] as const,
  },
  {
    name: 'Two questions',
    text: 'let fog = 4\nif fog > 2 {\n  if fog > 8 {\n    flash(9)\n  }\n  dark(2)\n} else {\n  flash(1)\n}\nshow("Done")',
    way: ['B0', 'B3'] as const,
  },
]
export function house(i: number, passage: boolean) {
  const { fn } = main(houses[i].text) as { fn: Fn },
    [from, to] = houses[i].way
  const boxes = shape(fn, false)
  if (passage) boxes.find((b) => b.name === from)!.to.push({ to })
  return boxes
}
// Who can’t be reached anymore if one block is closed?
export function lost(boxes: Box[], shut: string): string[] {
  const seen = new Set<string>()
  const go = (n: string) => {
    if (n === shut || seen.has(n)) return
    seen.add(n)
    boxes.find((b) => b.name === n)!.to.forEach((t) => go(t.to))
  }
  go(boxes[0].name)
  return boxes.map((b) => b.name).filter((n) => n !== shut && !seen.has(n))
}
// The tree of all blocks that nobody gets past
export function gates(boxes: Box[]): Knot {
  const under = new Map(boxes.map((b) => [b.name, lost(boxes, b.name)]))
  const parent = (n: string) =>
    [...under].filter(([, l]) => l.includes(n)).sort((a, b) => a[1].length - b[1].length)[0]?.[0]
  const grow = (n: string): Knot => ({
    name: n,
    kids: boxes.filter((b) => parent(b.name) === n).map((b) => grow(b.name)),
  })
  return grow(boxes[0].name)
}

// ——— A new name for every value
export const oldNames = 'let fog = 2\nfog = fog + 1\nflash(fog)\nfog = fog * 3\nflash(fog)'
export type Named = {
  rows: { old: string; now: string; block: string; to?: string; reads: string[]; phi: boolean }[]
  most: [name: string, versions: number]
  phis: number
}
export function named(code: string): Named | string {
  const m = main(code)
  if (typeof m === 'string') return m
  const s = ssa(m.fn),
    rows: Named['rows'] = [],
    made = new Map<string, Set<string>>()
  m.fn.blocks.forEach((b) => {
    const n = s.blocks.find((x) => x.name === b.name)!,
      phis = n.ins.filter((x) => x.op === 'phi'),
      rest = n.ins.filter((x) => x.op !== 'phi')
    const put = (old: Ins | End | undefined, now: Ins | End) =>
      rows.push({
        old: old ? say(old).replace(/ go (B\d+) else (B\d+)$/, ' go $1 else $2') : '',
        now: say(now),
        block: b.name,
        to: writes(now),
        reads: names(now),
        phi: now.op === 'phi',
      })
    phis.forEach((p) => put(undefined, p))
    b.ins.forEach((x, i) => rest[i] && put(x, rest[i]))
    put(b.end, n.end)
  })
  for (const r of rows)
    if (r.to && !/^t\d+$/.test(r.to)) {
      const base = r.to.replace(/\.\d+$/, '')
      made.set(base, (made.get(base) ?? new Set()).add(r.to))
    }
  const most = [...made].map(([n, v]) => [n, v.size] as [string, number]).sort((a, b) => b[1] - a[1])[0]
  return { rows, most: most ?? ['', 0], phis: rows.filter((r) => r.phi).length }
}
export { shown }

// ——— Where two values meet
export const crossing =
  'let fog = 3\nlet left = 3\nwhile left > 0 {\n  if left > 2 {\n    flash(3)\n  } else {\n    flash(1)\n  }\n  left = left - 1\n}\ndark(1)'
export const cross = () => {
  const { fn } = main(crossing) as { fn: Fn }
  return { boxes: shape(fn, false), w: flow(fn) as Flow }
}
// Waves: where does a φ appear, in which round, and because of whom?
export function meets(w: Flow, places: string[]): { at: string; wave: number; from: string }[] {
  const out: { at: string; wave: number; from: string }[] = []
  let now = [...places],
    wave = 1
  while (now.length) {
    const next: string[] = []
    for (const n of now)
      for (const at of w.edge.get(n)!)
        if (!out.some((o) => o.at === at)) {
          out.push({ at, wave, from: n })
          next.push(at)
        }
    now = next
    wave++
  }
  return out
}

// ——— A pile, or cups with names
export type Duel = {
  pile: { code: string[]; high: number[]; piles: string[][]; bytes: number }
  cups: { code: string[]; cups: [string, number][][]; bytes: number }
  value: number
}
export function duel(text: string): Duel | string {
  const t = threes(text)
  if (typeof t === 'string') return t
  if (!t.list.length) return 'There’s nothing to calculate'
  const before = Object.entries(things)
    .map(([n, v]) => `let ${n} = ${v}`)
    .join('\n')
  const m = compile(`${before}\nflash(${text})`)
  if (m.troubles.length) return m.troubles[0].say
  const books = bytecode(m.tree, m.info!)
  const from = books[0].code.findIndex((c) => c.line === 5),
    own = books[0].code.slice(from).filter((c) => !['flash', 'back', 'stop'].includes(c.w))
  const v = wake(books),
    piles: string[][] = []
  while (v.frames[0].at < from) tick(v, books)
  own.forEach(() => {
    tick(v, books)
    piles.push(v.pile.map(String))
  })
  // Notes are kept in as few cups as possible: a free one is used again.
  const cup = new Map<string, string>(),
    code: string[] = [],
    cups: [string, number][][] = [],
    full = new Map<string, number>()
  t.list.forEach((l, i) => {
    const args = l.reads.map((r) => cup.get(r) ?? r)
    const live = waiting(t.list, i + 1)
    for (const [k] of cup) if (!live.includes(k)) cup.delete(k)
    let n = 1
    while ([...cup.values()].includes('r' + n)) n++
    cup.set(l.to, 'r' + n)
    code.push(`r${n} = ${args[0]} ${l.say.split(' ')[3]} ${args[1]}`)
    full.set('r' + n, l.value)
    for (const k of full.keys()) if (![...cup.values()].includes(k)) full.delete(k)
    cups.push([...full])
  })
  const size = (c: Code) => (c.w === 'push' || c.w === 'get' ? 2 : 1)
  return {
    pile: {
      code: own.map(spellCode),
      high: piles.map((p) => p.length),
      piles,
      bytes: own.reduce((n, c) => n + size(c), 0),
    },
    cups: { code, cups, bytes: code.length * 4 },
    value: t.list.at(-1)!.value,
  }
}

// ——— Draw this map
export const wishes = [
  { name: 'A short detour', text: 'let a = 1\nif a > 0 {\n  flash(1)\n}\ndark(1)' },
  {
    name: 'Two ways, one road',
    text: 'let a = 1\nif a > 0 {\n  flash(1)\n} else {\n  flash(2)\n}\ndark(1)',
  },
  { name: 'Round and round', text: 'let a = 1\nwhile a > 0 {\n  a = a - 1\n}\ndark(1)' },
  {
    name: 'A detour in the circle',
    text: 'let a = 2\nwhile a > 0 {\n  if a > 1 {\n    flash(1)\n  }\n  a = a - 1\n}\ndark(1)',
  },
]
export const plan = (i: number) => shape((main(wishes[i].text) as { fn: Fn }).fn, false)
// Two maps are the same if every block has a partner and all roads agree. Which way is “yes” doesn’t matter.
export function alike(a: Box[], b: Box[]): boolean {
  if (a.length !== b.length) return false
  const from = (l: Box[], n: string) => l.find((x) => x.name === n)!.to.map((t) => t.to)
  const match = (pairs: [string, string][], done: Map<string, string>): boolean => {
    if (!pairs.length) return done.size === a.length
    const [[x, y], ...rest] = pairs
    if (done.has(x)) return done.get(x) === y && match(rest, done)
    if ([...done.values()].includes(y)) return false
    const p = from(a, x),
      q = from(b, y)
    if (p.length !== q.length) return false
    const more = new Map(done).set(x, y)
    if (p.length < 2) return match([...rest, ...p.map((n, i) => [n, q[i]] as [string, string])], more)
    return (
      match([...rest, [p[0], q[0]], [p[1], q[1]]], more) ||
      match([...rest, [p[0], q[1]], [p[1], q[0]]], more)
    )
  }
  return match([[a[0].name, b[0].name]], new Map())
}
export { above, reads }
