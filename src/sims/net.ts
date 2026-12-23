import { bell, dice } from './goal.ts'

// A small fully connected network that really trains, with connections that can be cut.
export type Act = 'tanh' | 'relu' | 'sigmoid' | 'none'
export type Cloud = 'halves' | 'xor' | 'circle' | 'moons' | 'noisy'
export type Point = { x: number; y: number; c: number }
export type Net = { sizes: number[]; w: number[][][]; b: number[][]; cut: boolean[][][]; act: Act }
export const inputs = ['x', 'y', 'x²', 'y²', 'x·y'] as const
export const feed = (x: number, y: number, on: number[]) => on.map((i) => [x, y, x * x, y * y, x * y][i])
export function cloud(kind: Cloud, n = 120): Point[] {
  const roll = dice(7)
  return Array.from({ length: n }, (_, i) => {
    let x = roll() * 2 - 1,
      y = roll() * 2 - 1
    if (kind === 'halves') {
      // Keep a gap around the border between the classes.
      const d = x + y
      if (Math.abs(d) < 0.16) x += d < 0 ? -0.18 : 0.18
      return { x, y, c: +(x + y > 0) }
    }
    if (kind === 'xor') {
      x += Math.sign(x) * 0.08
      y += Math.sign(y) * 0.08
      return { x: x * 0.92, y: y * 0.92, c: +(x * y > 0) }
    }
    const t = roll() * Math.PI * (kind === 'moons' ? 1 : 2)
    if (kind === 'moons') {
      const up = i % 2
      const a = Math.cos(t) * 0.55 + (up ? -0.22 : 0.22),
        b = (up ? Math.sin(t) : -Math.sin(t)) * 0.7 + (up ? -0.18 : 0.18)
      return { x: a + bell(roll) * 0.06, y: b + bell(roll) * 0.06, c: up }
    }
    const inner = i % 2,
      r = inner ? roll() * 0.42 : 0.66 + roll() * 0.3
    const wrong = kind === 'noisy' && roll() < 0.12
    return { x: Math.cos(t) * r, y: Math.sin(t) * r, c: wrong ? 1 - inner : inner }
  })
}
export function make(sizes: number[], act: Act, seed = 3): Net {
  const roll = dice(seed)
  const w = sizes
    .slice(1)
    .map((n, l) =>
      Array.from({ length: n }, () =>
        Array.from({ length: sizes[l] }, () => +((bell(roll) * 1.2) / Math.sqrt(sizes[l])).toFixed(3)),
      ),
    )
  return {
    sizes,
    act,
    w,
    b: sizes.slice(1).map((n) => Array(n).fill(0)),
    cut: w.map((l) => l.map((r) => r.map(() => false))),
  }
}
const squash = (x: number) => 1 / (1 + Math.exp(-Math.max(-40, Math.min(40, x))))
const bend = (x: number, a: Act) =>
  a === 'tanh' ? Math.tanh(x) : a === 'relu' ? Math.max(0, x) : a === 'sigmoid' ? squash(x) : x
// The slope of the activation, from its output.
const slope = (y: number, a: Act) =>
  a === 'tanh' ? 1 - y * y : a === 'relu' ? +(y > 0) : a === 'sigmoid' ? y * (1 - y) : 1
export function run(net: Net, x: number[]) {
  const all = [x]
  net.w.forEach((layer, l) => {
    const from = all[l],
      last = l === net.w.length - 1
    all.push(
      layer.map((row, j) => {
        let s = net.b[l][j]
        for (let i = 0; i < row.length; i++) if (!net.cut[l][j][i]) s += row[i] * from[i]
        return last ? squash(s) : bend(s, net.act)
      }),
    )
  })
  return all
}
export function train(net: Net, xs: number[][], ys: number[], rate: number, epochs = 1): Net {
  const next: Net = { ...net, w: net.w.map((l) => l.map((r) => [...r])), b: net.b.map((r) => [...r]) }
  const size = 10
  for (let e = 0; e < epochs; e++)
    for (let start = 0; start < xs.length; start += size) {
      const gw = next.w.map((l) => l.map((r) => r.map(() => 0))),
        gb = next.b.map((r) => r.map(() => 0))
      const end = Math.min(xs.length, start + size)
      for (let k = start; k < end; k++) {
        const a = run(next, xs[k])
        let d = [a[a.length - 1][0] - ys[k]]
        for (let l = next.w.length - 1; l >= 0; l--) {
          const back = a[l].map(() => 0)
          next.w[l].forEach((row, j) => {
            gb[l][j] += d[j]
            for (let i = 0; i < row.length; i++) {
              if (next.cut[l][j][i]) continue
              gw[l][j][i] += d[j] * a[l][i]
              back[i] += d[j] * row[i]
            }
          })
          if (l) d = back.map((s, i) => s * slope(a[l][i], next.act))
        }
      }
      const pace = rate / (end - start),
        keep = (x: number) => Math.max(-12, Math.min(12, x))
      next.w.forEach((l, i) =>
        l.forEach((r, j) => r.forEach((x, k) => (r[k] = keep(x - pace * gw[i][j][k])))),
      )
      next.b.forEach((r, i) => r.forEach((x, j) => (r[j] = keep(x - pace * gb[i][j]))))
    }
  return next
}
export function score(net: Net, xs: number[][], ys: number[]) {
  let loss = 0,
    right = 0
  xs.forEach((x, k) => {
    const p = run(net, x).at(-1)![0]
    loss -= Math.log(Math.max(1e-7, ys[k] ? p : 1 - p))
    if (+(p > 0.5) === ys[k]) right++
  })
  return { loss: loss / xs.length, accuracy: Math.round((100 * right) / xs.length) }
}
// Change the shape and keep the weights that still have a place.
export function reshape(net: Net, sizes: number[], act = net.act): Net {
  const fresh = make(sizes, act)
  const same = sizes.length === net.sizes.length
  if (same)
    fresh.w.forEach((l, i) =>
      l.forEach((r, j) =>
        r.forEach((_, k) => {
          if (net.w[i][j]?.[k] === undefined) return
          r[k] = net.w[i][j][k]
          fresh.cut[i][j][k] = net.cut[i][j][k]
        }),
      ),
    )
  if (same) fresh.b.forEach((r, i) => r.forEach((_, j) => (r[j] = net.b[i][j] ?? 0)))
  return fresh
}
export const weights = (net: Net) =>
  net.w.flat(2).length + net.b.flat().length - net.cut.flat(2).filter(Boolean).length
