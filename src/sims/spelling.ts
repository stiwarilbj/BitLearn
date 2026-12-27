// Models for “Letters into Words”: patterns, and the maps with circles and arrows behind them

// ——— Patterns
export type Pat =
  | { is: 'one'; say: string; look: string; fits: (c: string) => boolean }
  | { is: 'row'; of: Pat[] }
  | { is: 'or'; of: Pat[] }
  | { is: 'many'; of: Pat; least: 0 | 1; most: 1 | 99 }
const digit = (c: string) => c >= '0' && c <= '9',
  letter = (c: string) => /^[a-zA-Z_]$/.test(c)
const known: Record<string, [string, (c: string) => boolean]> = {
  d: ['a digit', digit],
  w: ['a letter or digit', (c) => digit(c) || letter(c)],
  s: ['a space', (c) => c === ' '],
}
export function pattern(text: string): Pat | string {
  let i = 0
  const fail = (s: string): never => {
    throw s
  }
  const one = (): Pat => {
    const c = text[i++]
    if (c === '(') {
      const p = either()
      if (text[i++] !== ')') fail('A bracket is still open.')
      return p
    }
    if (c === '[') {
      const not = text[i] === '^' && !!i++,
        from = i,
        picks: [string, string][] = []
      while (i < text.length && text[i] !== ']') {
        const a = text[i] === '\\' ? text[++i] : text[i]
        i++
        if (text[i] === '-' && text[i + 1] && text[i + 1] !== ']') {
          picks.push([a, text[i + 1]])
          i += 2
        } else picks.push([a, a])
      }
      const inside = text.slice(from, i)
      if (text[i++] !== ']') fail('A square bracket is still open.')
      if (!picks.length) fail('There’s nothing between the square brackets.')
      const fits = (x: string) => picks.some(([a, b]) => x >= a && x <= b)
      const name =
        inside === '0-9' ? 'a digit' : inside === 'a-z' ? 'a small letter' : 'one of ' + inside
      return {
        is: 'one',
        look: (not ? '[^' : '[') + inside + ']',
        say: not ? 'anything but ' + inside.replace(/^"$/, 'a quote') : name,
        fits: not ? (x) => !fits(x) : fits,
      }
    }
    if (c === '\\') {
      const k = text[i++]
      if (k === undefined) fail('Something should follow the backslash.')
      if (known[k]) return { is: 'one', look: '\\' + k, say: known[k][0], fits: known[k][1] }
      return { is: 'one', look: k, say: sign(k), fits: (x) => x === k }
    }
    if (c === '.') return { is: 'one', look: '.', say: 'any character', fits: () => true }
    if (/[*+?]/.test(c)) fail(`Nothing stands in front of the ${c}.`)
    if (c === ')') fail('There’s a closing bracket too many.')
    return { is: 'one', look: c, say: sign(c), fits: (x) => x === c }
  }
  const counted = (): Pat => {
    let p = one()
    while (/[*+?]/.test(text[i] ?? '')) {
      const c = text[i++]
      p = { is: 'many', of: p, least: c === '+' ? 1 : 0, most: c === '?' ? 1 : 99 }
    }
    return p
  }
  const row = (): Pat => {
    const of: Pat[] = []
    while (i < text.length && text[i] !== '|' && text[i] !== ')') of.push(counted())
    return of.length === 1 ? of[0] : { is: 'row', of }
  }
  const either = (): Pat => {
    const of = [row()]
    while (text[i] === '|') {
      i++
      of.push(row())
    }
    return of.length === 1 ? of[0] : { is: 'or', of }
  }
  try {
    const p = either()
    if (i < text.length) return 'There’s a closing bracket too many.'
    return p
  } catch (e) {
    return String(e)
  }
}
const sign = (c: string) =>
  ({
    '.': 'a point',
    '-': 'a minus',
    '"': 'a quote',
    ' ': 'a space',
    '+': 'a plus',
    _: 'an underscore',
  })[c] ?? c
export const spoken = (p: Pat): string => {
  if (p.is === 'one') return p.say
  if (p.is === 'row') return p.of.length ? p.of.map(spoken).join(', then ') : 'nothing'
  if (p.is === 'or') return p.of.map(spoken).join(' or ')
  const s = spoken(p.of),
    whole = p.of.is === 'one' ? s : `(${s})`
  return p.most === 1
    ? `maybe ${whole}`
    : p.least
      ? `${whole}, at least once`
      : `${whole}, any number of times`
}

// ——— A map without empty moves: one circle per place in the pattern. Circles that lead to the same places are
// drawn as one.
export type Map1 = {
  circles: { name: string; end: boolean }[]
  roads: { from: number; to: number; say: string; fits: (c: string) => boolean }[]
}
export function chart(p: Pat): Map1 {
  const spots: Extract<Pat, { is: 'one' }>[] = [],
    next: Set<number>[] = [new Set()]
  type Part = { none: boolean; first: number[]; last: number[] }
  const walk = (p: Pat): Part => {
    if (p.is === 'one') {
      spots.push(p)
      next.push(new Set())
      return { none: false, first: [spots.length], last: [spots.length] }
    }
    if (p.is === 'or') {
      const all = p.of.map(walk)
      return {
        none: all.some((a) => a.none),
        first: all.flatMap((a) => a.first),
        last: all.flatMap((a) => a.last),
      }
    }
    if (p.is === 'many') {
      const a = walk(p.of)
      if (p.most > 1) for (const l of a.last) for (const f of a.first) next[l].add(f)
      return { ...a, none: a.none || !p.least }
    }
    return p.of.map(walk).reduce<Part>(
      (a, b) => {
        for (const l of a.last) for (const f of b.first) next[l].add(f)
        return {
          none: a.none && b.none,
          first: a.none ? [...a.first, ...b.first] : a.first,
          last: b.none ? [...a.last, ...b.last] : b.last,
        }
      },
      { none: true, first: [], last: [] },
    )
  }
  const all = walk(p)
  for (const f of all.first) next[0].add(f)
  const ends = new Set(all.none ? [0, ...all.last] : all.last)
  // Merge circles with the same future.
  let group: number[] = next.map((_, i) => (ends.has(i) ? 1 : 0))
  for (;;) {
    const keys = next.map((n, i) =>
        [group[i], ...new Set([...n].map((j) => spots[j - 1].look + '>' + group[j]))].sort().join(' '),
      ),
      seen = [...new Set(keys)],
      fresh = keys.map((k) => seen.indexOf(k))
    const same = new Set(fresh).size === new Set(group).size
    group = fresh
    if (same) break
  }
  const names = [...new Set(group)],
    roads = new Map<string, Map1['roads'][number]>()
  next.forEach((n, i) => {
    for (const j of n) {
      const [from, to, s] = [names.indexOf(group[i]), names.indexOf(group[j]), spots[j - 1]],
        k = `${from}>${to}`,
        old = roads.get(k)
      if (!old) roads.set(k, { from, to, say: s.look, fits: s.fits })
      else if (!old.say.split(' ').includes(s.look)) {
        const f = old.fits
        roads.set(k, { from, to, say: old.say + ' ' + s.look, fits: (c) => f(c) || s.fits(c) })
      }
    }
  })
  return {
    circles: names.map((g, i) => ({ name: i ? String(i) : 'start', end: ends.has(group.indexOf(g)) })),
    roads: [...roads.values()],
  }
}
// All places at once
export const crowd = (m: Map1, text: string): number[][] => {
  const out = [[0]]
  for (const c of text)
    out.push(
      m.circles
        .map((_, i) => i)
        .filter((i) => m.roads.some((r) => r.to === i && out.at(-1)!.includes(r.from) && r.fits(c))),
    )
  return out
}
export const fits = (p: Pat, text: string) => {
  const m = chart(p)
  return crowd(m, text)
    .at(-1)!
    .some((i) => m.circles[i].end)
}
// One road at a time, with going back
export function tries(m: Map1, text: string, most = 200_000) {
  let n = 0
  const go = (i: number, at: number): boolean => {
    if (++n > most) return false
    if (at === text.length) return m.circles[i].end
    return m.roads.some((r) => r.from === i && r.fits(text[at]) && go(r.to, at + 1))
  }
  const found = go(0, 0)
  return { n: Math.min(n, most), found }
}

// ——— A map where every letter leads to one place: a crowd of the first map becomes one circle
export type Map2 = { rows: number[][]; ends: boolean[]; crowds: number[][]; letters: string[] }
export const lettersOf = (text: string) => [...new Set(text.match(/[a-z]/g) ?? [])].sort()
// `most` cuts the work short, to watch it step by step. Every step answers one open question.
export function single(m: Map1, letters: string[], most = Infinity) {
  const crowds = [[0]],
    rows: number[][] = [letters.map(() => -1)],
    log: { from: number; letter: string; to: number; fresh: boolean }[] = []
  let asked = 0
  for (let i = 0; i < crowds.length; i++)
    for (let k = 0; k < letters.length; k++) {
      if (asked >= most) return { crowds, rows, log, done: false, ends: endsOf(m, crowds), letters }
      const goal = m.circles
        .map((_, j) => j)
        .filter((j) =>
          m.roads.some((r) => r.to === j && crowds[i].includes(r.from) && r.fits(letters[k])),
        )
      let to = crowds.findIndex((c) => c.join() === goal.join())
      const fresh = to < 0
      if (fresh) {
        to = crowds.push(goal) - 1
        rows.push(letters.map(() => -1))
      }
      rows[i][k] = to
      log.push({ from: i, letter: letters[k], to, fresh })
      asked++
    }
  return { crowds, rows, log, done: true, ends: endsOf(m, crowds), letters }
}
const endsOf = (m: Map1, crowds: number[][]) => crowds.map((c) => c.some((i) => m.circles[i].end))
// The shortest text that tells two circles apart, if there is one
export function telling(rows: number[][], ends: boolean[], letters: string[], a: number, b: number) {
  const seen = new Set<string>(),
    todo: [number, number, string][] = [[a, b, '']]
  while (todo.length) {
    const [x, y, s] = todo.shift()!
    if (x === y || seen.has(x + ',' + y)) continue
    if (ends[x] !== ends[y]) return s
    seen.add(x + ',' + y)
    letters.forEach((l, k) => todo.push([rows[x][k], rows[y][k], s + l]))
  }
  return undefined
}

// ——— Where to cut
export const lines = [
  { text: 'flash(12)', say: 'Short and friendly' },
  { text: 'let turn2=beats', say: 'A space, and a number inside a name' },
  { text: 'a<=b==c-1', say: 'Signs that belong together' },
]
const word = /^([a-zA-Z_]\w*|\d+|<=|>=|==|!=|&&|\|\||[-+*/%<>=(){},])$/
export const kindOf = (s: string) =>
  s.trim() === '' && s
    ? 'space'
    : !word.test(s)
      ? 'none'
      : /^(let|if|while|repeat)$/.test(s)
        ? 'word'
        : /^\d/.test(s)
          ? 'number'
          : /^\w/.test(s)
            ? 'name'
            : 'sign'
export const cutUp = (text: string, cuts: number[]) => {
  const at = [0, ...[...cuts].sort((a, b) => a - b), text.length]
  return at.slice(1).map((t, i) => text.slice(at[i], t))
}
// Cuts as a real word cutter makes them
export const rightCuts = (text: string) => {
  const out: number[] = []
  let at = 0
  for (const m of text.match(/[a-zA-Z_]\w*|\d+|<=|>=|==|!=|&&|\|\||\s+|./g) ?? [])
    out.push((at += m.length))
  return out.slice(0, -1)
}

// ——— Patterns to build, each with texts that fit and texts that don't
export const wanted = {
  whole: {
    name: 'Whole numbers',
    yes: ['7', '042', '1950', '88'],
    no: ['', 'x7', '7x', '3.5', '4 4', '-'],
  },
  names: {
    name: 'Names',
    yes: ['x', 'beats', 'turn2', 'long_break'],
    no: ['', '2turn', 'a b', 'a-b', '7', 'é'],
  },
  point: {
    name: 'Numbers with or without a point',
    yes: ['7', '3.14', '0.5', '120'],
    no: ['', '3.', '.5', '1.2.3', 'a.b', '3,14'],
  },
  quotes: {
    name: 'Texts in quotes',
    yes: ['""', '"fog"', '"2 ships"', '"a.b"'],
    no: ['"', '"fog', 'fog"', '"a"b"', 'fog', '""" '],
  },
} as const
export type Wanted = keyof typeof wanted
export function judge(text: string, want: Wanted) {
  const p = text ? pattern(text) : 'There’s no pattern yet.'
  if (typeof p === 'string') return { error: p, rows: [], right: 0, say: '' }
  const m = chart(p),
    ok = (s: string) =>
      crowd(m, s)
        .at(-1)!
        .some((i) => m.circles[i].end)
  const rows = [
    ...wanted[want].yes.map((s) => ({ text: s, want: true, got: ok(s) })),
    ...wanted[want].no.map((s) => ({ text: s, want: false, got: ok(s) })),
  ]
  return { error: '', rows, right: rows.filter((r) => r.want === r.got).length, say: spoken(p) }
}

// ——— A map to repair: numbers with a point
export const kinds = ['digit', 'point', 'other'] as const
export const kindAt = (c: string) => (digit(c) ? 0 : c === '.' ? 1 : 2)
export const places = ['start', 'whole', 'point', 'part', 'stuck']
export const broken = {
  rows: [
    [1, 4, 4],
    [1, 2, 4],
    [4, 4, 4],
    [3, 4, 4],
    [4, 4, 4],
  ],
  ends: [false, true, true, true, false],
}
export const samples: [string, boolean][] = [
  ['7', true],
  ['3.14', true],
  ['120.5', true],
  ['0.001', true],
  ['3.', false],
  ['.5', false],
  ['1.2.3', false],
  ['7x', false],
]
export const stroll = (rows: number[][], text: string) => {
  const path = [0]
  for (const c of text) path.push(rows[path.at(-1)!][kindAt(c)])
  return path
}

// ——— Circles that say the same: a map with twice as many circles as it needs. It accepts texts in which the
// first a is followed by an odd number of b.
export const roomyMap = {
  letters: ['a', 'b'],
  rows: [
    [1, 2],
    [3, 4],
    [1, 2],
    [3, 4],
    [5, 1],
    [5, 1],
  ],
  ends: [false, false, false, false, true, true],
}

// ——— Rules in order
export type Rule = { key: string; name: string; look: string; hue: string }
export const rules: Rule[] = [
  { key: 'if', name: 'the word if', look: 'if', hue: 'violet' },
  { key: 'name', name: 'a name', look: '[a-z]\\w*', hue: 'cool' },
  { key: 'number', name: 'a number', look: '\\d+', hue: 'good' },
  { key: 'less', name: 'less', look: '<', hue: 'warm' },
  { key: 'same', name: 'less or equal', look: '<=', hue: 'warm' },
  { key: 'space', name: 'spaces', look: '\\s+', hue: 'dim' },
]
export const munchText = 'if iffy <= if2'
export const munchWant = 'if name same name'
export function munch(text: string, order: Rule[], longest: boolean) {
  const out: { text: string; rule?: Rule; at: number; also: string[] }[] = []
  let at = 0
  while (at < text.length) {
    const hits = order.flatMap((r) => {
      const m = text.slice(at).match(new RegExp('^(?:' + r.look + ')'))
      return m ? [{ r, s: m[0] }] : []
    })
    const best = longest
      ? hits.reduce<(typeof hits)[0] | undefined>(
          (a, b) => (!a || b.s.length > a.s.length ? b : a),
          undefined,
        )
      : hits[0]
    if (!best) {
      out.push({ text: text[at], at, also: [] })
      at++
      continue
    }
    out.push({
      text: best.s,
      rule: best.r,
      at,
      also: hits.filter((h) => h !== best).map((h) => `${h.r.name} (${h.s})`),
    })
    at += best.s.length
  }
  return out
}

// ——— Spaces that mean something
export type Mark = { kind: 'in' | 'out' | 'line' | 'bad'; text: string; line: number }
export function indents(text: string, most = Infinity) {
  const pile = [0],
    marks: Mark[] = [],
    piles: number[][] = []
  let most2 = 0,
    wrong = 0
  const list = text.split('\n')
  for (const [i, l] of list.entries()) {
    if (i >= most) break
    if (!l.trim()) {
      piles.push([...pile])
      continue
    }
    const pad = l.match(/^ */)![0].length
    if (pad > pile.at(-1)!) {
      pile.push(pad)
      marks.push({ kind: 'in', text: '{', line: i })
    } else {
      let n = 0
      while (pad < pile.at(-1)!) {
        pile.pop()
        n++
        marks.push({ kind: 'out', text: '}', line: i })
      }
      most2 = Math.max(most2, n)
      if (pad !== pile.at(-1)) {
        marks.push({ kind: 'bad', text: `${pad} spaces? Nobody opened that.`, line: i })
        wrong = i + 1
        piles.push([...pile])
        break
      }
    }
    marks.push({ kind: 'line', text: l.trim(), line: i })
    piles.push([...pile])
  }
  const over = !wrong && most >= list.length
  if (over)
    while (pile.length > 1) {
      pile.pop()
      marks.push({ kind: 'out', text: '}', line: list.length })
    }
  return {
    marks,
    piles,
    atOnce: most2,
    wrong,
    over,
    deep: Math.max(...piles.map((p) => p.length), 1) - 1,
  }
}
