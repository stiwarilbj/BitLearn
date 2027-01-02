import { bench, dice, plural, range, shuffled } from '../bench.ts'
import type { Part, TreeNode, Tone } from '../scene.ts'

const num = (what: string) => Number(what.replace(/^\D+/, ''))

// A heap as a tree, with the numbers of the array as ids
export const heapPart = (
  a: number[],
  more: { tone?: (i: number) => Tone | undefined; marks?: [number, string][]; places?: boolean } = {},
): Part => {
  const nodes: TreeNode[] = a.map((v, i) => ({
    id: 'h' + i,
    text: String(v),
    tone: more.tone?.(i),
    sub: more.places ? String(i) : undefined,
    kids: [2 * i + 1, 2 * i + 2].map((k) => (k < a.length ? (['h' + k, ''] as [string, string]) : null)),
  }))
  return {
    kind: 'tree',
    roots: a.length ? ['h0'] : [],
    nodes,
    marks: (more.marks ?? []).map(([i, t]) => ['h' + i, t]),
  }
}
export const arrayPart = (
  a: number[],
  tone?: (i: number) => Tone | undefined,
  name = 'the same thing as a list',
): Part => ({
  kind: 'row',
  name,
  cells: a.map((v, i) => ({ id: 'a' + i, text: String(v), tone: tone?.(i) })),
})
export const good = (a: number[]) => a.every((v, i) => i === 0 || a[(i - 1) >> 1] <= v)
export const climb = (b: number[], i: number) => {
  const a = [...b]
  let swaps = 0
  while (i > 0 && a[(i - 1) >> 1] > a[i]) {
    const p = (i - 1) >> 1
    ;[a[p], a[i]] = [a[i], a[p]]
    i = p
    swaps++
  }
  return { a, swaps, at: i }
}
export const sink = (b: number[], i: number) => {
  const a = [...b]
  let swaps = 0
  for (;;) {
    let low = i
    for (const k of [2 * i + 1, 2 * i + 2]) if (k < a.length && a[k] < a[low]) low = k
    if (low === i) return { a, swaps, at: i }
    ;[a[low], a[i]] = [a[i], a[low]]
    i = low
    swaps++
  }
}

// Three ways to keep the waiting room
export const ways = { pile: 'an untidy pile', sorted: 'a sorted line', heap: 'a heap' } as const
type Way = keyof typeof ways
const arrivals = [34, 12, 27, 45, 8, 30, 19, 41, 5, 22, 38, 15, 9, 28, 3, 25]
export function care(
  way: Way,
  a: number[],
  v: number | null,
): { a: number[]; work: number; out?: number } {
  if (v !== null) {
    if (way === 'pile') return { a: [...a, v], work: 1 }
    if (way === 'sorted') {
      const at = a.filter((x) => x < v).length
      return { a: [...a.slice(0, at), v, ...a.slice(at)], work: a.length - at + 1 }
    }
    const r = climb([...a, v], a.length)
    return { a: r.a, work: r.swaps + 1 }
  }
  const out = Math.min(...a)
  if (way === 'pile') return { a: a.filter((_, i) => i !== a.indexOf(out)), work: a.length, out }
  if (way === 'sorted') return { a: a.slice(1), work: 1, out }
  const last = a.at(-1)!
  const rest = a.slice(0, -1)
  if (!rest.length) return { a: [], work: 1, out }
  rest[0] = last
  const r = sink(rest, 0)
  return { a: r.a, work: 2 * r.swaps + 1, out }
}
type Room = {
  way: Way
  a: number[]
  next: number
  work: number
  worst: number
  served: number
  last: number
}
const room = (way: Way): Room => ({ way, a: [], next: 0, work: 0, worst: 0, served: 0, last: 0 })
export const dsNext = bench<Room>({
  start: () => room('pile'),
  above: (s) => [{ pick: 'way', name: 'They wait in', value: s.way, options: Object.entries(ways) }],
  below: (s) => [
    { do: 'in', name: 'Four more arrive', off: s.next >= arrivals.length },
    { do: 'out', name: 'Who’s most urgent?', main: true, off: !s.a.length },
  ],
  act: (s, what, value) => {
    if (what === 'way') return room(value as Way)
    if (what === 'out') {
      const r = care(s.way, s.a, null)
      return {
        ...s,
        a: r.a,
        work: s.work + r.work,
        worst: Math.max(s.worst, r.work),
        served: s.served + 1,
        last: r.out!,
      }
    }
    let { a, work, worst } = s
    for (const v of arrivals.slice(s.next, s.next + 4)) {
      const r = care(s.way, a, v)
      a = r.a
      work += r.work
      worst = Math.max(worst, r.work)
    }
    return { ...s, a, work, worst, next: s.next + 4, last: 0 }
  },
  scene: (s) => ({
    parts:
      s.way === 'heap'
        ? [heapPart(s.a)]
        : [{ kind: 'row', from: false, cells: s.a.map((v) => ({ id: 'w' + v, text: String(v) })) }],
  }),
  facts: (s) => [
    ['Served', s.served],
    ['Looks and moves', s.work],
    ['The longest wait', s.worst],
  ],
  say: (s) =>
    s.last
      ? `${s.last} minutes left: that one was the most urgent.`
      : !s.a.length
        ? 'The numbers say how many minutes are left until the tram leaves.'
        : s.way === 'pile'
          ? 'New ones are quick to put down. But who’s the most urgent? You have to look at all of them.'
          : s.way === 'sorted'
            ? 'The most urgent one is always in front. But newcomers have to squeeze in.'
            : 'Only half sorted. But the most urgent one is always at the top.',
  now: (s) => ({ served: s.served, work: s.work, worst: s.worst, heap: +(s.way === 'heap') }),
})

// The tree and the list are the same thing. Tap one, and see its family in both.
const family = [4, 9, 7, 15, 11, 20, 8, 31, 18, 12, 40, 25, 22, 10]
type Places = { on: number; seen: number[] }
export const dsPlaces = bench<Places>({
  start: () => ({ on: 1, seen: [] }),
  tap: (s, what, text) => (num(what) === s.on ? undefined : `Look at ${text}`),
  act: (s, _, value) => ({ on: num(String(value)), seen: [...s.seen, num(String(value))] }),
  scene: (s) => {
    const up = s.on ? (s.on - 1) >> 1 : -1
    const tone = (i: number): Tone | undefined =>
      i === s.on
        ? 'hot'
        : i === up
          ? 'bad'
          : i === 2 * s.on + 1 || i === 2 * s.on + 2
            ? 'good'
            : undefined
    return { parts: [heapPart(family, { tone }), arrayPart(family, tone)] }
  },
  facts: (s) => {
    const kids = [2 * s.on + 1, 2 * s.on + 2].filter((k) => k < family.length)
    return [
      ['Place', s.on],
      ['Above', s.on ? (s.on - 1) >> 1 : '-'],
      ['Below', kids.join(' and ') || '-'],
    ]
  },
  say: (s) => {
    const kids = [2 * s.on + 1, 2 * s.on + 2].filter((k) => k < family.length)
    const down = kids.length
      ? `Below it: 2 × ${s.on} + 1 = ${2 * s.on + 1}${kids[1] ? `, and the one after that` : ''}. `
      : 'Nobody’s below it. '
    return (
      down +
      (s.on
        ? `Above it: (${s.on} − 1) ÷ 2, rounded down, is ${(s.on - 1) >> 1}.`
        : 'It’s the root, so nobody’s above it.')
    )
  },
  now: (s) => ({
    place: s.on,
    kids: [2 * s.on + 1, 2 * s.on + 2].filter((k) => k < family.length).length,
    looked: s.seen.length,
  }),
})

// A newcomer climbs, one swap at a time.
const crowd = [10, 20, 15, 35, 30, 40, 25, 50, 45, 60]
type Climber = { a: number[]; at: number; v: number; swaps: number; done: boolean }
const climber = (v: number): Climber => ({
  a: [...crowd, v],
  at: crowd.length,
  v,
  swaps: 0,
  done: false,
})
export const dsClimb = bench<Climber>({
  start: () => climber(33),
  above: (s) => [{ slide: 'v', name: 'The newcomer', value: s.v, min: 1, max: 69, step: 2 }],
  more: (s) => !s.done,
  act: (s, what, value) => {
    if (what === 'v') return climber(Number(value))
    const p = (s.at - 1) >> 1
    if (s.at === 0 || s.a[p] <= s.a[s.at]) return { ...s, done: true }
    const a = [...s.a]
    ;[a[p], a[s.at]] = [a[s.at], a[p]]
    return { ...s, a, at: p, swaps: s.swaps + 1, done: p === 0 || a[(p - 1) >> 1] <= a[p] }
  },
  scene: (s) => {
    const tone = (i: number): Tone | undefined =>
      i === s.at
        ? s.done
          ? 'good'
          : 'new'
        : !s.done && s.at > 0 && i === (s.at - 1) >> 1
          ? 'hot'
          : undefined
    return { parts: [heapPart(s.a, { tone }), arrayPart(s.a, tone)] }
  },
  facts: (s) => [
    ['Swaps', s.swaps],
    ['Floors', 4],
  ],
  say: (s) => {
    const p = (s.at - 1) >> 1
    return s.done
      ? s.at === 0
        ? 'At the top. Nobody’s more urgent.'
        : `${s.a[p]} above is smaller, so ${s.v} stays here.`
      : `${s.v} against ${s.a[p]}: ${s.v < s.a[p] ? 'smaller, so they change places.' : 'not smaller, so it can stay.'}`
  },
  now: (s) => ({ swaps: s.swaps, done: +s.done, top: +(s.done && s.at === 0), newcomer: s.v }),
})

// The top one leaves. You decide who moves up.
type Gap = { a: number[]; at: number; out: number[]; wrong: number; note: string }
const open = [5, 12, 8, 20, 14, 9, 30, 41, 25, 33]
const settle = (s: Gap): Gap => {
  const kids = [2 * s.at + 1, 2 * s.at + 2].filter((k) => k < s.a.length)
  return s.at >= 0 && kids.every((k) => s.a[k] >= s.a[s.at]) ? { ...s, at: -1 } : s
}
export const dsSink = bench<Gap>({
  start: () => ({ a: open, at: -1, out: [], wrong: 0, note: '' }),
  below: (s) => [{ do: 'take', name: `Serve ${s.a[0]}`, main: true, off: s.at >= 0 || s.a.length < 3 }],
  tap: (s, what, text) => {
    const i = num(what)
    return s.at >= 0 && (i === 2 * s.at + 1 || i === 2 * s.at + 2) ? `Let ${text} move up` : undefined
  },
  act: (s, what, value) => {
    if (what === 'take') {
      const a = [s.a.at(-1)!, ...s.a.slice(1, -1)]
      return settle({ ...s, a, at: 0, out: [...s.out, s.a[0]], note: '' })
    }
    const i = num(String(value)),
      other = i % 2 ? i + 1 : i - 1
    if (other < s.a.length && s.a[other] < s.a[i])
      return {
        ...s,
        wrong: s.wrong + 1,
        note: `If ${s.a[i]} moves up, it’ll be above ${s.a[other]}, which is more urgent.`,
      }
    const a = [...s.a]
    ;[a[i], a[s.at]] = [a[s.at], a[i]]
    return settle({ ...s, a, at: i, note: '' })
  },
  scene: (s) => {
    const tone = (i: number): Tone | undefined =>
      i === s.at ? 'bad' : s.at >= 0 && (i === 2 * s.at + 1 || i === 2 * s.at + 2) ? 'hot' : undefined
    return {
      parts: [
        heapPart(s.a, { tone }),
        {
          kind: 'row',
          name: 'served',
          from: false,
          cells: range(7).map((i) => ({
            id: 'o' + i,
            text: String(s.out[i] ?? ''),
            tone: s.out[i] ? 'good' : 'off',
          })),
        },
      ],
    }
  },
  facts: (s) => [
    ['Served', s.out.length],
    ['Waiting', s.a.length],
  ],
  say: (s) =>
    s.note ||
    (s.at >= 0
      ? `${s.a[s.at]} came from the very end, and it’s too high up. Tap the one below it that should move up.`
      : s.out.length
        ? 'Everybody’s in the right place again. Serve the next one.'
        : 'The most urgent one is at the top. Serve it, and see what happens.'),
  now: (s) => ({ served: s.out.length, settled: +(s.at < 0), wrong: s.wrong }),
})

// Turn a pile into a heap: one after the other from the top, or all at once from the bottom.
export const piles = {
  shuffled: 'shuffled',
  backward: 'largest first',
  sorted: 'smallest first',
} as const
type Order = keyof typeof piles
const heapOf = (order: Order, n: number) =>
  order === 'sorted'
    ? range(n).map((i) => i + 1)
    : order === 'backward'
      ? range(n).map((i) => n - i)
      : shuffled(
          range(n).map((i) => i + 1),
          dice(11),
        )
export function build(order: Order, n: number, up: boolean) {
  let a = heapOf(order, n),
    swaps = 0
  const order_ = up ? range(n) : range(n >> 1).reverse()
  for (const i of order_) {
    const r = up ? climb(a, i) : sink(a, i)
    a = r.a
    swaps += r.swaps
  }
  return { a, swaps }
}
type Builder = {
  order: Order
  up: boolean
  a: number[]
  at: number
  swaps: number
  done: boolean
  last: number
}
const builder = (order: Order, up: boolean): Builder => ({
  order,
  up,
  a: heapOf(order, 15),
  at: up ? 1 : 6,
  swaps: 0,
  done: false,
  last: -1,
})
export const dsPileUp = bench<Builder>({
  start: () => builder('backward', true),
  above: (s) => [
    {
      pick: 'up',
      name: 'How?',
      value: String(s.up),
      options: [
        ['true', 'from the top, everybody climbs'],
        ['false', 'from the bottom, everybody sinks'],
      ],
    },
    { pick: 'order', name: 'The pile is', value: s.order, options: Object.entries(piles) },
  ],
  more: (s) => !s.done,
  act: (s, what, value) => {
    if (what === 'up') return builder(s.order, value === 'true')
    if (what === 'order') return builder(value as Order, s.up)
    const r = s.up ? climb(s.a, s.at) : sink(s.a, s.at)
    const at = s.up ? s.at + 1 : s.at - 1
    return { ...s, a: r.a, swaps: s.swaps + r.swaps, at, last: r.at, done: s.up ? at > 14 : at < 0 }
  },
  scene: (s) => ({
    parts: [
      heapPart(s.a, {
        tone: (i) =>
          i === s.last
            ? 'new'
            : !s.done && i === s.at
              ? 'hot'
              : (s.up ? i < s.at : i > s.at)
                ? 'good'
                : undefined,
      }),
    ],
  }),
  facts: (s) => [
    ['Swaps', s.swaps],
    ['Is it a heap?', good(s.a) ? 'yes' : 'no'],
  ],
  say: (s) =>
    s.done
      ? `A heap, after ${plural(s.swaps, 'swap')}.`
      : s.up
        ? 'One after the other climbs up from where it is. Half of them have the longest way.'
        : s.swaps === 0 && s.last < 0
          ? 'Half of them are at the bottom already and have nothing to do. Begin with those just above.'
          : 'Most of them only have a short way down.',
  now: (s) => ({
    swaps: s.swaps,
    done: +s.done,
    heap: +good(s.a),
    sinks: +!s.up,
    backward: +(s.order === 'backward'),
  }),
})

// The middle of everything so far, held between two heaps
const values = [30, 50, 10, 20, 80, 60, 90, 40, 70, 25, 5, 15]
type Middle = { low: number[]; high: number[]; next: number; last: number }
export const middle = (low: number[], high: number[]) =>
  !low.length ? null : low.length > high.length ? low[0] : (low[0] + high[0]) / 2
// Both are kept sorted here. What counts is that only the two ends in the middle are used.
const down = (a: number[]) => [...a].sort((x, y) => y - x)
const upward = (a: number[]) => [...a].sort((x, y) => x - y)
export const dsHalves = bench<Middle>({
  start: () => ({ low: [], high: [], next: 0, last: 0 }),
  above: () => [{ type: 'add', name: 'Your own value, from 1 to 99', value: '', button: 'Add' }],
  below: (s) => [
    {
      do: 'next',
      name: s.next < values.length ? `${values[s.next]} arrives` : 'Nobody’s left',
      off: s.next >= values.length || s.low.length + s.high.length > 15,
    },
    { do: 'right', name: 'Move one to the right', off: s.low.length - s.high.length < 2 },
    { do: 'left', name: 'Move one to the left', off: s.high.length - s.low.length < 1 },
  ],
  act: (s, what, value) => {
    if (what === 'right')
      return { ...s, low: s.low.slice(1), high: upward([...s.high, s.low[0]]), last: s.low[0] }
    if (what === 'left')
      return { ...s, high: s.high.slice(1), low: down([...s.low, s.high[0]]), last: s.high[0] }
    const v = what === 'add' ? Math.round(Number(value)) : values[s.next]
    if (
      !(v >= 1 && v <= 99) ||
      s.low.includes(v) ||
      s.high.includes(v) ||
      s.low.length + s.high.length > 15
    )
      return s
    const next = what === 'next' ? s.next + 1 : s.next
    return s.low.length && v > s.low[0]
      ? { ...s, high: upward([...s.high, v]), next, last: v }
      : { ...s, low: down([...s.low, v]), next, last: v }
  },
  scene: (s) => {
    const even = Math.abs(s.low.length - s.high.length - 0.5) < 1
    const row = (name: string, id: string, a: number[]): Part => ({
      kind: 'row',
      name,
      from: false,
      cells: a.map((v, i) => ({
        id: id + v,
        text: String(v),
        tone: v === s.last ? 'new' : i === (id === 'l' ? a.length - 1 : 0) ? 'hot' : undefined,
      })),
    })
    return {
      parts: [
        row('the smaller half, largest at the edge', 'l', [...s.low].reverse()),
        row('the larger half, smallest at the edge', 'u', s.high),
      ],
      note: even ? undefined : 'One side has too many',
    }
  },
  facts: (s) => {
    const even = s.low.length - s.high.length === 0 || s.low.length - s.high.length === 1
    return [
      ['Left', s.low.length],
      ['Right', s.high.length],
      ['The middle', even ? (middle(s.low, s.high) ?? '-') : 'not balanced'],
    ]
  },
  say: (s) => {
    const d = s.low.length - s.high.length
    return !s.low.length
      ? 'Values arrive, one after the other. What’s the one in the middle?'
      : d > 1
        ? `The left side has too many. Its largest one, ${s.low[0]}, should move over.`
        : d < 0
          ? `The right side has too many. Its smallest one, ${s.high[0]}, should move over.`
          : d === 1
            ? `${s.low[0]} is in the middle: as many are smaller as are larger.`
            : `The middle is between ${s.low[0]} and ${s.high[0]}.`
  },
  now: (s) => ({
    values: s.low.length + s.high.length,
    balanced: +(s.low.length - s.high.length === 0 || s.low.length - s.high.length === 1),
    middle: middle(s.low, s.high) ?? 0,
  }),
})

// The best few of many: a small heap with a bouncer at the top
type Best = { k: number; seed: number; n: number; a: number[]; done: number; work: number }
const stream = (seed: number, n: number) => {
  const roll = dice(seed * 31 + 7)
  return range(n).map(() => 1 + Math.floor(roll() * 999))
}
export function best(k: number, all: number[]) {
  let a: number[] = [],
    work = 0
  for (const v of all) {
    if (a.length < k) {
      const r = climb([...a, v], a.length)
      a = r.a
      work += r.swaps + 1
    } else {
      work++
      if (v > a[0]) {
        const r = sink([v, ...a.slice(1)], 0)
        a = r.a
        work += 2 * r.swaps
      }
    }
  }
  return { a, work }
}
export const dsBest = bench<Best>({
  start: () => ({ k: 3, seed: 1, n: 0, a: [], done: 0, work: 0 }),
  above: (s) => [{ slide: 'k', name: 'How many of the best?', value: s.k, min: 1, max: 15 }],
  below: (s) => [
    { do: 'one', name: 'One more', off: s.n >= 2000 },
    { do: 'many', name: 'A hundred more', off: s.n >= 2000 },
  ],
  act: (s, what, value) => {
    const k = what === 'k' ? Number(value) : s.k
    const n = what === 'k' ? s.n : Math.min(2000, s.n + (what === 'one' ? 1 : 100))
    return { ...s, k, n, ...best(k, stream(s.seed, n)) }
  },
  scene: (s) => {
    const last = s.n ? stream(s.seed, s.n).at(-1)! : 0
    return {
      parts: [
        heapPart(s.a, {
          tone: (i) => (i === 0 ? 'bad' : s.a[i] === last ? 'new' : undefined),
          marks: s.a.length ? [[0, 'the next one to go']] : [],
        }),
      ],
      note: s.n ? `The last one was ${last}` : '',
    }
  },
  facts: (s) => [
    ['Seen', s.n],
    ['Kept', s.a.length],
    ['Looks and moves', s.work],
  ],
  say: (s) =>
    !s.n
      ? 'Things arrive, each with its value. Keep only the best ones.'
      : s.a.length < s.k
        ? 'There’s still room, so everybody gets in.'
        : `To get in, you have to beat ${s.a[0]}, the smallest of the best. Nearly everybody is turned away after one look.`,
  now: (s) => ({
    seen: s.n,
    kept: s.a.length,
    k: s.k,
    work: s.work,
    each: s.n ? Math.round((s.work / s.n) * 100) / 100 : 0,
  }),
})

// Change your mind: a heap with outdated notes in it
type Note = { who: string; v: number; old: boolean }
const people = ['Ada', 'Ben', 'Cleo', 'Dan']
type Minds = { notes: Note[]; taken: string[]; skipped: number; changes: number }
const byUrgency = (a: Note[]) => [...a].sort((x, y) => x.v - y.v)
export const dsMind = bench<Minds>({
  start: () => ({
    notes: byUrgency([40, 30, 50, 60].map((v, i) => ({ who: people[i], v, old: false }))),
    taken: [],
    skipped: 0,
    changes: 0,
  }),
  tap: (s, what) => {
    const [who, v] = what.slice(1).split('-')
    const n = s.notes.find((x) => x.who === who && x.v === Number(v))
    return n && !n.old && n.v > 10 ? `Make ${who} more urgent` : undefined
  },
  below: (s) => [{ do: 'take', name: 'Take the top note', main: true, off: !s.notes.length }],
  act: (s, what, value) => {
    if (what === 'take') {
      const n = s.notes[0]
      return {
        ...s,
        notes: s.notes.slice(1),
        ...(n.old ? { skipped: s.skipped + 1 } : { taken: [...s.taken, n.who] }),
      }
    }
    const [who, v] = String(value).slice(1).split('-')
    const notes = s.notes.map((n) => (n.who === who && n.v === Number(v) ? { ...n, old: true } : n))
    let less = Number(v) - 25
    while (less < 1 || notes.some((n) => n.v === less))
      less = less < 1 ? 1 + notes.length + s.changes : less + 1
    return { ...s, notes: byUrgency([...notes, { who, v: less, old: false }]), changes: s.changes + 1 }
  },
  scene: (s) => {
    const nodes: TreeNode[] = s.notes.map((n, i) => ({
      id: `n${n.who}-${n.v}`,
      text: n.who,
      sub: String(n.v),
      tone: n.old ? 'off' : i === 0 ? 'hot' : undefined,
      kids: [2 * i + 1, 2 * i + 2].map((k) =>
        s.notes[k] ? [`n${s.notes[k].who}-${s.notes[k].v}`, ''] : null,
      ),
    }))
    return {
      parts: [
        { kind: 'tree', roots: nodes.length ? [nodes[0].id] : [], nodes },
        {
          kind: 'row',
          name: 'served',
          from: false,
          cells: people.map((_, i) => ({
            id: 's' + i,
            text: s.taken[i] ?? '',
            tone: s.taken[i] ? 'good' : 'off',
          })),
        },
      ],
    }
  },
  facts: (s) => [
    ['Notes', s.notes.length],
    ['Outdated', s.notes.filter((n) => n.old).length],
    ['Thrown away', s.skipped],
  ],
  say: (s) =>
    !s.notes.length
      ? 'Everybody’s been served, and each of them once.'
      : s.notes[0].old
        ? `The top note says ${s.notes[0].who}, ${s.notes[0].v} minutes. But it’s outdated, so throw it away.`
        : s.changes
          ? 'The old note stays where it is, in gray. Looking for it would take longer than just ignoring it later.'
          : 'Tap somebody who’s suddenly in a hurry.',
  now: (s) => ({ served: s.taken.length, skipped: s.skipped, changes: s.changes }),
})
