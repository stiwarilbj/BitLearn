import { bench, plural, range } from '../bench.ts'
import type { Cell } from '../scene.ts'

// Two lists, and what's on both
export const found = 'hat key ring lamp book pen card kite'.split(' ')
export const wanted = 'coin lamp watch hat drum teddy pen ball'.split(' ')
type Lists = { how: 'list' | 'set'; at: number; looks: number; hits: string[]; seen: number }
export const dsLists = bench<Lists>({
  start: () => ({ how: 'list', at: 0, looks: 0, hits: [], seen: -1 }),
  above: (s) => [
    {
      pick: 'how',
      name: 'For each thing in the office',
      value: s.how,
      options: [
        ['list', 'read the other list'],
        ['set', 'ask a set'],
      ],
    },
  ],
  act: (s, what, value) => {
    // Building the set looks at each wanted thing once.
    if (what === 'how')
      return { how: value as Lists['how'], at: 0, looks: value === 'set' ? 8 : 0, hits: [], seen: -1 }
    const thing = found[s.at],
      there = wanted.indexOf(thing)
    return {
      ...s,
      at: s.at + 1,
      looks: s.looks + (s.how === 'set' ? 1 : there < 0 ? 8 : there + 1),
      hits: there < 0 ? s.hits : [...s.hits, thing],
      seen: there < 0 ? 8 : there,
    }
  },
  more: (s) => s.at < found.length,
  pace: 700,
  scene: (s) => ({
    parts: [
      {
        kind: 'row',
        name: 'in the office',
        from: false,
        cells: found.map((text, i) => ({
          id: 'f' + text,
          text,
          tone: i === s.at - 1 ? 'hot' : s.hits.includes(text) ? 'good' : i < s.at ? 'off' : undefined,
        })),
      },
      {
        kind: 'row',
        name: s.how === 'set' ? 'searched for, as a set' : 'searched for, as a list',
        from: false,
        cells: wanted.map((text, i) => ({
          id: 'w' + text,
          text,
          tone:
            s.at && text === found[s.at - 1]
              ? 'good'
              : s.how === 'list' && s.at && i <= s.seen
                ? 'hot'
                : undefined,
        })),
      },
    ],
  }),
  facts: (s) => [
    ['On both lists', s.hits.join(', ') || 'none yet'],
    ['Looks', s.looks],
  ],
  say: (s) =>
    !s.at
      ? s.how === 'set'
        ? 'Making the set took eight looks. From now on, each question takes one.'
        : 'For each thing in the office, somebody reads the other list from the front.'
      : s.hits.includes(found[s.at - 1])
        ? `Somebody is looking for the ${found[s.at - 1]}!`
        : s.how === 'list'
          ? `To be sure that nobody’s looking for the ${found[s.at - 1]}, you have to read the whole list.`
          : `One look: nobody’s looking for the ${found[s.at - 1]}.`,
  now: (s) => ({ asked: s.at, looks: s.looks, both: s.hits.length }),
})

// A coat whose color is its name
export const colors = ['red', 'blue', 'green', 'white'] as const
const hue: Record<string, number> = { red: 1, blue: 4, green: 2, white: 5 }
type Coat = { color: string; at: number; asked: number; found: number; painted: number }
export const dsCoat = bench<Coat>({
  start: () => ({ color: 'red', at: 1, asked: -1, found: 0, painted: 0 }),
  above: (s) => [
    { pick: 'color', name: 'Paint the coat', value: s.color, options: colors.map((c) => [c, c]) },
  ],
  below: (s) => [
    { do: 'look', name: `Look for a ${s.color} coat`, main: true },
    { do: 'out', name: 'Take it out', off: s.at < 0 },
    { do: 'in', name: 'Put it in', off: s.at >= 0 },
  ],
  act: (s, what, value) =>
    what === 'color'
      ? { ...s, color: String(value), painted: s.painted + +(value !== s.color), asked: -1, found: 0 }
      : what === 'look'
        ? { ...s, asked: hue[s.color], found: +(s.at === hue[s.color]) }
        : what === 'out'
          ? { ...s, at: -1, asked: -1, found: 0 }
          : { ...s, at: hue[s.color], asked: -1, found: 0 },
  scene: (s) => ({
    parts: [
      {
        kind: 'row',
        cells: range(7).map((i) => ({
          id: i === s.at ? 'coat' : 'c' + i,
          text: i === s.at ? s.color : '',
          tone: i === s.asked ? (s.found ? 'good' : 'bad') : i === s.at ? 'hot' : undefined,
        })),
        marks: [[hue[s.color], s.color + ' belongs here']],
      },
      ...(s.at < 0
        ? [
            {
              kind: 'row' as const,
              name: 'in your hand',
              from: false as const,
              cells: [{ id: 'coat', text: s.color, tone: 'hot' as const }],
            },
          ]
        : []),
    ],
  }),
  facts: (s) => [
    ['Painted', plural(s.painted, 'time')],
    ['Hangs in', s.at < 0 ? 'your hand' : 'locker ' + s.at],
  ],
  say: (s) =>
    s.asked >= 0
      ? s.found
        ? `Locker ${s.asked}, and there it is.`
        : s.at < 0
          ? `Locker ${s.asked} is empty. You’re holding the coat in your hand.`
          : `Locker ${s.asked} is empty. The coat is still in locker ${s.at}, where a coat of another color belonged.`
      : s.at >= 0 && s.at !== hue[s.color]
        ? 'It has a new color and still hangs in the old place. The formula knows nothing about that.'
        : 'The color decides where the coat belongs.',
  now: (s) => ({ painted: s.painted, found: s.found, hidden: +(s.at >= 0 && s.at !== hue[s.color]) }),
})

// A list of entries, and a small table that points into it
const guests = ['hat', 'key', 'ring', 'lamp', 'phone', 'glove', 'book', 'coin', 'kite', 'drum']
const WANTS: Record<string, number> = {
  hat: 5,
  key: 1,
  ring: 0,
  lamp: 2,
  phone: 6,
  glove: 5,
  book: 1,
  coin: 3,
  kite: 7,
  drum: 2,
}
type Order = { list: (string | null)[]; table: (number | null)[]; next: number; out: number }
export const ENTRY = 24
const place = (table: (number | null)[], list: Order['list'], name: string) => {
  let at = WANTS[name] % table.length
  while (table[at] !== null && list[table[at]!] !== name) at = (at + 1) % table.length
  return at
}
const rebuilt = (names: string[], n: number, next: number, out: number): Order => {
  const s: Order = { list: names, table: Array<number | null>(n).fill(null), next, out }
  names.forEach((name, i) => (s.table[place(s.table, names, name)] = i))
  return s
}
export const dsOrder = bench<Order>({
  start: () => rebuilt(['hat', 'key', 'ring'], 8, 3, 0),
  below: (s) => [
    {
      do: 'in',
      name: 'Something new',
      off: s.next >= guests.length || s.list.filter(Boolean).length > 5,
    },
    { do: 'tidy', name: 'Close the gaps', off: !s.list.includes(null) },
  ],
  // The small table only has numbers in it, and those can’t be tapped.
  tap: (s, _, text) => (s.list.includes(text) ? `Take the ${text} out` : undefined),
  act: (s, what, value) => {
    const names = s.list.filter((n): n is string => !!n)
    if (what === 'tidy') return rebuilt(names, 8, s.next, s.out)
    if (what === 'tap') {
      const list = s.list.map((n, i) => (i === Number(value) ? null : n))
      return { ...s, list, out: s.out + 1 }
    }
    const list = [...s.list, guests[s.next]],
      table = [...s.table]
    let at = WANTS[guests[s.next]]
    // A door that points to a gap is taken until the next tidy-up.
    while (table[at] !== null) at = (at + 1) % 8
    if (table.filter((t) => t === null).length < 3)
      return rebuilt([...names, guests[s.next]], 8, s.next + 1, s.out)
    table[at] = list.length - 1
    return { ...s, list, table, next: s.next + 1 }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'row',
        name: 'the small table: only numbers',
        cells: s.table.map((t, i) => ({
          id: 't' + i,
          text: t === null ? '' : String(t),
          tone: t === null ? undefined : s.list[t] === null ? 'soft' : 'hot',
        })),
      },
      {
        kind: 'row',
        name: 'the entries, in the order they came',
        cells: s.list.map((n, i) => ({ id: n ? 'l' + n : 'g' + i, text: n ?? '' })),
      },
    ],
  }),
  facts: (s) => [
    ['This way', `${8 + s.list.length * ENTRY} bytes`],
    ['Entries inside the table', `${8 * ENTRY} bytes`],
    ['Gaps', s.list.filter((n) => n === null).length],
  ],
  say: (s) =>
    s.list.includes(null)
      ? 'A gap stays in the list, so that the numbers in the table remain correct. The order isn’t disturbed.'
      : `Read the lower row from left to right: ${s.list.join(', ')}. That’s the order they came in.`,
  now: (s) => ({
    things: s.list.filter(Boolean).length,
    out: s.out,
    gaps: s.list.filter((n) => n === null).length,
  }),
})

// Robin Hood: whoever is close to home gives way to somebody who has come far.
export const comers = [3, 4, 3, 5, 3, 8, 4, 9, 3]
const ROOM = 12
type Seat = { who: number; home: number; far: number }
type Hood = {
  fair: boolean
  table: (Seat | null)[]
  hand: Seat | null
  at: number
  next: number
  swaps: number
  steps: number
}
const freshHood = (fair: boolean): Hood => ({
  fair,
  table: range(ROOM).map(() => null),
  hand: null,
  at: -1,
  next: 0,
  swaps: 0,
  steps: 0,
})
const named = (i: number) => String.fromCharCode(97 + i)
export const dsHood = bench<Hood>({
  start: () => freshHood(false),
  above: (s) => [{ turn: 'fair', name: 'Take from the rich', on: s.fair }],
  below: (s) => [{ do: 'guest', name: 'Seat the next one', off: !s.hand && s.next >= comers.length }],
  more: (s) => !!s.hand || s.next < comers.length,
  pace: 420,
  act: (s, what, value): Hood => {
    if (what === 'fair') return freshHood(!!value)
    let t = s
    do t = one(t)
    while (what === 'guest' && t.hand)
    return t
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'row',
        cells: s.table.map((g, i) => ({
          id: g ? 'g' + g.who : 'e' + i,
          text: g ? named(g.who) : '',
          sub: g ? '+' + g.far : undefined,
          tone: !g ? undefined : g.far > 3 ? 'bad' : g.far ? 'hot' : 'good',
        })),
        marks: s.hand ? [[s.at, `${named(s.hand.who)} asks here, +${s.hand.far}`]] : [],
      },
    ],
  }),
  facts: (s) => [
    ['Seated', s.table.filter(Boolean).length],
    ['Longest way from home', Math.max(0, ...s.table.map((g) => g?.far ?? 0))],
    ['All ways together', s.table.reduce((n, g) => n + (g?.far ?? 0), 0)],
  ],
  say: (s) => {
    if (s.hand) {
      const here = s.table[s.at]
      return here
        ? s.fair && here.far < s.hand.far
          ? `${named(here.who)} is only ${here.far} from home, and ${named(s.hand.who)} has come ${s.hand.far}. They’ll swap.`
          : `Taken by ${named(here.who)}. Go on.`
        : 'A free place!'
    }
    if (!s.next) return 'The number below a guest says how far it is from home.'
    const most = Math.max(...s.table.map((g) => g?.far ?? 0))
    return s.next < comers.length
      ? `${plural(comers.length - s.next, 'guest is', 'guests are')} still waiting.`
      : s.fair
        ? `Everyone has a seat, and nobody is further than ${most} from home.`
        : `Everyone has a seat. Somebody has to walk ${most} doors each time, though.`
  },
  now: (s) => ({
    seated: s.table.filter(Boolean).length,
    far: Math.max(0, ...s.table.map((g) => g?.far ?? 0)),
    sum: s.table.reduce((n, g) => n + (g?.far ?? 0), 0),
    swaps: s.swaps,
  }),
})
function one(s: Hood): Hood {
  if (!s.hand) {
    if (s.next >= comers.length) return s
    const hand = { who: s.next, home: comers[s.next], far: 0 }
    return { ...s, hand, at: hand.home, next: s.next + 1, steps: s.steps + 1 }
  }
  const table = [...s.table],
    here = table[s.at]
  if (!here) {
    table[s.at] = s.hand
    return { ...s, table, hand: null, at: -1 }
  }
  let hand = s.hand,
    swaps = s.swaps
  if (s.fair && here.far < hand.far) {
    table[s.at] = hand
    hand = here
    swaps++
  }
  return {
    ...s,
    table,
    hand: { ...hand, far: hand.far + 1 },
    at: (s.at + 1) % ROOM,
    swaps,
    steps: s.steps + 1,
  }
}

// Two homes for everybody: one in each house. Whoever's pushed out goes to the other house.
export const twoHomes: [number, number][] = [
  [1, 4],
  [3, 2],
  [1, 2],
  [3, 5],
  [1, 0],
  [5, 2],
  [3, 0],
]
type Nest = {
  polite: boolean
  houses: (number | null)[][]
  hand: number | null
  to: number
  next: number
  pushes: number
  last: number
}
const freshNest = (polite: boolean): Nest => ({
  polite,
  houses: [range(6).map(() => null), range(6).map(() => null)],
  hand: null,
  to: 0,
  next: 0,
  pushes: 0,
  last: -1,
})
export const dsNest = bench<Nest>({
  start: () => freshNest(false),
  above: (s) => [{ turn: 'polite', name: 'Look at both homes before pushing', on: s.polite }],
  more: (s) => s.hand !== null || s.next < twoHomes.length,
  pace: 750,
  act: (s, what, value): Nest => {
    if (what === 'polite') return freshNest(!!value)
    if (s.hand === null) {
      const homes = twoHomes[s.next]
      const to = s.polite && s.houses[0][homes[0]] !== null && s.houses[1][homes[1]] === null ? 1 : 0
      return { ...s, hand: s.next, to, next: s.next + 1, last: -1 }
    }
    const houses = s.houses.map((h) => [...h]),
      at = twoHomes[s.hand][s.to],
      out = houses[s.to][at]
    houses[s.to][at] = s.hand
    return out === null
      ? { ...s, houses, hand: null, last: s.hand }
      : { ...s, houses, hand: out, to: 1 - s.to, pushes: s.pushes + 1, last: s.hand }
  },
  scene: (s) => ({
    parts: [
      ...[0, 1].map((h) => ({
        kind: 'row' as const,
        name: h ? 'the blue house' : 'the red house',
        cells: s.houses[h].map((g, i): Cell => ({
          id: g === null ? 'h' + h + i : 'g' + g,
          text: g === null ? '' : named(g),
          tone: g === null ? undefined : g === s.last ? 'new' : undefined,
        })),
        marks:
          s.hand !== null && s.to === h
            ? ([[twoHomes[s.hand][h], named(s.hand) + ' wants to go here']] as [number, string][])
            : [],
      })),
      {
        kind: 'row',
        name: 'on the street',
        from: false,
        cells: [
          s.hand === null
            ? { id: 'nobody', text: '' }
            : { id: 'g' + s.hand, text: named(s.hand), tone: 'hot' },
        ],
      },
    ],
  }),
  facts: (s) => [
    ['At home', s.houses.flat().filter((g) => g !== null).length],
    ['Pushed out', plural(s.pushes, 'time')],
    ['Looks to find anybody', 'at most 2'],
  ],
  say: (s) =>
    s.hand !== null
      ? `${named(s.hand)} has two homes: place ${twoHomes[s.hand][0]} in the red house and place ${twoHomes[s.hand][1]} in the blue one.`
      : s.next >= twoHomes.length
        ? `All seven are at home, after ${plural(s.pushes, 'push', 'pushes')}. Each is in one of its two places, and nowhere else.`
        : 'Each guest may only ever be in two places.',
  now: (s) => ({ home: s.houses.flat().filter((g) => g !== null).length, pushes: s.pushes }),
})

// Everybody moves, all at once or a few at a time
type Move = { each: number; all: boolean }
export const COME = 72
export function moving({ each, all }: Move) {
  let room = 8,
    left = 0,
    both = 0
  const work: number[] = []
  for (const count of range(COME)) {
    if (count === room) {
      left += count
      room *= 2
    }
    const now = all ? left : Math.min(left, each)
    left -= now
    if (left) both++
    work.push(1 + now)
  }
  return { work, both, left }
}
export const dsMove = bench<Move>({
  start: () => ({ all: true, each: 1 }),
  above: (s) => [
    {
      pick: 'all',
      name: 'When the table is full',
      value: s.all ? 'all' : 'few',
      options: [
        ['all', 'everybody moves now'],
        ['few', 'a few with each guest'],
      ],
    },
    { slide: 'each', name: 'Move with each guest', value: s.each, min: 1, max: 8, off: s.all },
  ],
  act: (s, what, value) =>
    what === 'all' ? { ...s, all: value === 'all' } : { ...s, each: Number(value) },
  scene: (s) => {
    const { work } = moving(s)
    return {
      parts: [
        {
          kind: 'bars',
          name: 'how much work each guest causes',
          bars: work.map((v, i) => ({
            name: i % 8 ? '' : String(i),
            value: v,
            say: '',
            tone: v > 9 ? 'bad' : v > 1 ? 'hot' : 'good',
          })),
          top: Math.max(8, ...work),
        },
      ],
    }
  },
  facts: (s) => {
    const r = moving(s)
    return [
      ['Longest wait', plural(Math.max(...r.work), 'step')],
      ['Work in total', r.work.reduce((a, b) => a + b, 0)],
      ['Time with two tables', Math.round((100 * r.both) / COME) + '%'],
    ]
  },
  say: (s) =>
    s.all
      ? 'Nearly always, it’s one step. And four times, a single guest waits for everybody else.'
      : s.each === 1
        ? 'Nobody waits for long. But the move is hardly finished when the next one begins.'
        : 'No peaks. While the move is going on, a question may have to look in both tables.',
  now: (s) => {
    const r = moving(s)
    return {
      longest: Math.max(...r.work),
      both: Math.round((100 * r.both) / COME),
      total: r.work.reduce((a, b) => a + b, 0),
    }
  },
})

// A map and a chain that know each other
export const shelf = ['hat', 'key', 'ring', 'lamp', 'phone', 'book']
type Lru = {
  chain: string[]
  asked: number
  trips: number
  hit: boolean | null
  out: string
  kinds: string[]
}
export const dsLru = bench<Lru>({
  start: () => ({ chain: ['ring', 'key', 'hat'], asked: 0, trips: 0, hit: null, out: '', kinds: [] }),
  below: () => shelf.map((t) => ({ do: t, name: 'Ask for ' + t })),
  act: (s, what) => {
    const hit = s.chain.includes(what)
    const chain = [what, ...s.chain.filter((t) => t !== what)]
    return {
      chain: chain.slice(0, 4),
      out: chain[4] ?? '',
      asked: s.asked + 1,
      trips: s.trips + +!hit,
      hit,
      kinds: s.kinds.includes(what) ? s.kinds : [...s.kinds, what],
    }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'slots',
        name: 'the map: where is it in the chain?',
        wide: true,
        slots: [...s.chain].sort().map((t) => ({
          name: t,
          cells: [{ id: 'm' + t, text: 'piece ' + (s.chain.indexOf(t) + 1) }],
        })),
      },
      {
        kind: 'chain',
        name: 'the chain: who was used last?',
        nodes: s.chain.map((t, i) => ({
          id: t,
          text: t,
          next: s.chain[i + 1],
          prev: s.chain[i - 1],
          tone: !i && s.asked ? (s.hit ? 'good' : 'new') : undefined,
        })),
        marks: [
          [s.chain[0], 'newest'],
          ...(s.chain.length === 4 ? ([[s.chain[3], 'goes next']] as [string, string][]) : []),
        ],
      },
    ],
  }),
  facts: (s) => [
    ['Asked', s.asked],
    ['Trips to the cellar', s.trips],
    ['Thrown out', s.out || '-'],
  ],
  say: (s) =>
    s.hit === null
      ? 'There’s room for four on the desk. Everything else is in the cellar.'
      : s.hit
        ? `The ${s.chain[0]} was on the desk. It moves to the front, with a few knots.`
        : s.out
          ? `The ${s.chain[0]} had to be fetched, and the ${s.out} had to go. Nobody had asked for it for the longest time.`
          : `The ${s.chain[0]} had to be fetched. There was still room.`,
  now: (s) => ({ asked: s.asked, trips: s.trips, kinds: s.kinds.length }),
})
