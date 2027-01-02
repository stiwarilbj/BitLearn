import {
  an,
  bench,
  deal,
  dice,
  film,
  plural,
  range,
  shuffled,
  type Cell,
  type Part,
  type Shot,
  type Tone,
} from '../kit.ts'

const An = (n: number) => an(n).replace('a', 'A')

// Who goes before whom? Every pair can be turned around.
type Before = { first: string[] }
const acts = ['Fire', 'Doves', 'Cards', 'Saw']
const pairs = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
]
// An order exists if each act has a different number of wins.
const wins = (s: Before) => acts.map((_, i) => s.first.filter((k) => Number(k[0]) === i).length)
const ordered = (s: Before) => new Set(wins(s)).size === acts.length
const ring = (s: Before) => {
  const beats = (a: number, b: number) => s.first.includes(`${a}${b}`)
  for (const a of range(4))
    for (const b of range(4))
      for (const c of range(4)) if (beats(a, b) && beats(b, c) && beats(c, a)) return [a, b, c]
  return []
}
export const alOrder = bench<Before>({
  start: () => ({ first: pairs.map(([a, b]) => `${a}${b}`) }),
  tap: (s, what) => {
    const [r, c] = what.split(',').map(Number)
    return !(r >= 0) || r === c ? undefined : `Turn around ${acts[r]} and ${acts[c]}`
  },
  act: (s, _, value) => {
    const [r, c] = String(value).split(',').map(Number)
    return {
      first: s.first.map((k) => (k === `${r}${c}` ? `${c}${r}` : k === `${c}${r}` ? `${r}${c}` : k)),
    }
  },
  scene: (s) => {
    const loop = ring(s),
      w = wins(s)
    const order = range(4).sort((a, b) => w[b] - w[a])
    return {
      parts: [
        {
          kind: 'grid',
          heads: acts,
          sides: acts,
          rows: range(4).map((r) =>
            range(4).map((c): Cell =>
              r === c
                ? { text: '', tone: 'off' }
                : s.first.includes(`${r}${c}`)
                  ? { text: 'before', tone: 'good' }
                  : { text: 'after' },
            ),
          ),
        },
        loop.length
          ? {
              kind: 'web',
              high: 130,
              nodes: loop.map((i, k) => ({
                id: acts[i],
                text: acts[i],
                tone: 'bad' as const,
                x: [5, 10, 0][k],
                y: [0, 8, 8][k],
              })),
              ways: loop.map((i, k) => ({ from: acts[i], to: acts[loop[(k + 1) % 3]], one: true })),
            }
          : {
              kind: 'row',
              from: 1,
              cells: order.map((i) => ({ id: acts[i], text: acts[i], tone: 'good' })),
            },
      ],
      note: loop.length ? 'Each one wants to be before the next' : 'The order that fits all six wishes',
    }
  },
  facts: (s) => [['Order that fits', ordered(s) ? 'yes' : 'none']],
  say: (s) => {
    const loop = ring(s)
    return loop.length
      ? `${acts[loop[0]]} before ${acts[loop[1]]}, ${acts[loop[1]]} before ${acts[loop[2]]}, and ${acts[loop[2]]} before ${acts[loop[0]]}. Whoever goes first, somebody complains.`
      : 'Everybody’s happy. Tap a square to turn one of the wishes around.'
  },
  now: (s) => ({ ring: ordered(s) ? 0 : 1 }),
})

// Look at all of them, take the smallest
const deckOf = (kind: string, n = 8) => {
  const up = range(n).map((i) => i + 1)
  if (kind === 'sorted') return up
  if (kind === 'back') return [...up].reverse()
  if (kind === 'nearly')
    return up.map((v, i) =>
      i === 2 ? up[3] : i === 3 ? up[2] : i === n - 2 ? up[n - 1] : i === n - 1 ? up[n - 2] : v,
    )
  if (kind === 'turtle') return [...up.slice(1), 1]
  return shuffled(up, dice(12))
}
type Kind = { deck: string }
const kinds: [string, string][] = [
  ['mixed', 'mixed'],
  ['sorted', 'in order already'],
  ['back', 'backward'],
]
export const alSelect = film<Kind>({
  start: () => ({ deck: 'mixed' }),
  above: (s) => [{ pick: 'deck', name: 'The deck is', value: s.deck, options: kinds }],
  shots: ({ deck }) => {
    const a = deckOf(deck).map((v) => v + 1),
      ids = [...a],
      out: Shot[] = []
    let looks = 0,
      swaps = 0
    const shot = (
      say: string,
      done: number,
      tone: (i: number) => Tone | undefined,
      marks: [number, string][] = [],
    ) =>
      out.push({
        parts: [deal(a, (i) => (i < done ? 'good' : tone(i)), marks, { ids: a })],
        say,
        facts: [
          ['Looks', looks],
          ['Swaps', swaps],
        ],
        now: { looks, swaps },
      })
    shot('Nothing is in its place for sure yet.', 0, () => undefined)
    for (let i = 0; i < a.length - 1; i++) {
      let low = i
      for (let k = i + 1; k < a.length; k++) {
        looks++
        const better = a[k] < a[low]
        if (better) low = k
        shot(
          better ? `The ${a[k]} is the smallest so far.` : `The ${a[k]} isn’t smaller.`,
          i,
          (j) => (j === k ? 'hot' : undefined),
          [[low, 'smallest']],
        )
      }
      if (low !== i) {
        ;[a[i], a[low]] = [a[low], a[i]]
        swaps++
        shot(
          `All seen. The ${a[i]} trades places with the ${a[low]}, and it’ll never move again.`,
          i + 1,
          () => undefined,
        )
      } else
        shot(`All seen. The ${a[i]} is in the right place already. No swap.`, i + 1, () => undefined)
    }
    shot(`Done. ${looks} looks and ${plural(swaps, 'swap')}.`, a.length, () => undefined)
    void ids
    return out
  },
  pace: 170,
})

// The card in your hand looks for its gap
type Gap = { cards: number[]; next: number; at: number; moves: number }
export const alInsert = bench<Gap>({
  start: () => ({ cards: [5, 2, 7, 9, 4, 1, 8, 3], next: 1, at: 1, moves: 0 }),
  below: (s) =>
    s.next >= s.cards.length
      ? []
      : [
          { do: 'left', name: 'One to the left', main: true, off: s.at === 0 },
          { do: 'drop', name: 'Leave it here' },
        ],
  act: (s, what) => {
    if (what === 'left') {
      const cards = [...s.cards]
      ;[cards[s.at - 1], cards[s.at]] = [cards[s.at], cards[s.at - 1]]
      return { ...s, cards, at: s.at - 1, moves: s.moves + 1 }
    }
    return { ...s, next: s.next + 1, at: s.next + 1 }
  },
  scene: (s) => {
    const over = s.next >= s.cards.length
    return {
      parts: [
        deal(
          s.cards,
          (i) => {
            if (!over && i === s.at) return 'hot'
            if (i > s.next) return undefined
            const fine = s.cards
              .slice(0, Math.min(s.next + 1, s.cards.length))
              .filter((_, k) => over || k !== s.at)
            return fine.every((v, k) => !k || v > fine[k - 1]) ? 'good' : 'bad'
          },
          over ? [] : [[s.at, 'in your hand']],
          { ids: s.cards, from: 1 },
        ),
      ],
    }
  },
  facts: (s) => [
    ['Moves', s.moves],
    ['Cards still to come', Math.max(0, s.cards.length - s.next)],
  ],
  say: (s) => {
    if (s.next >= s.cards.length)
      return s.cards.every((v, i) => !i || v > s.cards[i - 1])
        ? `All in order, with ${plural(s.moves, 'move')}.`
        : 'Somewhere on the way, a card was put down in the wrong gap.'
    const me = s.cards[s.at],
      left = s.cards[s.at - 1]
    return left === undefined
      ? `The ${me} is all the way in front. It can’t go any further.`
      : left > me
        ? `Left of the ${me} is ${an(left)}, and that’s larger.`
        : `Left of the ${me} is ${an(left)}. That fits.`
  },
  now: (s) => ({
    moves: s.moves,
    sorted: s.next >= s.cards.length && s.cards.every((v, i) => !i || v > s.cards[i - 1]) ? 1 : 0,
  }),
})

// Only neighbors may swap
type Bubbles = { deck: string; way: string }
export const alBubble = film<Bubbles>({
  start: () => ({ deck: 'turtle', way: 'right' }),
  above: (s) => [
    {
      pick: 'deck',
      name: 'The deck',
      value: s.deck,
      options: [
        ['turtle', 'the smallest card is last'],
        ['mixed', 'mixed'],
        ['sorted', 'in order already'],
      ],
    },
    {
      pick: 'way',
      name: 'Each round goes',
      value: s.way,
      options: [
        ['right', 'always to the right'],
        ['both', 'right, then left'],
      ],
    },
  ],
  shots: ({ deck, way }) => {
    const a = deckOf(deck),
      out: Shot[] = []
    let rounds = 0,
      swaps = 0,
      low = 0,
      high = a.length - 1
    const shot = (say: string, at = -1, hit = false) =>
      out.push({
        parts: [
          deal(
            a,
            (i) =>
              at >= 0 && (i === at || i === at + 1)
                ? hit
                  ? 'new'
                  : 'hot'
                : at < 0 && !low && high < 0
                  ? 'good'
                  : i < low || i > high
                    ? 'good'
                    : undefined,
            [],
            { ids: a },
          ),
        ],
        say,
        facts: [
          ['Rounds', rounds],
          ['Swaps', swaps],
        ],
        now: { rounds, swaps },
      })
    shot('Compare two neighbors, and swap them if they’re the wrong way around.')
    for (let moved = true; moved && low < high;) {
      moved = false
      rounds++
      const back = way === 'both' && rounds % 2 === 0
      const places = back
        ? range(high - low).map((i) => high - 1 - i)
        : range(high - low).map((i) => low + i)
      for (const i of places) {
        const hit = a[i] > a[i + 1]
        if (hit) {
          ;[a[i], a[i + 1]] = [a[i + 1], a[i]]
          swaps++
          moved = true
        }
        shot(
          hit
            ? `The ${a[i + 1]} and the ${a[i]} trade places.`
            : `The ${a[i]} and the ${a[i + 1]} are fine.`,
          i,
          hit,
        )
      }
      if (back) low++
      else high--
      shot(
        !moved
          ? 'A whole round without a swap. So everything’s in order.'
          : back
            ? `Round ${rounds} has carried the smallest one of the rest to the front.`
            : `Round ${rounds} has carried the largest one of the rest to the end.`,
      )
    }
    low = 0
    high = -1
    shot(`Done after ${plural(rounds, 'round')} and ${plural(swaps, 'swap')}.`)
    return out
  },
  pace: 190,
})

// Lines that cross
type Mess = { cards: number[] }
const mess = (a: number[]) => a.reduce((n, v, i) => n + a.slice(i + 1).filter((w) => w < v).length, 0)
export const alMess = bench<Mess>({
  start: () => ({ cards: [1, 2, 3, 4, 5, 6] }),
  tap: (s, what) => {
    const i = s.cards.indexOf(Number(what))
    return what.length === 1 && i >= 0 && i < 5
      ? `Swap the ${s.cards[i]} with the ${s.cards[i + 1]}`
      : undefined
  },
  act: (s, _, value) => {
    const cards = [...s.cards],
      i = cards.indexOf(Number(value))
    ;[cards[i], cards[i + 1]] = [cards[i + 1], cards[i]]
    return { cards }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'web',
        high: 190,
        nodes: [
          ...s.cards.map((v, i) => ({
            id: String(v),
            text: String(v),
            x: i * 2,
            y: 0,
            tone: 'hot' as const,
          })),
          ...range(6).map((i) => ({
            id: 'to' + (i + 1),
            text: String(i + 1),
            x: i * 2,
            y: 10,
            tone: 'good' as const,
          })),
        ],
        ways: s.cards.map((v) => ({ from: String(v), to: 'to' + v })),
      },
    ],
    note: 'Above: now. Below: in order. Tap a yellow card to swap it with the one on its right',
  }),
  facts: (s) => [
    ['Crossings', mess(s.cards)],
    ['Most there can be', 15],
  ],
  say: (s) => {
    const n = mess(s.cards)
    return n === 0
      ? 'No line crosses another one. The deck is in order.'
      : n === 15
        ? 'Every line crosses every other one. The deck is exactly backward, and it can’t get any worse.'
        : `${plural(n, 'pair')} ${n === 1 ? 'is' : 'are'} the wrong way around. Each swap of two neighbors changes that by exactly one.`
  },
  now: (s) => ({ crossings: mess(s.cards) }),
})

// A few wide jumps first
type Jumps = { gaps: string }
const sixteen = [14, 9, 16, 11, 6, 13, 3, 15, 8, 1, 12, 5, 10, 2, 7, 4]
export const alShell = film<Jumps>({
  start: () => ({ gaps: '1' }),
  above: (s) => [
    {
      pick: 'gaps',
      name: 'Distance between the cards that are compared',
      value: s.gaps,
      options: [
        ['1', 'only 1'],
        ['4,1', '4, then 1'],
        ['7,3,1', '7, then 3, then 1'],
      ],
    },
  ],
  shots: ({ gaps }) => {
    const a = [...sixteen],
      out: Shot[] = []
    let looks = 0,
      moves = 0
    const shot = (say: string, hot: number[] = [], done = false) =>
      out.push({
        parts: [
          {
            kind: 'bars',
            top: 17,
            bars: a.map((v, i) => ({
              name: String(i + 1),
              value: v,
              say: ' ',
              tone: done ? 'good' : hot.includes(i) ? 'hot' : undefined,
            })),
          },
        ],
        say,
        facts: [
          ['Looks', looks],
          ['Moves', moves],
          ['Pairs the wrong way around', mess(a)],
        ],
        now: { looks, moves },
      })
    shot('Sixteen poles should stand in order, from short to long.')
    for (const gap of gaps.split(',').map(Number)) {
      for (let i = gap; i < a.length; i++) {
        let k = i
        for (; k >= gap; k -= gap) {
          looks++
          if (a[k - gap] <= a[k]) {
            shot(`Distance ${gap}: these two are fine.`, [k - gap, k])
            break
          }
          ;[a[k - gap], a[k]] = [a[k], a[k - gap]]
          moves++
          shot(`Distance ${gap}: swap.`, [k - gap, k])
        }
      }
      shot(
        gap > 1
          ? `Done with distance ${gap}. Not in order yet, but much closer to it.`
          : `In order, with ${looks} looks and ${moves} moves.`,
        [],
        gap === 1,
      )
    }
    return out
  },
  pace: 130,
})

// Equal cards: who was first?
type Same = { cards: string[]; way: string; done: string[] }
const rank = (c: string) => parseInt(c)
const suit = (c: string) => '♣♦♥♠'.indexOf(c.at(-1)!)
const sortBy = (cards: string[], key: (c: string) => number, way: string) => {
  const a = [...cards]
  if (way === 'gap') {
    for (let i = 1; i < a.length; i++)
      for (let k = i; k && key(a[k - 1]) > key(a[k]); k--) [a[k - 1], a[k]] = [a[k], a[k - 1]]
  } else
    for (let i = 0; i < a.length; i++) {
      let low = i
      for (let k = i + 1; k < a.length; k++) if (key(a[k]) < key(a[low])) low = k
      ;[a[i], a[low]] = [a[low], a[i]]
    }
  return a
}
const both = (a: string[]) =>
  a.every((c, i) => !i || rank(a[i - 1]) * 10 + suit(a[i - 1]) <= rank(c) * 10 + suit(c))
export const alStable = bench<Same>({
  start: () => ({
    cards: ['7♥', '3♠', '7♣', '5♦', '3♣', '7♠', '5♣', '3♥', '5♠'],
    way: 'small',
    done: [],
  }),
  above: (s) => [
    {
      pick: 'way',
      name: 'How the cards get sorted',
      value: s.way,
      options: [
        ['small', 'take the smallest, swap'],
        ['gap', 'slide into the right gap'],
      ],
    },
  ],
  below: () => [
    { do: 'suit', name: 'Sort by suit' },
    { do: 'number', name: 'Sort by number' },
  ],
  act: (s, what, value) =>
    what === 'way'
      ? { ...s, way: String(value) }
      : { ...s, cards: sortBy(s.cards, what === 'suit' ? suit : rank, s.way), done: [...s.done, what] },
  scene: (s) => ({
    parts: [
      deal(
        s.cards,
        (i) =>
          both(s.cards)
            ? 'good'
            : i && rank(s.cards[i]) === rank(s.cards[i - 1]) && suit(s.cards[i]) < suit(s.cards[i - 1])
              ? 'bad'
              : undefined,
        [],
        { ids: s.cards, wide: 9 },
      ),
    ],
    note: 'The order of the suits is ♣ ♦ ♥ ♠',
  }),
  facts: (s) => [['Sorted by', s.done.length ? s.done.slice(-3).join(', then ') : 'nothing yet']],
  say: (s) => {
    if (both(s.cards))
      return 'Sorted by number, and equal numbers are in the order of their suits. Two simple sorts were enough.'
    const byNumber = s.cards.every((c, i) => !i || rank(s.cards[i - 1]) <= rank(c))
    return !s.done.length
      ? 'Both buttons only look at one thing: at the suit, or at the number.'
      : byNumber
        ? 'The numbers are in order. But among equal numbers, the suits are a mess.'
        : 'The suits are in order, and the numbers aren’t.'
  },
  now: (s) => ({ both: both(s.cards) ? 1 : 0, sorts: s.done.length }),
})

// Heavy trunks: who has to go where?
type Heavy = { trunks: number[]; held: number; swaps: number }
const heavy = [4, 7, 1, 8, 3, 6, 2, 5]
const cycles = (a: number[]) => {
  const seen = new Set<number>(),
    all: number[][] = []
  a.forEach((_, i) => {
    const c: number[] = []
    for (let k = i; !seen.has(k); k = a[k] - 1) {
      seen.add(k)
      c.push(k)
    }
    if (c.length) all.push(c)
  })
  return all
}
export const alCycles = bench<Heavy>({
  start: () => ({ trunks: heavy, held: -1, swaps: 0 }),
  tap: (s, what) => {
    if (!/^\d$/.test(what)) return undefined
    const i = Number(what)
    return s.held < 0
      ? `Pick up trunk ${s.trunks[i]}`
      : s.held === i
        ? `Put trunk ${s.trunks[i]} back`
        : `Swap it with trunk ${s.trunks[i]}`
  },
  act: (s, _, value) => {
    const i = Number(value)
    if (s.held < 0) return { ...s, held: i }
    if (s.held === i) return { ...s, held: -1 }
    const trunks = [...s.trunks]
    ;[trunks[i], trunks[s.held]] = [trunks[s.held], trunks[i]]
    return { trunks, held: -1, swaps: s.swaps + 1 }
  },
  scene: (s) => {
    const all = cycles(s.trunks).filter((c) => c.length > 1)
    const parts: Part[] = [
      {
        kind: 'row',
        from: 1,
        wide: 8,
        cells: s.trunks.map((v, i) => ({
          id: 'trunk' + v,
          text: String(v),
          tone: i === s.held ? 'hot' : v === i + 1 ? 'good' : undefined,
        })),
      },
    ]
    if (all.length)
      parts.push({
        kind: 'slots',
        name: 'Circles: each place has the trunk of the next one',
        slots: all.map((c, i) => ({
          name: 'Circle ' + (i + 1),
          cells: [...c, c[0]].map((k, j) => ({
            id: `p${k}.${j}`,
            text: 'place ' + (k + 1),
            tone: j === c.length ? 'soft' : undefined,
          })),
        })),
      })
    return { parts, note: 'Tap two trunks to swap them' }
  },
  facts: (s) => [
    ['Swaps', s.swaps],
    ['In the right place', s.trunks.filter((v, i) => v === i + 1).length + ' of 8'],
  ],
  say: (s) => {
    const all = cycles(s.trunks).filter((c) => c.length > 1)
    if (!all.length)
      return s.swaps === 5
        ? 'Done with five swaps. Fewer isn’t possible.'
        : `Done with ${plural(s.swaps, 'swap')}. Five would have been enough.`
    if (s.held >= 0)
      return `Trunk ${s.trunks[s.held]} is up in the air. Its home is place ${s.trunks[s.held]}.`
    const need = all.reduce((n, c) => n + c.length - 1, 0)
    return `A circle of trunks always needs one swap less than it has places. From here, that’s at least ${need}.`
  },
  now: (s) => ({ swaps: s.swaps, sorted: s.trunks.every((v, i) => v === i + 1) ? 1 : 0 }),
})
