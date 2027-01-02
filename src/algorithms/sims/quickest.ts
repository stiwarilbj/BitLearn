import { bench, film, plural, type Part, type Shot, type Tone } from '../kit.ts'

// The theater with its doors. Each door takes some minutes.
type Door = [from: string, to: string, minutes: number]
const places: Record<string, [number, number]> = {
  Stage: [0, 1],
  Hall: [1, 0],
  Office: [1, 2],
  Loft: [2, 0],
  Yard: [2, 1],
  Cellar: [2, 2],
  Gate: [3, 1],
}
const names = Object.keys(places)
export const doors: Door[] = [
  ['Stage', 'Hall', 7],
  ['Stage', 'Office', 2],
  ['Office', 'Hall', 3],
  ['Hall', 'Loft', 4],
  ['Hall', 'Yard', 1],
  ['Yard', 'Loft', 1],
  ['Loft', 'Gate', 2],
  ['Yard', 'Gate', 4],
  ['Office', 'Cellar', 6],
  ['Cellar', 'Gate', 6],
]
const between = (a: string, b: string) =>
  doors.find(([x, y]) => (x === a && y === b) || (x === b && y === a))?.[2]
const next = (a: string) => names.filter((n) => between(a, n) !== undefined)
type Look = { tone?: Tone; sub?: string }
const house = (
  look: (n: string) => Look,
  way: (d: Door) => { tone?: Tone; text?: string },
  high = 230,
): Part => ({
  kind: 'web',
  high,
  nodes: names.map((n) => ({ id: n, text: n, x: places[n][0], y: places[n][1], ...look(n) })),
  ways: doors.map((d) => ({ from: d[0], to: d[1], text: String(d[2]), ...way(d) })),
})
const minutes = (n: number) => plural(n, 'minute')

// Walk through the house yourself
type Price = { way: string[] }
const long = (way: string[]) => way.slice(1).reduce((sum, n, i) => sum + between(way[i], n)!, 0)
export const alPrice = bench<Price>({
  start: () => ({ way: ['Stage'] }),
  below: (s) => [{ do: 'undo', name: 'One room back', off: s.way.length < 2 }],
  tap: (s, what) =>
    s.way.at(-1) !== 'Gate' && next(s.way.at(-1)!).includes(what) ? `Go to ${what}` : undefined,
  act: (s, what, value) => ({ way: what === 'undo' ? s.way.slice(0, -1) : [...s.way, String(value)] }),
  scene: (s) => ({
    parts: [
      house(
        (n) => ({ tone: n === s.way.at(-1) ? 'hot' : s.way.includes(n) ? 'good' : undefined }),
        ([a, b]) => ({
          tone: s.way.some(
            (n, i) => i && ((n === a && s.way[i - 1] === b) || (n === b && s.way[i - 1] === a)),
          )
            ? 'hot'
            : undefined,
        }),
      ),
    ],
    note: 'The numbers are minutes. Tap the next room',
  }),
  facts: (s) => [
    ['Doors', s.way.length - 1],
    ['Minutes', long(s.way)],
  ],
  say: (s) =>
    s.way.at(-1) !== 'Gate'
      ? s.way.length === 1
        ? 'You’re on the stage, and you want to get to the gate. The fewest doors are three.'
        : `${s.way.join(', ')}. ${minutes(long(s.way))} so far.`
      : long(s.way) <= 9
        ? '9 minutes, through five doors. There’s no quicker way, although many have fewer doors.'
        : `${minutes(long(s.way))} through ${plural(s.way.length - 1, 'door')}. It can be done in 9.`,
  now: (s) => ({ there: s.way.at(-1) === 'Gate' ? 1 : 0, minutes: long(s.way) }),
})

// You are the algorithm: always settle the nearest one
type Nearest = { done: string[]; far: Record<string, number>; wrong: number; last: string }
const open = (s: Nearest) => names.filter((n) => n in s.far && !s.done.includes(n))
export const alNearest = bench<Nearest>({
  start: () => ({ done: [], far: { Stage: 0 }, wrong: 0, last: '' }),
  tap: (s, what) => (open(s).includes(what) ? `Settle ${what}` : undefined),
  act: (s, _, value) => {
    const room = String(value),
      least = Math.min(...open(s).map((n) => s.far[n]))
    if (s.far[room] > least) return { ...s, wrong: s.wrong + 1, last: `!${room}` }
    const far = { ...s.far }
    for (const n of next(room))
      if (!s.done.includes(n)) far[n] = Math.min(far[n] ?? Infinity, far[room] + between(room, n)!)
    return { ...s, done: [...s.done, room], far, last: room }
  },
  scene: (s) => ({
    parts: [
      house(
        (n) => ({
          sub: n in s.far ? (s.done.includes(n) ? '' : 'at most ') + s.far[n] : '?',
          tone: s.done.includes(n) ? 'good' : n in s.far ? 'hot' : undefined,
        }),
        ([a, b]) => ({ tone: s.last === a || s.last === b ? 'hot' : undefined }),
      ),
    ],
    note: 'Green is settled. Yellow has been seen, but there might be a shorter way',
  }),
  facts: (s) => [
    ['Settled', `${s.done.length} of ${names.length}`],
    ['Too early', s.wrong],
  ],
  say: (s) => {
    const near = open(s).sort((a, b) => s.far[a] - s.far[b])[0]
    return !s.done.length
      ? s.wrong
        ? ''
        : 'You begin on the stage, after 0 minutes. Settle it first.'
      : s.last[0] === '!'
        ? `Not yet. ${near} is closer, and from there, ${s.last.slice(1)} could still get a better number.`
        : s.done.length === names.length
          ? 'All settled. The gate is 9 minutes away, and you also know it for every other room.'
          : `${s.last} is settled: ${minutes(s.far[s.last])}. Its neighbors have been checked. Which yellow room is the closest now?`
  },
  now: (s) => ({ settled: s.done.length, wrong: s.wrong }),
})

// One door with any price: when does the promise break?
type Settled = { price: number }
export const alSettled = bench<Settled>({
  start: () => ({ price: 2 }),
  above: (s) => [
    {
      slide: 'price',
      name: 'Minutes from B to A',
      value: s.price,
      min: -6,
      max: 6,
      show: String(s.price).replace('-', '−'),
    },
  ],
  act: (_, __, value) => ({ price: Number(value) }),
  scene: ({ price }) => {
    const wrong = 7 + price < 4
    return {
      parts: [
        {
          kind: 'web',
          high: 200,
          nodes: [
            { id: 'Start', text: 'Start', x: 0, y: 1, sub: '0', tone: 'good' },
            { id: 'A', text: 'A', x: 1.4, y: 0, sub: 'settled at 4', tone: wrong ? 'bad' : 'good' },
            { id: 'B', text: 'B', x: 1.4, y: 2, sub: 'settled at 7', tone: 'good' },
            { id: 'Exit', text: 'Exit', x: 2.8, y: 1, sub: 'says 7', tone: wrong ? 'bad' : 'good' },
          ],
          ways: [
            { from: 'Start', to: 'A', text: '4', one: true },
            { from: 'Start', to: 'B', text: '7', one: true },
            {
              from: 'B',
              to: 'A',
              text: String(price).replace('-', '−'),
              one: true,
              tone: wrong ? 'bad' : price < 0 ? 'hot' : undefined,
            },
            { from: 'A', to: 'Exit', text: '3', one: true },
          ],
        },
      ],
      note: 'The program settles A first, because 4 is less than 7',
    }
  },
  facts: ({ price }) => [
    ['The program says', '7 minutes'],
    ['Really', minutes(Math.min(7, 10 + price))],
  ],
  say: ({ price }) =>
    7 + price < 4
      ? `Through B, you’d be at A after ${7 + price} ${7 + price === 1 ? 'minute' : 'minutes'}. But A was settled long ago, and nobody looks again. The answer is wrong.`
      : price < 0
        ? `The door gives ${minutes(-price)} back, and it’s still not enough to beat the 4. That’s luck, not a guarantee.`
        : `Through B, it’d take ${7 + price} minutes to A. A detour that starts later can only get longer.`,
  now: ({ price }) => ({ wrong: 7 + price < 4 ? 1 : 0, price }),
})

// Look at all arrows, again and again
type Rounds = { circle: boolean }
const spots: Record<string, [number, number]> = {
  A: [0, 1],
  B: [1, 0],
  C: [1, 2],
  D: [2, 0],
  E: [2, 2],
  F: [3, 1],
}
export const arrows: Door[] = [
  ['E', 'F', 3],
  ['D', 'F', 6],
  ['C', 'E', 4],
  ['B', 'D', 2],
  ['D', 'C', -5],
  ['A', 'B', 4],
  ['A', 'C', 5],
]
const sign = (n: number) => String(n).replace('-', '−')
export const alRounds = film<Rounds>({
  start: () => ({ circle: false }),
  above: (s) => [{ turn: 'circle', name: 'Add an arrow from C to B for 2', on: s.circle }],
  act: (s) => ({ circle: !s.circle }),
  shots: ({ circle }) => {
    const list: Door[] = circle ? [...arrows, ['C', 'B', 2]] : arrows,
      far: Record<string, number> = { A: 0 },
      all: Shot[] = []
    let found = 0,
      round = 0
    const shot = (line: string, hit?: Door, changed = '') =>
      all.push({
        parts: [
          {
            kind: 'web',
            high: 210,
            nodes: Object.entries(spots).map(([id, [x, y]]) => ({
              id,
              text: id,
              x,
              y,
              sub: id in far ? sign(far[id]) : '?',
              tone: (id === changed ? 'hot' : id in far ? 'new' : undefined) as Tone | undefined,
            })),
            ways: list.map((d) => ({
              from: d[0],
              to: d[1],
              text: sign(d[2]),
              one: true,
              tone: (d === hit
                ? 'hot'
                : found && ['BD', 'DC', 'CB'].includes(d[0] + d[1])
                  ? 'bad'
                  : undefined) as Tone | undefined,
            })),
          },
        ],
        note: 'Under each letter: the best number so far',
        say: line,
        facts: [
          ['Round', round],
          ['A to F', 'F' in far ? sign(far.F) : '?'],
        ],
        now: { circle: found },
      })
    shot(
      'Only A has a number. Go through all arrows, in any order, and see if one makes something better.',
    )
    for (round = 1; round <= 6; round++) {
      let better = 0
      for (const d of list) {
        const [a, b, n] = d
        if (!(a in far) || far[a] + n >= (far[b] ?? Infinity)) continue
        const old = far[b]
        far[b] = far[a] + n
        better++
        if (round === 6) continue
        shot(
          old === undefined
            ? `Round ${round}: ${b} gets ${sign(far[b])}, by way of ${a}.`
            : `Round ${round}: ${b} gets better, from ${sign(old)} to ${sign(far[b])}, by way of ${a}.`,
          d,
          b,
        )
      }
      if (!better) {
        shot(`Round ${round}: nothing got better. So nothing ever will, and you can stop.`)
        break
      }
      if (round === 6) {
        found = 1
        shot(
          'Six places, and something still gets better in round 6. That’s only possible if a circle pays you each time you walk around it.',
        )
      }
    }
    return all
  },
  pace: 420,
})

// From everywhere to everywhere
type Change = { open: string[]; table: number[][] }
const none = 99
const first = () => names.map((a) => names.map((b) => (a === b ? 0 : (between(a, b) ?? none))))
export const alChange = bench<Change>({
  start: () => ({ open: [], table: first() }),
  tap: (s, what) => (names.includes(what) && !s.open.includes(what) ? `Change in ${what}` : undefined),
  act: (s, _, value) => {
    const k = names.indexOf(String(value))
    return {
      open: [...s.open, String(value)],
      table: s.table.map((row) => row.map((n, b) => Math.min(n, row[k] + s.table[k][b]))),
    }
  },
  scene: (s) => {
    const last = s.open.at(-1)
    const before = s.open.slice(0, -1).reduce((t, name) => {
      const k = names.indexOf(name)
      return t.map((row) => row.map((n, b) => Math.min(n, row[k] + t[k][b])))
    }, first())
    return {
      parts: [
        house(
          (n) => ({ tone: n === last ? 'hot' : s.open.includes(n) ? 'good' : undefined }),
          () => ({}),
          200,
        ),
        {
          kind: 'grid',
          heads: names.map((n) => n[0]),
          sides: names.map((n) => n[0]),
          rows: s.table.map((row, a) =>
            row.map((n, b) => ({
              text: n >= none ? '–' : String(n),
              tone: (a === b
                ? 'soft'
                : last && n < before[a][b]
                  ? 'hot'
                  : n >= none
                    ? 'empty'
                    : undefined) as Tone | undefined,
            })),
          ),
        } as Part,
      ],
      note: 'Tap a room, and everybody may change there. Yellow numbers just got better',
    }
  },
  facts: (s) => [
    ['Places to change', s.open.length],
    ['Stage to Gate', s.table[0][6] >= none ? '–' : s.table[0][6] + ' min'],
  ],
  say: (s) => {
    const n = s.table[0][6]
    return !s.open.length
      ? 'The table only knows single doors so far. A dash means: no direct door.'
      : s.open.length === names.length
        ? 'All rooms are open. Now every number in the table is the quickest way, for all 49 pairs.'
        : n <= 9
          ? `Stage to Gate in 9 minutes, with ${s.open.length} places to change. Which order you took doesn’t matter.`
          : `Now everybody may change in ${s.open.join(', ')}. For each pair, the table asks once: is it quicker through ${s.open.at(-1)}?`
  },
  now: (s) => ({ opened: s.open.length, best: s.table[0][6] }),
})

// Search with a sense of direction
type Nose = { nose: string }
export const park = [
  '.............',
  '.............',
  '.............',
  '...###.......',
  '.....#....#..',
  '.....#....#..',
  '.....#....#..',
  '..........#..',
  '..........#..',
]
const from = [4, 1],
  goal = [4, 11]
export const alNose = film<Nose>({
  start: () => ({ nose: '0' }),
  above: (s) => [
    {
      pick: 'nose',
      name: 'Which place comes next?',
      value: s.nose,
      options: [
        ['0', 'steps so far'],
        ['1', 'steps so far + distance left'],
        ['9', 'only the distance left'],
      ],
    },
  ],
  shots: ({ nose }) => {
    const left = (r: number, c: number) => Math.abs(r - goal[0]) + Math.abs(c - goal[1])
    const key = (r: number, c: number) => `${r},${c}`
    const g = new Map([[key(from[0], from[1]), 0]]),
      came = new Map<string, string>(),
      done: string[] = [],
      wait: [number, number, number, number, number][] = [[0, 0, 0, from[0], from[1]]],
      all: Shot[] = []
    let age = 0
    const shot = (line: string, way: string[] = []) =>
      all.push({
        parts: [
          {
            kind: 'grid',
            rows: park.map((row, r) =>
              [...row].map((c, k) => {
                const id = key(r, k)
                return {
                  text: r === from[0] && k === from[1] ? 'A' : r === goal[0] && k === goal[1] ? 'B' : '',
                  tone: (c === '#'
                    ? 'off'
                    : way.includes(id)
                      ? 'good'
                      : done.includes(id)
                        ? 'hot'
                        : g.has(id)
                          ? 'soft'
                          : 'empty') as Tone,
                }
              }),
            ),
          } as Part,
        ],
        say: line,
        facts: [
          ['Places entered', done.length],
          ['Length of the way', way.length ? way.length - 1 : '–'],
        ],
        now: { entered: done.length, long: way.length ? way.length - 1 : 99 },
      })
    shot('You’re at A, you want to get to B, and there are walls in between.')
    while (wait.length) {
      wait.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])
      const [, , , r, c] = wait.shift()!
      const id = key(r, c)
      if (done.includes(id)) continue
      done.push(id)
      if (r === goal[0] && c === goal[1]) break
      for (const [a, b] of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ]) {
        const y = r + a,
          x = c + b
        if (park[y]?.[x] !== '.') continue
        const n = g.get(id)! + 1,
          k = key(y, x)
        if (n >= (g.get(k) ?? 999)) continue
        g.set(k, n)
        came.set(k, id)
        const h = left(y, x)
        wait.push([nose === '9' ? h : n + Number(nose) * h, nose === '0' ? 0 : h, age++, y, x])
      }
      if (done.length % 4 === 0)
        shot(
          nose === '0'
            ? 'The search spreads in every direction, also away from B.'
            : nose === '1'
              ? 'Places that lie in the right direction come first.'
              : 'Straight toward B, whatever it costs.',
        )
    }
    const way: string[] = []
    for (let at: string | undefined = key(goal[0], goal[1]); at; at = came.get(at)) way.push(at)
    const n = way.length - 1
    shot(
      nose === '0'
        ? `Found: ${n} steps, after entering ${done.length} places. It’s a shortest way, but the search looked nearly everywhere.`
        : nose === '1'
          ? `Found: ${n} steps, after entering only ${done.length} places. It’s still a shortest way.`
          : `Found: ${n} steps, after entering ${done.length} places. Quick, but the way is longer than it has to be.`,
      way,
    )
    return all
  },
  pace: 260,
})

// Who can get back?
type Back = { ways: [string, string][]; from: string; changes: number }
const town: Record<string, [number, number]> = {
  A: [0, 0],
  B: [0, 2],
  C: [1, 1.2],
  D: [2, 1.2],
  E: [3, 0.6],
  F: [2.9, 2],
  G: [4, 2],
  H: [4.7, 1],
  I: [4, 0],
}
const squares = Object.keys(town)
const reach = (ways: [string, string][], start: string) => {
  const line = [start]
  for (const n of line) for (const [a, b] of ways) if (a === n && !line.includes(b)) line.push(b)
  return line
}
const groups = (ways: [string, string][]) => {
  const all = new Map(squares.map((n) => [n, reach(ways, n)])),
    out: string[][] = []
  for (const n of squares)
    if (!out.some((g) => g.includes(n)))
      out.push(squares.filter((m) => all.get(n)!.includes(m) && all.get(m)!.includes(n)))
  return out
}
const paints: (Tone | undefined)[] = [
  'hot',
  'new',
  undefined,
  'bad',
  'soft',
  'hot',
  'new',
  undefined,
  'bad',
]
export const alBack = bench<Back>({
  start: () => ({
    ways: ['AB', 'BC', 'CA', 'CD', 'DE', 'EF', 'FD', 'FG', 'GH', 'HI', 'IG'].map(
      (w) => [w[0], w[1]] as [string, string],
    ),
    from: '',
    changes: 0,
  }),
  tap: (s, what) =>
    !(what in town)
      ? undefined
      : !s.from
        ? `Start at ${what}`
        : s.from === what
          ? `Not ${what} after all`
          : s.ways.some(([a, b]) => a === s.from && b === what)
            ? `Close ${s.from} to ${what}`
            : `Open ${s.from} to ${what}`,
  act: (s, _, value) => {
    const to = String(value)
    if (!s.from) return { ...s, from: to }
    if (s.from === to) return { ...s, from: '' }
    const has = s.ways.some(([a, b]) => a === s.from && b === to)
    return {
      ways: has ? s.ways.filter(([a, b]) => !(a === s.from && b === to)) : [...s.ways, [s.from, to]],
      from: '',
      changes: s.changes + 1,
    }
  },
  scene: (s) => {
    const all = groups(s.ways)
    const of = (n: string) => all.findIndex((g) => g.includes(n))
    return {
      parts: [
        {
          kind: 'web',
          high: 220,
          nodes: squares.map((n) => ({
            id: n,
            text: n === s.from ? n + '?' : n,
            x: town[n][0],
            y: town[n][1],
            tone: paints[of(n)],
          })),
          ways: s.ways.map(([a, b]) => ({
            from: a,
            to: b,
            one: true,
            tone: (of(a) === of(b) ? undefined : 'hot') as Tone | undefined,
          })),
        },
      ],
      note: 'Same color: you can get there and back. Tap two squares to open or close a street from the first to the second',
    }
  },
  facts: (s) => [
    ['Groups', groups(s.ways).length],
    ['Changes', s.changes],
  ],
  say: (s) => {
    const all = groups(s.ways)
    return s.from
      ? `From ${s.from} to where?`
      : all.length === 1
        ? 'One group! From every square, you can get to every other one, and back.'
        : `${all.length} groups: ${all.map((g) => g.join('')).join(', ')}. The yellow streets lead from one group to another, and there’s no way back.`
  },
  now: (s) => ({ groups: s.from ? 9 : groups(s.ways).length, changes: s.changes }),
})

// How wide may the piano be?
type Wide = { wide: number }
export const width: Record<string, number> = {
  'Stage-Hall': 130,
  'Stage-Office': 150,
  'Office-Hall': 120,
  'Hall-Loft': 90,
  'Hall-Yard': 140,
  'Yard-Loft': 100,
  'Loft-Gate': 150,
  'Yard-Gate': 95,
  'Office-Cellar': 125,
  'Cellar-Gate': 115,
}
const fits = (w: number) => {
  const line = ['Stage']
  for (const n of line)
    for (const m of next(n))
      if (!line.includes(m) && (width[`${n}-${m}`] ?? width[`${m}-${n}`]) >= w) line.push(m)
  return line
}
export const alWide = bench<Wide>({
  start: () => ({ wide: 140 }),
  above: (s) => [
    {
      slide: 'wide',
      name: 'The piano is this wide',
      value: s.wide,
      min: 80,
      max: 160,
      step: 5,
      show: `${s.wide} cm`,
    },
  ],
  act: (_, __, value) => ({ wide: Number(value) }),
  scene: ({ wide }) => {
    const there = fits(wide)
    return {
      parts: [
        house(
          (n) => ({
            tone: n === 'Gate' && there.includes(n) ? 'hot' : there.includes(n) ? 'good' : undefined,
          }),
          ([a, b]) => ({
            text: String(width[`${a}-${b}`]),
            tone: width[`${a}-${b}`] >= wide ? 'good' : 'gone',
          }),
        ),
      ],
      note: 'The numbers are widths in centimeters. Green doors are wide enough',
    }
  },
  facts: ({ wide }) => [
    [
      'Doors that are wide enough',
      `${doors.filter(([a, b]) => width[`${a}-${b}`] >= wide).length} of 10`,
    ],
    ['Out through the gate?', fits(wide).includes('Gate') ? 'yes' : 'no'],
  ],
  say: ({ wide }) =>
    !fits(wide).includes('Gate')
      ? `With ${wide} cm, you’re stuck. The green doors don’t connect the stage with the gate.`
      : wide < 115
        ? 'It gets out. Could it be a little wider?'
        : 'Exactly 115 cm, through the office and the cellar. The quickest way, through hall, yard and loft, is narrower.',
  now: ({ wide }) => ({ out: fits(wide).includes('Gate') ? 1 : 0, wide }),
})
