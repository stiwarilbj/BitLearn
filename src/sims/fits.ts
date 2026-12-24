import { dice, reseed } from './goal.ts'

// Two invented countries. Every letter is a region, and regions touch where their squares do.
// The first one works with three colors, and the second one needs four.
export const maps = [
  [
    'EEEEDHHHAABB',
    'GEEDDDHHAABB',
    'GGEDDDHAAABB',
    'GGKKKKKJJJJJ',
    'IIIKKKKJJJJF',
    'IIICKKKFFFFF',
    'IICCCCCFFFFF',
    'ICCCCCCFFFFF',
  ],
  ['AAAABBBBCC', 'AADDDBBCCC', 'EEDDDFFFCC', 'EEEDFFFGGG', 'EHHHHFIIGG', 'HHHHIIIIIG'],
]
export const lettersOf = (map: string[]) => [...new Set(map.join(''))].sort()
export const neighbors = (map: string[], regions = lettersOf(map)) =>
  regions.map((r) => {
    const near = new Set<number>()
    map.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (c !== r) return
        for (const n of [row[x + 1], row[x - 1], map[y + 1]?.[x], map[y - 1]?.[x]])
          if (n && n !== r) near.add(regions.indexOf(n))
      }),
    )
    return [...near].sort((a, b) => a - b)
  })
export type Paint = {
  // The color of each region, or -1
  color: number[]
  // Colors that are still possible, as a list for each region
  left: number[][]
}
export const plain = (colors: number, n: number): Paint => ({
  color: Array(n).fill(-1),
  left: Array.from({ length: n }, () => Array.from({ length: colors }, (_, c) => c)),
})
export type News = 'none' | 'next' | 'chain'
// Fills in one region and passes the news on. Returns undefined if some region has nothing left.
export function color(p: Paint, near: number[][], i: number, c: number, news: News): Paint | undefined {
  const next = { color: [...p.color], left: p.left.map((l) => [...l]) }
  next.color[i] = c
  next.left[i] = [c]
  if (news === 'none') return near[i].some((n) => next.color[n] === c) ? undefined : next
  if (near[i].some((n) => next.color[n] === c)) return
  const line = [i]
  for (const now of line) {
    if (now !== i && news !== 'chain') break
    if (next.left[now].length > 1) continue
    for (const n of near[now]) {
      if (!next.left[n].includes(next.left[now][0])) continue
      next.left[n] = next.left[n].filter((x) => x !== next.left[now][0])
      if (!next.left[n].length) return
      if (next.left[n].length === 1) line.push(n)
    }
  }
  return next
}
export type Move = { paint: Paint; at: number; tried: number; ok: boolean; back?: boolean }
// The whole search as a list of moves, so the reader can step through it.
export function fill(start: Paint, near: number[][], news: News, few: boolean, limit = 4000) {
  const moves: Move[] = []
  let backs = 0
  const pick = (p: Paint) => {
    const open = p.color.map((c, i) => (c < 0 ? i : -1)).filter((i) => i >= 0)
    if (!few || !open.length) return open[0]
    // Fewest options first. Between equals, take the one with the most neighbors that are still open.
    const busy = (i: number) => near[i].filter((n) => p.color[n] < 0).length
    return open.reduce((a, b) =>
      p.left[b].length < p.left[a].length || (p.left[b].length === p.left[a].length && busy(b) > busy(a))
        ? b
        : a,
    )
  }
  const go = (p: Paint): boolean => {
    const at = pick(p)
    if (at === undefined) return true
    for (const c of p.left[at]) {
      if (moves.length >= limit) return false
      const next = color(p, near, at, c, news)
      moves.push({ paint: next ?? p, at, tried: c, ok: !!next })
      if (!next) continue
      if (go(next)) return true
      backs++
      moves.push({ paint: p, at, tried: c, ok: false, back: true })
    }
    return false
  }
  const done = go(start)
  return { moves, done, backs, tries: moves.filter((m) => !m.back).length }
}
export const clash = (c: number[], near: number[][]) =>
  near.reduce((n, l, i) => n + l.filter((k) => k > i && c[i] >= 0 && c[i] === c[k]).length, 0)

// Exams and the pairs of them that share students
export const exams = ['Algebra', 'Biology', 'Chem', 'Drama', 'Econ', 'French', 'Geo', 'History', 'Info']
export const shared: [a: number, b: number, students: number][] = [
  [0, 1, 12],
  [0, 2, 9],
  [0, 8, 21],
  [1, 2, 25],
  [1, 6, 7],
  [2, 8, 6],
  [3, 5, 14],
  [3, 7, 11],
  [4, 0, 8],
  [4, 8, 10],
  [4, 6, 9],
  [5, 7, 16],
  [6, 7, 13],
  [6, 8, 4],
  [2, 4, 5],
]
const together = (a: number, b: number) =>
  shared.find(([x, y]) => (x === a && y === b) || (x === b && y === a))?.[2] ?? 0
// Students with two exams at the same time, and students with two in a row
export const trouble = (slot: number[], i: number, s = slot[i]) =>
  exams.reduce((n, _, k) => n + (k !== i && slot[k] === s ? together(i, k) : 0), 0)
export const both = (slot: number[]) =>
  shared.reduce((n, [a, b, k]) => n + (slot[a] === slot[b] ? k : 0), 0)
export const row = (slot: number[]) =>
  shared.reduce((n, [a, b, k]) => n + (Math.abs(slot[a] - slot[b]) === 1 ? k : 0), 0)
// Takes the exam with the most clashes and moves it where it hurts the fewest. A coin decides ties.
export function mend(slot: number[], slots: number, seed: number) {
  const roll = dice(seed)
  const bad = exams.map((_, i) => trouble(slot, i))
  const worst = exams.map((_, i) => i).filter((i) => bad[i])
  if (!worst.length) return { slot, seed: reseed(seed), moved: -1 }
  const i =
    roll() < 0.7
      ? worst.reduce((a, b) => (bad[b] > bad[a] ? b : a))
      : worst[Math.floor(roll() * worst.length)]
  const cost = Array.from({ length: slots }, (_, s) => trouble(slot, i, s)),
    least = Math.min(...cost)
  const free = cost.map((c, s) => (c === least ? s : -1)).filter((s) => s >= 0)
  const to = free[Math.floor(roll() * free.length)]
  return { slot: slot.map((s, k) => (k === i ? to : s)), seed: reseed(seed), moved: i }
}
