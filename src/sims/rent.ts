// The calculations behind the first unit of Cloud Computing: renting a computer

// ——— Somebody else’s computer
export const days = {
  evening: {
    name: 'A shop in the evening',
    need: [3, 2, 1, 1, 1, 1, 2, 3, 4, 4, 5, 5, 6, 5, 5, 6, 7, 9, 12, 14, 12, 9, 6, 4],
  },
  office: {
    name: 'An office from 9 to 5',
    need: [0, 0, 0, 0, 0, 0, 0, 2, 8, 10, 10, 10, 10, 10, 10, 10, 9, 3, 1, 0, 0, 0, 0, 0],
  },
  steady: {
    name: 'A radio station',
    need: [6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 6],
  },
} as const
export type Day = keyof typeof days
// A machine you own costs $1.20 a day, busy or not. A rented one costs 10 cents an hour.
export const ownDay = 1.2
export const rentHour = 0.1
export function rentbuy(day: Day, own: number, price = rentHour) {
  const hours = days[day].need.map((n) => ({
    busy: Math.min(n, own),
    idle: Math.max(0, own - n),
    rented: Math.max(0, n - own),
  }))
  const sum = (k: 'busy' | 'idle' | 'rented') => hours.reduce((n, h) => n + h[k], 0),
    rented = sum('rented')
  return {
    hours,
    busy: sum('busy'),
    idle: sum('idle'),
    rented,
    cost: own * ownDay + rented * price,
    // How many hours a day the last machine you bought has something to do
    last: own ? days[day].need.filter((n) => n >= own).length : 0,
  }
}

// ——— Neighbors you never meet
export const room = { cores: 16, gb: 64 }
export const guests = [
  { name: 'A', cores: 4, gb: 16 },
  { name: 'B', cores: 8, gb: 16 },
  { name: 'C', cores: 2, gb: 16 },
  { name: 'D', cores: 4, gb: 32 },
  { name: 'E', cores: 8, gb: 32 },
  { name: 'F', cores: 4, gb: 16 },
  { name: 'G', cores: 2, gb: 8 },
  { name: 'H', cores: 8, gb: 16 },
  { name: 'I', cores: 4, gb: 32 },
  { name: 'J', cores: 2, gb: 4 },
] as const
// `home` holds the host of each guest, or −1 while it’s waiting.
export function hosts(home: readonly number[], n = 3) {
  return Array.from({ length: n }, (_, h) => {
    const list = guests.flatMap((g, i) => (home[i] === h ? [i] : [])),
      cores = list.reduce((s, i) => s + guests[i].cores, 0),
      gb = list.reduce((s, i) => s + guests[i].gb, 0)
    return { list, cores, gb, free: { cores: room.cores - cores, gb: room.gb - gb } }
  })
}
export const fits = (home: readonly number[], guest: number, host: number) => {
  const { free } = hosts(home.map((h, i) => (i === guest ? -1 : h)))[host]
  return guests[guest].cores <= free.cores && guests[guest].gb <= free.gb
}
// Everybody goes to the first host with room, in this order.
export function firstFit(order: readonly number[], n = 3) {
  const home: number[] = guests.map(() => -1)
  for (const i of order) {
    const h = Array.from({ length: n }, (_, k) => k).find((k) => fits(home, i, k))
    if (h !== undefined) home[i] = h
  }
  return home
}

// ——— Choosing from the menu
export const families = [
  { key: 'even', name: 'All-rounder', gb: 4, price: 0.05, say: '4 GB for each core' },
  { key: 'think', name: 'Thinker', gb: 2, price: 0.043, say: '2 GB for each core' },
  { key: 'hold', name: 'Elephant', gb: 8, price: 0.066, say: '8 GB for each core' },
] as const
export const sizes = [2, 4, 8, 16] as const
export const jobs = [
  { key: 'page', name: 'Web page', cores: 1.5, gb: 3 },
  { key: 'print', name: 'Print pictures', cores: 12, gb: 20 },
  { key: 'orders', name: 'Order database', cores: 3, gb: 50 },
] as const
export type Order = { family: number; size: number }
export function fitOut(job: number, o: Order) {
  const f = families[o.family],
    cores = sizes[o.size],
    gb = cores * f.gb,
    cpu = jobs[job].cores / cores,
    memory = jobs[job].gb / gb
  return {
    cores,
    gb,
    cpu,
    memory,
    month: cores * f.price * 730,
    // Above 80 percent, there’s no air left for a busy minute.
    tight: cpu > 0.8 || memory > 0.8,
    broken: cpu > 1 || memory > 1,
  }
}
export const wholeMenu = (list: readonly Order[]) => {
  const all = list.map((o, i) => fitOut(i, o))
  return {
    all,
    month: all.reduce((n, x) => n + x.month, 0),
    tight: all.filter((x) => x.tight).length,
  }
}

// ——— Saving up for later
export const small = [
  { key: 'mini', name: 'Mini', base: 0.1, month: 7 },
  { key: 'small', name: 'Small', base: 0.2, month: 14 },
  { key: 'full', name: 'A full core', base: 1, month: 36 },
] as const
// What the shop needs anyway, as a share of the core
export const shopLoad = Array.from({ length: 24 }, (_, h) =>
  h < 7 ? 0.03 : h < 18 ? 0.08 : h < 22 ? 0.2 : 0.05,
)
export function credits(size: number, start: number, work: number) {
  const { base } = small[size],
    most = base * 60 * 24
  let saved = Math.min(30, most),
    left = work,
    slowed = 0,
    end = -1
  const line = [saved],
    used: number[] = [],
    wanted: number[] = []
  for (let h = 0; h < 24; h++) {
    const want = Math.min(60, shopLoad[h] * 60 + (h >= start ? left : 0)),
      earned = base * 60,
      got = base === 1 ? want : Math.min(want, saved + earned)
    if (got < want - 0.01) slowed++
    saved = Math.min(most, Math.max(0, saved + earned - got))
    if (h >= start && left > 0) {
      left -= Math.max(0, got - shopLoad[h] * 60)
      if (left <= 0.01) {
        left = 0
        end = h + 1
      }
    }
    line.push(base === 1 ? 0 : saved)
    used.push(got / 60)
    wanted.push(want / 60)
  }
  return { line, used, wanted, slowed, left, end, most, done: end > 0 }
}

// ——— Ready to serve
export const chores = [
  { key: 'updates', name: 'Updates of the system', time: 80 },
  { key: 'tools', name: 'Language and libraries', time: 140 },
  { key: 'app', name: 'Your program', time: 20 },
  { key: 'secret', name: 'Password of the database', time: 2 },
  { key: 'warm', name: 'Fill the cache', time: 30 },
] as const
export type Chore = (typeof chores)[number]['key']
export function bake(inside: readonly Chore[], every: number) {
  const steps = [
    { name: 'Start the machine', time: 25 },
    ...chores.filter((c) => !inside.includes(c.key)).map((c) => ({ name: c.name, time: c.time })),
  ]
  let at = 0
  const spans = steps.map((s) => ({ ...s, from: at, to: (at += s.time) })),
    old = inside.includes('updates') || inside.includes('tools') || inside.includes('app')
  return {
    spans,
    ready: at,
    leaked: +inside.includes('secret'),
    // How old the updates in the image are on the worst day
    stale: old ? every : 0,
    builds: inside.length ? Math.round(30 / every) : 0,
    // 40 people come each second, and the machines on hand can take 25.
    waiting: 15 * at,
  }
}

// ——— What’s left in the morning?
export const shelves3 = [
  { key: 'own', name: 'Disk in the machine', price: 0 },
  { key: 'net', name: 'Disk on the network', price: 0.1 },
  { key: 'box', name: 'File storage', price: 0.023 },
] as const
export type Place = (typeof shelves3)[number]['key']
export const things = [
  { name: 'Photos of the customers', gb: 200, dear: true, edits: false },
  { name: 'Database with the orders', gb: 20, dear: true, edits: true },
  { name: 'Small preview pictures', gb: 60, dear: false, edits: false },
] as const
export type Blow = 'restart' | 'stop' | 'broken' | 'delete'
export const blows: Record<Blow, string> = {
  restart: 'Restart',
  stop: 'Stop overnight',
  broken: 'The hardware dies',
  delete: 'Delete the machine',
}
export function morning(where: readonly Place[], blow: Blow | '', keep: boolean) {
  const rows = things.map((t, i) => {
    const p = where[i],
      gone = (p === 'own' && !!blow && blow !== 'restart') || (p === 'net' && blow === 'delete' && !keep)
    return {
      ...t,
      place: p,
      gone,
      // A database changes a few letters in the middle all day. File storage only swaps whole files.
      stuck: p === 'box' && t.edits,
      month: t.gb * shelves3.find((s) => s.key === p)!.price,
    }
  })
  return {
    rows,
    lost: rows.filter((r) => r.gone && r.dear).length,
    stuck: rows.filter((r) => r.stuck).length,
    month: rows.reduce((n, r) => n + r.month, 0),
    again: rows.filter((r) => r.gone && !r.dear).length,
  }
}

// ——— Who does the dishes?
export const layers = [
  { name: 'Building and power', from: 1 },
  { name: 'Hardware', from: 1 },
  { name: 'Operating system', from: 2 },
  { name: 'Language and its patches', from: 3 },
  { name: 'Your program', from: 4 },
  { name: 'Who may do what', from: 9 },
  { name: 'Your data', from: 9 },
] as const
export const levels = [
  'Your own closet',
  'A rented machine',
  'A place to run programs',
  'Functions',
  'A finished app',
] as const
export const year = [
  { month: 'January', say: 'A fan breaks', layer: 1 },
  { month: 'March', say: 'A hole in the operating system', layer: 2 },
  { month: 'April', say: 'The power fails', layer: 0 },
  { month: 'June', say: 'A library of your program has a hole', layer: 4 },
  { month: 'August', say: 'Somebody guesses the password “owl123”', layer: 5 },
  { month: 'September', say: 'A hole in the language', layer: 3 },
  { month: 'November', say: 'A list of customers stands open', layer: 6 },
] as const
export function whose(level: number, done: readonly number[]) {
  const mine = layers.map((l) => level < l.from),
    list = year.map((e) => ({
      ...e,
      by: !mine[e.layer]
        ? ('landlord' as const)
        : done.includes(e.layer)
          ? ('you' as const)
          : ('nobody' as const),
    }))
  return {
    mine,
    list,
    duties: mine.filter(Boolean).length,
    chores: done.filter((d) => mine[d]).length,
    hit: list.filter((e) => e.by === 'nobody').length,
    // Only a finished app leaves no room for a program of your own.
    own: +(level < 4),
  }
}

// ——— Out of the closet
export type Step = 'short' | 'copy' | 'close' | 'sign' | 'open' | 'off'
export type House = {
  at: number // minutes since the start
  old: number // orders in the closet
  moved: number // orders that have been copied
  fresh: number // orders taken by the new shop
  ttl: number
  closed: boolean
  signed: boolean
  away: number // minutes during which nobody could order
  off: boolean
  log: { at: number; say: string; tone: 'good' | 'bad' | 'cool' | 'warm' }[]
}
export const closet = (): House => ({
  at: 0,
  old: 48000,
  moved: 0,
  fresh: 0,
  ttl: 60,
  closed: false,
  signed: false,
  away: 0,
  off: false,
  log: [],
})
// Two orders come in each minute, and a copy moves 100 orders in a minute.
function pass(h: House, minutes: number): House {
  const open = !h.closed && !h.off
  return {
    ...h,
    at: h.at + minutes,
    away: h.away + (h.closed || (h.off && !h.signed) ? minutes : 0),
    old: h.old + (open && !h.signed ? 2 * minutes : 0),
    fresh: h.fresh + (open && h.signed ? 2 * minutes : 0),
  }
}
export function act(h: House, step: Step): House {
  const say = (x: House, text: string, tone: House['log'][number]['tone'] = 'cool') => ({
    ...x,
    log: [...x.log, { at: h.at, say: text, tone }],
  })
  if (step === 'short')
    return say(
      { ...pass(h, 60), ttl: 1 },
      'The old address may only be remembered for a minute now. After an hour, everybody has heard.',
    )
  if (step === 'copy') {
    const n = h.old - h.moved,
      took = Math.max(1, Math.ceil(n / 100)),
      next = pass(h, took)
    return say({ ...next, moved: h.old }, `${n.toLocaleString('en-US')} orders copied in ${took} min`)
  }
  if (step === 'close')
    return say({ ...h, closed: true }, 'The shop says: “Back in a few minutes.”', 'warm')
  if (step === 'sign') {
    // Until the old address is forgotten, visitors still go to the closet.
    const next = pass(h, h.ttl)
    return say(
      { ...next, signed: true },
      `The sign points to the new shop. After ${h.ttl} min, everybody goes there.`,
      'good',
    )
  }
  if (step === 'open') return say({ ...h, closed: false }, 'Open again', 'good')
  return say({ ...h, off: true }, 'The machine in the closet is off.')
}
export const moveOut = (h: House) => ({
  lost: h.old - h.moved,
  // The move is over once visitors can order in the new shop.
  moved: +(h.signed && !h.closed),
  away: h.away,
})
