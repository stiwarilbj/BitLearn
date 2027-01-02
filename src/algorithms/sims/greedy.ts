import { bench, film, plural, range, type Part, type Shot, type Tone } from '../kit.ts'

// The largest coin first
type Coins = { set: string; amount: number }
export const sets: Record<string, number[]> = {
  euro: [50, 20, 10, 5, 2, 1],
  odd: [4, 3, 1],
  gap: [25, 10, 1],
}
export const largest = (coins: number[], amount: number) => {
  const out: number[] = []
  for (const c of coins)
    while (amount >= c) {
      out.push(c)
      amount -= c
    }
  return out
}
export const fewest = (coins: number[], amount: number) => {
  const best: number[][] = [[]]
  for (let n = 1; n <= amount; n++) {
    let way: number[] | undefined
    for (const c of coins)
      if (n >= c && (!way || best[n - c].length + 1 < way.length)) way = [c, ...best[n - c]]
    best.push(way!)
  }
  return best[amount].sort((a, b) => b - a)
}
export const alCoins = bench<Coins>({
  start: () => ({ set: 'euro', amount: 38 }),
  above: (s) => [
    {
      pick: 'set',
      name: 'The coins in this country',
      value: s.set,
      options: [
        ['euro', '50, 20, 10, 5, 2, 1'],
        ['gap', '25, 10, 1'],
        ['odd', '4, 3, 1'],
      ],
    },
    { slide: 'amount', name: 'Pay', value: s.amount, min: 1, max: 60, show: `${s.amount} cents` },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'amount' ? Number(value) : value }),
  scene: (s) => {
    const a = largest(sets[s.set], s.amount),
      b = fewest(sets[s.set], s.amount),
      bad = a.length > b.length
    return {
      parts: [
        {
          kind: 'row',
          name: 'The largest coin first',
          from: false,
          wide: 12,
          cells: a.map((c) => ({ text: String(c), tone: bad ? 'bad' : 'good' })),
        },
        {
          kind: 'row',
          name: 'The fewest coins possible',
          from: false,
          wide: 12,
          cells: b.map((c) => ({ text: String(c), tone: 'good' })),
        },
      ],
    }
  },
  facts: (s) => [
    ['Largest first', plural(largest(sets[s.set], s.amount).length, 'coin')],
    ['Possible', plural(fewest(sets[s.set], s.amount).length, 'coin')],
  ],
  say: (s) => {
    const a = largest(sets[s.set], s.amount).length,
      b = fewest(sets[s.set], s.amount).length
    return a > b
      ? `Taking the largest coin first costs ${plural(a - b, 'coin')} too many. It looked good at the beginning, and then there was only small change left.`
      : s.set === 'euro'
        ? 'The same number. With these coins, the largest one is always right, whatever you have to pay.'
        : 'The same number, for this amount. But is it like that for every amount?'
  },
  now: (s) => ({ more: largest(sets[s.set], s.amount).length - fewest(sets[s.set], s.amount).length }),
})

// As many acts as possible
type Act = [name: string, from: number, to: number]
export const acts: Act[] = [
  ['A', 0, 13],
  ['B', 1, 5],
  ['C', 3, 7],
  ['D', 4, 8],
  ['E', 6, 10],
  ['F', 9, 12],
  ['G', 11, 15],
  ['H', 13, 17],
  ['I', 14, 18],
  ['J', 16, 20],
]
const clash = (a: Act, b: Act) => a[1] < b[2] && b[1] < a[2]
type Rule = { rule: string }
const rules: Record<string, [(a: Act) => number, string]> = {
  start: [(a) => a[1], 'starts first'],
  short: [(a) => a[2] - a[1], 'is the shortest'],
  few: [(a) => acts.filter((b) => b !== a && clash(a, b)).length, 'overlaps the fewest others'],
  end: [(a) => a[2], 'ends first'],
}
export const alActs = film<Rule>({
  start: () => ({ rule: 'start' }),
  above: (s) => [
    {
      pick: 'rule',
      name: 'Of all acts that still fit, take the one that …',
      value: s.rule,
      options: [
        ['start', 'starts first'],
        ['short', 'is the shortest'],
        ['few', 'overlaps the fewest'],
        ['end', 'ends first'],
      ],
    },
  ],
  shots: ({ rule }) => {
    const all: Shot[] = [],
      taken: Act[] = [],
      out: Act[] = []
    const shot = (line: string, now?: Act) =>
      all.push({
        parts: [
          {
            kind: 'spans',
            to: 20,
            unit: 'quarter hours',
            rows: acts.map((a) => ({
              name: a[0],
              bars: [
                {
                  id: a[0],
                  from: a[1],
                  to: a[2],
                  tone: (a === now
                    ? 'hot'
                    : taken.includes(a)
                      ? 'good'
                      : out.includes(a)
                        ? 'off'
                        : undefined) as Tone | undefined,
                },
              ],
            })),
          },
        ],
        say: line,
        facts: [['Acts on the program', taken.length]],
        now: { acts: taken.length },
      })
    shot('Ten acts want to perform, and there’s one stage. As many as possible should get a turn.')
    for (;;) {
      const left = acts
        .filter((a) => !taken.includes(a) && !out.includes(a))
        .sort((a, b) => rules[rule][0](a) - rules[rule][0](b))
      if (!left.length) break
      const a = left[0]
      taken.push(a)
      const gone = left.slice(1).filter((b) => clash(a, b))
      out.push(...gone)
      shot(
        `${a[0]} ${rules[rule][1]}, so it’s in. ${gone.length ? `${gone.map((g) => g[0]).join(', ')} can’t perform anymore.` : 'It doesn’t get in anybody’s way.'}`,
        a,
      )
    }
    shot(
      taken.length === 4
        ? 'Four acts. There’s no plan with five.'
        : `Only ${plural(taken.length, 'act')}. There’s a plan with four.`,
    )
    return all
  },
  pace: 900,
})

// Turn a perfect plan into the greedy one
type Swap = { done: number[]; clashes: number; last: number }
const greedy: [number, number][] = [
  [0, 3],
  [4, 6],
  [6, 9],
  [10, 14],
]
const other: [number, number][] = [
  [1, 5],
  [5, 8],
  [8, 12],
  [12, 16],
]
const plan = (s: Swap) => other.map((o, i) => (s.done.includes(i) ? greedy[i] : o))
const bumps = (s: Swap) => {
  const p = plan(s)
  return range(3).filter((i) => p[i][1] > p[i + 1][0])
}
export const alSwap = bench<Swap>({
  start: () => ({ done: [], clashes: 0, last: -1 }),
  tap: (s, what) =>
    /^o\d$/.test(what) && !s.done.includes(Number(what[1]))
      ? `Swap act ${Number(what[1]) + 1}`
      : undefined,
  act: (s, _, value) => {
    const i = Number(String(value)[1]),
      next = { ...s, done: [...s.done, i], last: i }
    return bumps(next).length ? { ...next, clashes: s.clashes + 1 } : next
  },
  scene: (s) => {
    const p = plan(s),
      bad = bumps(s)
    return {
      parts: [
        {
          kind: 'spans',
          to: 16,
          unit: 'quarter hours',
          rows: [
            {
              name: 'Ends first',
              bars: greedy.map(([from, to], i) => ({
                id: 'g' + i,
                from,
                to,
                text: String(i + 1),
                tone: 'good',
              })),
            },
            {
              name: 'Perfect plan',
              bars: p.map(([from, to], i) => ({
                id: 'o' + i,
                from,
                to,
                text: String(i + 1),
                tone:
                  bad.includes(i) || bad.includes(i - 1) ? 'bad' : s.done.includes(i) ? 'good' : 'hot',
              })),
            },
          ],
        },
      ],
      note: 'Tap a yellow act to swap it for the green one with the same number above it',
    }
  },
  facts: (s) => [
    ['Acts in the plan', 4],
    ['Swapped', `${s.done.length} of 4`],
    ['Overlaps', bumps(s).length],
  ],
  say: (s) =>
    bumps(s).length
      ? 'Now two acts overlap. This swap came too early, because the act before it still ends too late.'
      : !s.done.length
        ? 'Somebody brings a perfect plan with four acts. Turn it into the one above, without ever breaking it.'
        : s.done.length === 4
          ? 'Both plans are the same now, and the number never went down. So the one above was perfect, too.'
          : `This act ends ${other[s.last][1] - greedy[s.last][1]} quarter hours earlier now. So the next one has even more room than before.`,
  now: (s) => ({ same: s.done.length, clashes: s.clashes }),
})

// Who’s late the least?
type Late = { order: string[]; moves: number }
export const sewing: Record<string, [hours: number, due: number]> = {
  Cape: [3, 6],
  Vest: [2, 8],
  Dress: [1, 9],
  Coat: [4, 9],
  Mask: [3, 14],
  Boots: [2, 15],
}
const when = (order: string[]) => {
  let t = 0
  return order.map((n) => {
    const from = t
    t += sewing[n][0]
    return { n, from, to: t, late: Math.max(0, t - sewing[n][1]) }
  })
}
export const alLate = bench<Late>({
  start: () => ({ order: ['Dress', 'Boots', 'Mask', 'Vest', 'Coat', 'Cape'], moves: 0 }),
  tap: (s, what) => (s.order.includes(what) && s.order[0] !== what ? `${what} to the front` : undefined),
  act: (s, _, value) => ({
    order: [String(value), ...s.order.filter((n) => n !== value)],
    moves: s.moves + 1,
  }),
  scene: (s) => ({
    parts: [
      {
        kind: 'spans',
        to: 15,
        unit: 'hours',
        rows: when(s.order).map((w) => ({
          name: `${w.n}, by ${sewing[w.n][1]}`,
          bars: [
            {
              id: w.n,
              from: w.from,
              to: w.to,
              text: w.late ? '+' + w.late : '',
              tone: (w.late ? 'bad' : 'good') as Tone,
            },
          ],
        })),
      },
    ],
    note: 'Tap a bar, and this costume gets sewn first. A red number says how many hours too late it is',
  }),
  facts: (s) => [
    ['The latest one', plural(Math.max(...when(s.order).map((w) => w.late)), 'hour') + ' late'],
    ['Costumes that are late', when(s.order).filter((w) => w.late).length],
  ],
  say: (s) => {
    const w = when(s.order),
      most = Math.max(...w.map((x) => x.late)),
      who = w.find((x) => x.late === most)!
    return most <= 1
      ? 'Only one hour, and nobody can do better. Look at the deadlines: they go up from top to bottom.'
      : `${who.n} is the worst: ready after ${who.to} hours, but needed after ${sewing[who.n][1]}.`
  },
  now: (s) => ({ late: Math.max(...when(s.order).map((w) => w.late)) }),
})

// The cheapest ropes
const lamps: Record<string, [number, number]> = {
  A: [0, 1],
  B: [1, 0],
  C: [1, 2],
  D: [2, 1],
  E: [3, 0],
  F: [3, 2],
  G: [4, 1],
}
export const ropes: [string, number][] = [
  ['CD', 2],
  ['AC', 3],
  ['DF', 3],
  ['AB', 4],
  ['DE', 4],
  ['BD', 5],
  ['EG', 5],
  ['BC', 6],
  ['CF', 6],
  ['FG', 6],
  ['BE', 7],
  ['EF', 8],
]
const cost = (r: string) => ropes.find(([n]) => n === r)![1]
const knots = (names: string[], list: string[]) => {
  const of = new Map(names.map((n) => [n, n]))
  const top = (n: string): string => (of.get(n) === n ? n : top(of.get(n)!))
  const circles: string[] = []
  for (const r of list) {
    const a = top(r[0]),
      b = top(r[1])
    if (a === b) circles.push(r)
    else of.set(a, b)
  }
  return { groups: new Set(names.map(top)).size, circles }
}
type Ropes = { taken: string[] }
export const alRopes = bench<Ropes>({
  start: () => ({ taken: ['EF'] }),
  tap: (s, what, text) =>
    /^[A-G]{2}$/.test(text) ? `${s.taken.includes(text) ? 'Take off' : 'Hang up'} ${text}` : undefined,
  act: (s, _, value) => {
    const r = ropes[Number(value)][0]
    return { taken: s.taken.includes(r) ? s.taken.filter((t) => t !== r) : [...s.taken, r] }
  },
  scene: (s) => {
    const { circles } = knots(Object.keys(lamps), s.taken)
    return {
      parts: [
        {
          kind: 'web',
          high: 210,
          nodes: Object.entries(lamps).map(([id, [x, y]]) => ({
            id,
            text: id,
            x,
            y,
            tone: (s.taken.some((r) => r.includes(id)) ? 'good' : undefined) as Tone | undefined,
          })),
          ways: ropes.map(([r, n]) => ({
            from: r[0],
            to: r[1],
            text: String(n),
            tone: (circles.includes(r) ? 'bad' : s.taken.includes(r) ? 'good' : 'gone') as Tone,
          })),
        },
        {
          kind: 'row',
          from: false,
          wide: 6,
          cells: ropes.map(([r, n]) => ({
            text: r,
            sub: `${n} m`,
            tone: (circles.includes(r) ? 'bad' : s.taken.includes(r) ? 'good' : undefined) as
              Tone | undefined,
          })),
        },
      ],
      note: 'The ropes below are sorted by length. Tap one to hang it up or take it off',
    }
  },
  facts: (s) => [
    ['Meters', s.taken.reduce((n, r) => n + cost(r), 0)],
    ['Groups', knots(Object.keys(lamps), s.taken).groups],
    ['Useless ropes', knots(Object.keys(lamps), s.taken).circles.length],
  ],
  say: (s) => {
    const { groups, circles } = knots(Object.keys(lamps), s.taken),
      m = s.taken.reduce((n, r) => n + cost(r), 0)
    return circles.length
      ? `${circles.join(', ')} closes a circle. Its two ends were connected already, so it’s wasted rope.`
      : groups > 1
        ? `${plural(groups, 'group')}. A rope between two different groups always brings you further.`
        : m === 21
          ? 'Everything’s connected with 21 meters, and there’s no net with less.'
          : `Everything’s connected, with ${m} meters. It can be done with 21.`
  },
  now: (s) => ({
    groups: knots(Object.keys(lamps), s.taken).groups,
    meters: s.taken.reduce((n, r) => n + cost(r), 0),
  }),
})

// Grow from one lamp
export const garden: Record<string, [number, number]> = {
  A: [0, 0.3],
  B: [1.1, 0],
  C: [0.5, 1.2],
  D: [1.7, 0.9],
  E: [2.5, 0.1],
  F: [2.6, 1.5],
  G: [3.5, 0.7],
  H: [1.2, 2],
  I: [3.6, 2],
}
const bulbs = Object.keys(garden)
const apart = (a: string, b: string) =>
  Math.round(10 * Math.hypot(garden[a][0] - garden[b][0], garden[a][1] - garden[b][1]))
type Grow = { net: string[]; ropes: [string, string][]; sum: number }
const near = (net: string[], n: string) =>
  net.map((m) => [m, apart(m, n)] as [string, number]).sort((a, b) => a[1] - b[1])[0]
const least = (() => {
  const net = ['A']
  let sum = 0
  while (net.length < bulbs.length) {
    const best = bulbs
      .filter((b) => !net.includes(b))
      .map((b) => [b, near(net, b)[1]] as [string, number])
      .sort((a, b) => a[1] - b[1])[0]
    net.push(best[0])
    sum += best[1]
  }
  return sum
})()
export const alGrow = bench<Grow>({
  start: () => ({ net: [], ropes: [], sum: 0 }),
  tap: (s, what) =>
    !bulbs.includes(what) || s.net.includes(what)
      ? undefined
      : s.net.length
        ? `Connect ${what}`
        : `Begin at ${what}`,
  act: (s, _, value) => {
    const n = String(value)
    if (!s.net.length) return { ...s, net: [n] }
    const [m, far] = near(s.net, n)
    return { net: [...s.net, n], ropes: [...s.ropes, [m, n]], sum: s.sum + far }
  },
  scene: (s) => {
    const wait = bulbs.filter((b) => !s.net.includes(b))
    const low = s.net.length ? Math.min(...wait.map((b) => near(s.net, b)[1])) : 0
    return {
      parts: [
        {
          kind: 'web',
          high: 240,
          nodes: bulbs.map((b) => ({
            id: b,
            text: b,
            x: garden[b][0],
            y: garden[b][1],
            sub: s.net.includes(b) ? 'on' : s.net.length ? `${near(s.net, b)[1]} m` : '–',
            tone: (s.net.includes(b)
              ? 'good'
              : s.net.length && near(s.net, b)[1] === low
                ? 'hot'
                : undefined) as Tone | undefined,
          })),
          ways: s.ropes.map(([a, b]) => ({ from: a, to: b, tone: 'good' })),
        },
      ],
      note: 'Each number says how far it is to the net, and not to where you began',
    }
  },
  facts: (s) => [
    ['Lamps', `${s.net.length} of ${bulbs.length}`],
    ['Meters', s.sum],
  ],
  say: (s) =>
    !s.net.length
      ? 'Tap any lamp to begin. The result will have the same length, wherever you start.'
      : s.net.length === bulbs.length
        ? s.sum <= least
          ? `All connected with ${s.sum} meters. No net is shorter.`
          : `All connected with ${s.sum} meters. It can be done with ${least}.`
        : s.net.length === 1
          ? `${s.net[0]} is on. Which lamp is the closest to it?`
          : `${s.net.at(-1)} is on. Look again at the numbers: some of them got smaller, because the net came closer.`,
  now: (s) => ({ lamps: s.net.length, meters: s.sum }),
})

// Short names for common things
type Huff = { trees: Tree[]; bits: number }
type Tree = { name: string; n: number; kids?: [Tree, Tree] }
export const cues: Tree[] = [
  { name: 'light', n: 30 },
  { name: 'song', n: 14 },
  { name: 'drop', n: 12 },
  { name: 'fog', n: 7 },
  { name: 'rain', n: 5 },
  { name: 'bell', n: 3 },
]
export const alNames = bench<Huff & { from: string }>({
  start: () => ({ trees: cues, bits: 0, from: '' }),
  tap: (s, what) =>
    !s.trees.some((t) => t.name === what)
      ? undefined
      : !s.from
        ? `Take ${what} ${s.trees.find((t) => t.name === what)!.n}`
        : s.from === what
          ? `Not ${what} after all`
          : `Join with ${what} ${s.trees.find((t) => t.name === what)!.n}`,
  act: (s, _, value) => {
    const to = String(value)
    if (!s.from) return { ...s, from: to }
    if (s.from === to) return { ...s, from: '' }
    const a = s.trees.find((t) => t.name === s.from)!,
      b = s.trees.find((t) => t.name === to)!,
      n = a.n + b.n
    const made: Tree = { name: `${a.name}+${b.name}`, n, kids: [a, b] }
    return {
      trees: s.trees.flatMap((t) => (t === a ? [made] : t === b ? [] : [t])),
      bits: s.bits + n,
      from: '',
    }
  },
  scene: (s) => {
    const nodes: Extract<Part, { kind: 'tree' }>['nodes'] = []
    const walk = (t: Tree, root: boolean, code: string) => {
      nodes.push({
        id: t.name,
        text: t.kids ? String(t.n) : t.name,
        sub: t.kids ? undefined : s.trees.length === 1 ? code : String(t.n),
        kids: (t.kids ?? []).map((k, i) => [k.name, String(i)]),
        tone: t.name === s.from ? 'hot' : t.kids ? (root ? 'new' : undefined) : 'good',
      })
      t.kids?.forEach((k, i) => walk(k, false, code + i))
    }
    s.trees.forEach((t) => walk(t, true, ''))
    return {
      parts: [{ kind: 'tree', nodes, roots: s.trees.map((t) => t.name), calls: true }],
      note:
        s.trees.length === 1
          ? 'Going left is a 0, and going right is a 1. That’s the code under each word'
          : 'Each number says how often it’s said in one evening. Tap two at the top to join them',
    }
  },
  facts: (s) => [
    ['Signals so far', s.bits],
    ['Still separate', s.trees.length],
  ],
  say: (s) =>
    s.from
      ? `${s.from.includes('+') ? 'This group' : s.from[0].toUpperCase() + s.from.slice(1)}, together with which one?`
      : s.trees.length === 1
        ? s.bits <= 161
          ? 'One evening takes 161 signals. No other code does it with fewer. With three signals for each, it’d be 213.'
          : `One evening takes ${s.bits} signals. It can be done with 161.`
        : s.trees.length === 6
          ? 'Six calls for the stage. Joining two of them makes both of their codes one signal longer.'
          : 'Everything below the joined one just got one signal longer. So who should go down next?',
  now: (s) => ({ left: s.from ? 9 : s.trees.length, bits: s.bits }),
})

// Half a cape is useless
type Bag = { bag: string[]; cut: boolean }
export const things: [string, number, number][] = [
  ['Cape', 6, 30],
  ['Mask', 5, 24],
  ['Sword', 5, 23],
  ['Wig', 3, 9],
  ['Fan', 1, 2],
]
const LIMIT = 10
export const alBag = bench<Bag>({
  start: () => ({ bag: ['Cape'], cut: false }),
  above: (s) => [{ turn: 'cut', name: 'Things can be cut into pieces', on: s.cut }],
  below: () => [{ do: 'best', name: 'Always the best value per kilo' }],
  tap: (s, what) => {
    const t = things[Number(what)]
    return !t || s.cut ? undefined : s.bag.includes(t[0]) ? `Leave the ${t[0]}` : `Pack the ${t[0]}`
  },
  act: (s, what, value) => {
    if (what === 'cut') return { bag: [], cut: !s.cut }
    const load = (bag: string[]) => bag.reduce((n, b) => n + things.find((t) => t[0] === b)![1], 0)
    if (what === 'best')
      return {
        ...s,
        bag: things.reduce<string[]>(
          (bag, t) => (s.cut || load(bag) + t[1] <= LIMIT ? [...bag, t[0]] : bag),
          [],
        ),
      }
    const name = things[Number(value)][0]
    return { ...s, bag: s.bag.includes(name) ? s.bag.filter((b) => b !== name) : [...s.bag, name] }
  },
  scene: (s) => {
    let at = 0
    const bars = things
      .filter((t) => s.bag.includes(t[0]))
      .map((t) => {
        const from = at
        at += s.cut ? Math.max(0, Math.min(t[1], LIMIT - at)) : t[1]
        return { id: t[0], from, to: at, text: t[0], tone: (at > LIMIT ? 'bad' : 'good') as Tone }
      })
      .filter((b) => b.to > b.from)
    return {
      parts: [
        {
          kind: 'row',
          from: false,
          cells: things.map((t) => ({
            text: t[0],
            sub: `${t[1]} kg, $${t[2]}`,
            tone: (s.bag.includes(t[0]) ? 'good' : undefined) as Tone | undefined,
          })),
        },
        { kind: 'spans', to: 16, unit: 'kilos', line: LIMIT, rows: [{ name: 'Bag', bars }] },
      ],
      note: 'From left to right, they get worse per kilo. The bag holds 10 kilos',
    }
  },
  facts: (s) => [
    ['Kilos', fill(s).kilos],
    ['Worth', '$' + fill(s).worth.toFixed(s.cut ? 1 : 0)],
  ],
  say: (s) => {
    const { kilos, worth } = fill(s)
    return s.cut
      ? s.bag.length
        ? 'The whole cape, and then four fifths of the mask. If you can cut, the best value per kilo is always right.'
        : 'Now you may take a part of each thing, like flour or gold dust.'
      : kilos > LIMIT
        ? `${kilos} kilos are too much. Take something out.`
        : worth >= 47
          ? 'Mask and sword, and the bag is completely full. The best thing of all stays at home.'
          : s.bag[0] === 'Cape' && s.bag.length === 3
            ? `$${worth}. The cape is the best per kilo, but after it, nothing good fits anymore.`
            : `$${worth}. ${plural(LIMIT - kilos, 'kilo')} are still free.`.replace(
                '1 kilo are',
                '1 kilo is',
              )
  },
  now: (s) => ({ worth: fill(s).kilos > LIMIT ? 0 : Math.floor(fill(s).worth), cut: s.cut ? 1 : 0 }),
})
function fill(s: Bag) {
  let kilos = 0,
    worth = 0
  for (const t of things) {
    if (!s.bag.includes(t[0])) continue
    const part = s.cut ? Math.max(0, Math.min(1, (LIMIT - kilos) / t[1])) : 1
    kilos += t[1] * part
    worth += t[2] * part
  }
  return { kilos, worth }
}
