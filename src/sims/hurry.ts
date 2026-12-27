import { compile } from '../run/minnow/index.ts'
import type { Did } from '../run/minnow/draft.ts'
import { doors, power, step } from '../run/minnow/machine.ts'
import { dice } from './goal.ts'

// Models for the unit about loops. The programs run on the real Lantern, and a desk with a few shelves’ worth
// of room stands between it and the memory.
export const trip = 100
export type Visit = { at: number; miss: boolean; line: number }
// A desk that holds the `room` shelves that were used last
export function desk(room: number, shelf: number) {
  const now: number[] = []
  return {
    now,
    ask(at: number) {
      const s = Math.floor(at / shelf),
        i = now.indexOf(s)
      if (i >= 0) now.splice(i, 1)
      now.unshift(s)
      if (now.length > room) now.pop()
      return i < 0
    },
  }
}
const sea = (side: number) => {
  const roll = dice(side)
  // Two hollows and some noise
  return Array.from({ length: side * side }, (_, i) => {
    const x = (i % side) / side,
      y = Math.floor(i / side) / side,
      d = (a: number, b: number, w: number) => Math.exp(-((x - a) ** 2 + (y - b) ** 2) / w)
    return Math.round(2 + 60 * d(0.3, 0.65, 0.05) + 40 * d(0.75, 0.3, 0.03) + roll() * 6)
  })
}
export const floors: Record<number, number[]> = { 8: sea(8), 64: sea(64) }
export type Trip = {
  did: Did[]
  visits: Visit[]
  beats: number
  trips: number
  seen: number
  all: number
}
// The list `sea` is there already. It’s laid straight into the memory, so that filling it costs nothing.
export function voyage(code: string, side: 8 | 64, room = 4, most = 400_000): Trip | string {
  const m = compile('let sea = [0]\n' + code)
  if (m.troubles.length) {
    const t = m.troubles[0]
    return `Line ${Math.max(1, t.line - 1)}: ${t.say}.`
  }
  const list = m.code!,
    s = power(list, 6000),
    at = doors(list),
    data = floors[side],
    n = side * side,
    d = desk(room, 8),
    visits: Visit[] = [],
    seen = new Set<number>()
  let trips = 0,
    laid = false,
    free = 0
  while (!s.over) {
    const x = list[s.at]
    // The list is there as soon as its room has been made and its only number written.
    if (!laid && s.free > 0 && x && x.w === 'store' && x.a !== 'sp') {
      step(s, list, at)
      data.forEach((v, i) => (s.mem[1 + i] = v))
      s.mem[0] = n
      s.free = n + 1
      laid = true
      free = s.cycles
      continue
    }
    if (laid && x && (x.w === 'load' || x.w === 'store') && x.a !== 'sp') {
      const spot = s.regs[+x.a!.slice(1)] + (x.n ?? 0) - 1
      if (spot >= 0 && spot < n) {
        const miss = d.ask(spot)
        if (miss) trips++
        visits.push({ at: spot, miss, line: x.line - 1 })
        seen.add(spot)
      }
    }
    step(s, list, at)
    if (s.steps > most) return 'This program never ends.'
  }
  return { did: s.did, visits, beats: s.cycles - free + trips * trip, trips, seen: seen.size, all: n }
}
export const walkText = `let sum = 0
let one = 0
while one < 8 {
  let two = 0
  while two < 8 {
    sum = sum + sea[two * 8 + one]
    two = two + 1
  }
  one = one + 1
}
show(sum)`
export const floorText = `let deepest = 0
let col = 0
while col < 64 {
  let row = 0
  while row < 64 {
    let here = sea[row * 64 + col] * 10 / 5
    if here > deepest {
      deepest = here
    }
    row = row + 1
  }
  col = col + 1
}
show(deepest)`

// ——— Small tiles: a table is turned around, from one sheet to another
export const turnSide = 16,
  turnShelf = 4
export function turning(tile: number, room: number) {
  const n = turnSide,
    d = desk(room, turnShelf),
    steps: { from: number; to: number; miss: number; now: number[] }[] = []
  let trips = 0
  for (let a = 0; a < n; a += tile)
    for (let b = 0; b < n; b += tile)
      for (let r = a; r < Math.min(n, a + tile); r++)
        for (let c = b; c < Math.min(n, b + tile); c++) {
          const from = r * n + c,
            to = c * n + r,
            miss = +d.ask(from) + +d.ask(n * n + to)
          trips += miss
          steps.push({ from, to, miss, now: [...d.now] })
        }
  return { steps, trips }
}
export const tileSizes = [1, 2, 4, 8, 16] as const
export const bestTile = (room: number) => Math.min(...tileSizes.map((t) => turning(t, room).trips))

// ——— Four rounds in one
export function unrolled(n: number, by: number, rest: boolean) {
  const nums = Array.from({ length: n }, (_, i) => ((i * 7) % 9) + 1),
    line = (k: number) => `  sum = sum + fog[i${k ? ` + ${k}` : ''}]`
  const text = [
    `let fog = [${nums.join(', ')}]`,
    'let sum = 0',
    'let i = 0',
    by > 1 ? `while i < size(fog) - ${by - 1} {` : 'while i < size(fog) {',
    ...Array.from({ length: by }, (_, k) => line(k)),
    `  i = i + ${by}`,
    '}',
    ...(rest && by > 1 ? ['while i < size(fog) {', line(0), '  i = i + 1', '}'] : []),
    'show(sum)',
  ]
  const m = compile(text.join('\n')),
    list = m.code!,
    s = power(list),
    at = doors(list)
  let from = -1,
    asked = 0
  while (!s.over) {
    const x = list[s.at]
    if (from < 0 && x && x.line > 1) from = s.cycles
    if (x && (x.w === 'if' || x.w === 'ifnot')) asked++
    step(s, list, at)
  }
  const words = list.filter((x) => x.w !== 'at' && x.line > 1).length,
    sum = nums.reduce((a, b) => a + b, 0),
    said = s.did.find((d) => 'show' in d) as { show: string } | undefined
  return {
    text: text.slice(1),
    beats: s.cycles - from,
    words,
    asked,
    right: said?.show === String(sum),
    said: said?.show ?? '',
    sum,
  }
}

// ——— Four numbers in one go
export const orders = {
  load: 'a = the next ones',
  five: 'b = 5 in each lane',
  ask: 'm = a > b',
  pick: 'a = b where m, else a',
  less: 'a = a - b',
  store: 'store a',
} as const
export type Order = keyof typeof orders
export const fogs = (n: number) => Array.from({ length: n }, (_, i) => ((i * 11 + 4) % 13) + 1)
export type Lanes = { a: (number | undefined)[]; b: (number | undefined)[]; m: (boolean | undefined)[] }
export function lanes(list: Order[], n: number, wide: number) {
  const from = fogs(n),
    out: (number | undefined)[] = Array(n).fill(undefined),
    film: { say: string; now: Lanes; at: number }[] = [],
    empty = () => Array(wide).fill(undefined)
  const now: Lanes = { a: empty(), b: empty(), m: empty() }
  const full = Math.floor(n / wide)
  for (let r = 0; r < full; r++)
    for (const o of list) {
      if (o === 'load') now.a = from.slice(r * wide, (r + 1) * wide)
      if (o === 'five') now.b = Array(wide).fill(5)
      if (o === 'ask')
        now.m = now.a.map((v, i) =>
          v === undefined || now.b[i] === undefined ? undefined : v > now.b[i]!,
        )
      if (o === 'pick')
        now.a = now.a.map((v, i) => (now.m[i] === undefined ? undefined : now.m[i] ? now.b[i] : v))
      if (o === 'less')
        now.a = now.a.map((v, i) =>
          v === undefined || now.b[i] === undefined ? undefined : v - now.b[i]!,
        )
      if (o === 'store') now.a.forEach((v, i) => (out[r * wide + i] = v))
      film.push({ say: orders[o], now: { a: [...now.a], b: [...now.b], m: [...now.m] }, at: r })
    }
  // Whoever doesn’t fill all the lanes is done one by one: load, ask, perhaps set, store.
  const left = n - full * wide
  for (let i = full * wide; i < n; i++) out[i] = Math.min(5, from[i])
  const right = out.every((v, i) => v === Math.min(5, from[i]))
  return { from, out, film, left, right, beats: full * list.length + left * 4, alone: n * 4 }
}

// ——— Does round 5 need round 4?
export function reaching(write: number, read: number, wide: number, rounds = 8) {
  const pad = 4,
    start = Array.from({ length: rounds + 2 * pad }, (_, i) => (i * i + 2 * i) % 9),
    one = [...start],
    many = [...start]
  for (let i = 0; i < rounds; i++) one[pad + i + write] = one[pad + i + read] + 1
  for (let i = 0; i < rounds; i += wide) {
    const group = Array.from({ length: Math.min(wide, rounds - i) }, (_, k) => i + k),
      got = group.map((r) => many[pad + r + read] + 1)
    group.forEach((r, k) => (many[pad + r + write] = got[k]))
  }
  const far = write - read
  return {
    one,
    many,
    start,
    same: one.join() === many.join(),
    // From each round to the later one that reads its result
    needs:
      far > 0
        ? Array.from({ length: rounds }, (_, i) => i)
            .filter((i) => i + far < rounds)
            .map((i) => [i, i + far] as const)
        : [],
    far,
  }
}
