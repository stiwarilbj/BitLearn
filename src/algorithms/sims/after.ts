import { bench, film, plural, range, type Part, type Shot, type Tone } from '../kit.ts'

// Two fingers, and a table with every pair
const list = [1, 4, 6, 9, 13, 16, 18, 23]
const wish = 25
type Ends = { left: number; right: number; looks: number; out: string[] }
export const alEnds = bench<Ends>({
  start: () => ({ left: 0, right: 7, looks: 1, out: [] }),
  below: (s) => {
    const over = s.left >= s.right || list[s.left] + list[s.right] === wish
    return [
      { do: 'left', name: 'Left finger to the right', off: over },
      { do: 'right', name: 'Right finger to the left', off: over },
    ]
  },
  act: (s, what) => {
    const left = s.left + (what === 'left' ? 1 : 0),
      right = s.right - (what === 'right' ? 1 : 0)
    return { left, right, looks: s.looks + (left < right ? 1 : 0), out: s.out }
  },
  scene: (s) => {
    const found = list[s.left] + list[s.right] === wish && s.left < s.right
    return {
      parts: [
        {
          kind: 'row',
          cards: true,
          from: false,
          cells: list.map((c, i) => ({
            text: String(c),
            tone: (i === s.left || i === s.right
              ? found
                ? 'good'
                : 'hot'
              : i < s.left || i > s.right
                ? 'soft'
                : undefined) as Tone | undefined,
          })),
          marks:
            s.left < s.right
              ? [
                  [s.left, 'left'],
                  [s.right, 'right'],
                ]
              : [],
        },
        {
          kind: 'grid',
          heads: list.map(String),
          sides: list.map(String),
          rows: list.map((a, r) =>
            list.map((b, c) => ({
              text: c > r ? String(a + b) : '',
              tone: (c <= r
                ? 'empty'
                : r === s.left && c === s.right
                  ? found
                    ? 'good'
                    : 'hot'
                  : r < s.left || c > s.right
                    ? 'gone'
                    : undefined) as Tone | undefined,
            })),
          ),
        } as Part,
      ],
      note: 'All 28 pairs with their sums. Faded ones are ruled out',
    }
  },
  facts: (s) => [
    ['Sum', s.left < s.right ? list[s.left] + list[s.right] : '–'],
    ['Wanted', wish],
    ['Looks', s.looks],
  ],
  say: (s) => {
    if (s.left >= s.right)
      return 'The fingers have met, and the pair is lost. Somewhere, you ruled out the wrong ones. Start over and look at each sum.'
    const a = list[s.left],
      b = list[s.right],
      sum = a + b
    return sum === wish
      ? `${a} + ${b} = ${wish}. Found with ${s.looks} looks, out of 28 pairs.`
      : sum < wish
        ? `${a} + ${b} = ${sum}. That’s too little, and the ${b} is the largest partner that’s left for the ${a}.`
        : `${a} + ${b} = ${sum}. That’s too much, and the ${a} is the smallest partner that’s left for the ${b}.`
  },
  now: (s) => ({
    found: s.left < s.right && list[s.left] + list[s.right] === wish ? 1 : 0,
    looks: s.looks,
  }),
})

// Neighbors know it all
type Near = { sorted: boolean }
export const times = [47, 12, 83, 30, 65, 8, 91, 54, 24, 76, 39, 70]
export const alNear = film<Near>({
  start: () => ({ sorted: false }),
  above: (s) => [{ turn: 'sorted', name: 'Put them in order first', on: s.sorted }],
  act: (s) => ({ sorted: !s.sorted }),
  shots: ({ sorted }) => {
    const a = sorted ? [...times].sort((x, y) => x - y) : times,
      all: Shot[] = []
    let looks = 0,
      best = 99,
      pair: number[] = []
    const shot = (line: string, hot: number[] = [], card = -1) =>
      all.push({
        parts: [
          {
            kind: 'row',
            from: false,
            wide: 12,
            cells: a.map((v, i) => ({
              text: String(v),
              id: 'n' + v,
              tone: (i === card
                ? 'hot'
                : hot.includes(i)
                  ? 'new'
                  : pair.includes(v) && card < 0 && looks
                    ? 'good'
                    : undefined) as Tone | undefined,
            })),
          },
        ],
        say: line,
        facts: [
          ['Looks', looks],
          ['Closest so far', best < 99 ? best : '–'],
        ],
        now: { looks, best },
      })
    shot(
      sorted
        ? 'Twelve numbers, in order. Each one only has to ask the neighbor on its left.'
        : 'Twelve numbers in any order. Each one has to ask everybody on its left.',
    )
    for (let i = 1; i < a.length; i++) {
      const from = sorted ? i - 1 : 0
      for (let k = from; k < i; k++) {
        looks++
        const gap = Math.abs(a[i] - a[k])
        if (gap < best) [best, pair] = [gap, [a[i], a[k]]]
      }
      shot(
        `The ${a[i]} asks ${i - from === 1 ? `the ${a[from]}` : `all ${i} before it`}. The closest two so far are ${best} apart.`,
        range(i - from).map((k) => from + k),
        i,
      )
    }
    shot(`${Math.min(...pair)} and ${Math.max(...pair)} are the closest. That took ${looks} looks.`)
    return all
  },
  pace: 480,
})

// Who's on stage right now?
export const acts: [name: string, from: number, to: number][] = [
  ['Ana', 0, 5],
  ['Ben', 3, 9],
  ['Ines', 4, 7],
  ['Oskar', 6, 14],
  ['Pia', 8, 14],
  ['Timo', 10, 17],
  ['Vesna', 11, 16],
  ['Zoe', 13, 20],
]
const onStage = (t: number) => acts.filter(([, a, b]) => a <= t && t < b)
type Stage = { time: number }
const minute = (t: number) => `${18 + Math.floor(t / 4)}:${String((t % 4) * 15).padStart(2, '0')}`
export const alStage = bench<Stage>({
  start: () => ({ time: 1 }),
  above: (s) => [
    { slide: 'time', name: 'Time', value: s.time, min: 0, max: 20, step: 1, show: minute(s.time) },
  ],
  act: (_, __, value) => ({ time: Number(value) }),
  scene: (s) => ({
    parts: [
      {
        kind: 'spans',
        to: 20,
        ticks: range(6).map((i) => [i * 4, `${18 + i}:00`]),
        line: s.time,
        rows: acts.map(([name, a, b]) => ({
          name,
          bars: [
            {
              id: name,
              from: a,
              to: b,
              tone: (a <= s.time && s.time < b ? 'hot' : b <= s.time ? 'soft' : undefined) as
                Tone | undefined,
            },
          ],
        })),
      },
      {
        kind: 'bars',
        top: 5,
        bars: range(20).map((t) => ({
          name: '',
          value: t <= s.time ? onStage(t).length : 0,
          say: t <= s.time ? String(onStage(t).length) : ' ',
          tone: t === s.time ? 'hot' : undefined,
        })),
      } as Part,
    ],
    note: 'Below: how many were on stage in each quarter of an hour so far',
  }),
  facts: (s) => [
    ['On stage now', onStage(s.time).length],
    ['Most so far', Math.max(...range(s.time + 1).map((t) => onStage(t).length))],
  ],
  say: (s) => {
    const comes = acts.filter(([, a]) => a === s.time).map(([n]) => n),
      goes = acts.filter(([, , b]) => b === s.time).map(([n]) => n)
    const words = [
      ...comes.map((n) => `${n} comes on: one more.`),
      ...goes.map((n) => `${n} is done: one less.`),
    ]
    return words.length
      ? words.join(' ')
      : 'Nobody comes, and nobody goes. So the number stays the same.'
  },
  now: (s) => ({ on: onStage(s.time).length }),
})

// Melt what touches
type Melt = { order: string }
export const visits: [number, number][] = [
  [11, 14],
  [1, 4],
  [17, 19],
  [3, 7],
  [13, 16],
  [5, 6],
  [20, 23],
]
export const alMelt = film<Melt>({
  start: () => ({ order: 'list' }),
  above: (s) => [
    {
      pick: 'order',
      name: 'Go through them',
      value: s.order,
      options: [
        ['list', 'as they were written down'],
        ['start', 'by their start'],
      ],
    },
  ],
  shots: ({ order }) => {
    const todo = order === 'start' ? [...visits].sort((a, b) => a[0] - b[0]) : visits,
      done: [number, number][] = [],
      all: Shot[] = []
    const clock = (t: number) => `${t}:00`
    const shot = (line: string, now = -1, end = false) =>
      all.push({
        parts: [
          {
            kind: 'spans',
            to: 24,
            unit: 'o’clock',
            rows: [
              ...todo.map(([a, b], i) => ({
                name: String(i + 1),
                bars: [
                  {
                    id: `v${a}`,
                    from: a,
                    to: b,
                    tone: (i === now ? 'hot' : i < now || end ? 'soft' : undefined) as Tone | undefined,
                  },
                ],
              })),
              {
                name: 'Busy',
                bars: done.map(([a, b], i) => ({
                  id: 'd' + i,
                  from: a,
                  to: b,
                  tone: (i === done.length - 1 && !end ? 'new' : 'good') as Tone,
                })),
              },
            ],
          },
        ],
        say: line,
        facts: [['Pieces', done.length]],
        now: { pieces: done.length },
      })
    shot('Seven visits to the museum. When is anybody there at all?')
    todo.forEach(([a, b], i) => {
      const last = done.at(-1)
      if (last && a <= last[1] && a >= last[0]) {
        const old = last[1]
        last[1] = Math.max(old, b)
        shot(
          old >= b
            ? `${clock(a)} to ${clock(b)} lies completely inside the piece before. Nothing changes.`
            : `It starts at ${clock(a)}, before the piece ends. So the piece gets longer, until ${clock(b)}.`,
          i,
        )
      } else {
        done.push([a, b])
        shot(
          `It starts at ${clock(a)}, and that doesn’t touch the piece before. So a new one begins.`,
          i,
        )
      }
    })
    shot(
      order === 'start'
        ? `${plural(done.length, 'piece')}. Once a new piece begins, the old one can never grow again, because everything that’s left starts later.`
        : `${plural(done.length, 'piece')}, and some of them overlap. A visit that should have joined two of them came too late.`,
      -1,
      true,
    )
    return all
  },
  pace: 900,
})

// A window that stretches and shrinks
export const week = [4, 2, 9, 3, 7, 1, 12, 5, 8, 6, 2, 10]
export const need = 24
type Window = { from: number; to: number; best: number; moves: number }
const total = (s: { from: number; to: number }) => week.slice(s.from, s.to).reduce((a, b) => a + b, 0)
export const alWindow = bench<Window>({
  start: () => ({ from: 0, to: 1, best: 99, moves: 0 }),
  below: (s) => [
    { do: 'right', name: 'Right edge on', off: s.to > 11, main: true },
    { do: 'left', name: 'Left edge on', off: s.from + 1 >= s.to },
  ],
  act: (s, what) => {
    const t = {
      ...s,
      from: s.from + (what === 'left' ? 1 : 0),
      to: s.to + (what === 'right' ? 1 : 0),
      moves: s.moves + 1,
    }
    return { ...t, best: total(t) >= need ? Math.min(t.best, t.to - t.from) : t.best }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'bars',
        bars: week.map((v, i) => ({
          name: 'd' + (i + 1),
          value: v,
          tone: i >= s.from && i < s.to ? (total(s) >= need ? 'good' : 'hot') : undefined,
        })),
      },
    ],
    note: 'Tickets sold on twelve days, in hundreds',
  }),
  facts: (s) => [
    ['In the window', total(s)],
    ['Days', s.to - s.from],
    ['Shortest with 24 or more', s.best < 99 ? plural(s.best, 'day') : '–'],
    ['Moves', s.moves],
  ],
  say: (s) => {
    const sum = total(s)
    return sum >= need
      ? s.best <= 3 && s.to - s.from === 3
        ? `${sum} in three days. No two days in this list reach ${need}, so it can’t get shorter.`
        : `${sum} is enough. Is there still enough if the left edge moves in?`
      : s.to > 11
        ? `${sum} is too little, and there are no more days.`
        : `${sum} is too little. Move the right edge, and one more day comes in.`
  },
  now: (s) => ({ best: s.best, moves: s.moves }),
})

// A rubber band around the lamps
type Rubber = { lamps: string }
export const sets: Record<string, [number, number][]> = {
  spread: [
    [8, 40],
    [18, 12],
    [28, 58],
    [34, 34],
    [44, 84],
    [50, 20],
    [60, 56],
    [70, 8],
    [78, 74],
    [84, 38],
    [94, 54],
  ],
  ring: [
    [7, 50],
    [18, 22],
    [20, 80],
    [42, 8],
    [45, 92],
    [68, 11],
    [71, 88],
    [89, 30],
    [92, 62],
  ],
  strays: [
    [6, 88],
    [40, 52],
    [44, 60],
    [48, 46],
    [53, 55],
    [57, 48],
    [60, 60],
    [94, 8],
    [96, 92],
  ],
}
const turn = (o: number[], a: number[], b: number[]) =>
  (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
export const alRubber = film<Rubber>({
  start: () => ({ lamps: 'spread' }),
  above: (s) => [
    {
      pick: 'lamps',
      name: 'The lamps stand',
      value: s.lamps,
      options: [
        ['spread', 'all over the yard'],
        ['ring', 'almost in a circle'],
        ['strays', 'close together, with three strays'],
      ],
    },
  ],
  shots: ({ lamps }) => {
    const dots = sets[lamps],
      all: Shot[] = [],
      ready: [number, number][] = []
    let checks = 0
    const shot = (line: string, rope: number[], now = -1, off = -1, end = false) => {
      const used = new Set([...rope, ...ready.flat()])
      all.push({
        parts: [
          {
            kind: 'plane',
            size: 100,
            high: 230,
            dots: dots.map(([x, y], i) => ({
              id: String(i),
              x,
              y,
              tone: (i === off
                ? 'bad'
                : i === now
                  ? 'hot'
                  : used.has(i)
                    ? 'good'
                    : end
                      ? 'soft'
                      : 'black') as Tone,
            })),
            lines: [
              ...ready.map(([a, b]) => [String(a), String(b), 'good'] as [string, string, Tone]),
              ...rope
                .slice(1)
                .map((b, i) => [String(rope[i]), String(b), 'hot'] as [string, string, Tone]),
            ],
          },
        ],
        say: line,
        facts: [
          ['Turns checked', checks],
          ['Lamps on the rope', used.size],
        ],
        now: { inside: end ? dots.length - used.size : 99, used: used.size },
      })
    }
    shot(
      'The lamps are sorted from left to right. First the rope goes along the top, then along the bottom.',
      [],
    )
    for (const side of ['top', 'bottom']) {
      const order = range(dots.length)
      if (side === 'bottom') order.reverse()
      const rope: number[] = []
      for (const i of order) {
        rope.push(i)
        while (rope.length > 2) {
          checks++
          const [a, b, c] = rope.slice(-3)
          if (turn(dots[a], dots[b], dots[c]) > 0) break
          shot(
            'The rope bends inward at the red lamp. That lamp isn’t on the outside, so it comes off.',
            [...rope],
            i,
            b,
          )
          rope.splice(-2, 1)
        }
        if (rope.length > 1)
          shot(
            `The next lamp ${side === 'top' ? 'to the right' : 'to the left'}. So far, the rope only bends outward.`,
            [...rope],
            i,
          )
      }
      rope.slice(1).forEach((b, k) => ready.push([rope[k], b]))
    }
    const used = new Set(ready.flat()).size
    shot(
      used === dots.length
        ? 'Every lamp is on the outside. Nothing could be taken off.'
        : `${used} of ${dots.length} lamps hold the rope. The others are somewhere inside.`,
      [],
      -1,
      -1,
      true,
    )
    return all
  },
  pace: 260,
})

// Where to put the table
type Middle = { table: number; far: boolean }
export const people: [string, number][] = [
  ['Ana', 4],
  ['Ben', 10],
  ['Ines', 18],
  ['Oskar', 26],
  ['Pia', 42],
]
const where = (s: Middle) =>
  people.map(([n, at]) => [n, n === 'Pia' && s.far ? 97 : at] as [string, number])
const walk = (s: Middle) => where(s).reduce((t, [, at]) => t + Math.abs(at - s.table), 0)
export const alMiddle = bench<Middle>({
  start: () => ({ table: 60, far: true }),
  above: (s) => [
    {
      slide: 'table',
      name: 'Table at',
      value: s.table,
      min: 0,
      max: 100,
      step: 1,
      show: s.table + ' m',
    },
    { turn: 'far', name: 'Pia lives far away', on: s.far },
  ],
  act: (s, what, value) => (what === 'far' ? { ...s, far: !s.far } : { ...s, table: Number(value) }),
  scene: (s) => ({
    parts: [
      {
        kind: 'spans',
        to: 100,
        unit: 'meters',
        line: s.table,
        rows: where(s).map(([name, at]) => ({
          name,
          bars: [
            {
              id: name,
              from: Math.min(at, s.table),
              to: Math.max(at, s.table) + (at === s.table ? 0.6 : 0),
              tone: (at < s.table ? 'hot' : 'new') as Tone,
            },
          ],
        })),
      },
    ],
    note: 'How far everybody has to walk along the street',
  }),
  facts: (s) => {
    const all = where(s).map(([, at]) => at)
    return [
      ['Everybody together', walk(s) + ' m'],
      ['The average house', Math.round(all.reduce((a, b) => a + b, 0) / 5) + ' m'],
    ]
  },
  say: (s) => {
    const left = where(s).filter(([, at]) => at < s.table).length,
      right = where(s).filter(([, at]) => at > s.table).length
    return left === right
      ? `${plural(left, 'house')} on each side. Move the table either way, and more people walk further than less far.`
      : left > right
        ? `${plural(left, 'house')} on the left, ${right} on the right. One meter to the left helps ${left} and hurts ${5 - left}.`
        : `${plural(left, 'house')} on the left, ${right} on the right. One meter to the right helps ${right} and hurts ${5 - right}.`
  },
  now: (s) => ({ walk: walk(s), far: s.far ? 1 : 0 }),
})

// As few rooms as possible
type Rooms = { order: string }
export const bookings: [number, number][] = [
  [6, 13],
  [1, 4],
  [9, 12],
  [3, 7],
  [14, 19],
  [5, 9],
  [0, 3],
  [12, 16],
  [7, 11],
  [16, 20],
  [11, 15],
  [4, 6],
]
const busiest = Math.max(...range(20).map((t) => bookings.filter(([a, b]) => a <= t && t < b).length))
export const alRooms = film<Rooms>({
  start: () => ({ order: 'came' }),
  above: (s) => [
    {
      pick: 'order',
      name: 'Hand out the rooms',
      value: s.order,
      options: [
        ['came', 'as the calls came in'],
        ['long', 'longest first'],
        ['start', 'by their start'],
      ],
    },
  ],
  shots: ({ order }) => {
    const todo = [...bookings]
    if (order === 'start') todo.sort((a, b) => a[0] - b[0])
    if (order === 'long') todo.sort((a, b) => b[1] - b[0] - (a[1] - a[0]))
    const rooms: [number, number][][] = [],
      all: Shot[] = []
    const shot = (line: string, last = -1, end = false) =>
      all.push({
        parts: [
          {
            kind: 'spans',
            to: 20,
            unit: 'quarter hours',
            rows: range(6).map((r) => ({
              name: 'Room ' + (r + 1),
              bars: (rooms[r] ?? []).map(([a, b], i, own) => ({
                id: `b${a}-${b}`,
                from: a,
                to: b,
                tone: (end ? 'good' : r === last && i === own.length - 1 ? 'hot' : undefined) as
                  Tone | undefined,
              })),
            })),
          },
        ],
        say: line,
        facts: [
          ['Rooms', rooms.length],
          ['At the same time, at most', busiest],
          ['Bookings placed', rooms.flat().length + ' of 12'],
        ],
        now: { rooms: rooms.length },
      })
    shot('Twelve bookings for one evening. Each takes the first room that’s free for it.')
    for (const b of todo) {
      let r = rooms.findIndex((room) => room.every(([x, y]) => y <= b[0] || x >= b[1]))
      const fresh = r < 0
      if (fresh) r = rooms.push([]) - 1
      rooms[r].push(b)
      shot(
        fresh && rooms.length > 1
          ? `From ${b[0]} to ${b[1]}: every room is taken at some point. So it gets a new one.`
          : `From ${b[0]} to ${b[1]}: room ${r + 1} is free.`,
        r,
      )
    }
    shot(
      rooms.length === busiest
        ? `${plural(rooms.length, 'room')}. At one moment, ${busiest} bookings run at the same time, so nobody can do it with fewer.`
        : `${plural(rooms.length, 'room')}. But there are never more than ${busiest} at the same time, so ${rooms.length - busiest === 1 ? 'one room is' : plural(rooms.length - busiest, 'room') + ' are'} too many.`,
      -1,
      true,
    )
    return all
  },
  pace: 560,
})
