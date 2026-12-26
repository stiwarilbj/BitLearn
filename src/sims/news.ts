// The calculations behind the third unit of Cloud-Native Architecture: news instead of orders
import { dice } from './goal.ts'

// ——— Somebody ordered roses. For each job: does the shop ask and wait, or does somebody listen?
export const jobs = [
  { key: 'pay', name: 'Payment', ms: 210, must: true, x: 330, y: 24 },
  { key: 'stock', name: 'Stock', ms: 60, must: true, x: 354, y: 76 },
  { key: 'mail', name: 'Mail', ms: 140, must: false, x: 330, y: 128 },
  { key: 'route', name: 'Courier', ms: 180, must: false, x: 330, y: 184 },
  { key: 'points', name: 'Points', ms: 90, must: false, x: 354, y: 236 },
  { key: 'stats', name: 'Statistics', ms: 70, must: false, x: 330, y: 288 },
] as const
export type JobKey = (typeof jobs)[number]['key']
export function hears(listen: readonly JobKey[], down: boolean) {
  const asked = jobs.filter((j) => !listen.includes(j.key)),
    // Whoever is asked and doesn’t answer costs two seconds, and then the whole order.
    stuck = down && asked.some((j) => j.key === 'points')
  return {
    ms: 40 + asked.reduce((n, j) => n + (down && j.key === 'points' ? 2000 : j.ms), 0),
    lost: stuck ? 100 : 0,
    // Saying “thank you” before the card and the roses are certain
    wrong: jobs.filter((j) => j.must && listen.includes(j.key)).length,
    asked,
    late: down && !stuck,
  }
}

// ——— What goes into the envelope? Every fact that’s missing means a call back.
export const facts = [
  { key: 'number', name: 'Order number', say: '4711', bytes: 24, secret: false },
  { key: 'flowers', name: 'Flowers', say: '12 × Red Naomi', bytes: 48, secret: false },
  { key: 'total', name: 'Total', say: '$49.00', bytes: 18, secret: false },
  { key: 'buyer', name: 'Customer number', say: 'C-208', bytes: 22, secret: false },
  { key: 'address', name: 'Address', say: '8 Mill Lane, 3rd floor', bytes: 96, secret: true },
  { key: 'card', name: 'Text on the card', say: '“Sorry about Tuesday”', bytes: 60, secret: true },
  { key: 'photo', name: 'Photo of the bouquet', say: '1.2 MB', bytes: 1200000, secret: false },
] as const
export type Fact = (typeof facts)[number]['key']
export const listeners = [
  { key: 'florist', name: 'Florists', needs: ['number', 'flowers', 'card'] },
  { key: 'courier', name: 'Courier', needs: ['number', 'address'] },
  { key: 'points', name: 'Points', needs: ['number', 'buyer', 'total'] },
  { key: 'stats', name: 'Statistics', needs: ['flowers', 'total'] },
] as const
export function envelope(inside: readonly Fact[]) {
  const list = listeners.map((l) => ({
    ...l,
    lacks: l.needs.filter((n) => !inside.includes(n)),
    // Facts that this one never needed
    spare: facts.filter(
      (f) => f.secret && inside.includes(f.key) && !(l.needs as readonly string[]).includes(f.key),
    ),
  }))
  return {
    list,
    asks: list.filter((l) => l.lacks.length).length,
    loose: list.reduce((n, l) => n + l.spare.length, 0),
    bytes: facts.reduce((n, f) => n + (inside.includes(f.key) ? f.bytes : 0), 120),
    // Without the number, nobody could even ask.
    lost: !inside.includes('number'),
  }
}

// ——— A diary you can read twice. Three readers, each with its own bookmark.
export const pages = [12, 5, 24, 12, 7, 12, 20, 9, 12, 15].map((stems, i) => ({ no: i + 1, stems }))
export type Reader = 'mail' | 'stock' | 'count'
export type Diary = {
  at: Record<Reader, number>
  fixed: boolean
  // Results so far
  mails: number[]
  taken: number
  counted: number
}
export const freshDiary: Diary = {
  at: { mail: 10, stock: 10, count: 10 },
  fixed: false,
  mails: pages.map((p) => p.no),
  taken: pages.reduce((n, p) => n + p.stems, 0),
  // The mistake: each order counted as a single rose
  counted: 10,
}
export const truth = pages.reduce((n, p) => n + p.stems, 0)
export function readOn(d: Diary, who: Reader): Diary {
  const page = pages[d.at[who]]
  if (!page) return d
  const at = { ...d.at, [who]: d.at[who] + 1 }
  if (who === 'mail') return { ...d, at, mails: [...d.mails, page.no] }
  if (who === 'stock') return { ...d, at, taken: d.taken + page.stems }
  return { ...d, at, counted: d.counted + (d.fixed ? page.stems : 1) }
}
export const readAll = (d: Diary, who: Reader): Diary =>
  d.at[who] < pages.length ? readAll(readOn(d, who), who) : d

// ——— Lanes for what belongs together. Forty letters about ten orders, spread over some lanes.
export type Sort = 'any' | 'order' | 'city' | 'one'
export type Lanes = { by: Sort; lanes: number; slow: boolean }
export const cities = [
  'Vienna',
  'Vienna',
  'Graz',
  'Vienna',
  'Linz',
  'Vienna',
  'Vienna',
  'Graz',
  'Vienna',
  'Vienna',
]
export const steps = ['ordered', 'changed', 'bound', 'sent'] as const
export type Letter = {
  order: number
  step: number
  lane: number
  from: number
  to: number
  late: boolean
}
const mix = (n: number) => ((n * 2654435761) >>> 0) / 4294967296
export function sorted({ by, lanes, slow }: Lanes) {
  const roll = dice(11),
    left = Array.from({ length: 10 }, () => 0),
    mail: { order: number; step: number }[] = []
  // All letters of an order come one after the other, but the orders are mixed.
  while (mail.length < 40) {
    const open = left.map((n, i) => [n, i]).filter(([n]) => n < 4),
      order = open[Math.floor(roll() * open.length)][1]
    mail.push({ order, step: left[order]++ })
  }
  const free = Array(lanes).fill(0) as number[],
    letters: Letter[] = mail.map((l, i) => {
      const lane =
          by === 'any'
            ? i % lanes
            : by === 'one'
              ? 0
              : by === 'city'
                ? { Vienna: 0, Graz: 1, Linz: 2 }[cities[l.order]]! % lanes
                : Math.floor(mix(l.order + 3) * lanes),
        // One letter has a photo in it that takes ages.
        work = slow && l.order === 3 && l.step === 1 ? 9 : 1 + (i % 3 === 0 ? 0.8 : 0),
        from = Math.max(free[lane], i * 0.55)
      free[lane] = from + work
      return { ...l, lane, from, to: from + work, late: false }
    })
  // A letter is out of order if an earlier one about the same bouquet isn’t finished yet.
  for (const l of letters)
    l.late = letters.some((e) => e.order === l.order && e.step < l.step && e.to > l.from + 1e-9)
  return {
    letters,
    mixed: letters.filter((l) => l.late).length,
    // The longest time that a letter lay around before somebody took it
    wait: Math.max(...letters.map((l, i) => l.from - i * 0.55)),
    end: Math.max(...free),
    busy: free.map((_, i) => letters.filter((l) => l.lane === i).length),
  }
}

// ——— With or without a conductor. Five steps, and one of them goes wrong.
export const acts = [
  { key: 'stock', name: 'Stock', does: 'holds 12 roses', undo: 'gives them back' },
  { key: 'money', name: 'Money', does: 'charges $49', undo: 'pays it back' },
  { key: 'florist', name: 'Florists', does: 'plan a bouquet for Friday', undo: 'free the time' },
  { key: 'courier', name: 'Courier', does: 'books a tour', undo: 'cancels the tour' },
  { key: 'mail', name: 'Mail', does: 'says thank you', undo: 'says sorry' },
] as const
export type Act = (typeof acts)[number]['key']
export type Show = { lead: boolean; fails: number; ears: readonly Act[]; at: number }
export function show({ lead, fails, ears, at }: Show) {
  // at counts moments. Forward until something fails, then back.
  const list = acts.map(() => 'open' as 'open' | 'done' | 'failed' | 'undone' | 'left')
  const log: { from: string; to: string; say: string }[] = []
  let k = 0,
    t = at
  const next = () => t-- > 0
  for (; k < 5; k++) {
    if (!next()) break
    if (k === fails) {
      list[k] = 'failed'
      log.push({ from: acts[k].name, to: lead ? 'Conductor' : 'everyone', say: 'no tour on Friday' })
      break
    }
    list[k] = 'done'
    log.push({
      from: lead ? 'Conductor' : k ? acts[k - 1].name : 'Shop',
      to: acts[k].name,
      say: acts[k].does,
    })
  }
  const broke = list[fails] === 'failed'
  if (broke)
    for (let i = fails - 1; i >= 0; i--) {
      if (!next()) break
      const hears = lead || ears.includes(acts[i].key)
      list[i] = hears ? 'undone' : 'left'
      if (hears)
        log.push({ from: lead ? 'Conductor' : acts[fails].name, to: acts[i].name, say: acts[i].undo })
    }
  const need = fails > 4 ? 5 : fails + 1 + fails
  return {
    list,
    log,
    over: at >= need,
    need,
    left: broke && at >= need ? list.filter((s) => s === 'left').length : broke ? -1 : 0,
    failed: +(broke && at >= need),
    // Who has to know whom
    links: lead ? 5 : 4 + ears.length,
  }
}

// ——— A recipe that survives a power cut. Every step has two halves: do it, and write it down.
export const recipe = [
  { key: 'hold', name: 'Hold the roses' },
  { key: 'charge', name: 'Charge the card' },
  { key: 'plan', name: 'Plan the bouquet' },
  { key: 'mail', name: 'Send the mail' },
] as const
export type Kitchen = {
  notes: boolean
  stamp: boolean
  // Position in half steps, and what’s in the notebook
  at: number
  wrote: number
  did: number[]
  stamps: number[]
  cuts: number
  risky: number
  on: boolean
}
export const freshKitchen = (notes = false, stamp = false): Kitchen => ({
  notes,
  stamp,
  at: 0,
  wrote: 0,
  did: [0, 0, 0, 0],
  stamps: [],
  cuts: 0,
  risky: 0,
  on: true,
})
export function cook(k: Kitchen): Kitchen {
  if (!k.on) return { ...k, on: true, at: 0 }
  if (k.at >= 8) return k
  const step = Math.floor(k.at / 2)
  // What’s in the notebook is skipped, in one go.
  if (k.notes && k.at % 2 === 0 && step < k.wrote) return { ...k, at: k.wrote * 2 }
  if (k.at % 2 === 0) {
    // With a number on the request, the other side does it only once.
    const known = k.stamp && k.stamps.includes(step)
    return {
      ...k,
      at: k.at + 1,
      did: k.did.map((n, i) => (i === step && !known ? n + 1 : n)),
      stamps: known ? k.stamps : [...k.stamps, step],
    }
  }
  return { ...k, at: k.at + 1, wrote: k.notes ? Math.max(k.wrote, step + 1) : 0 }
}
export const cut = (k: Kitchen): Kitchen =>
  k.on && k.at < 8 ? { ...k, on: false, cuts: k.cuts + 1, risky: k.risky + +(k.at === 3) } : k

// ——— The bouquet that never came. 2,000 orders in a day, and eighteen of them get into trouble.
export type Desk = {
  tries: 1 | 3 | 99
  after: 'drop' | 'wait' | 'box'
  watch: boolean
  outbox: boolean
  compare: boolean
}
export type Fate = 'fine' | 'found' | 'morning' | 'silent'
export const troubles = [
  { key: 'short', n: 12, name: 'Florists didn’t answer for a moment' },
  { key: 'never', n: 3, name: 'A heart on the card that the program can’t read' },
  { key: 'unsent', n: 2, name: 'The shop crashed before it could tell anybody' },
  { key: 'odd', n: 1, name: 'Something nobody has thought of' },
] as const
export function stuck({ tries, after, watch, outbox, compare }: Desk) {
  const boxed = after === 'box' && tries !== 99,
    // A letter that’s tried forever, or that waits for somebody, blocks its lane and all behind it.
    blocks = tries === 99 || after === 'wait',
    net: Fate = compare ? 'morning' : 'silent',
    failed: Fate = watch && (boxed || blocks) ? 'found' : net,
    fate: Record<(typeof troubles)[number]['key'], Fate> = {
      short: tries === 1 ? failed : 'fine',
      never: failed,
      unsent: outbox ? 'fine' : net,
      odd: net,
    },
    count = (f: Fate) => troubles.reduce((n, t) => n + (fate[t.key] === f ? t.n : 0), 0)
  return {
    fate,
    blocks,
    behind: blocks ? 480 : 0,
    silent: count('silent'),
    late: count('morning'),
    // Who watches the box gets a call for each letter in it.
    calls: watch ? (boxed ? (tries === 1 ? 15 : 3) : blocks ? 1 : 0) : 0,
  }
}
