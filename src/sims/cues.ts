import { dice } from './goal.ts'
import type { Shift } from '../read/stage.ts'

// Models for unit 4 of Concurrency: waiting until something happens.

// ——— Are we there yet?
// The curtain goes up after 20 minutes. Whoever looks every `gap` seconds notices it half a gap late.
export const gaps = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 30, 60, 120, 300]
export const wait = 1200
export const asking = (gap: number) => ({ looks: Math.round(wait / gap), late: gap / 2 })
export const called = { looks: 1, late: 0.01 }

// ——— Wake up and look again
export type Box = {
  moons: number
  crown: number | null
  // out, asleep, woken (wants the crown back), in (has the crown, is about to look), done
  who: ('out' | 'asleep' | 'woken' | 'in' | 'done')[]
  // Did they look since they got the crown?
  put: number
  empty: string[]
  again: number
  log: string
}
export const names = ['Ivo', 'Mara']
export const box = (): Box => ({
  moons: 0,
  crown: null,
  who: ['out', 'out'],
  put: 0,
  empty: [],
  again: 0,
  log: '',
})
export const canGo = (b: Box, i: number) =>
  i === 2
    ? b.put < 2 && b.crown === null
    : b.who[i] === 'in' || (b.crown === null && (b.who[i] === 'out' || b.who[i] === 'woken'))
export function play(b: Box, i: number, loop: boolean): Box {
  if (!canGo(b, i)) return b
  if (i === 2) {
    // Bo puts a moon in the box and calls. One of those who sleep wakes up.
    const k = b.who.indexOf('asleep')
    return {
      ...b,
      moons: b.moons + 1,
      put: b.put + 1,
      who: b.who.map((w, x) => (x === k ? 'woken' : w)),
      log:
        k < 0
          ? 'Bo puts a moon in the box. Nobody’s asleep, so nobody hears the call.'
          : `Bo puts a moon in the box and calls. ${names[k]} wakes up, but needs the crown first.`,
    }
  }
  const me = names[i],
    set = (w: Box['who'][number], more: Partial<Box>): Box => ({
      ...b,
      ...more,
      who: b.who.map((x, k) => (k === i ? w : x)),
    })
  if (b.who[i] === 'out') {
    if (b.moons)
      return set('done', { moons: b.moons - 1, log: `${me} takes the crown, sees a moon and takes it.` })
    return set('asleep', {
      log: `${me} takes the crown and looks: no moon. ${me} gives back the crown and goes to sleep.`,
    })
  }
  // Woken up, and the crown is free again
  if (!loop) {
    if (b.moons)
      return set('done', {
        moons: b.moons - 1,
        log: `${me} gets the crown back and reaches into the box. Lucky, there’s a moon.`,
      })
    return set('done', {
      empty: [...b.empty, me],
      log: `${me} gets the crown back and reaches into the box without looking. It’s empty.`,
    })
  }
  if (b.moons)
    return set('done', { moons: b.moons - 1, log: `${me} looks again: a moon! ${me} takes it.` })
  return set('asleep', {
    again: b.again + 1,
    log: `${me} looks again: somebody was quicker. ${me} goes back to sleep.`,
  })
}

// ——— The call that nobody heard
export type Care = 'call' | 'board' | 'both'
// Ivo looks at the board at minute `look` and lies down one minute later. With both in one move, no call fits in.
export const hears = (care: Care, look: number, call: number) =>
  call > look + (care === 'both' ? 0 : 1) || (care !== 'call' && call <= look)
export const night = (care: Care, n = 9) =>
  Array.from({ length: n }, (_, call) =>
    Array.from({ length: n }, (_, look) => hears(care, look, call + 0.5)),
  )

// ——— Three lanterns for five puppets
export const crowd = ['Ivo', 'Mara', 'Pim', 'Bo', 'Ada']
export type Bowl = { left: number; on: number[]; line: number[]; refused: number }
export const bowl = (): Bowl => ({ left: 3, on: [], line: [], refused: 0 })
const letIn = (b: Bowl): Bowl =>
  b.left > 0 && b.line.length
    ? letIn({ ...b, left: b.left - 1, on: [...b.on, b.line[0]], line: b.line.slice(1) })
    : b
export const take = (b: Bowl, i: number): Bowl =>
  b.on.includes(i) || b.line.includes(i) ? b : letIn({ ...b, line: [...b.line, i] })
export const back = (b: Bowl, i: number): Bowl =>
  b.on.includes(i) ? letIn({ ...b, on: b.on.filter((x) => x !== i), left: b.left + 1 }) : b
// Somebody puts in a lantern that they never took.
export const extra = (b: Bowl, bounded: boolean): Bowl =>
  bounded && b.left + b.on.length >= 3
    ? { ...b, refused: b.refused + 1 }
    : letIn({ ...b, left: b.left + 1 })

// ——— The shelf between two rooms
export const sizes = [1, 2, 3, 4, 6, 8, 12, 20]
// Building and playing take two minutes on average. `spread` says how much that varies.
export function rooms(size: number, spread: number, count = 3000, seed = 11) {
  const roll = dice(seed),
    time = () => 2 * (1 + (spread / 100) * (2 * roll() - 1)) * (spread >= 100 && roll() < 0.12 ? 3 : 1),
    made: number[] = [],
    taken: number[] = [],
    done: number[] = []
  let idle = 0,
    blocked = 0
  for (let k = 0; k < count; k++) {
    // The workshop can only start the next one when the last one is on the shelf.
    const start = k ? made[k - 1] : 0,
      ready = start + time(),
      room = k >= size ? taken[k - size] : 0
    made[k] = Math.max(ready, room)
    blocked += made[k] - ready
    const free = k ? done[k - 1] : 0
    taken[k] = Math.max(free, made[k])
    idle += taken[k] - free
    done[k] = taken[k] + time()
  }
  const at = (t: number) => made.filter((m) => m <= t).length - taken.filter((x) => x <= t).length
  return {
    end: done[count - 1],
    idle: idle / count,
    blocked: blocked / count,
    film: Array.from({ length: 60 }, (_, i) => at(100 + i)),
  }
}
export const pace = (size: number, spread: number) =>
  Math.round((100 * rooms(400, spread).end) / rooms(size, spread).end)

// ——— Nobody starts before everyone is here
export const chores = [
  { name: 'Paint', minutes: 7, who: 0 },
  { name: 'Sew', minutes: 6, who: 0 },
  { name: 'Carve', minutes: 5, who: 0 },
  { name: 'Glue', minutes: 4, who: 1 },
  { name: 'Oil', minutes: 3, who: 1 },
  { name: 'Sweep', minutes: 3, who: 2 },
  { name: 'Ring', minutes: 2, who: 2 },
]
export function act(who: number[], people = 3) {
  const sums = Array(people).fill(0) as number[],
    rows: Shift[] = ['Ivo', 'Mara', 'Pim'].slice(0, people).map((name) => ({ name, bars: [] }))
  chores.forEach((c, i) => {
    const w = who[i]
    rows[w].bars.push({ from: sums[w], to: sums[w] + c.minutes, say: c.name })
    sums[w] += c.minutes
  })
  const open = Math.max(...sums)
  rows.forEach((r, i) => sums[i] < open && r.bars.push({ from: sums[i], to: open, kind: 'wait' }))
  rows.forEach((r) => r.bars.push({ from: open, to: open + 3, kind: 'hot', say: 'Act 2' }))
  return { rows, open, waits: sums.reduce((n, s) => n + open - s, 0) }
}

// ——— Change the scenery in the dark
export const work = [
  { key: 'forest', name: 'Trees', who: 'Ivo', time: 8 },
  { key: 'castle', name: 'Castle', who: 'Mara', time: 6 },
  { key: 'throne', name: 'Throne', who: 'Ivo', time: 5 },
  { key: 'costume', name: 'Costume', who: 'Pim', time: 14 },
  { key: 'king', name: 'King', who: 'Bo', time: 4 },
  { key: 'light', name: 'Lamps', who: 'Mara', time: 6 },
] as const
type Key = (typeof work)[number]['key']
export const signals: { from: Key; to: Key; say: string; needed: boolean; crash: string }[] = [
  {
    from: 'forest',
    to: 'castle',
    say: 'Forest is away → lower the castle',
    needed: true,
    crash: 'The castle lands on the trees.',
  },
  {
    from: 'castle',
    to: 'throne',
    say: 'Castle is down → roll in the throne',
    needed: true,
    crash: 'The castle lands on the throne.',
  },
  {
    from: 'throne',
    to: 'king',
    say: 'Throne is in → the king sits down',
    needed: true,
    crash: 'The king sits down on nothing.',
  },
  {
    from: 'costume',
    to: 'king',
    say: 'Costume is on → the king sits down',
    needed: true,
    crash: 'The king sits there in underwear.',
  },
  {
    from: 'light',
    to: 'costume',
    say: 'Lanterns are lit → change the costume',
    needed: false,
    crash: '',
  },
  { from: 'king', to: 'forest', say: 'King sits → clear the forest', needed: false, crash: '' },
  { from: 'throne', to: 'light', say: 'Throne is in → light the lanterns', needed: false, crash: '' },
]
// With a seed, every job takes up to a quarter more or less than planned.
export function change(on: boolean[], seed = 0) {
  const roll = dice(seed),
    times = work.map((j) => (seed ? j.time * (0.75 + roll() / 2) : j.time))
  const end: Partial<Record<Key, number>> = {},
    begin: Partial<Record<Key, number>> = {}
  let left = [...work]
  for (let moved = true; moved && left.length;) {
    moved = false
    for (const j of left) {
      // Everyone does their own jobs one after the other.
      const mine = work.slice(0, work.indexOf(j)).filter((o) => o.who === j.who),
        cues = signals.filter((s, i) => on[i] && s.to === j.key).map((s) => s.from)
      if ([...mine.map((o) => o.key), ...cues].some((k) => end[k] === undefined)) continue
      begin[j.key] = Math.max(0, ...mine.map((o) => end[o.key]!), ...cues.map((k) => end[k]!))
      end[j.key] = begin[j.key]! + times[work.indexOf(j)]
      left = left.filter((x) => x !== j)
      moved = true
    }
  }
  const crashes = signals.filter(
    (s) =>
      s.needed &&
      begin[s.to] !== undefined &&
      (end[s.from] === undefined || begin[s.to]! < end[s.from]!),
  )
  const rows: Shift[] = ['Ivo', 'Mara', 'Pim', 'Bo'].map((name) => ({ name, bars: [] }))
  for (const j of work) {
    const r = rows.find((r) => r.name === j.who)!
    if (begin[j.key] === undefined) continue
    const before = r.bars.at(-1)?.to ?? 0
    if (begin[j.key]! > before) r.bars.push({ from: before, to: begin[j.key]!, kind: 'wait' })
    r.bars.push({
      from: begin[j.key]!,
      to: end[j.key]!,
      say: j.name,
      kind: crashes.some((c) => c.to === j.key) ? 'bad' : undefined,
    })
  }
  return {
    rows,
    crashes: crashes.map((c) => c.crash),
    time: Math.max(0, ...(Object.values(end) as number[])),
    stuck: left.length,
  }
}
export function season(on: boolean[], nights = 100) {
  const all = Array.from({ length: nights }, (_, i) => change(on, i + 1))
  return {
    crashed: all.filter((n) => n.crashes.length).length,
    late: all.filter((n) => n.stuck || n.time > 30).length,
  }
}
