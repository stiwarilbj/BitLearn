import { apart, roundTrip, type City } from '../read/world.ts'
import { dice } from './goal.ts'

// Models for the first unit of Internet Fundamentals: one click, shared lines, distance and Wi-Fi.

// One visit to a small shop. Each helper can be missing, and the browser says so in its own words.
export const helpers = {
  wifi: 'Wi-Fi router',
  names: 'Name server',
  lock: 'Certificate',
  shop: 'Shop’s server',
  photos: 'Picture server',
}
export type Helper = keyof typeof helpers
export type Stop = { name: string; say: string; ms: number; to: number; ok: boolean }
const errors: Record<Exclude<Helper, 'photos'>, string> = {
  wifi: 'You’re offline',
  names: 'Can’t find shop.example',
  lock: 'This connection isn’t private',
  shop: 'shop.example took too long to answer',
}
export function visit(broken: Helper[], again = false) {
  const off = (h: Helper) => broken.includes(h),
    stops: Stop[] = []
  let failed: keyof typeof errors | undefined
  const add = (name: string, say: string, ms: number, to: number, needs?: Helper) => {
    if (failed) return
    const ok = !needs || !off(needs)
    stops.push({ name, say, ms, to, ok })
    if (!ok && needs !== 'photos') failed = needs as keyof typeof errors
  }
  add('Leave the house', 'Your click becomes a message and flies to the router.', 3, 1, 'wifi')
  if (!again)
    add('Find the address', 'Where is shop.example? The name server knows its number.', 22, 2, 'names')
  add('Shake hands', 'Hello? Hello! Both sides now know that the other one listens.', 40, 3, 'shop')
  add('Agree on a lock', 'The shop shows its certificate, and both sides make a key.', 40, 3, 'lock')
  add('Ask for the page', 'The request goes out, the shop puts the page together.', 95, 3)
  if (!again) add('Fetch the pictures', 'Six photos come from a server nearby.', 60, 4, 'photos')
  const ms = stops.reduce((s, x) => s + x.ms, 0),
    words = !failed,
    pictures = words && (again || !off('photos'))
  return { stops, ms, words, pictures, error: failed && errors[failed] }
}

// Homes on one line. Each needs one unit while it is busy, and the line carries ten.
export const room = 10
export const share = (homes: number, busy: number) => {
  // The chance that more than ten are busy at the same moment
  let p = (1 - busy) ** homes,
    sum = 0
  for (let k = 0; k <= Math.min(room, homes); k++) {
    sum += p
    p *= ((homes - k) / (k + 1)) * (busy / (1 - busy))
  }
  return homes <= room ? 0 : Math.max(0, 100 * (1 - sum))
}
export function moment(homes: number, busy: number, seed: number) {
  const roll = dice(seed * 7919 + 13)
  return Array.from({ length: homes }, () => roll() < busy)
}

// Four ways to bring data to a friend 300 kilometers away. Speeds are megabits per second.
export const loads = {
  message: ['a message', 0.002],
  photo: ['a photo', 4],
  movie: ['a movie', 6000],
  archive: ['a film archive', 20_000_000],
} as const
export type Load = keyof typeof loads
export const ways = {
  fiber: ['Fiber', 1000, 12],
  phone: ['Phone', 60, 45],
  sky: ['High satellite', 100, 600],
  van: ['A van full of disks', 0, 0],
} as const
export type Way = keyof typeof ways
// Seconds until the first and the last piece has arrived. `trips` are questions asked one by one.
export function haul(way: Way, load: Load, trips = 1) {
  if (way === 'van') return { first: 4 * 3600, last: 4 * 3600 }
  const [, speed, ms] = ways[way],
    first = (trips * ms) / 1000
  return { first, last: first + (loads[load][1] * 8) / speed }
}
export const spell = (s: number) =>
  s < 0.0995
    ? Math.max(1, Math.round(s * 1000)) + ' ms'
    : s < 60
      ? s.toFixed(1).replace(/\.0$/, '') + ' s'
      : s < 3600
        ? Math.round(s / 60) + ' min'
        : s < 172800
          ? (s / 3600).toFixed(1).replace(/\.0$/, '') + ' hours'
          : Math.round(s / 86400) + ' days'

// A cable has to go around the land. A satellite link goes up, along and down, at the speed of light.
export const pairs = {
  atlantic: ['London', 'New York', 1.15],
  asia: ['London', 'Singapore', 1.55],
  africa: ['Lagos', 'Lisbon', 1.6],
} as const satisfies Record<string, readonly [City, City, number]>
export type Pair = keyof typeof pairs
const earth = 6371,
  light = 299.8
export function orbit(pair: Pair, height: number) {
  const [a, b, detour] = pairs[pair],
    km = apart(a, b)
  const cable = roundTrip(km * detour)
  // High satellites see both ends at once. Low ones pass the message on to each other.
  const angle = km / earth,
    r = earth + height
  const seen = Math.acos(earth / r) * 2
  const leg = Math.sqrt(earth ** 2 + r ** 2 - 2 * earth * r * Math.cos(Math.min(angle, seen) / 2))
  const along = angle > seen ? (angle - seen) * r : 0
  const sky = (2 * (2 * leg + along)) / light
  return { km, cable, sky, hops: Math.max(1, Math.ceil(angle / seen)) }
}

// A flat on a grid of 12 by 8 squares. Walls stand between two squares.
export const flat = { w: 12, h: 8 }
export type Wall = [x1: number, y1: number, x2: number, y2: number, thick: number]
export const walls: Wall[] = [
  [4, 0, 4, 5, 1],
  [8, 0, 8, 3, 1],
  [8, 4, 8, 8, 2],
  [0, 5, 3, 5, 1],
  [4, 5, 7, 5, 1],
  [8, 4, 12, 4, 2],
]
export const devices = [
  ['Laptop', 1, 1],
  ['TV', 6, 1],
  ['Tablet', 10, 1],
  ['Phone', 1, 6],
  ['Printer', 10, 6],
] as const
export type Band = 'low' | 'high'
const crosses = (a: number[], b: number[], [x1, y1, x2, y2]: Wall) => {
  const side = (px: number, py: number) => (x2 - x1) * (py - y1) - (y2 - y1) * (px - x1)
  const turn = (px: number, py: number) => (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])
  return side(a[0], a[1]) * side(b[0], b[1]) < 0 && turn(x1, y1) * turn(x2, y2) < 0
}
// Received strength in decibels. Every doubling of the distance costs 6, and walls cost extra.
export function signal(box: number[], x: number, y: number, band: Band) {
  const [a, b] = [
    [box[0] + 0.5, box[1] + 0.51],
    [x + 0.5, y + 0.5],
  ]
  const meters = Math.max(0.6, Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.1)
  const blocked = walls.reduce((s, w) => s + (crosses(a, b, w) ? w[4] : 0), 0)
  return -(band === 'low' ? 40 : 47) - 20 * Math.log10(meters) - blocked * (band === 'low' ? 4 : 8)
}
export const best = (boxes: number[][], x: number, y: number, band: Band) =>
  Math.max(...boxes.map((b) => signal(b, x, y, band)))
export const verdict = (db: number) => (db > -58 ? 2 : db > -67 ? 1 : 0)
// Megabits per second that are left for real use
export const speed = (db: number, band: Band) => {
  const top = band === 'low' ? 90 : 600
  return Math.max(0, Math.round(top * Math.min(1, Math.max(0, (db + 82) / 34)) ** 1.5))
}

// Labels that every packet carries, from the inside out
export const labels = [
  ['Lock', 'TLS', 22, 'your browser'],
  ['Order and receipts', 'TCP', 20, 'your computer'],
  ['Address', 'IP', 20, 'every router'],
  ['Next box on the wire', 'Ethernet', 18, 'your router'],
] as const
export const biggest = 1500 - 20 - 20 - 22
export function pack(bytes: number) {
  const sizes = Array.from({ length: Math.max(1, Math.ceil(bytes / biggest)) }, (_, i) =>
    Math.min(biggest, bytes - i * biggest),
  )
  const extra = sizes.length * labels.reduce((s, l) => s + l[2], 0)
  return { sizes, extra, all: bytes + extra, share: (100 * extra) / (bytes + extra) }
}

// A small provider and the networks its customers want. Traffic in gigabits per second.
export const others = [
  ['Video', 4.5, 'meets here'],
  ['Social', 2, 'meets here'],
  ['Cloud', 1.5, 'meets here'],
  ['Games', 0.8, ''],
  ['The rest', 1.2, ''],
] as const
export type Deal = { exchange: boolean; shelf: boolean }
export function peers({ exchange, shelf }: Deal) {
  const rows = others.map(([name, gigs, meets]) => {
    const by: 'shelf' | 'exchange' | 'transit' =
      name === 'Video' && shelf ? 'shelf' : exchange && meets ? 'exchange' : 'transit'
    return { name, gigs, by, ms: { shelf: 2, exchange: 6, transit: 31 }[by] }
  })
  const all = rows.reduce((s, r) => s + r.gigs, 0),
    paid = rows.filter((r) => r.by === 'transit').reduce((s, r) => s + r.gigs, 0)
  // Paid traffic costs 400 dollars per gigabit. The other two have a fixed price.
  const cost = Math.round(paid * 400 + (exchange ? 700 : 0) + (shelf ? 150 : 0))
  return { rows, cost, ms: rows.reduce((s, r) => s + r.gigs * r.ms, 0) / all, paid }
}

// A video call through four sections. Each one adds delay, unevenness and loss.
export type Mess = { oven: boolean; upload: boolean; evening: boolean }
export type Cure = { cable: boolean; polite: boolean; near: boolean }
export function choppy({ oven, upload, evening }: Mess, { cable, polite, near }: Cure) {
  const wifi = { ms: cable ? 1 : 4, shake: cable ? 0.3 : 3, loss: 0 }
  if (oven && !cable) Object.assign(wifi, { ms: 9, shake: 28, loss: 7 })
  const line = { ms: 9, shake: 2, loss: 0 }
  // A full queue in the router: everything waits behind the upload.
  if (upload) Object.assign(line, polite ? { ms: 13, shake: 4 } : { ms: 240, shake: 70, loss: 2 })
  const far = { ms: near ? 14 : 45, shake: 3, loss: 0 }
  if (evening) Object.assign(far, near ? { ms: 16, shake: 5 } : { ms: 95, shake: 34, loss: 3 })
  const parts = [wifi, line, far]
  const upto = parts.map((_, i) => {
    const list = parts.slice(0, i + 1)
    return {
      ms: list.reduce((s, p) => s + p.ms, 0),
      shake: Math.hypot(...list.map((p) => p.shake)),
      loss: 100 * (1 - list.reduce((s, p) => s * (1 - p.loss / 100), 1)),
    }
  })
  const end = upto[2]
  const quality = Math.round(
    Math.max(5, 100 - Math.max(0, end.ms - 90) * 0.16 - Math.max(0, end.shake - 8) * 0.7 - end.loss * 5),
  )
  return { upto, quality }
}
// Forty pings with that delay, unevenness and loss. Lost ones are missing.
export function pings({ ms, shake, loss }: { ms: number; shake: number; loss: number }, seed: number) {
  const roll = dice(seed * 31 + 5)
  return Array.from({ length: 40 }, () => {
    const lost = roll() * 100 < loss,
      jump = roll()
    return lost ? undefined : ms + shake * (jump < 0.72 ? jump * 0.5 : (jump - 0.6) * 4)
  })
}
