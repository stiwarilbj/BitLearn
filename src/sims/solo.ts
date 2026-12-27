import { dice } from './goal.ts'
import type { Bar, Shift } from '../read/stage.ts'

// Models for unit 5 of Concurrency: one person, and many things in the air.

// ——— Waiting doesn’t need a hand
export const puppets = ['Fox', 'King', 'Dragon', 'Bear', 'Owl']
export const glue = 2
export const dry = 10
export const paint = 3
// Every tap is the next thing that Pim does. Whoever picks a puppet that’s still wet has to wait for it.
export function bench(way: number[]) {
  let now = 0,
    idle = 0
  const pim: Bar[] = [],
    rows: Shift[] = puppets.map((name) => ({ name, bars: [] })),
    wet = puppets.map(() => -1),
    done = puppets.map(() => false)
  for (const i of way) {
    if (done[i]) continue
    if (wet[i] < 0) {
      pim.push({ from: now, to: now + glue })
      rows[i].bars.push({ from: now, to: now + glue, say: '' })
      now += glue
      wet[i] = now + dry
      continue
    }
    if (now < wet[i]) {
      pim.push({ from: now, to: wet[i], kind: 'bad', say: wet[i] - now > 3 ? 'stares' : '' })
      idle += wet[i] - now
      now = wet[i]
    }
    rows[i].bars.push({ from: wet[i] - dry, to: now, kind: 'wait', say: 'dries' })
    pim.push({ from: now, to: now + paint, kind: 'done' })
    rows[i].bars.push({ from: now, to: now + paint, kind: 'done', say: '' })
    now += paint
    done[i] = true
  }
  rows.forEach((r, i) => {
    if (wet[i] >= 0 && !done[i])
      r.bars.push({ from: wet[i] - dry, to: Math.max(now, wet[i]), kind: 'wait', say: 'dries' })
  })
  const state = puppets.map((_, i) =>
    done[i] ? 'done' : wet[i] < 0 ? 'raw' : now >= wet[i] ? 'dry' : 'wet',
  )
  return { now, idle, rows: [{ name: 'Pim', bars: pim }, ...rows], state, left: wet.map((w) => w - now) }
}
export const apart = puppets.length * (glue + dry + paint)

// ——— Now, next, later
export type When = 'now' | 'next' | 'later'
export const whens: When[] = ['now', 'next', 'later']
export const letters = ['N', 'S', 'R', 'G', 'T', 'I']
export const word = 'STRING'
export type Look = { line: number; next: string[]; later: string[]; out: string; say: string }
// First the lines from top to bottom. Then everything that’s next, and then one task at a time.
export function order(kinds: When[]): Look[] {
  const film: Look[] = [{ line: -1, next: [], later: [], out: '', say: 'Nothing has happened yet.' }]
  const last = () => film[film.length - 1]
  const push = (x: Partial<Look>) => film.push({ ...last(), ...x })
  kinds.forEach((k, i) => {
    const l = letters[i]
    if (k === 'now') push({ line: i, out: last().out + l, say: `${l} is printed right away.` })
    else if (k === 'next')
      push({
        line: i,
        next: [...last().next, l],
        say: `${l} goes to the front desk: as soon as you’re done.`,
      })
    else
      push({
        line: i,
        later: [...last().later, l],
        say: `${l} goes to the back room: when there’s time.`,
      })
  })
  const queue = (key: 'next' | 'later') => {
    while (last()[key].length) {
      const [l, ...rest] = last()[key]
      push({
        line: kinds.length,
        [key]: rest,
        out: last().out + l,
        say:
          key === 'next'
            ? `The script is done. ${l} was next.`
            : `Nobody’s next anymore, so it’s ${l}’s turn.`,
      })
    }
  }
  queue('next')
  queue('later')
  return film
}

// ——— One after the other, or all at once?
export type Errand = { key: string; name: string; secs: number; needs?: string }
export const errands: Errand[] = [
  { key: 'king', name: 'Who plays the king?', secs: 1 },
  { key: 'photo', name: 'A photo of that person', secs: 2, needs: 'king' },
  { key: 'weather', name: 'The weather', secs: 3 },
  { key: 'seats', name: 'Free seats', secs: 2 },
]
export function page(order: string[], stop: Record<string, boolean>) {
  let t = 0
  const ends: Record<string, number> = {},
    here = new Set<string>(),
    broken: string[] = []
  const rows: Shift[] = order.map((key) => {
    const e = errands.find((x) => x.key === key)!
    const bad = !!e.needs && !here.has(e.needs)
    if (bad) broken.push(key)
    const from = t
    ends[key] = t + e.secs
    if (stop[key]) {
      t = ends[key]
      here.add(key)
    }
    return {
      name: key,
      bars: [{ from, to: ends[key], kind: bad ? ('bad' as const) : undefined, say: bad ? '?' : '' }],
    }
  })
  return { rows, time: Math.max(t, ...Object.values(ends)), broken }
}

// ——— Please don’t hog the stage
export const pieces = [5, 10, 20, 50, 100, 200, 400, 1200]
export const work = 1200
export const pause = 2
export const taps = [90, 260, 505, 700, 930, 1130]
// A break costs two milliseconds. Frames and taps are only looked at in a break.
export function speech(size: number) {
  const n = Math.ceil(work / size),
    total = work + (n - 1) * pause
  const breaks = Array.from({ length: n }, (_, i) => (i + 1) * size + i * pause)
  const answered = taps.map((at) => {
    const b = breaks.find((x) => x >= at) ?? total
    return { at, wait: b - at }
  })
  // The screen wants a picture 60 times a second.
  const frames: number[] = [0]
  for (const b of breaks) {
    const slot = Math.floor(b / (1000 / 60))
    if (slot > frames[frames.length - 1]) frames.push(slot)
  }
  return {
    breaks,
    total,
    extra: ((total - work) / work) * 100,
    worst: size,
    answered,
    frames,
    all: Math.floor(total / (1000 / 60)),
  }
}

// ——— The old answer comes last
export const typed = ['f', 'fo', 'fox']
export const keyed = [0, 0.2, 0.4]
export type Care = 'any' | 'newest' | 'pause'
export function search(delays: number[], care: Care) {
  const asks = typed
    .map((say, i) => ({ say, sent: keyed[i], back: keyed[i] + delays[i] / 1000, gone: false }))
    // Whoever waits for a pause of 0.3 seconds only asks once.
    .filter((_, i) => care !== 'pause' || i === typed.length - 1)
    .map((a) => (care === 'pause' ? { ...a, sent: a.sent + 0.3, back: a.back + 0.3 } : a))
  const shown: { at: number; say: string }[] = []
  for (const a of [...asks].sort((x, y) => x.back - y.back || x.sent - y.sent)) {
    // Only the newest question counts, and at that moment, it may have been asked already.
    if (care === 'newest' && asks.some((b) => b.sent > a.sent && b.sent <= a.back)) a.gone = true
    else shown.push({ at: a.back, say: a.say })
  }
  const end = shown[shown.length - 1]
  return { asks, shown, end: end.say, right: end.say === 'fox', flips: shown.length }
}

// ——— Ten at a time
export const posters = 40
export const room = 10
const roll = dice(11)
export const lengths = Array.from({ length: posters }, () => 1 + Math.floor(roll() * roll() * 9))
export type Way = 'pool' | 'groups'
// The printer takes ten at once. Whoever comes on top of that is sent away.
export function printer(limit: number, way: Way) {
  const lanes = Array.from({ length: limit }, () => 0),
    jobs: { lane: number; from: number; to: number; refused: boolean }[] = []
  lengths.forEach((secs, i) => {
    if (way === 'groups' && i % limit === 0) lanes.fill(Math.max(...lanes))
    const at = Math.min(...lanes),
      lane = lanes.indexOf(at),
      busy = jobs.filter((j) => !j.refused && j.from <= at && j.to > at).length,
      refused = busy >= room
    const to = at + (refused ? 0.2 : secs)
    jobs.push({ lane, from: at, to, refused })
    lanes[lane] = to
  })
  const time = Math.max(...jobs.map((j) => j.to))
  const used = jobs.filter((j) => !j.refused).reduce((s, j) => s + j.to - j.from, 0)
  return {
    jobs,
    time,
    refused: jobs.filter((j) => j.refused).length,
    busy: Math.round((used / (time * limit)) * 100),
  }
}

// ——— No loose ends
export const troupe = [
  { name: 'Show', up: -1 },
  { name: 'Music', up: 0 },
  { name: 'Scene', up: 0 },
  { name: 'Lights', up: 0 },
  { name: 'King', up: 2 },
  { name: 'Fox', up: 2 },
] as const
export type Mood = 'runs' | 'fell' | 'stopped'
export type Hang = { mood: Mood[]; tied: boolean; heard: boolean }
export const hang = (tied: boolean): Hang => ({ mood: troupe.map(() => 'runs'), tied, heard: false })
// In a loose world, only the one who falls is gone. In a tied one, it goes up, and everybody stops.
export function trip(h: Hang, i: number): Hang {
  if (h.mood[i] !== 'runs') return h
  if (!h.tied) return { ...h, mood: h.mood.map((m, k) => (k === i ? 'fell' : m)) }
  return {
    ...h,
    heard: true,
    mood: h.mood.map((m, k) => (k === i ? 'fell' : m === 'runs' ? 'stopped' : m)),
  }
}
// Somebody who still runs although one of those above them is gone
export const dangling = (h: Hang, i: number): boolean => {
  if (h.mood[i] !== 'runs') return false
  for (let u: number = troupe[i].up; u >= 0; u = troupe[u].up) if (h.mood[u] !== 'runs') return true
  return false
}
export const loose = (h: Hang) => troupe.filter((_, i) => dangling(h, i)).length
