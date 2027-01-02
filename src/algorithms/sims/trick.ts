import { an, bench, deal, dice, film, plural, range, shuffled, type Part, type Shot } from '../kit.ts'

// Twenty-one cards, three piles, three rounds
const suits = ['♠', '♥', '♦']
const all = range(21).map((i) => 2 + Math.floor(i / 3) + suits[i % 3])
type Piles = { deck: string[]; card: string; left: string[]; rounds: number; place: string }
const pile = (deck: string[], p: number) => deck.filter((_, i) => i % 3 === p)
export const alPiles = bench<Piles>({
  start: () => ({
    deck: shuffled(all, dice(4)),
    card: '',
    left: all,
    rounds: 0,
    place: 'middle',
  }),
  above: (s) => [
    {
      pick: 'place',
      name: 'The pile with your card goes',
      value: s.place,
      options: [
        ['top', 'on top'],
        ['middle', 'in the middle'],
        ['bottom', 'at the bottom'],
      ],
    },
  ],
  below: (s) =>
    s.card
      ? [0, 1, 2].map((p) => ({ do: 'pile' + p, name: `It’s in pile ${p + 1}`, off: s.rounds > 4 }))
      : [],
  tap: (s, what, text) => (s.card ? undefined : `Think of ${text}`),
  act: (s, what, value) => {
    if (what === 'place') return { ...s, place: String(value) }
    if (what === 'tap') {
      const [p, i] = String(value).split('/').map(Number)
      return { ...s, card: pile(s.deck, p)[i] }
    }
    const p = Number(what.slice(4)),
      mine = pile(s.deck, p),
      [one, two] = [0, 1, 2].filter((x) => x !== p).map((x) => pile(s.deck, x))
    return {
      ...s,
      rounds: s.rounds + 1,
      left: s.left.filter((c) => mine.includes(c)),
      deck:
        s.place === 'top'
          ? [...mine, ...one, ...two]
          : s.place === 'middle'
            ? [...one, ...mine, ...two]
            : [...one, ...two, ...mine],
    }
  },
  scene: (s) => ({
    parts: [0, 1, 2].map((p): Part => ({
      kind: 'row',
      cards: true,
      from: false,
      name: 'Pile ' + (p + 1),
      tap: p + '/',
      cells: pile(s.deck, p).map((c) => ({
        text: c,
        id: c,
        tone: c === s.card ? 'hot' : s.left.includes(c) ? undefined : 'off',
      })),
    })),
  }),
  facts: (s) => [
    ['Rounds', s.rounds],
    ['Cards that it could still be', s.left.length],
    ['Place of your card in the deck', s.card ? s.deck.indexOf(s.card) + 1 : '?'],
  ],
  say: (s) => {
    if (!s.card) return 'Think of a card. Any of the 21 will do.'
    if (!s.left.length) return 'Those answers don’t fit together. With a wrong answer, no trick works.'
    if (!s.rounds)
      return `You’re thinking of ${s.card}. Say in which pile it is, and the cards get dealt again.`
    const at = s.deck.indexOf(s.card) + 1
    return s.left.length === 1
      ? `Only one card is left, and it lies in place ${at}. Vesna didn’t have to guess.`
      : `${plural(s.left.length, 'card')} could still be yours. The gray ones are out.`
  },
  now: (s) => ({
    rounds: s.rounds,
    left: s.left.length,
    spot: s.card ? s.deck.indexOf(s.card) + 1 : 0,
  }),
})

// Three helpers who all promise “the second highest card”
type Desk = { cards: number[] }
const answers = (cards: number[]) => {
  const down = [...cards].sort((a, b) => b - a),
    kinds = [...new Set(down)]
  // The third one only remembers what was best before.
  let best = 0,
    second = 0
  for (const c of cards)
    if (c > best) {
      second = best
      best = c
    }
  return [down[1], kinds[1], second].map((v) => (v ? String(v) : 'nothing'))
}
export const alPromise = bench<Desk>({
  start: () => ({ cards: [3, 8, 9, 7] }),
  above: (s) => [{ count: 'many', name: 'Cards', value: s.cards.length, min: 0, max: 6 }],
  tap: (s, what) => {
    const v = s.cards[Number(what)]
    return v === undefined ? undefined : `Turn the ${v} into ${an((v % 9) + 1)}`
  },
  act: (s, what, value) =>
    what === 'many'
      ? { cards: range(Number(value)).map((i) => s.cards[i] ?? 5) }
      : { cards: s.cards.map((v, i) => (i === Number(value) ? (v % 9) + 1 : v)) },
  scene: (s) => {
    const a = answers(s.cards)
    return {
      parts: [
        s.cards.length
          ? deal(s.cards)
          : { kind: 'row', cells: [{ text: '', tone: 'empty' }], from: false },
        {
          kind: 'slots',
          name: '“The second highest card, please.”',
          slots: ['Ines', 'Oskar', 'Pia'].map((name, i) => ({
            name,
            cells: [
              {
                id: name,
                text: a[i],
                tone: a.filter((x) => x === a[i]).length === 1 ? 'bad' : undefined,
              },
            ],
          })),
        },
      ],
    }
  },
  facts: (s) => [['Different answers', new Set(answers(s.cards)).size]],
  say: (s) => {
    const n = new Set(answers(s.cards)).size
    return n === 1
      ? 'All three agree. That doesn’t mean that they’ve promised the same thing.'
      : n === 2
        ? 'One of them sees it differently. Who’s right? That depends on what was promised.'
        : 'Three helpers, three answers, one deck. The question wasn’t clear enough.'
  },
  now: (s) => ({ answers: new Set(answers(s.cards)).size, cards: s.cards.length }),
})

// One hand, one look at each card
type Hunt = { cards: number[]; seen: number[]; open: number; hand: number; looks: number }
export const alHighest = bench<Hunt>({
  start: () => ({ cards: [41, 17, 63, 28, 88, 35, 92, 54, 76], seen: [], open: -1, hand: 0, looks: 0 }),
  tap: (s, what) =>
    s.open >= 0 || !/^\d+$/.test(what) ? undefined : `Turn over card ${Number(what) + 1}`,
  below: (s) =>
    s.open < 0
      ? []
      : [
          { do: 'keep', name: 'Hold on to it', main: true },
          { do: 'leave', name: 'Put it back' },
        ],
  act: (s, what, value) => {
    if (what === 'tap') return { ...s, open: Number(value), looks: s.looks + 1 }
    const seen = [...new Set([...s.seen, s.open])]
    return { ...s, seen, open: -1, hand: what === 'keep' ? s.cards[s.open] : s.hand }
  },
  scene: (s) => ({
    parts: [
      deal(
        s.cards.map((v, i) => (i === s.open ? v : '?')),
        (i) => (i === s.open ? 'hot' : s.seen.includes(i) ? 'soft' : undefined),
        [],
        { from: 1 },
      ),
      deal([s.hand || null], () => 'good', [], { name: 'In your hand', tap: 'hand' }),
    ],
  }),
  facts: (s) => [
    ['Looks', s.looks],
    [
      'Cards you haven’t seen',
      s.cards.length - s.seen.length - (s.open >= 0 && !s.seen.includes(s.open) ? 1 : 0),
    ],
  ],
  say: (s) => {
    if (s.open >= 0)
      return s.hand
        ? `${an(s.cards[s.open]).replace('a', 'A')}. You have the ${s.hand} in your hand, and only one hand.`
        : `${an(s.cards[s.open]).replace('a', 'A')}. Your hand’s still empty.`
    if (s.seen.length < s.cards.length)
      return s.hand
        ? `The ${s.hand} is the highest so far, if you’ve always decided well. There are cards you haven’t seen.`
        : 'Turn over a card. You can look at them in any order.'
    return s.hand === Math.max(...s.cards)
      ? `The ${s.hand} is the highest. ${s.looks === s.cards.length ? 'One look at each card was enough.' : 'You looked at some of them twice.'}`
      : `You’ve seen them all, but the ${s.hand} isn’t the highest. One of them was better, and you’ve put it back.`
  },
  now: (s) => ({
    looks: s.looks,
    sure: s.seen.length === s.cards.length && s.hand === Math.max(...s.cards) ? 1 : 0,
  }),
})

// The sentence that has to stay true
type Truth = { start: string; deck: string }
const decks: Record<string, number[]> = { cards: [4, 7, 2, 9, 5, 8], cold: [-4, -7, -2, -9, -3, -5] }
export const alTrue = film<Truth>({
  start: () => ({ start: 'first', deck: 'cards' }),
  above: (s) => [
    {
      pick: 'deck',
      name: 'Numbers',
      value: s.deck,
      options: [
        ['cards', 'Playing cards'],
        ['cold', 'Winter temperatures'],
      ],
    },
    {
      pick: 'start',
      name: 'Before the first step, “best” is',
      value: s.start,
      options: [
        ['first', 'the first number'],
        ['zero', 'zero'],
        ['last', 'the last number'],
      ],
    },
  ],
  shots: ({ start, deck }) => {
    const a = decks[deck],
      out: Shot[] = []
    let best = start === 'first' ? a[0] : start === 'zero' ? 0 : a.at(-1)!,
      wrong = 0
    const shot = (i: number, did: string) => {
      const real = i ? Math.max(...a.slice(0, i)) : undefined
      const fine = real === undefined || real === best
      if (!fine) wrong++
      out.push({
        parts: [
          deal(
            a,
            (k) => (k < i ? (fine ? 'good' : 'bad') : undefined),
            i < a.length ? [[i, 'next']] : [],
          ),
          deal([best], () => (fine ? 'good' : 'bad'), [], { name: 'best' }),
        ],
        note: i
          ? `“best is the highest of the first ${i}”: ${fine ? 'true' : 'not true'}`
          : 'Nothing seen yet, so there’s nothing to be wrong about',
        say: did,
        facts: [
          ['Seen', i],
          ['Times the sentence was wrong', wrong],
        ],
        now: { wrong, seen: i },
      })
    }
    const from = start === 'first' ? 1 : 0
    shot(from, 'This is how it starts. Is the sentence below the picture true?')
    for (let i = from; i < a.length; i++) {
      const better = a[i] > best
      if (better) best = a[i]
      shot(
        i + 1,
        `${better ? `${a[i]} is higher, so it becomes the new best.` : `${a[i]} isn’t higher. Best stays ${best}.`}${
          i === a.length - 1 ? ' That was the last one.' : ''
        }`,
      )
    }
    return out
  },
})

// The largest square that fits without anything left over
const feet = (n: number) => plural(n, 'foot', 'feet')
type Cloth = { long: number; high: number }
export const alSquares = film<Cloth>({
  start: () => ({ long: 18, high: 12 }),
  above: (s) => [
    { slide: 'long', name: 'Length', value: s.long, min: 2, max: 21, show: s.long + ' feet' },
    { slide: 'high', name: 'Width', value: s.high, min: 2, max: 21, show: s.high + ' feet' },
  ],
  shots: ({ long, high }) => {
    const out: Shot[] = []
    let [x, y, w, h, rounds] = [0, 0, long, high, 0]
    const areas: {
      id: string
      x: number
      y: number
      w: number
      h: number
      tone?: 'hot' | 'good' | 'new'
      text?: string
    }[] = []
    const shot = (say: string) => {
      const size = Math.max(long, high)
      const over = !w || !h
      out.push({
        parts: [
          {
            kind: 'plane',
            size: Math.max(high, long * 0.55),
            wide: long,
            high: Math.round(Math.min(230, (380 / size) * Math.max(high, long * 0.55))),
            dots: [],
            areas: [
              { id: 'cloth', x: 0, y: 0, w: long, h: high, tone: 'new' },
              ...areas.map((a) => ({ ...a })),
            ],
          },
        ],
        say,
        facts: [
          ['Rounds', rounds],
          ['Left over', over ? 'nothing' : `${Math.max(w, h)} by ${Math.min(w, h)} feet`],
        ],
        now: { rounds, tile: over ? areas.at(-1)!.w : 0 },
      })
    }
    shot(`A cloth of ${long} by ${high} feet. Which is the largest square that fills it completely?`)
    while (w && h) {
      const side = Math.min(w, h),
        n = Math.floor(Math.max(w, h) / side),
        across = w >= h
      for (const k of range(n))
        areas.push({
          id: rounds + '.' + k,
          x: x + (across ? k * side : 0),
          y: y + (across ? 0 : k * side),
          w: side,
          h: side,
          tone: rounds % 2 ? 'good' : 'hot',
          text: side > Math.max(long, high) / 12 ? String(side) : '',
        })
      rounds++
      if (across) {
        x += n * side
        w -= n * side
      } else {
        y += n * side
        h -= n * side
      }
      shot(
        w && h
          ? `${plural(n, 'square')} of ${feet(side)}. What’s left is smaller than before, so go on with that.`
          : `${plural(n, 'square')} of ${feet(side)}, and nothing’s left. So ${feet(side)} is the largest square for the whole cloth.`,
      )
    }
    return out
  },
  pace: 900,
})

// Three claims, and one deck that breaks them all
type Claims = { cards: number[] }
const claims = (a: number[]) => {
  const up = [...a].sort((x, y) => x - y),
    yes = (b: boolean) => (b ? 'yes' : 'no')
  return [
    {
      name: 'Two equal cards?',
      says: yes(a.some((v, i) => v === a[i + 1])),
      real: yes(new Set(a).size < a.length),
    },
    {
      name: 'All in order?',
      says: yes(a[0] === up[0] && a[4] === up[4]),
      real: yes(a.every((v, i) => v === up[i])),
    },
    { name: 'The middle card?', says: String(a[2]), real: String(up[2]) },
  ]
}
export const alBreak = bench<Claims>({
  start: () => ({ cards: [2, 4, 6, 7, 9] }),
  tap: (s, what) => {
    const v = s.cards[Number(what)]
    return v === undefined ? undefined : `Turn the ${v} into ${an((v % 9) + 1)}`
  },
  act: (s, _, value) => ({ cards: s.cards.map((v, i) => (i === Number(value) ? (v % 9) + 1 : v)) }),
  scene: (s) => ({
    parts: [
      deal(s.cards),
      {
        kind: 'grid',
        heads: ['Timo’s trick', 'really'],
        sides: claims(s.cards).map((c) => c.name),
        rows: claims(s.cards).map((c) => [
          { text: c.says, tone: c.says === c.real ? 'good' : 'bad' },
          { text: c.real },
        ]),
      },
    ],
  }),
  facts: (s) => [['Broken tricks', claims(s.cards).filter((c) => c.says !== c.real).length + ' of 3']],
  say: (s) => {
    const n = claims(s.cards).filter((c) => c.says !== c.real).length
    return [
      'All three tricks are right about this deck. Timo is proud of them.',
      'One trick is wrong about this deck. That’s the end of it, no matter how often it was right.',
      'Two of them fail. One’s still standing.',
      'One deck, and all three are finished. Now Timo knows what to fix.',
    ][n]
  },
  now: (s) => ({ broken: claims(s.cards).filter((c) => c.says !== c.real).length }),
})

// Every pair of acts
type Pairs = { acts: number; twice: boolean }
const minutes = [14, 27, 9, 41, 22, 35, 18, 46]
export const alPairs = film<Pairs>({
  start: () => ({ acts: 8, twice: true }),
  above: (s) => [
    { slide: 'acts', name: 'Acts', value: s.acts, min: 3, max: 8 },
    { turn: 'twice', name: 'Also look at mirror images and at each act with itself', on: s.twice },
  ],
  shots: ({ acts, twice }) => {
    const m = minutes.slice(0, acts),
      out: Shot[] = [],
      seen = new Set<string>()
    let best = '',
      looks = 0
    const sum = (k: string) => {
      const [a, b] = k.split(',').map(Number)
      return m[a] + m[b]
    }
    const shot = (at: string, say: string) =>
      out.push({
        parts: [
          {
            kind: 'grid',
            heads: m.map(String),
            sides: m.map((v) => v + ' min'),
            rows: m.map((_, r) =>
              m.map((_, c) => {
                const k = r + ',' + c
                return seen.has(k)
                  ? { text: String(sum(k)), tone: k === at ? 'hot' : k === best ? 'good' : undefined }
                  : { text: '', tone: 'off' }
              }),
            ),
          },
        ],
        say,
        facts: [
          ['Looks', looks],
          ['Closest to 60 minutes', best ? `${sum(best)} minutes` : 'none yet'],
        ],
        now: { looks, acts, best: best ? sum(best) : 0 },
      })
    shot('', 'Which two acts fill exactly one hour? Look at each pair, and keep the best.')
    for (const r of range(acts))
      for (const c of range(acts)) {
        if (!twice && c <= r) continue
        const k = r + ',' + c
        looks++
        seen.add(k)
        const fits = r !== c && (!best || Math.abs(sum(k) - 60) < Math.abs(sum(best) - 60))
        if (fits) best = k
        shot(
          k,
          `${m[r]} and ${m[c]} make ${sum(k)} minutes.${
            r === c ? ' But that’s one act, and not two.' : fits ? ' The best pair so far.' : ''
          }`,
        )
      }
    const last = out.at(-1)!
    last.say = `Done. Nobody has to believe anything here: every pair had its turn, and ${sum(best)} minutes is the best there is.`
    return out
  },
  pace: 140,
})

// Which card is missing?
type Gone = { way: string; cards: number; gone: number }
export const alMissing = film<Gone>({
  start: () => ({ way: 'search', cards: 8, gone: 6 }),
  above: (s) => [
    {
      pick: 'way',
      name: 'Way',
      value: s.way,
      options: [
        ['search', 'Look for each card'],
        ['marks', 'Make tick marks'],
        ['sum', 'Add them up'],
      ],
    },
    { slide: 'cards', name: 'Cards in a full deck', value: s.cards, min: 5, max: 12 },
  ],
  below: (s) => [{ do: 'gone', name: 'Hide another card' }].map((c) => ({ ...c, off: s.cards < 2 })),
  act: (s, what, value) =>
    what === 'gone'
      ? { ...s, gone: (s.gone % s.cards) + 1 }
      : what === 'cards'
        ? { ...s, cards: Number(value), gone: Math.min(s.gone, Number(value)) }
        : { ...s, way: String(value) },
  shots: ({ way, cards, gone }) => {
    const step = [5, 7, 11].find((k) => cards % k && (cards + 1) % k)!
    const deck = range(cards)
      .map((i) => ((i * step + 3) % cards) + 1)
      .filter((c) => c !== gone)
    const out: Shot[] = [],
      n = cards
    let looks = 0
    const shot = (say: string, at: number[], extra: Part[], keeps: number, found = 0) =>
      out.push({
        parts: [deal(deck, (i) => (at.includes(i) ? 'hot' : undefined)), ...extra],
        say,
        facts: [
          ['Looks at a card', looks],
          ['Numbers to remember', keeps],
        ],
        now: { looks, keeps, found, cards: n },
      })
    if (way === 'search') {
      shot('Start with the 1. Is it in the deck?', [], [], 1)
      for (let c = 1; c <= n; c++) {
        const i = deck.indexOf(c)
        for (const k of range(i < 0 ? deck.length : i + 1)) {
          looks++
          shot(`Looking for the ${c}.`, [k], [], 1)
        }
        if (i < 0) {
          shot(`The ${c} isn’t here. That’s the missing one.`, [], [], 1, 1)
          break
        }
      }
    } else if (way === 'marks') {
      const on = new Set<number>()
      const list = (end = false): Part => ({
        kind: 'row',
        name: 'Tick marks',
        from: 1,
        cells: range(n).map((i) => ({
          text: on.has(i + 1) ? '✓' : '',
          tone: on.has(i + 1) ? 'good' : end ? 'bad' : undefined,
        })),
      })
      shot('One box for each card that should be there.', [], [list()], n)
      deck.forEach((c, i) => {
        looks++
        on.add(c)
        shot(`${an(c).replace('a', 'A')}. Tick box ${c}.`, [i], [list()], n)
      })
      shot(`Box ${gone} has no tick. That’s the missing one.`, [], [list(true)], n, 1)
    } else {
      let sum = 0
      const pot = (tone?: 'good'): Part => deal([sum], () => tone, [], { name: 'So far' })
      const full = (n * (n + 1)) / 2
      shot(`A full deck from 1 to ${n} adds up to ${full}.`, [], [pot()], 1)
      deck.forEach((c, i) => {
        looks++
        sum += c
        shot(`Plus ${c} makes ${sum}.`, [i], [pot()], 1)
      })
      shot(`${full} − ${sum} = ${gone}. That’s the missing one.`, [], [pot('good')], 1, 1)
    }
    return out
  },
  pace: 260,
})
