import { bell, dice } from './goal.ts'

// Landscapes from -3 to 3, with a height at every place.
export const lands = {
  bowl: (x: number, y: number) => (x * x + y * y) / 4,
  valley: (x: number, y: number) => 0.05 * x * x + 1.1 * y * y,
  // Two valleys, and the one on the right is deeper.
  two: (x: number, y: number) =>
    2.4 -
    2.2 * Math.exp(-((x - 1.4) ** 2 + (y - 0.6) ** 2) / 0.9) -
    1.3 * Math.exp(-((x + 1.5) ** 2 + (y + 0.7) ** 2) / 0.9) +
    0.09 * (x * x + y * y),
}
export type Land = keyof typeof lands
export function slopeAt(land: Land, x: number, y: number) {
  const f = lands[land],
    h = 1e-4
  return [(f(x + h, y) - f(x - h, y)) / (2 * h), (f(x, y + h) - f(x, y - h)) / (2 * h)]
}
export type Ball = { x: number; y: number; vx: number; vy: number }
export function roll(land: Land, b: Ball, rate: number, push: number, jolt: number[] = [0, 0]): Ball {
  const [gx, gy] = slopeAt(land, b.x, b.y)
  const vx = push * b.vx - rate * (gx + jolt[0]),
    vy = push * b.vy - rate * (gy + jolt[1])
  return { x: b.x + vx, y: b.y + vy, vx, vy }
}

// Least squares for a polynomial, with x scaled to -1 to 1 and an optional penalty.
export function solve(a: number[][], b: number[]) {
  const n = b.length,
    m = a.map((r, i) => [...r, b[i]])
  for (let i = 0; i < n; i++) {
    let p = i
    for (let j = i + 1; j < n; j++) if (Math.abs(m[j][i]) > Math.abs(m[p][i])) p = j
    ;[m[i], m[p]] = [m[p], m[i]]
    if (Math.abs(m[i][i]) < 1e-12) m[i][i] = 1e-12
    for (let j = i + 1; j < n; j++) {
      const f = m[j][i] / m[i][i]
      for (let k = i; k <= n; k++) m[j][k] -= f * m[i][k]
    }
  }
  const x = Array(n).fill(0)
  for (let i = n - 1; i >= 0; i--)
    x[i] = (m[i][n] - x.reduce((s, v, k) => (k > i ? s + m[i][k] * v : s), 0)) / m[i][i]
  return x as number[]
}
export type Dot = { x: number; y: number }
const near = (x: number) => x / 5 - 1
// Chebyshev polynomials keep high degrees stable.
const powers = (x: number, d: number) => {
  const t = [1, near(x)]
  for (let i = 2; i <= d; i++) t.push(2 * near(x) * t[i - 1] - t[i - 2])
  return t.slice(0, d + 1)
}
export function fitCurve(
  dots: Dot[],
  degree: number,
  penalty = 0,
  loss: 'square' | 'absolute' = 'square',
) {
  const n = degree + 1
  let pull = dots.map(() => 1),
    w: number[] = Array(n).fill(0)
  for (let round = 0; round < (loss === 'absolute' ? 60 : 1); round++) {
    const a = Array.from({ length: n }, () => Array(n).fill(0) as number[]),
      b = Array(n).fill(0) as number[]
    dots.forEach((d, k) => {
      const p = powers(d.x, degree)
      p.forEach((u, i) => {
        b[i] += pull[k] * u * d.y
        p.forEach((v, j) => (a[i][j] += pull[k] * u * v))
      })
    })
    // The first number is the height of the curve, and it isn’t punished.
    a.forEach((r, i) => (r[i] += (i ? penalty * i : 0) + 1e-9))
    w = solve(a, b)
    // Absolute loss: repeat with less pull from the points that are far away.
    if (loss === 'absolute') pull = dots.map((d) => 1 / Math.max(1e-4, Math.abs(d.y - curveAt(w, d.x))))
  }
  return w
}
export const curveAt = (w: number[], x: number) =>
  powers(x, w.length - 1).reduce((s, p, i) => s + p * w[i], 0)
export const meanError = (
  dots: Dot[],
  f: (x: number) => number,
  loss: 'square' | 'absolute' = 'square',
) =>
  dots.length
    ? dots.reduce((s, d) => s + (loss === 'square' ? (d.y - f(d.x)) ** 2 : Math.abs(d.y - f(d.x))), 0) /
      dots.length
    : 0

export type Tagged = Dot & { c: number }
export function blobs(seed: number, spots: number[][], each: number, wide: number): Tagged[] {
  const go = dice(seed)
  return spots.flatMap(([x, y], c) =>
    Array.from({ length: each }, () => ({
      x: Math.max(0.3, Math.min(9.7, x + bell(go) * wide)),
      y: Math.max(0.3, Math.min(9.7, y + bell(go) * wide)),
      c,
    })),
  )
}
const far = (a: Dot, b: Dot, stretch = 1) => ((a.x - b.x) * stretch) ** 2 + (a.y - b.y) ** 2
export const nearest = (p: Dot, centers: Dot[]) =>
  centers.reduce((best, c, i) => (far(p, c) < far(p, centers[best]) ? i : best), 0)
export const neighbors = (p: Dot, dots: Tagged[], k: number, stretch = 1) =>
  dots
    .map((d, i) => [far(p, d, stretch), i])
    .sort((a, b) => a[0] - b[0])
    .slice(0, k)
    .map((d) => d[1])
export function recenter(dots: Dot[], owner: number[], centers: Dot[]) {
  return centers.map((c, i) => {
    const mine = dots.filter((_, k) => owner[k] === i)
    if (!mine.length) return c
    return {
      x: mine.reduce((s, d) => s + d.x, 0) / mine.length,
      y: mine.reduce((s, d) => s + d.y, 0) / mine.length,
    }
  })
}
export const spread = (dots: Dot[], owner: number[], centers: Dot[]) =>
  dots.reduce((s, d, i) => s + far(d, centers[owner[i]]), 0)

// A box of the map, and the cut that splits it once it has one.
export type Box = { x0: number; x1: number; y0: number; y1: number }
export const within = (d: Dot, b: Box) => d.x >= b.x0 && d.x < b.x1 && d.y >= b.y0 && d.y < b.y1
export function gini(dots: Tagged[]) {
  if (!dots.length) return 0
  const p = dots.filter((d) => d.c).length / dots.length
  return 2 * p * (1 - p)
}
export const split = (b: Box, axis: 'x' | 'y', at: number): Box[] =>
  axis === 'x'
    ? [
        { ...b, x1: at },
        { ...b, x0: at },
      ]
    : [
        { ...b, y1: at },
        { ...b, y0: at },
      ]
// The weighted impurity of both sides after a cut.
export function after(dots: Tagged[], b: Box, axis: 'x' | 'y', at: number) {
  const mine = dots.filter((d) => within(d, b))
  return split(b, axis, at).reduce((s, half) => {
    const d = mine.filter((p) => within(p, half))
    return s + (gini(d) * d.length) / Math.max(1, mine.length)
  }, 0)
}
export function bestCut(dots: Tagged[], b: Box) {
  let best: { axis: 'x' | 'y'; at: number; left: number } | undefined
  for (const axis of ['x', 'y'] as const) {
    const [low, high] = axis === 'x' ? [b.x0, b.x1] : [b.y0, b.y1]
    for (let k = Math.ceil(low * 5) + 1; k < high * 5; k++) {
      const left = after(dots, b, axis, k / 5)
      if (!best || left < best.left - 1e-9) best = { axis, at: k / 5, left }
    }
  }
  return best && best.left < gini(dots.filter((d) => within(d, b))) - 1e-9 ? best : undefined
}
export function correct(dots: Tagged[], train: Tagged[], boxes: Box[]) {
  const say = boxes.map((b) => {
    const mine = train.filter((d) => within(d, b))
    return +(mine.filter((d) => d.c).length * 2 > mine.length)
  })
  return Math.round(
    (100 * dots.filter((d) => say[boxes.findIndex((b) => within(d, b))] === d.c).length) / dots.length,
  )
}

// Scores of two piles: 100 cases, of which some are the ones to find.
export function scores(gap: number, positives: number) {
  const go = dice(11)
  return Array.from({ length: 100 }, (_, i) => {
    const yes = i < positives
    return { v: Math.max(1, Math.min(99, 50 + (yes ? gap : -gap) / 2 + bell(go) * 13)), yes }
  })
}
export function judge(list: { v: number; yes: boolean }[], cut: number) {
  const hit = list.filter((s) => s.yes && s.v >= cut).length,
    misses = list.filter((s) => s.yes).length - hit,
    alarms = list.filter((s) => !s.yes && s.v >= cut).length,
    quiet = list.length - hit - misses - alarms
  const precision = hit + alarms ? hit / (hit + alarms) : 0,
    recall = hit + misses ? hit / (hit + misses) : 0
  return {
    hit,
    misses,
    alarms,
    quiet,
    precision,
    recall,
    f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0,
    accuracy: (hit + quiet) / list.length,
  }
}
export function slanted(n = 34) {
  const go = dice(5)
  return Array.from({ length: n }, () => {
    const a = bell(go) * 2.1,
      b = bell(go) * 0.55,
      t = (32 * Math.PI) / 180
    return { x: a * Math.cos(t) - b * Math.sin(t), y: a * Math.sin(t) + b * Math.cos(t) }
  })
}
// The share of the spread that a line at this angle keeps.
export function kept(dots: Dot[], degrees: number) {
  const mx = dots.reduce((s, d) => s + d.x, 0) / dots.length,
    my = dots.reduce((s, d) => s + d.y, 0) / dots.length,
    t = (degrees * Math.PI) / 180
  const along = dots.reduce((s, d) => s + ((d.x - mx) * Math.cos(t) + (d.y - my) * Math.sin(t)) ** 2, 0)
  return along / dots.reduce((s, d) => s + (d.x - mx) ** 2 + (d.y - my) ** 2, 0)
}
