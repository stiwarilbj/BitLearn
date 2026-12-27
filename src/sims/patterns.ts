// The numbers behind the simulators of “Patterns for Many Hands”

// ——— Sixteen numbers, and one of them is left. In which order do they meet?
export type Rule = 'add' | 'most' | 'minus'
export type Shape = 'pairs' | 'line' | 'halves'
export const rules: Record<Rule, (a: number, b: number) => number> = {
  add: (a, b) => a + b,
  most: Math.max,
  minus: (a, b) => a - b,
}
export const sixteen = [7, 2, 9, 4, 1, 8, 3, 6, 5, 12, 2, 7, 11, 3, 4, 10]
type Cell = { from: number; to: number; v: number }
export function meet(rule: Rule, shape: Shape, list = sixteen) {
  const f = rules[rule],
    rounds: Cell[][] = [list.map((v, i) => ({ from: i, to: i, v }))]
  for (let now = rounds[0]; now.length > 1 && rounds.length < 20;) {
    const next: Cell[] = [],
      join = (a: Cell, b: Cell) => ({ from: a.from, to: b.to, v: f(a.v, b.v) })
    if (shape === 'line') next.push(join(now[0], now[1]), ...now.slice(2))
    // Two people who each go along their half, and meet in the end
    else if (shape === 'halves') {
      const cut = now.findIndex((c) => c.from >= 8),
        left = now.slice(0, cut),
        right = now.slice(cut)
      if (left.length === 1 && right.length === 1) next.push(join(left[0], right[0]))
      else
        for (const half of [left, right])
          next.push(...(half.length > 1 ? [join(half[0], half[1]), ...half.slice(2)] : half))
    } else
      for (let i = 0; i < now.length; i += 2)
        next.push(i + 1 < now.length ? join(now[i], now[i + 1]) : now[i])
    rounds.push((now = next))
  }
  const last = rounds[rounds.length - 1][0]
  return { rounds, result: last.v, calls: rounds.length - 1 }
}

// ——— Eight people lay ribbons of different lengths in one line. Where does mine start?
export const cuts = [3, 1, 4, 2, 5, 1, 3, 2]
export const hear = (now: number[], k: number) => now.map((v, i) => (i >= k ? v + now[i - k] : v))
export function laid(length: number[], said: number[]) {
  // What each person has added up so far, their own ribbon included
  const sums = said.reduce(hear, length),
    start = sums.map((s, i) => s - length[i]),
    right = length.map((_, i) => length.slice(0, i).reduce((a, b) => a + b, 0))
  return { sums, start, right, wrong: start.filter((s, i) => s !== right[i]).length }
}

// ——— Keep the good stones and close the gaps
export const scratches = [12, 71, 33, 8, 90, 45, 21, 64, 5, 58, 77, 30, 17, 83, 41, 26]
export function keep(limit: number) {
  const good = scratches.map((s) => (s <= limit ? 1 : 0))
  let n = 0
  const place = good.map((g) => ((n += g), n - g)),
    list = scratches.filter((_, i) => good[i])
  return { good, place, list, kept: n }
}

// ——— A plate of metal: everybody looks at four neighbors and moves a bit toward them
export const plate = { wide: 24, high: 12 }
export function warm(): number[] {
  const { wide, high } = plate
  return Array.from({ length: wide * high }, (_, i) => {
    const x = i % wide,
      y = Math.floor(i / wide)
    return Math.abs(x - 6) < 2 && Math.abs(y - 6) < 2 ? 100 : 0
  })
}
export function spread(now: number[], much: number, two: boolean) {
  const { wide, high } = plate,
    next = two ? [...now] : now.slice(),
    read = two ? now : next
  for (let i = 0; i < now.length; i++) {
    const x = i % wide,
      y = Math.floor(i / wide),
      at = (a: number, b: number) =>
        read[Math.min(high - 1, Math.max(0, b)) * wide + Math.min(wide - 1, Math.max(0, a))]
    next[i] = read[i] + much * (at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1) - 4 * read[i])
  }
  return next.map((v) => Math.max(-1e6, Math.min(1e6, v)))
}
export const heat = (n: number[]) => ({
  most: Math.max(...n),
  least: Math.min(...n),
  // The spot starts in column 6. How different are its left and its right half?
  lean:
    n.reduce((s, v, i) => {
      const d = (i % plate.wide) - 6
      return d > 0 && d < 6 ? s + Math.abs(v - n[i - 2 * d]) : s
    }, 0) /
    Math.max(
      1e-9,
      n.reduce((s, v) => s + Math.abs(v), 0),
    ),
})

// ——— A net of comparisons for eight stones. Which of them aren’t needed?
export const net: [number, number][][] = [
  [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
  ],
  [
    [0, 2],
    [1, 3],
    [4, 6],
    [5, 7],
  ],
  [
    [1, 2],
    [5, 6],
    [0, 3],
    [4, 7],
  ],
  [
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ],
  [
    [2, 4],
    [3, 5],
  ],
  [
    [1, 2],
    [3, 4],
    [5, 6],
    [0, 7],
  ],
]
export const joints = net.flatMap((col, c) => col.map(([a, b]) => ({ c, a, b, key: `${c}:${a}-${b}` })))
export function sorted(start: number[], off: Set<string>) {
  let now = [...start]
  const steps = [now]
  net.forEach((col, c) => {
    now = [...now]
    for (const [a, b] of col)
      if (!off.has(`${c}:${a}-${b}`) && now[a] > now[b]) [now[a], now[b]] = [now[b], now[a]]
    steps.push(now)
  })
  return steps
}
// A net that sorts every row of zeros and ones sorts everything.
export function fails(off: Set<string>) {
  let n = 0
  for (let bits = 0; bits < 256; bits++) {
    const s = sorted(
        Array.from({ length: 8 }, (_, i) => (bits >> i) & 1),
        off,
      ),
      end = s[s.length - 1]
    if (end.some((v, i) => i > 0 && end[i - 1] > v)) n++
  }
  return n
}

// ——— A table with a lot of nothing in it
export const side = 12
export function filled(share: number) {
  // Always the same dice, so that more only ever adds cells
  let x = 11
  return Array.from({ length: side * side }, () => {
    x = (x * 1103515245 + 12345) % 2147483648
    return x / 2147483648 < share / 100
  })
}
export function pack(on: boolean[]) {
  const starts = [0],
    columns: number[] = []
  for (let r = 0; r < side; r++) {
    for (let c = 0; c < side; c++) if (on[r * side + c]) columns.push(c)
    starts.push(columns.length)
  }
  const rows = Array.from({ length: side }, (_, r) => starts[r + 1] - starts[r])
  return {
    starts,
    columns,
    rows,
    full: side * side * 4,
    lists: columns.length * 8 + starts.length * 4,
    // Row after row, everybody waits for the longest one.
    longest: Math.max(...rows),
    busy: columns.length / Math.max(1, Math.max(...rows) * side),
  }
}

// ——— The tunnels of the city, and a message that goes in waves
export const stations: [string, number, number][] = [
  ['Mill', 40, 40],
  ['Oak', 110, 30],
  ['Dock', 185, 42],
  ['Fair', 262, 26],
  ['Pier', 340, 44],
  ['Lane', 48, 110],
  ['Hill', 120, 98],
  ['Park', 200, 108],
  ['Gate', 275, 96],
  ['Bay', 352, 116],
  ['Moor', 36, 182],
  ['Well', 108, 170],
  ['Hall', 182, 180],
  ['Rose', 258, 168],
  ['Glen', 338, 186],
  ['West', 72, 238],
  ['Ford', 160, 240],
  ['East', 300, 238],
]
export const tunnels: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [1, 6],
  [2, 7],
  [3, 8],
  [4, 9],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 10],
  [6, 11],
  [7, 12],
  [8, 13],
  [9, 14],
  [11, 12],
  [12, 13],
  [10, 15],
  [11, 15],
  [12, 16],
  [13, 17],
  [14, 17],
]
const next = stations.map((_, i) => tunnels.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : [])))
export function waves(start: number) {
  const far = stations.map(() => -1),
    list = [[start]]
  far[start] = 0
  for (let now = [start]; now.length;) {
    const then: number[] = []
    for (const s of now)
      for (const n of next[s])
        if (far[n] < 0) {
          far[n] = far[s] + 1
          then.push(n)
        }
    if (then.length) list.push(then)
    now = then
  }
  return { far, list, waves: list.length - 1 }
}
// Questions asked in each wave: either everybody looks at all their tunnels, or only the outermost ones do
export const asked = (wave: number[], all: boolean) =>
  all ? tunnels.length * 2 : wave.reduce((n, s) => n + next[s].length, 0)

// ——— Snowflakes that must not touch. Who has to look at whom?
export const sky = { wide: 400, high: 200, flakes: 400, size: 6 }
export type Flake = { x: number; y: number; v: number }
export function snowfall(): Flake[] {
  let s = 5
  const dice = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648
  return Array.from({ length: sky.flakes }, () => ({
    x: 4 + dice() * (sky.wide - 8),
    y: dice() * sky.high,
    v: 0.6 + dice() * 1.6,
  }))
}
export const fall = (f: Flake[], t: number) =>
  f.map((k) => ({
    ...k,
    x: Math.min(sky.wide - 3, Math.max(3, k.x + Math.sin(k.y / 30 + k.v * 9 + t) * 1.1)),
    y: (k.y + k.v * 2.4) % sky.high,
  }))
const touch = (a: Flake, b: Flake) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < sky.size ** 2
// Everybody only asks the flakes in their own box and in the eight boxes around it.
export function near(f: Flake[], box: number) {
  const wide = Math.ceil(sky.wide / box),
    high = Math.ceil(sky.high / box),
    cells = new Map<number, number[]>(),
    home = f.map((k) => Math.floor(k.y / box) * wide + Math.floor(k.x / box))
  home.forEach((h, i) => cells.set(h, [...(cells.get(h) ?? []), i]))
  let checks = 0,
    found = 0,
    real = 0
  const hit = new Set<number>()
  for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) if (touch(f[i], f[j])) real++
  const around = (i: number) => {
    const list: number[] = [],
      x = home[i] % wide,
      y = Math.floor(home[i] / wide)
    for (let b = Math.max(0, y - 1); b <= Math.min(high - 1, y + 1); b++)
      for (let a = Math.max(0, x - 1); a <= Math.min(wide - 1, x + 1); a++)
        for (const j of cells.get(b * wide + a) ?? []) if (j !== i) list.push(j)
    return list
  }
  for (let i = 0; i < f.length; i++)
    for (const j of around(i)) {
      checks++
      if (touch(f[i], f[j])) {
        hit.add(i)
        if (j > i) found++
      }
    }
  return { checks, found, missed: real - found, boxes: wide * high, hit, home, wide, around }
}
