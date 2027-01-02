import { bench, big, dice, lasts, plural, range, type Cell, type Part } from '../kit.ts'

// The same program, and a different time on each run
type Watch = { old: boolean; tabs: number; runs: number[]; roll: number }
export const alClock = bench<Watch>({
  start: () => ({ old: false, tabs: 4, runs: [], roll: 1 }),
  above: (s) => [
    {
      pick: 'laptop',
      name: 'Laptop',
      value: s.old ? 'old' : 'new',
      options: [
        ['new', 'Timo’s new one'],
        ['old', 'the old one backstage'],
      ],
    },
    { slide: 'tabs', name: 'Other programs that are open', value: s.tabs, min: 0, max: 20 },
  ],
  below: () => [{ do: 'run', name: 'Run it', main: true }],
  act: (s, what, value) => {
    if (what === 'laptop') return { ...s, old: value === 'old' }
    if (what === 'tabs') return { ...s, tabs: Number(value) }
    const roll = dice(s.roll * 7919)
    const ms = (s.old ? 96 : 24) * (1 + roll() * 0.12 + roll() * s.tabs * 0.09)
    return { ...s, roll: s.roll + 1, runs: [...s.runs, Math.round(ms)].slice(-7) }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'bars',
        bars: s.runs.length
          ? s.runs.map((v, i) => ({
              name: 'run ' + (s.roll - s.runs.length + i),
              value: v,
              tone: i === s.runs.length - 1 ? 'hot' : undefined,
            }))
          : [{ name: 'no run yet', value: 0 }],
        top: 120,
      },
    ],
    note: 'Milliseconds to find the highest of a million cards',
  }),
  facts: (s) => [
    ['Shortest time', s.runs.length ? Math.min(...s.runs) + ' ms' : 'none yet'],
    ['Longest time', s.runs.length ? Math.max(...s.runs) + ' ms' : 'none yet'],
    ['Steps, each time', s.runs.length ? '2,000,015' : 'none yet'],
  ],
  say: (s) => {
    if (!s.runs.length) return 'The same program, and the same million cards. Run it a few times.'
    if (s.runs.length < 3) return `${s.runs.at(-1)} milliseconds. Run it again, and change nothing.`
    const r = Math.max(...s.runs) / Math.min(...s.runs)
    return r < 1.15
      ? 'Close together, but never quite the same.'
      : `The longest time is ${r.toFixed(1)} times the shortest. Nobody has touched the program.`
  },
  now: (s) => ({
    runs: s.runs.length,
    times: s.runs.length ? Math.max(...s.runs) / Math.min(...s.runs) : 0,
  }),
})

// A slow start against slow steps
type Starts = { before: number; cards: number }
const slowStart = (s: Starts, n: number) => s.before + 2 * n
const slowSteps = (n: number) => 10 + 8 * n
export const alStarts = bench<Starts>({
  start: () => ({ before: 200, cards: 20 }),
  above: (s) => [
    { slide: 'before', name: 'Steps before Ines begins', value: s.before, min: 0, max: 900, step: 50 },
    { slide: 'cards', name: 'Cards', value: s.cards, min: 5, max: 200, step: 5 },
  ],
  act: (s, what, value) => ({ ...s, [what]: Number(value) }),
  scene: (s) => ({
    parts: [
      {
        kind: 'curve',
        x: 'cards',
        y: 'steps',
        at: s.cards,
        top: 1700,
        lines: [
          { name: 'Ines', points: [0, 200].map((n) => [n, slowStart(s, n)]) },
          { name: 'Oskar', points: [0, 200].map((n) => [n, slowSteps(n)]) },
        ],
      },
    ],
  }),
  facts: (s) => [
    [`Ines: ${s.before} + 2 per card`, slowStart(s, s.cards).toLocaleString('en-US')],
    ['Oskar: 10 + 8 per card', slowSteps(s.cards).toLocaleString('en-US')],
  ],
  say: (s) => {
    const [a, b] = [slowStart(s, s.cards), slowSteps(s.cards)]
    const even = Math.max(0, (s.before - 10) / 6)
    return a < b
      ? `Ines is done first. ${s.before ? 'The long start doesn’t matter anymore.' : 'There’s nothing to catch up on.'}`
      : a === b
        ? 'A draw.'
        : `Oskar is ahead. Ines catches up at about ${Math.ceil(even)} cards, and never falls behind again.`
  },
  now: (s) => ({
    before: s.before,
    cards: s.cards,
    wins: slowStart(s, s.cards) < slowSteps(s.cards) ? 1 : 0,
  }),
})

// How far do you get with a faster computer?
type Far = { time: string; speed: string }
const second: Record<string, number> = { second: 1, minute: 60, hour: 3600, night: 36000 }
const factorial = (n: number) => range(n).reduce((p, i) => p * (i + 1), 1)
const ways: [name: string, steps: (n: number) => number][] = [
  ['n', (n) => n],
  ['n log n', (n) => n * Math.log2(Math.max(2, n))],
  ['n²', (n) => n * n],
  ['n³', (n) => n ** 3],
  ['2ⁿ', (n) => 2 ** n],
  ['n!', (n) => (n > 170 ? Infinity : factorial(n))],
]
// The largest deck that fits into the time
const most = (f: (n: number) => number, budget: number) => {
  let low = 1,
    high = 2
  while (f(high) <= budget) high *= 2
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2)
    if (f(mid) <= budget) low = mid
    else high = mid
  }
  return low
}
const reachOf = (s: Far, times: number) => ways.map(([, f]) => most(f, 1e8 * second[s.time] * times))
export const alFar = bench<Far>({
  start: () => ({ time: 'second', speed: '10' }),
  above: (s) => [
    {
      pick: 'time',
      name: 'You can wait for',
      value: s.time,
      options: Object.keys(second).map((k) => [k, 'one ' + k]),
    },
    {
      pick: 'speed',
      name: 'The new laptop is',
      value: s.speed,
      options: ['10', '100', '1000'].map((k) => [
        k,
        Number(k).toLocaleString('en-US') + ' times as fast',
      ]),
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: String(value) }),
  scene: (s) => {
    const [a, b] = [reachOf(s, 1), reachOf(s, Number(s.speed))]
    return {
      parts: [
        {
          kind: 'grid',
          heads: ['today', 'new laptop'],
          sides: ways.map(([name]) => name),
          rows: ways.map((_, i) => [
            { text: big(a[i]) },
            { text: big(b[i]), tone: b[i] > a[i] * 5 ? 'good' : b[i] > a[i] * 1.9 ? 'hot' : 'bad' },
          ]),
        },
      ],
      note: 'The largest deck that’s done in time',
    }
  },
  facts: (s) => {
    const [a, b] = [reachOf(s, 1), reachOf(s, Number(s.speed))]
    return [
      ['More cards with 2ⁿ', '+' + (b[4] - a[4])],
      ['More cards with n!', '+' + (b[5] - a[5])],
    ]
  },
  say: (s) => {
    const [a, b] = [reachOf(s, 1), reachOf(s, Number(s.speed))]
    return `With n steps, you can now handle ${Math.round(b[0] / a[0]).toLocaleString('en-US')} times as many cards. With 2ⁿ steps, it’s ${plural(b[4] - a[4], 'card')} more. For that much money.`
  },
  now: (s) => {
    const [a, b] = [reachOf(s, 1), reachOf(s, Number(s.speed))]
    return { more: b[4] - a[4], factor: b[2] / a[2] }
  },
})

// Three closed boxes, and nothing but the number of steps
type Mystery = { box: string; times: number }
const boxes: Record<string, (n: number) => number> = {
  A: (n) => 4000 + n * n,
  B: (n) => 900 + 30 * n,
  C: (n) => 50 + 40 * Math.round(Math.log2(n)),
}
const rowsOf = (s: Mystery) =>
  range(s.times + 1).map((i) => {
    const n = 10 * 2 ** i,
      steps = boxes[s.box](n)
    return { n, steps, ratio: i ? steps / boxes[s.box](n / 2) : 0 }
  })
export const alDouble = bench<Mystery>({
  start: () => ({ box: 'A', times: 1 }),
  above: (s) => [
    { pick: 'box', name: 'Box', value: s.box, options: ['A', 'B', 'C'].map((b) => [b, 'Box ' + b]) },
  ],
  below: (s) => [
    { do: 'double', name: 'Double the deck', main: true, off: s.times > 8 },
    { do: 'again', name: 'Start again', off: s.times === 1 },
  ],
  act: (s, what, value) =>
    what === 'box'
      ? { box: String(value), times: 1 }
      : { ...s, times: what === 'double' ? s.times + 1 : 1 },
  scene: (s) => ({
    parts: [
      {
        kind: 'grid',
        heads: ['cards', 'steps', 'times as many'],
        rows: rowsOf(s).map((r, i): Cell[] => [
          { text: r.n.toLocaleString('en-US') },
          { text: r.steps.toLocaleString('en-US') },
          { text: r.ratio ? '× ' + r.ratio.toFixed(2) : '', tone: i === s.times ? 'hot' : undefined },
        ]),
      },
    ],
  }),
  facts: (s) => [['Last doubling', '× ' + rowsOf(s).at(-1)!.ratio.toFixed(2)]],
  say: (s) => {
    const r = rowsOf(s).at(-1)!.ratio
    return s.times < 4
      ? 'The deck is still tiny. What the box does before it starts could hide everything else.'
      : r > 3.9
        ? 'Four times the steps for twice the cards. That’s n², and the 4,000 steps at the start have drowned in it.'
        : r > 2.2
          ? 'It’s climbing. Keep going until it stands still.'
          : r > 1.9
            ? 'Twice the cards, twice the steps. That’s n.'
            : r > 1.3
              ? 'Not clear yet. Go on.'
              : s.box === 'C'
                ? 'Twice the cards, and only 40 steps more, each time. That’s log n.'
                : 'Nearly the same number of steps. Either it doesn’t grow, or the deck’s too small to show it.'
  },
  now: (s) => ({
    ratio: +rowsOf(s).at(-1)!.ratio.toFixed(2),
    times: s.times,
    box: 'ABC'.indexOf(s.box) + 1,
  }),
})

// The steps of a loop in a loop, as a table
type Loops = { cards: number; inner: string }
const runsOn = (s: Loops, r: number, c: number) =>
  s.inner === 'all' ? true : s.inner === 'later' ? c > r : c > r && c <= r + 2
const allSteps = (s: Loops) =>
  range(s.cards).reduce((n, r) => n + range(s.cards).filter((c) => runsOn(s, r, c)).length, 0)
export const alLoops = bench<Loops>({
  start: () => ({ cards: 6, inner: 'all' }),
  above: (s) => [
    { slide: 'cards', name: 'Cards', value: s.cards, min: 2, max: 12 },
    {
      pick: 'inner',
      name: 'For each card, the inner loop looks at',
      value: s.inner,
      options: [
        ['all', 'all cards'],
        ['later', 'the cards after it'],
        ['two', 'the next two'],
      ],
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'cards' ? Number(value) : value }) as Loops,
  scene: (s) => ({
    parts: [
      {
        kind: 'grid',
        sides: range(s.cards).map((i) => 'card ' + (i + 1)),
        rows: range(s.cards).map((r) =>
          range(s.cards).map((c): Cell => ({ text: '', tone: runsOn(s, r, c) ? 'hot' : 'off' })),
        ),
      },
    ],
    note: 'Each yellow square is one step of the inner loop',
  }),
  facts: (s) => [
    ['Steps', allSteps(s)],
    ['With twice the cards', allSteps({ ...s, cards: s.cards * 2 })],
  ],
  say: (s) => {
    const n = s.cards
    return s.inner === 'all'
      ? `${n} × ${n} = ${n * n}. The steps fill the whole square.`
      : s.inner === 'later'
        ? `${n} × ${n - 1} / 2 = ${(n * (n - 1)) / 2}. That’s a triangle, and a bit less than half of the square. Twice the cards still make it four times as large.`
        : 'A loop in a loop, and yet it’s only a narrow strip. Twice the cards, about twice the steps.'
  },
  now: (s) => ({ cards: s.cards, steps: allSteps(s) }),
})

// From a million cards to one
type Cuts = { past: number[] }
export const alHalves = bench<Cuts>({
  start: () => ({ past: [1000000] }),
  below: (s) => {
    const n = s.past.at(-1)!
    return [
      { do: 'half', name: 'Throw half away', main: true, off: n === 1 },
      { do: 'some', name: 'Throw 100,000 away', off: n <= 100000 },
      { do: 'one', name: 'Throw one away', off: n === 1 },
      { do: 'again', name: 'Start again', off: s.past.length === 1 },
    ]
  },
  act: (s, what) => {
    const n = s.past.at(-1)!
    if (what === 'again') return { past: [1000000] }
    const next = what === 'half' ? Math.floor(n / 2) : what === 'some' ? n - 100000 : n - 1
    return { past: [...s.past, next] }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'row',
        from: 0,
        wide: 5,
        cells: s.past.slice(-25).map((n, i, all) => ({
          text: n.toLocaleString('en-US'),
          tone: i === all.length - 1 ? 'hot' : 'soft',
        })),
        ...(s.past.length > 25 && { from: s.past.length - 25 }),
      },
    ],
  }),
  facts: (s) => [
    ['Moves', s.past.length - 1],
    ['Cards left', s.past.at(-1)!.toLocaleString('en-US')],
  ],
  say: (s) => {
    const n = s.past.at(-1)!,
      moves = s.past.length - 1
    return n === 1
      ? `From a million to one in ${plural(moves, 'move')}. For two million, it would take just one move more.`
      : moves === 0
        ? 'A million cards on the table. How do you get down to one?'
        : n > 500000
          ? 'Half of a large pile is a lot. Taking away the same amount each time gets slow later on.'
          : `${n.toLocaleString('en-US')} left.`
  },
  now: (s) => ({ moves: s.past.length - 1, left: s.past.at(-1)! }),
})

// Best, worst and average: where’s the card today?
type Luck = { where: string; counts: number[]; roll: number; order: number[] }
export const alLuck = bench<Luck>({
  start: () => ({ where: 'any', counts: range(10).map(() => 0), roll: 1, order: [] }),
  above: (s) => [
    {
      pick: 'where',
      name: 'The wanted card is',
      value: s.where,
      options: [
        ['any', 'anywhere'],
        ['front', 'mostly in front'],
        ['gone', 'not in the deck'],
      ],
    },
  ],
  below: () => [
    { do: 'one', name: 'One evening', main: true },
    { do: 'many', name: '100 evenings' },
  ],
  act: (s, what, value) => {
    if (what === 'where')
      return { ...s, where: String(value), counts: range(10).map(() => 0), order: [] }
    const roll = dice(s.roll * 104729),
      counts = [...s.counts]
    let at = 0
    for (const _ of range(what === 'many' ? 100 : 1)) {
      at =
        s.where === 'gone'
          ? 10
          : s.where === 'any'
            ? Math.floor(roll() * 10)
            : Math.min(9, Math.floor(-Math.log(1 - roll()) * 2))
      counts[Math.min(9, at)]++
    }
    const rest = range(9).map((i) => i + 1)
    return {
      ...s,
      roll: s.roll + 1,
      counts,
      order: what === 'one' ? range(10).map((i) => (i === at ? 0 : rest[(i * 7 + s.roll) % 9])) : [],
    }
  },
  scene: (s) => {
    const most = Math.max(4, ...s.counts),
      at = s.order.indexOf(0)
    const parts: Part[] = [
      {
        kind: 'bars',
        bars: s.counts.map((v, i) => ({ name: String(i + 1), value: v })),
        top: most,
      },
    ]
    if (s.order.length)
      parts.unshift({
        kind: 'row',
        cards: true,
        from: false,
        cells: s.order.map((v, i) => ({
          text: v === 0 ? 'Q♥' : at >= 0 && i > at ? '?' : String(v + 1),
          tone: v === 0 ? 'hot' : at < 0 || i < at ? 'soft' : undefined,
        })),
      })
    return { parts, note: 'How many evenings took 1, 2, 3 … looks' }
  },
  facts: (s) => {
    const n = s.counts.reduce((a, b) => a + b, 0),
      used = range(10).filter((i) => s.counts[i])
    return [
      ['Evenings', n],
      ['Best', n ? used[0] + 1 : '–'],
      ['Average', n ? (s.counts.reduce((a, c, i) => a + c * (i + 1), 0) / n).toFixed(1) : '–'],
      ['Worst', n ? used.at(-1)! + 1 : '–'],
    ]
  },
  say: (s) => {
    const n = s.counts.reduce((a, b) => a + b, 0)
    if (!n) return 'Each evening, Timo looks for the queen of hearts, card by card.'
    if (s.where === 'gone')
      return 'Ten looks, every time. You only know that it’s missing after the last card.'
    if (n < 50) return 'A few evenings say nothing about the average. Play some more.'
    return s.where === 'any'
      ? 'Every place is equally likely, so the bars are about the same height, and the average is in the middle: 5.5.'
      : 'If the card is usually near the front, the average drops. The worst evening stays as bad as it was.'
  },
  now: (s) => {
    const n = s.counts.reduce((a, b) => a + b, 0)
    return {
      evenings: n,
      average: n ? +(s.counts.reduce((a, c, i) => a + c * (i + 1), 0) / n).toFixed(2) : 0,
      best: s.counts.findIndex((c) => c) + 1,
      worst:
        range(10).findLast((i) => s.counts[i]) === undefined
          ? 0
          : range(10).findLast((i) => s.counts[i])! + 1,
    }
  },
})

// Three jobs, one old laptop, forty minutes
type Evening = { doubles: string; evening: string; order: string }
type Choice = { name: string; write: number; steps: number; memory: number }
const jobs: { id: keyof Evening; name: string; ways: Record<string, Choice> }[] = [
  {
    id: 'doubles',
    name: 'Was one of 2,000,000 ticket numbers sold twice?',
    ways: {
      pairs: { name: 'compare all pairs', write: 2, steps: 2e12, memory: 0.1 },
      boxes: { name: 'a box for every possible number', write: 4, steps: 1.2e10, memory: 10 },
      sort: { name: 'sort, then check neighbors', write: 6, steps: 4.4e7, memory: 0.1 },
    },
  },
  {
    id: 'evening',
    name: 'Which of 40 acts fill exactly three hours?',
    ways: {
      groups: { name: 'try all groups', write: 3, steps: 2 ** 40, memory: 0.1 },
      table: { name: 'a table with a row for each act', write: 16, steps: 7200, memory: 0.1 },
    },
  },
  {
    id: 'order',
    name: 'What’s the best order for 13 acts?',
    ways: {
      orders: { name: 'try all orders', write: 3, steps: 13 * factorial(13), memory: 0.1 },
      clever: { name: 'best order for each group first', write: 30, steps: 1.4e6, memory: 0.1 },
    },
  },
]
const plan = (s: Evening) => jobs.map((j) => j.ways[s[j.id]])
const minutesOf = (c: Choice) => c.write + c.steps / 1e8 / 60
export const alCurtain = bench<Evening>({
  start: () => ({ doubles: 'pairs', evening: 'groups', order: 'orders' }),
  above: (s) =>
    jobs.map((j) => ({
      pick: j.id,
      name: j.name,
      value: s[j.id],
      options: Object.entries(j.ways).map(([k, w]): [string, string] => [k, w.name]),
    })),
  act: (s, what, value) => ({ ...s, [what]: String(value) }),
  scene: (s) => {
    let at = 0
    const rows = plan(s).map((c, i) => {
      const from = at,
        mid = from + c.write
      at = from + minutesOf(c)
      return {
        name: ['Tickets', 'Three hours', 'Order'][i],
        bars: [
          { id: i + 'w', from, to: mid, text: 'write', tone: 'new' as const },
          { id: i + 'r', from: mid, to: Math.max(at, mid + 0.2), text: 'run', tone: 'hot' as const },
        ],
      }
    })
    return {
      parts: [
        { kind: 'spans', rows, to: Math.max(50, Math.ceil(at / 10) * 10), unit: 'minutes', line: 40 },
      ],
      note: 'Green is writing, yellow is running, and the line is the curtain',
    }
  },
  facts: (s) => [
    ['Everything done after', lasts(plan(s).reduce((t, c) => t + minutesOf(c), 0) * 60)],
    ['Most memory', Math.max(...plan(s).map((c) => c.memory)) + ' GB of 8 GB'],
  ],
  say: (s) => {
    const total = plan(s).reduce((t, c) => t + minutesOf(c), 0)
    if (plan(s).some((c) => c.memory > 8))
      return 'Ten billion boxes take 10 GB, and the laptop has 8. It would stop long before the end.'
    return total <= 40
      ? 'Done before the curtain. And one of the three jobs was best left to brute force.'
      : total > 120
        ? 'The audience will be home long before that’s finished. Which job takes up most of the time?'
        : `About ${Math.round(total)} minutes. Everything runs quickly enough now, but writing takes time, too.`
  },
  now: (s) => ({
    minutes: +plan(s)
      .reduce((t, c) => t + minutesOf(c), 0)
      .toFixed(1),
    memory: Math.max(...plan(s).map((c) => c.memory)),
  }),
})
