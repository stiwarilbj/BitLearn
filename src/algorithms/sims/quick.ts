import {
  an,
  bench,
  deal,
  dice,
  film,
  plural,
  range,
  shuffled,
  type Part,
  type Shot,
  type Tone,
} from '../kit.ts'

const say = (n: number) => Math.round(n).toLocaleString('en-US')

// One card decides who goes left and who goes right
type Parted = { pivot: number }
const nine = [7, 2, 9, 4, 1, 8, 5, 3, 6]
export const alPart = film<Parted>({
  start: () => ({ pivot: 8 }),
  above: (s) => [
    {
      pick: 'pivot',
      name: 'The card that decides',
      value: String(s.pivot),
      options: nine.map((c, i) => [String(i), String(c)]),
    },
  ],
  act: (_, __, value) => ({ pivot: Number(value) }),
  shots: ({ pivot }) => {
    const a = [...nine],
      out: Shot[] = [],
      p = a[pivot]
    let edge = 0,
      looks = 0,
      swaps = 0
    const shot = (line: string, at = -1, done = false) =>
      out.push({
        parts: [
          deal(
            a,
            (i) =>
              a[i] === p
                ? 'hot'
                : i < edge
                  ? 'new'
                  : (done && i > edge) || (i < at + 1 && i >= edge)
                    ? 'bad'
                    : undefined,
            done ? [[a.indexOf(p), 'for good']] : [[edge, 'edge']],
            { ids: a, from: 1 },
          ),
        ],
        say: line,
        facts: [
          ['Looks', looks],
          ['Swaps', swaps],
          ['Smaller than it', a.filter((c) => c < p).length],
        ],
        now: { place: done ? a.indexOf(p) + 1 : 0 },
      })
    const swap = (i: number, k: number) => {
      if (i === k) return
      ;[a[i], a[k]] = [a[k], a[i]]
      swaps++
    }
    shot(`The ${p} decides. It moves out of the way, to the end.`)
    swap(pivot, 8)
    shot('Left of the edge, there’ll only be smaller cards. At the start, there’s nothing there.')
    for (let i = 0; i < 8; i++) {
      looks++
      if (a[i] < p) {
        const c = a[i]
        swap(i, edge)
        edge++
        shot(`The ${c} is smaller than the ${p}. It goes to the edge, and the edge moves on.`, i)
      } else shot(`The ${a[i]} is larger. It stays where it is.`, i)
    }
    swap(edge, 8)
    shot(
      `The ${p} goes to the edge. ${plural(edge, 'card')} on the left, ${plural(8 - edge, 'card')} on the right, and the ${p} will never move again.`,
      -1,
      true,
    )
    return out
  },
  pace: 480,
})

// Tap the card that should decide about its pile
type Piles = { cards: number[]; fixed: number[]; looks: number }
const pileOf = (s: Piles, i: number) => {
  let from = i,
    to = i
  while (from > 0 && !s.fixed.includes(s.cards[from - 1])) from--
  while (to < s.cards.length - 1 && !s.fixed.includes(s.cards[to + 1])) to++
  return [from, to] as const
}
const alone = (s: Piles) => {
  const fixed = [...s.fixed]
  s.cards.forEach((c, i) => {
    const [from, to] = pileOf({ ...s, fixed }, i)
    if (from === to && !fixed.includes(c)) fixed.push(c)
  })
  return { ...s, fixed }
}
export const alQuick = bench<Piles>({
  start: () => ({ cards: [3, 6, 1, 4, 7, 2, 5], fixed: [], looks: 0 }),
  tap: (s, what) => {
    const c = s.cards[Number(what)]
    return !/^\d$/.test(what) || c === undefined || s.fixed.includes(c)
      ? undefined
      : `Let the ${c} decide`
  },
  act: (s, _, value) => {
    const i = Number(value),
      p = s.cards[i],
      [from, to] = pileOf(s, i)
    const pile = s.cards.slice(from, to + 1).filter((c) => c !== p)
    return alone({
      cards: [
        ...s.cards.slice(0, from),
        ...pile.filter((c) => c < p),
        p,
        ...pile.filter((c) => c > p),
        ...s.cards.slice(to + 1),
      ],
      fixed: [...s.fixed, p],
      looks: s.looks + pile.length,
    })
  },
  scene: (s) => {
    const piles: number[] = []
    let n = -1
    s.cards.forEach((c, i) =>
      piles.push(s.fixed.includes(c) ? -1 : !i || s.fixed.includes(s.cards[i - 1]) ? ++n : n),
    )
    return {
      parts: [
        deal(s.cards, (i) => (piles[i] < 0 ? 'good' : piles[i] % 2 ? 'new' : 'hot'), [], {
          ids: s.cards,
          from: 1,
        }),
      ],
      note: 'Cards with a color belong to a pile that isn’t in order yet. Tap one of them, and it decides about its pile',
    }
  },
  facts: (s) => [
    ['Looks', s.looks],
    ['In their place', s.fixed.length + ' of 7'],
  ],
  say: (s) =>
    s.fixed.length === 7
      ? s.looks <= 10
        ? `All in order with ${s.looks} looks. It can’t be done with fewer, because you cut every pile in the middle.`
        : `All in order with ${s.looks} looks. With the right cards, 10 are enough.`
      : s.fixed.length
        ? 'The green cards are where they belong. Everything left of them is smaller, and everything right of them is larger.'
        : 'One pile with seven cards. Whoever decides gets compared with the six others.',
  now: (s) => ({ done: s.fixed.length === 7 ? 1 : 0, looks: s.looks }),
})

// Quicksort on whole decks, floor by floor
type Choose = (cards: number[], random: () => number) => number
const choosers: Record<string, Choose> = {
  first: () => 0,
  middle: (a) => a.length >> 1,
  random: (a, r) => Math.floor(r() * a.length),
  three: (a) => {
    const at = [0, a.length >> 1, a.length - 1].sort((i, k) => a[i] - a[k])
    return at[1]
  },
}
const sortLooks = (n: number) =>
  n < 2 ? 0 : Math.ceil(n * Math.log2(n)) - 2 ** Math.ceil(Math.log2(n)) + 1
const floorsOf = (deck: number[], how: string, seed = 3, guard = Infinity, same = false) => {
  const r = dice(seed)
  let looks = 0,
    piles: { at: number; cards: number[]; kind?: string }[] = [{ at: 0, cards: deck }]
  const all: { from: number; to: number; kind: string }[][] = []
  while (piles.length && all.length < 300) {
    if (all.length >= guard) {
      all.push(piles.map((p) => ({ from: p.at, to: p.at + p.cards.length, kind: 'merge' })))
      looks += piles.reduce((t, p) => t + sortLooks(p.cards.length), 0)
      break
    }
    all.push(piles.map((p) => ({ from: p.at, to: p.at + p.cards.length, kind: 'pile' })))
    piles = piles.flatMap((p) => {
      if (p.cards.length < 2) return []
      const k = choosers[how](p.cards, r),
        c = p.cards[k],
        rest = p.cards.filter((_, i) => i !== k)
      looks += rest.length
      const small = rest.filter((x) => x < c),
        equal = same ? rest.filter((x) => x === c).length : 0,
        large = rest.filter((x) => (same ? x > c : x >= c))
      return [
        { at: p.at, cards: small },
        { at: p.at + small.length + 1 + equal, cards: large },
      ].filter((q) => q.cards.length)
    })
  }
  return { all, looks }
}
const floorPart = (all: { from: number; to: number; kind: string }[][], n: number, most = 10): Part => ({
  kind: 'spans',
  to: n,
  unit: 'cards',
  rows: all.slice(0, most).map((row, f) => ({
    name: 'Floor ' + (f + 1),
    bars: row.map((b) => ({
      id: `${f}.${b.from}`,
      from: b.from,
      to: b.to,
      tone: (b.kind === 'merge' ? 'new' : b.to - b.from < 2 ? 'soft' : 'hot') as Tone,
      ...(b.kind === 'merge' && b.to - b.from > 20 && { text: 'merge sort' }),
    })),
  })),
})
const thirty = range(32).map((i) => i + 1)
const big32: Record<string, number[]> = {
  mixed: shuffled(thirty, dice(5)),
  sorted: thirty,
  back: [...thirty].reverse(),
}
type Unlucky = { deck: string; who: string }
const deckPick = (value: string) => ({
  pick: 'deck',
  name: 'The deck is',
  value,
  options: [
    ['mixed', 'mixed'],
    ['sorted', 'in order already'],
    ['back', 'backward'],
  ] as [string, string][],
})
export const alUnlucky = bench<Unlucky>({
  start: () => ({ deck: 'mixed', who: 'first' }),
  above: (s) => [
    deckPick(s.deck),
    {
      pick: 'who',
      name: 'Who decides?',
      value: s.who,
      options: [
        ['first', 'the first card'],
        ['middle', 'the one in the middle'],
      ],
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: String(value) }),
  scene: (s) => {
    const { all } = floorsOf(big32[s.deck], s.who)
    return {
      parts: [floorPart(all, 32)],
      note:
        all.length > 10
          ? `And ${all.length - 10} more floors below`
          : 'Each bar is a pile, and the gaps are cards that have found their place',
    }
  },
  facts: (s) => {
    const { all, looks } = floorsOf(big32[s.deck], s.who)
    return [
      ['Floors', all.length],
      ['Looks', looks],
      ['Every pair once', 496],
    ]
  },
  say: (s) => {
    const { looks } = floorsOf(big32[s.deck], s.who)
    return looks > 400
      ? 'The card that decides is always the smallest or the largest one. So nothing gets split. The pile just loses one card per floor.'
      : `${looks} looks for 32 cards. The piles get smaller quickly, even if the cuts aren’t perfect.`
  },
  now: (s) => ({ looks: floorsOf(big32[s.deck], s.who).looks }),
})

// Is every order equally likely?
type Shuffle = { way: string; counts: number[]; round: number }
const sixOrders = ['AKQ', 'AQK', 'KAQ', 'KQA', 'QAK', 'QKA']
export const alShuffle = bench<Shuffle>({
  start: () => ({ way: 'any', counts: [0, 0, 0, 0, 0, 0], round: 0 }),
  above: (s) => [
    {
      pick: 'way',
      name: 'Each card in turn swaps with',
      value: s.way,
      options: [
        ['any', 'any of the three places'],
        ['rest', 'its own place or one after it'],
      ],
    },
  ],
  below: () => [
    { do: 'many', name: '9,000 shuffles', main: true },
    { do: 'one', name: 'One shuffle' },
  ],
  act: (s, what, value) => {
    if (what === 'way') return { way: String(value), counts: [0, 0, 0, 0, 0, 0], round: 0 }
    const r = dice(s.round + 11),
      counts = [...s.counts]
    for (let t = 0; t < (what === 'many' ? 9000 : 1); t++) {
      const c = ['A', 'K', 'Q']
      for (let i = 0; i < 3; i++) {
        const k = s.way === 'any' ? Math.floor(r() * 3) : i + Math.floor(r() * (3 - i))
        ;[c[i], c[k]] = [c[k], c[i]]
      }
      counts[sixOrders.indexOf(c.join(''))]++
    }
    return { ...s, counts, round: s.round + 1 }
  },
  scene: (s) => {
    const all = s.counts.reduce((a, b) => a + b, 0)
    return {
      parts: [
        {
          kind: 'bars',
          line: all / 6 || undefined,
          bars: sixOrders.map((name, i) => ({
            name,
            value: s.counts[i],
            tone: all >= 9000 && s.counts[i] > (all / 6) * 1.06 ? 'hot' : undefined,
          })),
        },
      ],
      note: all
        ? 'The red line: what every order should get'
        : 'How often does each of the six orders come up?',
    }
  },
  facts: (s) => {
    const all = s.counts.reduce((a, b) => a + b, 0)
    return [
      ['Shuffles', say(all)],
      ['Most frequent', all ? Math.round((Math.max(...s.counts) / all) * 1000) / 10 + '%' : '–'],
      ['Should be', '16.7%'],
    ]
  },
  say: (s) => {
    const all = s.counts.reduce((a, b) => a + b, 0)
    return all < 9000
      ? 'A few shuffles don’t tell you anything. Do thousands of them.'
      : s.way === 'any'
        ? 'Three of the orders come up more often than the others. That’s no accident, and it doesn’t go away.'
        : 'All six are about the same. The small differences are luck, and they shrink with more shuffles.'
  },
  now: (s) => {
    const all = s.counts.reduce((a, b) => a + b, 0)
    return {
      shuffles: all,
      uneven: all ? Math.round((Math.max(...s.counts) / Math.max(1, Math.min(...s.counts))) * 100) : 999,
    }
  },
})

// A thousand evenings with dice
type Dice = { who: string; runs: number[] }
const hundred = range(100).map((i) => i + 1)
const edges = range(12).map((i) => 500 + i * 50)
export const alDice = bench<Dice>({
  start: () => ({ who: 'first', runs: [] }),
  above: (s) => [
    {
      pick: 'who',
      name: 'Who decides?',
      value: s.who,
      options: [
        ['first', 'the first card'],
        ['random', 'a random card'],
      ],
    },
  ],
  below: () => [
    { do: 'one', name: 'Sort once' },
    { do: 'many', name: 'Sort 100 times', main: true },
  ],
  act: (s, what, value) =>
    what === 'who'
      ? { who: String(value), runs: [] }
      : {
          ...s,
          runs: [
            ...s.runs,
            ...range(what === 'many' ? 100 : 1).map(
              (i) => floorsOf(hundred, s.who, 17 + s.runs.length + i).looks,
            ),
          ],
        },
  scene: (s) => ({
    parts: [
      {
        kind: 'bars',
        bars: [
          ...edges.map((e) => ({
            name: e % 100 ? ' ' : say(e),
            value: s.runs.filter((r) => r >= e && r < e + 50).length,
          })),
          { name: '4,950', value: s.runs.filter((r) => r >= 1100).length, tone: 'bad' as const },
        ],
      },
    ],
    note: 'How often it took how many looks. The deck has 100 cards and is in order already',
  }),
  facts: (s) => [
    ['Sorted', plural(s.runs.length, 'time')],
    ['Looks on average', s.runs.length ? say(s.runs.reduce((a, b) => a + b, 0) / s.runs.length) : '–'],
    ['Worst so far', s.runs.length ? say(Math.max(...s.runs)) : '–'],
  ],
  say: (s) =>
    !s.runs.length
      ? 'The same deck, again and again. Only the choice of the card can change something.'
      : s.who === 'first'
        ? 'Always 4,950. For this deck, every day is an unlucky day.'
        : s.runs.length < 100
          ? 'Every time is a little different now. Do it a hundred times.'
          : 'Nobody knows the next result. But all of them are close together, and far away from 4,950.',
  now: (s) => ({
    runs: s.runs.length,
    average: s.runs.length ? s.runs.reduce((a, b) => a + b, 0) / s.runs.length : 9999,
  }),
})

// Only three kinds of cards
type Flag = { piles: string }
const kinds = [2, 1, 3, 2, 2, 1, 3, 2, 1, 3, 2, 1, 2, 3]
export const alFlag = film<Flag>({
  start: () => ({ piles: '2' }),
  above: (s) => [
    {
      pick: 'piles',
      name: 'The card makes',
      value: s.piles,
      options: [
        ['2', 'two piles: smaller, and the rest'],
        ['3', 'three piles: smaller, equal, larger'],
      ],
    },
  ],
  shots: ({ piles }) => {
    const out: Shot[] = []
    let looks = 0,
      cards = kinds.map((v, id) => ({ v, id }))
    const fixed = new Set<number>()
    const shot = (line: string, from = -1, to = -1, pivot = -1) =>
      out.push({
        parts: [
          deal(
            cards.map((c) => c.v),
            (i) =>
              cards[i].id === pivot
                ? 'hot'
                : fixed.has(cards[i].id)
                  ? 'good'
                  : i >= from && i < to
                    ? 'new'
                    : undefined,
            [],
            { ids: cards.map((c) => c.id), wide: 14 },
          ),
        ],
        say: line,
        facts: [
          ['Looks', looks],
          ['In their place', fixed.size + ' of 14'],
        ],
        now: { looks },
      })
    shot('Fourteen cards, but only three different numbers.')
    const sort = (from: number, to: number) => {
      if (to - from < 1) return
      if (to - from === 1) {
        fixed.add(cards[from].id)
        return
      }
      const p = cards[from],
        pile = cards.slice(from + 1, to)
      shot(`The ${p.v} in front decides about ${plural(to - from - 1, 'card')}.`, from, to, p.id)
      looks += pile.length
      const small = pile.filter((c) => c.v < p.v),
        equal = piles === '3' ? pile.filter((c) => c.v === p.v) : [],
        rest = pile.filter((c) => (piles === '3' ? c.v > p.v : c.v >= p.v))
      cards = [...cards.slice(0, from), ...small, p, ...equal, ...rest, ...cards.slice(to)]
      fixed.add(p.id)
      equal.forEach((c) => fixed.add(c.id))
      shot(
        piles === '3' && equal.length
          ? `All ${equal.length + 1} of the ${p.v}s are in their place at once.`
          : `One card is in its place. ${piles === '2' && rest.some((c) => c.v === p.v) ? `The other ${p.v}s have to go around again.` : ''}`.trim(),
      )
      sort(from, from + small.length)
      sort(from + small.length + 1 + equal.length, to)
    }
    sort(0, 14)
    shot(`In order, with ${looks} looks.`)
    return out
  },
  pace: 620,
})

// Only one card is wanted
type Pick = { cards: number[]; open: number[]; from: number; to: number; looks: number; found: boolean }
const fifteen = [9, 3, 14, 6, 11, 1, 8, 13, 5, 15, 2, 10, 7, 4, 12]
export const alPick = bench<Pick>({
  start: () => ({ cards: fifteen, open: [], from: 0, to: 15, looks: 0, found: false }),
  tap: (s, what) => {
    const i = Number(what)
    return !/^\d+$/.test(what) || s.found || i < s.from || i >= s.to
      ? undefined
      : `Let card ${i + 1} decide`
  },
  act: (s, _, value) => {
    const i = Number(value),
      p = s.cards[i],
      pile = s.cards.slice(s.from, s.to).filter((c) => c !== p)
    const small = pile.filter((c) => c < p),
      at = s.from + small.length
    const cards = [
      ...s.cards.slice(0, s.from),
      ...small,
      p,
      ...pile.filter((c) => c > p),
      ...s.cards.slice(s.to),
    ]
    return {
      cards,
      open: [...s.open, p],
      looks: s.looks + pile.length,
      from: at < 7 ? at + 1 : at === 7 ? at : s.from,
      to: at > 7 ? at : at === 7 ? at + 1 : s.to,
      found: at === 7,
    }
  },
  scene: (s) => ({
    parts: [
      deal(
        s.cards.map((c) => (s.open.includes(c) ? c : '?')),
        (i) => (s.found && i === 7 ? 'good' : i < s.from || i >= s.to ? 'soft' : undefined),
        [[7, 'wanted']],
        { ids: s.cards, from: 1, wide: 8 },
      ),
    ],
    note: 'Fifteen cards, face down and mixed. Which one would be in place 8 if they were in order?',
  }),
  facts: (s) => [
    ['Looks', s.looks],
    ['Cards still possible', s.found ? 1 : s.to - s.from],
  ],
  say: (s) => {
    const last = s.open.at(-1)
    if (last === undefined)
      return 'Tap any card. It gets compared with all the others, and goes to its place.'
    const at = s.cards.indexOf(last) + 1
    return s.found
      ? `It’s ${an(last)}, and it lies in place 8. ${s.looks} looks, and the other cards are still a mess.`
      : `The ${last} belongs in place ${at}. So the card we want is ${at < 8 ? 'on its right' : 'on its left'}, and the other side doesn’t matter anymore.`
  },
  now: (s) => ({ found: s.found ? 1 : 0, looks: s.looks }),
})

// Somebody keeps an eye on it
type Guard = { who: string; guard: boolean; deck: string }
const sixty = range(64).map((i) => i + 1)
const sixtyDecks: Record<string, number[]> = {
  mixed: shuffled(sixty, dice(9)),
  sorted: sixty,
  back: [...sixty].reverse(),
}
const guarded = (s: Guard) => floorsOf(sixtyDecks[s.deck], s.who, 3, s.guard ? 8 : Infinity)
export const alGuard = bench<Guard>({
  start: () => ({ who: 'first', guard: false, deck: 'sorted' }),
  above: (s) => [
    deckPick(s.deck),
    {
      pick: 'who',
      name: 'Who decides?',
      value: s.who,
      options: [
        ['first', 'the first card'],
        ['three', 'the middle one of three'],
      ],
    },
    { turn: 'guard', name: 'After eight floors, switch to merge sort', on: s.guard },
  ],
  act: (s, what, value) =>
    what === 'guard' ? { ...s, guard: !s.guard } : { ...s, [what]: String(value) },
  scene: (s) => {
    const { all } = guarded(s)
    return {
      parts: [floorPart(all, 64)],
      note: all.length > 10 ? `And ${all.length - 10} more floors below` : undefined,
    }
  },
  facts: (s) => {
    const { all, looks } = guarded(s)
    return [
      ['Floors', all.length],
      ['Looks', say(looks)],
    ]
  },
  say: (s) => {
    const { looks } = guarded(s)
    return looks > 1500
      ? 'An unlucky day: nearly every pair of cards gets compared.'
      : s.guard && s.who === 'first' && s.deck !== 'mixed'
        ? 'It was going badly. After eight floors, somebody noticed, and merge sort finished the rest.'
        : 'Everything’s fine. The guard, if there is one, has nothing to do.'
  },
  now: (s) => ({
    looks: guarded(s).looks,
    first: s.who === 'first' ? 1 : 0,
    bad: s.deck === 'mixed' ? 0 : 1,
  }),
})
