import { dice } from './goal.ts'

// Memory. The reader’s own results are real. The forgetting curve, the staff with their passwords and
// the month of pills are small models with made-up numbers.

export function code(n: number, round: number) {
  const roll = dice(round * 31 + n)
  let last = -1
  return Array.from({ length: n }, () => {
    let d = Math.floor(roll() * 10)
    if (d === last) d = (d + 3) % 10
    return (last = d)
  }).join('')
}
export const chunks = (s: string, size: number) => s.match(new RegExp(`.{1,${size}}`, 'g')) ?? []

export const seen = [
  'candle',
  'river',
  'button',
  'tiger',
  'ladder',
  'pepper',
  'violin',
  'pillow',
  'anchor',
  'mirror',
]
export const never = [
  'lamp',
  'forest',
  'zipper',
  'rabbit',
  'hammer',
  'onion',
  'trumpet',
  'blanket',
  'compass',
  'window',
]
export const mixed = (() => {
  const roll = dice(8)
  return [...seen, ...never]
    .map((w) => [roll(), w] as const)
    .sort((a, b) => a[0] - b[0])
    .map((w) => w[1])
})()

// What is left of a memory on each day. A review resets it to 100% and makes it last longer, and it
// helps most when a good part has already faded.
export const until = 90
export function memory(reviews: number[]) {
  const at: number[][] = [],
    kept: { day: number; at: number }[] = []
  let last = 0,
    hold = 4
  for (let day = 0; day <= until; day += 0.5) {
    const now = Math.exp(-(day - last) / hold) * 100
    at.push([day, now])
    if (reviews.includes(day)) {
      const r = now / 100
      kept.push({ day, at: now })
      hold *= 1 + 3.2 * (1 - r) * (0.35 + 0.65 * r)
      last = day
      at.push([day, 100])
    }
  }
  return { at, kept, end: Math.round(at.at(-1)![1]) }
}

export function targets(count: number, round: number) {
  const roll = dice(round * 17 + 5)
  let last = -1
  return Array.from({ length: count }, () => {
    let i = Math.floor(roll() * 6) * 2
    if (i === last) i = (i + 2) % 12
    return (last = i)
  })
}
export function shuffled(n: number, seed: number) {
  const roll = dice(seed),
    list = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

export type Secrets = {
  length: number
  signs: boolean
  expires: 0 | 90 | 30
  block: boolean
  manager: boolean
}
export function staff(p: Secrets) {
  const easy = 60 * Math.exp(-(p.length - 6) / 4.5)
  const guessed = (easy - (p.signs ? 3 : 0) + { 0: 0, 90: 5, 30: 9 }[p.expires]) * (p.block ? 0.4 : 1)
  const load = 6 + (p.length - 6) * 2.2 + (p.signs ? 12 : 0) + { 0: 0, 90: 14, 30: 32 }[p.expires]
  return {
    guessed: Math.max(1, Math.round(p.manager ? guessed * 0.35 : guessed)),
    notes: Math.round(p.manager ? load * 0.2 : load),
    calls: Math.round((20 + load * 2.6) * (p.manager ? 0.35 : 1)),
  }
}
const base = [
  ['Ana', 'monkey', 'my dog eats green socks'],
  ['Ben', 'summer', 'four boats under the moon'],
  ['Chloe', 'qwerty', 'grandma never liked snow'],
  ['Dev', 'dragon', 'purple trains run on tea'],
  ['Elif', 'soccer', 'the piano is always cold'],
  ['Finn', 'coffee', 'nine owls bought a kite'],
] as const
export function password(i: number, p: Secrets, month: number) {
  if (p.manager) return '••••••••••••'
  const [, short, long] = base[i]
  const turn = p.expires ? Math.floor((month * 30) / p.expires) + 1 : 1
  if (p.length >= 14) return long + (p.signs ? turn + '!' : p.expires ? turn : '')
  let s: string = p.block ? short.split('').reverse().join('') : short
  if (p.signs) s = s[0].toUpperCase() + s.slice(1)
  const tail = (p.expires ? String(turn) : '1') + (p.signs ? '!' : '')
  const fill = '23456789'.slice(0, Math.max(0, p.length - s.length - tail.length))
  return s + fill + tail
}
export const people = base.map((b) => b[0])

// How bad a visit was, minute by minute, and how it is remembered
export const visit = [2, 4, 6, 8]
export const lived = (v: number[]) => v.reduce((a, b) => a + b, 0)
export const kept = (v: number[]) => (Math.max(...v) + v.at(-1)!) / 2

// Three numbers that add up to 15. On a magic square, that is tic-tac-toe.
export const square = [2, 7, 6, 9, 5, 1, 4, 3, 8]
const triples = [
  [2, 7, 6],
  [9, 5, 1],
  [4, 3, 8],
  [2, 9, 4],
  [7, 5, 3],
  [6, 1, 8],
  [2, 5, 8],
  [6, 5, 4],
]
export const trio = (mine: number[]) => triples.find((t) => t.every((n) => mine.includes(n)))
export function reply(mine: number[], yours: number[]) {
  const free = square.filter((n) => !mine.includes(n) && !yours.includes(n))
  return (
    free.find((n) => trio([...mine, n])) ??
    free.find((n) => trio([...yours, n])) ??
    [3, 7, 1, 9, 5, 2, 4, 6, 8].find((n) => free.includes(n))
  )
}

export type Reminder = { tied: boolean; repeats: number; shows: boolean; proof: boolean }
export function month(r: Reminder, late: boolean) {
  const roll = dice(21)
  const days = Array.from({ length: 30 }, () => {
    const [a, b, c, d] = [roll(), roll(), roll(), roll()]
    // The buzz comes at a bad moment, and the pill has to wait.
    let away = a < (r.tied ? 0.09 : 0.32) + (late ? 0.08 : 0),
      buzzes = 1
    for (let k = 0; k < r.repeats && away; k++) {
      buzzes++
      away = [b, c, d][k] < 0.45
    }
    // After months, people swipe “Done” away without thinking.
    const swiped = late && !r.proof && d < 0.2
    const taken = !away && !swiped
    return { taken, twice: taken && !r.shows && c < 0.11, buzzes }
  })
  return {
    days,
    missed: days.filter((d) => !d.taken).length,
    doubled: days.filter((d) => d.twice).length,
    buzzes: days.reduce((s, d) => s + d.buzzes, 0) / 30,
  }
}
