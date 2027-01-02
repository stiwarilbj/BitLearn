import { bench, plural, range } from '../bench.ts'
import type { Cell, Part, Tone, TreeNode } from '../scene.ts'

const add = (a: number[]) => a.reduce((x, y) => x + y, 0)
const row = (
  name: string,
  id: string,
  values: (number | string)[],
  tone?: (i: number) => Tone | undefined,
  more: { from?: number | false; wide?: number; sub?: (i: number) => string } = {},
): Part => ({
  kind: 'row',
  name,
  from: more.from ?? 0,
  wide: more.wide,
  cells: values.map((v, i): Cell => ({
    id: id + i,
    text: String(v),
    tone: tone?.(i),
    sub: more.sub?.(i),
  })),
})
const between = [
  { slide: 'from', name: 'From' },
  { slide: 'to', name: 'To' },
] as const
// Two sliders that can’t pass each other
const ends = (s: { from: number; to: number }, n: number, first = 0) =>
  between.map((b) => ({ ...b, value: s[b.slide], min: first, max: first + n - 1 }))
const moved = <T extends { from: number; to: number }>(s: T, what: string, value: unknown): T => {
  const v = Number(value)
  return what === 'from'
    ? { ...s, from: v, to: Math.max(v, s.to) }
    : { ...s, to: v, from: Math.min(v, s.from) }
}

// Running totals
export const found = [3, 5, 2, 7, 4, 6, 1, 8, 2, 5]
export const totals = (a: number[]) => a.reduce((t, v) => [...t, t.at(-1)! + v], [0])
type Stretch = { from: number; to: number }
export const dsTally = bench<Stretch>({
  start: () => ({ from: 2, to: 4 }),
  above: (s) => ends(s, found.length),
  act: moved,
  scene: (s) => ({
    parts: [
      row('found on each day', 'd', found, (i) => (i >= s.from && i <= s.to ? 'good' : undefined)),
      row('found before this day', 't', totals(found), (i) =>
        i === s.from ? 'bad' : i === s.to + 1 ? 'hot' : undefined,
      ),
    ],
  }),
  facts: (s) => [
    ['Days', s.to - s.from + 1],
    [
      'Yellow minus red',
      `${totals(found)[s.to + 1]} − ${totals(found)[s.from]} = ${add(found.slice(s.from, s.to + 1))}`,
    ],
    ['Looks', 2],
  ],
  say: (s) => {
    const t = totals(found)
    return `Before day ${s.to + 1}, there were ${t[s.to + 1]}. Before day ${s.from}, there were ${t[s.from]}. The difference is what came in between.`
  },
  now: (s) => ({ days: s.to - s.from + 1, sum: add(found.slice(s.from, s.to + 1)) }),
})

// The same in two directions
export const field = [
  [3, 1, 4, 1, 5],
  [2, 6, 0, 3, 1],
  [1, 2, 7, 2, 4],
  [5, 0, 3, 6, 2],
]
export const corners = (a: number[][]) => {
  const t = range(a.length + 1).map(() => range(a[0].length + 1).map(() => 0))
  a.forEach((line, r) =>
    line.forEach((v, c) => (t[r + 1][c + 1] = v + t[r][c + 1] + t[r + 1][c] - t[r][c])),
  )
  return t
}
type Box = { a: [number, number]; b: [number, number]; second: boolean }
const box = (s: Box) => {
  const [r1, r2] = [s.a[0], s.b[0]].sort((x, y) => x - y),
    [c1, c2] = [s.a[1], s.b[1]].sort((x, y) => x - y)
  const t = corners(field)
  return {
    r1,
    r2,
    c1,
    c2,
    whole: t[r2 + 1][c2 + 1],
    top: t[r1][c2 + 1],
    left: t[r2 + 1][c1],
    twice: t[r1][c1],
  }
}
const boxSum = (s: Box) => {
  const b = box(s)
  return b.whole - b.top - b.left + b.twice
}
export const dsCorners = bench<Box>({
  start: () => ({ a: [1, 1], b: [2, 2], second: false }),
  tap: (s, what, text) =>
    /^\d,\d$/.test(what) && Number(what[0]) < 4 && !what.startsWith('x')
      ? s.second
        ? `Second corner at ${text}, row ${what[0]}, column ${what[2]}`
        : `First corner at ${text}, row ${what[0]}, column ${what[2]}`
      : undefined,
  act: (s, _, value) => {
    const [r, c] = String(value).split(',').map(Number)
    return s.second ? { ...s, b: [r, c], second: false } : { a: [r, c], b: [r, c], second: true }
  },
  scene: (s) => {
    const b = box(s)
    return {
      parts: [
        {
          kind: 'grid',
          name: 'tap two corners',
          rows: field.map((line, r) =>
            line.map((v, c): Cell => ({
              text: String(v),
              tone: r >= b.r1 && r <= b.r2 && c >= b.c1 && c <= b.c2 ? 'good' : undefined,
            })),
          ),
        },
      ],
    }
  },
  facts: (s) => {
    const b = box(s)
    return [
      ['Whole corner', b.whole],
      ['Above', `− ${b.top}`],
      ['To the left', `− ${b.left}`],
      ['Taken away twice', `+ ${b.twice}`],
      ['The green part', boxSum(s)],
    ]
  },
  say: (s) => {
    const b = box(s)
    return s.second
      ? 'Now tap the opposite corner.'
      : `${b.whole} − ${b.top} − ${b.left} + ${b.twice} = ${boxSum(s)}. Four looks, however large the green part is.`
  },
  now: (s) => {
    const b = box(s)
    return { sum: boxSum(s), squares: s.second ? 1 : (b.r2 - b.r1 + 1) * (b.c2 - b.c1 + 1) }
  },
})

// A Fenwick tree: each place looks after as many as its lowest bit says.
export const lowest = (i: number) => i & -i
export const fenwick = (a: number[]) =>
  range(a.length).map((i) => add(a.slice(i + 1 - lowest(i + 1), i + 1)))
export const down = (i: number) => {
  const out: number[] = []
  for (; i > 0; i -= lowest(i)) out.push(i)
  return out
}
export const up = (i: number, n: number) => {
  const out: number[] = []
  for (; i <= n; i += lowest(i)) out.push(i)
  return out
}
type Ladder = { ask: boolean; at: number; a: number[]; changes: number }
const twelve = [3, 5, 2, 7, 4, 6, 1, 8, 2, 5, 3, 4]
export const dsLadder = bench<Ladder>({
  start: () => ({ ask: true, at: 6, a: twelve, changes: 0 }),
  above: (s) => [
    {
      pick: 'ask',
      name: 'What do you want?',
      value: String(s.ask),
      options: [
        ['true', 'add up from day 1'],
        ['false', 'change one day'],
      ],
    },
    { slide: 'at', name: 'Day', value: s.at, min: 1, max: 12 },
  ],
  below: (s) =>
    s.ask ? [] : [{ do: 'more', name: `One more on day ${s.at}`, off: s.a[s.at - 1] > 20 }],
  act: (s, what, value) =>
    what === 'ask'
      ? { ...s, ask: value === 'true' }
      : what === 'at'
        ? { ...s, at: Number(value) }
        : { ...s, a: s.a.map((v, i) => (i === s.at - 1 ? v + 1 : v)), changes: s.changes + 1 },
  scene: (s) => {
    const path = s.ask ? down(s.at) : up(s.at, 12)
    const short = (i: number) => (lowest(i) === 1 ? String(i) : `${i + 1 - lowest(i)}–${i}`)
    return {
      parts: [
        row(
          'found on each day',
          'd',
          s.a,
          (i) => ((s.ask ? i < s.at : i === s.at - 1) ? 'good' : undefined),
          { from: 1 },
        ),
        row(
          'what each place remembers, and for which days',
          'f',
          fenwick(s.a),
          (i) => (path.includes(i + 1) ? 'hot' : undefined),
          {
            from: false,
            wide: 12,
            sub: (i) => short(i + 1),
          },
        ),
      ],
    }
  },
  facts: (s) => {
    const path = s.ask ? down(s.at) : up(s.at, 12)
    return [
      [s.ask ? 'Looks' : 'Places to change', path.length],
      ['Day in binary', s.at.toString(2).padStart(4, '0')],
      ...(s.ask ? ([['Sum', add(s.a.slice(0, s.at))]] as const) : []),
    ]
  },
  say: (s) => {
    const path = s.ask ? down(s.at) : up(s.at, 12)
    return s.ask
      ? path.map((i) => fenwick(s.a)[i - 1]).join(' + ') +
          (path.length > 1 ? ` = ${add(s.a.slice(0, s.at))}` : '') +
          `. From ${s.at}, take away the last 1 in binary each time: ${[...path, 0].join(', ')}.`
      : `Places ${path.join(', ')} have day ${s.at} in their sum. Everybody else can stay as they are.`
  },
  now: (s) => ({ day: s.at, looks: s.ask ? down(s.at).length : 0, changed: s.changes, ask: +s.ask }),
})

// A segment tree over eight days
export const kinds = { sum: 'the sum', most: 'the largest', least: 'the smallest' } as const
export type Kind = keyof typeof kinds
export const join = (kind: Kind, a: number, b: number) =>
  kind === 'sum' ? a + b : kind === 'most' ? Math.max(a, b) : Math.min(a, b)
// Place 1 is the top, and below place i are 2i and 2i + 1. The days are at the end.
export const floors = (a: number[], kind: Kind = 'sum') => {
  const t = [0, ...range(a.length - 1).map(() => 0), ...a]
  for (let i = a.length - 1; i; i--) t[i] = join(kind, t[2 * i], t[2 * i + 1])
  return t
}
// Which nodes cover the days from a to b, and which are only passed?
export const cover = (n: number, a: number, b: number) => {
  const whole: number[] = [],
    part: number[] = []
  const visit = (i: number, low: number, high: number) => {
    if (high < a || low > b) return
    if (a <= low && high <= b) return void whole.push(i)
    part.push(i)
    const mid = (low + high) >> 1
    visit(2 * i, low, mid)
    visit(2 * i + 1, mid + 1, high)
  }
  visit(1, 0, n - 1)
  return { whole, part }
}
export const floorPart = (
  t: number[],
  tone: (i: number) => Tone | undefined,
  sub?: (i: number) => string | undefined,
): Part => ({
  kind: 'tree',
  roots: ['s1'],
  nodes: range(t.length - 1).map((k): TreeNode => {
    const i = k + 1
    return {
      id: 's' + i,
      text: String(t[i]),
      tone: tone(i),
      sub: sub?.(i),
      kids:
        2 * i < t.length
          ? [
              ['s' + 2 * i, ''],
              ['s' + (2 * i + 1), ''],
            ]
          : [],
    }
  }),
})
const eight = [3, 5, 2, 7, 4, 6, 1, 8]
export const dsFloors = bench<Stretch>({
  start: () => ({ from: 1, to: 6 }),
  above: (s) => ends(s, 8),
  act: moved,
  scene: (s) => {
    const { whole, part } = cover(8, s.from, s.to)
    return {
      parts: [
        floorPart(floors(eight), (i) =>
          whole.includes(i) ? 'good' : part.includes(i) ? 'hot' : undefined,
        ),
        row('the days', 'd', eight, (i) => (i >= s.from && i <= s.to ? 'good' : 'off')),
      ],
    }
  },
  facts: (s) => [
    ['Days', s.to - s.from + 1],
    ['Ready-made pieces', cover(8, s.from, s.to).whole.length],
    ['Sum', add(eight.slice(s.from, s.to + 1))],
  ],
  say: (s) => {
    const t = floors(eight),
      { whole } = cover(8, s.from, s.to)
    return whole.length === 1
      ? `One piece is enough: ${t[whole[0]]}.`
      : `${whole.map((i) => t[i]).join(' + ')} = ${add(whole.map((i) => t[i]))}. Yellow ones only showed the way.`
  },
  now: (s) => ({ days: s.to - s.from + 1, pieces: cover(8, s.from, s.to).whole.length }),
})

// One day changes. Who has to know?
type Path = { a: number[]; kind: Kind; last: number; changes: number; top: number }
export const dsPath = bench<Path>({
  start: () => ({ a: eight, kind: 'sum', last: -1, changes: 0, top: 0 }),
  above: (s) => [
    { pick: 'kind', name: 'Each node knows', value: s.kind, options: Object.entries(kinds) },
  ],
  tap: (s, what, text) =>
    Number(what.slice(1)) >= 8 && s.a[Number(what.slice(1)) - 8] < 30
      ? `Two more for the ${text} on day ${Number(what.slice(1)) - 8}`
      : undefined,
  act: (s, what, value) => {
    if (what === 'kind') return { a: eight, kind: value as Kind, last: -1, changes: 0, top: 0 }
    const day = Number(String(value).slice(1)) - 8
    const a = s.a.map((v, i) => (i === day ? v + 2 : v))
    return {
      ...s,
      a,
      last: day,
      changes: s.changes + 1,
      top: s.top + +(floors(a, s.kind)[1] !== floors(s.a, s.kind)[1]),
    }
  },
  scene: (s) => {
    const path: number[] = []
    for (let i = s.last + 8; s.last >= 0 && i; i >>= 1) path.push(i)
    return {
      parts: [
        floorPart(floors(s.a, s.kind), (i) =>
          i === s.last + 8 && s.last >= 0 ? 'new' : path.includes(i) ? 'hot' : undefined,
        ),
      ],
    }
  },
  facts: (s) => [
    ['Changes', s.changes],
    ['Nodes calculated again', s.last < 0 ? 0 : 3],
    ['At the top', floors(s.a, s.kind)[1]],
  ],
  say: (s) =>
    s.last < 0
      ? 'Tap one of the eight days at the bottom. Two more things are found on that day.'
      : `Only the three nodes above it were calculated again. ${s.kind === 'sum' ? 'The other half never heard of it.' : 'And maybe nothing even changed there.'}`,
  now: (s) => ({
    changes: s.changes,
    top: s.top,
    most: +(s.kind === 'most'),
    least: +(s.kind === 'least'),
  }),
})

// A note on the door: a whole branch goes up, and nobody goes in.
type Note = Stretch & {
  a: number[]
  notes: number[]
  touched: number
  raised: number
  last: number[]
  asked: number
}
const calm = (): Note => ({
  from: 2,
  to: 7,
  a: eight,
  notes: range(16).map(() => 0),
  touched: 0,
  raised: 0,
  last: [],
  asked: 0,
})
// What a day really is: its value and all notes above it
export const truth = (s: { a: number[]; notes: number[] }, day: number) => {
  let v = s.a[day]
  for (let i = day + 8; i; i >>= 1) v += s.notes[i]
  return v
}
export const dsLater = bench<Note>({
  start: calm,
  above: (s) => ends(s, 8),
  below: (s) => [
    { do: 'raise', name: `Ten more for days ${s.from} to ${s.to}`, main: true, off: s.raised > 5 },
    { do: 'ask', name: `How much is day ${s.from}?` },
  ],
  act: (s, what, value) => {
    if (what === 'from' || what === 'to') return { ...moved(s, what, value), last: [] }
    const notes = [...s.notes],
      a = [...s.a]
    if (what === 'raise') {
      const { whole, part } = cover(8, s.from, s.to)
      for (const i of whole) i >= 8 ? (a[i - 8] += 10) : (notes[i] += 10)
      return { ...s, a, notes, touched: whole.length + part.length, raised: s.raised + 1, last: whole }
    }
    // Somebody comes by, so the notes on the way are handed down.
    const path: number[] = []
    for (let i = s.from + 8; i; i >>= 1) path.unshift(i)
    for (const i of path.slice(0, -1)) {
      for (const k of [2 * i, 2 * i + 1]) k >= 8 ? (a[k - 8] += notes[i]) : (notes[k] += notes[i])
      notes[i] = 0
    }
    return { ...s, a, notes, touched: path.length, last: path, asked: s.asked + 1 }
  },
  scene: (s) => {
    const t = range(16).map((i) => (i >= 8 ? s.a[i - 8] : 0))
    // A sum knows what’s below it, including the notes, but not the notes above it.
    const size = (i: number) => (i >= 8 ? 1 : i >= 4 ? 2 : i >= 2 ? 4 : 8)
    for (let i = 7; i; i--) t[i] = t[2 * i] + t[2 * i + 1] + s.notes[i] * size(i)
    return {
      parts: [
        floorPart(
          t,
          (i) => (s.last.includes(i) ? 'good' : s.notes[i] ? 'hot' : undefined),
          (i) => (s.notes[i] ? `+${s.notes[i]} each` : undefined),
        ),
      ],
    }
  },
  facts: (s) => [
    ['Notes', s.notes.filter(Boolean).length],
    ['Touched just now', s.touched],
    [`Day ${s.from} really is`, truth(s, s.from)],
  ],
  say: (s) =>
    !s.touched
      ? 'Every day in this stretch should get ten more. But knocking on every door takes too long.'
      : s.last.includes(1) && s.last.length > 1
        ? 'Somebody came by, so the notes on the way were handed down by one floor. All others are still waiting.'
        : 'The green ones took the message. Nobody below them knows about it yet, and nobody has to.',
  now: (s) => ({
    days: s.to - s.from + 1,
    touched: s.touched,
    notes: s.notes.filter(Boolean).length,
    raised: s.raised,
    asked: s.asked,
  }),
})

// Two stickers that overlap: the smallest value of any stretch
const cold = [7, 4, 9, 6, 8, 3, 5, 9, 7, 8]
export const stickers = (a: number[]) => {
  const t = [a]
  for (let size = 2; size <= a.length; size *= 2)
    t.push(range(a.length - size + 1).map((i) => Math.min(t.at(-1)![i], t.at(-1)![i + size / 2])))
  return t
}
export const two = (from: number, to: number) => {
  const k = 31 - Math.clz32(to - from + 1)
  return { k, left: from, right: to + 1 - 2 ** k }
}
export const dsStickers = bench<Stretch>({
  start: () => ({ from: 1, to: 5 }),
  above: (s) => ends(s, 10),
  act: moved,
  scene: (s) => {
    const t = stickers(cold),
      { k, left, right } = two(s.from, s.to)
    return {
      parts: [
        row('how cold it got on each day', 'd', cold, (i) =>
          i >= s.from && i <= s.to ? 'good' : undefined,
        ),
        ...[1, 2, 3].map((n) =>
          row(`the smallest of ${2 ** n}, starting here`, 'k' + n + '-', t[n], (i) =>
            n === k && (i === left || i === right) ? 'hot' : undefined,
          ),
        ),
      ],
    }
  },
  facts: (s) => {
    const { k, left, right } = two(s.from, s.to),
      size = 2 ** k
    return [
      ['First sticker', `${left} to ${left + size - 1}`],
      ['Second sticker', `${right} to ${right + size - 1}`],
      ['The smallest', Math.min(...cold.slice(s.from, s.to + 1))],
    ]
  },
  say: (s) => {
    const { k, left, right } = two(s.from, s.to),
      over = left + 2 ** k - right
    return left === right
      ? 'This stretch has exactly the size of a sticker, so one is enough.'
      : over > 0
        ? `${plural(over, 'day is', 'days are')} under both stickers. For the smallest value, that doesn’t matter.`
        : 'Two stickers, side by side, without an overlap.'
  },
  now: (s) => {
    const { k, left, right } = two(s.from, s.to)
    return {
      days: s.to - s.from + 1,
      least: Math.min(...cold.slice(s.from, s.to + 1)),
      both: Math.max(0, left + 2 ** k - right) % 2 ** k,
    }
  },
})

// Visits with a beginning and an end
export type Visit = { from: number; to: number; latest: number; left: Visit | null; right: Visit | null }
export function visits(all: [number, number][]): Visit | null {
  if (!all.length) return null
  const m = all.length >> 1,
    left = visits(all.slice(0, m)),
    right = visits(all.slice(m + 1))
  return {
    from: all[m][0],
    to: all[m][1],
    left,
    right,
    latest: Math.max(all[m][1], left?.latest ?? 0, right?.latest ?? 0),
  }
}
export function here(
  t: Visit | null,
  time: number,
  asked: number[] = [],
): { here: number[]; asked: number[] } {
  const out: number[] = []
  const visit = (v: Visit | null) => {
    if (!v || v.latest <= time) return
    asked.push(v.from)
    visit(v.left)
    if (v.from <= time) {
      if (time < v.to) out.push(v.from)
      visit(v.right)
    }
  }
  visit(t)
  return { here: out, asked }
}
const day: [number, number][] = [
  [1, 3],
  [2, 4],
  [3, 5],
  [5, 9],
  [7, 9],
  [8, 19],
  [11, 13],
  [12, 20],
  [14, 18],
  [16, 18],
  [17, 21],
  [20, 23],
]
const book = visits(day)!
export const dsVisits = bench<{ time: number }>({
  start: () => ({ time: 4 }),
  above: (s) => [{ slide: 'time', name: 'Hour', value: s.time, min: 1, max: 22 }],
  act: (_, __, value) => ({ time: Number(value) }),
  scene: (s) => {
    const r = here(book, s.time),
      nodes: TreeNode[] = []
    const visit = (v: Visit) => {
      nodes.push({
        id: 'v' + v.from,
        text: `${v.from}–${v.to}`,
        sub: String(v.latest),
        tone: r.here.includes(v.from) ? 'good' : r.asked.includes(v.from) ? 'hot' : 'off',
        kids:
          v.left || v.right
            ? [v.left && ['v' + v.left.from, ''], v.right && ['v' + v.right.from, '']]
            : [],
      })
      if (v.left) visit(v.left)
      if (v.right) visit(v.right)
    }
    visit(book)
    return { parts: [{ kind: 'tree', roots: ['v' + book.from], nodes }] }
  },
  facts: (s) => {
    const r = here(book, s.time)
    return [
      ['Here', r.here.length],
      ['Asked', r.asked.length],
      ['Never asked', day.length - r.asked.length],
    ]
  },
  say: (s) => {
    const r = here(book, s.time)
    return r.here.length
      ? `At ${s.time}, ${plural(r.here.length, 'visitor is', 'visitors are')} here: ${r.here.map((f) => `${f}–${day.find((d) => d[0] === f)![1]}`).join(', ')}.`
      : `Nobody’s here at ${s.time}.`
  },
  now: (s) => ({ here: here(book, s.time).here.length, asked: here(book, s.time).asked.length }),
})
