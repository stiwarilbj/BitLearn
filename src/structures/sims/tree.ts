import { bench, dice, plural, range, shuffled } from '../bench.ts'
import {
  cut,
  draw,
  find,
  grow,
  height,
  inOrder,
  plant,
  size,
  smallest,
  way,
  type Node,
  type Tree,
} from '../tree.ts'

const key = (what: string) => Number(what.slice(1))
const office = grow([50, 30, 70, 20, 40, 60, 90, 10, 25, 45, 80, 95, 43])

// Root, leaf, depth, height: tap a node and read its words.
type Family = { on: number }
export const dsFamily = bench<Family>({
  start: () => ({ on: 50 }),
  act: (_, __, value) => ({ on: key(String(value)) }),
  tap: (s, what, text) => (key(what) === s.on ? undefined : `Look at ${text}`),
  scene: (s) => {
    const path = way(office, s.on),
      below = inOrder(find(office, s.on))
    return {
      parts: [
        draw(office, {
          tone: (k) =>
            k === s.on ? 'hot' : path.includes(k) ? 'bad' : below.includes(k) ? 'good' : undefined,
          marks: [[s.on, s.on === 50 ? 'root' : size(find(office, s.on)) === 1 ? 'a leaf' : 'here']],
        }),
      ],
    }
  },
  facts: (s) => {
    const n = find(office, s.on)
    return [
      ['Depth', way(office, s.on).length - 1],
      ['Height', height(n) - 1],
      ['In this branch', size(n)],
    ]
  },
  say: (s) => {
    const n = find(office, s.on)!,
      depth = way(office, s.on).length - 1
    return !depth
      ? 'The root has nobody above it. Everybody else hangs on it. Tap another one.'
      : `From the root, it’s ${plural(depth, 'step')} down to ${s.on} (red). ${
          size(n) === 1
            ? 'Nobody’s below it, so it’s a leaf.'
            : `Below it are ${size(n) - 1} others (green).`
        }`
  },
  now: (s) => {
    const n = find(office, s.on)
    return { depth: way(office, s.on).length - 1, height: height(n) - 1, size: size(n) }
  },
})

// Four ways to walk
export const walks = {
  before: 'me, left, right',
  between: 'left, me, right',
  after: 'left, right, me',
  floors: 'floor by floor',
} as const
const seven = grow([40, 20, 60, 10, 30, 50, 70])
export function order(t: Tree, how: keyof typeof walks): number[] {
  if (!t) return []
  if (how === 'floors') {
    const line: Node[] = [t],
      out: number[] = []
    while (line.length) {
      const n = line.shift()!
      out.push(n.key)
      if (n.left) line.push(n.left)
      if (n.right) line.push(n.right)
    }
    return out
  }
  const left = order(t.left, how),
    right = order(t.right, how)
  return how === 'before'
    ? [t.key, ...left, ...right]
    : how === 'between'
      ? [...left, t.key, ...right]
      : [...left, ...right, t.key]
}
type Walk = { how: keyof typeof walks; n: number }
export const dsWalks = bench<Walk>({
  start: () => ({ how: 'before', n: 0 }),
  above: (s) => [{ pick: 'how', name: 'The order', value: s.how, options: Object.entries(walks) }],
  act: (s, what, value) => (what === 'how' ? { how: value as Walk['how'], n: 0 } : { ...s, n: s.n + 1 }),
  more: (s) => s.n < 7,
  pace: 650,
  scene: (s) => {
    const list = order(seven, s.how)
    return {
      parts: [
        draw(seven, {
          tone: (k) =>
            k === list[s.n - 1] ? 'hot' : list.slice(0, s.n).includes(k) ? 'good' : undefined,
        }),
        {
          kind: 'row',
          name: 'written down',
          from: false,
          cells: range(7).map((i) => ({
            id: 'w' + i,
            text: i < s.n ? String(list[i]) : '',
            tone: i === s.n - 1 ? 'hot' : 'good',
          })),
        },
      ],
    }
  },
  facts: (s) => [['Visited', `${s.n} of 7`]],
  say: (s) =>
    s.n < 7
      ? s.n
        ? `At each fork: ${walks[s.how]}.`
        : 'Press Play and watch in which order the numbers are written down.'
      : {
          before: 'Everyone stands before those who hang on them. Good for copying a tree.',
          between: 'Sorted! In a search tree, this walk always gives you the numbers in order.',
          after:
            'Everyone comes after those below. Good if you need the results of your children first.',
          floors: 'The root, then everyone one step away, then two. This one needs a line, not a pile.',
        }[s.how],
  now: (s) => {
    const list = order(seven, s.how)
    return {
      visited: s.n,
      sorted: +(s.n === 7 && list.every((k, i) => !i || k > list[i - 1])),
      last: list[6] === 40 ? 1 : 0,
    }
  },
})

// One question at every fork
const wide = grow([48, 20, 75, 8, 33, 60, 90, 3, 14, 27, 41, 66, 84, 97, 63])
type Ask = { wanted: number; n: number }
const asked = (s: Ask) => way(wide, s.wanted).slice(0, s.n)
export const dsAsk = bench<Ask>({
  start: () => ({ wanted: 41, n: 1 }),
  above: (s) => [{ slide: 'wanted', name: 'Look for', value: s.wanted, min: 1, max: 99 }],
  act: (s, what, value) => (what === 'wanted' ? { wanted: Number(value), n: 1 } : { ...s, n: s.n + 1 }),
  more: (s) => s.n < way(wide, s.wanted).length,
  pace: 700,
  scene: (s) => {
    const path = asked(s),
      here = path.at(-1)!
    // Still possible: everything below the last one, on the correct side
    const n = find(wide, here)!
    const open = here === s.wanted ? [] : inOrder(s.wanted < here ? n.left : n.right)
    return {
      parts: [
        draw(wide, {
          tone: (k) =>
            k === here
              ? k === s.wanted
                ? 'good'
                : 'hot'
              : path.includes(k)
                ? 'hot'
                : open.includes(k)
                  ? undefined
                  : 'off',
          marks: [[here, here === s.wanted ? 'found' : s.wanted < here ? '← smaller' : 'larger →']],
        }),
      ],
    }
  },
  facts: (s) => {
    const here = asked(s).at(-1)!,
      n = find(wide, here)!
    return [
      ['Questions', s.n],
      ['Still possible', here === s.wanted ? 0 : size(s.wanted < here ? n.left : n.right)],
    ]
  },
  say: (s) => {
    const here = asked(s).at(-1)!
    if (here === s.wanted)
      return `Found after ${plural(s.n, 'question')}. The gray ones were never asked.`
    return s.n === way(wide, s.wanted).length
      ? `${s.wanted} would have to be ${s.wanted < here ? 'to the left' : 'to the right'} of ${here}, but there’s nobody. So it isn’t in the tree.`
      : `Is ${s.wanted} smaller or larger than ${here}? ${s.wanted < here ? 'Smaller, so go left.' : 'Larger, so go right.'}`
  },
  now: (s) => ({
    asked: s.n,
    found: +(asked(s).at(-1) === s.wanted),
    over: +(s.n === way(wide, s.wanted).length),
  }),
})

// Seven tags, and you decide in which order they’re planted.
const tags = [10, 20, 30, 40, 50, 60, 70]
type Plant = { t: Tree; list: number[] }
export const dsPlant = bench<Plant>({
  start: () => ({ t: null, list: [] }),
  below: (s) => tags.map((k) => ({ do: String(k), name: String(k), off: s.list.includes(k) })),
  act: (s, what) => ({ t: plant(s.t, +what), list: [...s.list, +what] }),
  scene: (s) => ({
    parts: [
      draw(s.t, { tone: (k) => (k === s.list.at(-1) ? 'new' : undefined) }),
      ...(s.list.length
        ? [
            {
              kind: 'row' as const,
              name: 'planted in this order',
              from: false as const,
              cells: s.list.map((k) => ({ id: 'o' + k, text: String(k) })),
            },
          ]
        : []),
    ],
  }),
  facts: (s) => [
    ['Floors', height(s.t)],
    ['Possible at best', Math.ceil(Math.log2(s.list.length + 1))],
  ],
  say: (s) => {
    const last = s.list.at(-1)
    if (last === undefined) return 'Press a number to plant it. The first one becomes the root.'
    const path = way(s.t, last)
    return path.length === 1
      ? `${last} is the root. Everything else will be compared with it first.`
      : `${last} was compared with ${path.slice(0, -1).join(', ')}, and then there was a free spot.`
  },
  now: (s) => ({ planted: s.list.length, floors: height(s.t) }),
})

// Taking one out
type Prune = { t: Tree; out: number; roots: number; what: string; moved: number }
export const dsPrune = bench<Prune>({
  start: () => ({ t: grow([50, 30, 70, 20, 40, 60, 80, 65, 75]), out: 0, roots: 0, what: '', moved: 0 }),
  tap: (s, _, text) => (size(s.t) > 1 ? `Take ${text} out` : undefined),
  act: (s, _, value) => {
    const k = key(String(value)),
      n = find(s.t, k)!,
      kids = +!!n.left + +!!n.right
    const next = kids === 2 ? smallest(n.right!).key : 0
    return {
      t: cut(s.t, k),
      out: s.out + 1,
      roots: s.roots + +(k === s.t!.key),
      moved: next,
      what: !kids
        ? `${k} was a leaf. Just cut it off.`
        : kids === 1
          ? `${k} had a single branch. It moved up and took its place.`
          : `${k} had two. So the next larger one, ${next}, took its place. It’s the smallest one on the right.`,
    }
  },
  scene: (s) => ({
    parts: [
      draw(s.t, { tone: (k) => (k === s.moved ? 'new' : undefined) }),
      {
        kind: 'row',
        name: 'read from left to right',
        from: false,
        cells: inOrder(s.t).map((k) => ({ id: 'r' + k, text: String(k) })),
      },
    ],
  }),
  facts: (s) => [
    ['Taken out', s.out],
    ['Still in order', 'yes'],
  ],
  say: (s) => s.what || 'Tap any number to take it out. Try a leaf first, and then the root.',
  now: (s) => ({ out: s.out, roots: s.roots, left: size(s.t) }),
})

// Everything between two numbers
type Range = { from: number; to: number }
export function between(t: Tree, from: number, to: number) {
  const asked: number[] = [],
    hits: number[] = []
  const visit = (n: Tree) => {
    if (!n) return
    asked.push(n.key)
    if (n.key > from) visit(n.left)
    if (n.key >= from && n.key <= to) hits.push(n.key)
    if (n.key < to) visit(n.right)
  }
  visit(t)
  return { asked, hits }
}
export const dsRange = bench<Range>({
  start: () => ({ from: 5, to: 95 }),
  above: (s) => [
    { slide: 'from', name: 'From', value: s.from, min: 1, max: 99 },
    { slide: 'to', name: 'To', value: s.to, min: 1, max: 99 },
  ],
  act: (s, what, value) => {
    const n = Number(value)
    return what === 'from' ? { from: n, to: Math.max(n, s.to) } : { from: Math.min(n, s.from), to: n }
  },
  scene: (s) => {
    const { asked, hits } = between(wide, s.from, s.to)
    return {
      parts: [
        draw(wide, { tone: (k) => (hits.includes(k) ? 'good' : asked.includes(k) ? 'hot' : 'off') }),
      ],
    }
  },
  facts: (s) => {
    const { asked, hits } = between(wide, s.from, s.to)
    return [
      ['In the range', hits.length],
      ['Asked, but not in it', asked.length - hits.length],
      ['Never asked', 15 - asked.length],
    ]
  },
  say: (s) => {
    const { asked, hits } = between(wide, s.from, s.to)
    return hits.length === 15
      ? 'Everything’s in the range, so everybody has to be asked.'
      : asked.length === 15
        ? 'Nobody could be skipped this time.'
        : `Green: ${hits.join(', ') || 'nobody'}. The gray branches can’t have anything in them, so nobody went there.`
  },
  now: (s) => {
    const { asked, hits } = between(wide, s.from, s.to)
    return { hits: hits.length, skipped: 15 - asked.length, extra: asked.length - hits.length }
  },
})

// The order of planting decides the shape.
export const orders = {
  sorted: 'sorted',
  nearly: 'nearly sorted',
  mixed: 'shuffled',
  middle: 'always the middle first',
} as const
type Crooked = { how: keyof typeof orders; n: number; roll: number }
export function planted({ how, n, roll }: Crooked): number[] {
  const all = range(n).map((i) => i + 1)
  if (how === 'sorted') return all
  if (how === 'mixed') return shuffled(all, dice(roll * 31 + 7))
  if (how === 'nearly') {
    const r = dice(roll * 17 + 1)
    for (const _ of range(Math.ceil(n / 8))) {
      const i = Math.floor(r() * (n - 1))
      ;[all[i], all[i + 1]] = [all[i + 1], all[i]]
    }
    return all
  }
  const out: number[] = [],
    line: [number, number][] = [[1, n]]
  while (line.length) {
    const [a, b] = line.shift()!
    if (a > b) continue
    const m = (a + b) >> 1
    out.push(m)
    line.push([a, m - 1], [m + 1, b])
  }
  return out
}
export const dsCrooked = bench<Crooked>({
  start: () => ({ how: 'sorted', n: 8, roll: 1 }),
  above: (s) => [
    { pick: 'how', name: 'Planted', value: s.how, options: Object.entries(orders) },
    { slide: 'n', name: 'Tags', value: s.n, min: 3, max: 15 },
  ],
  below: (s) => [{ do: 'roll', name: 'Shuffle again', off: s.how !== 'mixed' && s.how !== 'nearly' }],
  act: (s, what, value) =>
    what === 'roll'
      ? { ...s, roll: s.roll + 1 }
      : what === 'n'
        ? { ...s, n: Number(value) }
        : { ...s, how: value as Crooked['how'] },
  scene: (s) => {
    const t = grow(planted(s))
    const deep = height(t)
    const last = inOrder(t).find((k) => way(t, k).length === deep)!
    return { parts: [draw(t, { tone: (k) => (way(t, last).includes(k) ? 'hot' : undefined) })] }
  },
  facts: (s) => {
    const t = grow(planted(s))
    return [
      ['Floors', height(t)],
      ['Possible at best', Math.ceil(Math.log2(s.n + 1))],
    ]
  },
  say: (s) => {
    const h = height(grow(planted(s))),
      best = Math.ceil(Math.log2(s.n + 1))
    return h === s.n
      ? 'This isn’t a tree anymore. It’s a chain with an unused left side.'
      : h === best
        ? 'As flat as it can be. Every question throws away half.'
        : `The longest way (yellow) is ${h} floors, and ${best} would be enough. Not perfect, but not bad.`
  },
  now: (s) => ({ tags: s.n, floors: height(grow(planted(s))), chance: +(s.how === 'mixed') }),
})
