import { dice } from './goal.ts'

// The calculations behind the fifth unit of Networking: delays, queues and who goes first.

// ——— Where the time goes
export const speeds = [1, 10, 100, 1000, 10000] // Mbit/s
export type Trip = { speed: number; km: number; bytes: number; line: number }
// Four stations with three cables between them. At the first router, `line` packets are already waiting.
export function journey({ speed, km, bytes, line }: Trip) {
  const send = (bytes * 8) / speed / 1000,
    fly = km / 3 / 200,
    think = 0.02,
    wait = line * send,
    legs: { from: number; to: number; end: number }[] = []
  let t = 0
  for (let i = 0; i < 3; i++) {
    if (i) t += think + (i === 1 ? wait : 0)
    legs.push({ from: t, to: t + fly, end: t + fly + send })
    t += fly + send
  }
  const parts = { send: 3 * send, fly: 3 * fly, wait, think: 2 * think }
  return { legs, parts, all: t, far: (100 * parts.fly) / t }
}

// ——— Nearly full is too full
export const wait = (load: number) => load / (100 - load)
// Packets come and are served one by one, with random gaps and sizes. Returns the line at each moment.
export function counter(load: number, seed: number, steady: boolean, long = 240) {
  const roll = dice(seed),
    chance = () => -Math.log(1 - roll() * 0.9999),
    gap = 100 / load
  const line = Array(long).fill(0) as number[]
  // It has been open for a while when we start watching.
  let at = -1500,
    free = at
  while (at < long) {
    at += steady ? gap : gap * chance()
    const start = Math.max(at, free),
      end = start + (steady ? 1 : chance())
    free = end
    for (let t = Math.max(0, Math.ceil(at)); t < Math.min(long, end); t++) line[t]++
  }
  return line
}

// ——— The buffer that was too kind
const rest = 40 // ms there and back on an empty line
// One big upload fills the line. Returns the ping over time and how much of the line is used.
export function upload(rate: number, buffer: number, clever: boolean) {
  const packet = (1500 * 8) / rate / 1000, // ms per packet
    room = (buffer * 8) / rate, // ms of waiting until the buffer is full
    top = rest + (clever ? Math.min(room, 14) : room),
    points: { t: number; ping: number }[] = []
  let size = top * 0.75, // the amount on its way, in ms of the line
    used = 0,
    time = 0
  while (time < 12000) {
    const round = Math.max(rest, size),
      ping = round
    points.push({ t: time, ping })
    used += Math.min(size, rest === round ? size : round)
    time += round
    // A cubic-like growth: quicker when the way back up is longer
    size = size >= top ? size * 0.7 : Math.min(top, size + Math.max(packet, top * 0.028))
  }
  const pings = points.map((p) => p.ping).sort((a, b) => a - b)
  return { points, use: (100 * used) / time, ping: pings[Math.floor(pings.length * 0.9)] }
}

// ——— Who goes first?
export const flows = ['Call', 'Video', 'Download'] as const
export type Rule = 'line' | 'first' | 'turns'
type Pack = { flow: number; bytes: number; at: number; tag: number }
export type Sent = Pack & { start: number; end: number }
export function serve(rule: Rule, cheat: boolean, long = 100) {
  const ms = (bytes: number) => (bytes * 8) / 10000, // a line with 10 Mbit/s
    coming: Pack[] = []
  for (let t = 1; t < long; t += 20) coming.push({ flow: 0, bytes: 200, at: t, tag: 0 })
  for (let t = 4; t < long; t += 33)
    for (let k = 0; k < 5; k++) coming.push({ flow: 1, bytes: 1200, at: t + k * 0.1, tag: 1 })
  // The download always keeps 16 packets in the line: one goes out, the next one comes in.
  for (let k = 0; k < 16; k++) coming.push({ flow: 2, bytes: 1500, at: 0, tag: cheat ? 0 : 2 })
  coming.sort((a, b) => a.at - b.at)
  const queue: Pack[] = [],
    sent: Sent[] = [],
    credit = [0, 0, 0]
  let now = 0,
    turn = 0
  while (now < long) {
    while (coming.length && coming[0].at <= now) queue.push(coming.shift()!)
    if (!queue.length) {
      now = coming[0]?.at ?? long
      continue
    }
    let pick = 0
    if (rule === 'first') pick = queue.indexOf(queue.reduce((a, b) => (b.tag < a.tag ? b : a)))
    if (rule === 'turns')
      for (let guard = 0; guard < 99; guard++) {
        const i = queue.findIndex((p) => p.flow === turn)
        if (i >= 0 && credit[turn] >= queue[i].bytes) {
          credit[turn] -= queue[i].bytes
          pick = i
          break
        }
        if (i < 0) credit[turn] = 0
        turn = (turn + 1) % 3
        credit[turn] += 1500
      }
    const [p] = queue.splice(pick, 1),
      end = now + ms(p.bytes)
    sent.push({ ...p, start: now, end })
    if (p.flow === 2) queue.push({ ...p, at: end })
    now = end
  }
  const worst = flows.map((_, f) =>
      Math.max(
        0,
        ...sent.filter((s) => s.flow === f).map((s) => s.start - s.at),
        ...queue.filter((p) => p.flow === f && f < 2).map((p) => now - p.at),
      ),
    ),
    share = (100 * sent.filter((s) => s.flow === 2).reduce((n, s) => n + s.end - s.start, 0)) / now
  return { sent, worst, share }
}

// ——— A bucket of tokens
export const photo = 16 // Mbit, that's 2 MB
const slot = 0.1
// rate in Mbit/s, bucket in Mbit. `late` lets packets wait instead of dropping them.
export function bucket(rate: number, size: number, late: boolean, hog: boolean) {
  const steps = 60
  let level = size,
    back = 0,
    lost = 0,
    done = 0
  const rows = Array.from({ length: steps }, (_, i) => {
    const come = hog
      ? i >= 5
        ? 5
        : 0
      : i === 10
        ? photo / 2
        : i === 11
          ? photo / 2
          : i % 9 === 4
            ? 0.3
            : 0
    level = Math.min(size, level + rate * slot)
    const want = back + come,
      out = Math.min(want, level)
    level -= out
    if (late) back = want - out
    else lost += want - out
    if (out > 0.01) done = i
    return { come, out, level, back }
  })
  return { rows, lost, done: done * slot }
}
// How long the photo takes, and what somebody gets who never stops
export function promise(rate: number, size: number, late: boolean) {
  const { rows, lost } = bucket(rate, size, late, false)
  let end = 11
  rows.forEach((r, i) => i >= 10 && i < 40 && r.back > 0.4 && (end = i + 1))
  return {
    photo: lost > 0.5 ? 9 : (end - 10) * slot,
    broken: lost > 0.5,
    hog: Math.min(50, rate + size / 10),
  }
}

// ——— Say it early
export type Voice = 'full' | 'drop' | 'mark'
// Twelve senders share a line that carries 120 packets per round. Each speeds up until it hears something.
export function crowd(voice: Voice, from: number, seed: number, rounds = 160) {
  const roll = dice(seed),
    fits = 120,
    space = 120,
    size = Array.from({ length: 12 }, () => 5 + roll() * 9)
  let lost = 0,
    used = 0,
    waited = 0,
    sent = 0
  const line = Array.from({ length: rounds }, (_, t) => {
    const all = size.reduce((a, b) => a + b, 0),
      queue = Math.max(0, all - fits),
      over = Math.max(0, queue - space)
    const part = Math.min(1, queue / space),
      hint = voice === 'full' ? 0 : Math.max(0, part - from / 100) * (voice === 'mark' ? 0.9 : 0.55)
    if (t >= 20) {
      used += Math.min(fits, all)
      waited += Math.min(space, queue)
      sent += all
    }
    size.forEach((s, i) => {
      const crash = over > 0 && roll() < 0.85,
        told = !crash && roll() < hint
      if (t >= 20 && (crash || (told && voice === 'drop'))) lost += crash ? s * (over / all) + 1 : 1
      size[i] = crash
        ? Math.max(1, s * 0.5)
        : told
          ? Math.max(1, s * (voice === 'mark' ? 0.8 : 0.5))
          : s + 0.6
    })
    return Math.min(space, queue)
  })
  const n = rounds - 20
  return {
    line,
    use: (100 * used) / n / fits,
    wait: (40 * waited) / n / fits, // a round without a queue takes 40 ms
    lost: (100 * lost) / sent,
  }
}

// ——— Smooth it out
export const base = 45
export function call(shake: number, seed: number, count = 90) {
  const roll = dice(seed)
  let hold = 0
  return Array.from({ length: count }, (_, i) => {
    const send = i * 20,
      late = -Math.log(1 - roll() * 0.985) * shake,
      came = Math.max(hold, send + base + late)
    hold = came // packets of a call rarely overtake each other
    return { send, came, late: came - send - base }
  })
}
export const missed = (packets: { late: number }[], spare: number) =>
  packets.map((p) => p.late > spare + 0.001)

// ——— The backup and the meeting
export const line = 100 // Mbit/s
export const meetings = [
  { at: 10, long: 1, people: 25, name: 'Everybody' },
  { at: 23, long: 1, people: 15, name: 'With Tokyo' },
]
const everyday = (h: number) => (h >= 8 && h < 18 ? 25 : h >= 18 && h < 21 ? 10 : 4)
export type Plan = { start: number; cap: number; first: boolean }
// A day from 8 to 8, in steps of ten minutes
export function day({ start, cap, first }: Plan, gigabytes = 350) {
  let left = gigabytes * 8000,
    done = Infinity
  const rows = Array.from({ length: 144 }, (_, i) => {
    const hour = 8 + i / 6,
      meet = meetings.filter((m) => hour % 24 >= m.at && hour % 24 < m.at + m.long),
      need = meet.reduce((n, m) => n + m.people * 3, 0),
      work = everyday(hour % 24),
      from = start < 8 ? start + 24 : start
    let backup = hour >= from - 1e-9 && left > 0 ? cap : 0
    const wish = need + work + backup
    let talk = need,
      people = work
    if (wish > line) {
      if (first) {
        talk = Math.min(need, line)
        backup = Math.max(0, Math.min(backup, line - talk - work))
      } else {
        // Everybody gets the same share of what they ask for.
        talk = (need * line) / wish
        people = (work * line) / wish
        backup = (backup * line) / wish
      }
    }
    backup = Math.min(backup, left / 600)
    left -= backup * 600
    if (left <= 1 && done === Infinity) done = hour + 1 / 6
    return { hour, talk, need, work: people, backup }
  })
  const clear = meetings.map((m) => {
    const now = rows.filter((r) => r.hour % 24 >= m.at && r.hour % 24 < m.at + m.long)
    return (100 * now.reduce((n, r) => n + r.talk, 0)) / now.reduce((n, r) => n + r.need, 0)
  })
  return { rows, clear, done, late: done > 32 }
}
