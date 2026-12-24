import { dice } from './goal.ts'

// Finding, searching and filling in. All people in here are made up.
export const pages = [
  { name: 'Renew a passport', icon: 'passport' },
  { name: 'Birth certificate', icon: 'paper' },
  { name: 'Library card', icon: 'book' },
  { name: 'Trash pickup days', icon: 'trash' },
  { name: 'Report a pothole', icon: 'road' },
  { name: 'Parking permit', icon: 'car' },
  { name: 'Swimming lessons', icon: 'swim' },
  { name: 'Summer camp', icon: 'camp' },
  { name: 'Pay a parking fine', icon: 'money' },
]
export const themes = ['Documents', 'Home and street', 'Free time', 'Pay']
// Out of ten people, how many look for a page under each of these four words
export const expected = [
  [10, 0, 0, 0],
  [10, 0, 0, 0],
  [3, 0, 7, 0],
  [0, 10, 0, 0],
  [0, 10, 0, 0],
  [4, 5, 0, 1],
  [0, 0, 10, 0],
  [0, 0, 10, 0],
  [0, 3, 0, 7],
]
export const offices = ['Civil Registry', 'Public Works', 'Education Board', 'Treasury']
// How the city hall is organized. People have to know that to find anything.
export const official = [0, 0, 2, 1, 1, 3, 2, 2, 3]
const lost = [0.55, 0.5, 0.3, 0.45]
// The share of people whose first click is the right one
export function firstClick(home: number[], words: boolean) {
  const each = home.map((g, i) =>
    words ? expected[i][g] * 10 : Math.round(100 * lost[g] * (g === official[i] ? 1 : 0.2)),
  )
  return { each, all: Math.round(each.reduce((a, b) => a + b, 0) / each.length) }
}
// Each person puts every card on one of the four piles, by the odds from above.
export function sorted(people: number, seed = 5) {
  const roll = dice(seed)
  const piles = Array.from({ length: people }, () =>
    expected.map((odds) => {
      let r = roll() * 10
      return Math.max(
        0,
        odds.findIndex((o) => (r -= o) < 0),
      )
    }),
  )
  return pages.map((_, a) =>
    pages.map((_, b) => Math.round((100 * piles.filter((p) => p[a] === p[b]).length) / people)),
  )
}
// Cards that enough people put together form a group.
export function clusters(together: number[][], cut: number) {
  const of = together.map((_, i) => i)
  together.forEach((row, a) =>
    row.forEach((v, b) => {
      if (b <= a || v < cut || of[a] === of[b]) return
      const [keep, drop] = [Math.min(of[a], of[b]), Math.max(of[a], of[b])]
      of.forEach((g, i) => g === drop && (of[i] = keep))
    }),
  )
  const names = [...new Set(of)]
  return of.map((g) => names.indexOf(g))
}

export const goods = [
  'Running shoes',
  'Rain jacket',
  'Winter coat',
  'Wool sweater',
  'Leather boots',
  'Baseball cap',
  'Canvas backpack',
  'Water bottle',
  'Sunglasses',
  'Swim trunks',
  'Yoga mat',
  'Bike helmet',
]
const same: Record<string, string> = {
  sneakers: 'running shoes',
  trainers: 'running shoes',
  hoodie: 'sweater',
  pullover: 'sweater',
  parka: 'coat',
  anorak: 'jacket',
  rucksack: 'backpack',
  bag: 'backpack',
  shades: 'sunglasses',
  bathing: 'swim',
  cycling: 'bike',
  hat: 'cap',
}
export const asked = [
  'running shoes',
  'jacket',
  'bootts',
  'sneakers',
  'runing shoes',
  'back pack',
  'shades',
  'sungl',
  'pullover',
  'watter bottle',
]
export const meant = [0, 1, 4, 0, 0, 6, 8, 8, 3, 7]
export function steps(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + +(a[i - 1] !== b[j - 1]))
    row = next
  }
  return row[b.length]
}
export type Kind = { typos: boolean; words: boolean; parts: boolean }
export function seek(query: string, k: Kind) {
  let q = query.trim().toLowerCase()
  if (!q) return []
  if (k.words) q = q.replace(/[a-z]+/g, (w) => same[w] ?? w)
  const near = (a: string, b: string) =>
    a === b ||
    (k.parts && a.length > 2 && b.startsWith(a)) ||
    (k.typos && a.length > 3 && steps(a, b) <= (a.length > 7 ? 2 : 1))
  return goods.flatMap((g, i) => {
    const name = g.toLowerCase()
    if (name === q) return [i]
    const own = name.split(' ')
    const all = q.split(/\s+/).every((w) => own.some((o) => near(w, o)))
    const joined = k.typos && own.some((o) => steps(q.replace(/\s/g, ''), o) === 0)
    return all || joined ? [i] : []
  })
}

export const extras = [
  { key: 'account', name: 'Create an account first', keep: 0.76 },
  { key: 'phone', name: 'Phone number', keep: 0.94 },
  { key: 'birth', name: 'Date of birth', keep: 0.95 },
  { key: 'company', name: 'Company', keep: 0.97 },
  { key: 'survey', name: 'How did you hear about us?', keep: 0.96 },
  { key: 'again', name: 'Type your email twice', keep: 0.96 },
] as const
export type Extra = (typeof extras)[number]['key']
// A thousand people who have put something into their cart
export function funnel(asks: Extra[], surprise: boolean, stages: number) {
  let left = 1000
  const rows: [string, number][] = [['In the cart', left]]
  if (asks.includes('account')) rows.push(['Has an account', (left *= extras[0].keep)])
  const small = asks.filter((a) => a !== 'account')
  left *= small.reduce((p, a) => p * extras.find((e) => e.key === a)!.keep, 0.93)
  rows.push(['Address done', left])
  left *= (surprise ? 0.68 : 0.93) * 0.985 ** (stages - 1)
  rows.push(['Saw the total', left])
  left *= 0.92
  rows.push(['Paid', left])
  return rows.map(([n, v]) => [n, Math.round(v)] as const)
}

export type When = 'key' | 'leave' | 'end' | 'fair'
export const right = (s: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(s)
// One person fills in an email address, letter by letter, then leaves the field and works on others.
// Each moment says whether the message is on the screen and whether it's of any use.
export function told(typed: string, fixed: string, when: When) {
  type Moment = { key: string; text: string; shown: boolean }
  const out: Moment[] = []
  let text = '',
    warned = false
  const add = (key: string, shown: boolean) => {
    warned ||= shown
    out.push({ key, text, shown })
  }
  for (const k of typed) {
    text += k
    add(k, when === 'key' && !right(text))
  }
  add('Tab', !right(text) && when !== 'end')
  // Until the message appears, the person carries on with the rest of the form.
  if (when === 'end' && !right(typed)) {
    for (let i = 0; i < 6; i++) add('…', false)
    add('Send', true)
  }
  if (!right(typed)) {
    for (const k of fixed.slice(typed.length)) {
      text += k
      add(k, when === 'fair' || when === 'key' ? !right(text) : when === 'leave' || when === 'end')
    }
    add('Tab', !right(text))
  }
  return out
}
export const people = [
  { name: 'Ana', typed: 'ana@web.de', fixed: '' },
  { name: 'Ben', typed: 'ben@web', fixed: 'ben@web.de' },
  { name: 'Cleo', typed: 'cleo@post.io', fixed: '' },
]
export function nagging(when: When) {
  let early = 0,
    late = 0,
    stale = 0
  for (const p of people) {
    const list = told(p.typed, p.fixed, when),
      done = p.typed.length
    early += list.slice(0, done).filter((m) => m.shown).length
    if (!right(p.typed)) {
      const first = list.findIndex((m, i) => i >= done && m.shown)
      late += first - done
      stale += list.slice(first + 1, -1).filter((m) => m.shown && right(m.text)).length
    }
  }
  return { early, late, stale }
}
