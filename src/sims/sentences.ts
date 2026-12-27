// Models for “Words into Sentences”: rules, trees, and which of them are possible
import type { Knot } from '../read/plan.ts'

// ——— A rule book. Every line is a name, an arrow and one or more ways, with bars between them.
export type Way = string[]
export type Rules = { start: string; ways: Record<string, Way[]>; names: string[] }
export function book(text: string): Rules | string {
  const ways: Record<string, Way[]> = {},
    names: string[] = []
  for (const [i, line] of text.split('\n').entries()) {
    if (!line.trim()) continue
    const m = line.match(/^\s*([A-Za-z]+)\s*(?:→|->|=)\s*(.*)$/)
    if (!m) return `Line ${i + 1} should look like this: name → what it’s made of.`
    if (!ways[m[1]]) names.push(m[1])
    ;(ways[m[1]] ??= []).push(
      ...m[2].split(/\s*\|\s*/).map((w) => w.split(/\s+/).filter((x) => x && x !== 'ε')),
    )
  }
  if (!names.length) return 'There’s no rule yet.'
  return { start: names[0], ways, names }
}
export const isRule = (r: Rules, s: string) => s in r.ways

// ——— All trees of a sentence, up to a limit. Works for every rule book, also for those that go in circles.
export type Leafy = { name: string; kids: Leafy[]; from: number; to: number }
export function forest(r: Rules, words: string[], most = 60, start = r.start): Leafy[] {
  const n = words.length,
    memo = new Map<string, Leafy[]>(),
    busy = new Set<string>()
  // How few words each rule can stand for, so that left recursion comes to an end
  const least: Record<string, number> = Object.fromEntries(r.names.map((k) => [k, Infinity]))
  for (let round = 0; round < r.names.length + 1; round++)
    for (const k of r.names)
      for (const w of r.ways[k])
        least[k] = Math.min(
          least[k],
          w.reduce((s, x) => s + (least[x] ?? 1), 0),
        )
  const one = (name: string, from: number, to: number): Leafy[] => {
    if (!(name in r.ways))
      return to === from + 1 && fitsWord(name, words[from])
        ? [{ name: words[from], kids: [], from, to }]
        : []
    if (to - from < least[name]) return []
    const key = `${name} ${from} ${to}`
    if (memo.has(key)) return memo.get(key)!
    if (busy.has(key)) return []
    busy.add(key)
    const out: Leafy[] = []
    for (const w of r.ways[name])
      for (const kids of many(w, 0, from, to)) {
        out.push({ name, kids, from, to })
        if (out.length >= most) break
      }
    busy.delete(key)
    memo.set(key, out.slice(0, most))
    return out.slice(0, most)
  }
  const many = (w: Way, i: number, from: number, to: number): Leafy[][] => {
    if (i === w.length) return from === to ? [[]] : []
    if (i === w.length - 1) return one(w[i], from, to).map((k) => [k])
    const rest = w.slice(i + 1).reduce((s, x) => s + (least[x] ?? 1), 0),
      out: Leafy[][] = []
    for (let cut = from + (least[w[i]] ?? 1); cut <= to - rest; cut++) {
      const left = one(w[i], from, cut)
      if (!left.length) continue
      for (const b of many(w, i + 1, cut, to))
        for (const a of left) if (out.length < most) out.push([a, ...b])
    }
    return out
  }
  return one(start, 0, n)
}
// Some names stand for a whole kind of word.
export const fitsWord = (name: string, w: string | undefined) =>
  w !== undefined &&
  (name === 'number'
    ? /^\d+$/.test(w)
    : name === 'name'
      ? /^[a-z]\w*$/.test(w) && !/^(if|else|while|repeat|let)$/.test(w)
      : name === w)
export const cut = (text: string) => text.match(/[a-zA-Z_]\w*|\d+|<=|>=|==|!=|\S/g) ?? []
export const knotOf = (t: Leafy, r: Rules): Knot => ({
  name: t.name,
  kids: t.kids.map((k) => knotOf(k, r)),
  kind:
    isRule(r, t.name) && (t.kids.length || t.from === t.to)
      ? 'part'
      : /^\d/.test(t.name)
        ? 'leaf'
        : 'op',
})
// Without the names of the rules: only what counts
export const lean = (t: Leafy): Knot => {
  const kids = t.kids.filter((k) => !/^[()]$/.test(k.name) || k.kids.length)
  if (!t.kids.length) return { name: t.name, kids: [], kind: /^\d/.test(t.name) ? 'leaf' : 'name' }
  if (kids.length === 1) return lean(kids[0])
  if (kids.length === 3 && !kids[1].kids.length)
    return { name: kids[1].name, kids: [lean(kids[0]), lean(kids[2])], kind: 'op' }
  return { name: t.name, kids: kids.map(lean), kind: 'part' }
}
export const value = (k: Knot): number => {
  if (!k.kids.length) return +k.name
  const [a, b] = k.kids.map(value)
  return k.name === '+'
    ? a + b
    : k.name === '-'
      ? a - b
      : k.name === '*'
        ? a * b
        : k.name === '/'
          ? a / b
          : a ** b
}

// ——— A rule that mentions itself: grow a pattern of light
export const lampRules: { name: string; ways: { say: string; to: string[] }[] } = {
  name: 'signal',
  ways: [
    { say: 'flash', to: ['flash'] },
    { say: 'flash signal', to: ['flash', 'signal'] },
    { say: 'dark signal', to: ['dark', 'signal'] },
    { say: '( signal ) signal', to: ['(', 'signal', ')', 'signal'] },
  ],
}
// Brackets mean: do it twice.
export function shine(words: string[]): [boolean, number][] | undefined {
  let i = 0
  const row = (): [boolean, number][] => {
    const out: [boolean, number][] = []
    while (i < words.length && words[i] !== ')') {
      const w = words[i++]
      if (w === '(') {
        const inner = row()
        i++
        out.push(...inner, ...inner)
      } else out.push([w === 'flash', 1])
    }
    return out
  }
  if (words.includes('signal')) return undefined
  return row().slice(0, 64)
}

// ——— From a rule to a sentence, step by step. `side` says which of several open names is replaced first.
export const sumRules = book(`sum → sum + part | part
part → part * one | one
one → number | ( sum )`) as Rules
export type Step = { line: { text: string; id: number }[]; hot: number; rule: string }
export function derive(t: Leafy, r: Rules, side: 'left' | 'right'): { steps: Step[]; order: Leafy[] } {
  let line: Leafy[] = [t]
  const steps: Step[] = [],
    order: Leafy[] = [],
    ids = new Map<Leafy, number>()
  const id = (x: Leafy) => {
    if (!ids.has(x)) ids.set(x, ids.size)
    return ids.get(x)!
  }
  const open = (x: Leafy) => isRule(r, x.name) && (x.kids.length > 0 || x.from === x.to)
  for (;;) {
    const at = side === 'left' ? line.findIndex(open) : line.findLastIndex(open)
    steps.push({
      line: line.map((x) => ({ text: x.name, id: id(x) })),
      hot: at,
      rule:
        at < 0
          ? ''
          : `${line[at].name} → ${line[at].kids.map((k) => (isRule(r, k.name) && k.kids.length ? k.name : /^\d+$/.test(k.name) ? 'number' : k.name)).join(' ')}`,
    })
    if (at < 0) break
    order.push(line[at])
    line = [...line.slice(0, at), ...line[at].kids, ...line.slice(at + 1)]
  }
  return { steps, order }
}
// The part of the tree that exists after some steps
export const grown = (t: Leafy, r: Rules, done: Leafy[]): Knot => ({
  name: t.name,
  kind:
    isRule(r, t.name) && (t.kids.length || t.from === t.to)
      ? 'part'
      : /^\d/.test(t.name)
        ? 'leaf'
        : 'op',
  kids: done.includes(t) ? t.kids.map((k) => grown(k, r, done)) : [],
})

// ——— One sentence, two trees
export const doubles = {
  sum: {
    name: 'Sums',
    text: `e → e + e | e - e | e * e | number`,
    say: ['10 - 4 - 3', '2 + 3 * 4', '1 + 2 + 3 + 4'],
  },
  lamp: {
    name: 'Orders for the lamp',
    text: `order → twice order | order then order | flash | dark`,
    say: ['twice flash then dark', 'twice twice flash then dark', 'flash then dark then flash'],
  },
}
export type Double = keyof typeof doubles
export const played = (k: Knot): [boolean, number][] => {
  if (k.name === 'then') return k.kids.flatMap(played)
  if (k.name === 'order') return [...played(k.kids[1]), ...played(k.kids[1])]
  return [[k.name === 'flash', 1]]
}
// For orders, the tree keeps the word that says what to do.
export const orderly = (t: Leafy): Knot => {
  if (t.kids.length === 1) return orderly(t.kids[0])
  if (t.kids.length === 2) return { name: 'twice', kids: [orderly(t.kids[1])], kind: 'op' }
  if (t.kids.length === 3)
    return { name: 'then', kids: [orderly(t.kids[0]), orderly(t.kids[2])], kind: 'op' }
  return { name: t.name, kids: [], kind: t.name === 'flash' ? 'leaf' : 'name' }
}
export const lit = (k: Knot): [boolean, number][] =>
  k.name === 'then'
    ? k.kids.flatMap(lit)
    : k.name === 'twice'
      ? [...lit(k.kids[0]), ...lit(k.kids[0])]
      : [[k.name === 'flash', 1]]

// ——— Who holds on tighter? Every sign has a level and a side.
export type Hold = Record<string, { level: number; side: 'left' | 'right' }>
export function grow(text: string, hold: Hold): Knot | string {
  const words = cut(text)
  let i = 0,
    wrong = ''
  const atom = (): Knot => {
    const w = words[i++]
    if (w === '(') {
      const k = sum(0)
      if (words[i++] !== ')') wrong ||= 'A bracket is still open.'
      return k
    }
    if (!w || !/^\w+$/.test(w))
      wrong ||= w ? `Something is missing before ${w}.` : 'The end came too soon.'
    return { name: w ?? '?', kids: [], kind: /^\d/.test(w ?? '') ? 'leaf' : 'name' }
  }
  const sum = (least: number): Knot => {
    let left = atom()
    while (i < words.length && hold[words[i]] && hold[words[i]].level >= least && !wrong) {
      const s = words[i++],
        h = hold[s]
      left = { name: s, kids: [left, sum(h.side === 'left' ? h.level + 1 : h.level)], kind: 'op' }
    }
    return left
  }
  if (!words.length) return 'There’s nothing to read.'
  const k = sum(1)
  if (!wrong && i < words.length) wrong = `Nobody expected ${words[i]} here.`
  return wrong || k
}
export const bracketed = (k: Knot, top = true): string =>
  k.kids.length
    ? `${top ? '' : '('}${bracketed(k.kids[0], false)} ${k.name} ${bracketed(k.kids[1], false)}${top ? '' : ')'}`
    : k.name

// ——— Whose else is it?
export type Else = 'near' | 'far'
export const weather = [
  { fog: true, ship: true },
  { fog: true, ship: false },
  { fog: false, ship: true },
  { fog: false, ship: false },
]
export const lamp = (how: Else, w: (typeof weather)[number]) =>
  how === 'near'
    ? w.fog
      ? w.ship
        ? 'flash'
        : 'dark'
      : 'nothing'
    : w.fog
      ? w.ship
        ? 'flash'
        : 'nothing'
      : 'dark'

// ——— Counting needs a pile
export const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' }
export function balance(text: string, circles: number) {
  // The map has one circle per depth, and gives up beyond the last one.
  let deep = 0,
    lost = false
  const steps: { c: string; pile: string[]; deep: number; lost: boolean; bad: boolean }[] = []
  const pile: string[] = []
  let bad = false
  for (const c of text) {
    if ('([{'.includes(c)) {
      if (!bad) pile.push(c)
      if (!lost && ++deep > circles) lost = true
    } else if (pairs[c]) {
      if (!bad && pile.at(-1) === pairs[c]) pile.pop()
      else bad = true
      if (!lost && --deep < 0) lost = true
    }
    steps.push({ c, pile: [...pile], deep, lost, bad })
  }
  return { steps, pileSays: !bad && !pile.length, mapSays: !lost && deep === 0 }
}

// ——— A workbench for a small language
export const startBook = `program → line
line → name = value
value → number`
export const goals: { text: string; ok: boolean }[] = [
  { text: 'a = 2', ok: true },
  { text: 'a = 2 + 3', ok: true },
  { text: 'a = b + 3 + c', ok: true },
  { text: 'flash ( a )', ok: true },
  { text: 'repeat 3 { flash ( a ) }', ok: true },
  { text: 'repeat 2 { repeat 3 { a = b } }', ok: true },
  { text: 'a = 2 flash ( a + 1 )', ok: true },
  { text: 'a = + 3', ok: false },
  { text: 'repeat 3 { }', ok: false },
  { text: 'flash ( a', ok: false },
  { text: '2 = a', ok: false },
]
export function bench(text: string) {
  const r = book(text)
  if (typeof r === 'string') return { error: r, rows: [], right: 0 }
  const rows = goals.map((g) => {
    const trees = forest(r, cut(g.text), 2)
    return { ...g, got: trees.length > 0, twice: trees.length > 1, tree: trees[0] }
  })
  return {
    error: '',
    rules: r,
    rows,
    right: rows.filter((x) => x.got === x.ok && !(x.ok && x.twice)).length,
  }
}
