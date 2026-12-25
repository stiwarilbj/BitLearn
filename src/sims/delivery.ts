// Models for “Delivery”. The views are in Delivery.tsx.
const chance = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

// ——— Doors with numbers
export const ports = {
  443: 'Web shop',
  22: 'Remote login',
  5432: 'Database',
  631: 'Old printer service',
  8080: 'Test page',
} as const
export type Port = keyof typeof ports
export type Rule = 'all' | 'office' | 'none'
export type Door = { runs: boolean; rule: Rule }
export type Doors = Record<Port, Door>
export const list = Object.keys(ports)
  .map(Number)
  .toSorted((a, b) => a - b) as Port[]
export type Knock = 'open' | 'refused' | 'silent'
export function knock(d: Door, from: 'stranger' | 'office'): Knock {
  if (d.rule === 'none' || (d.rule === 'office' && from === 'stranger')) return 'silent'
  return d.runs ? 'open' : 'refused'
}
export function safe(all: Doors) {
  const strangers = list.filter((p) => knock(all[p], 'stranger') === 'open')
  return {
    shop: knock(all[443], 'stranger') === 'open',
    login: knock(all[22], 'office') === 'open',
    leaks: strangers.filter((p) => p !== 443).length,
    base: all[5432].runs,
  }
}

// ——— First, a handshake
export const greetings = {
  old: ['TLS 1.2, first visit', ['Hello?', 'Which locks?', 'My key', 'The page?']],
  new: ['TLS 1.3, first visit', ['Hello?', 'Lock and key', 'The page?']],
  again: ['TLS 1.3, been here before', ['Hello?', 'Lock and the page?']],
  open: ['Still connected', ['The page?']],
} as const
export type Greeting = keyof typeof greetings
export const replies: Record<string, string> = {
  'Hello?': 'Hello!',
  'Which locks?': 'This one',
  'My key': 'Fine',
  'Lock and key': 'Fine',
  'The page?': 'Here',
  'Lock and the page?': 'Here',
}
// If the very first packet is lost, the sender waits a full second before it tries again.
export const first = (kind: Greeting, rtt: number, lost: boolean) =>
  greetings[kind][1].length * rtt + (lost ? 1000 : 0)

// ——— Nothing may go missing
export const rtt = 100
export const gap = 8
const patience = 300
export type Piece = { n: number; at: number; till: number; lost: boolean; again: boolean; why?: 'three' | 'time' } // prettier-ignore
// Eight pieces leave one after the other. Three repeated receipts, or a long silence, bring one back.
export function ship(lost: number[], count = 8) {
  const sent: Piece[] = Array.from({ length: count }, (_, i) => ({
    n: i,
    at: i * gap,
    till: i * gap + rtt / 2,
    lost: lost.includes(i),
    again: false,
  }))
  const got = sent.filter((p) => !p.lost)
  const receipts = got.map((p) => {
    const here = got.filter((q) => q.till <= p.till).map((q) => q.n)
    let next = 0
    while (here.includes(next)) next++
    return { at: p.till, till: p.till + rtt / 2, next, dup: p.n > next }
  })
  let free = 0
  for (const n of lost.toSorted((a, b) => a - b)) {
    // Later pieces make the receiver repeat itself: “I’m still waiting for number 3.”
    const later = got.filter((p) => p.n > n)
    const fast = later.length >= 3
    const at = Math.max(fast ? later[2].till + rtt / 2 : sent[count - 1].at + patience, free)
    free = at + gap
    sent.push({ n, at, till: at + rtt / 2, lost: false, again: true, why: fast ? 'three' : 'time' })
  }
  const came = Array.from({ length: count }, (_, n) =>
    Math.min(...sent.filter((p) => p.n === n && !p.lost).map((p) => p.till)),
  )
  // The program only gets a piece once everything before it has arrived.
  const handed = came.map((_, n) => Math.max(...came.slice(0, n + 1)))
  const done = Math.max(...came)
  return { sent, receipts, came, handed, done, late: done - (sent[count - 1].at + rtt / 2) }
}

// ——— How much may be on the way?
export const windows = [16, 64, 256, 1024, 2500, 6000]
export function flow(windowKb: number, ms: number, line: number) {
  const most = (windowKb * 8) / ms // kilobits per millisecond are megabits per second
  const rate = Math.min(line, most)
  return { rate, fill: (100 * rate) / line, need: (line * ms) / 8, most }
}

// ——— Everybody slows down a little
export type Habit = 'polite' | 'greedy'
export function crowd(senders: number, first: Habit, fair: boolean, steps = 160) {
  const room = 100,
    space = 24
  const rate = Array.from({ length: senders }, (_, i) => (i === 0 ? 40 : 4 + i * 3))
  const kept: number[][] = [],
    lost = Array(senders).fill(0) as number[]
  let queue = 0,
    dropped = 0,
    sent = 0
  const drops: number[] = []
  for (let t = 0; t < steps; t++) {
    const total = rate.reduce((a, b) => a + b, 0)
    queue = Math.max(0, queue + total - room)
    const full = queue > space
    const share = room / senders
    // How much gets through: a fair router gives each sender a queue of its own.
    const through = rate.map((r) => {
      if (total <= room) return r
      if (!fair) return (r * room) / total
      return 0
    })
    if (fair && total > room) {
      let left = room,
        open = rate.map((_, i) => i)
      while (open.length) {
        const each = left / open.length,
          small = open.filter((i) => rate[i] - through[i] <= each)
        if (!small.length) {
          for (const i of open) through[i] += each
          break
        }
        for (const i of small) {
          left -= rate[i] - through[i]
          through[i] = rate[i]
        }
        open = open.filter((i) => !small.includes(i))
      }
    }
    kept.push(through)
    sent += total
    if (full) {
      dropped += total - room
      drops.push(t)
      queue = space * 0.4
    }
    for (let i = 0; i < senders; i++) {
      const hit = full && (fair ? rate[i] > share * 1.01 : true)
      if (hit) lost[i]++
      if (i === 0 && first === 'greedy') rate[i] = Math.min(rate[i] + 2, 160)
      else rate[i] = hit ? rate[i] / 2 : rate[i] + 1.4
    }
  }
  const tail = kept.slice(steps / 2),
    mean = kept[0].map((_, i) => tail.reduce((s, r) => s + r[i], 0) / tail.length)
  const sum = mean.reduce((a, b) => a + b, 0),
    squares = mean.reduce((a, b) => a + b * b, 0)
  return {
    kept,
    drops,
    mean,
    used: Math.round(sum),
    fair: Math.round((100 * sum * sum) / (senders * squares)),
    loss: (100 * dropped) / sent,
  }
}

// ——— Late is worse than lost
export type Mend = 'wait' | 'skip'
export const tickMs = 50
// Sixty positions of a car, one every 50 milliseconds. When does each of them reach the screen?
export function race(way: Mend, loss: number, ping: number, count = 60) {
  const roll = chance(11)
  const marks = Array.from({ length: count }, (_, i) => {
    const gone = i > 2 && roll() * 100 < loss
    // Three more positions have to arrive before the sender notices the gap.
    const sent = i * tickMs,
      came = sent + ping / 2 + roll() * 8
    return { i, sent, gone, came: gone ? (way === 'wait' ? came + ping + 3 * tickMs : Infinity) : came }
  })
  let hold = 0
  const shown = marks.map((m) => {
    if (way === 'skip') return m.came
    hold = Math.max(hold, m.came)
    return hold
  })
  const end = count * tickMs
  // How old is the newest position on the screen at each moment?
  const age = (t: number) => {
    let newest = -1
    shown.forEach((s, i) => {
      if (s <= t) newest = Math.max(newest, i)
    })
    return newest < 0 ? t : t - newest * tickMs
  }
  const samples = Array.from({ length: (end - 300) / 10 }, (_, k) => age(300 + k * 10))
  return {
    marks,
    shown,
    age,
    end,
    worst: Math.round(Math.max(...samples)),
    mean: Math.round(samples.reduce((a, b) => a + b, 0) / samples.length),
    missing: marks.filter((m) => m.gone).length,
  }
}
export const track = (t: number): [number, number] => {
  const a = t / 560
  return [200 + 150 * Math.sin(a), 74 + 46 * Math.sin(2 * a)]
}

// ——— Several streams on one connection
export const files = ['Page', 'Photo', 'Song'] as const
export function weave(lost: number[], road: 'tcp' | 'quic', move: boolean, count = 12) {
  const trip = 40,
    step = 10,
    repair = 90
  const cut = move ? 6 : Infinity
  // After a change of networks, TCP has to greet and lock again. QUIC shows its connection number.
  const pause = !move ? 0 : road === 'tcp' ? 260 : 45
  const packets = Array.from({ length: count }, (_, i) => {
    const at = i * step + (i >= cut ? pause : 0)
    const bad = lost.includes(i)
    return { i, file: i % 3, at, lost: bad, came: at + trip + (bad ? repair : 0) }
  })
  const ready = packets.map((p) => {
    const before = packets.filter((q) => q.i <= p.i && (road === 'tcp' || q.file === p.file))
    return Math.max(...before.map((q) => q.came))
  })
  const done = files.map((_, f) =>
    Math.max(...packets.filter((p) => p.file === f).map((p) => ready[p.i])),
  )
  // Pieces that have arrived and still have to wait
  const held = packets.filter((p) => ready[p.i] > p.came)
  const blocked = new Set(held.map((p) => p.file)).size
  return { packets, ready, done, blocked, waits: held.length, total: Math.max(...done) }
}

// ——— A concert, live
export const levels = [0.8, 1.6, 3, 6]
export type Tune = { level: number; wise: boolean; ahead: number }
export const chunk = 2
// What the line of this home gives, second by second. At 40, somebody starts a large download.
export const line = (t: number) =>
  (t < 40 ? 9 : t < 70 ? 2.4 : t < 78 ? 0.9 : 8) * (1 + 0.12 * Math.sin(t * 1.7))
export function concert({ level, wise, ahead }: Tune, seconds = 120) {
  const picks: number[] = [],
    stock: number[] = [],
    stalls: number[] = []
  let t = 0,
    buffer = 0,
    clock = -ahead,
    guess = 6,
    stalled = 0
  // Pieces of two seconds are made live, so none of them can be fetched before it has happened.
  for (let n = 0; n < seconds / chunk; n++) {
    const born = n * chunk
    const wait = Math.max(0, born - t)
    t += wait
    let pick = level
    if (wise) {
      pick = 0
      const trust = buffer < 4 ? 0.55 : 0.8
      for (let k = 0; k < levels.length; k++) if (levels[k] <= guess * trust) pick = k
    }
    const load = (levels[pick] * chunk) / line(t)
    guess = guess * 0.4 + ((levels[pick] * chunk) / load) * 0.6
    const before = t
    t += load
    picks.push(pick)
    // Playing starts `ahead` seconds after the concert, and stops when the shelf is empty.
    const due = born + ahead + stalled
    if (t > due) {
      const s = t - due
      stalled += s
      stalls.push(before)
    }
    buffer = Math.max(0, born + ahead + stalled - t)
    stock.push(buffer)
    clock = t
  }
  return {
    picks,
    stock,
    stalls,
    stalled,
    behind: ahead + stalled,
    quality: picks.reduce((s, p) => s + levels[p], 0) / picks.length,
    clock,
  }
}
