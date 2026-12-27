// Models for “Reading from the Top”: functions that call each other, tables, and a memory for attempts
import type { Knot } from '../read/plan.ts'
import { bracketed, cut, fitsWord, isRule, type Rules } from './sentences.ts'

// ——— One function for every rule. The listing is what the reader sees; the steps follow it line by line.
export const listing = [
  'sum():',
  '  left = part()',
  '  while the next word is + or -',
  '    take it, then part()',
  '  return left',
  'part():',
  '  left = one()',
  '  while the next word is * or /',
  '    take it, then one()',
  '  return left',
  'one():',
  '  if the next word is (',
  '    take it, then sum()',
  '    take the ), return',
  '  return the number',
]
export type Frame = { name: string; line: number; holds: string }
export type Moment = { line: number; pile: Frame[]; at: number; say: string }
export function descend(text: string): {
  words: string[]
  steps: Moment[]
  tree?: Knot
  error?: string
} {
  const words = cut(text),
    steps: Moment[] = [],
    pile: Frame[] = []
  let at = 0
  const log = (line: number, say: string) => {
    if (steps.length > 600) throw 'That’s a long one. Try something shorter.'
    pile[pile.length - 1].line = line
    steps.push({ line, pile: pile.map((f) => ({ ...f })), at, say })
  }
  const hold = (k: Knot) => (pile[pile.length - 1].holds = bracketed(k))
  const next = () => (at < words.length ? `“${words[at]}”` : 'the end')
  const row = (name: string, first: number, signs: string[], inner: () => Knot): Knot => {
    pile.push({ name, line: first, holds: '' })
    log(first + 1, `${name} calls its first helper.`)
    let left = inner()
    hold(left)
    for (;;) {
      const yes = signs.includes(words[at])
      log(first + 2, `The next word is ${next()}. ${yes ? 'So there’s more.' : 'That’s not for me.'}`)
      if (!yes) break
      const sign = words[at++]
      log(first + 3, `Takes ${sign} and asks for the right side.`)
      left = { name: sign, kids: [left, inner()], kind: 'op' }
      hold(left)
    }
    log(first + 4, `Hands back ${bracketed(left)}.`)
    pile.pop()
    return left
  }
  const sum = () => row('sum', 0, ['+', '-'], part)
  const part = () => row('part', 5, ['*', '/'], one)
  const one = (): Knot => {
    pile.push({ name: 'one', line: 10, holds: '' })
    log(11, `The next word is ${next()}.`)
    let out: Knot
    if (words[at] === '(') {
      at++
      log(12, 'A bracket. Everything starts from the beginning inside.')
      out = sum()
      hold(out)
      if (words[at] !== ')') throw `I was waiting for a “)”, and got ${next()}.`
      at++
      log(13, 'And there’s its partner.')
    } else {
      if (!/^\d+$/.test(words[at] ?? '')) throw `I need a number or a “(”, and got ${next()}.`
      out = { name: words[at++], kids: [], kind: 'leaf' }
      hold(out)
      log(14, `Takes the ${out.name}.`)
    }
    pile.pop()
    return out
  }
  try {
    const tree = sum()
    if (at < words.length) return { words, steps, error: `Finished, but ${next()} is left over.` }
    return { words, steps, tree }
  } catch (e) {
    return { words, steps, error: String(e) }
  }
}

// ——— How far ahead do you have to look? Four kinds of lines, each in two spellings.
export type Form = { key: string; name: string; plain: string; marked: string; own: boolean }
export const forms: Form[] = [
  { key: 'set', name: 'Name a value', plain: 'name = value', marked: 'let name = value', own: false },
  { key: 'do', name: 'Do something', plain: 'name ( value )', marked: 'do name ( value )', own: false },
  {
    key: 'part',
    name: 'Change one of a list',
    plain: 'name [ number ] = value',
    marked: 'set name [ number ] = value',
    own: false,
  },
  { key: 'loop', name: 'Repeat', plain: 'repeat number { }', marked: 'repeat number { }', own: true },
]
export const spelled = (f: Form, own: boolean) => (own ? f.marked : f.plain).split(' ')
const common = (a: string[], b: string[]) => {
  let n = 0
  while (n < a.length && a[n] === b[n]) n++
  return n
}
// The words you need to see before only one kind of line is left. If the shared beginning is read
// first, one word is always enough.
export function needed(own: Record<string, boolean>, shared: boolean) {
  const all = forms.map((f) => spelled(f, own[f.key] || f.own))
  let most = 1
  for (const [i, a] of all.entries())
    for (const b of all.slice(i + 1)) most = Math.max(most, common(a, b) + 1)
  return shared ? 1 : most
}
export const remaining = (own: Record<string, boolean>, line: string[], seen: number) =>
  forms.filter((f) => {
    const w = spelled(f, own[f.key] || f.own)
    return line.slice(0, seen).every((x, i) => x === w[i])
  })

// ——— What can come first, and what can come after? Both lists grow in rounds.
export type Round = { part: 'first' | 'after'; first: Lists; after: Lists; fresh: string[] }
export type Lists = Record<string, string[]>
export const nothing = 'nothing'
const copy = (l: Lists): Lists => Object.fromEntries(Object.entries(l).map(([k, v]) => [k, [...v]]))
export function rounds(r: Rules): Round[] {
  const first: Lists = Object.fromEntries(r.names.map((n) => [n, []])),
    after: Lists = Object.fromEntries(r.names.map((n) => [n, []])),
    out: Round[] = []
  let fresh: string[] = []
  const add = (list: Lists, which: string, name: string, word: string) => {
    if (list[name].includes(word)) return
    fresh.push(`${which} ${name} ${word}`)
    list[name].push(word)
  }
  const starts = (way: string[], base: Lists): string[] => {
    const all: string[] = []
    for (const w of way) {
      if (!isRule(r, w)) return [...all, w]
      all.push(...base[w].filter((x) => x !== nothing))
      if (!base[w].includes(nothing)) return all
    }
    return [...all, nothing]
  }
  for (let i = 0; i < 40; i++) {
    fresh = []
    const base = copy(first)
    for (const n of r.names)
      for (const way of r.ways[n]) for (const w of starts(way, base)) add(first, 'first', n, w)
    out.push({ part: 'first', first: copy(first), after: copy(after), fresh })
    if (!fresh.length) break
  }
  for (let i = 0; i < 40; i++) {
    fresh = []
    const base = copy(after)
    if (!i) add(after, 'after', r.start, 'the end')
    for (const n of r.names)
      for (const way of r.ways[n])
        for (const [k, w] of way.entries()) {
          if (!isRule(r, w)) continue
          const rest = starts(way.slice(k + 1), first)
          for (const x of rest) if (x !== nothing) add(after, 'after', w, x)
          if (rest.includes(nothing)) for (const x of base[n]) add(after, 'after', w, x)
        }
    out.push({ part: 'after', first: copy(first), after: copy(after), fresh })
    if (!fresh.length) break
  }
  return out
}

// ——— A table instead of functions
export type Table = { names: string[]; words: string[]; cell: Record<string, string[][]> }
export function tableOf(r: Rules): Table {
  const last = rounds(r).at(-1)!,
    cell: Record<string, string[][]> = {},
    words: string[] = []
  const starts = (way: string[]): string[] => {
    const all: string[] = []
    for (const w of way) {
      if (!isRule(r, w)) return [...all, w]
      all.push(...last.first[w].filter((x) => x !== nothing))
      if (!last.first[w].includes(nothing)) return all
    }
    return [...all, nothing]
  }
  for (const n of r.names)
    for (const way of r.ways[n])
      for (const w of way) if (!isRule(r, w) && !words.includes(w)) words.push(w)
  words.push('the end')
  for (const n of r.names)
    for (const way of r.ways[n]) {
      const at = starts(way)
      for (const w of new Set(at.flatMap((x) => (x === nothing ? last.after[n] : [x]))))
        (cell[n + ' ' + w] ??= []).push(way)
    }
  return { names: r.names, words, cell }
}
export const clashes = (t: Table) => Object.values(t.cell).filter((c) => c.length > 1).length
export type Look = {
  pile: string[]
  at: number
  cell?: string
  say: string
  stuck?: boolean
  done?: boolean
}
export function lookup(r: Rules, text: string): { words: string[]; steps: Look[] } {
  const t = tableOf(r),
    words = cut(text),
    steps: Look[] = []
  let pile = ['the end', r.start],
    at = 0
  const kind = (i: number) =>
    i >= words.length
      ? 'the end'
      : (t.words.find((w) => w === words[i]) ?? t.words.find((w) => fitsWord(w, words[i])) ?? words[i])
  while (steps.length < 200) {
    const top = pile[pile.length - 1],
      now = kind(at)
    if (top === 'the end' && now === 'the end') {
      steps.push({ pile, at, say: 'Pile and text end together. Yes, that’s a sentence.', done: true })
      break
    }
    if (!isRule(r, top)) {
      if (top !== now) {
        const got = now === 'the end' ? 'the text ends' : `there’s “${words[at]}”`
        const want = top === 'the end' ? 'Nothing more was expected' : `“${top}” was expected`
        steps.push({ pile, at, stuck: true, say: `${want}, and ${got}.` })
        break
      }
      steps.push({ pile, at, say: `“${words[at]}” is on top, and it’s the next word. Both are done.` })
      pile = pile.slice(0, -1)
      at++
      continue
    }
    const cell = top + ' ' + now,
      ways = t.cell[cell]
    if (!ways) {
      steps.push({
        pile,
        at,
        cell,
        stuck: true,
        say: `Row ${top}, column ${now}: the cell is empty. This can’t become a sentence.`,
      })
      break
    }
    const way = ways[0]
    steps.push({
      pile,
      at,
      cell,
      say: `Row ${top}, column ${now}: put ${way.length ? way.join(' ') : 'nothing'} in its place.`,
    })
    pile = [...pile.slice(0, -1), ...[...way].reverse()]
  }
  return { words, steps }
}

// ——— Who asks whom first? A circle here means a function that calls itself forever.
export function asks(r: Rules) {
  const empty = new Set(
      rounds(r).at(-1)!.first ? r.names.filter((n) => rounds(r).at(-1)!.first[n].includes(nothing)) : [],
    ),
    arrows: [string, string][] = []
  for (const n of r.names)
    for (const way of r.ways[n])
      for (const w of way) {
        if (!isRule(r, w)) break
        if (!arrows.some(([a, b]) => a === n && b === w)) arrows.push([n, w])
        if (!empty.has(w)) break
      }
  const reach = (from: string, to: string, seen = new Set<string>()): boolean =>
    arrows.some(
      ([a, b]) => a === from && (b === to || (!seen.has(b) && (seen.add(b), reach(b, to, seen)))),
    )
  const round = r.names.filter((n) => reach(n, n))
  return {
    arrows,
    round,
    bad: arrows.filter(([a, b]) => round.includes(a) && round.includes(b) && reach(b, a)),
  }
}
export const chainBook = `line → line + value | value
value → pick | number | name
pick → value [ number ]`
export const chainGoals = [
  { text: 'a', ok: true },
  { text: '3 + a', ok: true },
  { text: 'a + b + 4', ok: true },
  { text: 'a [ 1 ]', ok: true },
  { text: 'a [ 1 ] [ 2 ] + b', ok: true },
  { text: '[ 1 ]', ok: false },
  { text: 'a + + b', ok: false },
  { text: 'a [ ]', ok: false },
]
// Calls the functions in the order the rules say, until a word is reached or the pile is full
export function dive(r: Rules, most = 12) {
  const pile: string[] = []
  let now = r.start
  while (isRule(r, now) && pile.length < most) {
    pile.push(now)
    const way = r.ways[now][0]
    if (!way.length) break
    now = way[0]
  }
  return { pile, word: isRule(r, now) ? '' : now }
}

// ——— How hard does it pull? Each sign has a number for each side.
export type Pulls = Record<string, [number, number]>
export const pulls: Pulls = { '+': [1, 2], '-': [1, 2], '*': [3, 4], '/': [3, 4], '@': [5, 6] }
export type Tug = { at: number; left?: number; right?: number; who: 'left' | 'right' | 'alone' }
export function tug(
  text: string,
  p: Pulls,
): { words: string[]; tugs: Tug[]; tree?: Knot; error?: string } {
  const words = cut(text),
    bad = words.findIndex((w, i) => (i % 2 ? !(w in p) : !/^\d+$/.test(w)))
  if (bad >= 0 || words.length % 2 === 0)
    return { words, tugs: [], error: 'Write numbers with a sign between them, without brackets.' }
  const tugs: Tug[] = []
  for (let i = 0; i < words.length; i += 2) {
    const left = i ? p[words[i - 1]][1] : undefined,
      right = i < words.length - 1 ? p[words[i + 1]][0] : undefined
    tugs.push({
      at: i,
      left,
      right,
      who: left === undefined || right === undefined ? 'alone' : right > left ? 'right' : 'left',
    })
  }
  let at = 0
  const read = (least: number): Knot => {
    let left: Knot = { name: words[at++], kids: [], kind: 'leaf' }
    while (at < words.length && p[words[at]][0] > least) {
      const sign = words[at++]
      left = { name: sign, kids: [left, read(p[sign][1])], kind: 'op' }
    }
    return left
  }
  return { words, tugs, tree: read(0) }
}
export const result = (k: Knot): number => {
  if (!k.kids.length) return +k.name
  const [a, b] = k.kids.map(result)
  return k.name === '+'
    ? a + b
    : k.name === '-'
      ? a - b
      : k.name === '*'
        ? a * b
        : k.name === '/'
          ? a / b
          : Math.max(a, b)
}

// ——— Try, go back, remember. In these rules, the bar is an order: the first way that fits wins.
export const tryBook = `sum → part + sum | part
part → one * part | one
one → number | name | name ( sum ) | ( sum )`
export function attempt(r: Rules, text: string, notes: boolean, most = 60000) {
  const words = cut(text),
    count: Record<string, number[]> = Object.fromEntries(
      r.names.map((n) => [n, Array(words.length + 1).fill(0)]),
    ),
    known = new Map<string, number>()
  let tries = 0,
    looked = 0,
    deep = 0
  const read = (name: string, at: number): number => {
    if (!isRule(r, name)) return fitsWord(name, words[at]) ? at + 1 : -1
    const key = name + ' ' + at
    if (notes && known.has(key)) {
      looked++
      return known.get(key)!
    }
    if (++tries > most || ++deep > 400) throw 0
    count[name][at]++
    let end = -1
    for (const way of r.ways[name]) {
      let k = at
      for (const w of way) if ((k = read(w, k)) < 0) break
      if (k >= 0) {
        end = k
        break
      }
    }
    deep--
    if (notes) known.set(key, end)
    return end
  }
  let end: number
  try {
    end = read(r.start, 0)
  } catch {
    return { words, count, tries, looked, end: -1, fits: false, over: true }
  }
  return { words, count, tries, looked, end, fits: end === words.length && end > 0, over: false }
}
export const nested = (text: string) => {
  let d = 0,
    most = 0
  for (const c of text) {
    if (c === '(') most = Math.max(most, ++d)
    if (c === ')') d--
  }
  return most
}
