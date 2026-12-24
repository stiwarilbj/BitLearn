import { dice, reseed } from './goal.ts'

// A small office with dirty squares, and three robots that know different amounts about it.
export const floor = { wide: 7, high: 4 }
const cells = floor.wide * floor.high
export type Mind = 'reflex' | 'memory' | 'camera'
export type Floor = {
  dirt: boolean[]
  // What the robot with a memory has already been to
  seen: boolean[]
  at: number
  steps: number
  cleaned: number
  stopped: boolean
  seed: number
}
export const walls = [9, 16, 18]
const messy = [2, 6, 12, 14, 20, 22, 27]
export const office = (dirt = messy): Floor => ({
  dirt: Array.from({ length: cells }, (_, i) => dirt.includes(i)),
  seen: Array.from({ length: cells }, (_, i) => i === 0),
  at: 0,
  steps: 0,
  cleaned: 0,
  stopped: false,
  seed: 11,
})
export function nextTo(i: number) {
  const x = i % floor.wide,
    y = Math.floor(i / floor.wide)
  return [
    x < floor.wide - 1 ? i + 1 : -1,
    y < floor.high - 1 ? i + floor.wide : -1,
    x ? i - 1 : -1,
    y ? i - floor.wide : -1,
  ].filter((n) => n >= 0 && !walls.includes(n))
}
// The first step toward the nearest square that fits, or -1
export function toward(from: number, wanted: (i: number) => boolean) {
  const back = new Map([[from, -1]]),
    line = [from]
  for (const i of line) {
    if (i !== from && wanted(i)) {
      let step = i
      while (back.get(step) !== from) step = back.get(step)!
      return step
    }
    for (const n of nextTo(i)) if (!back.has(n)) back.set(n, i) && line.push(n)
  }
  return -1
}
// One turn. With a cat in the office, there's new dirt after every sixth step.
export function tidy(f: Floor, mind: Mind, cat: boolean): Floor {
  const dirt = [...f.dirt],
    seen = [...f.seen]
  let { at, cleaned, stopped } = f
  const roll = dice(f.seed)
  if (!stopped) {
    if (dirt[at]) {
      dirt[at] = false
      cleaned++
    } else {
      const ways = nextTo(at)
      const go =
        mind === 'reflex'
          ? ways[Math.floor(roll() * ways.length)]
          : toward(at, (i) => (mind === 'memory' ? !seen[i] : dirt[i]))
      if (go < 0) stopped = mind === 'memory' || !cat
      else at = go
    }
  }
  seen[at] = true
  const steps = f.steps + 1
  if (cat && steps % 6 === 0) {
    const free = [...dirt.keys()].filter((i) => !dirt[i] && !walls.includes(i) && i !== at)
    dirt[free[Math.floor(roll() * free.length)]] = true
  }
  return { dirt, seen, at, steps, cleaned, stopped, seed: reseed(f.seed) }
}
// Ten points for each cleaned square, one point off for each step
export const points = (f: Floor) => 10 * f.cleaned - f.steps

// Two jugs without marks. A state is what's in each of them.
export type Jugs = [a: number, b: number]
export const pours = ['Fill A', 'Fill B', 'Empty A', 'Empty B', 'Pour A into B', 'Pour B into A']
export function pour([a, b]: Jugs, [bigA, bigB]: Jugs, k: number): Jugs {
  const ab = Math.min(a, bigB - b),
    ba = Math.min(b, bigA - a)
  return [
    [bigA, b],
    [a, bigB],
    [0, b],
    [a, 0],
    [a - ab, b + ab],
    [a + ba, b - ba],
  ][k] as Jugs
}
// Everything that can be reached, with the number of steps and the way back
export function reachable(size: Jugs) {
  const found = new Map<string, { at: Jugs; far: number; from?: string; by?: number }>([
    ['0,0', { at: [0, 0], far: 0 }],
  ])
  for (const [key, { at, far }] of found)
    pours.forEach((_, by) => {
      const next = pour(at, size, by)
      if (!found.has(next.join())) found.set(next.join(), { at: next, far: far + 1, from: key, by })
    })
  return found
}
export function shortest(size: Jugs, goal: number): number[] | undefined {
  const all = reachable(size)
  const [hit] = [...all].filter(([, s]) => s.at.includes(goal)).sort((x, y) => x[1].far - y[1].far)
  if (!hit) return
  const way: number[] = []
  for (let s = hit[1]; s.from !== undefined; s = all.get(s.from)!) way.unshift(s.by!)
  return way
}

// The sliding puzzle with eight tiles. 0 is the gap.
export const solved = [1, 2, 3, 4, 5, 6, 7, 8, 0]
export const slides = (b: number[]) => {
  const gap = b.indexOf(0),
    x = gap % 3
  return [gap - 3, gap + 3, x ? gap - 1 : -1, x < 2 ? gap + 1 : -1].filter((i) => i >= 0 && i < 9)
}
export const slide = (b: number[], i: number) => {
  const next = [...b]
  next[b.indexOf(0)] = b[i]
  next[i] = 0
  return next
}
export function shuffle(steps: number, seed: number) {
  const roll = dice(seed)
  let b = solved,
    last = -1
  for (let k = 0; k < steps; k++) {
    const ways = slides(b).filter((i) => i !== last)
    last = b.indexOf(0)
    b = slide(b, ways[Math.floor(roll() * ways.length)])
  }
  return b
}
export type Hint = 'none' | 'wrong' | 'far'
export const guess = (b: number[], hint: Hint) =>
  hint === 'none'
    ? 0
    : b.reduce((sum, t, i) => {
        if (!t) return sum
        const goal = t - 1
        return (
          sum +
          (hint === 'wrong'
            ? +(goal !== i)
            : Math.abs((goal % 3) - (i % 3)) + Math.abs(Math.floor(goal / 3) - Math.floor(i / 3)))
        )
      }, 0)
// A* with one of three guesses. Equal totals are served in the order they came in.
export function solve(start: number[], hint: Hint) {
  const key = (b: number[]) => b.join('')
  const lines: { b: number[]; g: number; from?: string }[][] = []
  const push = (b: number[], g: number, from?: string) =>
    (lines[g + guess(b, hint)] ??= []).push({ b, g, from })
  const best = new Map<string, { g: number; from?: string }>()
  push(start, 0)
  for (let f = 0; f < lines.length; f++)
    for (let i = 0; i < (lines[f]?.length ?? 0); i++) {
      const { b, g, from } = lines[f][i],
        k = key(b)
      if (best.has(k)) continue
      best.set(k, { g, from })
      if (k === key(solved)) {
        const way = [b]
        for (let at = from; at; at = best.get(at)!.from) way.unshift([...at].map(Number))
        return { way, opened: best.size }
      }
      for (const s of slides(b)) {
        const next = slide(b, s)
        if (!best.has(key(next))) push(next, g + 1, k)
      }
    }
  return { way: [], opened: best.size }
}

// An invented country with fourteen towns. The numbers on the roads are kilometers.
export const towns: [name: string, x: number, y: number][] = [
  ['Ash', 30, 128],
  ['Bly', 88, 52],
  ['Cove', 96, 128],
  ['Dell', 84, 208],
  ['Elm', 156, 34],
  ['Fern', 160, 92],
  ['Glen', 158, 168],
  ['Hill', 162, 232],
  ['Isle', 232, 50],
  ['Knox', 226, 130],
  ['Lund', 236, 206],
  ['Moor', 300, 88],
  ['Nash', 304, 172],
  ['Pine', 352, 128],
]
const roads: [a: number, b: number, bend: number][] = [
  [0, 1, 1.05],
  [0, 2, 1.75],
  [0, 3, 1.1],
  [1, 2, 1.2],
  [1, 4, 1.1],
  [1, 5, 1.15],
  [2, 5, 1.1],
  [2, 6, 1.05],
  [3, 6, 1.1],
  [3, 7, 1.05],
  [4, 8, 1.1],
  [5, 8, 1.1],
  [5, 9, 1.5],
  [6, 9, 1.05],
  [6, 10, 1.3],
  [7, 10, 1.1],
  [8, 11, 1.1],
  [9, 11, 1.45],
  [9, 12, 1.1],
  [10, 12, 1.05],
  [11, 13, 1.1],
  [12, 13, 1.05],
]
export const beeline = (a: number, b: number) =>
  Math.floor(Math.hypot(towns[a][1] - towns[b][1], towns[a][2] - towns[b][2]))
export const links = roads.map(([a, b, bend]) => ({ a, b, km: Math.ceil(beeline(a, b) * bend) + 1 }))
export type Hunt = {
  // Towns in the order they were opened, and what was known about each at that point
  order: number[]
  known: { g: number; from: number }[]
  path: number[]
  cost: number
}
// Always continues with the lowest g × way + h × factor. `jams` are roads that take three times as long.
export function drive(start: number, goal: number, way: number, factor: number, jams: number[] = []) {
  const g = towns.map(() => Infinity),
    from = towns.map(() => -1),
    open = new Set([start]),
    order: number[] = [],
    states: { g: number[]; open: number[] }[] = []
  g[start] = 0
  const total = (i: number) => way * g[i] + factor * beeline(i, goal)
  while (open.size) {
    const now = [...open].reduce((a, b) => (total(b) < total(a) ? b : a))
    open.delete(now)
    order.push(now)
    if (now !== goal)
      links.forEach((l, i) => {
        if (l.a !== now && l.b !== now) return
        const to = l.a === now ? l.b : l.a,
          cost = g[now] + l.km * (jams.includes(i) ? 3 : 1)
        // A greedy search never looks back, and the others reopen a town if they find a shorter way.
        if (way ? cost < g[to] : g[to] === Infinity) {
          g[to] = cost
          from[to] = now
          open.add(to)
        }
      })
    states.push({ g: [...g], open: [...open] })
    if (now === goal) break
  }
  const path: number[] = []
  if (g[goal] < Infinity) for (let i = goal; i >= 0; i = from[i]) path.unshift(i)
  return { order, states, path, cost: g[goal] }
}
