import { dice } from './goal.ts'

// The calculations behind the seventh unit of Networking: programs that talk to each other.

// ——— A file that answers
export const serverLines = [
  'open a socket',
  'take port 8000',
  'listen',
  'accept a guest',
  'read the question',
  'write the answer',
  'hang up',
] as const
export const guestLines = [
  'open a socket',
  'connect to port 8000',
  'write the question',
  'read the answer',
  'hang up',
] as const
export type Guest = {
  line: number
  state: 'none' | 'queue' | 'in' | 'refused' | 'done'
  asked: boolean
  answered: boolean
}
export type Shop = {
  line: number
  open: boolean
  queue: number[]
  now: number | null
  guests: Guest[]
  served: number
  said: string
  refused: number
}
const nobody = (): Guest => ({ line: 0, state: 'none', asked: false, answered: false })
export const shop = (): Shop => ({
  line: 0,
  open: false,
  queue: [],
  now: null,
  guests: [nobody(), nobody()],
  served: 0,
  refused: 0,
  said: '',
})
export const names = ['Ana', 'Ben'] as const
// Would the server's next line have to wait?
export function serverWaits(s: Shop) {
  if (s.line === 3) return !s.queue.length
  if (s.line === 4) return s.now !== null && !s.guests[s.now].asked
  return false
}
export function guestWaits(s: Shop, who: number) {
  const g = s.guests[who]
  return g.line === 3 && !g.answered
}
export function serverStep(s: Shop): Shop {
  if (serverWaits(s))
    return {
      ...s,
      said: s.line === 3 ? 'accept waits. Nobody is there.' : 'read waits. No question yet.',
    }
  const n = { ...s, queue: [...s.queue], guests: s.guests.map((g) => ({ ...g })), line: s.line + 1 }
  n.said = `The server: ${serverLines[s.line]}.`
  if (s.line === 2) n.open = true
  if (s.line === 3) {
    n.now = n.queue.shift()!
    n.guests[n.now].state = 'in'
    n.said = `The server takes ${names[n.now]} from the line and gets a new socket just for them.`
  }
  if (s.line === 5) n.guests[s.now!].answered = true
  if (s.line === 6) {
    n.served++
    n.now = null
    n.line = 3
    n.said = 'The server hangs up and goes back to accept.'
  }
  return n
}
export function guestStep(s: Shop, who: number): Shop {
  const g = s.guests[who]
  if (g.state === 'done') return s
  if (guestWaits(s, who)) return { ...s, said: `${names[who]} waits for the answer.` }
  const n = { ...s, queue: [...s.queue], guests: s.guests.map((x) => ({ ...x })) },
    me = n.guests[who]
  n.said = `${names[who]}: ${guestLines[g.line]}.`
  if (g.line === 1) {
    if (!s.open) {
      me.state = 'refused'
      n.refused++
      n.said = `Connection refused. Nobody is listening on port 8000 yet.`
      return n
    }
    me.state = 'queue'
    n.queue.push(who)
    n.said = `${names[who]} is connected and stands in line. The server’s program doesn’t even know yet.`
  }
  if (g.line === 2) me.asked = true
  me.line++
  if (me.line === guestLines.length) me.state = 'done'
  return n
}

// ——— A stream has no messages
export type Frame = 'none' | 'line' | 'length'
export const letters = ['HELLO', 'BUY 2', 'BYE'] as const
export const tricky = 'BUY\n2'
export function wrap(frame: Frame, odd: boolean) {
  return letters
    .map((m, i) => (odd && i === 1 ? tricky : m))
    .map((m) => (frame === 'line' ? m + '\n' : frame === 'length' ? m.length + ':' + m : m))
    .join('')
}
export function unwrap(frame: Frame, reads: string[]) {
  if (frame === 'none') return reads
  const all = reads.join('')
  if (frame === 'line') return all.split('\n').slice(0, -1)
  const out: string[] = []
  for (let at = 0; at < all.length;) {
    const colon = all.indexOf(':', at),
      size = Number(all.slice(at, colon))
    out.push(all.slice(colon + 1, colon + 1 + size))
    at = colon + 1 + size
  }
  return out
}
// The network cuts the stream wherever it likes.
export function slices(text: string, seed: number, big: boolean) {
  if (big) return [text]
  const roll = dice(seed),
    out: string[] = []
  for (let at = 0; at < text.length;) {
    const size = 2 + Math.floor(roll() * 6)
    out.push(text.slice(at, at + size))
    at += size
  }
  return out
}

// ——— Ten thousand guests, one waiter
export type Staff = 'each' | 'one' | 'loop' | 'helpers'
// Guests order rarely. An order takes `work` ms, and one guest may want a feast that takes 200 ms.
export function restaurant(staff: Staff, guests: number, feast: boolean) {
  const orders = guests * 0.02, // per second
    work = 0.4, // ms
    busy = orders * work * 0.001
  if (staff === 'each') {
    const memory = guests * 1.1 + 20 // MB, one thread with its stack for each guest
    const crowd = guests / 4000
    return { memory, wait: 1 + crowd ** 2 * 3, waiters: guests, ok: memory < 8000 }
  }
  if (staff === 'one')
    return { memory: 20, wait: guests > 1 ? guests * 500 : 1, waiters: 1, ok: guests < 5 }
  const memory = 20 + guests * 0.012,
    line = busy < 0.98 ? (work * busy) / (1 - busy) : 9999
  if (staff === 'loop')
    return { memory, wait: 0.5 + line + (feast ? 200 : 0), waiters: 1, ok: !feast && busy < 0.9 }
  return { memory: memory + 30, wait: 0.6 + line, waiters: 1, ok: busy < 0.9 }
}

// ——— Try again, but not all at once
export type Again = 'now' | 'second' | 'double' | 'dice'
export const crew = 200
export const canDo = 30 // requests per second
// The server is gone for eight seconds. Every phone tries again by the same rule. 100 ms per slot.
export function comeback(rule: Again, seed: number, gone = 8, long = 60) {
  const roll = dice(seed),
    slots = Array(long * 5).fill(0) as number[]
  const next = Array.from({ length: crew }, () => roll() * 0.25),
    tries = Array(crew).fill(0) as number[],
    done = Array(crew).fill(Infinity) as number[]
  let total = 0
  for (let s = 0; s < slots.length; s++) {
    const now = s / 5,
      here: number[] = []
    for (let i = 0; i < crew; i++) if (done[i] === Infinity && next[i] <= now) here.push(i)
    slots[s] = here.length
    total += here.length
    // An overloaded server gets less done, because saying no takes time as well.
    const able =
      now < gone ? 0 : Math.max(1, Math.round((canDo / 5) * Math.min(1, 24 / Math.max(1, here.length))))
    here.sort(() => roll() - 0.5)
    here.forEach((i, k) => {
      if (k < able) done[i] = now
      else {
        const n = tries[i]++,
          pause = rule === 'now' ? 0.2 : rule === 'second' ? 1 : Math.min(16, 0.5 * 2 ** n)
        next[i] = now + (rule === 'dice' ? Math.max(0.2, roll() * pause) : pause)
      }
    })
  }
  const last = Math.max(...done),
    after = slots.slice(gone * 5)
  return { slots, total, last, peak: Math.max(...after) * 5 }
}

// ——— Which end first?
export type Order = 'little' | 'big'
export const bytes = (n: number, size: number, order: Order) => {
  const list = Array.from({ length: size }, (_, i) => Math.floor(n / 256 ** (size - 1 - i)) % 256)
  return order === 'big' ? list : list.reverse()
}
export const number = (list: number[], order: Order) =>
  (order === 'big' ? list : [...list].reverse()).reduce((n, b) => n * 256 + b, 0)

// ——— Is there a printer here?
export type Ask = 'all' | 'group' | 'list'
export const devices = 24
export const printer = 17
export const family = [3, 8, 17] // devices that joined the group for finding things
// Device 0 asks. The printer may be in the other network, beyond the router.
export function search(ask: Ask, away: boolean, relay: boolean, smart: boolean) {
  const mine = (i: number) => !away || i < 12
  const heard = Array.from({ length: devices }, (_, i) => {
    if (i === 0) return false
    if (ask === 'list') return false
    if (!mine(i) && !(relay && ask === 'group')) return false
    if (ask === 'all') return true
    return smart ? family.includes(i) : true
  })
  const woken = heard.filter((h, i) => h && (ask === 'all' || family.includes(i))).length
  return {
    heard,
    awake: heard.map((h, i) => h && (ask === 'all' || family.includes(i))),
    woken: ask === 'list' ? 1 : woken,
    found: ask === 'list' || heard[printer],
  }
}

// ——— One address, many machines
export type Deal = 'turn' | 'least' | 'hash'
export type Fault = 'none' | 'slow' | 'broken'
export function balance(deal: Deal, fault: Fault, check: boolean, seed: number, count = 600) {
  const roll = dice(seed),
    free = [0, 0, 0, 0].map(() => [] as number[]), // when each running request ends
    got = [0, 0, 0, 0],
    waits: number[] = []
  let failed = 0,
    turn = 0
  // Every guest comes back several times, and a few come far more often than others.
  for (let k = 0; k < count; k++) {
    const now = k * 6,
      guest = Math.floor(roll() ** 2 * 40)
    free.forEach((f, i) => (free[i] = f.filter((t) => t > now)))
    const open = [0, 1, 2, 3].filter((i) => !(check && fault === 'broken' && i === 2 && k > 8))
    let to: number
    if (deal === 'turn') to = open[turn++ % open.length]
    else if (deal === 'hash') to = open[(guest * 7 + 3) % open.length]
    else to = open.reduce((a, b) => (free[b].length < free[a].length ? b : a))
    got[to]++
    if (fault === 'broken' && to === 2) {
      // It answers at once, with an error.
      failed++
      free[to].push(now + 1)
      continue
    }
    const work = (8 + roll() * 16) * (fault === 'slow' && to === 1 ? 5 : 1),
      start = Math.max(now, ...free[to])
    free[to].push(start + work)
    waits.push(start - now)
  }
  waits.sort((a, b) => a - b)
  return { got, failed: (100 * failed) / count, wait: waits[Math.floor(waits.length * 0.95)] ?? 0 }
}

// ——— Did the ball hit?
export const pace = 5 // meters per second
export const body = 0.5 // meters wide
export type Match = { ping: number; ticks: number; rewind: boolean; limit: number }
// The shooter sees the runner where they were. The server decides.
export function shot({ ping, ticks, rewind, limit }: Match) {
  const tick = 1000 / ticks,
    smooth = 2 * tick, // the picture is kept smooth between two updates
    behind = ping / 2 + smooth, // how old the picture of the shooter is
    arrive = ping / 2 + tick / 2, // until the server hears about the shot
    old = behind + arrive,
    off = (old / 1000) * pace,
    back = rewind ? Math.min(old, limit) : 0,
    miss = ((old - back) / 1000) * pace
  return { behind, arrive, old, off, back, miss, hit: miss < body / 2, unfair: rewind ? back : 0 }
}
