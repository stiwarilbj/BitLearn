import { bench, deal, dice, film, plural, range, type Part, type Shot, type Tone } from '../kit.ts'

const say = (n: number) => Math.round(n).toLocaleString('en-US')

// A dealer who always gives the least helpful answer
const orders = (s: string): string[] =>
  s.length < 2 ? [s] : [...s].flatMap((c, i) => orders(s.slice(0, i) + s.slice(i + 1)).map((o) => c + o))
const four = orders('ABCD')
const pairs = ['AB', 'AC', 'AD', 'BC', 'BD', 'CD']
type Wall = { left: string[]; asked: string[] }
const first = (o: string, [a, b]: string) => o.indexOf(a) < o.indexOf(b)
export const alWall = bench<Wall>({
  start: () => ({ left: four, asked: [] }),
  below: (s) =>
    pairs.map((p) => ({
      do: p,
      name: `${p[0]} or ${p[1]}?`,
      off: s.left.length < 2 || s.asked.some((a) => a.includes(p[0]) && a.includes(p[1])),
    })),
  act: (s, p) => {
    const yes = s.left.filter((o) => first(o, p)),
      no = s.left.filter((o) => !first(o, p))
    return yes.length >= no.length
      ? { left: yes, asked: [...s.asked, p] }
      : { left: no, asked: [...s.asked, p[1] + p[0]] }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'row',
        from: false,
        wide: 6,
        cells: four.map((o) => ({
          text: o,
          tone: (s.left.length === 1 && s.left[0] === o
            ? 'good'
            : s.left.includes(o)
              ? 'hot'
              : 'gone') as Tone,
        })),
      },
    ],
    note: 'Four cards, 24 possible orders. The yellow ones still fit all the answers',
  }),
  facts: (s) => [
    ['Questions', s.asked.length],
    ['Orders left', s.left.length],
  ],
  say: (s) => {
    const last = s.asked.at(-1)
    if (!last)
      return 'Which card comes first? Ask about two of them. But this dealer always gives the answer that helps you the least.'
    const answer = `${last[0]} comes before ${last[1]}.`
    return s.left.length > 1
      ? `${answer} ${plural(s.left.length, 'order')} would still be possible.`
      : s.asked.length <= 5
        ? `${answer} So it has to be ${s.left[0]}. Five questions, and nobody can promise fewer.`
        : `${answer} So it’s ${s.left[0]}. It can be done with five questions.`
  },
  now: (s) => ({ done: s.left.length === 1 ? 1 : 0, asked: s.asked.length }),
})

// Counting, adding up, putting down
type Count = { list: string }
const lists: Record<string, [cards: number[], kinds: number]> = {
  wide: [[11, 3, 14, 8], 14],
  few: [[3, 1, 4, 2, 3, 5, 1, 3, 2, 4, 1, 3], 5],
}
export const alCount = film<Count>({
  start: () => ({ list: 'wide' }),
  above: (s) => [
    {
      pick: 'list',
      name: 'What’s in the list?',
      value: s.list,
      options: [
        ['wide', '4 cards, numbers up to 14'],
        ['few', '12 cards, numbers up to 5'],
      ],
    },
  ],
  shots: ({ list }) => {
    const [cards, kinds] = lists[list],
      counts = range(kinds).map(() => 0),
      place = range(kinds).map(() => 0),
      out: (number | null)[] = cards.map(() => null),
      all: Shot[] = []
    let steps = 0
    const gone = new Set<number>()
    const shot = (line: string, hot = -1, slot = -1, starts = false) =>
      all.push({
        parts: [
          deal(cards, (i) => (i === hot ? 'hot' : gone.has(i) ? 'soft' : undefined), [], {
            name: 'The list',
            wide: 14,
          }),
          {
            kind: 'row',
            name: starts ? 'Next free place for each number' : 'How many of each number',
            from: 1,
            wide: 14,
            cells: (starts ? place.map((p) => p + 1) : counts).map((n, i) => ({
              text: String(n),
              tone: i === slot ? 'hot' : undefined,
            })),
          },
          deal(out, (_, v) => (v === null ? undefined : 'good'), [], {
            name: 'In order',
            from: 1,
            wide: 14,
          }),
        ],
        say: line,
        facts: [
          ['Steps', steps],
          ['Comparisons', 0],
        ],
        now: { kinds, steps },
      })
    shot(`${plural(kinds, 'counter')}, one for each number. All of them are at 0.`)
    cards.forEach((c, i) => {
      counts[c - 1]++
      steps++
      shot(
        `${/^(8|11)$/.test(String(c)) ? 'An' : 'A'} ${c}. Its counter goes up to ${counts[c - 1]}.`,
        i,
        c - 1,
      )
    })
    let sum = 0
    counts.forEach((n, i) => {
      place[i] = sum
      sum += n
      steps++
    })
    shot(
      `Now add them up. The ${cards[0]}s, for example, begin at place ${place[cards[0] - 1] + 1}.`,
      -1,
      cards[0] - 1,
      true,
    )
    cards.forEach((c, i) => {
      const at = place[c - 1]++
      out[at] = c
      gone.add(i)
      steps++
      shot(`The ${c} goes to place ${at + 1}.`, i, c - 1, true)
    })
    shot(
      kinds > cards.length
        ? `In order. But most of the ${steps} steps went to counters that nobody needed.`
        : `In order, with ${steps} steps, and no card was ever compared with another.`,
      -1,
      -1,
      true,
    )
    return all
  },
  pace: 320,
})

// One digit per round
type Digits = { from: string }
const eight = [329, 457, 657, 839, 436, 720, 355, 124]
export const alDigits = film<Digits>({
  start: () => ({ from: 'front' }),
  above: (s) => [
    {
      pick: 'from',
      name: 'Which digit first?',
      value: s.from,
      options: [
        ['front', 'the first one'],
        ['back', 'the last one'],
      ],
    },
  ],
  shots: ({ from }) => {
    const all: Shot[] = []
    let list = [...eight],
      steps = 0
    const names = ['first', 'middle', 'last'],
      rounds = from === 'back' ? [2, 1, 0] : [0, 1, 2]
    const inOrder = (a: number[]) => a.every((v, i) => !i || a[i - 1] <= v)
    const shot = (line: string, piles: number[][], hot = -1, over = false) =>
      all.push({
        parts: [
          deal(
            list,
            (i) =>
              i === hot
                ? 'hot'
                : over
                  ? inOrder(list)
                    ? 'good'
                    : 'bad'
                  : i < hot || (hot === -2 && piles.flat().length)
                    ? 'soft'
                    : undefined,
            [],
            {
              ids: list,
              name: 'The list',
            },
          ),
          {
            kind: 'grid',
            heads: range(10).map(String),
            rows: range(Math.max(1, ...piles.map((p) => p.length))).map((r) =>
              piles.map((p) => ({
                text: p[r] === undefined ? '' : String(p[r]),
                tone: (p[r] === undefined ? undefined : p[r] === list[hot] ? 'hot' : 'new') as
                  Tone | undefined,
              })),
            ),
          } as Part,
        ],
        say: line,
        facts: [
          ['Steps', steps],
          ['In order', inOrder(list) ? 'yes' : 'no'],
        ],
        now: { order: over && inOrder(list) ? 1 : 0 },
      })
    const none = () => range(10).map(() => [] as number[])
    shot('Eight numbers, ten piles, and three rounds. Each round only looks at one digit.', none())
    rounds.forEach((d, r) => {
      const piles = none()
      list.forEach((n, i) => {
        const digit = Number(String(n)[d])
        piles[digit].push(n)
        steps++
        shot(`The ${names[d]} digit of ${n} is ${digit}. It goes to pile ${digit}.`, piles, i)
      })
      list = piles.flat()
      if (r < 2)
        shot(
          `Pick up the piles from left to right, and nothing else gets mixed. Round ${r + 1} is over.`,
          none(),
        )
    })
    shot(
      inOrder(list)
        ? 'In order, after three rounds without a single comparison.'
        : 'Each round destroyed what the one before had built. Now they’re sorted by their last digit, and that’s all.',
      none(),
      -1,
      true,
    )
    return all
  },
  pace: 300,
})

// How many letters do you have to read?
type Words = { list: string }
const shelves: Record<string, string[]> = {
  alike: ['stared', 'starry', 'stable', 'starts', 'staple', 'stated', 'starve', 'stacks'],
  apart: ['marble', 'bridge', 'velvet', 'copper', 'tunnel', 'orchid', 'garden', 'puzzle'],
  twins: ['candle', 'mirror', 'candle', 'silver', 'mirror', 'candle', 'cellar', 'silver'],
}
export const alLetters = film<Words>({
  start: () => ({ list: 'alike' }),
  above: (s) => [
    {
      pick: 'list',
      name: 'The words',
      value: s.list,
      options: [
        ['alike', 'start alike'],
        ['apart', 'all start differently'],
        ['twins', 'some come twice'],
      ],
    },
  ],
  shots: ({ list }) => {
    const all: Shot[] = []
    let words = shelves[list].map((w) => ({ w, read: 0 })),
      groups = [words.length],
      letters = 0
    const shot = (line: string, now = -1) => {
      let g = 0,
        end = groups[0]
      all.push({
        parts: [
          {
            kind: 'grid',
            rows: words.map((w, i) => {
              if (i === end) end += groups[++g]
              return [...w.w].map((c, k) => ({
                text: c,
                tone: (k < w.read
                  ? k === now
                    ? 'hot'
                    : groups[g] === 1
                      ? 'good'
                      : g % 2
                        ? 'bad'
                        : 'new'
                  : 'soft') as Tone,
              }))
            }),
          } as Part,
        ],
        say: line,
        facts: [
          ['Letters read', letters],
          ['Piles', groups.length],
        ],
        now: { letters },
      })
    }
    shot('Eight words with six letters each. The gray letters haven’t been read.')
    for (let at = 0; at < 6 && groups.some((n) => n > 1); at++) {
      let from = 0
      const next: typeof words = [],
        sizes: number[] = []
      for (const n of groups) {
        const pile = words.slice(from, from + n)
        from += n
        if (n === 1) {
          next.push(...pile)
          sizes.push(1)
          continue
        }
        letters += n
        pile.forEach((p) => (p.read = at + 1))
        const sorted = pile
          .map((p, i) => ({ p, i }))
          .sort((a, b) => (a.p.w[at] < b.p.w[at] ? -1 : a.p.w[at] > b.p.w[at] ? 1 : a.i - b.i))
        sorted.forEach(({ p }, i) => {
          next.push(p)
          if (i && sorted[i - 1].p.w[at] === p.w[at]) sizes[sizes.length - 1]++
          else sizes.push(1)
        })
      }
      words = next
      const before = groups.length
      groups = sizes
      shot(
        groups.every((n) => n === 1)
          ? `Letter ${at + 1}, and every word has its own pile now. Nobody needs the rest.`
          : groups.length === before
            ? `Letter ${at + 1} is the same everywhere in a pile. It doesn’t help at all.`
            : `Sorted by letter ${at + 1}, inside each pile. Green words are alone, so they’re done.`,
        at,
      )
      words = words.map((w) => ({ ...w }))
    }
    shot(`In order, after reading ${letters} of 48 letters.`)
    return all
  },
  pace: 900,
})

// Into boxes, by size
type Boxes = { boxes: number; crowd: string }
const r20 = dice(21)
const spread: Record<string, number[]> = {
  even: range(24).map((i) => Math.floor(i * 4.1 + r20() * 4)),
  crowded: range(24).map((i) => (i < 20 ? Math.floor(r20() * 9) : Math.floor(40 + r20() * 60))),
}
for (const k in spread) {
  const r = dice(4)
  spread[k] = spread[k]
    .map((v) => [r(), v])
    .sort((a, b) => a[0] - b[0])
    .map((p) => p[1])
}
const boxed = (s: Boxes) => {
  const all: number[][] = range(s.boxes).map(() => [])
  for (const v of spread[s.crowd]) all[Math.floor((v * s.boxes) / 100)].push(v)
  let looks = 0
  for (const b of all)
    for (let i = 1; i < b.length; i++)
      for (let k = i; k > 0; k--) {
        looks++
        if (b[k - 1] <= b[k]) break
        ;[b[k - 1], b[k]] = [b[k], b[k - 1]]
      }
  return { all, looks }
}
export const alBoxes = bench<Boxes>({
  start: () => ({ boxes: 2, crowd: 'even' }),
  above: (s) => [
    {
      pick: 'crowd',
      name: 'The numbers from 0 to 99 are',
      value: s.crowd,
      options: [
        ['even', 'spread out'],
        ['crowded', 'mostly under 10'],
      ],
    },
    { slide: 'boxes', name: 'Boxes', value: s.boxes, min: 1, max: 24, step: 1 },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'boxes' ? Number(value) : String(value) }),
  scene: (s) => {
    const { all } = boxed(s),
      most = Math.max(...all.map((b) => b.length))
    return {
      parts: [
        {
          kind: 'bars',
          bars: all.map((b, i) => ({
            name: String(Math.ceil((i * 100) / s.boxes)),
            value: b.length,
            tone: b.length === most && most > 3 ? 'hot' : undefined,
          })),
        },
      ],
      note: 'How many of the 24 cards land in each box. Below it, the smallest number that fits in there',
    }
  },
  facts: (s) => {
    const { all, looks } = boxed(s)
    return [
      ['Fullest box', Math.max(...all.map((b) => b.length))],
      ['Empty boxes', all.filter((b) => !b.length).length],
      ['Comparisons', looks],
    ]
  },
  say: (s) => {
    const { all, looks } = boxed(s),
      empty = all.filter((b) => !b.length).length
    return s.crowd === 'crowded'
      ? empty > 6
        ? `${say(looks)} comparisons. Most boxes stay empty, and the first ones are packed. More boxes hardly help.`
        : `${say(looks)} comparisons. Nearly everything is in the first box.`
      : looks < 20
        ? `${say(looks)} comparisons. Nearly every card has a box of its own, so there’s almost nothing left to sort.`
        : `${say(looks)} comparisons inside the boxes. With more boxes, there’d be fewer cards in each.`
  },
  now: (s) => ({ looks: boxed(s).looks, even: s.crowd === 'even' ? 1 : 0 }),
})

// More cards than the table holds
type Table = { room: number }
const trips = (room: number) => {
  const rows: number[][] = [range(64).map(() => 1)]
  let runs: number[] = []
  for (let left = 64; left > 0; left -= room) runs.push(Math.min(room, left))
  rows.push(runs)
  while (runs.length > 1) {
    const next: number[] = []
    for (let i = 0; i < runs.length; i += room - 1)
      next.push(runs.slice(i, i + room - 1).reduce((a, b) => a + b, 0))
    runs = next
    rows.push(runs)
  }
  return rows
}
export const alTable = bench<Table>({
  start: () => ({ room: 4 }),
  above: (s) => [
    {
      slide: 'room',
      name: 'Room on the table',
      value: s.room,
      min: 3,
      max: 16,
      step: 1,
      show: plural(s.room, 'card'),
    },
  ],
  act: (_, __, value) => ({ room: Number(value) }),
  scene: (s) => {
    const rows = trips(s.room)
    return {
      parts: [
        {
          kind: 'spans',
          to: 64,
          unit: 'cards',
          rows: rows.map((runs, r) => {
            let at = 0
            return {
              name: r ? `Trip ${r}` : 'Before',
              bars: runs.map((n, i) => {
                const b = {
                  id: `${r}.${i}`,
                  from: at,
                  to: at + n,
                  tone: (!r ? 'soft' : runs.length === 1 ? 'good' : i % 2 ? 'new' : 'hot') as Tone,
                }
                at += n
                return b
              }),
            }
          }),
        },
      ],
      note: '64 cards in the storeroom. Each bar is a stack in order',
    }
  },
  facts: (s) => {
    const rows = trips(s.room)
    return [
      ['Stacks after trip 1', rows[1].length],
      ['Merged at once', s.room - 1],
      ['Trips', rows.length - 1],
      ['Cards carried', say((rows.length - 1) * 128)],
    ]
  },
  say: (s) => {
    const rows = trips(s.room),
      n = rows.length - 1
    return n > 3
      ? `${plural(n, 'trip')}. The stacks are short, and you can only merge ${s.room - 1} of them at once.`
      : n === 3
        ? `Three trips: ${rows[1].length} stacks are more than the ${s.room - 1} that fit on the table side by side.`
        : `Two trips: sort ${plural(rows[1].length, 'stack')}, then merge all of them at once.`
  },
  now: (s) => ({ trips: trips(s.room).length - 1, room: s.room }),
})

// What sorted() really does
type Real = { list: string; way: string }
const r32 = dice(31)
export const real: Record<string, number[]> = {
  mixed: range(32)
    .map((i) => [r32(), i + 1])
    .sort((a, b) => a[0] - b[0])
    .map((p) => p[1]),
  late: [
    ...range(32)
      .filter((i) => ![6, 13, 21].includes(i))
      .map((i) => i + 1),
    14,
    7,
    22,
  ],
  three: [
    ...range(11).map((i) => i * 3 + 1),
    ...range(11).map((i) => i * 3 + 2),
    ...range(10).map((i) => i * 3 + 3),
  ].filter((v) => v <= 32),
  back: range(32).map((i) => 32 - i),
}
const shortest = 8
type Piece = { from: number; to: number; tone: Tone }
const plan = (s: Real) => {
  const a = [...real[s.list]]
  let looks = 0,
    runs: [number, number][] = []
  const rows: Piece[][] = []
  const insert = (from: number, sorted: number, to: number) => {
    for (let i = sorted; i < to; i++) {
      const v = a[i]
      let low = from,
        high = i
      while (low < high) {
        looks++
        const m = (low + high) >> 1
        if (v < a[m]) high = m
        else low = m + 1
      }
      a.splice(i, 1)
      a.splice(low, 0, v)
    }
  }
  if (s.way === 'plain') runs = range(32).map((i) => [i, i + 1])
  else {
    const found: Piece[] = []
    for (let i = 0; i < 32;) {
      let k = i + 1
      if (k < 32) {
        looks++
        const down = a[k] < a[i]
        k++
        while (k < 32) {
          looks++
          if (a[k] < a[k - 1] !== down) break
          k++
        }
        if (down) a.splice(i, k - i, ...a.slice(i, k).reverse())
        found.push({ from: i, to: k, tone: down ? 'bad' : 'hot' })
      } else found.push({ from: i, to: k, tone: 'hot' })
      const to = Math.min(32, Math.max(k, i + shortest))
      if (to > k) found.push({ from: k, to, tone: 'soft' })
      insert(i, k, to)
      runs.push([i, to])
      i = to
    }
    rows.push(found)
  }
  rows.push(
    runs.map(([from, to], i) => ({
      from,
      to,
      tone: runs.length === 1 ? 'good' : i % 2 ? 'new' : 'hot',
    })),
  )
  while (runs.length > 1) {
    const next: [number, number][] = []
    for (let i = 0; i < runs.length; i += 2) {
      if (i + 1 === runs.length) {
        next.push(runs[i])
        continue
      }
      const [from, mid] = runs[i],
        to = runs[i + 1][1],
        left = a.slice(from, mid),
        right = a.slice(mid, to),
        both: number[] = []
      while (left.length && right.length) {
        looks++
        both.push(right[0] < left[0] ? right.shift()! : left.shift()!)
      }
      a.splice(from, to - from, ...both, ...left, ...right)
      next.push([from, to])
    }
    runs = next
    rows.push(
      runs.map(([from, to], i) => ({
        from,
        to,
        tone: runs.length === 1 ? 'good' : i % 2 ? 'new' : 'hot',
      })),
    )
  }
  return { rows, looks }
}
export const alReal = bench<Real>({
  start: () => ({ list: 'mixed', way: 'plain' }),
  above: (s) => [
    {
      pick: 'list',
      name: 'The list is',
      value: s.list,
      options: [
        ['mixed', 'mixed'],
        ['late', 'in order, with three late ones'],
        ['three', 'three lists in a row'],
        ['back', 'backward'],
      ],
    },
    {
      pick: 'way',
      name: 'The sort is',
      value: s.way,
      options: [
        ['plain', 'plain merge sort'],
        ['real', 'the one in Python'],
      ],
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: String(value) }),
  scene: (s) => {
    const { rows } = plan(s)
    return {
      parts: [
        {
          kind: 'spans',
          to: 32,
          unit: 'cards',
          rows: rows.map((row, r) => ({
            name:
              s.way === 'real'
                ? r
                  ? r === 1
                    ? 'Runs'
                    : `Merge ${r - 1}`
                  : 'Found'
                : r
                  ? `Merge ${r}`
                  : 'Start',
            bars: row.map((b) => ({ id: `${r}.${b.from}`, ...b })),
          })),
        },
      ],
      note:
        s.way === 'real'
          ? 'Red runs go down and get turned around. Gray cards slide into the run before them, until it has eight'
          : 'It starts with single cards, whatever the list looks like',
    }
  },
  facts: (s) => [
    ['Comparisons', plan(s).looks],
    ['Plain merge sort', plan({ ...s, way: 'plain' }).looks],
  ],
  say: (s) => {
    const { looks } = plan(s),
      plain = plan({ ...s, way: 'plain' }).looks
    return s.way === 'plain'
      ? `${looks} comparisons. Now let Python’s sort have a look at the same list.`
      : s.list === 'mixed'
        ? `${looks} comparisons. In a real mess, there’s nothing to find, so it’s about the same.`
        : s.list === 'back'
          ? `${looks} comparisons. One walk, one turn, done.`
          : `${looks} comparisons instead of ${plain}. It uses the order that’s there already.`
  },
  now: (s) => ({ looks: plan(s).looks, late: s.list === 'late' ? 1 : 0 }),
})
