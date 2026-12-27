import { dice } from './goal.ts'
import type { Shift } from '../read/stage.ts'

// Models for unit 2 of Concurrency: locks, what they cost, and what they’re made of.

// ——— Whoever wears the crown may speak
export type Line = { code: string; minutes: number; touches: boolean }
const lines: Line[] = [
  { code: 'greet(guest)', minutes: 3, touches: false },
  { code: 'seen = visitors', minutes: 1, touches: true },
  { code: 'hang_up_coat(guest)', minutes: 2, touches: false },
  { code: 'visitors = seen + 1', minutes: 1, touches: true },
  { code: 'show_the_seat(guest)', minutes: 3, touches: false },
]
// With `late`, the coat waits until the number is written.
export const duty = (late: boolean) => (late ? [0, 1, 3, 2, 4] : [0, 1, 2, 3, 4]).map((i) => lines[i])
// Is every line that touches the wall under the same crown, without a break?
export const covered = (list: Line[], from: number, to: number) =>
  list.every((l, i) => !l.touches || (i >= from && i <= to))
// Four people, one guest each, all at once. Whoever needs the crown gets in line.
export function evening(list: Line[], from: number, to: number, people = 4) {
  const sum = (a: number, b: number) => list.slice(a, b).reduce((s, l) => s + l.minutes, 0),
    before = sum(0, from),
    inside = to >= from ? sum(from, to + 1) : 0,
    after = to >= from ? sum(to + 1, list.length) : sum(from, list.length)
  let free = 0
  const rows: Shift[] = Array.from({ length: people }, (_, i) => {
    const start = Math.max(before, free),
      end = start + inside
    if (inside) free = end
    return {
      name: ['Ivo', 'Mara', 'Pim', 'Bo'][i % 4],
      bars: [
        { from: 0, to: before },
        { from: before, to: inside ? start : before, kind: 'wait' as const, say: 'waits' },
        { from: inside ? start : before, to: inside ? end : before, kind: 'hot' as const, say: 'crown' },
        { from: inside ? end : before, to: (inside ? end : before) + after },
      ].filter((b) => b.to > b.from),
    }
  })
  return { rows, end: Math.max(...rows.map((r) => r.bars.at(-1)!.to)), inside }
}

// ——— After you
// A tiny language for two people with notes: raise a note, set whose turn it is, wait, play, take the note down
type Note = { notes: [boolean, boolean]; turn: number; at: [number, number]; rounds: [number, number] }
export type Move = {
  say: string
  // May this move be made now? Without it, always
  when?: (n: Note, me: number) => boolean
  act?: (n: Note, me: number) => void
  on?: boolean
}
const other = (me: number) => 1 - me
const look = (say: string, when: Move['when']): Move => ({ say, when })
const raise: Move = { say: 'my note goes up', act: (n, me) => (n.notes[me] = true) }
const lower: Move = { say: 'my note comes down', act: (n, me) => (n.notes[me] = false) }
const play: Move = { say: 'ON STAGE', on: true }
export const manners = {
  look: {
    name: 'Look first',
    idea: 'If the other note is down, put up yours and go.',
    moves: [
      look('wait until the other note is down', (n, me) => !n.notes[other(me)]),
      raise,
      play,
      lower,
    ],
  },
  note: {
    name: 'Note first',
    idea: 'Put up your note, and then wait for the other one to come down.',
    moves: [
      raise,
      look('wait until the other note is down', (n, me) => !n.notes[other(me)]),
      play,
      lower,
    ],
  },
  turns: {
    name: 'Strict turns',
    idea: 'A sign says whose turn it is. After your turn, you flip it.',
    moves: [
      look('wait until the sign shows my name', (n, me) => n.turn === me),
      play,
      { say: 'flip the sign to the other name', act: (n, me) => (n.turn = other(me)) } as Move,
    ],
  },
  peterson: {
    name: 'Note, then “after you”',
    idea: 'Put up your note, offer the other one the first turn, and only wait if both of you want to go.',
    moves: [
      raise,
      { say: 'the sign shows the other name', act: (n, me) => (n.turn = other(me)) } as Move,
      look(
        'wait while the other note is up and the sign shows the other name',
        (n, me) => !n.notes[other(me)] || n.turn === me,
      ),
      play,
      lower,
    ],
  },
} as const
export type Manner = keyof typeof manners
const steps = (m: Manner) => manners[m].moves as readonly Move[]
export const calm = (): Note => ({ notes: [false, false], turn: 0, at: [0, 0], rounds: [0, 0] })
export const may = (m: Manner, n: Note, me: number) => {
  const s = steps(m)[n.at[me]]
  return !s.when || s.when(n, me)
}
export function polite(m: Manner, n: Note, me: number): Note {
  if (!may(m, n, me)) return n
  const next: Note = {
      notes: [...n.notes],
      turn: n.turn,
      at: [...n.at],
      rounds: [...n.rounds],
    },
    list = steps(m)
  list[n.at[me]].act?.(next, me)
  next.at[me]++
  if (next.at[me] === list.length) {
    next.at[me] = 0
    next.rounds[me]++
  }
  return next
}
export const onStage = (m: Manner, n: Note) => [0, 1].filter((i) => steps(m)[n.at[i]].on)
export type Flaw = { kind: 'both' | 'stuck' | 'alone'; way: number[] }
// Walks through every situation. The first one that’s wrong is also the shortest way there.
export function flaw(m: Manner): Flaw | null {
  const start = calm(),
    key = (n: Note) => JSON.stringify([n.notes, n.turn, n.at]),
    line: { n: Note; way: number[] }[] = [{ n: start, way: [] }],
    seen = new Set([key(start)])
  for (const { n, way } of line) {
    if (onStage(m, n).length === 2) return { kind: 'both', way }
    const can = [0, 1].filter((i) => may(m, n, i))
    if (!can.length) return { kind: 'stuck', way }
    for (const i of can) {
      const next = polite(m, n, i)
      if (seen.has(key(next))) continue
      seen.add(key(next))
      line.push({ n: next, way: [...way, i] })
    }
  }
  // Mara stays at home. Can Ivo still play twice?
  for (const me of [0, 1]) {
    let n = calm()
    const way: number[] = []
    while (n.rounds[me] < 2 && may(m, n, me)) {
      n = polite(m, n, me)
      way.push(me)
    }
    if (n.rounds[me] < 2) return { kind: 'alone', way }
  }
  return null
}

// ——— One move that nobody can split
export type Hook = {
  hook: 'free' | 'taken'
  hands: ('free' | 'taken')[]
  // What somebody has seen, before hanging up a sign
  seen: ('free' | 'taken' | null)[]
  inside: number[]
}
export const hook = (people = 3): Hook => ({
  hook: 'free',
  hands: Array(people).fill('taken'),
  seen: Array(people).fill(null),
  inside: [],
})
export function reach(h: Hook, i: number, swap: boolean): Hook {
  if (h.inside.includes(i)) return h
  const put = <T>(l: T[], x: T) => l.map((o, k) => (k === i ? x : o))
  if (swap) {
    // Hand and hook trade what they hold. Nobody can get in between.
    const got = h.hook
    return {
      ...h,
      hook: h.hands[i],
      hands: put(h.hands, got),
      inside: got === 'free' ? [...h.inside, i] : h.inside,
    }
  }
  if (h.seen[i] !== 'free') return { ...h, seen: put(h.seen, h.hook) }
  return { ...h, hook: 'taken', seen: put(h.seen, null), inside: [...h.inside, i] }
}
export function leave(h: Hook, i: number): Hook {
  if (!h.inside.includes(i)) return h
  return {
    ...h,
    hook: 'free',
    hands: h.hands.map((o, k) => (k === i ? 'taken' : o)),
    inside: h.inside.filter((x) => x !== i),
  }
}

// ——— Wait at the door or go to sleep?
// How much work a processor loses while somebody waits. Falling asleep and waking up cost `nap` together.
export const nap = 10
export const lost = (hold: number, limit: number) => (hold <= limit ? hold : limit + nap)
export const best = (hold: number) => Math.min(hold, nap)
export const holds = Array.from({ length: 61 }, (_, i) => 10 ** (-1 + i / 15))
export const worst = (limit: number) =>
  Math.max(...[...holds, limit, limit + 0.001].filter((h) => h > 0).map((h) => lost(h, limit) / best(h)))

// ——— One key or one for every drawer?
export type Job = { drawers: number[] | 'all' }
export function wishes(jobs: number, both: number, counts: number, drawers = 12, seed = 5): Job[] {
  const roll = dice(seed)
  return Array.from({ length: jobs }, (_, i) => {
    if (counts && i % Math.floor(jobs / counts) === 1) return { drawers: 'all' as const }
    const a = Math.floor(roll() * drawers),
      b = (a + 1 + Math.floor(roll() * (drawers - 1))) % drawers
    return { drawers: roll() * 100 < both ? [a, b] : [a] }
  })
}
// Twelve people share the jobs. A job needs all of its keys at once. Fetching a key takes a moment.
export function cabinet(list: Job[], keys: number, people = 12, fetch = 0.25, work = 2) {
  const free = Array<number>(keys).fill(0),
    ready = Array<number>(people).fill(0)
  let waited = 0,
    end = 0
  for (const j of list) {
    const need =
        j.drawers === 'all' ? free.map((_, k) => k) : [...new Set(j.drawers.map((d) => d % keys))],
      who = ready.indexOf(Math.min(...ready)),
      start = Math.max(ready[who], ...need.map((k) => free[k])),
      done = start + need.length * fetch + work
    waited += start - ready[who]
    for (const k of need) free[k] = done
    ready[who] = done
    end = Math.max(end, done)
  }
  return { end, waited: waited / list.length }
}

// ——— Many may look, one may paint
export type Rule = 'one' | 'readers' | 'line'
export type Guest = { paints: boolean; comes: number }
export function guests(every: number, painters: number, span = 40): Guest[] {
  const list: Guest[] = []
  for (let t = 0; t < span; t += every) list.push({ paints: false, comes: +t.toFixed(2) })
  for (let i = 0; i < painters; i++) list.push({ paints: true, comes: 3 + (i * span) / painters })
  return list.sort((a, b) => a.comes - b.comes || +a.paints - +b.paints)
}
export type Visit = Guest & { from: number; to: number }
export function gallery(list: Guest[], rule: Rule, read = 4, paint = 3, limit = 60) {
  const wait = [...list],
    done: Visit[] = []
  let now = 0
  const on = () => done.filter((v) => v.from <= now && v.to > now)
  while (wait.length && now < limit) {
    let moved = false
    for (let i = 0; i < wait.length; i++) {
      const g = wait[i]
      if (g.comes > now) break
      const busy = on(),
        fits = g.paints || rule === 'one' ? !busy.length : !busy.some((v) => v.paints),
        // In a line, nobody passes a painter who’s already waiting.
        polite = rule !== 'line' || !wait.slice(0, i).some((o) => o.paints && o.comes <= now)
      if (fits && polite) {
        done.push({ ...g, from: now, to: now + (g.paints ? paint : read) })
        wait.splice(i--, 1)
        moved = true
      } else if (rule === 'one') break
    }
    if (moved) continue
    const times = [...on().map((v) => v.to), ...wait.map((g) => g.comes)].filter((t) => t > now)
    now = Math.min(...times)
  }
  const waits = (paints: boolean) => [
    ...done.filter((v) => v.paints === paints).map((v) => v.from - v.comes),
    ...wait.filter((g) => g.paints === paints).map((g) => limit - g.comes),
  ]
  const together = Math.max(
    0,
    ...done.map((v) =>
      v.paints ? 0 : done.filter((o) => !o.paints && o.from <= v.from && o.to > v.from).length,
    ),
  )
  const mean = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0)
  return {
    done,
    left: wait,
    together,
    painter: Math.max(0, ...waits(true)),
    reader: mean(waits(false)),
  }
}

// ——— The prop cabinet
// How many of 100 wishes go to each drawer
export const drawers = [
  ['Crown', 24],
  ['Sword', 16],
  ['Fox mask', 12],
  ['Lantern', 10],
  ['Rope', 6],
  ['Horn', 5],
  ['Cape', 5],
  ['Map', 4],
  ['Bell', 4],
  ['Rose', 3],
  ['Fish', 3],
  ['Cup', 2],
  ['Key', 2],
  ['Bone', 2],
  ['Wig', 1],
  ['Snow', 1],
] as const
export const byRow = drawers.map((_, i) => Math.floor(i / 4))
export const byTurn = drawers.map((_, i) => i % 4)
export function load(key: number[]) {
  const share = [0, 0, 0, 0]
  key.forEach((k, i) => (share[k] += drawers[i][1]))
  const busiest = Math.max(...share)
  // The busiest key sets the pace: everyone needs it now and then.
  return { share, busiest, speed: Math.min(8, 100 / busiest) }
}
