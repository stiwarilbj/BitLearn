import { bench, plural, range } from '../bench.ts'
import type { Cell } from '../scene.ts'

// Two piles that hand things to each other
type Undo = { done: string[]; undone: string[]; n: number; back: number; lost: number }
const acts = ['hat', 'key', 'ring', 'lamp', 'drum', 'kite', 'book']
export const dsUndo = bench<Undo>({
  start: () => ({ done: [], undone: [], n: 0, back: 0, lost: 0 }),
  below: (s) => [
    ...['hat', 'key', 'ring'].map((a) => ({
      do: a,
      name: 'Add ' + a,
      off: s.done.length >= acts.length,
    })),
    { do: 'undo', name: 'Undo', off: !s.done.length },
    { do: 'redo', name: 'Redo', off: !s.undone.length },
  ],
  act: (s, what) => {
    if (what === 'undo')
      return { ...s, done: s.done.slice(0, -1), undone: [...s.undone, s.done.at(-1)!], back: s.back + 1 }
    if (what === 'redo')
      return { ...s, undone: s.undone.slice(0, -1), done: [...s.done, s.undone.at(-1)!] }
    return { ...s, done: [...s.done, what], undone: [], n: s.n + 1, lost: s.lost + s.undone.length }
  },
  scene: (s) => {
    const pile = (list: string[], tone: Cell['tone']) =>
      list.map((text, i): Cell => ({
        text,
        id: text + list.slice(0, i).filter((t) => t === text).length,
        tone: i === list.length - 1 ? tone : undefined,
      }))
    return {
      parts: [
        {
          kind: 'row',
          name: 'done',
          from: false,
          cells: s.done.length ? pile(s.done, 'good') : [{ text: '' }],
          marks: s.done.length ? [[s.done.length - 1, 'undo takes this']] : [],
        },
        {
          kind: 'row',
          name: 'undone',
          from: false,
          cells: s.undone.length ? pile(s.undone, 'hot') : [{ text: '' }],
          marks: s.undone.length ? [[s.undone.length - 1, 'redo takes this']] : [],
        },
      ],
    }
  },
  facts: (s) => [
    ['Steps back', s.back],
    ['Lost for good', s.lost],
  ],
  say: (s) =>
    s.lost
      ? 'You did something new, so the undone pile was thrown away. That future doesn’t exist anymore.'
      : s.undone.length
        ? 'Redo brings back what you undid last. Something new would erase this pile.'
        : 'The end on the right is the top of each pile.',
  now: (s) => ({
    back: s.back,
    lost: s.lost,
    right: +(s.done.join() === 'hat,ring,key'),
    done: s.done.length,
  }),
})

// Eight places in a ring
type Line = { ring: (number | null)[]; first: number; n: number; next: number; served: number }
export const RING = 8
export const dsLine = bench<Line>({
  start: () => ({ ring: [1, 2, 3, null, null, null, null, null], first: 0, n: 3, next: 4, served: 0 }),
  below: (s) => [
    { do: 'in', name: 'One arrives', off: s.n >= RING },
    { do: 'out', name: 'One is served', off: !s.n },
  ],
  act: (s, what) => {
    const ring = [...s.ring]
    if (what === 'in') {
      ring[(s.first + s.n) % RING] = s.next
      return { ...s, ring, n: s.n + 1, next: s.next + 1 }
    }
    ring[s.first] = null
    return { ...s, ring, first: (s.first + 1) % RING, n: s.n - 1, served: s.served + 1 }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'web',
        high: 210,
        nodes: s.ring.map((v, i) => {
          const a = (i / RING) * 2 * Math.PI - Math.PI / 2
          return {
            id: 'p' + i,
            text: v === null ? '·' : String(v),
            x: Math.cos(a),
            y: Math.sin(a),
            tone: v === null ? 'off' : i === s.first ? 'hot' : 'good',
          }
        }),
        ways: range(RING).map((i) => ({
          from: 'p' + i,
          to: 'p' + ((i + 1) % RING),
          one: true,
          tone: 'soft',
        })),
        marks:
          s.n === RING || !s.n
            ? [['p' + s.first, 'first = end']]
            : [
                ['p' + s.first, 'first'],
                ['p' + ((s.first + s.n) % RING), 'end'],
              ],
      },
      {
        kind: 'row',
        name: 'the same in memory',
        cells: s.ring.map((v, i) => ({
          id: 'm' + i,
          text: v === null ? '' : String(v),
          tone: v === null ? undefined : i === s.first ? 'hot' : 'good',
        })),
      },
    ],
  }),
  facts: (s) => [
    ['Waiting', s.n],
    ['Served', s.served],
    ['Moved', 0],
  ],
  say: (s) => {
    const end = (s.first + s.n) % RING
    return s.n === RING
      ? 'All places are taken. Nobody else fits in until somebody has been served.'
      : !s.n
        ? 'Nobody’s waiting. Notice that both marks are on the same place.'
        : s.first + s.n > RING || (end < s.first && end > 0)
          ? 'The line goes past the end of the shelf and continues at place 0.'
          : 'Yellow is next. Only the two marks move, and the people stay where they are.'
  },
  now: (s) => ({
    waiting: s.n,
    served: s.served,
    round: +(s.n > 0 && s.first + s.n > RING),
  }),
})

// Four places, and the question whether they’re all taken or all free
export const cures = {
  marks: 'only the two marks',
  count: 'the marks and a count',
  gap: 'the marks, and one place stays empty',
  free: 'two numbers that only go up',
} as const
type Full = { cure: keyof typeof cures; came: number; left: number }
const most = (cure: Full['cure']) => (cure === 'gap' ? 3 : 4)
export const dsFull = bench<Full>({
  start: () => ({ cure: 'marks', came: 0, left: 0 }),
  above: (s) => [
    { pick: 'cure', name: 'The program remembers', value: s.cure, options: Object.entries(cures) },
  ],
  below: (s) => [
    { do: 'in', name: 'One arrives', off: s.came - s.left >= most(s.cure) },
    { do: 'out', name: 'One is served', off: s.came === s.left },
  ],
  act: (s, what, value) =>
    what === 'cure'
      ? { cure: value as Full['cure'], came: 0, left: 0 }
      : what === 'in'
        ? { ...s, came: s.came + 1 }
        : { ...s, left: s.left + 1 },
  scene: (s) => {
    const n = s.came - s.left
    return {
      parts: [
        {
          kind: 'row',
          cells: range(4).map((i) => {
            const k = range(n).find((k) => (s.left + k) % 4 === i)
            return {
              id: 'c' + i,
              text: k === undefined ? '' : String(s.left + k + 1),
              tone: 'good' as const,
            }
          }),
          marks: [
            [s.left % 4, 'first'],
            [s.came % 4, 'end'],
          ],
        },
      ],
    }
  },
  facts: (s) => {
    const n = s.came - s.left,
      list: [string, string | number][] = [
        ['first', s.cure === 'free' ? `${s.left} (place ${s.left % 4})` : s.left % 4],
        ['end', s.cure === 'free' ? `${s.came} (place ${s.came % 4})` : s.came % 4],
      ]
    return s.cure === 'count' ? [...list, ['count', n]] : list
  },
  say: (s) => {
    const n = s.came - s.left,
      same = s.came % 4 === s.left % 4
    if (s.cure === 'marks')
      return same
        ? `Both marks are on place ${s.left % 4}. Full or empty? From these two numbers alone, nobody can say.`
        : 'So far, the two marks are enough to see how many are waiting.'
    if (s.cure === 'count')
      return same
        ? `The marks are the same, but the count says ${n}. So it’s ${n ? 'full' : 'empty'}.`
        : 'The count goes up and down with every visitor.'
    if (s.cure === 'gap')
      return n === 3
        ? 'It says “full” with three. The fourth place is the price for being sure.'
        : 'If the marks are the same, it’s empty. Always.'
    return n === 4
      ? `${s.came} came and ${s.left} left, so 4 are waiting. Full, without a doubt.`
      : 'The numbers never go back. Only for the place do you take the remainder.'
  },
  now: (s) => ({
    waiting: s.came - s.left,
    sure: +(s.cure !== 'marks'),
    served: s.left,
  }),
})

// A line made of two piles
type Two = {
  into: number[]
  out: number[]
  next: number
  served: number
  turns: number
  worst: number
  log: number[]
}
export const dsTwo = bench<Two>({
  start: () => ({ into: [], out: [], next: 1, served: 0, turns: 0, worst: 0, log: [] }),
  below: (s) => [
    { do: 'in', name: 'One arrives', off: s.into.length >= 8 },
    { do: 'out', name: 'One is served', off: !s.into.length && !s.out.length },
  ],
  act: (s, what) => {
    if (what === 'in')
      return { ...s, into: [...s.into, s.next], next: s.next + 1, log: [...s.log, 1].slice(-20) }
    let { into, out } = s,
      cost = 1
    if (!out.length) {
      cost += into.length
      out = [...into].reverse()
      into = []
    }
    return {
      ...s,
      into,
      out: out.slice(0, -1),
      served: s.served + 1,
      turns: s.turns + cost - 1,
      worst: Math.max(s.worst, cost),
      log: [...s.log, cost].slice(-20),
    }
  },
  scene: (s) => {
    const pile = (list: number[]) =>
      list.length
        ? list.map(
            (v, i) =>
              ({
                id: 'v' + v,
                text: String(v),
                tone: i === list.length - 1 ? 'hot' : undefined,
              }) as Cell,
          )
        : [{ text: '' }]
    return {
      parts: [
        {
          kind: 'row',
          name: 'pile for arriving',
          from: false,
          cells: pile(s.into),
          marks: s.into.length ? [[s.into.length - 1, 'top']] : [],
        },
        {
          kind: 'row',
          name: 'pile for serving',
          from: false,
          cells: pile(s.out),
          marks: s.out.length ? [[s.out.length - 1, 'next']] : [],
        },
        ...(s.log.length
          ? [
              {
                kind: 'bars' as const,
                name: 'steps each time',
                bars: s.log.map((v) => ({
                  name: '',
                  value: v,
                  tone: v > 1 ? ('bad' as const) : ('good' as const),
                  say: '',
                })),
                top: Math.max(6, ...s.log),
              },
            ]
          : []),
      ],
    }
  },
  facts: (s) => [
    ['Served', s.served],
    ['Longest step', s.worst],
    ['Average', s.log.length ? (s.log.reduce((a, b) => a + b, 0) / s.log.length).toFixed(1) : '-'],
  ],
  say: (s) =>
    s.log.at(-1)! > 1
      ? 'The pile for serving was empty, so the other one was turned over. Now the oldest is on top.'
      : s.out.length
        ? 'The next few are ready. Each of them costs a single step.'
        : 'Arriving is always cheap: one more on the pile.',
  now: (s) => ({ served: s.served, worst: s.worst, turns: s.turns }),
})

// Blocks of four places, tied together. Both ends can grow.
type Ends = { left: number; items: number[]; next: number; moved: number }
export const BLOCK = 4
export const dsEnds = bench<Ends>({
  start: () => ({ left: 9, items: [1, 2], next: 3, moved: 0 }),
  below: (s) => [
    { do: 'inL', name: 'In on the left', off: s.left < 1 },
    { do: 'outL', name: 'Out on the left', off: !s.items.length },
    { do: 'inR', name: 'In on the right', off: s.left + s.items.length >= 20 },
    { do: 'outR', name: 'Out on the right', off: !s.items.length },
  ],
  act: (s, what) =>
    what === 'inL'
      ? { ...s, left: s.left - 1, items: [s.next, ...s.items], next: s.next + 1 }
      : what === 'inR'
        ? { ...s, items: [...s.items, s.next], next: s.next + 1 }
        : what === 'outL'
          ? { ...s, left: s.left + 1, items: s.items.slice(1) }
          : { ...s, items: s.items.slice(0, -1) },
  scene: (s) => {
    const from = Math.floor(s.left / BLOCK),
      to = Math.floor((s.left + Math.max(1, s.items.length) - 1) / BLOCK)
    return {
      parts: [
        {
          kind: 'slots',
          wide: true,
          slots: range(to - from + 1).map((b) => ({
            name: 'block ' + (b + 1),
            cells: range(BLOCK).map((k): Cell => {
              const i = (from + b) * BLOCK + k - s.left
              const has = i >= 0 && i < s.items.length
              return {
                id: 'b' + ((from + b) * BLOCK + k),
                text: has ? String(s.items[i]) : '',
                tone: has ? (i === 0 || i === s.items.length - 1 ? 'hot' : 'good') : 'off',
              }
            }),
          })),
        },
      ],
    }
  },
  facts: (s) => {
    const from = Math.floor(s.left / BLOCK),
      to = Math.floor((s.left + Math.max(1, s.items.length) - 1) / BLOCK)
    return [
      ['In the line', s.items.length],
      ['Blocks', to - from + 1],
      ['Moved', 0],
    ]
  },
  say: (s) => {
    const from = Math.floor(s.left / BLOCK),
      to = Math.floor((s.left + Math.max(1, s.items.length) - 1) / BLOCK)
    return to > from
      ? 'When a block is full, a new one is tied on. Everybody who’s already there stays put.'
      : 'One block is enough so far. Yellow are the two ends.'
  },
  now: (s) => ({
    length: s.items.length,
    blocks:
      Math.floor((s.left + Math.max(1, s.items.length) - 1) / BLOCK) - Math.floor(s.left / BLOCK) + 1,
    early: +s.items.every((v) => v > 2),
  }),
})

// An hour at the counter. Each minute, a few arrive, and the counter manages five. Nobody waits longer
// than ten minutes without leaving.
export const rules = {
  all: 'everybody gets in line',
  room: 'only so many get in',
  new: 'the newest one first',
} as const
type Noon = { rule: keyof typeof rules; come: number; room: number }
export const ABLE = 5
export function noon({ rule, come, room }: Noon) {
  let line: number[] = []
  let happy = 0,
    away = 0,
    late = 0,
    longest = 0
  const lengths: number[] = []
  for (const t of range(60)) {
    for (const _ of range(come)) {
      if (rule === 'room' && line.length >= room) away++
      else line.push(t)
    }
    for (const _ of range(ABLE)) {
      const came = rule === 'new' ? line.pop() : line.shift()
      if (came === undefined) break
      longest = Math.max(longest, t - came)
      if (t - came > 10) late++
      else happy++
    }
    lengths.push(line.length)
  }
  line = line.filter((came) => 59 - came > 10)
  return { happy, away, late, gone: line.length, lengths, longest }
}
export const dsNoon = bench<Noon>({
  start: () => ({ rule: 'all', come: 7, room: 200 }),
  above: (s) => [
    { slide: 'come', name: 'Arrive per minute', value: s.come, min: 3, max: 10 },
    { pick: 'rule', name: 'The rule at the door', value: s.rule, options: Object.entries(rules) },
    {
      slide: 'room',
      name: 'Places in the line',
      value: s.room,
      min: 10,
      max: 200,
      step: 10,
      off: s.rule !== 'room',
    },
  ],
  act: (s, what, value) =>
    what === 'rule' ? { ...s, rule: value as Noon['rule'] } : { ...s, [what]: Number(value) },
  scene: (s) => {
    const { lengths } = noon(s)
    return {
      parts: [
        {
          kind: 'bars',
          name: 'people in line, minute by minute',
          bars: range(30).map((i) => ({
            name: i % 5 ? '' : String(i * 2),
            value: lengths[i * 2],
            tone: lengths[i * 2] > ABLE * 10 ? 'bad' : lengths[i * 2] > ABLE * 5 ? 'hot' : 'good',
            say: '',
          })),
          top: Math.max(60, ...lengths),
          line: ABLE * 10,
        },
      ],
    }
  },
  facts: (s) => {
    const r = noon(s)
    return [
      ['Served in time', r.happy],
      ['Served too late', r.late],
      ['Turned away at once', r.away],
    ]
  },
  say: (s) => {
    const r = noon(s)
    if (s.come <= ABLE) return 'The counter keeps up. With a short line, every rule is fine.'
    return s.rule === 'room'
      ? r.late
        ? 'The line is still so long that people wait for more than ten minutes.'
        : 'Some are turned away at the door, but everybody who gets in is served in time.'
      : s.rule === 'new'
        ? 'The newest are served at once. Some at the back of the line are never served at all.'
        : r.late
          ? 'The line only gets longer. At some point, everybody who’s served has already missed their tram.'
          : 'The line is growing. It’s only a matter of time.'
  },
  now: (s) => {
    const r = noon(s)
    return { happy: r.happy, late: r.late, come: s.come, gone: r.gone }
  },
})
