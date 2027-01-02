import { bench, plural, range } from '../bench.ts'
import type { Cell, Part, Tone, TreeNode } from '../scene.ts'

// Who belongs to whom: everybody points at somebody, and the one who points at themselves speaks for the group.
export const top = (boss: number[], i: number): number => (boss[i] === i ? i : top(boss, boss[i]))
export const way = (boss: number[], i: number): number[] =>
  boss[i] === i ? [i] : [i, ...way(boss, boss[i])]
export const sizes = (boss: number[]) =>
  boss.map((_, i) => boss.filter((__, k) => top(boss, k) === i).length)
export const join = (boss: number[], a: number, b: number, smaller: boolean) => {
  let [x, y] = [top(boss, a), top(boss, b)]
  if (x === y) return boss
  // x moves below y.
  if (smaller && sizes(boss)[x] > sizes(boss)[y]) [x, y] = [y, x]
  return boss.map((p, i) => (i === x ? y : p))
}
export const deepest = (boss: number[]) => Math.max(...boss.map((_, i) => way(boss, i).length - 1))
const pieces = (boss: number[]) => boss.filter((b, i) => b === i).length
const things = ['hat', 'key', 'ring', 'lamp', 'drum', 'book', 'coin', 'shoe']
const forest = (
  names: string[],
  boss: number[],
  tone: (i: number) => Tone | undefined,
  sub?: (i: number) => string | undefined,
): Part => ({
  kind: 'tree',
  roots: boss.flatMap((b, i) => (b === i ? ['g' + i] : [])),
  nodes: names.map((text, i): TreeNode => ({
    id: 'g' + i,
    text,
    tone: tone(i),
    sub: sub?.(i),
    kids: boss.flatMap((b, k) => (b === i && k !== i ? [['g' + k, ''] as [string, string]] : [])),
  })),
})
const place = (what: unknown) => Number(String(what).slice(1))

// Tap two things that were in the same suitcase.
type Same = { boss: number[]; first: number; told: number; news: number }
export const dsSame = bench<Same>({
  start: () => ({ boss: range(8), first: -1, told: 0, news: 0 }),
  tap: (s, what, text) =>
    s.first < 0
      ? `Take the ${text}`
      : s.first === place(what)
        ? `Put the ${text} back`
        : `It belongs to the ${text}`,
  act: (s, _, value) => {
    const i = place(value)
    if (s.first < 0) return { ...s, first: i }
    if (s.first === i) return { ...s, first: -1 }
    const boss = join(s.boss, s.first, i, false)
    return { boss, first: -1, told: s.told + 1, news: s.news + +(boss !== s.boss) }
  },
  scene: (s) => {
    const path = s.first < 0 ? [] : way(s.boss, s.first)
    return {
      parts: [
        forest(things, s.boss, (i) =>
          i === s.first ? 'hot' : path.includes(i) ? 'new' : s.boss[i] === i ? 'good' : undefined,
        ),
      ],
    }
  },
  facts: (s) => [
    ['Groups', pieces(s.boss)],
    ['Hints', s.told],
    ['Hints that were news', s.news],
  ],
  say: (s) =>
    s.first >= 0
      ? `The ${things[s.first]} belongs to the group of the ${things[top(s.boss, s.first)]}. What was it found with?`
      : s.told > s.news
        ? 'Green ones speak for their group. If two things lead to the same green one, the hint is nothing new.'
        : 'Green ones speak for their group. For a new hint, one green one moves below the other.',
  now: (s) => ({ groups: pieces(s.boss), told: s.told, news: s.news, most: Math.max(...sizes(s.boss)) }),
})

// Who moves? Try to build a tall tree.
type Tall = { boss: number[]; first: number; smaller: boolean }
export const dsSmaller = bench<Tall>({
  start: () => ({ boss: range(8), first: -1, smaller: true }),
  above: (s) => [{ turn: 'smaller', name: 'The smaller group moves', on: s.smaller }],
  tap: (s, what, text) =>
    s.first < 0
      ? `Take the ${text}`
      : s.first === place(what)
        ? `Put the ${text} back`
        : `Join with the ${text}`,
  act: (s, what, value) => {
    if (what === 'smaller') return { boss: range(8), first: -1, smaller: value === true }
    const i = place(value)
    if (s.first < 0) return { ...s, first: i }
    return { ...s, first: -1, boss: s.first === i ? s.boss : join(s.boss, s.first, i, s.smaller) }
  },
  scene: (s) => {
    const far = deepest(s.boss),
      low = s.boss.findIndex((_, i) => far > 0 && way(s.boss, i).length - 1 === far)
    const path = low < 0 ? [] : way(s.boss, low)
    return {
      parts: [
        forest(
          things,
          s.boss,
          (i) => (i === s.first ? 'new' : path.includes(i) ? 'hot' : undefined),
          (i) => (s.boss[i] === i ? plural(sizes(s.boss)[i], 'thing') : undefined),
        ),
      ],
    }
  },
  facts: (s) => [
    ['Groups', pieces(s.boss)],
    ['Longest way up', deepest(s.boss)],
  ],
  say: (s) =>
    s.first >= 0
      ? `Join the ${things[s.first]} with what?`
      : s.smaller
        ? 'The tree only gets taller if both groups are the same size. And then the new group has twice as many things.'
        : 'Now the first one you tap always moves. How tall can you make it?',
  now: (s) => ({ deepest: deepest(s.boss), smaller: +s.smaller, groups: pieces(s.boss) }),
})

// Ask once, and the way gets shorter for everybody on it.
type Ask = { boss: number[]; short: boolean; asked: number; steps: number; last: number[] }
const tower = [0, 0, 1, 2, 3, 4, 5, 6]
export const squash = (boss: number[], i: number) => {
  const path = way(boss, i)
  return boss.map((p, k) => (path.includes(k) ? path.at(-1)! : p))
}
export const dsShortcut = bench<Ask>({
  start: () => ({ boss: tower, short: false, asked: 0, steps: 0, last: [] }),
  above: (s) => [{ turn: 'short', name: 'Point straight at the top on the way back', on: s.short }],
  tap: (_, what, text) => (things.includes(text) ? `Ask the ${text}` : undefined),
  act: (s, what, value) => {
    if (what === 'short') return { boss: tower, short: value === true, asked: 0, steps: 0, last: [] }
    const i = place(value),
      last = way(s.boss, i)
    return {
      ...s,
      asked: s.asked + 1,
      steps: s.steps + last.length - 1,
      last,
      boss: s.short ? squash(s.boss, i) : s.boss,
    }
  },
  scene: (s) => ({
    parts: [
      forest(things, s.boss, (i) =>
        i === s.last[0] ? 'hot' : i === s.last.at(-1) ? 'good' : s.last.includes(i) ? 'new' : undefined,
      ),
    ],
  }),
  facts: (s) => [
    ['Asked', s.asked],
    ['Steps together', s.steps],
    ['Longest way up', deepest(s.boss)],
  ],
  say: (s) =>
    s.asked
      ? `The ${things[s.last[0]]} took ${plural(s.last.length - 1, 'step')}.` +
        (s.short && s.last.length > 2
          ? ` Now ${s.last.length - 1} of them point straight at the top.`
          : '')
      : 'Tap a thing to ask which group it belongs to. It asks its way up to the hat.',
  now: (s) => ({ asked: s.asked, steps: s.steps, deepest: deepest(s.boss) }),
})

// How far apart? Each one knows how far it is from the one it points at.
export type Far = { boss: number[]; off: number[] }
export const spot = (s: Far, i: number): [top: number, off: number] => {
  if (s.boss[i] === i) return [i, 0]
  const [t, o] = spot(s, s.boss[i])
  return [t, o + s.off[i]]
}
// b is `by` places to the right of a. Returns null if that can’t be true.
export function learn(s: Far, a: number, b: number, by: number): Far | null {
  const [x, ax] = spot(s, a),
    [y, by2] = spot(s, b)
  if (x === y) return by2 - ax === by ? s : null
  return {
    boss: s.boss.map((p, i) => (i === y ? x : p)),
    off: s.off.map((o, i) => (i === y ? ax + by - by2 : o)),
  }
}
const clues: [a: number, b: number, by: number][] = [
  [0, 1, 2],
  [2, 3, 1],
  [4, 2, 2],
  [1, 4, 1],
  [0, 5, 4],
  [5, 3, 3],
]
type Clues = Far & { read: number; lie: number; first: number; second: number }
export const dsClues = bench<Clues>({
  start: () => ({ boss: range(6), off: range(6).map(() => 0), read: 0, lie: -1, first: -1, second: -1 }),
  below: (s) => [{ do: 'read', name: 'Read the next clue', main: true, off: s.read >= clues.length }],
  tap: (s, what, text) => (things.includes(text) ? `Where is the ${text}?` : undefined),
  act: (s, what, value) => {
    if (what === 'read') {
      const [a, b, by] = clues[s.read],
        next = learn(s, a, b, by)
      return {
        ...s,
        ...(next ?? {}),
        read: s.read + 1,
        lie: next ? s.lie : s.read,
        first: -1,
        second: -1,
      }
    }
    const i = place(value)
    return s.first < 0 || s.second >= 0 ? { ...s, first: i, second: -1 } : { ...s, second: i }
  },
  scene: (s) => {
    const row: Part[] = s.boss.flatMap((b, t): Part[] => {
      if (b !== t) return []
      const all = range(6)
        .filter((i) => spot(s, i)[0] === t)
        .map((i) => [spot(s, i)[1], i] as const)
        .sort((x, y) => x[0] - y[0])
      const low = all[0][0]
      const cells: Cell[] = range(all.at(-1)![0] - low + 1).map((k) => {
        const who = all.find(([o]) => o - low === k)
        return who
          ? {
              id: 'c' + who[1],
              text: things[who[1]],
              tone: who[1] === s.first || who[1] === s.second ? 'hot' : 'good',
            }
          : { id: `e${t}-${k}`, text: '', tone: 'empty' }
      })
      return [{ kind: 'row', from: false, cells, wide: 8 }]
    })
    return { parts: row }
  },
  facts: (s) => [
    ['Clues read', s.read],
    ['Groups', pieces(s.boss)],
  ],
  say: (s) => {
    if (s.second >= 0 && s.first >= 0) {
      const [a, x] = spot(s, s.first),
        [b, y] = spot(s, s.second)
      return a === b
        ? `The ${things[s.second]} is ${plural(Math.abs(y - x), 'place')} to the ${y > x ? 'right' : 'left'} of the ${things[s.first]}. Nobody had to say so.`
        : 'These two are in different groups, so nobody knows.'
    }
    if (!s.read)
      return 'Six things were on one long shelf. All that’s left are clues about how far apart they were.'
    const [a, b, by] = clues[s.read - 1]
    const text = `“The ${things[b]} was ${plural(by, 'place')} to the right of the ${things[a]}.”`
    return (
      text +
      (s.lie === s.read - 1
        ? ` That can’t be true! It’s ${spot(s, b)[1] - spot(s, a)[1]} places.`
        : ' Tap two things to see how far apart they are.')
    )
  },
  now: (s) => ({ read: s.read, lie: +(s.lie >= 0), groups: pieces(s.boss), asked: +(s.second >= 0) }),
})

// Two sets as two numbers
export const ops = {
  and: ['on both days', (a: number, b: number) => a & b],
  or: ['on any day', (a: number, b: number) => a | b],
  not: ['only on Monday', (a: number, b: number) => a & ~b & 0xffff],
  xor: ['on just one day', (a: number, b: number) => a ^ b],
} as const
type Op = keyof typeof ops
export const ones = (n: number) => {
  let c = 0
  for (; n; n = (n & (n - 1)) >>> 0) c++
  return c
}
const bitsOf = (n: number, wide = 16) => n.toString(2).padStart(wide, '0')
// A tappable row of switches. Switch 0 is on the right, as in a number.
const switches = (name: string, tap: string, n: number, lit = false): Part => {
  const bits = bitsOf(n)
  return {
    kind: 'bits',
    name,
    tap,
    bits,
    down: true,
    wide: 16,
    hot: lit ? range(16).filter((i) => bits[i] === '1') : [],
  }
}
type Bits = { a: number; b: number; op: Op }
export const dsSwitches = bench<Bits>({
  start: () => ({ a: 0b0010110100110010, b: 0b0110010100010110, op: 'or' }),
  above: (s) => [
    {
      pick: 'op',
      name: 'Who was here',
      value: s.op,
      options: Object.entries(ops).map(([k, v]) => [k, v[0]] as [string, string]),
    },
  ],
  tap: (_, what) =>
    /^[ab]\d+$/.test(what)
      ? `${what[0] === 'a' ? 'Monday' : 'Tuesday'}, number ${15 - place(what)}`
      : undefined,
  act: (s, what, value) => {
    if (what === 'op') return { ...s, op: value as Op }
    const key = String(value)[0] as 'a' | 'b'
    return { ...s, [key]: s[key] ^ (1 << (15 - place(value))) }
  },
  scene: (s) => ({
    parts: [
      switches('Monday', 'a', s.a),
      switches('Tuesday', 'b', s.b),
      switches(ops[s.op][0], 'r', ops[s.op][1](s.a, s.b), true),
    ],
  }),
  facts: (s) => [
    ['How many', ones(ops[s.op][1](s.a, s.b))],
    ['Monday as a number', s.a],
    ['The result as a number', ops[s.op][1](s.a, s.b)],
  ],
  say: (s) => {
    const r = ops[s.op][1](s.a, s.b),
      who = range(16).filter((i) => (r >> i) & 1)
    return who.length
      ? `Number ${who.join(', ')}. A single step for all sixteen, and it would be one step for 64 as well.`
      : 'Nobody at all.'
  },
  now: (s) => ({
    count: ones(ops[s.op][1](s.a, s.b)),
    both: +(s.op === 'and'),
    only: +(s.op === 'not'),
  }),
})

// Turn off the last light, again and again
type Lights = { n: number; left: number; rounds: number }
export const dsLights = bench<Lights>({
  start: () => ({ n: 0b0010110001011000, left: 0b0010110001011000, rounds: 0 }),
  tap: (s, what) => (/^n\d+$/.test(what) ? `Light ${15 - place(what)}` : undefined),
  more: (s) => s.left > 0,
  act: (s, what, value) => {
    if (what === 'step') return { ...s, left: s.left & (s.left - 1), rounds: s.rounds + 1 }
    const n = s.n ^ (1 << (15 - place(value)))
    return { n, left: n, rounds: 0 }
  },
  scene: (s) => ({
    parts: [
      switches('the number', 'n', s.n),
      switches('what’s left', 'l', s.left),
      switches('one less than that', 'm', Math.max(0, s.left - 1)),
      switches('on in both', 'x', s.left && s.left & (s.left - 1), true),
    ],
  }),
  facts: (s) => [
    ['The number', s.n],
    ['Rounds so far', s.rounds],
    ['Lights that are on', ones(s.n)],
  ],
  say: (s) =>
    !s.left
      ? s.n
        ? `${plural(s.rounds, 'round')}, one for each light. Nobody looked at the ones that were off.`
        : 'All of them are off. Zero rounds.'
      : 'One less turns off the last light, and turns on everything to the right of it. What’s on in both is everything except the last light.',
  now: (s) => ({ value: s.n, ones: ones(s.n), rounds: s.rounds, done: +!s.left }),
})

// Which box for these numbers?
export const block = 65536
export const boxes = (entries: number, runs: number) => ({
  list: entries * 2,
  bits: 8192,
  runs: 2 + runs * 4,
})
type Boxes = { entries: number; row: boolean }
export const best = (entries: number, runs: number) => {
  const b = boxes(entries, runs)
  return b.runs < Math.min(b.list, b.bits) ? 'runs' : entries <= 4096 ? 'list' : 'bits'
}
// Scattered at random: how many separate stretches are there on average?
const scattered = (n: number) => Math.round((n * (block - n + 1)) / block)
const boxNames = { list: 'a list of numbers', bits: 'a row of switches', runs: '“from here to there”' }
export const dsBoxes = bench<Boxes>({
  start: () => ({ entries: 1024, row: false }),
  above: (s) => [
    {
      pick: 'row',
      name: 'The numbers are',
      value: String(s.row),
      options: [
        ['false', 'scattered'],
        ['true', 'in ten long rows'],
      ],
    },
    { slide: 'entries', name: 'How many of 65,536', value: s.entries, min: 512, max: 32768, step: 512 },
  ],
  act: (s, what, value) =>
    what === 'row' ? { ...s, row: value === 'true' } : { ...s, entries: Number(value) },
  scene: (s) => {
    const runs = s.row ? 10 : scattered(s.entries),
      b = boxes(s.entries, runs),
      win = best(s.entries, runs)
    return {
      parts: [
        {
          kind: 'bars',
          top: 20000,
          bars: (['list', 'bits', 'runs'] as const).map((k) => ({
            name: { list: 'a list', bits: 'switches', runs: 'from, to' }[k],
            value: Math.min(20000, b[k]),
            say: b[k].toLocaleString('en-US'),
            tone: k === win ? 'good' : 'soft',
          })),
        },
      ],
    }
  },
  facts: (s) => {
    const b = boxes(s.entries, s.row ? 10 : scattered(s.entries))
    return [
      ['Numbers', s.entries.toLocaleString('en-US')],
      ['Smallest box', Math.min(b.list, b.bits, b.runs).toLocaleString('en-US') + ' bytes'],
    ]
  },
  say: (s) =>
    `The best one is ${boxNames[best(s.entries, s.row ? 10 : scattered(s.entries))]}. ${s.row ? 'Ten stretches need ten beginnings and ten lengths, no matter how long they are.' : 'A list takes two bytes for each number, and the switches always take 8,192.'}`,
  now: (s) => ({
    entries: s.entries,
    row: +s.row,
    bytes: Math.min(...Object.values(boxes(s.entries, s.row ? 10 : scattered(s.entries)))),
  }),
})

// The water falls, and land appears. One more square, and up to four groups become one.
const land = [
  [2, 5, 7, 3, 1, 4, 6, 2],
  [3, 8, 9, 2, 2, 7, 9, 3],
  [1, 4, 6, 3, 4, 5, 8, 2],
  [2, 2, 3, 5, 3, 2, 3, 1],
  [6, 7, 2, 4, 6, 8, 4, 2],
  [5, 9, 3, 2, 5, 9, 7, 1],
]
export function islands(level: number, heights = land) {
  const wide = heights[0].length,
    boss = range(heights.length * wide),
    dry = (i: number) => i >= 0 && heights[Math.floor(i / wide)]?.[i % wide] > level
  let count = 0
  // Highest squares first, just as they would come out of the water
  const order = boss
    .filter(dry)
    .sort((a, b) => heights[Math.floor(b / wide)][b % wide] - heights[Math.floor(a / wide)][a % wide])
  const here = new Set<number>()
  for (const i of order) {
    here.add(i)
    count++
    for (const k of [
      i - wide,
      i + wide,
      ...(i % wide ? [i - 1] : []),
      ...((i + 1) % wide ? [i + 1] : []),
    ]) {
      if (!here.has(k)) continue
      const [a, b] = [top(boss, i), top(boss, k)]
      if (a !== b) {
        boss[a] = b
        count--
      }
    }
  }
  return { count, boss, dry, wide }
}
const colors: Tone[] = ['good', 'hot', 'bad', 'new', 'red']
export const dsTide = bench<{ level: number }>({
  start: () => ({ level: 1 }),
  above: (s) => [{ slide: 'level', name: 'Water level', value: s.level, min: 0, max: 9 }],
  act: (_, __, value) => ({ level: Number(value) }),
  scene: (s) => {
    const { boss, dry, wide } = islands(s.level),
      tops = [...new Set(boss.flatMap((_, i) => (dry(i) ? [top(boss, i)] : [])))]
    return {
      parts: [
        {
          kind: 'grid',
          rows: land.map((line, r) =>
            line.map((h, c): Cell => {
              const i = r * wide + c
              return dry(i)
                ? { text: String(h), tone: colors[tops.indexOf(top(boss, i)) % colors.length] }
                : { text: '~' }
            }),
          ),
        },
      ],
    }
  },
  facts: (s) => {
    const { count, boss, dry } = islands(s.level)
    const dryOnes = boss.filter((_, i) => dry(i)).length
    return [
      ['Islands', count],
      ['Dry squares', dryOnes],
    ]
  },
  say: (s) => {
    const { count } = islands(s.level)
    return count === 0
      ? 'Everything’s under water.'
      : count === 1
        ? 'A single piece of land. You can walk everywhere.'
        : `${count} islands. Each color is one group, and nobody gets from one to another with dry feet.`
  },
  now: (s) => ({ level: s.level, islands: islands(s.level).count }),
})
