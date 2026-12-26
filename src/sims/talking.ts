// The calculations behind the second unit of Cloud-Native Architecture: how the parts talk
import { dice } from './goal.ts'

// ——— A promise in writing. Three readers take the florists’ answer apart, each in its own way.
type Message = Record<string, unknown>
export const edits = [
  { key: 'note', name: 'Add a field', say: 'note: "tied with bast"' },
  { key: 'both', name: 'Send millimeters as well', say: 'stem_mm: 600, next to stem_cm' },
  { key: 'rename', name: 'Rename a field', say: 'stem_cm becomes length' },
  { key: 'grower', name: 'Take out the grower', say: 'nobody reads it, says the counter' },
  { key: 'vase', name: 'Take out the vase', say: 'hardly anybody orders one' },
  { key: 'price', name: 'Send the price as text', say: '"49.00" instead of 4900' },
  { key: 'late', name: 'Add a new state', say: 'state: "late", for the first time' },
  { key: 'card', name: 'Ask for less', say: 'orders may now come without a card' },
] as const
export type Edit = (typeof edits)[number]['key']
export function message(on: readonly Edit[]): Message {
  const has = (e: Edit) => on.includes(e)
  return {
    id: 4711,
    state: has('late') ? 'late' : 'bound',
    ...(has('rename') ? { length: 60 } : { stem_cm: 60 }),
    ...(has('both') && { stem_mm: 600 }),
    price: has('price') ? '49.00' : 4900,
    ...(!has('vase') && { vase: true }),
    ...(!has('grower') && { grower: 'Kipkemboi' }),
    ...(has('note') && { note: 'tied with bast' }),
  }
}
const known = ['id', 'state', 'stem_cm', 'price', 'vase', 'grower']
// What each reader makes of it. `strict` is a phone app that doesn’t accept anything it hasn’t met.
export function readers(msg: Message, strict: boolean) {
  const shop = `${msg.stem_cm ?? '???'} cm, $${((msg.price as number) + 500) / 100} with delivery`
  const states: Record<string, string> = { new: 'waiting', bound: 'ready', sent: 'on its way' }
  const strange = Object.keys(msg).find((k) => !known.includes(k)),
    gone = known.find((k) => k !== 'grower' && !(k in msg))
  const app =
    strict && strange
      ? `Error: unknown field “${strange}”`
      : `Your flowers are ${states[msg.state as string] ?? '???'}`
  const slip = `#${msg.id} · ${msg.vase === undefined ? 'vase: ???' : 'with a vase'}`
  return [
    { key: 'shop', name: 'The shop page', shows: shop, ok: msg.stem_cm === 60 && msg.price === 4900 },
    {
      key: 'app',
      name: 'The phone app',
      shows: app,
      ok: !(strict && strange) && (msg.state as string) in states,
    },
    { key: 'slip', name: 'The packing slip', shows: slip, ok: msg.vase === true },
  ].map((r) => ({ ...r, gone }))
}

// ——— Numbers instead of names. The same order, written twice, down to the last byte.
export const fields = [
  { key: 'order', kind: 'number', value: 4711 },
  { key: 'flower', kind: 'text', value: 'Coral Charm' },
  { key: 'stems', kind: 'number', value: 12 },
  { key: 'length_cm', kind: 'number', value: 60 },
  { key: 'is_gift', kind: 'number', value: 1 },
  { key: 'has_vase', kind: 'number', value: 0 },
] as const
export type Slot = { key: string; no: number; value: number | string }
export function varint(n: number) {
  const out: number[] = []
  do {
    out.push((n % 128) + (n > 127 ? 128 : 0))
    n = Math.floor(n / 128)
  } while (n)
  return out
}
export type Byte = { slot: number; n: number; job: 'label' | 'size' | 'value' }
export function pack(list: Slot[]) {
  const out: Byte[] = []
  list.forEach((s, slot) => {
    // What’s zero or empty isn’t sent at all.
    if (!s.value) return
    const text = typeof s.value === 'string' ? [...new TextEncoder().encode(s.value)] : null
    varint(s.no * 8 + (text ? 2 : 0)).forEach((n) => out.push({ slot, n, job: 'label' }))
    if (text) varint(text.length).forEach((n) => out.push({ slot, n, job: 'size' }))
    ;(text ?? varint(s.value as number)).forEach((n) => out.push({ slot, n, job: 'value' }))
  })
  return out
}
export type Wire = { low: boolean; list: boolean; weight: 'no' | 'three' | 'seven' }
export function wire({ low, list, weight }: Wire) {
  const no = (i: number) => i + (low ? 1 : 16),
    slots: Slot[] = fields
      .filter((f) => f.key !== 'stems' || weight !== 'three')
      .map((f) => ({
        key: f.key,
        no: no(fields.indexOf(f)),
        value: f.key === 'flower' && list ? 3 : f.value,
      }))
  if (weight !== 'no') slots.push({ key: 'weight_g', no: no(weight === 'three' ? 2 : 6), value: 900 })
  // The old reader only knows numbers. Whatever comes under the third one is the number of stems.
  const read = slots.find((s) => s.no === no(2))
  return {
    slots,
    bytes: pack(slots),
    old: read ? (read.value as number) : 0,
    wrong: read ? +(read.value !== 12) : 1,
  }
}
export const json = JSON.stringify(
  Object.fromEntries(
    fields.map((f) => [f.key, f.key === 'is_gift' || f.key === 'has_vase' ? !!f.value : f.value]),
  ),
)

// ——— One call that never ends. Who gets the work, if a connection is kept open?
export const ways = [
  { key: 'once', name: 'to one copy, once per connection', ms: 0 },
  { key: 'renew', name: 'like that, but hang up now and then', ms: 0 },
  { key: 'proxy', name: 'through a proxy, call by call', ms: 0.6 },
  { key: 'self', name: 'to all copies in turn, from a list', ms: 0 },
] as const
export type Way = (typeof ways)[number]['key']
export type Long = { way: Way; copies: number; callers: number; every: number }
// Calls per copy in each of twelve minutes. The copies after the third start in minute 4.
export function longCall({ way, copies, callers, every }: Long) {
  const roll = dice(5),
    minutes = 12,
    each = 600 / callers,
    line: number[] = Array.from({ length: callers }, () => Math.floor(roll() * 3)),
    load: number[][] = []
  for (let t = 0; t < minutes; t++) {
    const n = t < 4 ? Math.min(3, copies) : copies
    if (way === 'renew' && t && t % every === 0)
      for (let c = 0; c < callers; c++) line[c] = Math.floor(roll() * n)
    const now = Array.from({ length: copies }, () => 0)
    if (way === 'proxy' || way === 'self') for (let i = 0; i < n; i++) now[i] = 600 / n
    else line.forEach((to) => (now[to] += each))
    load.push(now)
  }
  const last = load.slice(4),
    sum = last.reduce((a, m) => m.map((x, i) => a[i] + x), Array(copies).fill(0) as number[]),
    all = sum.reduce((a, b) => a + b, 0)
  // The heaviest share that any copy had to carry in any minute after the new ones came
  const most = Math.max(...last.map((m) => Math.max(...m) / 6))
  return { load, share: sum.map((x) => (100 * x) / all), most, idle: sum.filter((x) => !x).length, line }
}

// ——— Who’s where right now? Ten minutes with a list of addresses that’s always a little old.
export type Book = { beat: number; miss: number; keep: number }
export const lives = [
  { name: '10.0.1.4', from: 0, to: 600, pause: 0 },
  // The third one is healthy, but once it’s so busy that it says nothing for a while.
  { name: '10.0.2.9', from: 0, to: 190, pause: 0 },
  { name: '10.0.3.7', from: 0, to: 600, pause: 330 },
  { name: '10.0.1.8', from: 240, to: 600, pause: 0 },
] as const
const hush = 12
export function book({ beat, miss, keep }: Book) {
  const gone = beat * miss
  const rows = lives.map((l) => {
    const seen: [number, number][] = []
    // Listed from the first sign of life, until too many are missing
    let start = l.from,
      end = l.to < 600 ? l.to + gone : 600,
      kicked = 0
    if (l.pause && gone < hush) {
      seen.push([start, l.pause + gone])
      start = l.pause + hush
      kicked = hush - gone
    }
    seen.push([start, Math.min(600, end)])
    // Callers read the list every `keep` seconds, so what they believe lags behind by up to that much.
    const believed = l.to < 600 ? Math.min(600, end + keep) : 600
    return { ...l, listed: seen, believed, wrong: l.to < 600 ? believed - l.to : 0, kicked }
  })
  const wrong = rows.reduce((n, r) => n + r.wrong, 0),
    kicked = rows.filter((r) => r.kicked).length,
    // Twenty callers ask for the list, and four copies report in.
    asks = Math.round((60 / keep) * 20 + (60 / beat) * 4)
  return { rows, wrong, kicked, asks }
}

// ——— How are you, really? Four copies, one question, and three bad quarters of an hour.
export const depths = [
  { key: 'alive', name: 'Is the program running?' },
  { key: 'self', name: 'Can you answer a small order yourself?' },
  { key: 'deep', name: 'And do the database and the photos work?' },
] as const
export type Depth = (typeof depths)[number]['key']
export type Doctor = { ask: Depth; misses: number; trust: boolean }
export function doctor({ ask, misses, trust }: Doctor) {
  const length = 15 * 60,
    wait = misses * 10,
    copies = 4
  const event = (
    name: string,
    say: string,
    ill: number[],
    out: (i: number) => boolean,
    hurt: (inn: number[]) => number,
  ) => {
    let inn = [0, 1, 2, 3].filter((i) => !out(i))
    const saved = trust && inn.length < copies / 2 && inn.length < copies
    if (saved) inn = [0, 1, 2, 3]
    // Until the question has failed often enough, everybody still gets visitors.
    const before = hurt([0, 1, 2, 3]),
      after = inn.length ? hurt(inn) : 100
    return { name, say, ill, inn, saved, lost: (before * wait + after * (length - wait)) / length }
  }
  const list = [
    event(
      'One copy hangs',
      'It’s running, but it doesn’t answer anymore.',
      [1],
      (i) => i === 1 && ask !== 'alive',
      (inn) => (inn.includes(1) ? 100 / inn.length : 0),
    ),
    event(
      'The photos are down',
      'Pages without pictures would still be fine.',
      [],
      () => ask === 'deep',
      () => 0,
    ),
    event(
      'A short hiccup',
      'For 15 seconds, no copy answers in time.',
      [],
      () => false,
      () => 0,
    ),
  ]
  list[2].lost = (100 * 15) / length
  // One missed answer is enough to throw everybody out, and it takes a minute to get back in.
  if (wait <= 10 && ask !== 'alive') {
    const h = list[2]
    if (trust) h.saved = true
    else {
      h.inn = []
      h.lost = (100 * 75) / length
    }
  }
  return { list, lost: list.reduce((n, e) => n + e.lost, 0) / 3 }
}

// ——— An assistant for every program. Where do retries, encryption and measuring live?
export const homes = [
  { key: 'code', name: 'in every program' },
  { key: 'side', name: 'in an assistant next to each copy' },
  { key: 'node', name: 'in one assistant per machine' },
] as const
export type Home = (typeof homes)[number]['key']
export type Mesh = { home: Home; services: number; hops: number; smart: boolean }
export function mesh({ home, services, hops, smart }: Mesh) {
  const copies = services * 3,
    machines = Math.ceil(copies / 12)
  // Milliseconds are for the slowest one in ten calls, as measured by the Istio project for version 1.24.
  const ms = home === 'code' ? 0 : home === 'side' ? 0.63 * hops : (0.16 + (smart ? 0.4 : 0)) * hops,
    mb = home === 'code' ? 0 : home === 'side' ? copies * 60 : machines * 12 + (smart ? 2 * 60 : 0),
    // A new version of the assistant, or of the library in three languages
    days = home === 'code' ? services * 0.5 : home === 'side' ? 1 + copies * 0.02 : 1
  const retries = home !== 'node' || smart
  return { copies, machines, ms, mb, days, retries }
}

// ——— The clock travels along. Five programs in a row, and a customer who leaves after a while.
export const chain = [
  { name: 'Door', work: 20 },
  { name: 'Shop', work: 60 },
  { name: 'Orders', work: 90 },
  { name: 'Florists', work: 120 },
  { name: 'Stock', work: 80 },
] as const
export type Relay = { pass: boolean; spare: boolean; patience: number; slow: number; tries: number }
export type Shift = { at: number; from: number; to: number; late: boolean; try: number }
export function relay({ pass, spare, patience, slow, tries }: Relay) {
  const end = patience,
    spans: Shift[] = []
  // Each program works a little, asks the next one, and waits for it. Its own limit is two seconds.
  let served = 0,
    guess = false
  // With a plan B, Florists stop waiting a little early and answer with yesterday’s numbers.
  const early = 60
  const visit = (i: number, start: number, nth: number): number => {
    const work = i === 4 ? slow : chain[i].work
    // With the time that’s left in the message, a program doesn’t even start what it can’t finish.
    const left = end - start
    if (pass && left < chain[i].work) return start
    let t = start + work
    if (pass) t = Math.min(t, end)
    spans.push({ at: i, from: start, to: t, late: false, try: nth })
    if (pass && t >= end) return t
    if (i === 4) {
      served++
      return t
    }
    const until = spare && i === 3 ? (pass ? end - early : t + 2000 - early) : Infinity
    for (let k = 1; k <= (i === 3 ? tries : 1); k++) {
      const back = visit(i + 1, t, k),
        limit = t + 2000
      if (back > until) {
        // What was asked for is still being worked on, unless the time was in the message.
        if (pass) spans.at(-1)!.to = until
        guess = true
        return until + 20
      }
      t = pass ? Math.min(back, end) : Math.min(back, limit)
      if (back <= limit && (!pass || back < end)) break
    }
    return t
  }
  const done = visit(0, 0, 1)
  let useful = 0,
    wasted = 0
  for (const s of spans) {
    const inTime = Math.max(0, Math.min(s.to, end) - s.from)
    useful += inTime
    wasted += s.to - s.from - inTime
  }
  // If the customer never sees an answer, the work before that was for nothing as well, but nobody could know.
  return {
    spans,
    done,
    wasted,
    useful,
    happy: done < end && (served > 0 || guess),
    guess,
    end: Math.max(done, end),
  }
}

// ——— One screen, six kitchens. A home screen that needs six services.
export const dishes = [
  { key: 'catalog', name: 'Bouquets', ms: 60, tail: 110, up: 99.95, core: true },
  { key: 'prices', name: 'Prices', ms: 45, tail: 80, up: 99.95, core: true },
  { key: 'delivery', name: 'Delivery day', ms: 90, tail: 200, up: 99.9, core: false },
  { key: 'friends', name: 'For you', ms: 210, tail: 900, up: 99, core: false },
  { key: 'reviews', name: 'Reviews', ms: 120, tail: 420, up: 99.5, core: false },
  { key: 'points', name: 'Points', ms: 80, tail: 600, up: 98.5, core: false },
] as const
export type Dish = (typeof dishes)[number]['key']
export type Serve = 'need' | 'maybe' | 'later'
export type Table = { plan: Record<Dish, Serve>; together: boolean; cap: number }
const visits = 4000
const draws = (() => {
  const roll = dice(41)
  return Array.from({ length: visits }, () =>
    dishes.map((d) => ({
      // Most answers are quick. Some take much longer.
      ms: d.ms * (0.7 + 0.5 * roll()) + (roll() < 0.06 ? d.tail * (0.6 + 1.2 * roll()) : 0),
      up: roll() * 100 < d.up,
    })),
  )
})()
export function dinner({ plan, together, cap }: Table) {
  const times: number[] = [],
    there = dishes.map(() => 0)
  let broken = 0
  for (const one of draws) {
    let t = 30,
      bad = false
    const got: number[] = []
    dishes.forEach((d, i) => {
      const how = plan[d.key],
        { ms, up } = one[i]
      // It arrives after the first screen, if it’s there at all.
      if (how === 'later') return void (up && got.push(i))
      const took = up ? (how === 'maybe' ? Math.min(ms, cap) : ms) : 25
      t = together ? Math.max(t, 30 + took) : t + took
      if (up && (how === 'need' || ms <= cap)) got.push(i)
      else if (how === 'need') bad = true
    })
    times.push(t)
    if (bad) broken++
    else got.forEach((i) => there[i]++)
  }
  times.sort((a, b) => a - b)
  return {
    typical: times[visits / 2],
    slow: times[Math.floor(visits * 0.95)],
    broken: (100 * broken) / visits,
    there: there.map((n) => n / visits),
    parts: there.reduce((a, b) => a + b, 0) / visits,
    // Without bouquets and prices, there’s nothing to buy.
    empty: dishes.filter((d) => d.core && plan[d.key] !== 'need').length,
    jumps: dishes.filter((d) => plan[d.key] === 'later').length,
  }
}
