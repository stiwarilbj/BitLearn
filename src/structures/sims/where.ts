import { bench, plural, range } from '../bench.ts'
import type { Cell, Part } from '../scene.ts'

// What one visit costs in steps, with 1,000 things in the office
export const ways = ['pile', 'sorted', 'lockers'] as const
export type Way = (typeof ways)[number]
export const names: Record<Way, string> = { pile: 'A row', sorted: 'A sorted shelf', lockers: 'Lockers' }
export const visit: Record<'bring' | 'fetch' | 'stretch', Record<Way, number>> = {
  // At the end, or in the middle after ten looks and 500 moves, or straight into its locker
  bring: { pile: 1, sorted: 510, lockers: 1 },
  fetch: { pile: 500, sorted: 10, lockers: 1 },
  // All tags from 300 to 320: everything, or find the first and read on, or everything
  stretch: { pile: 1000, sorted: 30, lockers: 1000 },
}
type Office = { bring: number; fetch: number; stretch: number }
export const day = (s: Office) =>
  Object.fromEntries(
    ways.map((w) => [
      w,
      s.bring * visit.bring[w] + s.fetch * visit.fetch[w] + s.stretch * visit.stretch[w],
    ]),
  ) as Record<Way, number>
export const best = (cost: Record<Way, number>) => ways.reduce((a, b) => (cost[b] < cost[a] ? b : a))
export const dsOffice = bench<Office>({
  start: () => ({ bring: 40, fetch: 20, stretch: 0 }),
  above: (s) => [
    { slide: 'bring', name: 'Somebody brings something', value: s.bring, max: 100, step: 5 },
    { slide: 'fetch', name: 'Somebody asks for one tag', value: s.fetch, max: 100, step: 5 },
    { slide: 'stretch', name: 'Somebody wants a list of 20 tags', value: s.stretch, max: 100, step: 5 },
  ],
  act: (s, what, value) => ({ ...s, [what]: Number(value) }),
  scene: (s) => {
    const cost = day(s),
      top = best(cost)
    return {
      parts: [
        {
          kind: 'bars',
          bars: ways.map((w) => ({
            name: names[w],
            value: cost[w],
            say: cost[w].toLocaleString('en-US'),
            tone: w === top ? 'good' : 'soft',
          })),
        },
      ],
    }
  },
  facts: (s) => {
    const cost = day(s)
    return ways.map((w) => [names[w], plural(cost[w], 'step')] as const)
  },
  say: (s) => {
    const cost = day(s),
      top = best(cost)
    if (!s.bring && !s.fetch && !s.stretch) return 'Nobody came today. Then every shelf is a good shelf.'
    return top === 'sorted'
      ? 'The sorted shelf wins. Putting things in costs a lot, but all the lists are right there, one after the other.'
      : top === 'lockers'
        ? 'Lockers win. Every single thing is one step away. Only a list makes you open all of them.'
        : 'A plain row wins. Nobody asks for anything, so there’s no reason to keep order.'
  },
  now: (s) => ({ best: ways.indexOf(best(day(s))) + 1, visits: s.bring + s.fetch + s.stretch }),
})

// Sixteen bytes and more: a number has to begin at an address that its size divides.
export type Field = 'letter' | 'number' | 'address'
export const bytes: Record<Field, number> = { letter: 1, number: 4, address: 8 }
export function pack(fields: Field[]) {
  const cells: { of: number; kind: Field | 'gap' }[] = []
  fields.forEach((f, i) => {
    while (cells.length % bytes[f]) cells.push({ of: -1, kind: 'gap' })
    for (const _ of range(bytes[f])) cells.push({ of: i, kind: f })
  })
  // The next record has to fit as well, so the end is filled up.
  const wide = Math.max(1, ...fields.map((f) => bytes[f]))
  while (cells.length % wide) cells.push({ of: -1, kind: 'gap' })
  return cells
}
const wanted: Field[] = ['letter', 'letter', 'number', 'number']
const left = (s: Field[], f: Field) =>
  wanted.filter((w) => w === f).length - s.filter((w) => w === f).length
export const dsStreet = bench<Field[]>({
  start: () => ['letter', 'number', 'letter', 'number'],
  below: (s) => [
    { do: 'letter', name: 'Put a letter', off: left(s, 'letter') < 1 },
    { do: 'number', name: 'Put a number', off: left(s, 'number') < 1 },
    { do: 'back', name: 'Take the last one back', off: !s.length },
  ],
  act: (s, what) => (what === 'back' ? s.slice(0, -1) : [...s, what as Field]),
  scene: (s) => {
    const cells = pack(s)
    const at = (i: number): Cell => {
      const c = cells[i]
      if (!c) return { text: '', tone: 'off' }
      if (c.kind === 'gap') return { text: '×', tone: 'bad' }
      return { text: c.kind === 'letter' ? 'A' : '4', tone: c.kind === 'letter' ? 'hot' : 'good' }
    }
    return {
      parts: [
        {
          kind: 'grid',
          heads: range(8).map((i) => '+' + i),
          sides: ['1000', '1008'],
          rows: [0, 1].map((r) => range(8).map((c) => at(r * 8 + c))),
        },
      ],
      note: '',
    }
  },
  facts: (s) => {
    const cells = pack(s)
    return [
      ['Bytes in use', cells.length],
      ['Lost in gaps', cells.filter((c) => c.kind === 'gap').length],
      ['A million records', (cells.length || 0) + ' MB'],
    ]
  },
  say: (s) => {
    const gaps = pack(s).filter((c) => c.kind === 'gap').length
    return s.length < 4
      ? 'A letter needs one box and a number needs four. A number may only begin at an address that 4 divides.'
      : gaps > 4
        ? 'After each letter, three boxes stay empty so that the number can begin in the right place.'
        : 'The letters share one group of four. Same record, fewer gaps.'
  },
  now: (s) => ({ bytes: pack(s).length, placed: s.length }),
})

// How long a program needs at a billion steps per second
export const sizes = [10, 100, 1000, 10_000, 100_000, 1_000_000, 10_000_000, 1_000_000_000]
export const curves: [name: string, steps: (n: number) => number][] = [
  ['1', () => 1],
  ['log n', (n) => Math.log2(n)],
  ['n', (n) => n],
  ['n log n', (n) => n * Math.log2(n)],
  ['n × n', (n) => n * n],
]
export const spell = (s: number) =>
  s < 1e-6
    ? Math.max(1, Math.round(s * 1e9)) + ' ns'
    : s < 1e-3
      ? +(s * 1e6).toPrecision(2) + ' µs'
      : s < 1
        ? +(s * 1e3).toPrecision(2) + ' ms'
        : s < 120
          ? +s.toPrecision(2) + ' s'
          : s < 7200
            ? Math.round(s / 60) + ' min'
            : s < 172800
              ? Math.round(s / 3600) + ' hours'
              : s < 86400 * 730
                ? Math.round(s / 86400) + ' days'
                : Math.round(s / 31557600).toLocaleString('en-US') + ' years'
export const dsGrowth = bench<{ at: number }>({
  start: () => ({ at: 1 }),
  above: (s) => [
    {
      slide: 'at',
      name: 'Things in the office',
      value: s.at,
      max: sizes.length - 1,
      show: sizes[s.at].toLocaleString('en-US'),
    },
  ],
  act: (_, __, value) => ({ at: Number(value) }),
  scene: (s) => ({
    parts: [
      {
        kind: 'slots',
        wide: true,
        slots: curves.map(([name, f]) => {
          const t = f(sizes[s.at]) / 1e9
          return {
            name,
            cells: [{ text: spell(t), tone: t > 60 ? 'bad' : t > 0.1 ? 'hot' : 'good' }],
          }
        }),
      },
    ],
  }),
  say: (s) => {
    const n = sizes[s.at],
      t = (n * n) / 1e9
    return t < 0.01
      ? 'With so few things, nobody notices a difference. That’s the trap.'
      : t < 20
        ? 'The last row begins to hurt. All the others still finish before you blink.'
        : 'The last row is out of the game. The others have hardly moved.'
  },
  now: (s) => ({
    n: sizes[s.at],
    slow: sizes[s.at] ** 2 / 1e9,
    rest: (sizes[s.at] * Math.log2(sizes[s.at])) / 1e9,
  }),
})

// Sixty-four numbers in memory. A trip brings a whole row of eight.
type Walk = { order: 'rows' | 'columns'; hold: number; read: number; held: number[]; trips: number }
export const place = (order: Walk['order'], i: number) =>
  order === 'rows' ? i : (i % 8) * 8 + Math.floor(i / 8)
export function look(s: Walk): Walk {
  if (s.read >= 64) return s
  const line = Math.floor(place(s.order, s.read) / 8)
  const known = s.held.includes(line)
  // The handful that hasn’t been used for the longest time goes first.
  const held = [...s.held.filter((h) => h !== line), line].slice(-s.hold)
  return { ...s, read: s.read + 1, held, trips: s.trips + (known ? 0 : 1) }
}
const fresh = (s: Walk): Walk => ({ ...s, read: 0, held: [], trips: 0 })
export const walked = (order: Walk['order'], hold: number) => {
  let s: Walk = { order, hold, read: 0, held: [], trips: 0 }
  while (s.read < 64) s = look(s)
  return s.trips
}
export const dsHandful = bench<Walk>({
  start: () => ({ order: 'rows', hold: 2, read: 0, held: [], trips: 0 }),
  above: (s) => [
    {
      pick: 'order',
      name: 'Read the numbers',
      value: s.order,
      options: [
        ['rows', 'row by row'],
        ['columns', 'column by column'],
      ],
    },
    { slide: 'hold', name: 'Rows that fit into the cache', value: s.hold, min: 1, max: 8 },
  ],
  act: (s, what, value) =>
    what === 'step'
      ? look(look(s))
      : what === 'order'
        ? fresh({ ...s, order: value as Walk['order'] })
        : fresh({ ...s, hold: Number(value) }),
  more: (s) => s.read < 64,
  pace: 90,
  scene: (s) => {
    const done = new Set(range(s.read).map((i) => place(s.order, i)))
    const now = s.read && s.read < 64 ? place(s.order, s.read - 1) : -1
    return {
      parts: [
        {
          kind: 'grid',
          sides: range(8).map((r) => (s.held.includes(r) ? 'cache' : 'memory')),
          rows: range(8).map((r) =>
            range(8).map((c) => {
              const i = r * 8 + c
              return {
                text: done.has(i) ? '✓' : '',
                tone: i === now ? 'bad' : s.held.includes(r) ? 'hot' : done.has(i) ? 'soft' : 'off',
              } as Cell
            }),
          ),
        },
      ],
    }
  },
  facts: (s) => [
    ['Numbers read', `${s.read} of 64`],
    ['Trips to memory', s.trips],
    ['About', plural(s.trips * 100 + (s.read - s.trips), 'nanosecond')],
  ],
  say: (s) =>
    s.read < 64
      ? 'Yellow rows are in the cache. Reading from them is nearly free.'
      : s.trips === 8
        ? s.order === 'columns'
          ? 'All eight rows fit at the same time, so the direction doesn’t matter anymore.'
          : 'One trip for each row. Seven of eight numbers were already there.'
        : 'Every number costs a trip, because its row was thrown out before you came back to it.',
  now: (s) => ({ trips: s.trips, read: s.read, columns: +(s.order === 'columns'), hold: s.hold }),
})

// Five drawers, each with its own question
export const drawers: { name: string; say: string; cost: Record<Way, number> }[] = [
  {
    name: 'Umbrellas',
    say: '300 come in, 10 are asked for by tag',
    cost: { pile: 300 + 10 * 500, sorted: 300 * 510 + 100, lockers: 310 },
  },
  {
    name: 'Broken things',
    say: '200 come in, and nobody ever asks',
    cost: { pile: 200, sorted: 200 * 510, lockers: 200 },
  },
  {
    name: 'The auction list',
    say: '50 lists of 20 tags',
    cost: { pile: 50_000, sorted: 50 * 30, lockers: 50_000 },
  },
]
type Morning = Way[]
export const morning = (s: Morning) => s.reduce((n, w, i) => n + drawers[i].cost[w], 0)
export const dsMorning = bench<Morning>({
  start: () => ['pile', 'pile', 'pile'],
  above: (s) =>
    drawers.map((d, i) => ({
      pick: String(i),
      name: d.name + ': ' + d.say,
      value: s[i],
      options: ways.map((w) => [w, names[w]] as [string, string]),
    })),
  act: (s, what, value) => s.map((w, i) => (i === Number(what) ? (value as Way) : w)),
  scene: (s) => ({
    parts: [
      {
        kind: 'bars',
        bars: s.map((w, i) => {
          const cost = drawers[i].cost[w],
            low = Math.min(...Object.values(drawers[i].cost))
          return {
            name: drawers[i].name,
            value: Math.log10(cost),
            say: cost.toLocaleString('en-US'),
            tone: cost === low ? 'good' : 'bad',
          }
        }),
        top: 5.5,
      } satisfies Part,
    ],
  }),
  facts: (s) => [['Steps on this morning', morning(s).toLocaleString('en-US')]],
  say: (s) =>
    morning(s) <= 2010
      ? 'Three drawers, and no two ask for the same. There is no best shelf, only one that suits the questions.'
      : 'A red bar means that another way would be cheaper for this drawer. One step higher is ten times as much.',
  now: (s) => ({ steps: morning(s) }),
})
