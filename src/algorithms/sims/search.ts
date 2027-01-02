import {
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
} from '../kit.ts'

// Guests ask for cards, and the deck learns from it
type Requests = {
  rule: string
  order: string[]
  asked: number
  looks: number
  last: string
  roll: number
}
const favorites = ['Q♥', 'A♠', '7♥', 'J♦', '2♣', '9♠', '5♦', 'K♣', '4♥', '8♦']
// The queen of hearts is wanted most, and each one after it about two thirds as often.
const wish = (roll: number) => {
  const weights = favorites.map((_, i) => 0.62 ** i),
    all = weights.reduce((a, b) => a + b)
  let left = roll * all
  return favorites.find((_, i) => (left -= weights[i]) < 0) ?? favorites[9]
}
const messy = ['8♦', '4♥', '9♠', '2♣', 'K♣', '5♦', 'J♦', '7♥', 'A♠', 'Q♥']
export const alRequests = bench<Requests>({
  start: () => ({ rule: 'stay', order: messy, asked: 0, looks: 0, last: '', roll: 1 }),
  above: (s) => [
    {
      pick: 'rule',
      name: 'After the search, the card goes',
      value: s.rule,
      options: [
        ['stay', 'back to its place'],
        ['swap', 'one place forward'],
        ['front', 'to the front'],
      ],
    },
  ],
  below: () => [
    { do: 'one', name: 'Next guest', main: true },
    { do: 'many', name: '100 guests' },
  ],
  act: (s, what, value) => {
    if (what === 'rule')
      return { rule: String(value), order: messy, asked: 0, looks: 0, last: '', roll: 1 }
    const roll = dice(s.roll * 6007)
    let { order, asked, looks, last } = s
    for (const _ of range(what === 'many' ? 100 : 1)) {
      last = wish(roll())
      const at = order.indexOf(last)
      asked++
      looks += at + 1
      if (s.rule === 'stay' || !at) continue
      order = order.filter((c) => c !== last)
      order.splice(s.rule === 'front' ? 0 : at - 1, 0, last)
    }
    return { ...s, order, asked, looks, last, roll: s.roll + 1 }
  },
  scene: (s) => ({
    parts: [deal(s.order, (_, v) => (v === s.last ? 'hot' : undefined), [], { ids: s.order, from: 1 })],
  }),
  facts: (s) => [
    ['Guests', s.asked],
    ['Looks on average', s.asked ? (s.looks / s.asked).toFixed(1) : '–'],
  ],
  say: (s) => {
    if (!s.asked) return 'Everybody wants the queen of hearts, and hardly anybody the 8 of diamonds.'
    const mean = s.looks / s.asked
    return s.rule === 'stay'
      ? 'The favorites are at the far end, and they stay there. Every guest pays for that.'
      : s.asked < 50
        ? `Somebody wanted ${s.last}. It’s a bit easier to find now.`
        : mean < 3.6
          ? 'The favorites have moved to the front by themselves. Nobody had to know them in advance.'
          : 'It’s getting better, but slowly.'
  },
  now: (s) => ({ guests: s.asked, average: s.asked ? +(s.looks / s.asked).toFixed(2) : 99 }),
})

// Thirty-one cards in order, face down
type Hidden = { deck: number[]; wanted: number; seen: number[]; low: number; high: number; game: number }
const fresh = (game: number): Hidden => {
  const roll = dice(game * 31 + 5)
  let v = 0
  const deck = range(31).map(() => (v += 1 + Math.floor(roll() * 4)))
  return { deck, wanted: deck[Math.floor(roll() * 31)], seen: [], low: 0, high: 30, game }
}
export const alHalf = bench<Hidden>({
  start: () => fresh(1),
  below: () => [{ do: 'new', name: 'New deck' }],
  tap: (s, what) =>
    s.seen.some((i) => s.deck[i] === s.wanted) || !/^\d+$/.test(what)
      ? undefined
      : `Turn over card ${Number(what) + 1}`,
  act: (s, what, value) => {
    if (what === 'new') return fresh(s.game + 1)
    const i = Number(value),
      v = s.deck[i]
    if (s.seen.includes(i)) return s
    return {
      ...s,
      seen: [...s.seen, i],
      low: v <= s.wanted ? Math.max(s.low, i + (v < s.wanted ? 1 : 0)) : s.low,
      high: v >= s.wanted ? Math.min(s.high, i - (v > s.wanted ? 1 : 0)) : s.high,
    }
  },
  scene: (s) => ({
    parts: [
      deal([s.wanted], () => 'good', [], { name: 'Wanted', tap: 'wanted' }),
      deal(
        s.deck.map((v, i) => (s.seen.includes(i) ? v : '?')),
        (i) =>
          s.deck[i] === s.wanted && s.seen.includes(i)
            ? 'good'
            : i === s.seen.at(-1)
              ? 'hot'
              : i < s.low || i > s.high
                ? 'off'
                : undefined,
        [],
        { name: 'In order, from low to high', wide: 11, from: 1 },
      ),
    ],
  }),
  facts: (s) => [
    ['Looks', s.seen.length],
    ['Cards that it could still be', s.high - s.low + 1],
  ],
  say: (s) => {
    const i = s.seen.at(-1)
    if (i === undefined)
      return `Find the ${s.wanted}. The cards are in order, so each look tells you more than one thing.`
    const v = s.deck[i]
    return v === s.wanted
      ? `There it is, after ${plural(s.seen.length, 'look')}.`
      : v < s.wanted
        ? `${v} is too low. So everything before it is too low as well.`
        : `${v} is too high. So everything after it is too high as well.`
  },
  now: (s) => ({
    looks: s.seen.length,
    found: s.seen.some((i) => s.deck[i] === s.wanted) ? 1 : 0,
    left: s.high - s.low + 1,
  }),
})

// One sign, and the search never ends
type Signs = { loop: string; move: string; place: number }
const seven = [3, 8, 12, 17, 21, 30, 44]
export const alOff = film<Signs>({
  start: () => ({ loop: 'yes', move: 'one', place: 3 }),
  above: (s) => [
    {
      pick: 'loop',
      name: 'Keep going while',
      value: s.loop,
      options: [
        ['yes', 'low <= high'],
        ['no', 'low < high'],
      ],
    },
    {
      pick: 'move',
      name: 'Too low? Then low becomes',
      value: s.move,
      options: [
        ['one', 'middle + 1'],
        ['same', 'middle'],
      ],
    },
    {
      slide: 'place',
      name: 'Wanted card',
      value: s.place,
      min: 1,
      max: 7,
      show: String(seven[s.place - 1]),
    },
  ],
  shots: ({ loop, move, place }) => {
    const wanted = seven[place - 1],
      out: Shot[] = []
    let low = 0,
      high = 6,
      rounds = 0
    const shot = (say: string, middle = -1, found = 0, stuck = 0, missed = 0) => {
      const marks = (
        [
          [low, 'low'],
          [high, 'high'],
        ] as [number, string][]
      ).filter(([i]) => i >= 0 && i < 7)
      // Both on the same card
      if (low === high) marks.splice(0, 2, [low, 'low, high'])
      out.push({
        parts: [
          deal(
            seven,
            (i) => (i === middle ? (found ? 'good' : 'hot') : i < low || i > high ? 'off' : undefined),
            marks,
          ),
        ],
        say,
        facts: [
          ['Rounds', rounds],
          ['Between low and high', Math.max(0, high - low + 1)],
        ],
        now: { rounds, found, stuck, missed },
      })
    }
    shot(`Looking for the ${wanted}. At first, it could be anywhere.`)
    while (loop === 'yes' ? low <= high : low < high) {
      rounds++
      const middle = Math.floor((low + high) / 2),
        v = seven[middle]
      if (v === wanted) {
        shot(`The card in the middle is the ${wanted}. Found!`, middle, 1)
        return out
      }
      if (rounds > 7) {
        shot(
          'This is the same picture as before. It will be the same one in a hundred years.',
          middle,
          0,
          1,
        )
        return out
      }
      shot(`The card in the middle is ${v}. That’s too ${v < wanted ? 'low' : 'high'}.`, middle)
      if (v < wanted) low = move === 'one' ? middle + 1 : middle
      else high = middle - 1
    }
    shot(
      low === high
        ? `The loop is over, and nobody has looked at the last card: the ${seven[low]}. “Not found.”`
        : '“Not found.”',
      -1,
      0,
      0,
      1,
    )
    return out
  },
})

// The first seven, any seven, or the place where they end
type Many = { want: string; card: number }
export const doubles = [2, 3, 4, 4, 5, 7, 7, 7, 7, 9, 9, 10]
export const alFirst = film<Many>({
  start: () => ({ want: 'any', card: 7 }),
  above: (s) => [
    {
      pick: 'want',
      name: 'Looking for',
      value: s.want,
      options: [
        ['any', 'any card like that'],
        ['first', 'the first one'],
        ['after', 'the first card after them'],
      ],
    },
    { slide: 'card', name: 'Card', value: s.card, min: 1, max: 10 },
  ],
  shots: ({ want, card }) => {
    const out: Shot[] = [],
      n = doubles.length
    let low = 0,
      high = want === 'any' ? n - 1 : n,
      looks = 0
    const shot = (say: string, middle = -1, place = 0) =>
      out.push({
        parts: [
          deal(
            [...doubles, null],
            (i) =>
              i === place - 1
                ? 'good'
                : i === middle
                  ? 'hot'
                  : want === 'any'
                    ? i < low || i > high
                      ? 'off'
                      : undefined
                    : i < low || i > high
                      ? 'off'
                      : undefined,
            place ? [[place - 1, 'here']] : [],
            { from: 1 },
          ),
        ],
        say,
        facts: [
          ['Looks', looks],
          ['Place', place || '?'],
        ],
        now: { looks, place },
      })
    if (want === 'any') {
      shot(`Is there a ${card}? It doesn’t matter which one.`)
      while (low <= high) {
        const m = Math.floor((low + high) / 2),
          v = doubles[m]
        looks++
        if (v === card) {
          shot(
            `Place ${m + 1} has one. It’s neither the first nor the last, it’s just the one you came across.`,
            m,
            m + 1,
          )
          return out
        }
        shot(`${v} is too ${v < card ? 'low' : 'high'}.`, m)
        if (v < card) low = m + 1
        else high = m - 1
      }
      shot(`There’s no ${card} in the deck.`)
      return out
    }
    const left = (v: number) => (want === 'first' ? v < card : v <= card)
    shot(
      want === 'first'
        ? `Where does “${card} or higher” begin? That place always exists, even behind the last card.`
        : `Where does “higher than ${card}” begin?`,
    )
    while (low < high) {
      const m = Math.floor((low + high) / 2),
        v = doubles[m]
      looks++
      shot(
        left(v)
          ? `${v} still belongs to the left. So the place is further right.`
          : `${v} belongs to the right. It could be the one itself, so keep it.`,
        m,
      )
      if (left(v)) low = m + 1
      else high = m
    }
    shot(
      low === n
        ? 'All cards belong to the left. So the place is behind the last one.'
        : `Low and high have met at place ${low + 1}. ${want === 'first' && doubles[low] !== card ? `There’s no ${card}, but this is where it would go.` : 'That’s the one.'}`,
      -1,
      low + 1,
    )
    return out
  },
})

// How large does the van have to be?
type Van = { size: number; tries: number[] }
export const trunks = [7, 3, 9, 4, 6, 8, 2, 7, 5, 9, 3, 6]
const tripsOf = (size: number) => {
  const trips: number[][] = [[]]
  for (const t of trunks) {
    if (trips.at(-1)!.reduce((a, b) => a + b, 0) + t > size) trips.push([])
    trips.at(-1)!.push(t)
  }
  return trips
}
const known = (s: Van) => ({
  small: Math.max(8, ...s.tries.filter((t) => tripsOf(t).length > 4)),
  large: Math.min(69, ...s.tries.filter((t) => tripsOf(t).length <= 4)),
})
export const alVan = bench<Van>({
  start: () => ({ size: 60, tries: [] }),
  above: (s) => [
    {
      slide: 'size',
      name: 'The van can carry',
      value: s.size,
      min: 9,
      max: 69,
      show: s.size + ' crates',
    },
  ],
  below: (s) => [{ do: 'try', name: 'Load it', main: true, off: s.tries.includes(s.size) }],
  act: (s, what, value) =>
    what === 'size' ? { ...s, size: Number(value) } : { ...s, tries: [...s.tries, s.size] },
  scene: (s) => {
    const done = s.tries.includes(s.size),
      trips = tripsOf(s.size),
      k = known(s)
    return {
      parts: [
        done
          ? {
              kind: 'slots',
              slots: trips.map((t, i) => ({
                name: `Trip ${i + 1}`,
                cells: t.map((v, j): Cell => ({
                  id: i + '.' + j,
                  text: String(v),
                  tone: i > 3 ? 'bad' : undefined,
                })),
              })),
            }
          : { kind: 'row', cells: trunks.map((t) => ({ text: String(t) })), from: false },
        {
          kind: 'bars',
          bars: [
            { name: 'too small', value: k.small, tone: 'bad' },
            { name: 'large enough', value: k.large, tone: 'good' },
          ],
          top: 72,
        },
      ],
      note: done ? '' : 'Twelve trunks, in this order. The numbers say how many crates each one fills',
    }
  },
  facts: (s) => [
    ['Tries', s.tries.length],
    ['Sizes still open', Math.max(0, known(s).large - known(s).small - 1)],
  ],
  say: (s) => {
    const k = known(s)
    if (k.large - k.small === 1)
      return `${k.small} is too small, and ${k.large} is enough. So ${k.large} it is, and you’ve never looked at most of the sizes.`
    if (!s.tries.length) return 'Four trips are allowed. What’s the smallest van that will do?'
    if (!s.tries.includes(s.size)) return `Would ${s.size} crates do? Load it and see.`
    const n = tripsOf(s.size).length
    return n > 4
      ? `${n} trips. Too small, and every smaller van is too small as well.`
      : `${plural(n, 'trip')}. That’s enough, and every larger van would be enough, too.`
  },
  now: (s) => ({ tries: s.tries.length, open: Math.max(0, known(s).large - known(s).small - 1) }),
})

// A mountain in the fog
type Fog = { high: number[]; seen: number[]; low: number; top: number; looks: number; game: number }
const range14 = (game: number): Fog => ({
  high: shuffled(
    range(14).map((i) => 15 + i * 5),
    dice(game * 17),
  ),
  seen: [],
  low: 0,
  top: 13,
  looks: 0,
  game,
})
export const alPeak = bench<Fog>({
  start: () => range14(2),
  below: () => [{ do: 'new', name: 'Another mountain' }],
  tap: (s, what) => {
    const i = Number(what.slice(1))
    return what[0] !== 'p' || s.low === s.top || i > 12
      ? undefined
      : `Look at places ${i + 1} and ${i + 2}`
  },
  act: (s, what, value) => {
    if (what === 'new') return range14(s.game + 1)
    const i = Number(String(value).slice(1)),
      up = s.high[i + 1] > s.high[i]
    return {
      ...s,
      looks: s.looks + 1,
      seen: [...new Set([...s.seen, i, i + 1])],
      low: up && i + 1 > s.low && i + 1 <= s.top ? i + 1 : s.low,
      top: !up && i < s.top && i >= s.low ? i : s.top,
    }
  },
  scene: (s) => {
    const done = s.low === s.top
    return {
      parts: [
        {
          kind: 'bars',
          bars: s.high.map((v, i) => ({
            name: String(i + 1),
            value: s.seen.includes(i) ? v : 0,
            say: s.seen.includes(i) ? String(v) : ' ',
            tone:
              done && i === s.low
                ? 'good'
                : s.seen.includes(i) && i >= s.low && i <= s.top
                  ? 'hot'
                  : undefined,
          })),
          top: 90,
        },
        {
          kind: 'row',
          from: false,
          wide: 14,
          tap: 'p',
          cells: s.high.map((_, i) => ({
            text: s.seen.includes(i) ? '·' : '?',
            tone: done && i === s.low ? 'good' : i < s.low || i > s.top ? 'off' : undefined,
          })),
        },
      ],
      note: 'Tap a place in the lower row to light it up, together with its right neighbor',
    }
  },
  facts: (s) => [
    ['Looks', s.looks],
    ['Places left', s.top - s.low + 1],
  ],
  say: (s) => {
    if (s.low === s.top)
      return `Place ${s.low + 1} is higher than both of its neighbors. It may not be the highest of all, but it’s a peak.`
    if (!s.looks)
      return 'You can only see two places at a time. Find a spot that’s higher than its neighbors.'
    const i = s.seen.at(-2)!
    return s.high[i + 1] > s.high[i]
      ? 'It goes up to the right. So there has to be a peak on the right, because it can’t go up forever.'
      : 'It goes down to the right. So there has to be a peak here, or further left.'
  },
  now: (s) => ({ looks: s.looks, peak: s.low === s.top ? 1 : 0 }),
})

// Double your stride until you’ve gone too far
type Stride = { far: number }
const placeOf = (far: number) => Math.round(10 ** (far / 10))
const strides = (p: number) => {
  const wide: number[] = [1]
  while (wide.at(-1)! < p) wide.push(Math.min(1000000, wide.at(-1)! * 2))
  const back: number[] = []
  let low = Math.floor(wide.at(-1)! / 2) + 1,
    high = wide.at(-1)! - 1
  while (low <= high && wide.at(-1) !== p) {
    const m = Math.floor((low + high) / 2)
    back.push(m)
    if (m === p) break
    if (m < p) low = m + 1
    else high = m - 1
  }
  return { wide, back }
}
const halvesTo = (p: number) => {
  let low = 1,
    high = 1000000,
    n = 0
  while (low <= high) {
    const m = Math.floor((low + high) / 2)
    n++
    if (m === p) break
    if (m < p) low = m + 1
    else high = m - 1
  }
  return n
}
export const alStride = bench<Stride>({
  start: () => ({ far: 15 }),
  above: (s) => [
    {
      slide: 'far',
      name: 'The card is at place',
      value: s.far,
      min: 0,
      max: 60,
      show: placeOf(s.far).toLocaleString('en-US'),
    },
  ],
  act: (_, __, value) => ({ far: Number(value) }),
  scene: (s) => {
    const p = placeOf(s.far),
      { wide, back } = strides(p)
    const say = (v: number, last: boolean): Cell => ({
      text: v.toLocaleString('en-US'),
      tone: v === p ? 'good' : last ? 'bad' : undefined,
    })
    const parts: Part[] = [
      {
        kind: 'row',
        name: 'Double the stride',
        from: false,
        cells: wide.map((v, i) => say(v, i === wide.length - 1)),
      },
    ]
    if (back.length)
      parts.push({
        kind: 'row',
        name: 'Then halve what’s between the last two',
        from: false,
        cells: back.map((v) => say(v, false)),
      })
    return { parts }
  },
  facts: (s) => {
    const p = placeOf(s.far),
      { wide, back } = strides(p)
    return [
      ['One by one', p.toLocaleString('en-US')],
      ['Double, then halve', wide.length + back.length],
      ['Halve a million', halvesTo(p)],
    ]
  },
  say: (s) => {
    const p = placeOf(s.far),
      { wide, back } = strides(p),
      a = wide.length + back.length,
      b = halvesTo(p)
    return a < b
      ? 'The card is near the front, and long strides find that out at once. They don’t care how long the list is.'
      : a === b
        ? 'Both take the same number of looks.'
        : 'Far away, you pay twice: once for running too far, and once for going back. Still, it’s never more than about twice as much.'
  },
  now: (s) => {
    const p = placeOf(s.far),
      { wide, back } = strides(p)
    return {
      place: p,
      looks: wide.length + back.length,
      worse: wide.length + back.length > halvesTo(p) ? 1 : 0,
    }
  },
})

// Yes-or-no questions against somebody who doesn’t want you to win
type Ask = { left: number[]; marked: number[]; asked: number; said: string }
export const alAsk = bench<Ask>({
  start: () => ({ left: range(16), marked: [], asked: 0, said: '' }),
  below: (s) => [
    {
      do: 'ask',
      name: 'Is it one of the yellow ones?',
      main: true,
      off: !s.marked.length || s.marked.length === s.left.length,
    },
  ],
  tap: (s, what) =>
    s.left.length > 1 && s.left.includes(Number(what))
      ? `${s.marked.includes(Number(what)) ? 'Unmark' : 'Mark'} card ${Number(what) + 1}`
      : undefined,
  act: (s, what, value) => {
    if (what === 'tap') {
      const i = Number(value)
      return {
        ...s,
        marked: s.marked.includes(i) ? s.marked.filter((m) => m !== i) : [...s.marked, i],
      }
    }
    // Vesna hasn’t decided yet, and gives the answer that keeps more cards.
    const no = s.left.filter((i) => !s.marked.includes(i)),
      yes = s.marked.length > no.length
    return {
      left: yes ? [...s.marked].sort((a, b) => a - b) : no,
      marked: [],
      asked: s.asked + 1,
      said: yes ? 'Yes' : 'No',
    }
  },
  scene: (s) => ({
    parts: [
      deal(
        range(16).map((i) => i + 1),
        (i) =>
          s.marked.includes(i)
            ? 'hot'
            : !s.left.includes(i)
              ? 'off'
              : s.left.length === 1
                ? 'good'
                : undefined,
        [],
        { wide: 8 },
      ),
    ],
    note: 'Tap the cards you want to ask about',
  }),
  facts: (s) => [
    ['Questions', s.asked],
    ['Cards left', s.left.length],
  ],
  say: (s) => {
    if (s.left.length === 1)
      return s.asked === 4
        ? `It’s the ${s.left[0] + 1}. Four questions, and nobody can do it with three.`
        : `It’s the ${s.left[0] + 1}, after ${plural(s.asked, 'question')}.`
    if (!s.asked)
      return 'Vesna is thinking of one of these cards, but doesn’t say that it’s already decided.'
    return `“${s.said}.” That leaves ${plural(s.left.length, 'card')}. Vesna always gives the answer that helps you the least.`
  },
  now: (s) => ({ questions: s.asked, left: s.left.length }),
})
