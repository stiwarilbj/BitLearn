// Models for “Reading from the Bottom”: a pile, a dot that moves, the map of all dots, and what to do after a mistake
import type { Knot } from '../read/plan.ts'
import { lex, type Token } from '../run/minnow/words.ts'
import { parse, whole, type Twig } from '../run/minnow/tree.ts'
import { book, cut, fitsWord, isRule, type Rules } from './sentences.ts'
import { nothing, rounds } from './top.ts'

// ——— By hand: take the next word, or fold what’s on top of the pile into a name
export const smallSum = book('sum → sum + part | part\npart → part * number | number') as Rules
export type Bit = { name: string; tree: Knot }
export type Hand = { pile: Bit[]; at: number }
export const folds = (r: Rules, pile: Bit[], words: string[]) =>
  r.names.flatMap((name) =>
    r.ways[name].flatMap((way) => {
      const top = pile.slice(-way.length)
      return way.length && top.length === way.length && top.every((b, i) => fitsBit(r, way[i], b.name))
        ? [{ name, way }]
        : []
    }),
  )
const fitsBit = (r: Rules, want: string, got: string) =>
  want === got || (!isRule(r, got) && fitsWord(want, got))
export const take = (h: Hand, words: string[]): Hand => ({
  pile: [
    ...h.pile,
    {
      name: words[h.at],
      tree: { name: words[h.at], kids: [], kind: /^\d/.test(words[h.at]) ? 'leaf' : 'op' },
    },
  ],
  at: h.at + 1,
})
export const fold = (h: Hand, f: { name: string; way: string[] }): Hand => ({
  ...h,
  pile: [
    ...h.pile.slice(0, -f.way.length),
    {
      name: f.name,
      tree: { name: f.name, kind: 'part', kids: h.pile.slice(-f.way.length).map((b) => b.tree) },
    },
  ],
})
export const whole1 = (r: Rules, h: Hand, words: string[]) =>
  h.at === words.length && h.pile.length === 1 && h.pile[0].name === r.start
// Can this still end well? Tries everything; the sentences here are short.
export function hope(r: Rules, h: Hand, words: string[], seen = new Set<string>()): boolean {
  if (whole1(r, h, words)) return true
  const key = h.pile.map((b) => b.name).join(' ') + '|' + h.at
  if (seen.has(key) || seen.size > 4000) return false
  seen.add(key)
  return (
    folds(r, h.pile, words).some((f) => hope(r, fold(h, f), words, seen)) ||
    (h.at < words.length && hope(r, take(h, words), words, seen))
  )
}

// ——— Rules with a dot in them
export type Item = { name: string; way: string[]; dot: number; look: string[] }
export type Circle = { items: Item[]; go: Record<string, number>; from?: [number, string] }
export type How = 'LR(0)' | 'SLR' | 'LALR' | 'LR(1)'
export const hows: How[] = ['LR(0)', 'SLR', 'LALR', 'LR(1)']
export const top = 'text'
const core = (i: Item) => `${i.name}→${i.way.join(' ')}@${i.dot}`
export const dotted = (i: Item) => {
  const w = [...i.way]
  w.splice(i.dot, 0, '•')
  return `${i.name} → ${w.join(' ')}`
}
function starts(r: Rules) {
  const { first } = rounds(r).at(-1)!
  return (list: string[], then: string[]): string[] => {
    const all: string[] = []
    for (const w of list) {
      if (!isRule(r, w)) return [...all, w]
      all.push(...first[w].filter((x) => x !== nothing))
      if (!first[w].includes(nothing)) return all
    }
    return [...all, ...then]
  }
}
// Everything that could begin where a dot stands
export function grow(r: Rules, items: Item[], looks = false, begin = starts(r)): Item[] {
  const out = items.map((i) => ({ ...i, look: [...i.look] })),
    by = new Map(out.map((i) => [core(i), i]))
  for (let more = true; more;) {
    more = false
    for (const i of [...out]) {
      const next = i.way[i.dot]
      if (!next || !isRule(r, next)) continue
      const look = looks ? begin(i.way.slice(i.dot + 1), i.look) : []
      for (const way of r.ways[next]) {
        const fresh: Item = { name: next, way, dot: 0, look: [] },
          old = by.get(core(fresh))
        const have = old ?? fresh
        if (!old) {
          out.push(fresh)
          by.set(core(fresh), fresh)
          more = true
        }
        for (const l of look)
          if (!have.look.includes(l)) {
            have.look.push(l)
            more = true
          }
      }
    }
  }
  return out
}
export const first = (r: Rules, looks = false) =>
  grow(r, [{ name: top, way: [r.start], dot: 0, look: looks ? ['the end'] : [] }], looks)
export const nexts = (items: Item[]) => [...new Set(items.flatMap((i) => i.way[i.dot] ?? []))]
export const over = (r: Rules, items: Item[], word: string, looks = false, begin = starts(r)) =>
  grow(
    r,
    items.filter((i) => i.way[i.dot] === word).map((i) => ({ ...i, dot: i.dot + 1 })),
    looks,
    begin,
  )
const same = (a: Item[], looks: boolean) =>
  a
    .map((i) => core(i) + (looks ? '|' + [...i.look].sort().join() : ''))
    .sort()
    .join('\n')
export function circles(r: Rules, how: How, most = 80): Circle[] {
  const looks = how === 'LALR' || how === 'LR(1)',
    begin = starts(r),
    all: Circle[] = [{ items: first(r, looks), go: {} }],
    key = new Map([[same(all[0].items, looks), 0]])
  for (let i = 0; i < all.length && all.length < most; i++)
    for (const w of nexts(all[i].items)) {
      const items = over(r, all[i].items, w, looks, begin),
        k = same(items, looks)
      if (!key.has(k)) {
        key.set(k, all.length)
        all.push({ items, go: {}, from: [i, w] })
      }
      all[i].go[w] = key.get(k)!
    }
  if (how !== 'LALR') return all
  // LALR: circles that only differ in what may follow are put together.
  const group = new Map<string, number>(),
    to: number[] = [],
    out: Circle[] = []
  for (const c of all) {
    const k = same(c.items, false)
    if (!group.has(k)) {
      group.set(k, out.length)
      out.push({ items: c.items.map((i) => ({ ...i, look: [...i.look] })), go: {}, from: c.from })
    } else {
      const g = out[group.get(k)!]
      for (const i of c.items) {
        const same = g.items.find((x) => core(x) === core(i))!
        same.look = [...new Set([...same.look, ...i.look])]
      }
    }
    to.push(group.get(k)!)
  }
  for (const [i, c] of all.entries()) for (const [w, n] of Object.entries(c.go)) out[to[i]].go[w] = to[n]
  for (const c of out) if (c.from) c.from = [to[c.from[0]], c.from[1]]
  return out
}

// ——— The two grids: what to do with the next word, and where to go after folding
export type Act =
  { do: 'take'; to: number } | { do: 'fold'; name: string; way: string[] } | { do: 'done' }
export type Grids = {
  words: string[]
  names: string[]
  act: Record<string, Act[]>
  go: Record<string, number>
  all: Circle[]
}
export function grids(r: Rules, how: How): Grids {
  const all = circles(r, how),
    words: string[] = [],
    { after } = rounds(r).at(-1)!,
    act: Record<string, Act[]> = {},
    go: Record<string, number> = {}
  for (const n of r.names)
    for (const way of r.ways[n])
      for (const w of way) if (!isRule(r, w) && !words.includes(w)) words.push(w)
  words.push('the end')
  const add = (i: number, w: string, a: Act) => (act[i + ' ' + w] ??= []).push(a)
  for (const [i, c] of all.entries()) {
    for (const [w, to] of Object.entries(c.go))
      if (isRule(r, w)) go[i + ' ' + w] = to
      else add(i, w, { do: 'take', to })
    for (const x of c.items) {
      if (x.dot < x.way.length) continue
      if (x.name === top) {
        add(i, 'the end', { do: 'done' })
        continue
      }
      const when = how === 'LR(0)' ? words : how === 'SLR' ? after[x.name] : x.look
      for (const w of when) add(i, w, { do: 'fold', name: x.name, way: x.way })
    }
  }
  return { words, names: r.names, act, go, all }
}
export type Clash = { at: number; word: string; acts: Act[] }
export const clashes = (g: Grids): Clash[] =>
  Object.entries(g.act)
    .filter(([, a]) => a.length > 1)
    .map(([k, acts]) => ({ at: +k.split(' ')[0], word: k.slice(k.indexOf(' ') + 1), acts }))
export const told = (a: Act) =>
  a.do === 'take' ? 'take ' + a.to : a.do === 'done' ? 'done' : `fold ${a.name}`
// Who’s stronger? Used when both taking and folding are possible.
export type Settle = Record<string, { level: number; side: 'left' | 'right' }>
export function decide(acts: Act[], word: string, s?: Settle): Act | undefined {
  if (acts.length === 1) return acts[0]
  const t = acts.find((a) => a.do === 'take'),
    f = acts.filter((a) => a.do === 'fold')
  if (!s || !t || f.length !== 1) return undefined
  const sign = [...(f[0] as { way: string[] }).way].reverse().find((w) => w in s)
  if (!sign || !(word in s)) return undefined
  const a = s[sign].level,
    b = s[word].level
  return a > b ? f[0] : b > a ? t : s[word].side === 'left' ? f[0] : t
}
export type Stand = {
  pile: { at: number; name: string }[]
  at: number
  say: string
  cell?: [number, string]
  stuck?: boolean
  done?: boolean
}
export function drive(r: Rules, g: Grids, text: string, s?: Settle) {
  const words = cut(text),
    steps: Stand[] = [],
    trees: Knot[] = []
  let pile = [{ at: 0, name: '' }],
    at = 0
  const kind = () =>
    at >= words.length
      ? 'the end'
      : (g.words.find((w) => w === words[at]) ??
        g.words.find((w) => fitsWord(w, words[at])) ??
        words[at])
  while (steps.length < 300) {
    const here = pile[pile.length - 1].at,
      w = kind(),
      acts = g.act[here + ' ' + w],
      cell: [number, string] = [here, w]
    if (!acts) {
      steps.push({
        pile,
        at,
        cell,
        stuck: true,
        say: `Circle ${here}, next word ${at < words.length ? '“' + words[at] + '”' : 'the end'}: the cell is empty. That’s a mistake in the text.`,
      })
      return { words, steps }
    }
    const a = decide(acts, w, s) ?? acts.find((x) => x.do === 'take') ?? acts[0]
    if (a.do === 'done') {
      steps.push({
        pile,
        at,
        cell,
        done: true,
        say: 'One name is left on the pile, and the text is used up. Done.',
      })
      return { words, steps, tree: trees[0] }
    }
    if (a.do === 'take') {
      steps.push({ pile, at, cell, say: `Take “${words[at]}”, and go to circle ${a.to}.` })
      trees.push({ name: words[at], kids: [], kind: /^\d/.test(words[at]) ? 'leaf' : 'op' })
      pile = [...pile, { at: a.to, name: words[at] }]
      at++
      continue
    }
    const back = pile.slice(0, pile.length - a.way.length),
      to = g.go[back[back.length - 1].at + ' ' + a.name]
    steps.push({
      pile,
      at,
      cell,
      say: `Fold ${a.way.join(' ') || 'nothing'} into ${a.name}. Below it lies circle ${back[back.length - 1].at}, so go to ${to}.`,
    })
    const kids = a.way.length ? trees.splice(-a.way.length) : []
    trees.push({ name: a.name, kids, kind: 'part' })
    pile = [...back, { at: to, name: a.name }]
  }
  return { words, steps }
}

// ——— Four famous languages, and four ways to decide when to fold
export const quarrels = [
  {
    key: 'levels',
    name: 'Sums with levels',
    text: 'sum → sum + part | part\npart → part * number | number',
  },
  { key: 'flat', name: 'Sums without levels', text: 'sum → sum + sum | sum * sum | number' },
  {
    key: 'star',
    name: 'Assignments in C',
    text: 'line → place = value | value\nplace → * value | name\nvalue → place',
  },
  {
    key: 'twins',
    name: 'Two that look alike',
    text: 'line → a one c | a two d | b two c | b one d\none → x\ntwo → x',
  },
  { key: 'plain', name: 'Only brackets', text: 'pair → ( pair ) | x' },
] as const
export const bookOf = (key: string) => book(quarrels.find((q) => q.key === key)!.text) as Rules

// ——— Keep going after a mistake. Reads short lines of Minnow, with three habits.
export type Habits = { then: 'stop' | 'next' | 'line'; insert: boolean; quiet: boolean }
export type Report = { line: number; say: string }
export function examine(text: string, h: Habits): Report[] {
  const { tokens } = lex(text),
    out: Report[] = []
  let at = 0
  const now = () => tokens[at],
    last = () => tokens[Math.max(0, at - 1)]
  const say = (line: number, text: string) => {
    if (!h.quiet || !out.some((o) => o.line === line)) out.push({ line, say: text })
  }
  const seen = (t: Token) => (t.kind === 'end' ? 'the end' : `“${t.text}”`)
  class Lost extends Error {}
  class Stop extends Error {}
  const oops = (line: number, text: string) => {
    say(line, text)
    if (h.then === 'stop' && !h.insert) throw new Stop()
    if (!h.insert) throw new Lost()
  }
  const want = (text: string) => {
    if (now().text === text && now().kind !== 'text') return void at++
    oops(last().line, `“${text}” is missing before ${seen(now())}.`)
  }
  const value = (): void => {
    for (;;) {
      const t = now()
      if (t.kind === 'number' || t.kind === 'name' || t.kind === 'text') at++
      else if (t.text === '(') {
        at++
        value()
        want(')')
      } else return oops(last().line, `A value is missing before ${seen(t)}.`)
      if (!/^([-+*/<>]|==)$/.test(now().text)) return
      at++
    }
  }
  const line = (): void => {
    const t = now()
    if (t.text === 'let') {
      at++
      if (now().kind === 'name') at++
      else oops(t.line, `A name is missing before ${seen(now())}.`)
      want('=')
      value()
    } else if (t.text === 'repeat' || t.text === 'if') {
      at++
      value()
      want('{')
      while (now().kind !== 'end' && now().text !== '}') guard()
      want('}')
    } else if (t.kind === 'name') {
      at++
      if (now().text === '=') {
        at++
        value()
      } else {
        want('(')
        if (now().text !== ')') value()
        want(')')
      }
    } else {
      say(t.line, `No line can start with ${seen(t)}.`)
      throw h.then === 'stop' ? new Stop() : new Lost()
    }
  }
  const guard = () => {
    const before = at
    try {
      line()
    } catch (e) {
      if (!(e instanceof Lost)) throw e
      if (h.then === 'line') {
        const here = Math.max(tokens[before].line, last().line)
        while (now().kind !== 'end' && now().line <= here) at++
      } else if (at === before) at++
    }
    if (at === before && now().kind !== 'end') at++
  }
  try {
    while (now().kind !== 'end' && out.length < 30) guard()
  } catch (e) {
    if (!(e instanceof Stop)) throw e
  }
  return out
}
export const patients = [
  {
    name: 'Small slips',
    text: 'let fog = 3\nflash(fog\nrepeat 3\n  dark(1)\n}\nflash(2)',
    wrong: [2, 3],
  },
  {
    name: 'Words in the way',
    text: 'let 4 fog = 2\nflash(2 2 + 1)\ndark(1)\n) flash(fog)',
    wrong: [1, 2, 4],
  },
  {
    name: 'A long one',
    text: 'let gap 5\nrepeat 3 {\n  flash(2 + )\n  dark(1))\n}\nflash(gap)',
    wrong: [1, 3, 4],
  },
]
export const judge = (h: Habits) =>
  patients.map((p) => {
    const got = examine(p.text, h),
      lines = new Set(got.map((g) => g.line)),
      found = p.wrong.filter((w) => lines.has(w)).length,
      // One report for each real mistake is right. Everything else is noise.
      noise = got.length - found
    return { found, of: p.wrong.length, noise, got }
  })

// ——— Read only what has changed
export const longText = `let fog = 3
let gap = 1
fn signal(times) {
  repeat times {
    flash(fog)
    dark(gap)
  }
}
signal(2)
if fog > 2 {
  flash(fog * 2)
  dark(gap + 1)
}
signal(4)
flash(9)`
export type Again = {
  tree: Twig
  kept: Set<Twig>
  words: number
  read: number
  old: number
  lost: number
  bad: string
}
const count = (x: Twig): number => 1 + x.kids.reduce((n, k) => n + count(k), 0)
export function again(before: string, after: string): Again {
  const a = lex(before).tokens,
    b = lex(after).tokens,
    eq = (x: Token, y: Token) => x.text === y.text && x.kind === y.kind
  let head = 0,
    tail = 0
  while (head < Math.min(a.length, b.length) && eq(a[head], b[head])) head++
  while (
    tail < Math.min(a.length, b.length) - head &&
    eq(a[a.length - 1 - tail], b[b.length - 1 - tail])
  )
    tail++
  const t = parse(after),
    tree = whole(t),
    old = whole(parse(before))
  // What looks exactly as before can be taken over in one piece, with everything below it.
  const shape = (x: Twig): string => x.name + '(' + x.kids.map(shape).join() + ')',
    pool = new Map<string, number>(),
    fill = (x: Twig) => {
      pool.set(shape(x), (pool.get(shape(x)) ?? 0) + 1)
      x.kids.forEach(fill)
    },
    drop = (x: Twig) => {
      pool.set(shape(x), (pool.get(shape(x)) ?? 0) - 1)
      x.kids.forEach(drop)
    },
    kept = new Set<Twig>(),
    keep = (x: Twig) => {
      kept.add(x)
      x.kids.forEach(keep)
    },
    mark = (x: Twig) => {
      if ((pool.get(shape(x)) ?? 0) > 0) {
        drop(x)
        keep(x)
      } else x.kids.forEach(mark)
    }
  fill(old)
  mark(tree)
  const size = count(old)
  return {
    tree,
    kept,
    words: b.length - 1,
    // The changed words, and one more on each side to see whether they still belong together
    read: before === after ? 0 : Math.min(b.length - 1, Math.max(0, b.length - head - tail) + 2),
    old: size,
    lost: Math.max(0, size - kept.size),
    bad: t.troubles[0]?.say ?? '',
  }
}
// Is the new text only one character away from the old one?
export function oneKey(a: string, b: string) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false
  let i = 0,
    j = 0
  while (i < a.length && a[i] === b[i]) i++
  while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++
  return Math.max(a.length, b.length) - i - j <= 1
}
