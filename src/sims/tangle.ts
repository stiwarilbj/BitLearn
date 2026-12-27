import { dice } from './goal.ts'
import { fields, type Shift, type Wall } from '../read/stage.ts'

// Models for unit 3 of Concurrency: how threads get stuck, and how to keep them from it.

// ——— Crown here, sword there
export type Trip = { x: string[]; y: string[]; walls: Wall[] }
// Mara takes the sword first, or the crown like everybody else.
export const trip = (same: boolean): Trip => ({
  x: ['take crown', 'bow', 'take sword', 'play', 'give back'],
  y: same
    ? ['take crown', 'bow', 'take sword', 'play', 'give back']
    : ['take sword', 'bow', 'take crown', 'play', 'give back'],
  walls: same
    ? [{ x: [1, 4], y: [1, 4], say: 'crown' }]
    : [
        { x: [1, 4], y: [3, 4], say: 'crown' },
        { x: [3, 4], y: [1, 4], say: 'sword' },
      ],
})
export const spot = (path: string) => [
  [...path].filter((c) => c === 'R').length,
  [...path].filter((c) => c === 'U').length,
]
export function go(t: Trip, path: string, way: 'R' | 'U') {
  const [i, j] = spot(path + way),
    f = fields(t.x.length, t.y.length, t.walls)
  return i > t.x.length || j > t.y.length || f.shut(i, j) ? path : path + way
}
// How many orders get through, and how many end in the trap?
export function ways(t: Trip) {
  const f = fields(t.x.length, t.y.length, t.walls)
  let through = 0,
    stuck = 0
  const walk = (i: number, j: number) => {
    if (i === t.x.length && j === t.y.length) return void through++
    const next = [
      [i + 1, j],
      [i, j + 1],
    ].filter(([a, b]) => a <= t.x.length && b <= t.y.length && !f.shut(a, b))
    if (!next.length) stuck++
    for (const [a, b] of next) walk(a, b)
  }
  walk(0, 0)
  return { through, stuck }
}

// ——— Four things at once
export const legs = [
  {
    name: 'Only one can have it',
    cut: 'Buy a second sword',
    price: 'You need a second one. That works for swords, but not for a bank account.',
  },
  {
    name: 'Hold one, wait for more',
    cut: 'Take both or none',
    price:
      'Everyone has to know beforehand what they’ll need, and things lie in somebody’s hand unused.',
  },
  {
    name: 'Nobody can take it away',
    cut: 'Bo takes something away',
    price: 'Whoever loses something has to start over. That only works if everything can be undone.',
  },
  {
    name: 'The waiting makes a circle',
    cut: 'Crown first, always',
    price: 'Hardly anything. Everyone just has to know the rule and stick to it.',
  },
] as const
// One evening, minute by minute. `gone` are the legs that are missing.
export function evening(gone: boolean[], seed: number) {
  const roll = dice(seed),
    [second, both, snatch, order] = gone,
    some = (n: number) => 1 + Math.floor(roll() * n)
  const left = { crown: 1, sword: second ? 2 : 1 },
    who = [0, 1].map((i) => ({
      wants: (i && !order ? ['sword', 'crown'] : ['crown', 'sword']) as (keyof typeof left)[],
      has: [] as (keyof typeof left)[],
      busy: some(4),
      walk: some(3),
      waits: 0,
      played: false,
      done: 0,
      again: 0,
    }))
  for (let t = 0; t < 60; t++) {
    const line = roll() < 0.5 ? who : [...who].reverse()
    for (const p of line) {
      if (p.done) continue
      if (p.busy > 1) {
        p.busy--
        continue
      }
      if (p.played) {
        for (const x of p.has) left[x]++
        p.has = []
        p.done = t
        continue
      }
      const need = both
        ? p.wants.filter((x) => !p.has.includes(x))
        : p.wants.slice(p.has.length, p.has.length + 1)
      if (need.every((x) => left[x] > 0)) {
        for (const x of need) left[x]--
        p.has.push(...need)
        p.waits = 0
        if (p.has.length === 2) {
          p.busy = 3 + (both ? p.walk : 0)
          p.played = true
        } else p.busy = p.walk
      } else if (++p.waits >= 2 && snatch && p.has.length && who.every((o) => o.waits)) {
        for (const x of p.has) left[x]++
        p.has = []
        p.waits = 0
        p.again++
        p.busy = 4
      }
    }
    if (who.every((p) => p.done)) return { end: t, again: who[0].again + who[1].again }
  }
  return { end: 0, again: 0 }
}
export function season(gone: boolean[], evenings = 1000) {
  const all = Array.from({ length: evenings }, (_, i) => evening(gone, i + 1)),
    fine = all.filter((e) => e.end)
  return {
    frozen: evenings - fine.length,
    minutes: fine.reduce((s, e) => s + e.end, 0) / fine.length,
    again: all.reduce((s, e) => s + e.again, 0),
  }
}

// ——— Always in the same order
export const pairs: { name: string; takes: [string, string] }[] = [
  { name: 'Ivo', takes: ['Crown', 'Sword'] },
  { name: 'Mara', takes: ['Sword', 'Rope'] },
  { name: 'Pim', takes: ['Rope', 'Crown'] },
  { name: 'Bo', takes: ['Sword', 'Crown'] },
]
export const turned = (flips: boolean[]) =>
  pairs.map((p, i) => ({
    ...p,
    takes: flips[i] ? ([p.takes[1], p.takes[0]] as [string, string]) : p.takes,
  }))
// Goes through all orders of: take the first, take the second, give both back
export function orders(list: { takes: [string, string] }[]) {
  const memo = new Map<string, [bigint, bigint]>()
  const walk = (at: number[]): [bigint, bigint] => {
    const key = at.join('')
    if (memo.has(key)) return memo.get(key)!
    const taken = new Set(
      at.flatMap((n, i) => (n === 1 ? [list[i].takes[0]] : n === 2 ? list[i].takes : [])),
    )
    let ok = 0n,
      stuck = 0n,
      moved = false
    if (at.every((n) => n === 3)) ok = 1n
    else {
      at.forEach((n, i) => {
        if (n === 3 || (n < 2 && taken.has(list[i].takes[n]))) return
        moved = true
        const [a, b] = walk(at.map((x, k) => (k === i ? x + 1 : x)))
        ok += a
        stuck += b
      })
      if (!moved) stuck = 1n
    }
    memo.set(key, [ok, stuck])
    return [ok, stuck]
  }
  const [ok, stuck] = walk(list.map(() => 0))
  return { ok, stuck }
}
// Arrows that lie on a circle
export function circle(ties: [string, string][]): number[] {
  const reach = (from: string, to: string, seen = new Set<string>()): boolean =>
    from === to ||
    (!seen.has(from) && (seen.add(from), ties.some(([a, b]) => a === from && reach(b, to, seen))))
  return ties.flatMap(([a, b], i) => (reach(b, a) ? [i] : []))
}

// ——— Who’s waiting for whom?
export type Line = { name: string; holds: string; waits: string; minutes: number }
export const dump: Line[] = [
  { name: 'Ivo', holds: 'crown', waits: 'sword', minutes: 12 },
  { name: 'Mara', holds: 'sword', waits: 'rope', minutes: 30 },
  { name: 'Pim', holds: 'rope', waits: 'crown', minutes: 8 },
  { name: 'Bo', holds: 'horn', waits: 'rope', minutes: 2 },
  { name: 'Ada', holds: 'map', waits: 'lantern', minutes: 15 },
  { name: 'Ben', holds: 'lantern', waits: 'map', minutes: 6 },
  { name: 'Cleo', holds: 'bell', waits: 'horn', minutes: 1 },
]
export const waitsFor = (cut: string[]): [string, string][] =>
  dump
    .filter((l) => !cut.includes(l.name))
    .flatMap((l) => {
      const o = dump.find((x) => x.holds === l.waits && !cut.includes(x.name))
      return o ? [[l.name, o.name] as [string, string]] : []
    })
export function rescue(cut: string[]) {
  const ties = waitsFor(cut),
    hot = circle(ties),
    inside = new Set(hot.map((i) => ties[i][0]))
  let circles = 0
  const left = new Set(inside)
  while (left.size) {
    let [at] = left
    circles++
    while (left.delete(at)) at = ties.find(([a]) => a === at)![1]
  }
  return {
    ties,
    hot,
    circles,
    lost: dump.filter((l) => cut.includes(l.name)).reduce((s, l) => s + l.minutes, 0),
  }
}

// ——— After you. No, after you!
export const chance = (p: number, q: number) => p * (1 - q) + q * (1 - p)
// How many steps until they get past each other? 0 means they were still there after `most` steps.
export function corridor(p: number, q: number, roll: () => number, most = 200) {
  const lanes = [0, 0],
    film: [number, number][] = [[0, 0]]
  for (let n = 1; n <= most; n++) {
    if (roll() < p) lanes[0] = 1 - lanes[0]
    if (roll() < q) lanes[1] = 1 - lanes[1]
    film.push([lanes[0], lanes[1]])
    if (lanes[0] !== lanes[1]) return { steps: n, film }
  }
  return { steps: 0, film }
}

// ——— The one who never gets a turn
export const alarm = 20
export function rover(boost: boolean, radio: number, hold = 6) {
  // Weather has the list from the start. Bus wants it at minute 2, and Radio comes at minute 3.
  const jobs = [
    { name: 'Bus', rank: 3, comes: 2, work: 4, left: 4, list: true },
    { name: 'Radio', rank: 2, comes: 3, work: radio, left: radio, list: false },
    { name: 'Weather', rank: 1, comes: 0, work: hold, left: hold, list: true },
  ]
  let owner = 2
  const rows: Shift[] = jobs.map((j) => ({ name: j.name, bars: [] }))
  const put = (i: number, t: number, kind?: 'wait' | 'hot') => {
    const last = rows[i].bars.at(-1)
    if (last && last.to === t && last.kind === kind) last.to = t + 1
    else rows[i].bars.push({ from: t, to: t + 1, kind })
  }
  let done = 0
  for (let t = 0; t < 80 && jobs.some((j) => j.left > 0); t++) {
    const here = jobs.map((j) => j.comes <= t && j.left > 0)
    if (owner < 0 && here[0]) owner = 0
    const blocked = here[0] && owner === 2,
      rank = (i: number) => (i === 2 && boost && blocked ? jobs[0].rank : jobs[i].rank),
      can = [0, 1, 2].filter((i) => here[i] && !(i === 0 && blocked)),
      now = can.sort((a, b) => rank(b) - rank(a))[0]
    for (const i of [0, 1, 2]) {
      if (i === now) put(i, t, jobs[i].list && owner === i ? 'hot' : undefined)
      else if (here[i]) put(i, t, 'wait')
    }
    if (now === undefined) continue
    if (--jobs[now].left === 0) {
      if (owner === now) owner = -1
      if (now === 0) done = t + 1
    }
  }
  return { rows, done, wait: done - 2 - 4, late: done > alarm }
}

// ——— Five puppets, five spoons
export const guests = ['Ivo', 'Mara', 'Pim', 'Bo', 'Ada']
// Spoon i lies on the left of guest i, and spoon i + 1 on the right. `hands` says who starts with the right one.
export const canFreeze = (hands: boolean[], seats: number) =>
  seats === 5 && hands.every((h) => h === hands[0])
export function supper(hands: boolean[], seats: number, minutes = 240, seed = 3) {
  const roll = dice(seed),
    spoon = Array<number>(5).fill(-1),
    meals = Array<number>(5).fill(0),
    line: number[] = [],
    who = hands.map((right, i) => ({
      wants: right ? [(i + 1) % 5, i] : [i, (i + 1) % 5],
      has: 0,
      // rest, line, first, second, eat
      doing: 'rest',
      until: Math.floor(roll() * 3),
    }))
  let inside = 0,
    pairsEating = 0
  const queue: number[][] = Array.from({ length: 5 }, () => [])
  for (let t = 0; t < minutes; t++) {
    for (let again = true; again;) {
      again = false
      who.forEach((p, i) => {
        if (p.doing === 'rest' && p.until <= t) {
          p.doing = 'line'
          line.push(i)
          again = true
        }
        if (p.doing === 'line' && line[0] === i && inside < seats) {
          line.shift()
          inside++
          p.doing = 'first'
          again = true
        }
        if (p.doing === 'eat' && p.until <= t) {
          meals[i]++
          for (const s of p.wants) spoon[s] = -1
          p.has = 0
          inside--
          p.doing = 'rest'
          p.until = t + 1 + Math.floor(roll() * 2)
          again = true
        }
        if ((p.doing === 'first' || p.doing === 'second') && p.until <= t) {
          const s = p.wants[p.has]
          if (!queue[s].includes(i)) queue[s].push(i)
          if (spoon[s] < 0 && queue[s][0] === i) {
            queue[s].shift()
            spoon[s] = i
            p.has++
            if (p.has === 2) {
              p.doing = 'eat'
              p.until = t + 2
            } else {
              // Looking for the second spoon takes one to three minutes.
              p.doing = 'second'
              p.until = t + 1 + Math.floor(roll() * 3)
            }
            again = true
          }
        }
      })
    }
    pairsEating += who.filter((p) => p.doing === 'eat').length
    if (who.every((p) => p.doing === 'second' && spoon[p.wants[1]] >= 0 && p.until <= t))
      return { frozen: t, meals, at: pairsEating / (t + 1) }
  }
  return { frozen: 0, meals, at: pairsEating / minutes }
}

// Many suppers in a row
export function suppers(hands: boolean[], seats: number, evenings = 60) {
  const all = Array.from({ length: evenings }, (_, i) => supper(hands, seats, 240, i + 1)),
    fine = all.filter((s) => !s.frozen),
    mean = (i: number) => fine.reduce((n, s) => n + s.meals[i], 0) / (fine.length || 1)
  return {
    frozen: all.length - fine.length,
    meals: guests.map((_, i) => mean(i)),
    at: fine.reduce((n, s) => n + s.at, 0) / (fine.length || 1),
  }
}
