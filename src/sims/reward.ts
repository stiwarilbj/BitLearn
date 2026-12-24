import { dice, reseed } from './goal.ts'

// A small world of squares. Gold and pits end the walk, and every step costs a little.
export type Cell = '.' | '#' | 'G' | 'X' | 'c'
export const span = { wide: 6, high: 4 }
export const plots = {
  // A short way along the pits and a longer one that's safe
  cliff: ['......', '.####.', '......', '.#XXXG'],
  rooms: ['...#.G', '.#.#..', '.#...#', '...#.X'],
  // The coin gives a point each time and comes back.
  coin: ['......', '.##.#.', '..c.#.', '....#G'],
}
export type Plot = keyof typeof plots
export const start = 18
export const cellsOf = (p: Plot) => [...plots[p].join('')] as Cell[]
export const arrows = ['→', '↓', '←', '↑']
const go = (cells: Cell[], i: number, d: number) => {
  const x = i % span.wide,
    to = i + [1, span.wide, -1, -span.wide][d]
  if ((d === 0 && x === span.wide - 1) || (d === 2 && !x) || to < 0 || to >= cells.length) return i
  return cells[to] === '#' ? i : to
}
export const ends = (c: Cell) => c === 'G' || c === 'X'
export type Terms = { slip: number; later: number; price: number }
const gold = 100
const pay = (c: Cell, price: number) =>
  (c === 'G' ? gold : c === 'X' ? -gold : c === 'c' ? 6 : 0) - price
// What each direction is worth if the squares around are worth `v`. Slipping goes to one side.
export function choices(cells: Cell[], v: number[], i: number, t: Terms) {
  return [0, 1, 2, 3].map((d) =>
    (
      [
        [d, 1 - t.slip],
        [(d + 1) % 4, t.slip / 2],
        [(d + 3) % 4, t.slip / 2],
      ] as const
    ).reduce((sum, [k, p]) => {
      if (!p) return sum
      const to = go(cells, i, k)
      return sum + p * (pay(cells[to], t.price) + (ends(cells[to]) ? 0 : t.later * v[to]))
    }, 0),
  )
}
export const sweep = (cells: Cell[], v: number[], t: Terms) =>
  v.map((_, i) => (cells[i] === '#' || ends(cells[i]) ? 0 : Math.max(...choices(cells, v, i, t))))
export function settle(cells: Cell[], v: number[], t: Terms) {
  let rounds = 0
  for (; rounds < 500; rounds++) {
    const next = sweep(cells, v, t),
      change = Math.max(...next.map((x, i) => Math.abs(x - v[i])))
    if (change < 0.05) break
    v = next
  }
  return { v, rounds }
}
export const policy = (cells: Cell[], v: number[], t: Terms) =>
  cells.map((c, i) => {
    if (c === '#' || ends(c)) return -1
    const q = choices(cells, v, i, t)
    return q.indexOf(Math.max(...q))
  })
// Where the arrows lead if nothing goes wrong
export function walk(cells: Cell[], way: number[], from = start) {
  const path = [from]
  while (path.length < 40 && !ends(cells[path.at(-1)!])) {
    const to = go(cells, path.at(-1)!, way[path.at(-1)!])
    if (path.includes(to)) return { path, home: false }
    path.push(to)
  }
  return { path, home: cells[path.at(-1)!] === 'G' }
}
export const besidePit = (cells: Cell[], path: number[]) =>
  path.filter((i) => [0, 1, 2, 3].some((d) => cells[go(cells, i, d)] === 'X')).length

// Learning by trying: the table starts at zero, and every step changes one number in it.
export type Pupil = {
  q: number[][]
  rounds: number
  // Points per round, and whether it reached the gold
  log: { won: number; home: boolean; steps: number }[]
  last: number[]
  seed: number
}
export const pupil = (): Pupil => ({
  q: Array.from({ length: span.wide * span.high }, () => [0, 0, 0, 0]),
  rounds: 0,
  log: [],
  last: [],
  seed: 3,
})
export function practice(p: Pupil, cells: Cell[], t: Terms, explore: number, rate: number): Pupil {
  const roll = dice(p.seed),
    q = p.q.map((r) => [...r])
  let at = start,
    won = 0,
    home = false
  const last = [at]
  for (let k = 0; k < 60; k++) {
    const best = Math.max(...q[at]),
      ties = [0, 1, 2, 3].filter((d) => q[at][d] === best)
    const d = roll() < explore ? Math.floor(roll() * 4) : ties[Math.floor(roll() * ties.length)]
    const r = roll(),
      real = r < t.slip / 2 ? (d + 1) % 4 : r < t.slip ? (d + 3) % 4 : d
    const to = go(cells, at, real),
      points = pay(cells[to], t.price)
    won += points
    q[at][d] += rate * (points + (ends(cells[to]) ? 0 : t.later * Math.max(...q[to])) - q[at][d])
    at = to
    last.push(at)
    if (ends(cells[at])) {
      home = cells[at] === 'G'
      break
    }
  }
  return {
    q,
    rounds: p.rounds + 1,
    log: [...p.log, { won: Math.round(won), home, steps: last.length - 1 }],
    last,
    seed: reseed(p.seed),
  }
}

// Four slot machines that pay one coin with different chances
export const pays = [0.35, 0.5, 0.2, 0.7]
export type Style = 'hand' | 'first' | 'favorite' | 'some' | 'curious'
export type Slots = { pulls: number[]; wins: number[]; missed: number; log: number[]; seed: number }
export const slots = (seed = 6): Slots => ({
  pulls: [0, 0, 0, 0],
  wins: [0, 0, 0, 0],
  missed: 0,
  log: [],
  seed,
})
export const pulled = (s: Slots) => s.pulls.reduce((a, b) => a + b, 0)
export function pull(s: Slots, i: number, chances = pays): Slots {
  const roll = dice(s.seed)
  roll()
  const won = roll() < chances[i]
  const add = (a: number[], n: number) => a.map((x, k) => (k === i ? x + n : x))
  return {
    pulls: add(s.pulls, 1),
    wins: add(s.wins, +won),
    missed: s.missed + Math.max(...chances) - chances[i],
    log: [...s.log, i],
    seed: reseed(s.seed),
  }
}
export function choose(s: Slots, style: Style): number {
  const roll = dice(s.seed)(),
    n = pulled(s)
  // Everyone but the hasty one tries each machine once.
  const fresh = s.pulls.indexOf(0)
  if (fresh >= 0 && style !== 'first') return fresh
  if (style === 'first' && n < 4) return n
  const rate = s.pulls.map((p, i) => s.wins[i] / p)
  const top = (v: number[]) => v.indexOf(Math.max(...v))
  if (style === 'some' && roll < 0.1) return Math.floor(roll * 40)
  // A bonus for machines nobody knows much about
  if (style === 'curious')
    return top(rate.map((r, i) => r + Math.sqrt((0.6 * Math.log(n)) / s.pulls[i])))
  return top(rate)
}
