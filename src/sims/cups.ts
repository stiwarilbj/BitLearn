import { compile, build } from '../run/minnow/index.ts'
import type { Did } from '../run/minnow/draft.ts'
import {
  color,
  cost,
  doors,
  place,
  power,
  readCode,
  runCode,
  select,
  space,
  spell,
  step,
  web,
  type Mi,
  type Web,
} from '../run/minnow/machine.ts'
import { plain } from '../run/minnow/flow.ts'
import type { Knot } from '../read/plan.ts'

// ——— Tiles on a tree: choosing the machine’s words
export type Part = {
  id: number
  kind: 'number' | 'name' | '+' | '*' | 'load'
  say: string
  value?: number
  kids: Part[]
}
type Raw = number | string | ['+' | '*', Raw, Raw] | ['load', Raw]
const grown = (raw: Raw): Part => {
  let id = 0
  const make = (r: Raw): Part => {
    const mine = id++
    if (typeof r === 'number') return { id: mine, kind: 'number', say: String(r), value: r, kids: [] }
    if (typeof r === 'string') return { id: mine, kind: 'name', say: r, kids: [] }
    const [kind, ...kids] = r
    return { id: mine, kind, say: kind, kids: kids.map((k) => make(k as Raw)) }
  }
  return make(raw)
}
export const trees = [
  { say: 'i * 4 + 3', top: grown(['+', ['*', 'i', 4], 3]) },
  { say: 'fog[i + 2] + 1', top: grown(['+', ['load', ['+', ['+', 'fog', 'i'], 2]], 1]) },
  { say: 'near * 4 + far * 7', top: grown(['+', ['*', 'near', 4], ['*', 'far', 7]]) },
]
export type Tile = {
  name: string
  beats: number
  // The knots under it, and the branches that still have to be covered
  under: number[]
  rest: Part[]
  spell: (to: string, got: string[]) => string
}
const two = (n?: number) => n !== undefined && n > 1 && Number.isInteger(Math.log2(n))
// All tiles that fit on a knot, the small one first
export function tiles(p: Part): Tile[] {
  const [a, b] = p.kids,
    list: Tile[] = []
  const put = (name: string, beats: number, under: Part[], rest: Part[], spell: Tile['spell']) =>
    list.push({ name, beats, under: under.map((x) => x.id), rest, spell })
  switch (p.kind) {
    case 'number':
      put('a number', 1, [p], [], (to) => `set ${to}, ${p.value}`)
      break
    case '+':
      put('plus', 1, [p], [a, b], (to, [x, y]) => `add ${to}, ${x}, ${y}`)
      if (b.kind === 'number')
        put('plus with a number', 1, [p, b], [a], (to, [x]) => `add ${to}, ${x}, ${b.value}`)
      if (a.kind === '*')
        put(
          'times and plus, left',
          4,
          [p, a],
          [...a.kids, b],
          (to, [x, y, z]) => `both ${to}, ${x}, ${y}, ${z}`,
        )
      if (b.kind === '*')
        put(
          'times and plus, right',
          4,
          [p, b],
          [...b.kids, a],
          (to, [x, y, z]) => `both ${to}, ${x}, ${y}, ${z}`,
        )
      break
    case '*':
      put('times', 4, [p], [a, b], (to, [x, y]) => `mul ${to}, ${x}, ${y}`)
      if (two(b.value))
        put('shift', 1, [p, b], [a], (to, [x]) => `shift ${to}, ${x}, ${Math.log2(b.value!)}`)
      break
    case 'load':
      put('load', 3, [p], [a], (to, [x]) => `load ${to}, [${x}]`)
      if (a.kind === '+' && a.kids[1].kind === 'number')
        put(
          'load, some steps further',
          3,
          [p, a, a.kids[1]],
          [a.kids[0]],
          (to, [x]) => `load ${to}, [${x} + ${a.kids[1].value}]`,
        )
  }
  return list
}
export type Choice = Record<number, number>
export function covered(top: Part, choice: Choice) {
  const lines: { say: string; beats: number; tile: number }[] = [],
    of = new Map<number, number>(),
    heads: number[] = []
  let temps = 0
  const walk = (p: Part): string => {
    if (p.kind === 'name') return p.say
    const fit = tiles(p),
      t = fit[choice[p.id]] ?? fit[0],
      mine = heads.push(p.id) - 1
    t.under.forEach((i) => of.set(i, mine))
    const got = t.rest.map(walk),
      to = 't' + ++temps
    lines.push({ say: t.spell(to, got), beats: t.beats, tile: mine })
    return to
  }
  walk(top)
  return { lines, of, heads, beats: lines.reduce((n, l) => n + l.beats, 0) }
}
// From the leaves to the top: the cheapest way for each branch, once and for all
export function cheapest(top: Part): { beats: number; choice: Choice } {
  const choice: Choice = {}
  const walk = (p: Part): number => {
    if (p.kind === 'name') return 0
    const sums = tiles(p).map((t) => t.beats + t.rest.reduce((n, r) => n + walk(r), 0))
    const least = Math.min(...sums)
    choice[p.id] = sums.indexOf(least)
    return least
  }
  return { beats: walk(top), choice }
}
// Always the largest tile, starting at the top
export function largest(top: Part): Choice {
  const choice: Choice = {}
  const walk = (p: Part) => {
    if (p.kind === 'name') return
    const fit = tiles(p),
      most = Math.max(...fit.map((t) => t.under.length))
    choice[p.id] = fit.findIndex((t) => t.under.length === most)
    fit[choice[p.id]].rest.forEach(walk)
  }
  walk(top)
  return choice
}
export const knotOf = (p: Part): Knot => ({ name: p.say, id: p.id, kids: p.kids.map(knotOf) })
export const find = (p: Part, id: number): Part | undefined =>
  p.id === id ? p : p.kids.map((k) => find(k, id)).find(Boolean)

// ——— Four cups on the table
export type Line = { say: string; needs: string[]; makes?: string }
export const work: Line[] = [
  { say: 'sum = wind * rain', needs: ['wind', 'rain'], makes: 'sum' },
  { say: 'gap = moon + fog', needs: ['moon', 'fog'], makes: 'gap' },
  { say: 'mix = gap - tide', needs: ['gap', 'tide'], makes: 'mix' },
  { say: 'far = mix + sum', needs: ['mix', 'sum'], makes: 'far' },
  { say: 'top = sum * rain', needs: ['sum', 'rain'], makes: 'top' },
  { say: 'low = moon + mix', needs: ['moon', 'mix'], makes: 'low' },
  { say: 'end = far - moon', needs: ['far', 'moon'], makes: 'end' },
  { say: 'day = top * low', needs: ['top', 'low'], makes: 'day' },
  { say: 'flash(end + day)', needs: ['end', 'day'] },
]
export type Desk = {
  at: number
  cups: (string | undefined)[]
  cellar: string[]
  trips: number
  // Somebody needs a cup, and there’s none
  wants?: string
  log: string[]
}
export const start = (cups = 4): Desk => ({
  at: 0,
  cups: Array(cups).fill(undefined),
  cellar: ['fog', 'wind', 'tide', 'moon', 'rain'],
  trips: 0,
  log: [],
})
export const nextUse = (v: string, at: number) => {
  const i = work.findIndex((l, k) => k >= at && l.needs.includes(v))
  return i < 0 ? Infinity : i
}
// One line of work. If a cup is missing, it stops and says what for.
export function serve(d: Desk): Desk {
  const line = work[d.at]
  if (!line) return d
  const cups = [...d.cups],
    log = [...d.log]
  let trips = d.trips
  const free = (from: number) => {
    const i = cups.findIndex((c) => c === undefined || nextUse(c, from) === Infinity)
    return i
  }
  for (const v of line.needs) {
    if (cups.includes(v)) continue
    const i = free(d.at)
    if (i < 0) return { ...d, cups, trips, log, wants: v }
    cups[i] = v
    trips++
    log.push(`fetch ${v}`)
  }
  if (line.makes) {
    const i = free(d.at + 1)
    if (i < 0) return { ...d, cups, trips, log, wants: line.makes }
    cups[i] = line.makes
  }
  const at = d.at + 1
  return {
    ...d,
    at,
    trips,
    log: [...log, line.say],
    wants: undefined,
    cups: cups.map((c) => (c && nextUse(c, at) === Infinity ? undefined : c)),
  }
}
export const mayGo = (d: Desk, cup: number) => {
  const v = d.cups[cup]
  return !!v && !work[d.at]?.needs.includes(v)
}
export function away(d: Desk, cup: number): Desk {
  const v = d.cups[cup]!,
    down = !d.cellar.includes(v),
    x: Desk = {
      ...d,
      cups: d.cups.map((c, i) => (i === cup ? undefined : c)),
      cellar: down ? [...d.cellar, v] : d.cellar,
      trips: d.trips + (down ? 1 : 0),
      log: [...d.log, down ? `carry ${v} down` : `empty the cup with ${v}`],
      wants: undefined,
    }
  return x
}
export function fewest(cups = 4): number {
  let best = Infinity
  const seen = new Map<string, number>()
  const walk = (d: Desk) => {
    if (d.trips >= best) return
    if (d.at >= work.length) {
      best = d.trips
      return
    }
    const key = [d.at, [...d.cups].map(String).sort(), [...d.cellar].sort()].join('|')
    if ((seen.get(key) ?? Infinity) <= d.trips) return
    seen.set(key, d.trips)
    const n = serve(d)
    if (!n.wants) return walk(n)
    n.cups.forEach((_, i) => mayGo(n, i) && walk(away({ ...n }, i)))
  }
  walk(start(cups))
  return best
}
// Rules of thumb, to compare with
export function byRule(rule: (d: Desk, i: number) => number, cups = 4): number {
  let d = start(cups)
  for (let n = 0; d.at < work.length && n < 200; n++) {
    d = serve(d)
    if (d.wants) {
      const may = d.cups.flatMap((_, i) => (mayGo(d, i) ? [i] : []))
      d = away(
        d,
        may.reduce((a, b) => (rule(d, b) > rule(d, a) ? b : a)),
      )
    }
  }
  return d.trips
}

// ——— Neighbors never share a color
export const mapText = `fn light(fog, wind, tide) {
  let sum = fog + wind
  let gap = tide - wind
  let same = sum
  let mix = same * gap
  let top = mix + fog
  flash(top)
  dark(gap + same)
}
light(3, 2, 6)`
const named = (text: string) => {
  const x = compile(text, { passes: [] })
  if (!x.better) throw Error(x.troubles[0].say)
  const f = x.better[0]
  return { list: select(plain(f), x.better), all: x }
}
export const mapWeb = (text = mapText): { web: Web; list: Mi[] } | string => {
  const x = compile(text, { passes: [] })
  if (!x.better) return `Line ${x.troubles[0].line}: ${x.troubles[0].say}`
  const f = x.better.find((g) => g.name !== 'main') ?? x.better[0],
    list = select(plain(f), x.better),
    w = web(list)
  return w.names.length > 14
    ? 'That’s more than 14 values. The drawing would get too crowded.'
    : { web: w, list }
}
export const edges = (w: Web) =>
  w.names.flatMap((a, i) =>
    w.names.slice(i + 1).flatMap((b) => (w.near.get(a)!.has(b) ? [[a, b] as const] : [])),
  )
export const paletteFor = (w: Web, k: number) => color(w, k)

// ——— Somebody has to go
export const spillText = `let list = [3, 1, 4, 1, 5, 9]
let bright = size(list) + 10
let pause = size(list) - 4
let sum = 0
let i = 0
while i < size(list) {
  sum = sum + list[i]
  i = i + 1
}
flash(bright + sum)
dark(pause)`
export const spillNames = ['list', 'bright', 'pause', 'sum', 'i']
export function spill(goes: string[], k = 4) {
  const { list, all } = named(spillText),
    w = web(list)
  // How many of the five are needed after each line of the text?
  const lines = spillText.split('\n').map((say, i) => {
    const here = list.flatMap((m, j) => (m.line === i + 1 ? [j] : [])),
      need = new Set(here.flatMap((j) => [...w.after[j]].filter((v) => spillNames.includes(v)))),
      most = Math.max(0, ...here.map((j) => [...w.after[j]].filter((v) => !goes.includes(v)).length))
    return { say, need: [...need], most }
  })
  const placed = place(list, k, 'color', goes),
    extra = placed.spilled.filter((v) => !goes.includes(v) && !v.includes('~'))
  const code = [...placed.code],
    did = runCode(code)
  return { lines, extra, beats: did.cycles, did: did.did, code, trips: moves(code), all, worth: w.worth }
}
const moves = (code: Mi[]) => {
  const s = power(code),
    at = doors(code)
  let n = 0
  while (!s.over && s.steps < 50_000) {
    const m = code[s.at]
    if ((m.w === 'load' || m.w === 'store') && m.a === 'sp') n++
    step(s, code, at)
  }
  return n
}

// ——— Once from top to bottom
export type Bar = { name: string; from: number; to: number }
export const bars: Bar[] = [
  { name: 'fog', from: 0, to: 4 },
  { name: 'wind', from: 1, to: 7 },
  { name: 'tide', from: 2, to: 9 },
  { name: 'sum', from: 3, to: 6 },
  { name: 'gap', from: 5, to: 9 },
  { name: 'mix', from: 6, to: 8 },
  { name: 'top', from: 7, to: 11 },
  { name: 'end', from: 8, to: 10 },
]
export const rules = {
  longest: 'who stays longest',
  newest: 'who has just come',
  oldest: 'who came first',
} as const
export type Rule = keyof typeof rules
export type Walk = { at: number; name: string; cup?: number; out?: string; busy: (string | undefined)[] }
export function oneWalk(list: Bar[], k: number, rule: Rule) {
  const of = new Map<string, number>(),
    out: string[] = [],
    trail: Walk[] = []
  let busy: Bar[] = []
  for (const b of [...list].sort((x, y) => x.from - y.from || x.to - y.to)) {
    busy = busy.filter((x) => x.to > b.from)
    const taken = new Set(busy.map((x) => of.get(x.name)!)),
      free = Array.from({ length: k }, (_, i) => i).find((c) => !taken.has(c))
    let goes: Bar | undefined
    if (free !== undefined) {
      of.set(b.name, free)
      busy.push(b)
    } else {
      const all = [...busy, b]
      goes =
        rule === 'newest'
          ? b
          : rule === 'oldest'
            ? all.reduce((x, y) => (y.from < x.from ? y : x))
            : all.reduce((x, y) => (y.to > x.to ? y : x))
      out.push(goes.name)
      if (goes !== b) {
        of.set(b.name, of.get(goes.name)!)
        of.delete(goes.name)
        busy = [...busy.filter((x) => x !== goes), b]
      }
    }
    const now: (string | undefined)[] = Array(k).fill(undefined)
    busy.forEach((x) => (now[of.get(x.name)!] = x.name))
    trail.push({ at: b.from, name: b.name, cup: of.get(b.name), out: goes?.name, busy: now })
  }
  return { of, out, trail }
}
export const crowd = (list: Bar[]) =>
  Math.max(...list.map((b) => list.filter((x) => x.from <= b.from && x.to > b.from).length))

// ——— Don’t just stand there
export type Job = { say: string; to?: string; needs: string[]; wait: number }
export const jobs: Job[] = [
  { say: 'load a, [fog]', to: 'a', needs: [], wait: 3 },
  { say: 'add b, a, 1', to: 'b', needs: ['a'], wait: 0 },
  { say: 'load c, [wind]', to: 'c', needs: [], wait: 3 },
  { say: 'mul d, b, c', to: 'd', needs: ['b', 'c'], wait: 2 },
  { say: 'load e, [tide]', to: 'e', needs: [], wait: 3 },
  { say: 'add f, d, e', to: 'f', needs: ['d', 'e'], wait: 0 },
  { say: 'set g, 7', to: 'g', needs: [], wait: 0 },
  { say: 'dark g', needs: ['g'], wait: 0 },
  { say: 'flash f', needs: ['f'], wait: 0 },
]
export function timed(order: number[]) {
  const ready = new Map<string, number>(),
    begin: number[] = [],
    early: number[] = []
  let now = 0,
    idle = 0
  order.forEach((j, i) => {
    const x = jobs[j],
      made = new Set(order.slice(0, i).flatMap((k) => (jobs[k].to ? [jobs[k].to] : [])))
    if (x.needs.some((n) => !made.has(n))) early.push(j)
    const at = Math.max(now, ...x.needs.map((n) => ready.get(n) ?? 0))
    idle += at - now
    begin[j] = at
    if (x.to) ready.set(x.to, at + 1 + x.wait)
    now = at + 1
  })
  // The lamp has to do things in the same order as before.
  const swapped = order.indexOf(8) < order.indexOf(7)
  // How many cups are taken at once?
  let cups = 0
  const live = new Set<string>()
  order.forEach((j, i) => {
    const x = jobs[j]
    x.needs.forEach((n) => {
      if (!order.slice(i + 1).some((k) => jobs[k].needs.includes(n))) live.delete(n)
    })
    if (x.to) live.add(x.to)
    cups = Math.max(cups, live.size)
  })
  return { begin, idle, beats: now, early, swapped, cups, right: !early.length && !swapped }
}
export function quickest(cups = 9) {
  let best = { beats: Infinity, order: [] as number[] }
  const walk = (order: number[], left: number[]) => {
    if (!left.length) {
      const t = timed(order)
      if (t.right && t.cups <= cups && t.beats < best.beats) best = { beats: t.beats, order: [...order] }
      return
    }
    for (const j of left) {
      const made = new Set(order.flatMap((k) => (jobs[k].to ? [jobs[k].to] : [])))
      if (jobs[j].needs.some((n) => !made.has(n)) || (j === 8 && left.includes(7))) continue
      walk(
        [...order, j],
        left.filter((x) => x !== j),
      )
    }
  }
  walk(
    [],
    jobs.map((_, i) => i),
  )
  return best
}

// ——— How do I get back?
export const backText = `fn count(n) {
  if n > 0 {
    count(n - 1)
    flash(n)
  }
}
count(3)`
export type Cell = {
  at: number
  value: number
  what: 'back' | 'kept' | 'given' | 'empty'
  frame: number
}
export type Shot = {
  at: number
  cups: number[]
  pile: Cell[]
  deep: number
  did: number
}
export type Trip = { code: Mi[]; shots: Shot[]; did: Did[]; most: number; over: boolean }
export function wayBack(text: string, keep: boolean, most = 700): Trip | string {
  const x = compile(text)
  if (!x.code) return `Line ${x.troubles[0].line}: ${x.troubles[0].say}`
  const code = keep ? x.code : x.code.filter((m) => !m.keep),
    s = power(code),
    at = doors(code),
    what = new Map<number, Cell['what']>(),
    // Where each function’s part of the pile begins
    marks: number[] = [],
    shots: Shot[] = []
  let here = s.at
  const shoot = () => {
    const pile: Cell[] = []
    for (let i = s.sp; i < space && pile.length < 60; i++)
      pile.push({
        at: i,
        value: s.mem[i],
        what: what.get(i) ?? 'empty',
        frame: marks.filter((k) => k >= i).length,
      })
    shots.push({
      at: s.over ? here : s.at,
      cups: s.regs.slice(0, 4),
      pile,
      deep: marks.length,
      did: s.did.length,
    })
  }
  shoot()
  while (!s.over && s.steps < 20_000) {
    const m = code[s.at]
    here = s.at
    if (m.w === 'call') {
      what.set(s.sp - 1, 'back')
      marks.push(s.sp - 1)
    } else if (m.w === 'back') marks.pop()
    else if (m.w === 'grow') for (let i = s.sp - m.n!; i < s.sp; i++) what.set(i, 'empty')
    else if (m.w === 'store' && m.a === 'sp') what.set(s.sp + (m.n ?? 0), m.keep ? 'kept' : 'given')
    step(s, code, at)
    if (m.w !== 'at' && shots.length < most) shoot()
  }
  return { code, shots, did: s.did, most: Math.max(...shots.map((q) => q.deep)), over: s.over }
}

// ——— Beat the compiler
export const beatText = `let i = 0
let total = 0
while i < 6 {
  let long = i * 2 + 1
  flash(long)
  total = total + long
  i = i + 1
}
show(total)`
export const byHand = () => {
  const x = compile(beatText, { passes: [] })
  return x
    .code!.filter((m) => !(m.w === 'at' && m.go === 'main') && m.w !== 'stop')
    .map((m) => (m.w === 'at' ? spell({ ...m, go: m.go === 'B1' ? 'again' : 'done' }) : '  ' + spell(m)))
    .join('\n')
    .replaceAll('jump B1', 'jump again')
    .replaceAll('jump B3', 'jump done')
}
export const hurried = () => runCode(compile(beatText).code!)
export function tryCode(text: string) {
  const { code, wrong } = readCode(text)
  if (wrong) return { wrong }
  const s = runCode(code, 5000),
    per = new Map<number, number>(),
    t = power(code),
    at = doors(code)
  while (!t.over && t.steps < 5000) {
    const m = code[t.at],
      before = t.cycles
    step(t, code, at)
    per.set(m.line, (per.get(m.line) ?? 0) + t.cycles - before)
  }
  return { did: s.did, beats: s.cycles, per, words: code.filter((m) => m.w !== 'at' && m.line).length }
}
export { build, cost, spell }
