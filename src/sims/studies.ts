import { dice } from './goal.ts'

// Studies. All numbers are drawn with fixed seeds, so everybody sees the same ones.
const bell = (roll: () => number) => {
  const p = 0.001 + roll() * 0.998
  return 4.91 * (p ** 0.14 - (1 - p) ** 0.14)
}
export const mean = (v: readonly number[]) => v.reduce((a, b) => a + b, 0) / v.length
export const spread = (v: readonly number[]) => {
  const m = mean(v)
  return Math.sqrt(v.reduce((n, x) => n + (x - m) ** 2, 0) / Math.max(1, v.length - 1))
}

// Two designs that are really equally fast, in a study full of unfair differences
export const unfair = [
  {
    name: 'The computer',
    now: 'The new design runs on a new laptop, the old one on an old one.',
    by: -4,
  },
  { name: 'The people', now: 'Whoever likes to try things gets the new design.', by: -3.5 },
  { name: 'The time of day', now: 'The old design is tested at the end of the day.', by: -2 },
  { name: 'The hints', now: 'The team helps a little when the new design is on.', by: -2.5 },
  { name: 'The tasks', now: 'The new design gets the longer addresses.', by: 1.5 },
]
export type Cure = 'as' | 'same' | 'coin'
export function trial(fixes: Cure[]) {
  const roll = dice(17)
  // Chance is fair on average, and leaves a small rest in a single study.
  const bias = unfair.reduce(
      (n, u, i) =>
        n +
        (fixes[i] === 'as' ? u.by : fixes[i] === 'coin' ? u.by * [0.1, -0.12, 0.08, -0.1, 0.1][i] : 0),
      0,
    ),
    noise = 2 + 0.35 * fixes.filter((f) => f === 'coin').length
  const group = (shift: number) => Array.from({ length: 20 }, () => 24 + shift + bell(roll) * noise)
  // Centered, so that only the bias and not the luck of the draw is left to see
  const even = (v: number[], to: number) => v.map((x) => x - mean(v) + to)
  const old = even(group(0), 24),
    fresh = even(group(0), 24 + bias)
  return { old, fresh, gap: mean(fresh) - mean(old) }
}

export type Plan = 'same' | 'random' | 'square'
export const designs = ['A', 'B', 'C', 'D'] as const
const square = [
  [0, 1, 3, 2],
  [1, 2, 0, 3],
  [2, 3, 1, 0],
  [3, 0, 2, 1],
]
export const truth = [30, 27, 30, 30] // seconds. B is really the fastest.
export function ordered(plan: Plan, learn: number, people = 12) {
  const roll = dice(8)
  const rows = Array.from({ length: people }, (_, p) => {
    if (plan === 'same') return [0, 1, 2, 3]
    if (plan === 'square') return square[p % 4]
    return [0, 1, 2, 3]
      .map((d) => [roll(), d])
      .sort((a, b) => a[0] - b[0])
      .map(([, d]) => d)
  })
  const sums = [0, 0, 0, 0]
  rows.forEach((r) => r.forEach((d, place) => (sums[d] += truth[d] * (1 - (learn / 100) * place))))
  const seen = sums.map((s) => s / people),
    level = mean(seen) / mean(truth)
  const fair = seen.map((s) => s / level),
    best = seen.indexOf(Math.min(...seen))
  // How far the comparison is off, once the general practice is taken out
  const off = Math.max(...fair.map((f, i) => Math.abs(f - truth[i])))
  return { rows, seen, best, off }
}

export const gain = 3 // seconds that the new design really saves
export const varied = 6 // how much people differ
export function study(n: number, seed: number) {
  const roll = dice(seed * 7919 + n)
  const diff =
    mean(Array.from({ length: n }, () => bell(roll))) * varied -
    mean(Array.from({ length: n }, () => bell(roll))) * varied
  const wide = 1.96 * varied * Math.sqrt(2 / n) * (1 + 1.2 / n),
    at = gain + diff
  return { at, low: at - wide, high: at + wide, found: at - wide > 0 }
}
export const power = (n: number) => {
  let hits = 0
  for (let s = 0; s < 600; s++) hits += +study(n, s + 1).found
  return hits / 600
}

export const sets = {
  small: {
    name: '8 people each',
    old: [31, 27, 38, 29, 34, 26, 33, 36],
    fresh: [28, 24, 33, 30, 25, 27, 31, 26],
  },
  large: {
    name: '20 people each',
    old: [31, 27, 38, 29, 34, 26, 33, 36, 30, 32, 35, 28, 37, 25, 33, 31, 29, 34, 36, 30],
    fresh: [28, 24, 33, 30, 25, 27, 31, 26, 29, 23, 32, 26, 28, 30, 25, 34, 27, 24, 29, 28],
  },
  odd: {
    name: 'One person fell asleep',
    old: [28, 27, 30, 29, 26, 28, 97, 27],
    fresh: [28, 26, 29, 30, 27, 28, 29, 27],
  },
}
export type SetName = keyof typeof sets
export const gap = (a: readonly number[], b: readonly number[]) => mean(a) - mean(b)
export function deal(all: readonly number[], n: number, roll: () => number) {
  const left = all.map((v, i) => [roll(), v, i] as const).sort((a, b) => a[0] - b[0])
  return {
    old: left.slice(0, n),
    fresh: left.slice(n),
    gap: gap(
      left.slice(0, n).map((l) => l[1]),
      left.slice(n).map((l) => l[1]),
    ),
  }
}

// A small library website. The word that people look for is “renew”.
export type Stop = { title: string; to?: string[]; text?: string }
export const library = (fixed: boolean): Record<string, Stop> => ({
  home: {
    title: 'City Library',
    to: [...(fixed ? ['renew'] : []), 'books', 'visit', 'account', 'help'],
  },
  books: { title: 'Books and media', to: ['new', 'rules'] },
  new: { title: 'New arrivals', text: 'Twelve new novels this week.' },
  rules: { title: 'Lending rules', text: 'Books: 4 weeks. Films: 1 week. Late fee: 50 cents a day.' },
  visit: { title: 'Opening hours', text: 'Tuesday to Saturday, 10 am to 6 pm.' },
  account: { title: 'My account', to: ['data', 'loans'] },
  data: { title: 'Personal data', text: 'Name, address, library card.' },
  loans: { title: 'Current transactions', to: ['renew'] },
  renew: {
    title: fixed ? 'Renew a book' : 'Extend loan period',
    text: 'Done. You can keep it for four more weeks.',
  },
  help: { title: 'Help and contact', to: ['faq'] },
  faq: { title: 'Common questions', text: 'How do I get a card? Can I bring my dog?' },
})
export const shortest = (fixed: boolean) => (fixed ? 2 : 4)
// Pauline Smith's measure of getting lost: 0 is the straight way, and above 0.5 most people are lost.
export const lost = (steps: string[], fixed: boolean) => {
  const all = steps.length,
    own = new Set(steps).size,
    need = shortest(fixed)
  return Math.hypot(own / all - 1, need / own - 1)
}

export const letters = [
  ['O', 'Q'],
  ['E', 'F'],
  ['M', 'N'],
  ['C', 'G'],
  ['V', 'Y'],
  ['P', 'R'],
] as const

export type Person = { age: number; code: string; lives: string; said: string }
export const persons: Person[] = [
  [23, '48201', 'alone', 'fine'],
  [24, '48207', 'alone', 'can’t sleep'],
  [27, '48203', 'with others', 'fine'],
  [29, '48215', 'alone', 'hates the job'],
  [31, '48216', 'with others', 'fine'],
  [34, '48219', 'with others', 'takes medicine for depression'],
  [36, '48211', 'alone', 'fine'],
  [38, '48214', 'with others', 'in debt'],
  [41, '48302', 'with others', 'fine'],
  [42, '48304', 'with others', 'fine'],
  [45, '48307', 'alone', 'drinks too much'],
  [47, '48301', 'with others', 'fine'],
  [52, '48322', 'with others', 'fine'],
  [55, '48326', 'alone', 'lonely'],
  [58, '48323', 'with others', 'fine'],
  [59, '48328', 'alone', 'fine'],
  [61, '48203', 'alone', 'fine'],
  [64, '48209', 'with others', 'forgets names'],
  [67, '48204', 'alone', 'fine'],
  [69, '48202', 'with others', 'fine'],
].map(([age, code, lives, said]) => ({ age, code, lives, said }) as Person)
export type Coarse = { years: 1 | 5 | 10 | 20; digits: 5 | 4 | 3 | 0; home: boolean }
export function blur(p: Person, c: Coarse) {
  const from = Math.floor(p.age / c.years) * c.years
  return {
    age: c.years === 1 ? String(p.age) : `${from} to ${from + c.years - 1}`,
    code: c.digits ? p.code.slice(0, c.digits) + '•'.repeat(5 - c.digits) : '•••••',
    lives: c.home ? p.lives : '•',
  }
}
export function crowd(c: Coarse) {
  const keys = persons.map((p) => Object.values(blur(p, c)).join())
  const sizes = keys.map((k) => keys.filter((x) => x === k).length)
  const use =
    { 1: 40, 5: 33, 10: 25, 20: 12 }[c.years] +
    { 5: 35, 4: 28, 3: 18, 0: 0 }[c.digits] +
    (c.home ? 25 : 0)
  return { sizes, least: Math.min(...sizes), alone: sizes.filter((s) => s === 1).length, use }
}

export const doubts = [
  'Why do people get stuck?',
  'How large is the difference?',
  'Does it hold at a real station?',
  'Does it work for everybody?',
]
export const methods = [
  { name: 'Watch 6 people and talk to them', days: 2, cut: [0.35, 0.95, 0.9, 0.75] },
  { name: 'Lab test with 40 people', days: 4, cut: [0.9, 0.3, 0.95, 0.8] },
  { name: 'Lab test with 200 people', days: 9, cut: [0.9, 0.18, 0.95, 0.7] },
  { name: 'Two weeks at one station', days: 5, cut: [0.85, 0.55, 0.28, 0.75] },
  {
    name: 'Invite people with low vision, wheelchairs and little English',
    days: 2,
    cut: [0.7, 1, 0.95, 0.3],
  },
  { name: 'Ask 500 people online which one looks better', days: 1, cut: [0.98, 0.97, 0.98, 0.96] },
  { name: 'Count what the machines already log', days: 1, cut: [0.8, 0.8, 0.6, 0.97] },
]
export const known = (on: number[]) => ({
  doubt: doubts.map((_, d) => Math.round(100 * on.reduce((n, m) => n * methods[m].cut[d], 1))),
  days: on.reduce((n, m) => n + methods[m].days, 0),
})
