import { bench, plural, range, type Cell, type Part, type Tone } from '../kit.ts'

// Three wheels of a lock
type Clue = 'up' | 'sum' | 'seven'
type Lock = { on: Clue[]; at: number }
const hints: Record<Clue, [name: string, fits: (d: number[]) => boolean]> = {
  up: ['Each digit is larger than the one before', (d) => d[0] < d[1] && d[1] < d[2]],
  sum: ['Together, they make 15', (d) => d[0] + d[1] + d[2] === 15],
  seven: ['There’s a 7 in it', (d) => d.includes(7)],
}
const wheels = (n: number) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]
const possible = (s: Lock) => range(1000).filter((n) => s.on.every((c) => hints[c][1](wheels(n))))
export const alLock = bench<Lock>({
  start: () => ({ on: [], at: 0 }),
  above: (s) =>
    (Object.keys(hints) as Clue[]).map((c) => ({ turn: c, name: hints[c][0], on: s.on.includes(c) })),
  below: () => [{ do: 'next', name: 'Turn to the next one', main: true }],
  act: (s, what) => {
    if (what === 'next') {
      const list = possible(s)
      return { ...s, at: list.find((n) => n > s.at) ?? list[0] }
    }
    const c = what as Clue,
      next = { on: s.on.includes(c) ? s.on.filter((o) => o !== c) : [...s.on, c], at: s.at }
    return { ...next, at: possible(next)[0] }
  },
  scene: (s) => {
    const list = possible(s)
    return {
      parts: [
        {
          kind: 'row',
          name: 'The lock',
          from: false,
          cells: wheels(s.at).map((d) => ({ text: String(d), tone: 'hot' })),
        },
        {
          kind: 'bars',
          name: 'What’s left, by the first wheel',
          bars: range(10).map((d) => ({
            name: String(d),
            value: list.filter((n) => Math.floor(n / 100) === d).length,
            tone: Math.floor(s.at / 100) === d ? 'hot' : undefined,
          })),
          top: 100,
        },
      ],
    }
  },
  facts: (s) => [['Numbers left', possible(s).length.toLocaleString('en-US')]],
  say: (s) => {
    const n = possible(s).length
    return !s.on.length
      ? 'Without a clue, you go through all of them, from 000 to 999. It’s boring, but you can’t miss one.'
      : n > 3
        ? `${n} numbers fit. Each clue is a question you ask about every single number.`
        : 'Only 078, 267 and 357 are left. That’s three attempts instead of a thousand.'
  },
  now: (s) => ({ left: possible(s).length }),
})

// Eight queens on one board
type Queens = { n: number; q: number[]; from: number; back: number }
const safe = (q: number[], r: number, c: number) =>
  q.every((d, i) => d !== c && Math.abs(d - c) !== r - i)
export const alQueens = bench<Queens>({
  start: () => ({ n: 6, q: [], from: 0, back: 0 }),
  above: (s) => [
    {
      pick: 'n',
      name: 'The board',
      value: String(s.n),
      options: [
        ['4', '4 × 4'],
        ['5', '5 × 5'],
        ['6', '6 × 6'],
        ['8', '8 × 8'],
      ],
    },
  ],
  below: (s) => [
    { do: 'pick up', name: 'Pick up the last one', off: !s.q.length },
    { do: 'auto', name: 'One step by itself', main: true, off: s.q.length === s.n },
  ],
  tap: (s, what) => {
    const [r, c] = what.split(',').map(Number)
    return r === s.q.length && safe(s.q, r, c) ? `Queen in row ${r + 1}, place ${c + 1}` : undefined
  },
  act: (s, what, value) => {
    if (what === 'n') return { n: Number(value), q: [], from: 0, back: 0 }
    const lift = () => ({ ...s, q: s.q.slice(0, -1), from: s.q.at(-1)! + 1, back: s.back + 1 })
    if (what === 'pick up') return lift()
    if (what === 'auto') {
      const c = range(s.n).find((c) => c >= s.from && safe(s.q, s.q.length, c))
      return c === undefined ? (s.q.length ? lift() : s) : { ...s, q: [...s.q, c], from: 0 }
    }
    return { ...s, q: [...s.q, Number(String(value).split(',')[1])], from: 0 }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'grid',
        rows: range(s.n).map((r) =>
          range(s.n).map((c): Cell => {
            if (r < s.q.length)
              return s.q[r] === c ? { text: '♛', tone: 'good' } : { text: '', tone: 'empty' }
            return safe(s.q, r, c)
              ? { text: '', tone: r === s.q.length && c >= s.from ? 'hot' : undefined }
              : { text: '×', tone: 'empty' }
          }),
        ),
      },
    ],
    note: 'One queen per row. A cross is in the way of a queen further up',
  }),
  facts: (s) => [
    ['Queens', `${s.q.length} of ${s.n}`],
    ['Picked up again', s.back],
  ],
  say: (s) => {
    const r = s.q.length
    if (r === s.n) return `All ${s.n} are on the board, and none of them can attack another one.`
    const free = range(s.n).filter((c) => safe(s.q, r, c))
    return !free.length
      ? `Row ${r + 1} has no free place left. So the mistake is further up, and you have to pick up the last queen.`
      : !free.some((c) => c >= s.from)
        ? `Every place in row ${r + 1} has been tried. So the queen above has to move.`
        : s.from
          ? 'Picked up. Now try one of the yellow places further right.'
          : 'Put a queen on a yellow place. Nobody may share a row, a column or a diagonal.'
  },
  now: (s) => ({ full: s.q.length === s.n ? 1 : 0, size: s.n }),
})

// Stop early
type Stop = { over: boolean; few: boolean; large: boolean }
const GOAL = 13
export const alStop = bench<Stop>({
  start: () => ({ over: false, few: false, large: false }),
  above: (s) => [
    { turn: 'over', name: 'Stop when it’s too much', on: s.over },
    { turn: 'few', name: 'Stop when the rest can’t be enough', on: s.few },
    { turn: 'large', name: 'Heavy things first', on: s.large },
  ],
  act: (s, what) => ({ ...s, [what]: !s[what as keyof Stop] }),
  scene: (s) => ({
    parts: [{ kind: 'tree', nodes: grow(s).nodes, roots: ['-'], calls: true }],
    note: `Left: pack the next one. Right: leave it. Looking for exactly ${GOAL} kilos`,
  }),
  facts: (s) => [
    ['Looked at', plural(grow(s).nodes.length, 'place')],
    ['Ways found', grow(s).found],
  ],
  say: (s) => {
    const n = grow(s).nodes.length
    return n <= 13
      ? 'The same two ways, and less than half of the work. What was cut off couldn’t have helped.'
      : s.large || (!s.over && !s.few)
        ? `${n} places, and two of them are what you want. Red ones are too heavy, or can’t get there anymore.`
        : `${n} places. With light things first, you notice late that something doesn’t work.`
  },
  now: (s) => ({ places: grow(s).nodes.length, found: grow(s).found }),
})
function grow({ over, few, large }: Stop) {
  const things = large ? [8, 6, 5, 2] : [2, 5, 6, 8],
    nodes: Extract<Part, { kind: 'tree' }>['nodes'] = []
  let found = 0
  const go = (path: string, i: number, sum: number) => {
    const rest = things.slice(i).reduce((a, b) => a + b, 0),
      hit = sum === GOAL,
      dead = sum > GOAL || sum + rest < GOAL
    if (hit) found++
    const end = hit || i === things.length || (over && sum > GOAL) || (few && sum + rest < GOAL)
    nodes.push({
      id: path,
      text: String(sum),
      tone: hit ? 'good' : dead ? 'bad' : undefined,
      kids: end
        ? []
        : [
            [path + 'L', ''],
            [path + 'R', ''],
          ],
    })
    if (end) return
    go(path + 'L', i + 1, sum + things[i])
    go(path + 'R', i + 1, sum)
  }
  go('-', 0, 0)
  return { nodes, found }
}

// The hardest place first
type Six = { g: number[]; guesses: number; last: number }
const SIX = [...'000246200005651004000561024610000400'].map(Number)
const same = (a: number, b: number) =>
  a !== b &&
  (Math.floor(a / 6) === Math.floor(b / 6) ||
    a % 6 === b % 6 ||
    (Math.floor(a / 12) === Math.floor(b / 12) && Math.floor((a % 6) / 3) === Math.floor((b % 6) / 3)))
const fits = (g: number[], i: number) =>
  [1, 2, 3, 4, 5, 6].filter((d) => !g.some((x, j) => x === d && same(i, j)))
export const alTight = bench<Six>({
  start: () => ({ g: SIX, guesses: 0, last: -1 }),
  tap: (s, what) => {
    const [r, c] = what.split(',').map(Number),
      i = r * 6 + c
    return s.g[i] || !fits(s.g, i).length ? undefined : `Fill in row ${r + 1}, place ${c + 1}`
  },
  act: (s, _, value) => {
    const [r, c] = String(value).split(',').map(Number),
      i = r * 6 + c,
      can = fits(s.g, i)
    return {
      g: s.g.map((d, j) => (j === i ? can[0] : d)),
      guesses: s.guesses + (can.length > 1 ? 1 : 0),
      last: can.length > 1 ? -2 : i,
    }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'grid',
        rows: range(6).map((r) =>
          range(6).map((c): Cell => {
            const i = r * 6 + c
            if (s.g[i]) return { text: String(s.g[i]), tone: SIX[i] ? undefined : 'good' }
            const can = fits(s.g, i)
            return can.length ? { text: can.join(' '), tone: 'empty' } : { text: '×', tone: 'bad' }
          }),
        ),
      },
    ],
    note: 'Every row, column and block of 2 × 3 needs 1 to 6. White squares show what’s still possible there',
  }),
  facts: (s) => [
    ['Empty', s.g.filter((d) => !d).length],
    ['Guessed', s.guesses],
  ],
  say: (s) => {
    const empty = range(36).filter((i) => !s.g[i]),
      dead = empty.some((i) => !fits(s.g, i).length)
    return dead
      ? 'One square has no number left at all. So a guess was wrong, and you’d have to take it back.'
      : !empty.length
        ? s.guesses
          ? 'Solved, with a little luck.'
          : 'Solved, and not a single guess. There was always a square with only one possibility.'
        : s.last === -2
          ? 'That was a guess, because there was more than one number. It may go wrong later.'
          : s.last < 0
            ? 'Tap a white square to fill it in. Which one gives you the least choice?'
            : 'No guess needed. And now some of its neighbors have less choice than before.'
  },
  now: (s) => ({ empty: s.g.filter((d) => !d).length, guesses: s.guesses }),
})

// Nothing better behind this door
type Doors = { open: string[] }
export const doors: Record<string, [promise: number, real: number]> = {
  A: [44, 40],
  B: [58, 52],
  C: [49, 31],
  D: [63, 41],
  E: [51, 46],
  F: [39, 39],
  G: [55, 50],
  H: [47, 42],
}
const most = (s: Doors) => Math.max(0, ...s.open.map((d) => doors[d][1]))
const waits = (s: Doors) =>
  Object.keys(doors).filter((d) => !s.open.includes(d) && doors[d][0] > most(s))
export const alDoors = bench<Doors>({
  start: () => ({ open: [] }),
  tap: (s, what) => (waits(s).includes(what) ? `Open door ${what}` : undefined),
  act: (s, _, value) => ({ open: [...s.open, String(value)] }),
  scene: (s) => ({
    parts: [
      {
        kind: 'bars',
        bars: Object.entries(doors).map(([name, [promise, real]]) => {
          const open = s.open.includes(name)
          return {
            name,
            value: open ? real : promise,
            tone: (open
              ? real === most(s)
                ? 'good'
                : 'soft'
              : waits(s).includes(name)
                ? 'hot'
                : 'gone') as Tone,
          }
        }),
        line: most(s) || undefined,
        top: 70,
      },
    ],
    note: 'Yellow: at most this much is behind the door. After opening, you see what’s really there',
  }),
  facts: (s) => [
    ['Doors opened', s.open.length],
    ['Best so far', most(s) ? '$' + most(s) : 'nothing'],
    ['Still possible', waits(s).length],
  ],
  say: (s) => {
    const left = waits(s).length,
      shut = 8 - s.open.length - left
    return !s.open.length
      ? 'Eight doors. Opening one takes an hour, but reading the sign is free.'
      : !left
        ? `$52 is the best, and that’s certain. ${shut} ${shut === 1 ? 'door' : 'doors'} never had to be opened.`
        : shut
          ? `${plural(shut, 'door')} can’t beat $${most(s)} anymore, not even if the sign is right. They stay shut.`
          : `$${most(s)}. Every other door promises more, so you can’t rule out any of them yet.`
  },
  now: (s) => ({ left: waits(s).length, opened: s.open.length }),
})

// Two halves that meet
type Meet = { tried: number[]; now: number }
export const LEFT = [28, 14, 9, 4],
  RIGHT = [40, 22, 9, 3],
  FULL = 100
const sums = (list: number[]) =>
  list.reduce((all, x) => [...all, ...all.map((a) => a + x)], [0]).sort((a, b) => a - b)
const ours = sums(LEFT),
  theirs = sums(RIGHT)
export const alMeet = bench<Meet>({
  start: () => ({ tried: [], now: -1 }),
  tap: (s, what, text) =>
    /^L\d+$/.test(what) && !s.tried.includes(Number(what.slice(1)))
      ? `Left side with ${text} kilos`
      : undefined,
  act: (s, _, value) => {
    const i = Number(String(value).slice(1))
    return { tried: [...s.tried, i], now: i }
  },
  scene: (s) => {
    const need = s.now < 0 ? -1 : FULL - ours[s.now]
    return {
      parts: [
        {
          kind: 'row',
          name: `Everything ${LEFT.join(', ')} can make`,
          from: false,
          wide: 8,
          tap: 'L',
          cells: ours.map((n, i) => ({
            text: String(n),
            tone: i === s.now ? 'hot' : s.tried.includes(i) ? 'off' : undefined,
          })),
        },
        {
          kind: 'row',
          name: `Everything ${RIGHT.join(', ')} can make`,
          from: false,
          wide: 8,
          tap: 'R',
          cells: theirs.map((n) => ({ text: String(n), tone: n === need ? 'good' : 'soft' })),
        },
      ],
      note: 'Tap a number at the top. What’s missing to 100 has to be at the bottom',
    }
  },
  facts: (s) => [
    ['Tried', `${s.tried.length} of 16`],
    ['Without halves', '256 bags'],
  ],
  say: (s) => {
    if (s.now < 0) return 'Eight weights, four on each side. Which of them make exactly 100 kilos?'
    const need = FULL - ours[s.now]
    return theirs.includes(need)
      ? `${ours[s.now]} and ${need} make 100. The right side was only needed for looking things up.`
      : `${ours[s.now]} kilos, so ${need} are missing. That’s not in the list. One look was enough to know.`
  },
  now: (s) => ({ found: s.now >= 0 && theirs.includes(FULL - ours[s.now]) ? 1 : 0 }),
})

// Good enough, and quickly
type Tour = { tour: number[]; cuts: number }
export const towns: [number, number][] = [
  [6, 12],
  [30, 4],
  [55, 9],
  [88, 6],
  [94, 32],
  [70, 27],
  [97, 56],
  [60, 53],
  [33, 57],
  [8, 50],
  [24, 31],
  [46, 34],
]
const far = (a: number, b: number) => Math.hypot(towns[a][0] - towns[b][0], towns[a][1] - towns[b][1])
const long = (t: number[]) => t.reduce((n, a, i) => n + far(a, t[(i + 1) % t.length]), 0)
type Cross = { i: number; j: number; x: number; y: number }
export const crosses = (t: number[]) => {
  const out: Cross[] = []
  const n = t.length
  for (let i = 0; i < n - 1; i++)
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue
      const [ax, ay] = towns[t[i]],
        [bx, by] = towns[t[i + 1]],
        [cx, cy] = towns[t[j]],
        [dx, dy] = towns[t[(j + 1) % n]]
      const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx)
      if (!d) continue
      const u = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d,
        v = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d
      if (u > 0 && u < 1 && v > 0 && v < 1)
        out.push({ i, j, x: ax + u * (bx - ax), y: ay + u * (by - ay) })
    }
  return out.sort((a, b) => a.x - b.x)
}
const WILD = [0, 8, 9, 11, 6, 5, 7, 4, 1, 10, 3, 2]
export const alUntie = bench<Tour>({
  start: () => ({ tour: WILD, cuts: 0 }),
  below: () => [{ do: 'near', name: 'Start over, always to the nearest one' }],
  tap: (s, what) => (/^x\d+$/.test(what) ? `Untie crossing ${Number(what.slice(1)) + 1}` : undefined),
  act: (s, what, value) => {
    if (what === 'near') {
      const t = [0]
      while (t.length < towns.length)
        t.push(
          range(towns.length)
            .filter((n) => !t.includes(n))
            .sort((a, b) => far(t.at(-1)!, a) - far(t.at(-1)!, b))[0],
        )
      return { tour: t, cuts: 0 }
    }
    const { i, j } = crosses(s.tour)[Number(String(value).slice(1))]
    return {
      tour: [...s.tour.slice(0, i + 1), ...s.tour.slice(i + 1, j + 1).reverse(), ...s.tour.slice(j + 1)],
      cuts: s.cuts + 1,
    }
  },
  scene: (s) => {
    const x = crosses(s.tour)
    return {
      parts: [
        {
          kind: 'plane',
          size: 62,
          wide: 102,
          high: 240,
          dots: [
            ...towns.map(([x, y], i) => ({
              id: 't' + i,
              x,
              y,
              tone: (x ? 'good' : undefined) as Tone | undefined,
            })),
            ...x.map((c, i) => ({ id: 'x' + i, x: c.x, y: c.y, tone: 'bad' as Tone })),
          ],
          lines: s.tour.map((t, i) => ['t' + t, 't' + s.tour[(i + 1) % s.tour.length]]),
        },
      ],
      note: x.length
        ? 'Green: a town. Red: two roads cross, and you can untie them here'
        : 'No crossing is left',
    }
  },
  facts: (s) => [
    ['Length', Math.round(long(s.tour)) + ' km'],
    ['Crossings', crosses(s.tour).length],
    ['Untied', s.cuts],
  ],
  say: (s) => {
    const n = crosses(s.tour).length
    return !n
      ? `No crossings left, and ${Math.round(long(s.tour))} km. The shortest tour of all has 317, so this one’s pretty good.`
      : !s.cuts
        ? 'A tour through twelve towns and back to the start. Tap a red point to untie it there.'
        : 'Shorter again. Two roads that don’t cross are always shorter than two that do. New crossings may turn up, and that’s fine.'
  },
  now: (s) => ({ crossings: crosses(s.tour).length, km: Math.round(long(s.tour)) }),
})

// The seating plan
type Seats = { at: string[]; from: string; swaps: number }
export const feuds: [string, string][] = [
  ['Ana', 'Leo'],
  ['Leo', 'Pia'],
  ['Pia', 'Vesna'],
  ['Nils', 'Rosa'],
  ['Timo', 'Mara'],
  ['Mara', 'Ben'],
  ['Ben', 'Zoe'],
  ['Zoe', 'Oskar'],
  ['Oskar', 'Ines'],
]
const fight = (a: string, b: string) => feuds.some((f) => f.includes(a) && f.includes(b) && a !== b)
const TABLE = [
  'Ana',
  'Leo',
  'Pia',
  'Vesna',
  'Nils',
  'Rosa',
  'Timo',
  'Mara',
  'Ben',
  'Zoe',
  'Oskar',
  'Ines',
]
const rows = (at: string[]) => at.filter((a, i) => fight(a, at[(i + 1) % at.length])).length
export const alSeats = bench<Seats>({
  start: () => ({ at: TABLE, from: '', swaps: 0 }),
  tap: (s, what) =>
    !s.at.includes(what)
      ? undefined
      : !s.from
        ? `Ask ${what} to get up`
        : s.from === what
          ? `${what} sits down again`
          : `Swap with ${what}`,
  act: (s, _, value) => {
    const to = String(value)
    if (!s.from) return { ...s, from: to }
    if (s.from === to) return { ...s, from: '' }
    return {
      at: s.at.map((n) => (n === to ? s.from : n === s.from ? to : n)),
      from: '',
      swaps: s.swaps + 1,
    }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'web',
        high: 320,
        nodes: s.at.map((name, i) => {
          const turn = (i / 12) * 2 * Math.PI - Math.PI / 2
          return {
            id: name,
            text: name,
            x: 2 * Math.cos(turn),
            y: 2 * Math.sin(turn),
            tone: (name === s.from ? 'hot' : s.from && fight(name, s.from) ? 'bad' : undefined) as
              Tone | undefined,
          }
        }),
        ways: s.at.map((a, i) => ({
          from: a,
          to: s.at[(i + 1) % 12],
          tone: (fight(a, s.at[(i + 1) % 12]) ? 'bad' : 'good') as Tone,
        })),
      },
    ],
    note: 'A red line: these two can’t sit side by side. Tap one guest, and then another one to swap them',
  }),
  facts: (s) => [
    ['Trouble', rows(s.at)],
    ['Swaps', s.swaps],
  ],
  say: (s) =>
    s.from
      ? `${s.from} gets up. ${feuds
          .filter((f) => f.includes(s.from))
          .map((f) => f.find((x) => x !== s.from))
          .join(' and ')} must not be next to ${s.from}.`
      : !rows(s.at)
        ? `Peace at the table, after ${plural(s.swaps, 'swap')}. Dinner can start at eight.`
        : s.swaps
          ? `${plural(rows(s.at), 'pair')} still can’t stand each other. Who has the most enemies?`
          : 'Somebody put all nine feuds side by side. It can’t get worse.',
  now: (s) => ({ trouble: s.from ? 9 : rows(s.at) }),
})
