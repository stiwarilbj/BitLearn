import { bench, film, plural, range, type Part, type Shot, type Tone } from '../kit.ts'

// Two jugs, and every position they can be in
type Jugs = { small: number; large: number; moves: number; been: string[] }
export const alJugs = bench<Jugs>({
  start: () => ({ small: 0, large: 0, moves: 0, been: ['0,0'] }),
  below: (s) => [
    { do: 'fill3', name: 'Fill the small one', off: s.small === 3 },
    { do: 'fill5', name: 'Fill the large one', off: s.large === 5 },
    { do: 'over5', name: 'Pour small into large', off: !s.small || s.large === 5 },
    { do: 'over3', name: 'Pour large into small', off: !s.large || s.small === 3 },
    { do: 'out3', name: 'Empty the small one', off: !s.small },
    { do: 'out5', name: 'Empty the large one', off: !s.large },
  ],
  act: (s, what) => {
    let { small, large } = s
    if (what === 'fill3') small = 3
    if (what === 'fill5') large = 5
    if (what === 'out3') small = 0
    if (what === 'out5') large = 0
    if (what === 'over5') {
      const n = Math.min(small, 5 - large)
      small -= n
      large += n
    }
    if (what === 'over3') {
      const n = Math.min(large, 3 - small)
      small += n
      large -= n
    }
    const key = `${small},${large}`
    return { small, large, moves: s.moves + 1, been: s.been.includes(key) ? s.been : [...s.been, key] }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'bars',
        top: 5,
        bars: [
          { name: 'Small jug, 3 liters', value: s.small, tone: 'new' },
          { name: 'Large jug, 5 liters', value: s.large, tone: 'hot' },
        ],
      },
      {
        kind: 'grid',
        heads: range(6).map((n) => `${n}`),
        sides: range(4).map((n) => `${n}`),
        rows: range(4).map((a) =>
          range(6).map((b) => ({
            text: a === s.small && b === s.large ? 'you' : '',
            tone: (a === s.small && b === s.large
              ? 'hot'
              : s.been.includes(`${a},${b}`)
                ? 'good'
                : 'empty') as Tone,
          })),
        ),
      } as Part,
    ],
    note: 'Each square is a position: down for the small jug, to the right for the large one',
  }),
  facts: (s) => [
    ['Moves', s.moves],
    ['Positions seen', s.been.length],
  ],
  say: (s) =>
    s.large === 4
      ? s.moves <= 6
        ? 'Exactly 4 liters, after 6 moves. Nobody can do it with fewer.'
        : `Exactly 4 liters, after ${s.moves} moves. It can be done with 6.`
      : s.been.length === 1
        ? 'Both jugs are empty. There are no marks on them, so you can only fill, empty and pour.'
        : `${s.small} in the small jug, ${s.large} in the large one. That’s one room, and each move is a door.`,
  now: (s) => ({ four: s.large === 4 ? 1 : 0, moves: s.moves }),
})

// The cellar of the theater
export const maze = [
  '...#.....',
  '.#.#.###.',
  '.#...#...',
  '.###.#.#.',
  '.....#.#.',
  '.#####.#.',
  '.....#.#.',
  '.###...#.',
  '...#.#...',
]
const ways: Record<string, [number, number]> = { '↑': [-1, 0], '→': [0, 1], '↓': [1, 0], '←': [0, -1] }
const open = (r: number, c: number) => maze[r]?.[c] === '.'
const roomId = (r: number, c: number) => `${r},${c}`
const next = (id: string, order = '↑→↓←') => {
  const [r, c] = id.split(',').map(Number)
  return [...order]
    .map((w) => [w, r + ways[w][0], c + ways[w][1]] as const)
    .filter(([, a, b]) => open(a, b))
    .map(([w, a, b]) => [roomId(a, b), w] as const)
}
const rings = (start: string) => {
  const far = new Map([[start, 0]]),
    from = new Map<string, string>(),
    line = [start]
  for (const room of line)
    for (const [n] of next(room))
      if (!far.has(n)) {
        far.set(n, far.get(room)! + 1)
        from.set(n, room)
        line.push(n)
      }
  return { far, from, line }
}
const cellar = (look: (id: string) => { text?: string; tone?: Tone }): Part =>
  ({
    kind: 'grid',
    rows: maze.map((row, r) =>
      [...row].map((c, k) =>
        c === '#' ? { text: '', tone: 'off' as Tone } : { text: '', ...look(roomId(r, k)) },
      ),
    ),
  }) as Part
const place = (id: string) => {
  const [r, c] = id.split(',').map(Number)
  return `row ${r + 1}, column ${c + 1}`
}
const isRoom = (what: string) => /^\d,\d$/.test(what) && open(Number(what[0]), Number(what[2]))

// In rings, like a ripple
type Ripple = { start: string }
export const alRipple = film<Ripple>({
  start: () => ({ start: '0,0' }),
  tap: (_, what) => (isRoom(what) ? `Start in ${place(what)}` : undefined),
  act: (_, __, value) => ({ start: String(value) }),
  shots: ({ start }) => {
    const { far } = rings(start),
      most = Math.max(...far.values())
    return range(most + 1).map((d): Shot => {
      const here = [...far.values()].filter((v) => v === d).length,
        seen = [...far.values()].filter((v) => v <= d).length
      return {
        parts: [
          cellar((id) =>
            far.get(id)! > d
              ? { tone: 'empty' }
              : { text: String(far.get(id)), tone: far.get(id) === d ? 'hot' : 'new' },
          ),
        ],
        note: 'Tap a room to start there',
        say:
          d === 0
            ? 'You stand in one room. How many doors away is everything else?'
            : d === most
              ? `The last ring. Every room is at most ${most} doors away from your start.`
              : `${plural(here, 'room')} ${here === 1 ? 'is' : 'are'} ${plural(d, 'door')} away. Their neighbors without a number are next.`,
        facts: [
          ['Ring', d],
          ['Rooms seen', seen + ' of ' + far.size],
        ],
        now: { rings: most },
      }
    })
  },
  pace: 330,
})

// Crumbs for the way back
type Crumbs = { to: string; note: string }
export const alCrumbs = bench<Crumbs>({
  start: () => ({ to: '2,4', note: 'far' }),
  above: (s) => [
    {
      pick: 'note',
      name: 'Each room knows',
      value: s.note,
      options: [
        ['far', 'how far it is'],
        ['from', 'where you came from'],
      ],
    },
  ],
  tap: (s, what) => (isRoom(what) && what !== s.to ? `Way to ${place(what)}` : undefined),
  act: (s, what, value) =>
    what === 'note' ? { ...s, note: String(value) } : { ...s, to: String(value) },
  scene: (s) => {
    const { far, from } = rings('0,0'),
      path = new Set<string>()
    for (let at: string | undefined = s.to; at; at = from.get(at)) path.add(at)
    return {
      parts: [
        cellar((id) => ({
          text:
            id === '0,0'
              ? 'start'
              : s.note === 'far'
                ? String(far.get(id))
                : next(id).find(([n]) => n === from.get(id))![1],
          tone: id === s.to ? 'hot' : path.has(id) ? 'good' : undefined,
        })),
      ],
      note:
        s.note === 'from'
          ? 'Each arrow points to the room you came from'
          : 'Each number says how many doors it takes from the start',
    }
  },
  facts: (s) => [['Doors', rings('0,0').far.get(s.to)!]],
  say: (s) => {
    const n = rings('0,0').far.get(s.to)!
    return n === 0
      ? 'You’re there already.'
      : s.note === 'from'
        ? `Follow the arrows back to the start, and you have the way, in ${plural(n, 'step')}. There’s no shorter one.`
        : `${plural(n, 'door')}. To find the way, go to a neighbor with ${n - 1}, then to one with ${n > 1 ? n - 2 : 0}, and so on.`
  },
  now: (s) => ({ doors: rings('0,0').far.get(s.to)!, arrows: s.note === 'from' ? 1 : 0 }),
})

// Deep into the cellar
type Deep = { how: string }
const exit = '8,8'
export const alDeep = film<Deep>({
  start: () => ({ how: 'rings' }),
  above: (s) => [
    {
      pick: 'how',
      name: 'How do you look for the exit?',
      value: s.how,
      options: [
        ['rings', 'in rings'],
        ['→↓←↑', 'deep, right first'],
        ['↓←↑→', 'deep, down first'],
        ['←↑→↓', 'deep, left first'],
      ],
    },
  ],
  shots: ({ how }) => {
    const all: Shot[] = [],
      seen: string[] = [],
      given = new Set<string>()
    let path: string[] = []
    const shot = (line: string, now = '', end = false) =>
      all.push({
        parts: [
          cellar((id) =>
            id === now
              ? { tone: 'hot', text: id === exit ? 'exit' : '' }
              : {
                  text: id === exit ? 'exit' : '',
                  tone: path.includes(id)
                    ? 'good'
                    : given.has(id)
                      ? 'bad'
                      : seen.includes(id)
                        ? 'new'
                        : id === exit
                          ? undefined
                          : 'empty',
                },
          ),
        ],
        say: line,
        facts: [
          ['Rooms entered', seen.length],
          [how === 'rings' ? 'Shortest way' : 'Length of this way', end ? path.length - 1 : '–'],
        ],
        now: { entered: seen.length },
      })
    if (how === 'rings') {
      const { far, from, line } = rings('0,0'),
        stop = line.indexOf(exit)
      for (let d = 0; d <= far.get(exit)!; d++) {
        line.forEach((id, i) => far.get(id) === d && i <= stop && seen.push(id))
        if (d % 2 === 0 && d < far.get(exit)!)
          shot(
            d
              ? `Everything up to ${d} doors away has been entered.`
              : 'All rooms one door away, then two, then three.',
          )
      }
      for (let at: string | undefined = exit; at; at = from.get(at)) path.push(at)
      shot(
        `Found, after entering ${seen.length} rooms. And it’s certain that no way is shorter than ${path.length - 1} doors.`,
        exit,
        true,
      )
      return all
    }
    const go = (id: string): boolean => {
      seen.push(id)
      path = [...path, id]
      shot(
        id === exit
          ? `Found, after entering ${seen.length} rooms. This way has ${path.length - 1} doors. The shortest one has 16.`
          : 'Deeper. The green rooms are the way back.',
        id,
        id === exit,
      )
      if (id === exit) return true
      for (const [n] of next(id, how)) if (!seen.includes(n) && go(n)) return true
      given.add(id)
      path = path.slice(0, -1)
      if (given.size % 3 === 1)
        shot('A dead end. Go back to the last room with another door.', path.at(-1))
      return false
    }
    go('0,0')
    return all
  },
  pace: 150,
})

// In and out: two times for every room
type Times = { door: boolean }
const halls: Record<string, [number, number]> = {
  A: [0, 1],
  B: [1, 0],
  C: [1, 2],
  D: [2, 0],
  E: [2, 1],
  F: [2, 2],
  G: [3, 0],
}
const stairs: [string, string][] = [
  ['A', 'B'],
  ['A', 'C'],
  ['B', 'D'],
  ['B', 'E'],
  ['C', 'E'],
  ['C', 'F'],
  ['D', 'G'],
]
export const alTimes = film<Times>({
  start: () => ({ door: false }),
  above: (s) => [{ turn: 'door', name: 'Add a secret door from E back to A', on: s.door }],
  act: (s) => ({ door: !s.door }),
  shots: ({ door: secret }) => {
    const doors = secret ? [...stairs, ['E', 'A'] as [string, string]] : stairs,
      inn = new Map<string, number>(),
      out = new Map<string, number>(),
      all: Shot[] = []
    let time = 0,
      cycle = 0
    const shot = (line: string, now = '', door = '') =>
      all.push({
        parts: [
          {
            kind: 'web',
            high: 190,
            nodes: Object.entries(halls).map(([id, [x, y]]) => ({
              id,
              text: id,
              x,
              y,
              tone: (id === now ? 'hot' : out.has(id) ? 'good' : inn.has(id) ? 'new' : undefined) as
                Tone | undefined,
            })),
            ways: doors.map(([a, b]) => ({
              from: a,
              to: b,
              one: true,
              tone: (door === a + b ? (cycle ? 'bad' : 'hot') : undefined) as Tone | undefined,
            })),
          },
          {
            kind: 'spans',
            to: 14,
            unit: 'steps',
            rows: Object.keys(halls).map((id) => ({
              name: id,
              bars: inn.has(id)
                ? [
                    {
                      id,
                      from: inn.get(id)! - 1,
                      to: out.get(id) ?? Math.max(time, inn.get(id)! - 0.5),
                      tone: (out.has(id) ? 'good' : 'new') as Tone,
                    },
                  ]
                : [],
            })),
          },
        ],
        say: line,
        facts: [
          ['Steps', time],
          ['Circle found', cycle ? 'yes' : 'no'],
        ],
        now: { cycle },
      })
    shot('Write down when you enter a room, and when you’re done with everything behind it.')
    const go = (id: string) => {
      inn.set(id, ++time)
      shot(`Step ${time}: into ${id}.`, id)
      for (const [a, b] of doors) {
        if (a !== id) continue
        if (!inn.has(b)) go(b)
        else if (out.has(b))
          shot(
            `${id} also leads to ${b}. But ${b} is finished already, so there’s nothing to do.`,
            id,
            a + b,
          )
        else {
          cycle = 1
          shot(`${id} leads to ${b}, and ${b} is still open. So you’re standing in a circle!`, id, a + b)
        }
      }
      out.set(id, ++time)
      shot(`Step ${time}: out of ${id}. Everything behind it has been seen.`, id)
    }
    go('A')
    shot(
      cycle
        ? 'Done. There was a door into a room that was still open, and that’s always a circle.'
        : 'Done. Look at the bars: each one lies completely inside another or completely next to it.',
    )
    return all
  },
  pace: 420,
})

// Two costumes are enough, or are they?
type Two = { doors: [string, string][]; from: string; changes: number }
const guests: Record<string, [number, number]> = {
  Ana: [0, 0],
  Ben: [1.4, 0],
  Ines: [2.4, 0.9],
  Oskar: [1.9, 2],
  Pia: [0.4, 2],
  Timo: [0.7, 1],
  Zoe: [3, 2],
}
const sameDoor = (a: [string, string], b: [string, string]) =>
  (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0])
const dress = (doors: [string, string][]) => {
  const color = new Map<string, number>()
  for (const first of Object.keys(guests)) {
    if (color.has(first)) continue
    color.set(first, 0)
    const line = [first]
    for (const g of line)
      for (const d of doors) {
        const other = d[0] === g ? d[1] : d[1] === g ? d[0] : ''
        if (other && !color.has(other)) {
          color.set(other, 1 - color.get(g)!)
          line.push(other)
        }
      }
  }
  return { color, clash: doors.filter(([a, b]) => color.get(a) === color.get(b)) }
}
export const alTwo = bench<Two>({
  start: () => ({
    doors: [
      ['Ana', 'Ben'],
      ['Ben', 'Ines'],
      ['Ines', 'Oskar'],
      ['Oskar', 'Pia'],
      ['Pia', 'Ana'],
      ['Ana', 'Timo'],
      ['Timo', 'Ben'],
      ['Ines', 'Zoe'],
    ],
    from: '',
    changes: 0,
  }),
  tap: (s, what) =>
    !(what in guests)
      ? undefined
      : !s.from
        ? `Take ${what}`
        : s.from === what
          ? `Not ${what} after all`
          : s.doors.some((d) => sameDoor(d, [s.from, what]))
            ? `Keep ${what} away from ${s.from}`
            : `Put ${what} next to ${s.from}`,
  act: (s, _, value) => {
    const to = String(value)
    if (!s.from) return { ...s, from: to }
    if (s.from === to) return { ...s, from: '' }
    const has = s.doors.some((d) => sameDoor(d, [s.from, to]))
    return {
      doors: has ? s.doors.filter((d) => !sameDoor(d, [s.from, to])) : [...s.doors, [s.from, to]],
      from: '',
      changes: s.changes + 1,
    }
  },
  scene: (s) => {
    const { color, clash } = dress(s.doors)
    return {
      parts: [
        {
          kind: 'web',
          high: 230,
          nodes: Object.entries(guests).map(([id, [x, y]]) => ({
            id,
            text: id,
            x,
            y,
            sub: id === s.from ? 'and …?' : undefined,
            tone: color.get(id) ? 'new' : 'hot',
          })),
          ways: s.doors.map((d) => ({
            from: d[0],
            to: d[1],
            tone: clash.some((c) => sameDoor(c, d)) ? 'bad' : undefined,
          })),
        },
      ],
      note: 'A line means: these two stand next to each other. Tap one person and then another to add or remove a line',
    }
  },
  facts: (s) => [
    ['Same costume side by side', dress(s.doors).clash.length],
    ['Changes', s.changes],
  ],
  say: (s) => {
    const { clash } = dress(s.doors)
    return s.from
      ? `${s.from}, and who else?`
      : clash.length
        ? `${clash[0][0]} and ${clash[0][1]} wear the same costume side by side. There’s a circle with an odd number of people, and no other coloring would help.`
        : s.changes
          ? 'Two costumes are enough now. Every circle that’s left has an even number of people.'
          : 'Two costumes are enough.'
  },
  now: (s) => ({ clash: s.from ? 9 : dress(s.doors).clash.length, changes: s.changes }),
})

// What has to come first
type First = { on: string[]; rounds: number; knot: boolean }
export const clothes: Record<string, [x: number, y: number, needs: string[]]> = {
  shirt: [0, 0, []],
  trousers: [0, 1, []],
  socks: [0, 2, []],
  vest: [1, 0, ['shirt']],
  belt: [1, 1, ['trousers']],
  boots: [1, 2, ['socks', 'trousers']],
  coat: [2, 0.5, ['vest', 'belt']],
  gloves: [3, 0.5, ['coat']],
}
const needs = (s: First, c: string) =>
  [...clothes[c][2], ...(s.knot && c === 'trousers' ? ['boots'] : [])].filter((n) => !s.on.includes(n))
const ready = (s: First) => Object.keys(clothes).filter((c) => !s.on.includes(c) && !needs(s, c).length)
export const alDress = bench<First>({
  start: () => ({ on: [], rounds: 0, knot: false }),
  above: (s) => [{ turn: 'knot', name: 'Somebody adds: boots before trousers', on: s.knot }],
  below: (s) => [
    { do: 'all', name: 'Put on everything that’s ready', main: true, off: !ready(s).length },
  ],
  tap: (s, what) => (ready(s).includes(what) ? `Put on the ${what}` : undefined),
  act: (s, what, value) =>
    what === 'knot'
      ? { on: [], rounds: 0, knot: !s.knot }
      : what === 'all'
        ? { ...s, on: [...s.on, ...ready(s)], rounds: s.rounds + 1 }
        : { ...s, on: [...s.on, String(value)], rounds: s.rounds + 1 },
  scene: (s) => ({
    parts: [
      {
        kind: 'web',
        high: 220,
        nodes: Object.entries(clothes).map(([id, [x, y]]) => ({
          id,
          text: id,
          x,
          y,
          sub: s.on.includes(id) ? String(s.on.indexOf(id) + 1) : `waits for ${needs(s, id).length}`,
          tone: (s.on.includes(id) ? 'good' : needs(s, id).length ? undefined : 'hot') as
            Tone | undefined,
        })),
        ways: [
          ...Object.entries(clothes).flatMap(([id, [, , from]]) =>
            from.map((f) => ({
              from: f,
              to: id,
              one: true,
              tone: (s.on.includes(f) ? 'good' : undefined) as Tone | undefined,
            })),
          ),
          ...(s.knot ? [{ from: 'boots', to: 'trousers', one: true, tone: 'bad' as Tone }] : []),
        ],
      },
    ],
    note: 'Yellow ones wait for nothing. Tap one, or take all of them at once',
  }),
  facts: (s) => [
    ['On', s.on.length + ' of 8'],
    ['Rounds', s.rounds],
  ],
  say: (s) =>
    s.on.length === 8
      ? s.rounds <= 4
        ? 'Dressed in 4 rounds. Shirt, vest, coat and gloves have to wait for each other, so no number of helpers could do it in 3.'
        : `Dressed in ${s.rounds} rounds, and nothing had to come off again.`
      : !ready(s).length
        ? 'Stuck. The boots wait for the trousers, and the trousers wait for the boots. In a circle, nobody can be first.'
        : s.on.length
          ? `${s.on.at(-1)![0].toUpperCase() + s.on.at(-1)!.slice(1)}: on. What waited for it has one less to wait for now.`
          : 'An arrow means: this one first. Everything that waits for 0 others can go on right away.',
  now: (s) => ({ done: s.on.length === 8 ? 1 : 0, rounds: s.rounds }),
})

// From both ends
type Both = { from: string }
const yardWide = 23,
  yardHigh = 17
const here = [8, 6],
  there = [8, 16]
export const hedge = (r: number, c: number) => (c === 4 && r > 11) || (c === 18 && r < 5)
const spread = (from: number[]) => {
  const far = new Map([[from.join(), 0]]),
    line = [from]
  for (const [r, c] of line)
    for (const [a, b] of Object.values(ways)) {
      const t = [r + a, c + b],
        k = t.join()
      if (
        t[0] < 0 ||
        t[1] < 0 ||
        t[0] >= yardHigh ||
        t[1] >= yardWide ||
        hedge(t[0], t[1]) ||
        far.has(k)
      )
        continue
      far.set(k, far.get([r, c].join())! + 1)
      line.push(t)
    }
  return far
}
const a0 = spread(here),
  b0 = spread(there)
export const alBoth = film<Both>({
  start: () => ({ from: 'one' }),
  above: (s) => [
    {
      pick: 'from',
      name: 'Who’s looking?',
      value: s.from,
      options: [
        ['one', 'only you'],
        ['both', 'you and your friend'],
      ],
    },
  ],
  shots: ({ from }) => {
    const all: Shot[] = [],
      total = a0.get(there.join())!
    for (let d = 0; ; d++) {
      const mine = from === 'one' ? d : Math.ceil(d / 2),
        yours = from === 'one' ? 0 : Math.floor(d / 2)
      const A = [...a0].filter(([, v]) => v <= mine).map(([k]) => k),
        B = new Set([...b0].filter(([, v]) => v <= yours).map(([k]) => k))
      const met = A.find((k) => B.has(k)),
        seen = new Set([...A, ...B]).size,
        mineSet = new Set(A)
      all.push({
        parts: [
          {
            kind: 'grid',
            rows: range(yardHigh).map((r) =>
              range(yardWide).map((c) => {
                const k = [r, c].join()
                return {
                  text: k === here.join() ? 'A' : k === there.join() ? 'B' : '',
                  tone: (hedge(r, c)
                    ? 'off'
                    : mineSet.has(k) && B.has(k)
                      ? 'bad'
                      : mineSet.has(k)
                        ? 'hot'
                        : B.has(k)
                          ? 'new'
                          : 'empty') as Tone,
                }
              }),
            ),
          } as Part,
        ],
        say: met
          ? `They’ve met. ${seen} places seen, and the way has ${total} steps.`
          : d === 0
            ? 'A yard with hedges. You’re at A, and your friend is at B.'
            : from === 'one'
              ? `Everything up to ${plural(mine, 'step')} from A.`
              : `${plural(mine, 'step')} from A, and ${plural(yours, 'step')} from B.`,
        facts: [
          ['Places seen', seen],
          ['Steps', d],
        ],
        now: { seen },
      })
      if (met) break
    }
    return all
  },
  pace: 420,
})
