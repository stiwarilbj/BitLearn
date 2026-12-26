// The calculations behind the last unit of Cloud Computing: moving, mixing and living with clouds

// ——— Seven ways to move
export const ways = [
  { key: 'stay', name: 'leave it there' },
  { key: 'off', name: 'turn it off' },
  { key: 'lift', name: 'move it as it is' },
  { key: 'swap', name: 'swap one part' },
  { key: 'buy', name: 'use a service instead' },
  { key: 'anew', name: 'write it again' },
] as const
export type Way = (typeof ways)[number]['key']
export type Fate = { days: number; month: number; bad?: string }
export const programs: { key: string; name: string; say: string; fate: Record<Way, Fate> }[] = [
  {
    key: 'fax',
    name: 'Fax program',
    say: 'last used in 2019',
    fate: {
      stay: { days: 1, month: 60, bad: 'The basement won’t exist anymore' },
      off: { days: 1, month: 0 },
      lift: { days: 6, month: 60 },
      swap: { days: 9, month: 40 },
      buy: { days: 4, month: 25 },
      anew: { days: 30, month: 5 },
    },
  },
  {
    key: 'pay',
    name: 'Payroll',
    say: 'like in any other company',
    fate: {
      stay: { days: 1, month: 60, bad: 'The basement won’t exist anymore' },
      off: { days: 1, month: 0, bad: 'Nobody gets paid' },
      lift: { days: 8, month: 160 },
      swap: { days: 14, month: 120 },
      buy: { days: 7, month: 80 },
      anew: { days: 90, month: 30 },
    },
  },
  {
    key: 'shop',
    name: 'Card shop',
    say: 'earns the money, is well written',
    fate: {
      stay: { days: 1, month: 60, bad: 'The basement won’t exist anymore' },
      off: { days: 1, month: 0, bad: 'No more orders' },
      lift: { days: 10, month: 380 },
      swap: { days: 16, month: 210 },
      buy: { days: 25, month: 300, bad: 'It can’t do cards with your own handwriting' },
      anew: { days: 80, month: 90 },
    },
  },
  {
    key: 'data',
    name: 'Customer database',
    say: 'updates are done by hand, at night',
    fate: {
      stay: { days: 1, month: 60, bad: 'The basement won’t exist anymore' },
      off: { days: 1, month: 0, bad: 'All customers are gone' },
      lift: { days: 9, month: 260 },
      swap: { days: 11, month: 170 },
      buy: { days: 30, month: 280 },
      anew: { days: 60, month: 120 },
    },
  },
  {
    key: 'cut',
    name: 'Paper cutter',
    say: 'is screwed to the machine in the workshop',
    fate: {
      stay: { days: 2, month: 40 },
      off: { days: 1, month: 0, bad: 'The cutter stands still' },
      lift: { days: 8, month: 90, bad: 'The knife waits for an answer from Frankfurt' },
      swap: { days: 12, month: 80, bad: 'The knife waits for an answer from Frankfurt' },
      buy: { days: 20, month: 200, bad: 'Nobody sells that' },
      anew: { days: 70, month: 60 },
    },
  },
]
export function move(plan: Record<string, Way>) {
  const rows = programs.map((p) => ({ ...p, way: plan[p.key], now: p.fate[plan[p.key]] }))
  return {
    rows,
    days: rows.reduce((n, r) => n + r.now.days, 0),
    month: rows.reduce((n, r) => n + r.now.month, 0),
    bad: rows.filter((r) => r.now.bad),
  }
}

// ——— A truck full of disks
export type Haul = { tb: number; line: number; way: 'line' | 'truck' | 'both'; boxes: number }
// Every day, half a terabyte of new photos comes in, wherever the old ones are at the moment.
export const fresh = 0.5
export function haul({ tb, line, way, boxes }: Haul) {
  const perDay = (line * 0.8 * 86400) / 8e6,
    byLine = tb / perDay,
    // Four days there, copying 25 TB a day into each box, four days back, and reading it all again
    byTruck = 8 + (2 * tb) / (25 * boxes),
    room = boxes * 80,
    truck = way !== 'line',
    fits = room >= tb,
    trip = truck ? byTruck : byLine,
    // What has come in meanwhile and is still missing on the other side
    behind = trip * fresh,
    follow = way === 'both' ? behind / Math.max(0.01, perDay - fresh) : 0,
    // Everything that’s still missing is copied while the shop is closed.
    left = way === 'truck' ? behind : fresh / 24,
    pause = (left / perDay) * 24,
    days = trip + follow
  return {
    perDay,
    byLine,
    byTruck,
    trip,
    follow,
    days,
    pause,
    fits,
    ok: fits || !truck,
    cost: truck ? boxes * 300 + tb * 2 : tb * 0,
  }
}

// ——— Half here, half there
export type Halves = { asks: number; line: 'web' | 'own'; second: boolean; cut: boolean }
export function halves({ asks, line, second, cut }: Halves) {
  const trip = line === 'own' ? 9 : 26,
    now = cut ? 26 : trip,
    works = !cut || second,
    page = 90 + asks * now
  return { trip: now, works, page, cost: (line === 'own' ? 650 : 40) + (second ? 45 : 0) }
}

// ——— How hard is it to leave?
export type Tie = 'special' | 'adapter' | 'plain'
export const pieces = [
  { key: 'boxes', name: 'Boxes', special: [0.5, 25], adapter: [0.8, 12], plain: [1, 3] },
  { key: 'data', name: 'Orders database', special: [0.5, 70], adapter: [1, 35], plain: [1, 10] },
  { key: 'queue', name: 'Letters', special: [0.2, 20], adapter: [0.4, 4], plain: [3, 3] },
  { key: 'report', name: 'Reports', special: [0.3, 40], adapter: [0.8, 25], plain: [4, 8] },
  { key: 'login', name: 'Logins', special: [0.2, 45], adapter: [0.5, 15], plain: [3, 6] },
] as const
export type Piece = (typeof pieces)[number]['key']
// Rights, networks and recipes always have to be written again.
export const always = 25
export function leave(s: Record<Piece, Tie>) {
  const rows = pieces.map((p) => ({ ...p, tie: s[p.key], care: p[s[p.key]][0], exit: p[s[p.key]][1] })),
    care = +rows.reduce((n, r) => n + r.care, 0).toFixed(1),
    exit = rows.reduce((n, r) => n + r.exit, always)
  return { rows, care, exit, three: Math.round(care * 36) }
}

// ——— Close to the camera
export type Spot = 'camera' | 'box' | 'cloud'
export const chores = [
  {
    key: 'hand',
    name: 'Stop the knife if there’s a hand',
    within: 50,
    work: { camera: 12, box: 6, cloud: 4 },
  },
  { key: 'page', name: 'Find crooked pages', within: 500, work: { camera: 1800, box: 90, cloud: 30 } },
  {
    key: 'learn',
    name: 'Learn from a month of pictures',
    within: 0,
    work: { camera: 0, box: 0, cloud: 0 },
  },
] as const
export type Chore = (typeof chores)[number]['key']
export type Workshop = { at: Record<Chore, Spot>; few: boolean; cut: boolean }
export const road = { camera: 0, box: 4, cloud: 90 }
export function workshop({ at, few, cut }: Workshop) {
  // 25 pictures a second, half a megabyte each: 100 Mbit/s. Only one in a hundred is unclear.
  const all = 100,
    sent = at.hand === 'cloud' || at.page === 'cloud' ? all : at.learn === 'cloud' ? (few ? 1 : all) : 0,
    line = 40,
    jam = sent > line,
    rows = chores.map((c) => {
      const spot = at[c.key]
      if (c.key === 'learn')
        return {
          ...c,
          spot,
          ms: 0,
          ok: spot === 'cloud' && !jam,
          say:
            spot === 'cloud'
              ? jam
                ? 'the pictures don’t fit through the line'
                : 'one night'
              : spot === 'box'
                ? 'would take five months'
                : 'far too small for that',
        }
      const ms = road[spot] + c.work[spot] + (jam && spot === 'cloud' ? 2000 : 0),
        dead = cut && spot === 'cloud'
      return {
        ...c,
        spot,
        ms,
        ok: !dead && ms <= c.within,
        say: dead ? 'no answer' : ms.toLocaleString('en-US') + ' ms',
      }
    })
  return { rows, sent, line, jam, ok: rows.filter((r) => r.ok).length }
}

// ——— When the wind blows
export const towns = [
  { key: 'fra', name: 'Frankfurt', price: 1, move: 0, eu: true },
  { key: 'sto', name: 'Stockholm', price: 1.1, move: 9, eu: true },
  { key: 'vir', name: 'Virginia', price: 0.8, move: 24, eu: false },
] as const
export type Town = (typeof towns)[number]['key']
// Grams of CO₂ for each kilowatt-hour, for the next 36 hours from 6 pm on
export const air = (town: Town): number[] =>
  Array.from({ length: 36 }, (_, i) => {
    const h = (18 + i) % 24,
      sun = Math.max(0, Math.sin(((h - 6) / 13) * Math.PI)) * (h >= 6 && h <= 19 ? 1 : 0),
      evening = Math.exp(-(((h - 20) / 3) ** 2))
    if (town === 'sto') return Math.round(28 + 8 * evening)
    if (town === 'vir') return Math.round(390 - 60 * sun + 40 * evening)
    return Math.round(370 - 230 * sun + 90 * evening)
  })
export type Print = { town: Town; start: number; tidy: boolean }
export function wind({ town, start, tidy }: Print) {
  const t = towns.find((x) => x.key === town)!,
    hours = tidy ? 3 : 7,
    list = air(town),
    used = list.slice(start, start + hours),
    // Forty kilowatts while the covers are being computed
    kg = Math.round((used.reduce((a, b) => a + b, 0) * 40) / 100) / 10,
    end = start + hours
  return {
    hours,
    end,
    kg,
    cost: Math.round(hours * 8 * t.price + t.move),
    list,
    eu: t.eu,
    ok: t.eu && end <= 30,
  }
}

// ——— December
export type City = 'fra' | 'vir' | 'syd'
export const cities = [
  { key: 'fra', name: 'Frankfurt' },
  { key: 'vir', name: 'Virginia' },
  { key: 'syd', name: 'Sydney' },
] as const
export const crowd = [
  { key: 'eva', name: 'Vienna', part: 0.5, to: { fra: 15, vir: 105, syd: 290 } },
  { key: 'ben', name: 'New York', part: 0.35, to: { fra: 90, vir: 12, syd: 210 } },
  { key: 'noor', name: 'Sydney', part: 0.15, to: { fra: 285, vir: 205, syd: 6 } },
] as const
export type Mode = 'copy' | 'warm' | 'live'
export type Plan = { main: City; second: City; mode: Mode; size: number; spare: number }
// In December, 12 machines are busy. Each costs $150 a month, each database $500.
export const december = 12
export function finale({ main, second, mode, size, spare }: Plan, out: boolean) {
  const other = mode === 'copy' ? 0 : spare,
    near = (c: (typeof crowd)[number]) =>
      out ? second : mode === 'live' ? (c.to[main] <= c.to[second] ? main : second) : main,
    load = { [main]: 0, [second]: 0 } as Record<City, number>
  crowd.forEach((c) => (load[near(c)] += c.part * december))
  const room = (c: City) => (c === main ? size : other || (out ? december : 0)),
    rows = crowd.map((c) => {
      const at = near(c),
        full = load[at] / Math.max(0.1, room(at))
      // One trip for the request and one for the picture, plus the time a machine needs
      return {
        ...c,
        at,
        ms: Math.round(2 * c.to[at] + (full <= 0.85 ? 80 : 80 + (full - 0.85) * 900)),
        full,
      }
    }),
    ms = Math.round(rows.reduce((n, r) => n + r.ms * r.part, 0)),
    most = Math.max(...rows.map((r) => r.full)),
    turned = Math.round(Math.max(0, 1 - 1 / most) * 100),
    // From the outage until visitors are answered again, in minutes
    back = mode === 'copy' ? 190 : mode === 'warm' ? 12 : 2,
    lost = mode === 'copy' ? 60 : 3 / 60,
    cost = size * 150 + 500 + (mode === 'copy' ? 90 : other * 150 + 500) + 200
  return { rows, ms, most, turned, back, lost, cost, same: main === second }
}
