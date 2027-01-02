import { bench, deal, film, plural, range, type Cell, type Part, type Shot, type Tone } from '../kit.ts'
import type { TreeNode } from '../../structures/scene.ts'

const say = (n: number) => Math.round(n).toLocaleString('en-US')

// Two piles become one
type Merge = { left: number[]; right: number[]; out: number[]; looks: number; wrong: number }
export const alMerge = bench<Merge>({
  start: () => ({ left: [2, 5, 6, 9], right: [1, 3, 4, 7, 8], out: [], looks: 0, wrong: 0 }),
  tap: (s, what) =>
    what === 'l0' && s.left.length
      ? `Take the ${s.left[0]} from the left pile`
      : what === 'r0' && s.right.length
        ? `Take the ${s.right[0]} from the right pile`
        : undefined,
  act: (s, _, value) => {
    const from = value === 'l0' ? 'left' : 'right'
    const [c, ...rest] = s[from]
    const other = from === 'left' ? s.right : s.left
    return {
      ...s,
      [from]: rest,
      out: [...s.out, c],
      looks: s.looks + (other.length ? 1 : 0),
      wrong: s.wrong + (other.length && other[0] < c ? 1 : 0),
    }
  },
  scene: (s) => {
    const pile = (cards: number[], tap: string, name: string): Part =>
      deal(cards.length ? cards : [null], (i) => (i ? 'soft' : 'hot'), [], {
        name,
        tap,
        ids: cards,
        wide: 9,
      })
    return {
      parts: [
        pile(s.left, 'l', 'Left pile, in order'),
        pile(s.right, 'r', 'Right pile, in order'),
        deal(s.out.length ? s.out : [null], (i) => (i && s.out[i] < s.out[i - 1] ? 'bad' : 'good'), [], {
          name: 'Together',
          ids: s.out,
          wide: 9,
        }),
      ],
      note: 'Only the two yellow cards can be taken',
    }
  },
  facts: (s) => [
    ['Comparisons', s.looks],
    ['Cards to go', s.left.length + s.right.length],
  ],
  say: (s) => {
    if (!s.left.length && !s.right.length)
      return s.wrong
        ? 'One of the cards was taken too early, so it’s not in order.'
        : `All nine in order, after only ${s.looks} comparisons. No card was ever looked at again.`
    if (!s.left.length || !s.right.length)
      return 'One pile is empty. The rest of the other one is in order already, so it can go down as it is.'
    return `The smallest card of all is one of these two: the ${s.left[0]} or the ${s.right[0]}. Everything else lies behind them.`
  },
  now: (s) => ({ done: s.out.length === 9 ? 1 : 0, wrong: s.wrong }),
})

const merge = (a: number[], b: number[]) => {
  const out: number[] = []
  let [i, k, looks, jumped] = [0, 0, 0, 0]
  while (i < a.length && k < b.length) {
    looks++
    if (a[i] <= b[k]) out.push(a[i++])
    else {
      out.push(b[k++])
      jumped += a.length - i
    }
  }
  return { out: [...out, ...a.slice(i), ...b.slice(k)], looks, jumped }
}

// Split it, sort both, merge
type Split = { deck: string }
const splits: Record<string, number[]> = {
  mixed: [5, 2, 7, 1, 8, 3, 6, 4],
  sorted: range(8).map((i) => i + 1),
  back: range(8).map((i) => 8 - i),
}
export const alSplit = film<Split>({
  start: () => ({ deck: 'mixed' }),
  above: (s) => [
    {
      pick: 'deck',
      name: 'The deck is',
      value: s.deck,
      options: [
        ['mixed', 'mixed'],
        ['sorted', 'in order already'],
        ['back', 'backward'],
      ],
    },
  ],
  shots: ({ deck }) => {
    const out: Shot[] = []
    const pieces = new Map<string, { cards: number[]; tone?: Tone; open: boolean }>()
    let looks = 0
    const fill = (id: string, cards: number[]) => {
      pieces.set(id, { cards, open: false })
      if (cards.length > 1) {
        fill(id + 'l', cards.slice(0, cards.length / 2))
        fill(id + 'r', cards.slice(cards.length / 2))
      }
    }
    fill('a', splits[deck])
    const shot = (line: string) => {
      const nodes: TreeNode[] = [...pieces].map(([id, p]) => ({
        id,
        text: p.open ? p.cards.join(' ') : '·',
        tone: p.open ? p.tone : 'off',
        kids:
          p.cards.length > 1
            ? [
                [id + 'l', ''],
                [id + 'r', ''],
              ]
            : [],
      }))
      out.push({
        parts: [{ kind: 'tree', calls: true, nodes, roots: ['a'] }],
        say: line,
        facts: [['Comparisons', looks]],
        now: { looks },
      })
    }
    const sort = (id: string) => {
      const me = pieces.get(id)!
      me.open = true
      me.tone = 'hot'
      if (me.cards.length === 1) {
        me.tone = 'good'
        shot(`A single card, the ${me.cards[0]}. That’s in order, whatever it is.`)
        return
      }
      shot(`Sort ${me.cards.join(' ')}. First the left half, then the right half.`)
      me.tone = undefined
      sort(id + 'l')
      sort(id + 'r')
      const a = pieces.get(id + 'l')!.cards,
        b = pieces.get(id + 'r')!.cards
      const m = merge(a, b)
      looks += m.looks
      me.cards = m.out
      me.tone = 'good'
      shot(`Merge ${a.join(' ')} and ${b.join(' ')}. ${plural(m.looks, 'comparison')}.`)
    }
    sort('a')
    shot(`Done, with ${looks} comparisons. Picking the smallest each time would have needed 28.`)
    return out
  },
  pace: 520,
})

// The same work on every floor, even if the cut is uneven
type Floors = { part: string }
const floors = (part: number) => {
  const all: [number, number][][] = [[[0, 64]]]
  for (;;) {
    const next = all.at(-1)!.flatMap(([from, size]): [number, number][] => {
      if (size < 2) return []
      const big = Math.min(size - 1, Math.max(Math.ceil(size / 2), Math.round((size * part) / 100)))
      return [
        [from, big],
        [from + big, size - big],
      ]
    })
    if (!next.length) return all
    all.push(next)
  }
}
const workOf = (all: [number, number][][]) =>
  all.flat().reduce((n, [, size]) => n + (size > 1 ? size : 0), 0)
export const alFloors = bench<Floors>({
  start: () => ({ part: '50' }),
  above: (s) => [
    {
      pick: 'part',
      name: 'The larger piece gets',
      value: s.part,
      options: ['50', '60', '70', '80', '90'].map((p) => [p, p + '%']),
    },
  ],
  act: (_, __, value) => ({ part: String(value) }),
  scene: (s) => {
    const all = floors(Number(s.part))
    return {
      parts: [
        {
          kind: 'spans',
          to: 64,
          unit: 'cards',
          rows: all.slice(0, 12).map((row, f) => ({
            name: 'Floor ' + (f + 1),
            bars: row.map(([from, size]) => ({
              id: `${f}.${from}`,
              from,
              to: from + size,
              tone: size < 2 ? ('soft' as const) : ('hot' as const),
            })),
          })),
        },
      ],
      note:
        all.length > 12
          ? `And ${all.length - 12} more floors below, each with less on it`
          : 'Gray: a single card. Nothing left to do there',
    }
  },
  facts: (s) => {
    const all = floors(Number(s.part))
    return [
      ['Floors', all.length],
      ['Work in total', say(workOf(all))],
      [
        'Compared with halves',
        s.part === '50' ? 'the same' : (workOf(all) / workOf(floors(50))).toFixed(2) + ' times',
      ],
    ]
  },
  say: (s) => {
    const w = workOf(floors(Number(s.part)))
    return s.part === '50'
      ? 'Six floors of work, and on each of them, every one of the 64 cards gets touched once.'
      : w < 500
        ? 'A bit uneven, and it hardly matters. No floor can ever have more than 64 cards on it.'
        : 'Very uneven. There are more floors now, but still nothing close to 64 of them.'
  },
  now: (s) => ({ work: workOf(floors(Number(s.part))) }),
})

// From the bottom, and with the runs that are there already
type Runs = { deck: string; from: string }
const decks: Record<string, number[]> = {
  mixed: [9, 4, 12, 7, 1, 10, 3, 11, 5, 2, 8, 6],
  parts: [2, 5, 9, 11, 1, 4, 7, 12, 3, 6, 8, 10],
}
export const alRuns = film<Runs>({
  start: () => ({ deck: 'parts', from: 'one' }),
  above: (s) => [
    {
      pick: 'deck',
      name: 'The deck',
      value: s.deck,
      options: [
        ['parts', 'three lists that are in order'],
        ['mixed', 'well mixed'],
      ],
    },
    {
      pick: 'from',
      name: 'Start with',
      value: s.from,
      options: [
        ['one', 'single cards'],
        ['runs', 'pieces that are in order already'],
      ],
    },
  ],
  shots: ({ deck, from }) => {
    const cards = decks[deck],
      out: Shot[] = []
    let pieces = cards.map((c) => [c])
    if (from === 'runs')
      pieces = cards.reduce<number[][]>((all, c) => {
        const last = all.at(-1)
        if (last && last.at(-1)! <= c) last.push(c)
        else all.push([c])
        return all
      }, [])
    let rounds = 0,
      looks = from === 'runs' ? cards.length - 1 : 0
    const shot = (line: string, done = false) => {
      const flat = pieces.flatMap((p, i) => p.map(() => i))
      out.push({
        parts: [
          deal(pieces.flat(), (i) => (done ? 'good' : flat[i] % 2 ? 'new' : 'hot'), [], {
            ids: pieces.flat(),
            wide: 12,
          }),
        ],
        say: line,
        facts: [
          ['Pieces', pieces.length],
          ['Rounds', rounds],
          ['Comparisons', looks],
        ],
        now: { rounds, looks },
      })
    }
    shot(
      from === 'runs'
        ? `One look at each pair of neighbors finds ${plural(pieces.length, 'piece')} that ${pieces.length === 1 ? 'is' : 'are'} in order already.`
        : 'Twelve pieces with one card each. Two neighbors with different colors will be merged.',
    )
    while (pieces.length > 1) {
      rounds++
      const next: number[][] = []
      for (let i = 0; i < pieces.length; i += 2) {
        const m = merge(pieces[i], pieces[i + 1] ?? [])
        looks += m.looks
        next.push(m.out)
      }
      pieces = next
      shot(
        pieces.length > 1
          ? `Round ${rounds}: merged in pairs. ${pieces.length} pieces are left.`
          : `In order after ${plural(rounds, 'round')} and ${looks} comparisons.`,
        pieces.length === 1,
      )
    }
    return out
  },
  pace: 900,
})

// Whose taste is closest?
type Taste = { who: string }
export const tastes: Record<string, number[]> = {
  Ben: [3, 1, 6, 2, 8, 4, 5, 7],
  Ines: [8, 6, 7, 5, 3, 4, 2, 1],
  Pia: [2, 1, 4, 3, 5, 8, 6, 7],
}
export const alTaste = film<Taste>({
  start: () => ({ who: 'Ben' }),
  above: (s) => [
    {
      pick: 'who',
      name: 'Compare Ana with',
      value: s.who,
      options: Object.keys(tastes).map((n) => [n, n]),
    },
  ],
  shots: ({ who }) => {
    const out: Shot[] = [],
      list = tastes[who]
    let pairs = 0
    const shot = (line: string, left: number[], right: number[], done: number[], jump = 0) =>
      out.push({
        parts: [
          {
            kind: 'row',
            name: `${who}’s list, with Ana’s numbers`,
            from: 1,
            cells: list.map((n) => ({
              text: String(n),
              tone: left.includes(n) ? 'hot' : right.includes(n) ? 'new' : undefined,
            })),
          },
          {
            kind: 'row',
            name: 'Left part',
            from: false,
            cells: left.length
              ? left.map((n): Cell => ({ id: 'n' + n, text: String(n), tone: 'hot' }))
              : [{ text: '', tone: 'empty' }],
          },
          {
            kind: 'row',
            name: 'Right part',
            from: false,
            cells: right.length
              ? right.map((n): Cell => ({ id: 'n' + n, text: String(n), tone: 'new' }))
              : [{ text: '', tone: 'empty' }],
          },
          {
            kind: 'row',
            name: 'Merged',
            from: false,
            cells: done.length
              ? done.map((n, i): Cell => ({
                  id: 'n' + n,
                  text: String(n),
                  tone: i === done.length - 1 && jump ? 'bad' : 'good',
                }))
              : [{ text: '', tone: 'empty' }],
          },
        ],
        say: line,
        facts: [['Pairs that differ', pairs]],
        now: { pairs },
      })
    shot(
      'Ana’s favorites are numbered from 1 to 8. This is the order in which the other person puts them.',
      [],
      [],
      [],
    )
    const sort = (a: number[]): number[] => {
      if (a.length < 2) return a
      let left = sort(a.slice(0, a.length / 2)),
        right = sort(a.slice(a.length / 2))
      const done: number[] = []
      if (a.length > 2) shot(`Both parts are in order. Now merge them.`, left, right, done)
      while (left.length && right.length) {
        if (left[0] < right[0]) {
          done.push(left[0])
          left = left.slice(1)
          if (a.length > 2)
            shot(`The ${done.at(-1)} comes from the left. Nothing to count.`, left, right, done)
        } else {
          done.push(right[0])
          right = right.slice(1)
          pairs += left.length
          shot(
            `The ${done.at(-1)} comes from the right, and jumps over ${left.length === 1 ? 'one number' : left.length + ' numbers'} at once.`,
            left,
            right,
            done,
            left.length,
          )
        }
      }
      return [...done, ...left, ...right]
    }
    const all = sort(list)
    shot(`Done. Ana and ${who} disagree about ${pairs} of 28 pairs.`, [], [], all)
    return out
  },
  pace: 420,
})

// Four small multiplications, or three?
type Three = { digits: number; way: string }
export const alThree = bench<Three>({
  start: () => ({ digits: 3, way: '4' }),
  above: (s) => [
    {
      slide: 'digits',
      name: 'Digits',
      value: s.digits,
      min: 1,
      max: 10,
      show: say(2 ** s.digits),
    },
    {
      pick: 'way',
      name: 'For each pair of numbers, multiply',
      value: s.way,
      options: [
        ['4', 'four halves'],
        ['3', 'three halves'],
      ],
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'digits' ? Number(value) : String(value) }),
  scene: (s) => {
    const all = (way: number) => range(s.digits + 1).map((f) => way ** f)
    const mine = all(Number(s.way))
    return {
      parts: [
        {
          kind: 'bars',
          bars: mine.map((v, f) => ({
            name: say(2 ** (s.digits - f)),
            value: v,
            say: v < 1e4 ? say(v) : say(v / 1000) + 'k',
            tone: f === s.digits ? 'hot' : undefined,
          })),
        },
      ],
      note: 'Multiplications per floor. Below each bar: how many digits the numbers have there',
    }
  },
  facts: (s) => [
    ['With four', say(4 ** s.digits)],
    ['With three', say(3 ** s.digits)],
  ],
  say: (s) => {
    const n = 4 ** s.digits / 3 ** s.digits
    return s.way === '4'
      ? `On the last floor, there are ${say(4 ** s.digits)} digits times digits. That’s exactly as many as with pen and paper.`
      : `One less per pair doesn’t sound like much. But it’s one less on *every* floor, and in the end, it’s ${n.toFixed(1)} times less work.`.replaceAll(
          '*',
          '',
        )
  },
  now: (s) => ({ digits: 2 ** s.digits, small: Number(s.way) ** s.digits }),
})

// Which floor has the most work?
type Master = { calls: number; own: string }
export const alMaster = bench<Master>({
  start: () => ({ calls: 2, own: '1' }),
  above: (s) => [
    { slide: 'calls', name: 'Calls with half the size', value: s.calls, min: 1, max: 8 },
    {
      pick: 'own',
      name: 'Own work for size n',
      value: s.own,
      options: [
        ['0', 'always 1'],
        ['1', 'n'],
        ['2', 'n²'],
      ],
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'calls' ? Number(value) : String(value) }),
  scene: (s) => {
    const work = range(6).map((f) => s.calls ** f * (32 / 2 ** f) ** Number(s.own))
    const top = Math.max(...work)
    return {
      parts: [
        {
          kind: 'bars',
          bars: work.map((v, f) => ({
            name: String(32 / 2 ** f),
            value: v,
            tone: v === top ? 'hot' : undefined,
          })),
        },
      ],
      note: 'Work on each floor, for n = 32. Below each bar: the size of one piece there',
    }
  },
  facts: (s) => {
    const grow = Math.log2(s.calls),
      own = Number(s.own)
    const pow = (x: number) =>
      x === 0 ? '1' : x === 1 ? 'n' : x === 2 ? 'n²' : x === 3 ? 'n³' : `n^${x.toFixed(2)}`
    return [
      [
        'Each floor',
        s.calls / 2 ** own === 1 ? 'the same' : `${s.calls / 2 ** own} times the one above`,
      ],
      ['Grows like', grow === own ? (own ? pow(own) + ' · log n' : 'log n') : pow(Math.max(grow, own))],
    ]
  },
  say: (s) => {
    const r = s.calls / 2 ** Number(s.own)
    return r === 1
      ? 'Every floor does the same work. So it’s the work of one floor, times the number of floors.'
      : r < 1
        ? 'The top floor does most of it. The small pieces below hardly count.'
        : 'The bottom floor does most of it. There are simply too many small pieces.'
  },
  now: (s) => ({ calls: s.calls, same: s.calls === 2 ** Number(s.own) ? 1 : 0 }),
})

// The two closest stars
type Stars = { cut: number }
export const stars = [
  [6, 30],
  [12, 72],
  [17, 14],
  [21, 50],
  [26, 84],
  [31, 33],
  [35, 62],
  [40, 18],
  [44, 78],
  [48, 45],
  [53, 47],
  [57, 12],
  [61, 70],
  [65, 30],
  [70, 55],
  [74, 88],
  [79, 20],
  [83, 66],
  [88, 40],
  [94, 76],
] as const
const far = (a: number, b: number) => Math.hypot(stars[a][0] - stars[b][0], stars[a][1] - stars[b][1])
const closest = (who: number[]) => {
  let best = { a: -1, b: -1, d: Infinity }
  who.forEach((a, i) =>
    who.slice(i + 1).forEach((b) => (best = far(a, b) < best.d ? { a, b, d: far(a, b) } : best)),
  )
  return best
}
const pairsOf = (n: number) => (n * (n - 1)) / 2
const divided = (cut: number) => {
  const all = range(stars.length),
    left = all.filter((i) => stars[i][0] < cut),
    right = all.filter((i) => stars[i][0] >= cut)
  const l = closest(left),
    r = closest(right)
  const d = Math.min(l.d, r.d)
  const near = all.filter((i) => Math.abs(stars[i][0] - cut) < d)
  const cross = near.flatMap((a) =>
    near.filter((b) => stars[a][0] < cut && stars[b][0] >= cut).map((b) => [a, b] as const),
  )
  const across = cross.reduce((best, [a, b]) => (far(a, b) < best.d ? { a, b, d: far(a, b) } : best), {
    a: -1,
    b: -1,
    d: Infinity,
  })
  return {
    left,
    right,
    l,
    r,
    d,
    near,
    across,
    looks: pairsOf(left.length) + pairsOf(right.length) + cross.length,
  }
}
export const alStars = bench<Stars>({
  start: () => ({ cut: 25 }),
  above: (s) => [{ slide: 'cut', name: 'Cut at', value: s.cut, min: 15, max: 85, step: 5 }],
  act: (_, __, value) => ({ cut: Number(value) }),
  scene: (s) => {
    const { l, r, d, near, across } = divided(s.cut)
    const line = (p: { a: number; b: number }, tone: Tone): [string, string, Tone][] =>
      p.a < 0 ? [] : [['s' + p.a, 's' + p.b, tone]]
    const wins = across.d < d
    return {
      parts: [
        {
          kind: 'plane',
          size: 100,
          high: 250,
          areas: [
            {
              id: 'strip',
              x: Math.max(0, s.cut - d),
              y: 0,
              w: Math.min(100, s.cut + d) - Math.max(0, s.cut - d),
              h: 100,
              tone: 'hot',
            },
          ],
          dots: stars.map(([x, y], i) => ({
            id: 's' + i,
            x,
            y,
            tone: near.includes(i) ? ('hot' as const) : undefined,
          })),
          lines: [
            ...line(l, wins ? 'soft' : l.d <= r.d ? 'good' : 'soft'),
            ...line(r, wins ? 'soft' : r.d < l.d ? 'good' : 'soft'),
            ...(wins ? line(across, 'good') : []),
          ],
        },
      ],
      note: 'The yellow strip is as wide as the best pair so far is far apart, on both sides of the cut',
    }
  },
  facts: (s) => {
    const { l, r, across, looks } = divided(s.cut)
    return [
      ['Best on the left', l.d.toFixed(1)],
      ['Best on the right', r.d.toFixed(1)],
      ['Best across', across.a < 0 ? 'none' : across.d.toFixed(1)],
      ['Pairs looked at', looks],
    ]
  },
  say: (s) => {
    const { d, across, looks } = divided(s.cut)
    return across.d < d
      ? `The closest two are on different sides of the cut! Only the strip could find them. ${looks} pairs instead of 190.`
      : `The closest two are on the same side. ${looks} pairs instead of 190.`
  },
  now: (s) => {
    const { d, across, looks } = divided(s.cut)
    return { looks, across: across.d < d ? 1 : 0 }
  },
})
