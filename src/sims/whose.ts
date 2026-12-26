// The calculations behind the fourth unit of Cloud-Native Architecture: whose data is it?
import { dice } from './goal.ts'

// ——— One pantry, five cooks. Who reads which column, and what breaks if it changes?
export const shelves = [
  { key: 'name', name: 'name', then: 'name', x: 56 },
  { key: 'price', name: 'price', then: 'cents', x: 152 },
  { key: 'stems', name: 'stems', then: 'bundles', x: 248 },
  { key: 'place', name: 'place', then: 'room, shelf', x: 344 },
] as const
export type Shelf = (typeof shelves)[number]['key']
export const cooks = [
  { key: 'shop', name: 'Shop', reads: ['name', 'price', 'stems'], x: 40 },
  { key: 'search', name: 'Search', reads: ['name'], x: 120 },
  { key: 'bills', name: 'Invoices', reads: ['price'], x: 200 },
  { key: 'stats', name: 'Statistics', reads: ['stems'], x: 280 },
  { key: 'bind', name: 'Florists', reads: ['name', 'place'], x: 360 },
] as const
export type Cook = (typeof cooks)[number]['key']
export function pantry(changed: readonly Shelf[], ask: readonly Cook[]) {
  const broken = cooks.filter(
    (c) => !ask.includes(c.key) && c.reads.some((r) => (changed as readonly string[]).includes(r)),
  )
  // Everybody who reads the table directly has to be at the table when it changes.
  return { broken: broken.map((c) => c.key), talk: cooks.length - ask.length }
}

// ——— Ask, or keep a copy? Four facts on one page, from four other teams.
export type Way = 'ask' | 'hour' | 'news'
export const needs = [
  {
    key: 'name',
    name: 'Name and photo',
    from: 'Catalog',
    say: 'Peonies in pink',
    changes: 'once a month',
  },
  { key: 'price', name: 'Price', from: 'Prices', say: '$49', changes: 'three times a day' },
  { key: 'left', name: 'Bouquets left', from: 'Stock', say: '7 left', changes: 'forty times an hour' },
  { key: 'home', name: 'Your address', from: 'Customers', say: '8 Mill Lane', changes: 'once a year' },
] as const
export type Need = (typeof needs)[number]['key']
// How often a page shows something that’s no longer true, in percent
const wrong: Record<Need, Record<Way, number>> = {
  name: { ask: 0, hour: 0.1, news: 0 },
  price: { ask: 0, hour: 6, news: 0.1 },
  left: { ask: 0, hour: 95, news: 0.6 },
  home: { ask: 0, hour: 0, news: 0 },
}
export function fetched(ways: Record<Need, Way>, down: boolean) {
  const asked = needs.filter((n) => ways[n.key] === 'ask')
  return {
    ms: 10 + asked.length * 45,
    wrong: Math.max(...needs.map((n) => wrong[n.key][ways[n.key]])),
    each: (n: Need) => wrong[n][ways[n]],
    // An address in one more database
    loose: +(ways.home !== 'ask'),
    ears: needs.filter((n) => ways[n.key] === 'news').length,
    // Each of the four is away for about 40 minutes a month.
    away: asked.length * 40,
    dead: down && asked.some((n) => n.key === 'price'),
  }
}

// ——— A notebook for questions. One book for orders, and up to four notebooks for reading.
export const questions = [
  { key: 'mine', name: 'My orders', who: 'customers', often: 900, rows: 120 },
  { key: 'bind', name: 'What do I bind today?', who: 'florists', often: 60, rows: 1500 },
  { key: 'top', name: 'The ten favorites of the year', who: 'the home page', often: 1, rows: 30000 },
  { key: 'one', name: 'Everything about order 4711', who: 'the help desk', often: 30, rows: 4 },
] as const
export type Question = (typeof questions)[number]['key']
export const behind = 2
export function notebooks(own: readonly Question[], echo: boolean, after: number) {
  const rows = questions.reduce((n, q) => n + (own.includes(q.key) ? 0 : q.often * q.rows), 0),
    load = Math.min(0.97, rows / 250000)
  return {
    rows,
    load,
    ms: Math.round(12 / (1 - load)),
    // Does the customer see the order they’ve just made?
    seen: !own.includes('mine') || echo || after >= behind,
    gone: +(own.includes('mine') && !echo),
  }
}

// ——— Everything that ever happened. The book of the cold room: 37 pages, and one with a typo.
export type Entry = { no: number; roses: number; say: string }
const people = ['Ana', 'Ben', 'Cleo', 'Dev', 'Emil', 'Farah', 'Gus', 'Hana', 'Ida', 'Jon']
export const typo = 31
export const book: Entry[] = (() => {
  const roll = dice(23),
    list: Entry[] = []
  let have = 0
  for (let no = 1; no <= 37; no++) {
    const r = roll(),
      who = people[Math.floor(roll() * people.length)]
    let e: Omit<Entry, 'no'>
    if (have < 150 || no === 30) e = { roses: 200, say: 'delivered from Kenya' }
    else if (r < 0.72) e = { roses: -12 * (1 + Math.floor(roll() * 3)), say: `${who}’s order` }
    else if (r < 0.88) e = { roses: -Math.round(3 + roll() * 9), say: 'wilted' }
    else e = { roses: 12, say: `${who} canceled` }
    if (no === typo) e = { roses: -120, say: 'Ana’s order, one dozen' }
    have += e.roses
    list.push({ no, ...e })
  }
  return list
})()
export type Books = { fix: number; struck: boolean; every: 0 | 10 | 20; upto: number }
export function rose({ fix, struck, every, upto }: Books) {
  const all = [...book, ...(fix ? [{ no: 38, roses: fix, say: `correction of page ${typo}` }] : [])],
    line: number[] = []
  let have = 0
  for (const e of all) {
    have += struck && e.no === typo ? 0 : e.roses
    line.push(have)
  }
  const counted = book.reduce((n, e) => n + e.roses, 0) + 108,
    at = Math.min(upto, all.length)
  return {
    all,
    line,
    counted,
    now: have,
    then: line[at - 1] ?? 0,
    // Without a saved sum, you start on page 1. With one, only the pages after it are left.
    reads: every ? (all.length % every) + 1 : all.length,
    erased: +struck,
  }
}

// ——— Reading over the shoulder. Twelve prices get copied in three parts, and people keep changing them.
export type Manner = 'lock' | 'after' | 'both' | 'marks'
export type Change = { row: number; price: number; kind: 'change' | 'low' | 'high' }
export type Desk = {
  how: Manner
  step: number
  src: number[]
  copy: (number | null)[]
  log: Change[]
  // How far the log has been read, and what’s in the hand right now
  read: number
  hand: { row: number; price: number }[]
  low: number
  waits: number
  said: string
}
export const names12 = 'Rose Tulip Peony Lily Iris Daisy Aster Orchid Poppy Dahlia Lilac Violet'.split(
  ' ',
)
export const freshDesk = (how: Manner): Desk => ({
  how,
  step: 0,
  src: names12.map((_, i) => 3 + ((i * 5) % 8)),
  copy: Array(12).fill(null),
  log: [],
  read: 0,
  hand: [],
  low: 0,
  waits: 0,
  said: '',
})
// Somebody changes a price.
export function touch(d: Desk, row: number): Desk {
  if (d.how === 'lock' && d.step > 0 && d.step < 9) return { ...d, waits: d.waits + 1, said: 'wait' }
  const price = d.src[row] + 1,
    next = {
      ...d,
      src: d.src.map((p, i) => (i === row ? price : p)),
      log: [...d.log, { row, price, kind: 'change' as const }],
    }
  // Whoever follows the log all the time applies the change at once.
  return d.how === 'both' ? follow(next, next.log.length) : next
}
function follow(d: Desk, to: number): Desk {
  const copy = [...d.copy]
  for (const c of d.log.slice(d.read, to)) if (c.kind === 'change') copy[c.row] = c.price
  return { ...d, copy, read: Math.max(d.read, to) }
}
// What people change by themselves: after which step, which rows
const busy: Record<number, number[]> = { 2: [1], 4: [2], 5: [6], 7: [9], 8: [10] }
const some = [0, 1, 2, 3]
export function carry(d: Desk): Desk {
  if (d.step > 9) return d
  let n = { ...d, step: d.step + 1, said: '' }
  if (n.step <= 9) {
    const part = Math.floor((n.step - 1) / 3),
      turn = (n.step - 1) % 3,
      rows = some.map((i) => part * 4 + i)
    if (turn === 0 && n.how === 'marks')
      n = { ...n, low: n.log.length, log: [...n.log, { row: -1, price: 0, kind: 'low' }] }
    if (turn === 1) n = { ...n, hand: rows.map((row) => ({ row, price: n.src[row] })) }
    if (turn === 2) {
      if (n.how === 'marks') {
        n = { ...n, log: [...n.log, { row: -1, price: 0, kind: 'high' }] }
        // What changed between the two marks is thrown out of the hand. The log knows better.
        const fresh = n.log.slice(n.low).map((c) => c.row)
        const old = follow(n, n.log.length)
        n = { ...old, hand: n.hand.filter((h) => !fresh.includes(h.row)) }
      }
      const copy = [...n.copy]
      for (const h of n.hand) copy[h.row] = h.price
      n = { ...n, copy, hand: [] }
      // Only now does this one start to listen.
      if (n.how === 'after' && n.step === 9) n = { ...n, read: n.log.length }
    }
    for (const row of busy[n.step] ?? []) n = touch(n, row)
  } else n = follow(n, n.log.length)
  return n
}
export const wrongs = (d: Desk) => d.src.filter((p, i) => d.copy[i] !== null && d.copy[i] !== p).length

// ——— Forget me, everywhere. Eleven places with one address in them.
export const homes = [
  { key: 'shop', name: 'Shop', kind: 'ear', x: 62, y: 34, days: 0 },
  { key: 'florist', name: 'Florists', kind: 'ear', x: 158, y: 34, days: 0 },
  { key: 'courier', name: 'Courier', kind: 'ear', x: 250, y: 34, days: 0 },
  { key: 'points', name: 'Points', kind: 'ear', x: 342, y: 34, days: 0 },
  { key: 'search', name: 'Search', kind: 'ear', x: 62, y: 104, days: 0 },
  { key: 'mail', name: 'Mail service', kind: 'ear', x: 158, y: 104, days: 2 },
  { key: 'bills', name: 'Invoices', kind: 'law', x: 250, y: 104, days: 0 },
  { key: 'diary', name: 'Diary', kind: 'ink', x: 342, y: 104, days: 0 },
  { key: 'backup', name: 'Backups', kind: 'ink', x: 62, y: 174, days: 0 },
  { key: 'files', name: 'Log files', kind: 'dust', x: 158, y: 174, days: 0 },
  { key: 'sheet', name: 'A spreadsheet', kind: 'lost', x: 268, y: 174, days: 7 },
] as const
export type Home = (typeof homes)[number]['key']
export type Forget = {
  ears: readonly Home[]
  keys: boolean
  dust: 0 | 90 | 14
  scan: boolean
  day: number
}
export function forget({ ears, keys, dust, scan, day }: Forget) {
  const state = homes.map((h) => {
    const hears = ears.includes(h.key)
    if (h.kind === 'law') return hears ? ('illegal' as const) : ('kept' as const)
    const after =
      h.kind === 'ear'
        ? hears
          ? h.days
          : Infinity
        : h.kind === 'ink'
          ? keys
            ? 0
            : Infinity
          : h.kind === 'dust'
            ? dust || Infinity
            : scan
              ? h.days
              : Infinity
    return day >= after ? ('gone' as const) : after === Infinity ? ('there' as const) : ('soon' as const)
  })
  return {
    state,
    left: state.filter((s) => s === 'there' || s === 'soon').length,
    law: +state.includes('illegal'),
  }
}

// ——— The last forty roses. Three hundred people click within a minute.
export type Sale = { how: 'look' | 'take' | 'hold'; minutes: number; line: boolean }
const crowd = (() => {
  const roll = dice(5)
  return Array.from({ length: 300 }, (_, i) => ({
    at: i * 0.2,
    // A third of them only wanted to look, or lose their nerve.
    pays: roll() > 0.35,
    needs: 25 + Math.pow(roll(), 1.7) * 330,
  }))
})()
export type Rose = { from: number; to: number; sold: boolean }
export function sell({ how, minutes, line }: Sale) {
  // After forty minutes, the counter closes.
  const until = 2400
  if (how === 'look') {
    // The number goes down when somebody pays. Whoever came before that is let in.
    const buyers = crowd.filter((p) => p.pays).map((p) => p.at + p.needs)
    const paid = [...buyers].sort((a, b) => a - b),
      full = paid[39],
      sold = crowd.filter((p) => p.pays && p.at < full).map((p) => p.at + p.needs)
    sold.sort((a, b) => a - b)
    return {
      roses: sold.slice(0, 40).map((to) => [{ from: to, to, sold: true }] as Rose[]),
      extra: sold.slice(40),
      sold: sold.length,
      double: sold.length - 40,
      angry: 0,
      over: sold.at(-1)!,
      free: 0,
    }
  }
  const limit = how === 'take' ? Infinity : minutes * 60,
    roses: Rose[][] = Array.from({ length: 40 }, () => []),
    // When a place gets free, and which one it is
    open = roses.map((_, i) => ({ at: 0, i })),
    waiting = [...crowd]
  let sold = 0,
    angry = 0,
    over = 0
  while (waiting.length && open.length) {
    open.sort((a, b) => a.at - b.at || a.i - b.i)
    const next = open[0],
      // Without a line, a freed rose waits for whoever happens to come by. After a minute, nobody does.
      k = line ? 0 : waiting.findIndex((p) => p.at >= next.at)
    if (k < 0) break
    const p = waiting.splice(k, 1)[0],
      from = Math.max(p.at, next.at)
    if (from > until) break
    open.shift()
    const paysIn = p.pays ? p.needs : Infinity
    if (p.pays && paysIn <= limit) {
      roses[next.i].push({ from, to: from + paysIn, sold: true })
      sold++
      over = Math.max(over, from + paysIn)
    } else {
      // Somebody who still wanted to pay, and was too slow
      if (p.pays) angry++
      const to = from + limit
      roses[next.i].push({ from, to, sold: false })
      if (to < until) open.push({ at: to, i: next.i })
    }
  }
  return { roses, extra: [] as number[], sold, double: 0, angry, over, free: 40 - sold }
}
