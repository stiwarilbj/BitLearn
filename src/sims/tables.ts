import { lay } from '../run/gpu/pictures.ts'

// The numbers behind the simulators of “Matrices, Everywhere”

// ——— Four numbers move every stone of a fish
export type Four = [number, number, number, number]
export const small = { wide: 24, high: 15 }
export const fish = () => {
  const cells = lay('fish', small.wide, small.high)
  return cells.map((c, i) => ({
    c,
    x: (i % small.wide) - 11.5,
    y: Math.floor(i / small.wide) - 7,
  }))
}
export const moved = ([a, b, c, d]: Four, x: number, y: number) => [a * x + b * y, c * x + d * y]
// How close the four numbers come to a wish
export const apart = (m: Four, wish: Four) => Math.max(...m.map((v, i) => Math.abs(v - wish[i])))

// ——— Two tables of 12 by 12 fields, a shelf with room for some of them, and tiles
export const size = 12
export function tiles(tile: number, shelf: number) {
  const need = 3 * tile * tile,
    fits = need <= shelf,
    n = size / tile,
    // Every pair of tiles has to be fetched. What doesn’t fit on the shelf is fetched for every single sum.
    fetch = (fits ? 2 * n * n * n * tile * tile : 2 * size ** 3) + size * size
  return { need, fits, fetch, sums: size ** 3 }
}

// ——— A field of small machines. The numbers move one step in every beat
export const left = [
  [2, 1, 3, 1],
  [1, 4, 1, 2],
  [3, 2, 2, 1],
  [1, 1, 2, 3],
]
export const above = [
  [1, 2, 1, 3],
  [3, 1, 2, 1],
  [2, 2, 1, 1],
  [1, 3, 2, 2],
]
export type Machine = { a?: number; b?: number; sum: number }
export function beat(n: number, t: number) {
  // What’s in each machine after t beats
  const cells: Machine[][] = Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => {
      let sum = 0
      for (let k = 0; k < n; k++) if (k + r + c < t) sum += left[r][k] * above[k][c]
      const k = t - 1 - r - c,
        here = k >= 0 && k < n
      return { a: here ? left[r][k] : undefined, b: here ? above[k][c] : undefined, sum }
    }),
  )
  return { cells, busy: cells.flat().filter((x) => x.a !== undefined).length, beats: 3 * n - 2 }
}

// ——— Three lists of 25 numbers, and a drawing with 25 fields
export const shapes = {
  plus: ['..#..', '..#..', '#####', '..#..', '..#..'],
  ring: ['.###.', '#...#', '#...#', '#...#', '.###.'],
  cross: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
}
export type Shape = keyof typeof shapes
export const shapeNames: Record<Shape, string> = { plus: 'Plus', ring: 'Ring', cross: 'Cross' }
// A field that belongs to the shape counts 1. A field that doesn’t belong counts against it.
export const weights = Object.fromEntries(
  Object.entries(shapes).map(([k, rows]) => [k, [...rows.join('')].map((c) => (c === '#' ? 1 : -0.5))]),
) as Record<Shape, number[]>
export function scores(drawn: boolean[]) {
  const all = (Object.keys(shapes) as Shape[])
      .map((k) => ({ k, score: weights[k].reduce((n, w, i) => n + (drawn[i] ? w : 0), 0) }))
      .sort((a, b) => b.score - a.score),
    list = Object.fromEntries(all.map((x) => [x.k, x.score])) as Record<Shape, number>
  return { list, first: all[0].k, lead: all[0].score - all[1].score }
}

// ——— What has to fit into the memory of a card
export const halls = { gaming: 24, hall: 80, large: 192 }
export type Hall = keyof typeof halls
export type Plan = {
  billions: number
  bits: number
  train: boolean
  addon: boolean
  again: boolean
  words: number
}
export function memory(p: Plan, hall: Hall) {
  const { billions: b } = p,
    learn = p.addon ? b * 0.01 : b,
    // Remembering what every layer put out takes most of the rest.
    notes = p.train
      ? (p.words / 1000) * Math.sqrt(b) * 4 * (p.again ? 0.25 : 1)
      : (p.words / 1000) * b * 0.018,
    rows = [
      { key: 'weights', name: 'The weights', gb: (b * p.bits) / 8 },
      ...(p.train
        ? [
            { key: 'grads', name: 'Which way to change them', gb: (learn * Math.max(16, p.bits)) / 8 },
            { key: 'adam', name: 'The optimizer’s two notes for each', gb: learn * 8 },
            { key: 'notes', name: 'What each layer has put out', gb: notes },
          ]
        : [{ key: 'notes', name: 'What was said so far', gb: notes }]),
    ],
    total = rows.reduce((n, r) => n + r.gb, 0)
  return { rows, total, room: halls[hall], fits: total <= halls[hall] }
}

// ——— Learn with 16 bits: a weight goes from 1 to 1.05 in tiny steps
const half = (v: number) => {
  if (!v) return 0
  const e = Math.max(-14, Math.floor(Math.log2(Math.abs(v)))),
    step = 2 ** (e - 10),
    r = Math.round(v / step) * step
  return Math.abs(r) > 65504 ? Math.sign(r) * Infinity : r
}
export function learn(copy: boolean, scale: number, steps = 400) {
  const wish = 1.05
  let exact = 1,
    weight = 1,
    lost = 0,
    burst = 0
  const path = [weight]
  for (let i = 0; i < steps; i++) {
    // The slope is tiny, and it gets smaller the closer we are.
    const slope = (weight - wish) * 4e-7 - 1e-9,
      seen = half(slope * scale)
    if (!seen) lost++
    // Other slopes in the same model are far larger, and those burst first.
    if (!Number.isFinite(seen) || Math.abs(slope * scale * 2e8) > 65504) {
      burst++
      path.push(weight)
      continue
    }
    const step = (seen / scale) * 2.2e4
    if (copy) {
      exact -= step
      weight = half(exact)
    } else weight = half(weight - step)
    path.push(weight)
  }
  return { path, weight, lost: lost / steps, burst: burst / steps, off: Math.abs(weight - wish) / 0.05 }
}

// ——— A bus for questions: the first passenger waits for the others
export function bus(seats: number, wait: number, rate: number) {
  // Every ride takes 20 ms, and half a millisecond more for each question.
  const full = (seats / rate) * 1000,
    leaves = Math.min(wait, full),
    aboard = Math.max(1, Math.min(seats, Math.round((rate * leaves) / 1000))),
    ride = 20 + aboard * 0.5,
    most = (aboard / ride) * 1000,
    keeps = most >= rate
  return { aboard, ride, leaves, most, keeps, slowest: keeps ? leaves + ride + ride / 2 : Infinity }
}

// ——— A hall that answers chats: each answer has a different length
export const lengths = [3, 9, 4, 14, 5, 2, 11, 6, 3, 8, 16, 4, 5, 7, 2, 12, 6, 3, 9, 5, 4, 10, 3, 7]
export function chats(flow: boolean, pages: boolean, cards: number) {
  // Room for 48 pages per card. Without pages, everybody gets room for the longest answer.
  const slots = Math.max(1, Math.floor((48 * cards) / (pages ? 8 : 16))),
    rows = Array.from(
      { length: slots },
      () => [] as { from: number; to: number; who: number; idle?: boolean }[],
    ),
    free = Array(slots).fill(0) as number[],
    begin: number[] = []
  if (flow)
    lengths.forEach((n, who) => {
      const r = free.indexOf(Math.min(...free)),
        from = Math.max(free[r], who * 0.4)
      rows[r].push({ from, to: from + n, who })
      begin.push(from - who * 0.4)
      free[r] = from + n
    })
  else {
    let t = 0
    for (let i = 0; i < lengths.length; i += slots) {
      const group = lengths.slice(i, i + slots),
        from = Math.max(t, (i + group.length - 1) * 0.4),
        end = from + Math.max(...group)
      group.forEach((n, k) => {
        rows[k].push({ from, to: from + n, who: i + k })
        if (from + n < end) rows[k].push({ from: from + n, to: end, who: i + k, idle: true })
        begin.push(from - (i + k) * 0.4)
      })
      t = end
    }
  }
  const end = Math.max(...rows.flat().map((b) => b.to)),
    words = lengths.reduce((a, b) => a + b, 0)
  return {
    slots,
    rows,
    end,
    wait: Math.max(...begin),
    mean: begin.reduce((a, b) => a + b, 0) / begin.length,
    busy: words / (slots * end),
  }
}
