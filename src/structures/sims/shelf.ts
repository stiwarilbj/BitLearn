import { bench, plural, range } from '../bench.ts'
import type { Cell } from '../scene.ts'

// A new hat goes into the shelf, and everybody behind it moves over.
type Middle = {
  shelf: string[]
  moves: number
  last: number
  put: number
  mode: 'put' | 'take'
  from: number
}
const arrivals = ['hat', 'scarf', 'book', 'lamp', 'ring', 'kite']
export const shifted = (length: number, at: number) => length - at
export const dsMiddle = bench<Middle>({
  start: () => ({
    shelf: ['umbrella', 'key', 'glove', 'phone', 'teddy'],
    moves: 0,
    last: 0,
    put: 0,
    mode: 'put',
    from: -1,
  }),
  above: (s) => [
    {
      pick: 'mode',
      name: 'Tap a place to',
      value: s.mode,
      options: [
        ['put', 'put something there'],
        ['take', 'take it out'],
      ],
    },
  ],
  act: (s, what, value) => {
    if (what === 'mode') return { ...s, mode: value as Middle['mode'], from: -1 }
    const at = Number(value)
    if (s.mode === 'put') {
      if (s.shelf.length >= 11 || at > s.shelf.length) return s
      const cost = shifted(s.shelf.length, at)
      const shelf = [...s.shelf.slice(0, at), arrivals[s.put % arrivals.length], ...s.shelf.slice(at)]
      return { ...s, shelf, moves: s.moves + cost, last: cost, put: s.put + 1, from: at }
    }
    if (at >= s.shelf.length) return s
    const cost = shifted(s.shelf.length - 1, at)
    return {
      ...s,
      shelf: s.shelf.filter((_, i) => i !== at),
      moves: s.moves + cost,
      last: cost,
      from: at,
    }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'row',
        cells: [
          ...s.shelf.map((text, i): Cell => ({
            text,
            id: text + s.shelf.slice(0, i).filter((t) => t === text).length,
            tone:
              s.from < 0
                ? undefined
                : i === s.from && s.mode === 'put'
                  ? 'new'
                  : i >= s.from
                    ? 'hot'
                    : undefined,
          })),
          ...(s.mode === 'put' && s.shelf.length < 11 ? [{ text: '', id: 'free' }] : []),
        ],
      },
    ],
  }),
  tap: (s, _, text) =>
    s.mode === 'put' ? 'Put it in front of ' + (text || 'the wall') : 'Take ' + text,
  facts: (s) => [
    ['On the shelf', s.shelf.length],
    ['Moved just now', s.last],
    ['Moved in total', s.moves],
  ],
  say: (s) =>
    s.from < 0
      ? 'Tap a thing, and see who has to move. The empty place is the end.'
      : s.last === 0
        ? 'Nobody had to move. At the end, there’s nobody behind you.'
        : `${plural(s.last, 'thing')} had to move, because ${s.last === 1 ? 'it stood' : 'they stood'} behind that place.`,
  now: (s) => ({ length: s.shelf.length, moves: s.moves, put: s.put }),
})

// How a full shelf grows
export const plans = {
  one: '1 more',
  eight: '8 more',
  half: 'half as much again',
  double: 'twice as many',
} as const
export type Plan = keyof typeof plans
export const larger = (plan: Plan, room: number) =>
  plan === 'one'
    ? room + 1
    : plan === 'eight'
      ? room + 8
      : plan === 'half'
        ? Math.max(room + 1, Math.floor(room * 1.5))
        : Math.max(1, room * 2)
export function growth(plan: Plan, n: number) {
  let room = 1,
    moved = 0
  const costs: number[] = []
  for (const i of range(n)) {
    let cost = 1
    if (i === room) {
      cost += i
      moved += i
      room = larger(plan, room)
    }
    costs.push(cost)
  }
  return { room, moved, costs }
}
export const dsGrow = bench<{ plan: Plan; n: number }>({
  start: () => ({ plan: 'one', n: 16 }),
  above: (s) => [
    { pick: 'plan', name: 'The next shelf has room for', value: s.plan, options: Object.entries(plans) },
    { slide: 'n', name: 'Things put in', value: s.n, min: 1, max: 48 },
  ],
  act: (s, what, value) =>
    what === 'plan' ? { ...s, plan: value as Plan } : { ...s, n: Number(value) },
  scene: (s) => {
    const { costs } = growth(s.plan, s.n)
    return {
      parts: [
        {
          kind: 'bars',
          bars: costs.map((c, i) => ({
            name: [1, 8, 16, 24, 32, 40, 48].includes(i + 1) ? String(i + 1) : '',
            value: c,
            tone: c > 1 ? 'bad' : 'good',
            say: '',
          })),
          top: Math.max(...costs),
        },
      ],
    }
  },
  facts: (s) => {
    const { room, moved } = growth(s.plan, s.n)
    return [
      ['Moved in total', moved],
      ['Moves per thing', (moved / s.n).toFixed(1)],
      ['Empty places', room - s.n],
    ]
  },
  say: (s) => {
    const { moved } = growth(s.plan, s.n)
    return s.plan === 'one'
      ? 'Every new thing makes everybody move. The red bars form a ramp, and it only gets steeper.'
      : s.plan === 'eight'
        ? 'Fewer moves, but they come back every eight things, and each is larger than the one before.'
        : `The moves get larger, but also rarer. All together, ${plural(moved, 'move')} for ${plural(s.n, 'thing')}.`
  },
  now: (s) => {
    const { room, moved } = growth(s.plan, s.n)
    return { n: s.n, each: moved / s.n, empty: room - s.n }
  },
})

// Everybody who comes in pays a few coins. One is for carrying the thing in, and the rest goes into a jar
// that pays for the next move.
type Jar = { pay: number; n: number; room: number; jar: number; low: number; paid: number; last: number }
const jar = (pay: number): Jar => ({ pay, n: 0, room: 1, jar: 0, low: 0, paid: 0, last: 0 })
export function enter(s: Jar): Jar {
  let { room } = s,
    left = s.jar + s.pay,
    move = 0
  if (s.n === room) {
    move = s.n
    room *= 2
  }
  left -= 1 + move
  return {
    ...s,
    n: s.n + 1,
    room,
    jar: left,
    low: Math.min(s.low, left),
    paid: s.paid + s.pay,
    last: move,
  }
}
export const dsCoins = bench<Jar>({
  start: () => jar(1),
  above: (s) => [{ count: 'pay', name: 'Coins for each new thing', value: s.pay, min: 1, max: 5 }],
  act: (s, what, value) => (what === 'step' ? enter(s) : jar(Number(value))),
  more: (s) => s.n < 33,
  pace: 220,
  scene: (s) => ({
    parts: [
      {
        kind: 'grid',
        rows: range(Math.ceil(Math.max(s.room, 8) / 8)).map((r) =>
          range(8).map((c): Cell => {
            const i = r * 8 + c
            return i >= s.room
              ? { text: '', tone: 'off' }
              : i < s.n
                ? { text: String(i + 1), tone: i === s.n - 1 ? 'new' : s.last ? 'hot' : 'soft' }
                : { text: '' }
          }),
        ),
      },
    ],
  }),
  facts: (s) => [
    ['Things', s.n],
    ['Coins in the jar', s.jar],
    ['Lowest so far', s.low],
  ],
  say: (s) =>
    !s.n
      ? 'Carrying a thing in costs one coin, and so does each thing that has to move.'
      : s.low < 0
        ? `The jar was ${plural(-s.low, 'coin')} short. That’s a bill somebody has to pay.`
        : s.last
          ? `${plural(s.last, 'thing')} just moved, and the jar paid for it.`
          : 'A quiet day. The jar fills up.',
  now: (s) => ({ pay: s.pay, n: s.n, low: s.low }),
})

// Giving room back: when, and how much?
type Shrink = {
  rule: 'half' | 'quarter'
  n: number
  room: number
  moved: number
  last: number
  log: string
}
export function change(s: Shrink, by: 1 | -1): Shrink {
  const n = s.n + by
  if (n < 0 || n > 32) return s
  let { room } = s,
    last = 0
  if (n > room) {
    last = s.n
    room *= 2
  } else if (by < 0 && room > 2 && n <= (s.rule === 'half' ? room / 2 : room / 4)) {
    last = n
    room /= 2
  }
  return { ...s, n, room, moved: s.moved + last, last, log: (s.log + (last ? 'M' : '·')).slice(-24) }
}
export const dsShrink = bench<Shrink>({
  start: () => ({ rule: 'half', n: 8, room: 8, moved: 0, last: 0, log: '' }),
  above: (s) => [
    {
      pick: 'rule',
      name: 'Move into a smaller shelf when it’s',
      value: s.rule,
      options: [
        ['half', 'half full'],
        ['quarter', 'a quarter full'],
      ],
    },
  ],
  below: (s) => [
    { do: 'in', name: 'One comes in', off: s.n >= 32 },
    { do: 'out', name: 'One goes out', off: s.n <= 0 },
    { do: 'both', name: 'In and out, ten times' },
  ],
  act: (s, what, value) => {
    if (what === 'rule')
      return { rule: value as Shrink['rule'], n: 8, room: 8, moved: 0, last: 0, log: '' }
    if (what === 'in') return change(s, 1)
    if (what === 'out') return change(s, -1)
    for (const _ of range(10)) s = change(change(s, 1), -1)
    return s
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'grid',
        rows: range(Math.max(1, s.room / 8)).map((r) =>
          range(8).map((c): Cell => {
            const i = r * 8 + c
            return i >= s.room
              ? { text: '', tone: 'off' }
              : i < s.n
                ? { text: '✓', tone: s.last ? 'hot' : 'good' }
                : { text: '' }
          }),
        ),
      },
    ],
  }),
  facts: (s) => [
    ['Things', s.n],
    ['Places', s.room],
    ['Moved in total', s.moved],
  ],
  say: (s) =>
    s.log.includes('MM')
      ? 'In, move. Out, move. The shelf stands right at the border, and every visitor makes everybody pack.'
      : s.last
        ? `${plural(s.last, 'thing')} had to move into a shelf with ${s.room} places.`
        : 'Yellow means that everybody had to move for the last change.',
  now: (s) => ({ moved: s.moved, n: s.n, rule: s.rule === 'quarter' ? 4 : 2, visits: s.log.length }),
})

// Fifteen tags lie face down, in order.
export const tags = [4, 9, 12, 17, 23, 28, 31, 35, 41, 46, 52, 60, 67, 73, 88]
type Halve = { open: number[]; wanted: number }
export function window(s: Halve) {
  let low = 0,
    high = tags.length - 1
  for (const i of s.open) {
    if (tags[i] < s.wanted) low = Math.max(low, i + 1)
    else if (tags[i] > s.wanted) high = Math.min(high, i - 1)
    else low = high = i
  }
  return [low, high] as const
}
export const dsHalve = bench<Halve>({
  start: () => ({ open: [], wanted: 60 }),
  above: (s) => [
    {
      pick: 'wanted',
      name: 'Look for tag',
      value: String(s.wanted),
      options: [
        ['60', '60'],
        ['4', '4'],
        ['41', '41'],
        ['50', '50'],
      ],
    },
  ],
  act: (s, what, value) =>
    what === 'wanted'
      ? { open: [], wanted: Number(value) }
      : s.open.includes(Number(value))
        ? s
        : { ...s, open: [...s.open, Number(value)] },
  tap: (s, what) => {
    const [low, high] = window(s)
    const i = Number(what)
    return i < low || i > high || s.open.includes(i) ? undefined : `Look at place ${i}`
  },
  scene: (s) => {
    const [low, high] = window(s)
    return {
      parts: [
        {
          kind: 'row',
          cells: tags.map((t, i): Cell => {
            const seen = s.open.includes(i)
            return {
              id: 't' + i,
              text: seen ? String(t) : i < low || i > high ? '·' : '?',
              tone:
                seen && t === s.wanted ? 'good' : seen ? 'hot' : i < low || i > high ? 'off' : undefined,
            }
          }),
        },
      ],
    }
  },
  facts: (s) => {
    const [low, high] = window(s)
    const found = s.open.some((i) => tags[i] === s.wanted)
    return [
      ['Looks', s.open.length],
      ['Still possible', found ? 1 : Math.max(0, high - low + 1)],
    ]
  },
  say: (s) => {
    const [low, high] = window(s)
    if (!s.open.length) return 'The tags go up from left to right. Tap a place to look at it.'
    if (s.open.some((i) => tags[i] === s.wanted))
      return `Found it after ${plural(s.open.length, 'look')}.`
    return high < low
      ? `${s.wanted} isn’t here. You know it for sure after only ${plural(s.open.length, 'look')}.`
      : 'Everything gray is out, and you never looked at most of it.'
  },
  now: (s) => {
    const [low, high] = window(s)
    const found = s.open.some((i) => tags[i] === s.wanted)
    return { looks: s.open.length, wanted: s.wanted, sure: +(found || high < low) }
  },
})

// Twenty-four things on one shelf, folded into a table of any width
type Fold = { wide: number; at: number }
// A box in the table is called "row,column", and a place on the shelf has only a number.
const folded = (where: string, wide: number) =>
  where.split(',').reduce((sum, n, i, all) => sum + Number(n) * (all.length > 1 && !i ? wide : 1), 0)
export const dsFold = bench<Fold>({
  start: () => ({ wide: 6, at: 0 }),
  above: (s) => [{ slide: 'wide', name: 'Places in a row', value: s.wide, min: 2, max: 12 }],
  act: (s, what, value) =>
    what === 'wide' ? { ...s, wide: Number(value) } : { ...s, at: folded(String(value), s.wide) },
  tap: (s, what) => {
    const i = folded(what, s.wide)
    return i > 23 ? undefined : `Row ${Math.floor(i / s.wide)}, column ${i % s.wide}`
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'grid',
        name: 'the table',
        heads: range(s.wide).map(String),
        sides: range(Math.ceil(24 / s.wide)).map(String),
        rows: range(Math.ceil(24 / s.wide)).map((r) =>
          range(s.wide).map((c): Cell => {
            const i = r * s.wide + c
            return i > 23
              ? { text: '', tone: 'off' }
              : { id: 'p' + i, text: String(i), tone: i === s.at ? 'hot' : undefined }
          }),
        ),
      },
      {
        kind: 'row',
        name: 'the shelf',
        from: false,
        cells: range(24).map((i): Cell => ({
          id: 's' + i,
          text: String(i),
          tone: i === s.at ? 'hot' : Math.floor(i / s.wide) % 2 ? 'soft' : undefined,
        })),
      },
    ],
  }),
  facts: (s) => [
    ['Row', Math.floor(s.at / s.wide)],
    ['Column', s.at % s.wide],
    ['Place', `${Math.floor(s.at / s.wide)} × ${s.wide} + ${s.at % s.wide} = ${s.at}`],
  ],
  say: (s) =>
    s.at >= s.wide && s.at + s.wide < 24
      ? `One row up is place ${s.at - s.wide}, and one row down is ${s.at + s.wide}. Always ${s.wide} apart.`
      : 'Tap a box in the table. The same number lights up on the shelf.',
  now: (s) => ({ row: Math.floor(s.at / s.wide), column: s.at % s.wide, place: s.at, wide: s.wide }),
})
