import { dice } from './goal.ts'

// The calculations behind the sixth unit of Networking: TCP from the inside.

// ——— One missing piece
export type Mend = 'one' | 'back' | 'pick'
export const pieces = 12
export type Cell = { n: number; state: 'ok' | 'lost' | 'waste' }
// Each round, a window of packets goes out. Packets in `lost` don't arrive on their first journey.
export function repeat(mode: Mend, window: number, lost: readonly number[]) {
  const got = new Set<number>(),
    tried = new Set<number>(),
    rounds: Cell[][] = [],
    wide = mode === 'one' ? 1 : window
  let base = 0,
    sent = 0
  while (base < pieces && rounds.length < 40) {
    const row: Cell[] = []
    let gap = false
    for (let n = base; n < Math.min(pieces, base + wide); n++) {
      if (mode === 'pick' && got.has(n)) continue
      sent++
      if (lost.includes(n) && !tried.has(n)) {
        tried.add(n)
        row.push({ n, state: 'lost' })
        gap = true
      } else if (mode === 'back' && gap) row.push({ n, state: 'waste' })
      else {
        got.add(n)
        row.push({ n, state: 'ok' })
      }
    }
    while (got.has(base)) base++
    rounds.push(row)
  }
  return { rounds, sent, extra: sent - pieces }
}

// ——— How long is too long?
export type Timer = 'fixed' | 'double' | 'learn'
// A walk through the city: a calm start, then a longer way, then a shaky stretch
export function answers(seed: number) {
  const roll = dice(seed)
  return Array.from({ length: 90 }, (_, i) => {
    const base = i < 30 ? 40 : i < 60 ? 230 : 70,
      shake = i < 30 ? 6 : i < 60 ? 18 : 45
    return { time: base + roll() * shake * 1.6, lost: i === 12 || i === 45 || i === 80 }
  })
}
export function timer(mode: Timer, fixed: number, list: { time: number; lost: boolean }[]) {
  let mean = 0,
    shake = 0,
    early = 0,
    idle = 0
  const rows = list.map(({ time, lost }) => {
    const limit = !mean
      ? 300
      : mode === 'fixed'
        ? fixed
        : mode === 'double'
          ? 2 * mean
          : mean + Math.max(20, 4 * shake)
    const limitNow = mode === 'fixed' ? fixed : limit
    if (lost) idle += limitNow - time
    else {
      if (time > limitNow) early++
      if (!mean) {
        mean = time
        shake = time / 2
      } else {
        shake = 0.75 * shake + 0.25 * Math.abs(mean - time)
        mean = 0.875 * mean + 0.125 * time
      }
    }
    return { time, lost, limit: limitNow, early: !lost && time > limitNow }
  })
  return { rows, early, idle: idle / 3 }
}

// ——— The receiver says stop
export const shelf = 12
export const letter = 40
export type Desk = {
  sent: number
  stored: number
  read: number
  lost: number
  told: number // the window that the sender last heard about
  stops: number
  log: { sent: number; stored: number; room: number }[]
}
export const desk = (): Desk => ({
  sent: 0,
  stored: 0,
  read: 0,
  lost: 0,
  told: shelf,
  stops: 0,
  log: [],
})
export function deliver(d: Desk, pace: number, heed: boolean): Desk {
  if (d.read + d.lost >= letter) return d
  const left = letter - d.sent,
    out = Math.min(4, left, heed ? d.told : 4),
    fits = Math.min(out, shelf - d.stored),
    full = d.stored + fits,
    read = Math.min(pace, full),
    stored = full - read,
    room = shelf - stored
  return {
    sent: d.sent + out,
    stored,
    read: d.read + read,
    lost: d.lost + out - fits,
    told: room,
    stops: d.stops + +(left > 0 && out === 0),
    log: [...d.log, { sent: out, stored, room }].slice(-26),
  }
}

// ——— A saw with soft teeth
export type Up = 'add' | 'times'
export type Down = 'take' | 'cut'
// Two connections share a line that carries 100. Both follow the same rule.
export function pair(up: Up, down: Down, keep: number, a = 80, b = 10, steps = 220) {
  const path = [{ a, b }]
  for (let i = 0; i < steps; i++) {
    if (a + b > 100) {
      a = down === 'cut' ? a * keep : Math.max(1, a - 100 * (1 - keep) * 0.5)
      b = down === 'cut' ? b * keep : Math.max(1, b - 100 * (1 - keep) * 0.5)
    } else {
      a = up === 'add' ? a + 1 : a * 1.03
      b = up === 'add' ? b + 1 : b * 1.03
    }
    path.push({ a, b })
  }
  const end = path.slice(-80),
    sum = (f: (p: { a: number; b: number }) => number) => end.reduce((n, p) => n + f(p), 0) / end.length
  const x = sum((p) => p.a),
    y = sum((p) => p.b)
  return {
    path,
    use: Math.min(
      100,
      sum((p) => Math.min(100, p.a + p.b)),
    ),
    fair: (100 * Math.min(x, y)) / Math.max(x, y),
  }
}

// ——— Loss or delay?
export const drivers = ['Reno', 'CUBIC', 'BBR'] as const
// One minute on a line with 100 Mbit/s. `trip` is the time there and back in ms, `bad` the loss in percent.
export function minute(who: number, trip: number, bad: number, seed: number) {
  const fits = (100 * trip) / 12, // packets on their way when the line is full
    room = fits, // the buffer holds as much again
    roll = dice(seed)
  let size = who === 2 ? fits : fits * 0.6,
    top = fits * 1.4,
    since = 0,
    used = 0,
    waited = 0,
    n = 0
  const line: { t: number; size: number }[] = []
  for (let t = 0; t < 60000;) {
    const queue = Math.max(0, size - fits),
      round = trip * (1 + queue / fits)
    line.push({ t, size: size / fits })
    used += Math.min(1, size / fits) * round
    waited += (queue / fits) * trip
    n++
    const unlucky = roll() < 1 - (1 - bad / 100) ** size,
      over = size > fits + room
    since += round / 1000
    if (who === 2) {
      // Measures the speed and the shortest way, and tries a little more every eighth round.
      size = fits * [1.25, 0.75, 1, 1, 1, 1, 1, 1][n % 8]
    } else if (unlucky || over) {
      top = size
      since = 0
      size = Math.max(4, size * (who ? 0.7 : 0.5))
    } else if (who) {
      const k = Math.cbrt((top * 0.3) / 0.4),
        aim = 0.4 * (since - k) ** 3 + top
      size = Math.max(size + 0.5, Math.min(aim, size * 1.5))
    } else size += 1
    t += round
  }
  return { line, use: (100 * used) / 60000, wait: waited / n }
}

// ——— Tiny packets
export type App = { split: boolean; collect: boolean; lazy: boolean }
export type Post = { from: 0 | 1; at: number; to: number; say: string; soft?: boolean }
export const lazyWait = 40
// A request over a line with 5 ms each way. Returns the packets and when the answer is back.
export function request({ split, collect, lazy }: App) {
  const way = 5,
    posts: Post[] = []
  const send = (from: 0 | 1, at: number, say: string, soft = false) => {
    posts.push({ from, at, to: at + way, say, soft })
    return at + way
  }
  let there: number
  if (!split) there = send(0, 0, 'Head and body')
  else {
    const first = send(0, 0, 'Head')
    if (!collect) there = send(0, 0.6, 'Body')
    else {
      const ack = send(1, first + (lazy ? lazyWait : 0), 'Got the head', true)
      there = send(0, ack, 'Body')
    }
  }
  const time = send(1, there, 'Answer')
  return { posts, time, packets: posts.filter((p) => p.from === 0).length }
}
// Somebody types 24 letters over a satellite line. How many packets does it take?
export function typing(collect: boolean, trip = 600, gap = 150) {
  let free = 0,
    packets = 0,
    held = 0
  const sizes: number[] = []
  for (let i = 0; i < 24; i++) {
    const now = i * gap
    held++
    if (!collect || now >= free) {
      packets++
      sizes.push(held)
      held = 0
      free = now + trip
    }
  }
  if (held) {
    packets++
    sizes.push(held)
  }
  return { packets, sizes, bytes: packets * 40 + 24 }
}

// ——— Hello, goodbye and silence
export type Life = {
  ana: 'closed' | 'asking' | 'open' | 'leaving' | 'half' | 'resting' | 'gone'
  server: 'listening' | 'asked' | 'open' | 'told' | 'last' | 'closed'
  cable: boolean
  opened: boolean
  log: { from: 0 | 1; say: string; lost?: boolean }[]
}
export const birth = (): Life => ({
  ana: 'closed',
  server: 'listening',
  cable: true,
  opened: false,
  log: [],
})
export type Act = 'call' | 'talk' | 'bye' | 'byeToo' | 'cut' | 'wait'
export function live(l: Life, act: Act, probe: boolean): Life {
  const say = (from: 0 | 1, text: string) => ({ from, say: text, lost: !l.cable })
  const n = { ...l, log: [...l.log] }
  if (act === 'call') {
    n.log.push({ from: 0, say: 'SYN' }, { from: 1, say: 'SYN, ACK' }, { from: 0, say: 'ACK' })
    n.ana = n.server = 'open'
    n.opened = true
  }
  if (act === 'talk') n.log.push(say(0, 'Data'), ...(l.cable ? [say(1, 'ACK')] : []))
  if (act === 'bye') {
    n.log.push(say(0, 'FIN'), ...(l.cable ? [say(1, 'ACK')] : []))
    n.ana = l.cable ? 'half' : 'leaving'
    if (l.cable) n.server = 'told'
  }
  if (act === 'byeToo') {
    n.log.push(say(1, 'FIN'), say(0, 'ACK'))
    n.ana = 'resting'
    n.server = 'closed'
  }
  if (act === 'cut') n.cable = false
  if (act === 'wait') {
    if (l.ana === 'resting') n.ana = 'gone'
    if (!l.cable && (l.ana === 'leaving' || l.ana === 'open')) n.ana = 'gone'
    if (!l.cable && probe && l.server === 'open') {
      n.log.push(say(1, 'Still there?'), say(1, 'Still there?'))
      n.server = 'closed'
    }
  }
  n.log = n.log.slice(-7)
  return n
}

// ——— Ten gigabits, and nobody gets them
export const windows = [64, 256, 1024, 4096, 16384, 65536, 262144] // KB
export type Haul = {
  trip: number
  window: number
  loss: number
  many: number
  smart: boolean
  disk: number
}
// What each part of the way allows, in Mbit/s
export function haul({ trip, window, loss, many, smart, disk }: Haul) {
  const parts = {
    line: 10000,
    disk: disk * 8,
    window: (window * 1024 * 8 * many) / (trip * 1000),
    // A sender that takes every loss for a jam: speed = 1.22 · size / (trip · √loss)
    loss: smart || !loss ? Infinity : (1.22 * 1460 * 8 * many) / (trip * 1000 * Math.sqrt(loss / 100)),
  }
  const speed = Math.min(...Object.values(parts)),
    limit = (Object.keys(parts) as (keyof typeof parts)[]).find((k) => parts[k] === speed)!
  return { parts, speed, limit }
}
