import { bench, plural, range } from '../bench.ts'
import type { Cell, ChainNode, WebNode } from '../scene.ts'

// Two knots put a new thing into a chain. In the wrong order, the rest of it gets lost.
type Knots = {
  next: Record<string, string | undefined>
  at: string
  fresh: string
  first: boolean
  second: boolean
  tied: number
  put: number
}
const newcomers = ['ring', 'scarf', 'lamp', 'book', 'kite']
export function reachable(next: Record<string, string | undefined>, from = 'hat') {
  const out: string[] = []
  for (let here: string | undefined = from; here && !out.includes(here); here = next[here])
    out.push(here)
  return out
}
export const dsKnots = bench<Knots>({
  start: () => ({
    next: { hat: 'key', key: 'glove', glove: undefined },
    at: 'hat',
    fresh: 'ring',
    first: false,
    second: false,
    tied: 0,
    put: 0,
  }),
  below: (s) => [
    {
      do: 'first',
      name: `Tie ${s.fresh} to whatever comes after ${s.at}`,
      off: s.first || s.put >= newcomers.length,
    },
    { do: 'second', name: `Tie ${s.at} to ${s.fresh}`, off: s.second || s.put >= newcomers.length },
  ],
  act: (s, what, value) => {
    if (what === 'tap') return s.first || s.second ? s : { ...s, at: String(value) }
    const next = { ...s.next }
    if (what === 'first') next[s.fresh] = next[s.at]
    else next[s.at] = s.fresh
    const now = { ...s, next, tied: s.tied + 1, [what]: true }
    if (!now.first || !now.second) return now
    return { ...now, first: false, second: false, put: s.put + 1, fresh: newcomers[s.put + 1] ?? 'cup' }
  },
  tap: (s, what) =>
    s.first || s.second || !reachable(s.next).includes(what) || what === s.at
      ? undefined
      : 'Put it behind ' + what,
  scene: (s) => {
    const chain = reachable(s.next)
    const rest = Object.keys(s.next).filter((n) => !chain.includes(n) && n !== s.fresh)
    const nodes: ChainNode[] = [
      ...chain.map((n) => ({
        id: n,
        text: n,
        next: s.next[n],
        tone: n === s.at ? ('hot' as const) : undefined,
      })),
      ...rest.map((n) => ({ id: n, text: n, next: s.next[n], tone: 'gone' as const })),
    ]
    if (!chain.includes(s.fresh) && s.put < newcomers.length)
      nodes.push({ id: s.fresh, text: s.fresh, next: s.next[s.fresh], tone: 'new' })
    return { parts: [{ kind: 'chain', nodes, marks: [['hat', 'first']] }] }
  },
  facts: (s) => {
    const chain = reachable(s.next)
    return [
      ['In the chain', chain.length],
      ['Lost', Object.keys(s.next).filter((n) => !chain.includes(n) && n !== s.fresh).length],
      ['Knots', s.tied],
    ]
  },
  say: (s) => {
    const chain = reachable(s.next)
    const lost = Object.keys(s.next).filter((n) => !chain.includes(n) && n !== s.fresh)
    if (lost.length)
      return `Nobody holds on to ${lost.join(' and ')} anymore. ${lost.length === 1 ? 'It’s' : 'They’re'} still in memory, but there’s no way to get there.`
    if (s.first) return `${s.fresh} already knows what comes next. Now it’s safe to let go.`
    return s.put
      ? 'Two knots, and nothing had to move. It doesn’t matter how long the chain is.'
      : 'Yellow is the place. Tap another thing to put the new one behind that.'
  },
  now: (s) => {
    const chain = reachable(s.next)
    return {
      length: chain.length,
      lost: Object.keys(s.next).filter((n) => !chain.includes(n) && n !== s.fresh).length,
      knots: s.tied,
    }
  },
})

// Taking something out of the middle, with strings in one direction or in both
type Both = {
  way: 'one' | 'two'
  list: string[]
  out: number
  walk: number
  knots: number
  last: number
}
const all = ['umbrella', 'hat', 'key', 'glove', 'phone', 'teddy', 'scarf']
const both = (way: Both['way']): Both => ({ way, list: all, out: 0, walk: 0, knots: 0, last: -1 })
// To take out number i, its neighbor in front has to be told, and somebody has to find that one first.
export const search = (way: Both['way'], i: number) => (way === 'two' ? 0 : i)
export const dsBoth = bench<Both>({
  start: () => both('one'),
  above: (s) => [
    {
      pick: 'way',
      name: 'Each thing knows',
      value: s.way,
      options: [
        ['one', 'the next one'],
        ['two', 'both neighbors'],
      ],
    },
  ],
  act: (s, what, value) => {
    if (what === 'way') return both(value as Both['way'])
    const i = s.list.indexOf(String(value))
    if (i < 0) return s
    const steps = search(s.way, i),
      ends = (i > 0 ? 1 : 0) + (i < s.list.length - 1 ? 1 : 0)
    return {
      ...s,
      list: s.list.filter((_, k) => k !== i),
      out: s.out + 1,
      walk: s.walk + steps,
      knots: s.knots + (s.way === 'two' ? ends : 1),
      last: steps,
    }
  },
  tap: (_, what) => `Take out ${what}`,
  scene: (s) => ({
    parts: [
      {
        kind: 'chain',
        nodes: s.list.map((n, i) => ({
          id: n,
          text: n,
          next: s.list[i + 1],
          prev: s.way === 'two' ? s.list[i - 1] : undefined,
          tone: i < s.last && s.way === 'one' ? ('hot' as const) : undefined,
        })),
        marks: s.list.length ? [[s.list[0], 'first']] : [],
      },
    ],
  }),
  facts: (s) => [
    ['Taken out', s.out],
    ['Steps to find the neighbor', s.walk],
    ['Knots', s.knots],
  ],
  say: (s) =>
    s.last < 0
      ? 'Somebody hands you a thing from the chain. Tap it to take it out.'
      : s.way === 'two'
        ? 'It told both neighbors about each other and left. Nobody had to search.'
        : s.last
          ? `${plural(s.last, 'step')} from the front, just to find out who’s before it.`
          : 'The first one has nobody in front of it.',
  now: (s) => ({
    out: s.out,
    walk: s.walk,
    knots: s.knots,
    first: +(s.list[0] === 'umbrella'),
  }),
})

// A slow and a fast walker on a path that may run into a ring
type Ring = { tail: number; ring: number; slow: number; fast: number; steps: number; met: boolean }
export const ahead = (tail: number, ring: number, at: number) =>
  at + 1 < tail + ring ? at + 1 : ring ? tail : at
const laps = (tail: number, ring: number): Ring => ({
  tail,
  ring,
  slow: 0,
  fast: 0,
  steps: 0,
  met: false,
})
export function stride(s: Ring): Ring {
  const go = (at: number) => ahead(s.tail, s.ring, at)
  const slow = go(s.slow),
    fast = go(go(s.fast))
  return { ...s, slow, fast, steps: s.steps + 1, met: s.ring > 0 && slow === fast }
}
const over = (s: Ring) => s.met || (!s.ring && s.fast >= s.tail - 1)
export const dsRing = bench<Ring>({
  start: () => laps(3, 5),
  above: (s) => [
    { slide: 'tail', name: 'Stops before the ring', value: s.tail, min: 1, max: 7 },
    { slide: 'ring', name: 'Stops in the ring', value: s.ring, min: 0, max: 9 },
  ],
  act: (s, what, value) =>
    what === 'step'
      ? stride(s)
      : what === 'tail'
        ? laps(Number(value), s.ring)
        : laps(s.tail, Number(value)),
  more: (s) => !over(s),
  pace: 650,
  scene: (s) => {
    const round = (k: number) => ((k / Math.max(1, s.ring)) * 2 - 1) * Math.PI
    const nodes: WebNode[] = range(s.tail + s.ring).map((i) => {
      const k = i - s.tail
      return {
        id: 's' + i,
        text: String(i),
        x: i < s.tail ? i : s.tail + 1.3 + 1.35 * Math.cos(round(k)),
        y: i < s.tail ? 1.3 : 1.3 + 1.3 * Math.sin(round(k)),
        tone:
          i === s.slow && i === s.fast && s.steps
            ? 'good'
            : i === s.slow
              ? 'new'
              : i === s.fast
                ? 'bad'
                : undefined,
      }
    })
    const last = s.tail + s.ring - 1
    return {
      parts: [
        {
          kind: 'web',
          high: 190,
          nodes,
          ways: [
            ...range(last).map((i) => ({ from: 's' + i, to: 's' + (i + 1), one: true })),
            ...(s.ring > 1 ? [{ from: 's' + last, to: 's' + s.tail, one: true }] : []),
          ],
          marks:
            s.slow === s.fast
              ? [['s' + s.slow, 'both']]
              : [
                  ['s' + s.slow, 'slow'],
                  ['s' + s.fast, 'fast'],
                ],
        },
      ],
    }
  },
  facts: (s) => [
    ['Slow walker', plural(s.steps, 'step')],
    ['Fast walker', plural(s.steps * 2, 'step')],
  ],
  say: (s) =>
    s.met
      ? `They meet at stop ${s.slow}. In a straight line, the fast one would never have come back.`
      : over(s)
        ? 'The fast one has reached the end. So there’s no ring.'
        : 'In the ring, the fast one catches up by exactly one stop each time. It can’t jump over the slow one.',
  now: (s) => ({ steps: s.steps, met: +s.met, tail: s.tail, ring: s.ring, done: +over(s) }),
})

// Several numbers in each piece of the chain. Eight bytes for a number, eight for the string, eight for
// the count, and a trip to memory for each piece.
export function piece(k: number) {
  const bytes = 8 * k + (k > 1 ? 16 : 8)
  const lines = Math.ceil(bytes / 64)
  return { bytes: bytes / k, ns: (90 + (lines - 1) * 8 + (k - 1)) / k, moves: k === 1 ? 0 : k / 2 }
}
export const dsPieces = bench<{ k: number }>({
  start: () => ({ k: 1 }),
  above: (s) => [{ slide: 'k', name: 'Numbers in each piece', value: s.k, min: 1, max: 16 }],
  act: (_, __, value) => ({ k: Number(value) }),
  scene: (s) => {
    const pieces = Math.max(2, Math.ceil(16 / s.k))
    return {
      parts: [
        {
          kind: 'slots',
          wide: true,
          slots: range(Math.min(8, pieces)).map((p) => ({
            name: p === pieces - 1 ? 'last' : '→ ' + (p + 1),
            cells: range(s.k)
              .filter((i) => p * s.k + i < 32)
              .map((i): Cell => ({ text: String(p * s.k + i), tone: i ? 'good' : 'hot' })),
          })),
        },
      ],
      note: 'yellow: a trip to memory, green: already there',
    }
  },
  facts: (s) => {
    const p = piece(s.k)
    return [
      ['Bytes per number', p.bytes.toFixed(1)],
      ['Time per look', Math.round(p.ns) + ' ns'],
      ['Moves to put one in', p.moves],
    ]
  },
  say: (s) =>
    s.k === 1
      ? 'An ordinary chain. Each number needs its own trip, and half of the memory is string.'
      : s.k < 9
        ? 'Small shelves, tied together. Most of the numbers come along for free.'
        : 'Even quicker to read, but whoever wants to get in has to push more neighbors aside.',
  now: (s) => {
    const p = piece(s.k)
    return { bytes: p.bytes, ns: p.ns, moves: p.moves }
  },
})

// A chain in two plain shelves. Free places are tied together as well.
type Free = { things: (string | null)[]; next: number[]; first: number; free: number; put: number }
const extra = ['kite', 'drum', 'cup', 'crown', 'pen', 'lamp', 'book', 'ring']
export function freed(s: Free, place: number): Free {
  const next = [...s.next],
    things = [...s.things]
  let { first } = s
  if (place === first) first = next[place]
  else {
    let before = first
    while (next[before] !== place) before = next[before]
    next[before] = next[place]
  }
  things[place] = null
  next[place] = s.free
  return { ...s, things, next, first, free: place }
}
export function taken(s: Free): Free {
  if (s.free < 0) return s
  const next = [...s.next],
    things = [...s.things],
    place = s.free
  const free = next[place]
  things[place] = extra[s.put % extra.length]
  next[place] = s.first
  return { ...s, things, next, first: place, free, put: s.put + 1 }
}
export const walkFree = (s: Free, from: number) => {
  const out: number[] = []
  for (let i = from; i >= 0; i = s.next[i]) out.push(i)
  return out
}
export const dsFree = bench<Free>({
  start: () => ({
    things: ['hat', 'key', 'glove', 'phone', 'teddy', 'scarf', null, null],
    next: [1, 2, 3, 4, 5, -1, 7, -1],
    first: 0,
    free: 6,
    put: 0,
  }),
  below: (s) => [{ do: 'bring', name: 'Bring something new', off: s.free < 0 }],
  act: (s, what, value) => (what === 'bring' ? taken(s) : freed(s, Number(value))),
  tap: (s, what, text) =>
    s.things[Number(what)] && text ? `Take ${text} out of place ${what}` : undefined,
  scene: (s) => {
    const chain = walkFree(s, s.first)
    return {
      parts: [
        {
          kind: 'row',
          name: 'things',
          wide: 8,
          cells: s.things.map((t, i) => ({
            id: 'p' + i,
            text: t ?? '',
            tone: i === s.free ? 'new' : undefined,
          })),
        },
        {
          kind: 'row',
          name: 'next',
          wide: 8,
          from: false,
          cells: s.next.map((n, i) => ({
            id: 'n' + i,
            text: n < 0 ? 'end' : String(n),
            tone: s.things[i] ? undefined : 'good',
          })),
          marks: [
            ...(s.first >= 0 ? [[s.first, 'first'] as [number, string]] : []),
            ...(s.free >= 0 ? [[s.free, 'free'] as [number, string]] : []),
          ],
        },
        {
          kind: 'chain',
          name: 'the chain',
          nodes: chain.map((i, k) => ({
            id: 'c' + i,
            text: s.things[i]!,
            sub: String(i),
            next: k + 1 < chain.length ? 'c' + chain[k + 1] : undefined,
          })),
        },
      ],
    }
  },
  facts: (s) => [
    ['In the chain', walkFree(s, s.first).length],
    ['Free places, in this order', walkFree(s, s.free).join(', ') || 'none'],
  ],
  say: (s) =>
    s.free < 0
      ? 'Full. Take something out first.'
      : `The next new thing goes to place ${s.free}. Green numbers belong to the chain of free places.`,
  now: (s) => ({
    one: s.free,
    two: s.free < 0 ? -1 : s.next[s.free],
    used: walkFree(s, s.first).length,
  }),
})
