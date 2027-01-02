import { bench, dice, plural, range } from '../bench.ts'
import type { Cell, Part, Tone, TreeNode, WebNode } from '../scene.ts'

const say = (n: number) => Math.round(n).toLocaleString('en-US')

// How many trips to the cellar, if each drawer holds so many numbers?
export function floorsFor(things: number, keys: number) {
  let floors = 1
  while ((keys + 1) ** floors - 1 < things) floors++
  return floors
}
const amounts: Record<string, string> = {
  '1000': 'a thousand',
  '1000000': 'a million',
  '1000000000': 'a billion',
}
export const dsWide = bench<{ keys: number; things: number }>({
  start: () => ({ keys: 1, things: 1000000 }),
  above: (s) => [
    {
      pick: 'things',
      name: 'Things in the cellar',
      value: String(s.things),
      options: Object.entries(amounts),
    },
    { slide: 'keys', name: 'Numbers in a drawer', value: s.keys, min: 1, max: 300 },
  ],
  act: (s, what, value) => ({ ...s, [what]: Number(value) }),
  scene: (s) => {
    const floors = floorsFor(s.things, s.keys),
      shown = floors > 6 ? [0, 1, 2, floors - 2, floors - 1] : range(floors)
    return {
      parts: [
        {
          kind: 'slots',
          wide: true,
          slots: shown.flatMap((f, i) => {
            const many = Math.min((s.keys + 1) ** f, Math.ceil(s.things / s.keys)),
              line = {
                name: f ? `floor −${f}` : 'the top',
                cells: [
                  {
                    id: 'f' + f,
                    text: many === 1 ? '1 drawer' : say(many) + ' drawers',
                    tone: 'hot' as Tone,
                  },
                ],
              }
            return i && shown[i - 1] < f - 1 ? [{ name: '…', cells: [] }, line] : [line]
          }),
        },
      ],
    }
  },
  facts: (s) => {
    const floors = floorsFor(s.things, s.keys)
    return [
      ['Trips', floors],
      [
        'One drawer',
        s.keys * 16 < 1000 ? s.keys * 16 + ' bytes' : ((s.keys * 16) / 1024).toFixed(1) + ' KB',
      ],
      ['On a hard disk', floors * 10 + ' ms'],
    ]
  },
  say: (s) =>
    `From each drawer, there are ${say(s.keys + 1)} ways down. One yellow drawer on each floor has to be brought up.`,
  now: (s) => ({ keys: s.keys, things: s.things, trips: floorsFor(s.things, s.keys) }),
})

// A B-tree. Drawers only get split when they’re too full, so all of them at the bottom stay on one floor.
export type Drawer = { id: number; keys: number[]; kids: Drawer[] }
type Shelf = { root: Drawer; most: number; next: number; last: string }
export function putIn(s: Shelf, n: number): Shelf {
  let next = s.next
  const story: string[] = []
  const go = (d: Drawer): { d: Drawer; up?: number; right?: Drawer } => {
    if (d.keys.includes(n)) return { d }
    const at = d.keys.filter((k) => k < n).length
    let { keys, kids } = d
    if (!kids.length) keys = [...keys.slice(0, at), n, ...keys.slice(at)]
    else {
      const low = go(kids[at])
      kids = kids.map((k, i) => (i === at ? low.d : k))
      if (low.right) {
        keys = [...keys.slice(0, at), low.up!, ...keys.slice(at)]
        kids = [...kids.slice(0, at + 1), low.right, ...kids.slice(at + 1)]
      }
    }
    if (keys.length <= s.most) return { d: { ...d, keys, kids } }
    const half = Math.floor(keys.length / 2)
    story.push(
      `${keys.join(', ')} is too much for one drawer. It’s split, and ${keys[half]} goes upstairs.`,
    )
    return {
      d: { ...d, keys: keys.slice(0, half), kids: kids.slice(0, half + 1) },
      up: keys[half],
      right: { id: next++, keys: keys.slice(half + 1), kids: kids.slice(half + 1) },
    }
  }
  const { d, up, right } = go(s.root)
  const root = right ? { id: next++, keys: [up!], kids: [d, right] } : d
  if (right) story.push('The top was split as well, so there’s a new top.')
  return {
    ...s,
    root,
    next,
    last: story.join(' ') || `There was room for ${n}, so nothing else had to change.`,
  }
}
export const inside = (d: Drawer): number[] =>
  d.kids.length ? d.kids.flatMap((k, i) => [...inside(k), ...d.keys.slice(i, i + 1)]) : d.keys
export const deep = (d: Drawer): number => 1 + (d.kids.length ? deep(d.kids[0]) : 0)
const fill = (most: number) => ({
  ...[20, 40, 60, 80].reduce(putIn, {
    root: { id: 0, keys: [], kids: [] },
    most,
    next: 1,
    last: '',
  } as Shelf),
  last: '',
})
const asTree = (root: Drawer, tone: (d: Drawer) => Tone | undefined): Part => {
  const nodes: TreeNode[] = [],
    go = (d: Drawer) => {
      nodes.push({
        id: 'd' + d.id,
        text: d.keys.join(' '),
        tone: tone(d),
        kids: d.kids.map((k) => ['d' + k.id, '']),
      })
      d.kids.forEach(go)
    }
  go(root)
  return { kind: 'tree', roots: ['d' + root.id], nodes }
}
export const dsSplit = bench<Shelf & { news: number }>({
  start: () => ({ ...fill(2), news: 0 }),
  above: (s) => [
    {
      pick: 'most',
      name: 'How many numbers fit into a drawer',
      value: String(s.most),
      options: [
        ['2', 'two'],
        ['3', 'three'],
        ['4', 'four'],
      ],
    },
    { type: 'put', name: 'A number from 1 to 99', value: String(s.news || 50), button: 'Put it in' },
  ],
  act: (s, what, value) => {
    if (what === 'most') return { ...fill(Number(value)), news: 0 }
    const n = Math.round(Number(value))
    if (!(n >= 1 && n <= 99)) return { ...s, last: 'Only numbers from 1 to 99, please.' }
    if (inside(s.root).includes(n)) return { ...s, last: `${n} is already in the cellar.` }
    if (inside(s.root).length >= 15)
      return { ...s, last: 'The picture is full. Start over to try something else.' }
    return { ...putIn(s, n), news: n }
  },
  scene: (s) => ({
    parts: [
      asTree(s.root, (d) => (d.keys.includes(s.news) ? 'hot' : d === s.root ? 'good' : undefined)),
    ],
  }),
  facts: (s) => [
    ['Numbers', inside(s.root).length],
    ['Floors', deep(s.root)],
  ],
  say: (s) =>
    s.last ||
    'Each drawer is sorted. Left of a number is everything smaller, and right of it everything larger.',
  now: (s) => ({ count: inside(s.root).length, floors: deep(s.root), room: s.most }),
})

// All numbers are at the bottom, and each drawer knows the next one.
const shelves = [
  [5, 8],
  [11, 17],
  [21, 28],
  [32, 39],
  [41, 49],
  [53, 59],
]
type Leaves = { low: number; high: number; walk: boolean }
export const leafLooks = (s: Leaves) => {
  const first = Math.max(
      0,
      shelves.findLastIndex((d) => d[0] <= s.low),
    ),
    hits = shelves.flat().filter((n) => n >= s.low && n <= s.high)
  // The walk ends at the first drawer with a number that’s too large.
  let last = first
  while (last < 5 && shelves[last][1] <= s.high) last++
  const touched = range(last - first + 1).map((i) => first + i)
  return { hits, touched, drawers: s.walk ? 1 + touched.length : 2 * Math.max(1, hits.length) }
}
export const dsLeaves = bench<Leaves>({
  start: () => ({ low: 14, high: 17, walk: false }),
  above: (s) => [
    { slide: 'low', name: 'From', value: s.low, min: 1, max: 60 },
    { slide: 'high', name: 'To', value: s.high, min: 1, max: 60 },
    { turn: 'walk', name: 'Walk on to the next drawer', on: s.walk },
  ],
  act: (s, what, value) => {
    if (what === 'walk') return { ...s, walk: value === true }
    const n = Number(value)
    return what === 'low'
      ? { ...s, low: n, high: Math.max(n, s.high) }
      : { ...s, high: n, low: Math.min(n, s.low) }
  },
  scene: (s) => {
    const { touched } = leafLooks(s)
    const nodes: WebNode[] = [
      { id: 'top', text: '11 21 32 41 53', x: 2.5, y: 0, tone: 'good' },
      ...shelves.map((d, i): WebNode => ({
        id: 'l' + i,
        text: d.join(' '),
        x: i,
        y: 1,
        tone: touched.includes(i) ? 'hot' : undefined,
      })),
    ]
    return {
      parts: [
        {
          kind: 'web',
          high: 150,
          nodes,
          ways: [
            ...shelves.map((_, i) => ({
              from: 'top',
              to: 'l' + i,
              tone: (s.walk ? i === touched[0] : touched.includes(i)) ? ('hot' as const) : undefined,
            })),
            ...range(5).map((i) => ({
              from: 'l' + i,
              to: 'l' + (i + 1),
              one: true,
              tone:
                s.walk && touched.includes(i) && touched.includes(i + 1) ? ('hot' as const) : undefined,
            })),
          ],
        },
      ],
    }
  },
  facts: (s) => {
    const { hits, drawers } = leafLooks(s)
    return [
      ['Found', hits.length],
      ['Drawers brought up', drawers],
    ]
  },
  say: (s) => {
    const { hits, touched } = leafLooks(s)
    return s.walk
      ? `Down once, and then ${touched.length > 1 ? 'straight on' : 'that’s it'}: ${hits.join(', ') || 'nothing'}.`
      : `For each number, all the way down from the top: ${hits.join(', ') || 'nothing'}.`
  },
  now: (s) => {
    const { hits, drawers } = leafLooks(s)
    return { found: hits.length, drawers, walk: +s.walk }
  },
})

// Small sorted piles. When does somebody put them together?
type Merge = 'never' | 'always' | 'twins'
type Piles = { rule: Merge; piles: number[]; written: number; at: number }
export function addPile(s: Piles): Piles {
  let piles = [4, ...s.piles],
    written = s.written + 4
  const join = (k: number) => {
    const sum = piles.slice(0, k).reduce((a, b) => a + b)
    written += sum
    piles = [sum, ...piles.slice(k)]
  }
  if (s.rule === 'always' && piles.length > 1) join(2)
  if (s.rule === 'twins') while (piles[0] === piles[1]) join(2)
  return { ...s, piles, written, at: s.at + 1 }
}
export const dsPiles = bench<Piles>({
  start: () => ({ rule: 'never', piles: [], written: 0, at: 0 }),
  above: (s) => [
    {
      pick: 'rule',
      name: 'Put piles together',
      value: s.rule,
      options: [
        ['never', 'never'],
        ['always', 'each time'],
        ['twins', 'when two are the same size'],
      ],
    },
  ],
  pace: 450,
  more: (s) => s.at < 15,
  act: (s, what, value) =>
    what === 'step' ? addPile(s) : { rule: value as Merge, piles: [], written: 0, at: 0 },
  scene: (s) => ({
    parts: [
      {
        kind: 'bars',
        top: 60,
        bars: s.piles.length
          ? s.piles.map((value, i) => ({
              name: i ? '' : 'newest',
              value,
              tone: i ? ('soft' as const) : ('hot' as const),
            }))
          : [{ name: 'nothing yet', value: 0 }],
      },
    ],
  }),
  facts: (s) => [
    ['Things', s.at * 4],
    ['Piles to look through', s.piles.length],
    ['Written, per thing', (s.at ? s.written / (s.at * 4) : 0).toFixed(1) + '×'],
  ],
  say: (s) =>
    !s.at
      ? 'Each step brings a new sorted pile with four things.'
      : s.rule === 'never'
        ? 'Writing is as cheap as it can be. But each question has to go through all of these piles.'
        : s.rule === 'always'
          ? 'Only one pile to look through. But everything is written again and again.'
          : 'Like in the game 2048: two fours make an eight, and two eights make a sixteen.',
  now: (s) => ({ things: s.at * 4, piles: s.piles.length, work: s.at ? s.written / (s.at * 4) : 0 }),
})

// Change a tree without changing it: only the way from the top to the change is copied.
const names7 = ['hat', 'key', 'lamp', 'mug', 'pen', 'ring', 'shoe']
const shape7: Record<string, string[]> = {
  mug: ['key', 'ring'],
  key: ['hat', 'lamp'],
  ring: ['pen', 'shoe'],
}
const wayTo = (name: string): string[] =>
  name === 'mug' ? ['mug'] : [...wayTo(Object.keys(shape7).find((k) => shape7[k].includes(name))!), name]
// For each version: which copy of each node belongs to it, and on which shelf the thing is
type Version = { copy: Record<string, number>; place: Record<string, number>; from: number }
type Versions = { all: Version[]; look: number; nodes: number }
export const dsVersions = bench<Versions>({
  start: () => ({
    all: [
      {
        copy: Object.fromEntries(names7.map((n) => [n, 1])),
        place: Object.fromEntries(names7.map((n, i) => [n, i + 1])),
        from: 0,
      },
    ],
    look: 1,
    nodes: 7,
  }),
  above: (s) => [
    {
      pick: 'look',
      name: 'Look at version',
      value: String(s.look),
      options: s.all.map((_, i) => [String(i + 1), String(i + 1)] as [string, string]),
    },
  ],
  tap: (s, _, text) =>
    names7.includes(text) && s.all.length < 8 ? `Move the ${text} to another shelf` : undefined,
  act: (s, what, value) => {
    if (what === 'look') return { ...s, look: Number(value) }
    const name = String(value),
      old = s.all[s.look - 1],
      way = wayTo(name),
      now = s.all.length + 1
    const copy = { ...old.copy, ...Object.fromEntries(way.map((n) => [n, now])) }
    return {
      all: [
        ...s.all,
        { copy, place: { ...old.place, [name]: (old.place[name] % 9) + 1 }, from: s.look },
      ],
      look: now,
      nodes: s.nodes + way.length,
    }
  },
  scene: (s) => {
    const v = s.all[s.look - 1]
    return {
      parts: [
        {
          kind: 'tree',
          roots: ['mug'],
          nodes: names7.map((n): TreeNode => ({
            id: n,
            text: n,
            sub: 'shelf ' + v.place[n],
            tone: v.copy[n] === s.look && s.look > 1 ? 'new' : 'soft',
            kids: (shape7[n] ?? []).map((k) => [k, '']),
          })),
        },
      ],
    }
  },
  facts: (s) => [
    ['Versions', s.all.length],
    ['Boxes in all', s.nodes],
    ['With full copies', 7 * s.all.length],
  ],
  say: (s) => {
    const v = s.all[s.look - 1],
      mine = names7.filter((n) => v.copy[n] === s.look).length
    return s.look === 1
      ? 'The first version. Tap a thing to move it, and see what’s copied.'
      : `Version ${s.look} only has ${plural(mine, 'box', 'boxes')} of its own. The gray ones are shared with older versions.`
  },
  now: (s) => ({ versions: s.all.length, look: s.look, nodes: s.nodes }),
})

// Squares in squares
export type Dot = { x: number; y: number }
export type Square = { x: number; y: number; w: number; dots: number[]; kids: Square[] }
export function cut(
  dots: Dot[],
  room = 4,
  ids = dots.map((_, i) => i),
  x = 0,
  y = 0,
  w = 100,
  left = 5,
): Square {
  if (ids.length <= room || !left) return { x, y, w, dots: ids, kids: [] }
  const h = w / 2
  return {
    x,
    y,
    w,
    dots: ids,
    kids: [0, 1, 2, 3].map((k) => {
      const kx = x + (k % 2) * h,
        ky = y + Math.floor(k / 2) * h
      return cut(
        dots,
        room,
        ids.filter(
          (i) => +(dots[i].x >= x + h) === k % 2 && +(dots[i].y >= y + h) === Math.floor(k / 2),
        ),
        kx,
        ky,
        h,
        left - 1,
      )
    }),
  }
}
export const corners4 = (q: Square): Square[] => (q.kids.length ? q.kids.flatMap(corners4) : [q])
const touches = (q: Square, p: Dot, r: number) => {
  const dx = Math.max(q.x - p.x, 0, p.x - q.x - q.w),
    dy = Math.max(q.y - p.y, 0, p.y - q.y - q.w)
  return dx * dx + dy * dy <= r * r
}
const reach = 11
export function nearby(dots: Dot[], who: number) {
  const p = dots[who],
    seen = corners4(cut(dots)).filter((q) => touches(q, p, reach)),
    looked = seen.flatMap((q) => q.dots).filter((i) => i !== who)
  return {
    seen,
    looked,
    near: looked.filter((i) => Math.hypot(dots[i].x - p.x, dots[i].y - p.y) <= reach),
  }
}
const city: Dot[] = (() => {
  const roll = dice(12),
    bell = (m: number, d: number) => Math.min(97, Math.max(3, m + d * (roll() + roll() + roll() - 1.5)))
  return range(40).map((i) =>
    i < 24 ? { x: bell(34, 34), y: bell(62, 34) } : { x: 4 + 92 * roll(), y: 4 + 92 * roll() },
  )
})()
export const dsSquares = bench<{ dots: Dot[]; who: number }>({
  start: () => ({ dots: city, who: -1 }),
  tap: (s, what) =>
    what === 'plane'
      ? s.dots.length < 90
        ? 'Build a new stop here'
        : undefined
      : /^\d+$/.test(what)
        ? `What’s near stop ${Number(what) + 1}?`
        : undefined,
  act: (s, _, value, x = 0.5, y = 0.5) =>
    value === 'plane'
      ? { dots: [...s.dots, { x: Math.round(x * 1000) / 10, y: Math.round(y * 1000) / 10 }], who: -1 }
      : { ...s, who: Number(value) },
  scene: (s) => {
    const all = corners4(cut(s.dots)),
      { seen, looked, near } = s.who < 0 ? { seen: [], looked: [], near: [] } : nearby(s.dots, s.who)
    const hot = new Set(seen.map((q) => q.x + ',' + q.y))
    return {
      parts: [
        {
          kind: 'plane',
          size: 100,
          areas: all.map((q) => ({
            id: `${q.x},${q.y},${q.w}`,
            x: q.x,
            y: q.y,
            w: q.w,
            h: q.w,
            tone: hot.has(q.x + ',' + q.y) ? 'hot' : undefined,
          })),
          dots: s.dots.map((d, i) => ({
            id: String(i),
            x: d.x,
            y: d.y,
            tone: i === s.who ? 'bad' : near.includes(i) ? 'good' : looked.includes(i) ? 'new' : 'black',
          })),
        },
      ],
    }
  },
  facts: (s) => {
    const n = s.who < 0 ? undefined : nearby(s.dots, s.who)
    return [
      ['Stops', s.dots.length],
      ['Squares', corners4(cut(s.dots)).length],
      ['Looked at', n ? n.looked.length : '–'],
      ['Near', n ? n.near.length : '–'],
    ]
  },
  say: (s) => {
    if (s.who < 0)
      return 'No square has more than four stops. Tap a stop to ask what’s near it, or an empty place to build a new one.'
    const n = nearby(s.dots, s.who)
    return `Only the yellow squares can be close enough. ${plural(n.looked.length, 'stop')} to look at, and not ${s.dots.length - 1}.`
  },
  now: (s) => {
    const n = s.who < 0 ? undefined : nearby(s.dots, s.who)
    return {
      stops: s.dots.length,
      asked: +!!n,
      looked: n?.looked.length ?? 99,
      near: n?.near.length ?? 0,
    }
  },
})

// One key for the whole shelf, or one for each drawer?
type Hand = { at: number; left: number }
type Hands = { people: number; keys: number; tick: number; hands: Hand[]; done: number; waited: number }
const crew = (people: number) =>
  range(people).map((i): Hand => ({ at: Math.floor(dice(i + 31)() * 8), left: 3 }))
export function tick(s: Hands): Hands {
  const roll = dice(s.tick * 97 + 5),
    taken = new Set<number>()
  let { done, waited } = s
  // Whoever has already begun keeps the key. The others try in turn.
  const order = range(s.people).sort(
    (a, b) =>
      +(s.hands[b].left < 3) - +(s.hands[a].left < 3) ||
      ((a + s.tick) % s.people) - ((b + s.tick) % s.people),
  )
  const hands = [...s.hands]
  for (const i of order) {
    const h = hands[i],
      key = h.at % s.keys
    if (taken.has(key)) {
      waited++
      continue
    }
    taken.add(key)
    if (h.left > 1) hands[i] = { ...h, left: h.left - 1 }
    else {
      done++
      hands[i] = { at: Math.floor(roll() * 8), left: 3 }
    }
  }
  return { ...s, hands, done, waited, tick: s.tick + 1 }
}
const hour = 30
const begin = (people: number, keys: number): Hands => ({
  people,
  keys,
  tick: 0,
  hands: crew(people),
  done: 0,
  waited: 0,
})
export const dsKeys = bench<Hands>({
  start: () => begin(6, 1),
  above: (s) => [
    { slide: 'people', name: 'People', value: s.people, min: 1, max: 8 },
    {
      pick: 'keys',
      name: 'Keys for the eight drawers',
      value: String(s.keys),
      options: [
        ['1', 'one for all'],
        ['2', 'two'],
        ['4', 'four'],
        ['8', 'one for each'],
      ],
    },
  ],
  pace: 220,
  more: (s) => s.tick < hour,
  act: (s, what, value) =>
    what === 'step'
      ? tick(s)
      : begin(what === 'people' ? Number(value) : s.people, what === 'keys' ? Number(value) : s.keys),
  scene: (s) => {
    const busy = s.hands.map((h, i) => ({ ...h, i })),
      holder = (k: number) => busy.find((h) => h.at % s.keys === k && h.left < 3)?.i
    return {
      parts: [
        {
          kind: 'slots',
          slots: range(8).map((d) => ({
            name: String(d + 1),
            cells: busy
              .filter((h) => h.at === d)
              .map((h): Cell => ({
                id: 'p' + h.i,
                text: 'ABCDEFGH'[h.i],
                tone:
                  holder(d % s.keys) === h.i
                    ? 'good'
                    : holder(d % s.keys) === undefined
                      ? undefined
                      : 'bad',
              })),
          })),
        },
      ],
      note: 'Green is working, and red is waiting for a key',
    }
  },
  facts: (s) => [
    ['Minutes', `${s.tick} of ${hour}`],
    ['Things done', s.done],
    ['Spent waiting', s.tick ? Math.round((100 * s.waited) / (s.tick * s.people)) + '%' : '0%'],
  ],
  say: (s) =>
    s.keys === 1
      ? 'Only one person at a time, no matter which drawer they need.'
      : s.keys === 8
        ? 'Two people only get in each other’s way if they need the same drawer.'
        : `Each key opens ${8 / s.keys} drawers.`,
  now: (s) => ({ people: s.people, keys: s.keys, done: s.done, minutes: s.tick }),
})

// Which one? It depends on the questions.
const many = 10000
const log = Math.ceil(Math.log2(many))
export const jobs = {
  find: 'Find one by its number',
  add: 'Put one in',
  between: 'Everything from one week',
  least: 'Take the most urgent one',
} as const
type Job = keyof typeof jobs
export const shapes: Record<string, Record<Job, number>> = {
  'plain row': { find: many / 2, add: 1, between: many, least: many },
  'sorted row': { find: log, add: many / 2, between: log + 100, least: 1 },
  'hash table': { find: 2, add: 2, between: many, least: many },
  // Two extra steps to keep the tree in balance
  'search tree': { find: log, add: log + 2, between: log + 200, least: log + 2 },
  heap: { find: many / 2, add: 3, between: many, least: log },
}
type Load = Record<Job, number> & { won: string[] }
export const totals = (s: Record<Job, number>) =>
  Object.entries(shapes).map(
    ([name, cost]) =>
      [name, (Object.keys(jobs) as Job[]).reduce((sum, j) => sum + s[j] * cost[j], 0)] as const,
  )
const winner = (s: Record<Job, number>) => totals(s).reduce((a, b) => (b[1] < a[1] ? b : a))[0]
const noted = (s: Load): Load =>
  Object.keys(jobs).some((j) => s[j as Job]) ? { ...s, won: [...new Set([...s.won, winner(s)])] } : s
export const dsWhich = bench<Load>({
  start: () => noted({ find: 50, add: 50, between: 10, least: 0, won: [] }),
  above: (s) =>
    (Object.keys(jobs) as Job[]).map((j) => ({
      slide: j,
      name: jobs[j],
      value: s[j],
      max: 100,
      step: 10,
    })),
  act: (s, what, value) => noted({ ...s, [what]: Number(value) }),
  scene: (s) => {
    const all = totals(s),
      most = Math.max(1, ...all.map(([, n]) => n))
    return {
      parts: [
        {
          kind: 'bars',
          bars: all.map(([name, n]) => ({
            name,
            value: Math.sqrt(n / most) * 100,
            say: say(n),
            tone: n === Math.min(...all.map((a) => a[1])) ? 'good' : 'soft',
          })),
        },
      ],
      note: 'Steps for one day, with 10,000 things',
    }
  },
  facts: (s) => [
    ['The best one', winner(s)],
    ['Have won so far', s.won.length],
  ],
  say: (s) =>
    `So far, these have been the best ones: ${s.won.join(', ')}. Change the day, and somebody else wins.`,
  now: (s) => ({ won: s.won.length, heap: +(winner(s) === 'heap') }),
})

// The whole office: five counters, and a line in front of each
export const counters = ['number', 'waiting', 'urgent', 'week', 'letters'] as const
const asks = {
  number: 'Where’s number 4711?',
  waiting: 'Who’s been waiting longest?',
  urgent: 'What has to go first?',
  week: 'What came in this week?',
  letters: 'Names that begin with Um',
}
const kinds = ['plain row', 'search tree', 'hash table', 'queue', 'heap', 'letter tree'] as const
type Kind = (typeof kinds)[number]
// How many people each counter can help in an hour, and how many come
export const pace: Record<(typeof counters)[number], number[]> = {
  number: [9, 50, 60, 9, 9, 45],
  waiting: [20, 30, 20, 60, 30, 20],
  urgent: [5, 30, 5, 5, 40, 5],
  week: [5, 30, 5, 5, 5, 5],
  letters: [5, 22, 5, 5, 5, 35],
}
const short = { number: 'number', waiting: 'longest', urgent: 'first', week: 'week', letters: 'Um …' }
const coming = { number: 48, waiting: 40, urgent: 24, week: 20, letters: 24 }
type Office = {
  job: (typeof counters)[number]
  with: Record<string, Kind>
  line: Record<string, number>
  hour: number
  most: number
}
const closed = (w: Record<string, Kind>, job: Office['job']): Office => ({
  job,
  with: w,
  line: Object.fromEntries(counters.map((c) => [c, 0])),
  hour: 0,
  most: 0,
})
export const dsOneDay = bench<Office>({
  start: () =>
    closed(Object.fromEntries(counters.map((c) => [c, 'plain row'])) as Record<string, Kind>, 'number'),
  above: (s) => [
    {
      pick: 'job',
      name: 'The question at the counter',
      value: s.job,
      options: counters.map((c) => [c, asks[c]] as [string, string]),
    },
    {
      pick: 'kind',
      name: 'Kept as',
      value: s.with[s.job],
      options: kinds.map((k) => [k, 'a ' + k] as [string, string]),
    },
  ],
  pace: 500,
  more: (s) => s.hour < 9,
  act: (s, what, value) => {
    if (what === 'job') return { ...s, job: value as Office['job'] }
    if (what === 'kind') return closed({ ...s.with, [s.job]: value as Kind }, s.job)
    const line = Object.fromEntries(
      counters.map((c) => [c, Math.max(0, s.line[c] + coming[c] - pace[c][kinds.indexOf(s.with[c])])]),
    )
    return { ...s, line, hour: s.hour + 1, most: Math.max(s.most, ...Object.values(line)) }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'slots',
        wide: true,
        slots: counters.map((c) => ({
          name: asks[c],
          tone: c === s.job ? ('hot' as const) : undefined,
          cells: [{ id: c, text: 'a ' + s.with[c], tone: c === s.job ? ('hot' as const) : undefined }],
        })),
      },
      {
        kind: 'bars',
        name: 'waiting in line',
        top: 200,
        bars: counters.map((c) => ({
          name: short[c],
          value: Math.min(200, s.line[c]),
          say: String(s.line[c]),
          tone: s.line[c] ? 'bad' : 'good',
        })),
      },
    ],
  }),
  facts: (s) => [
    ['Hours', `${s.hour} of 9`],
    ['Waiting right now', Object.values(s.line).reduce((a, b) => a + b, 0)],
  ],
  say: (s) =>
    !s.hour
      ? 'Choose a counter, and how it keeps its things. Then press Play to open the office.'
      : s.most
        ? 'Where the line gets longer, each question takes too long.'
        : 'Nobody has to wait. Each counter has what suits its question.',
  now: (s) => ({ hours: s.hour, waiting: s.most }),
})
