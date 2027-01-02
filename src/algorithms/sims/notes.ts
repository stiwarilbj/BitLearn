import { bench, film, plural, range, type Cell, type Shot, type Tone } from '../kit.ts'

// How many ways up the stairs?
type Stairs = { jumps: number[]; broken: number[] }
const STEPS = 10
const ways = (s: Stairs) => {
  const w = [1]
  for (let i = 1; i <= STEPS; i++)
    w.push(s.broken.includes(i) ? 0 : s.jumps.reduce((n, j) => n + (w[i - j] ?? 0), 0))
  return w
}
export const alStairs = bench<Stairs>({
  start: () => ({ jumps: [1, 2], broken: [] }),
  above: (s) => [{ turn: 'three', name: 'Three steps at once are allowed', on: s.jumps.includes(3) }],
  tap: (s, what) => {
    const n = Number(what)
    return n > 0 && n < STEPS
      ? s.broken.includes(n)
        ? `Repair step ${n}`
        : `Break step ${n}`
      : undefined
  },
  act: (s, what, value) => {
    if (what === 'three') return { ...s, jumps: s.jumps.includes(3) ? [1, 2] : [1, 2, 3] }
    const n = Number(value)
    return { ...s, broken: s.broken.includes(n) ? s.broken.filter((b) => b !== n) : [...s.broken, n] }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'bars',
        bars: ways(s).map((w, i) => ({
          name: i ? String(i) : '0',
          value: i + 1,
          say: s.broken.includes(i) ? '×' : String(w),
          tone: (s.broken.includes(i) ? 'bad' : i === STEPS ? 'good' : undefined) as Tone | undefined,
        })),
        top: STEPS + 1,
      },
    ],
    note: 'Over each step: how many ways lead there. Tap a step to break it, and nobody can stand on it anymore',
  }),
  facts: (s) => [
    ['Ways to the top', ways(s)[STEPS]],
    ['Broken', s.broken.length],
  ],
  say: (s) => {
    const w = ways(s),
      from = s.jumps.map((j) => w[STEPS - j])
    return w[STEPS]
      ? `To reach the top, you come from one of the last ${s.jumps.length} steps: ${[...from].reverse().join(' + ')} makes ${w[STEPS]}.`
      : 'Nobody gets up anymore. The gap is too wide to jump over.'
  },
  now: (s) => ({ ways: ways(s)[STEPS] }),
})

// The fewest coins, for real
type Cents = { best: number[]; last: number }
const PAY = 10,
  COINS = [4, 3, 1]
const truth = range(PAY + 1).reduce<number[]>(
  (b, n) => [...b, n ? 1 + Math.min(...COINS.filter((c) => c <= n).map((c) => b[n - c])) : 0],
  [],
)
export const alCents = bench<Cents>({
  start: () => ({ best: [0], last: 0 }),
  below: (s) =>
    COINS.map((c) => ({
      do: 'c' + c,
      name:
        s.best.length <= PAY && s.best.length >= c
          ? `Last coin ${c}: 1 + ${s.best[s.best.length - c]}`
          : `Last coin ${c}`,
      off: s.best.length > PAY || s.best.length < c,
    })),
  act: (s, what) => {
    const c = Number(what.slice(1))
    return { best: [...s.best, 1 + s.best[s.best.length - c]], last: c }
  },
  scene: (s) => {
    const n = s.best.length
    return {
      parts: [
        {
          kind: 'row',
          name: 'For each amount: how many coins?',
          wide: 6,
          cells: range(PAY + 1).map((i): Cell =>
            i < n
              ? {
                  text: String(s.best[i]),
                  tone:
                    s.best[i] > truth[i] ? 'bad' : n <= PAY && COINS.includes(n - i) ? 'hot' : 'good',
                }
              : { text: i === n ? '?' : '', tone: i === n ? 'new' : 'empty' },
          ),
        },
      ],
      note:
        n <= PAY
          ? 'The small numbers are the amounts. Yellow ones are one coin away from the question mark'
          : 'The small numbers are the amounts',
    }
  },
  facts: (s) => [
    ['Next amount', s.best.length > PAY ? 'done' : s.best.length],
    ['Coins for 10', s.best[PAY] ?? '?'],
  ],
  say: (s) => {
    const n = s.best.length - 1,
      wrong = s.best.findIndex((b, i) => b > truth[i])
    return !n
      ? 'With coins of 1, 3 and 4, you need 0 coins for 0 cents. For 1 cent, what was the last coin you put down?'
      : wrong > 0
        ? `${plural(s.best[wrong], 'coin')} for ${wrong} is too many. And everything that’s built on it will be wrong, too.`
        : n === PAY
          ? 'Three coins for 10 cents: 4 + 3 + 3. And each answer on the way was needed only once.'
          : `${n}: the last coin was a ${s.last}, and the rest of ${n - s.last} was known already. Now look at ${n + 1}.`
  },
  now: (s) => ({ coins: s.best[PAY] ?? 99 }),
})

// Through the grid
type Streets = { path: string[]; sums: boolean }
export const TOLL = [
  [0, 2, 7, 5, 7],
  [3, 9, 6, 8, 4],
  [6, 2, 2, 3, 6],
  [3, 1, 1, 5, 8],
  [2, 5, 3, 1, 5],
]
const total = TOLL.reduce<number[][]>((t, row, r) => {
  const out: number[] = []
  row.forEach((n, c) =>
    out.push(r || c ? n + Math.min(r ? t[r - 1][c] : Infinity, c ? out[c - 1] : Infinity) : 0),
  )
  return [...t, out]
}, [])
const toll = (path: string[]) => path.reduce((n, p) => n + TOLL[+p[0]][+p[2]], 0)
export const alStreets = bench<Streets>({
  start: () => ({ path: ['0,0'], sums: false }),
  above: (s) => [{ turn: 'sums', name: 'Show the cheapest total for every square', on: s.sums }],
  below: (s) => [{ do: 'undo', name: 'One step back', off: s.path.length < 2 }],
  tap: (s, what) => {
    const [r, c] = s.path.at(-1)!.split(',').map(Number)
    return what === `${r + 1},${c}` ? 'Go down' : what === `${r},${c + 1}` ? 'Go right' : undefined
  },
  act: (s, what, value) =>
    what === 'sums'
      ? { ...s, sums: !s.sums }
      : what === 'undo'
        ? { ...s, path: s.path.slice(0, -1) }
        : { ...s, path: [...s.path, String(value)] },
  scene: (s) => {
    const [r, c] = s.path.at(-1)!.split(',').map(Number)
    return {
      parts: [
        {
          kind: 'grid',
          rows: TOLL.map((row, i) =>
            row.map((n, j): Cell => ({
              text: String(s.sums ? total[i][j] : n),
              tone: s.path.includes(`${i},${j}`)
                ? 'good'
                : (i === r + 1 && j === c) || (i === r && j === c + 1)
                  ? 'hot'
                  : undefined,
            })),
          ),
        },
      ],
      note: s.sums
        ? 'Each number: the cheapest way from the top left to here'
        : 'Each number: what it costs to enter this square',
    }
  },
  facts: (s) => [
    ['Paid', '$' + toll(s.path)],
    ['Steps', `${s.path.length - 1} of 8`],
  ],
  say: (s) => {
    const paid = toll(s.path)
    return s.path.length < 9
      ? s.path.length === 1
        ? 'From the top left to the bottom right, and only to the right or down. Which way is the cheapest?'
        : s.sums
          ? 'Hint: read it from the end. At each square, ask which of the two before it was cheaper.'
          : `$${paid} until now. The next step looks cheap, but what comes after it?`
      : paid <= 22
        ? '$22, and no way is cheaper. There are 70 ways, and the table only has 25 squares.'
        : `$${paid}. It can be done with $22. Turn on the totals and follow them from the end.`
  },
  now: (s) => ({ done: s.path.length === 9 ? 1 : 0, paid: toll(s.path) }),
})

// Pack the trunk
export const GEAR: [string, number, number][] = [
  ['Lamp', 2, 6],
  ['Books', 3, 7],
  ['Drum', 4, 11],
  ['Coat', 5, 13],
]
export const packed = (room: number) => {
  const t: number[][] = [Array(room + 1).fill(0)]
  for (const [, k, v] of GEAR)
    t.push(t.at(-1)!.map((x, c) => (c >= k ? Math.max(x, t.at(-1)![c - k] + v) : x)))
  return t
}
const gearRow = (i: number) =>
  i ? `${GEAR[i - 1][0]} ${GEAR[i - 1][1]} kg, $${GEAR[i - 1][2]}` : 'Nothing'
export const alTrunk = film<{ room: number }>({
  start: () => ({ room: 6 }),
  above: (s) => [
    {
      pick: 'room',
      name: 'The trunk holds',
      value: String(s.room),
      options: [
        ['6', '6 kg'],
        ['7', '7 kg'],
        ['8', '8 kg'],
        ['9', '9 kg'],
      ],
    },
  ],
  act: (s, _, value) => ({ ...s, room: Number(value) }),
  shots: ({ room: r }) => {
    const room = Number(r),
      t = packed(room),
      all: Shot[] = []
    const shot = (row: number, col: number, say: string) => {
      const k = row ? GEAR[row - 1][1] : 0
      all.push({
        parts: [
          {
            kind: 'grid',
            heads: range(room + 1).map(String),
            sides: ['–', ...GEAR.map((g) => g[0])],
            rows: t.map((line, i) =>
              line.map((n, c): Cell => {
                const known = i < row || (i === row && c <= col)
                return {
                  text: known ? String(n) : '',
                  tone: !known
                    ? 'empty'
                    : i === row && c === col
                      ? 'new'
                      : row && i === row - 1 && (c === col || (c === col - k && col >= k))
                        ? 'hot'
                        : undefined,
                }
              }),
            ),
          },
        ],
        note: row
          ? `${gearRow(row)}. The numbers at the top: how many kilos are free`
          : 'The numbers at the top: how many kilos are free',
        say,
        facts: [['Best so far', '$' + (row ? t[row][col] : 0)]],
        now: { best: row === GEAR.length && col === room ? t[row][col] : 0 },
      })
    }
    shot(0, room, 'Without any things, every trunk is worth nothing. That’s the first row.')
    GEAR.forEach(([name, k, v], i) => {
      for (let c = 0; c <= room; c++) {
        const leave = t[i][c],
          take = c >= k ? t[i][c - k] + v : -1
        shot(
          i + 1,
          c,
          take < 0
            ? `The ${name.toLowerCase()} doesn’t fit into ${c} kilos. So copy the number from above: ${leave}.`
            : `Leave it: ${leave}. Take it: ${v} plus ${t[i][c - k]} for the other ${plural(c - k, 'kilo')}, so ${take}. The larger one is ${Math.max(leave, take)}.`,
        )
      }
    })
    return all
  },
  pace: 170,
})

// From one word to the other
const TARGET = 'lantern'
type Words = { word: string }
export const edits = (a: string, b: string) => {
  const t = range(a.length + 1).map((i) => range(b.length + 1).map((j) => (i && j ? 0 : i + j)))
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      t[i][j] =
        a[i - 1] === b[j - 1] ? t[i - 1][j - 1] : 1 + Math.min(t[i - 1][j - 1], t[i - 1][j], t[i][j - 1])
  const path: string[] = [],
    todo: string[] = []
  let i = a.length,
    j = b.length
  while (i || j) {
    path.push(`${i},${j}`)
    if (i && j && a[i - 1] === b[j - 1]) {
      i--
      j--
    } else if (i && j && t[i][j] === t[i - 1][j - 1] + 1) {
      todo.unshift(`change ${a[i - 1]} to ${b[j - 1]}`)
      i--
      j--
    } else if (i && t[i][j] === t[i - 1][j] + 1) todo.unshift(`take out ${a[--i]}`)
    else todo.unshift(`put in ${b[--j]}`)
  }
  path.push('0,0')
  return { t, path, todo }
}
export const alWords = bench<Words>({
  start: () => ({ word: 'latern' }),
  above: (s) => [{ type: 'word', name: 'Your word', value: s.word, button: 'Compare' }],
  act: (_, __, value) => ({
    word:
      String(value)
        .toLowerCase()
        .replace(/[^a-z]/g, '')
        .slice(0, 9) || 'latern',
  }),
  scene: (s) => {
    const { t, path } = edits(s.word, TARGET)
    return {
      parts: [
        {
          kind: 'grid',
          heads: ['', ...TARGET],
          sides: ['', ...s.word],
          rows: t.map((row, i) =>
            row.map((n, j): Cell => ({
              text: String(n),
              tone:
                i === s.word.length && j === TARGET.length
                  ? 'good'
                  : path.includes(`${i},${j}`)
                    ? 'hot'
                    : undefined,
            })),
          ),
        },
      ],
      note: 'Diagonal: keep or change a letter. Down: take one out. To the right: put one in',
    }
  },
  facts: (s) => [
    ['Your word', s.word],
    ['Changes', edits(s.word, TARGET).todo.length],
  ],
  say: (s) => {
    const { todo } = edits(s.word, TARGET)
    return !todo.length
      ? 'The same word. Nothing to change.'
      : `From “${s.word}” to “${TARGET}”: ${todo.join(', ')}.`
  },
  now: (s) => ({ changes: edits(s.word, TARGET).todo.length }),
})

// The longest climb
type Climb = { piles: number[][]; at: number }
export const DEALT = [5, 8, 2, 7, 9, 3, 6, 1, 4, 10]
export const alClimb = bench<Climb>({
  start: () => ({ piles: [], at: 0 }),
  tap: (s, what) => {
    const card = DEALT[s.at],
      i = Number(what.replace('Pile ', '')) - 1
    return !card || !/^Pile/.test(what)
      ? undefined
      : i === s.piles.length
        ? 'Begin a new pile'
        : card < s.piles[i].at(-1)!
          ? `Put the ${card} on pile ${i + 1}`
          : undefined
  },
  act: (s, _, value) => {
    const i = Number(String(value).replace('Pile ', '')) - 1,
      card = DEALT[s.at]
    return {
      piles:
        i === s.piles.length
          ? [...s.piles, [card]]
          : s.piles.map((p, k) => (k === i ? [...p, card] : p)),
      at: s.at + 1,
    }
  },
  scene: (s) => {
    const left = DEALT.length - s.at
    return {
      parts: [
        {
          kind: 'row',
          name: 'The cards, one after the other',
          from: false,
          wide: 10,
          cells: DEALT.map((c, i) => ({
            text: String(c),
            tone: (i < s.at ? 'gone' : i === s.at ? 'hot' : undefined) as Tone | undefined,
          })),
        },
        {
          kind: 'slots',
          slots: [
            ...s.piles.map((p, i) => ({
              name: `Pile ${i + 1}`,
              cells: p.map((c, k): Cell => ({
                text: String(c),
                tone: k === p.length - 1 ? 'good' : 'soft',
              })),
              tone: (left && DEALT[s.at] < p.at(-1)! ? 'hot' : undefined) as Tone | undefined,
            })),
            ...(left ? [{ name: `Pile ${s.piles.length + 1}`, cells: [] as Cell[] }] : []),
          ],
        },
      ],
      note: 'A card may only lie on a larger one. Green is on top',
    }
  },
  facts: (s) => [
    ['Piles', s.piles.length],
    ['Cards left', DEALT.length - s.at],
  ],
  say: (s) => {
    const card = DEALT[s.at]
    return !card
      ? s.piles.length <= 4
        ? 'Four piles. So the longest climb has four cards, for example 5, 7, 9, 10.'
        : `${s.piles.length} piles. With the first pile that fits, it would’ve been four.`
      : !s.at
        ? 'Ten cards. How many of them can you pick, from left to right, so that they only go up?'
        : `The ${card} is next. ${s.piles.some((p) => card < p.at(-1)!) ? 'Which pile should it go on?' : 'It’s larger than every card on top, so it needs a new pile.'}`
  },
  now: (s) => ({ left: DEALT.length - s.at, piles: s.piles.length }),
})

// Read the way back
type Trace = { row: number; col: number; bag: string[]; no: string }
const BOX = packed(8)
export const alTrace = bench<Trace>({
  start: () => ({ row: 4, col: 8, bag: [], no: '' }),
  below: (s) => {
    if (!s.row) return []
    const [name, k, v] = GEAR[s.row - 1]
    return [
      { do: 'leave', name: `Leave the ${name}: ${BOX[s.row - 1][s.col]}` },
      {
        do: 'take',
        name:
          s.col >= k
            ? `Take the ${name}: ${v} + ${BOX[s.row - 1][s.col - k]}`
            : `The ${name} is too heavy`,
        off: s.col < k,
      },
    ]
  },
  act: (s, what) => {
    const [name, k, v] = GEAR[s.row - 1],
      n = BOX[s.row][s.col]
    if (what === 'leave') {
      const up = BOX[s.row - 1][s.col]
      return up === n
        ? { ...s, row: s.row - 1, no: '' }
        : {
            ...s,
            no: `Without the ${name}, there’s only ${up}. But the table says ${n}. So it can’t have been left behind.`,
          }
    }
    const rest = BOX[s.row - 1][s.col - k]
    return rest + v === n
      ? { row: s.row - 1, col: s.col - k, bag: [...s.bag, name], no: '' }
      : {
          ...s,
          no: `With the ${name}, it would be ${v} + ${rest}, and that’s ${v + rest}. But the table says ${n}.`,
        }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'grid',
        heads: range(9).map(String),
        sides: ['–', ...GEAR.map((g) => g[0])],
        rows: BOX.map((line, i) =>
          line.map((n, c): Cell => {
            const k = s.row ? GEAR[s.row - 1][1] : 0
            return {
              text: String(n),
              tone:
                i === s.row && c === s.col
                  ? 'good'
                  : s.row && i === s.row - 1 && (c === s.col || c === s.col - k)
                    ? 'hot'
                    : i > s.row
                      ? 'off'
                      : undefined,
            }
          }),
        ),
      },
    ],
    note: s.row
      ? gearRow(s.row) + '. Green: where you are. Yellow: where it could have come from'
      : 'You’ve arrived at the top',
  }),
  facts: (s) => [
    ['In the trunk', s.bag.join(', ') || 'nothing yet'],
    ['Kilos left to explain', s.col],
  ],
  say: (s) =>
    s.no ||
    (!s.row
      ? `${s.bag.join(' and ')}: 13 and 7 make $20. The table knew it all the time, you just had to read it backward.`
      : s.row === 4
        ? 'The best trunk is worth $20. But what’s in it? Start at the end, and ask where the 20 came from.'
        : `That fits. Now the same question one row further up: where does the ${BOX[s.row][s.col]} come from?`),
  now: (s) => ({ done: s.row ? 0 : 1, things: s.bag.length }),
})

// Which trick is it?
type Which = { task: string; how: string; n: number }
const log2 = Math.log2
type Way = [name: string, steps: (n: number) => number, right: string]
// The number of steps as a power of ten
const jobs: Record<string, { name: string; ways: Record<string, Way> }> = {
  pair: {
    name: 'Two cards that make 100',
    ways: {
      all: ['Compare every pair', (n) => 2 * Math.log10(n) - 0.3, ''],
      good: ['Sort, then from both ends', (n) => Math.log10(n * log2(n)), ''],
      quick: [
        'First card, last card',
        () => 0,
        'It only looks at two cards, and the pair can be anywhere.',
      ],
    },
  },
  acts: {
    name: 'As many acts as possible',
    ways: {
      all: ['Try all programs', (n) => n * Math.log10(2), ''],
      good: ['Ends first, one by one', (n) => Math.log10(n * log2(n)), ''],
      quick: [
        'The shortest ones',
        (n) => Math.log10(n * log2(n)),
        'One short act can get in the way of two others.',
      ],
    },
  },
  bag: {
    name: 'The best trunk, 50 kilos',
    ways: {
      all: ['Try all trunks', (n) => n * Math.log10(2), ''],
      good: ['A table: things × kilos', (n) => Math.log10(n * 50), ''],
      quick: [
        'Best value per kilo',
        (n) => Math.log10(n * log2(n)),
        'It’s a good trunk, but not always the best one.',
      ],
    },
  },
}
// A hundred million steps per second
const time = (p: number) => {
  const s = 10 ** (p - 8)
  return p > 25
    ? 'forever'
    : s < 0.001
      ? 'no time'
      : s < 1
        ? Math.round(s * 1000) + ' ms'
        : s < 100
          ? Math.round(s) + ' s'
          : s < 7200
            ? Math.round(s / 60) + ' min'
            : s < 172800
              ? Math.round(s / 3600) + ' h'
              : s < 3.15e7
                ? Math.round(s / 86400) + ' days'
                : s < 3.15e10
                  ? Math.round(s / 3.15e7) + ' years'
                  : 'forever'
}
export const alWhich = bench<Which>({
  start: () => ({ task: 'bag', how: 'all', n: 10 }),
  above: (s) => [
    {
      pick: 'task',
      name: 'What you need',
      value: s.task,
      options: Object.entries(jobs).map(([k, j]) => [k, j.name]),
    },
    {
      pick: 'n',
      name: 'How many',
      value: String(s.n),
      options: [
        ['10', '10'],
        ['40', '40'],
        ['1000', '1,000'],
        ['1000000', '1,000,000'],
      ],
    },
    {
      pick: 'how',
      name: 'How',
      value: s.how,
      options: Object.entries(jobs[s.task].ways).map(([k, w]) => [k, w[0]]),
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'n' ? Number(value) : String(value) }),
  scene: (s) => ({
    parts: [
      {
        kind: 'bars',
        bars: Object.entries(jobs[s.task].ways).map(([k, [, steps, wrong]], i) => ({
          name: ['Trying all', 'The trick', 'The shortcut'][i],
          value: Math.min(20, Math.max(0.4, steps(s.n))),
          say: time(steps(s.n)),
          tone: (k === s.how ? (wrong ? 'bad' : steps(s.n) > 8 ? 'bad' : 'good') : 'soft') as Tone,
        })),
        line: 8,
        top: 20,
      },
    ],
    note: 'How long each one takes. At the red line, it’s one second, and the scale grows by powers of ten',
  }),
  facts: (s) => {
    const [, steps, wrong] = jobs[s.task].ways[s.how]
    return [
      ['Takes', time(steps(s.n))],
      ['Always right', wrong ? 'no' : 'yes'],
    ]
  },
  say: (s) => {
    const [, steps, wrong] = jobs[s.task].ways[s.how],
      slow = steps(s.n) > 8
    return wrong
      ? `Quick, but not always right. ${wrong}`
      : slow
        ? 'Right, but nobody’s going to wait that long. You need a different idea.'
        : s.how === 'all'
          ? `With ${s.n.toLocaleString('en-US')} of them, simply trying everything is fine. No need to be clever.`
          : 'Always right, and quick enough. That’s the one.'
  },
  now: (s) => {
    const [, steps, wrong] = jobs[s.task].ways[s.how]
    return {
      right: wrong ? 0 : 1,
      quick: steps(s.n) <= 8 ? 1 : 0,
      bag: s.task === 'bag' ? 1 : 0,
      n: s.n,
    }
  },
})
