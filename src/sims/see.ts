import { dice } from './goal.ts'

// A drawing of 16 × 12 pixels, and a small window of nine numbers that slides over it
export const sheet = { wide: 16, high: 12 }
export const drawings = {
  house: `
................
.......##.......
......####......
.....######.....
....########....
...##########...
....########....
....#..##..#....
....#..##..#....
....########....
....########....
................`,
  letter: `
................
...#........#...
...##.......#...
...#.#......#...
...#..#.....#...
...#...#....#...
...#....#...#...
...#.....#..#...
...#......#.#...
...#.......##...
...#........#...
................`,
  stripes: `
................
..############..
................
..############..
................
..#..#..#..#..#.
..#..#..#..#..#.
..#..#..#..#..#.
..#..#..#..#..#.
..#..#..#..#..#.
................
................`,
}
export type Drawing = keyof typeof drawings
export const pixels = (d: Drawing) => [...drawings[d].replace(/\n/g, '')].map((c) => +(c === '#'))
export const windows = {
  same: [0, 0, 0, 0, 1, 0, 0, 0, 0],
  blur: [1, 1, 1, 1, 1, 1, 1, 1, 1],
  upright: [-1, 1, 0, -1, 1, 0, -1, 1, 0],
  flat: [-1, -1, -1, 1, 1, 1, 0, 0, 0],
  outline: [-1, -1, -1, -1, 8, -1, -1, -1, -1],
}
export type Window = keyof typeof windows
// The nine pixels around a place. Outside of the drawing, everything is empty.
export const under = (img: number[], x: number, y: number) =>
  [-1, 0, 1].flatMap((dy) =>
    [-1, 0, 1].map((dx) =>
      x + dx < 0 || y + dy < 0 || x + dx >= sheet.wide || y + dy >= sheet.high
        ? 0
        : img[(y + dy) * sheet.wide + x + dx],
    ),
  )
export const total = (img: number[], w: number[], x: number, y: number) =>
  under(img, x, y).reduce((s, p, i) => s + p * w[i], 0)
export const slideOver = (img: number[], w: number[]) =>
  img.map((_, i) => total(img, w, i % sheet.wide, Math.floor(i / sheet.wide)))

// A tiny reader for four digits. It's one layer of weights, trained on shaky copies of these shapes.
export const side = 8
const shapes: Record<string, string> = {
  1: [
    '........',
    '...##...',
    '..###...',
    '...##...',
    '...##...',
    '...##...',
    '..####..',
    '........',
  ].join(''),
  3: [
    '........',
    '..####..',
    '.....##.',
    '...###..',
    '.....##.',
    '.....##.',
    '..####..',
    '........',
  ].join(''),
  7: [
    '........',
    '.######.',
    '.....##.',
    '....##..',
    '...##...',
    '..##....',
    '..##....',
    '........',
  ].join(''),
  8: [
    '........',
    '..####..',
    '.##..##.',
    '..####..',
    '.##..##.',
    '.##..##.',
    '..####..',
    '........',
  ].join(''),
}
export const digits = Object.keys(shapes)
export const shape = (d: string) => [...shapes[d]].map((c) => (c === '#' ? 0.85 : 0.1))
const move = (img: number[], dx: number, dy: number) =>
  img.map((_, i) => {
    const x = (i % side) - dx,
      y = Math.floor(i / side) - dy
    return x < 0 || y < 0 || x >= side || y >= side ? 0.1 : img[y * side + x]
  })
const softmax = (v: number[]) => {
  const top = Math.max(...v),
    e = v.map((x) => Math.exp(x - top)),
    all = e.reduce((a, b) => a + b, 0)
  return e.map((x) => x / all)
}
export type Reader = number[][]
export function train(noise: number, seed = 2): Reader {
  const roll = dice(seed)
  const w = digits.map(() => Array(side * side + 1).fill(0) as number[])
  for (let round = 0; round < 60; round++)
    digits.forEach((d, right) => {
      const [dx, dy] = [1, 1].map(() => Math.floor(roll() * 3) - 1)
      const x = move(shape(d), dx, dy).map((v) => v + (roll() - 0.5) * noise)
      const p = says(w, x)
      w.forEach((row, k) => {
        const e = 0.12 * (+(k === right) - p[k])
        x.forEach((v, i) => (row[i] += e * v))
        row[side * side] += e
      })
    })
  return w
}
export const says = (w: Reader, x: number[]) =>
  softmax(w.map((row) => x.reduce((s, v, i) => s + v * row[i], row[side * side])))
// Which way each pixel would have to go so that `to` gains on everything else
export function push(w: Reader, x: number[], to: number) {
  const p = says(w, x)
  return x.map((_, i) => w[to][i] - w.reduce((s, row, k) => s + p[k] * row[i], 0))
}
export const nudge = (x: number[], way: number[], by: number) =>
  x.map((v, i) => Math.min(1, Math.max(0, v + by * Math.sign(way[i]))))
export const rattle = (x: number[], by: number, seed: number) => {
  const roll = dice(seed)
  return x.map((v) => Math.min(1, Math.max(0, v + by * (roll() < 0.5 ? -1 : 1))))
}

// Two groups of 100 people who want a loan. In both, a score of 70 means that 70% pay it back.
export const scores = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
export const crowds = [
  [1, 2, 4, 7, 12, 17, 21, 19, 12, 5],
  [5, 11, 16, 19, 18, 13, 9, 5, 3, 1],
]
export type Result = { given: number; right: number; wrong: number; good: number; profit: number }
export const lend = (group: number, bar: number): Result => {
  const sum = (f: (n: number, s: number) => number) =>
    crowds[group].reduce((t, n, i) => t + f(n, scores[i]), 0)
  const paid = (n: number, s: number) => (n * s) / 100
  const given = sum((n, s) => (s >= bar ? n : 0)),
    right = sum((n, s) => (s >= bar ? paid(n, s) : 0))
  return {
    given,
    right,
    wrong: given - right,
    good: sum(paid),
    // $300 of interest from everyone who pays, and $700 lost with everyone who doesn't
    profit: 300 * right - 700 * (given - right),
  }
}
