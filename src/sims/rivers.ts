import { dice } from './plans.ts'

// The numbers behind the simulators of “Answers While It Happens”

// ——— Two clocks on every flash
export const real = [3, 4, 3, 5, 4, 12, 4, 3, 4, 5, 3, 4, 3, 4, 5, 3, 4, 3, 4, 3]
export type Clock = 'arrival' | 'camera'
export function minutes(s: { clock: Clock; cut: number; exact: boolean }) {
  // Every third flash comes from the Andes, whose line is cut at minute 4. Every third one from the
  // Cape, whose camera is three minutes ahead.
  const seen = real.map(() => 0)
  let k = 0
  real.forEach((n, minute) => {
    for (let i = 0; i < n; i++, k++) {
      const site = k % 3
      let at = minute
      if (s.clock === 'arrival' && site === 0 && minute >= 4 && minute < 4 + s.cut) at = 4 + s.cut
      if (s.clock === 'camera' && site === 1 && !s.exact) at = minute + 3
      if (at < seen.length) seen[at]++
    }
  })
  const wrong = seen.filter((n, i) => n !== real[i]).length,
    peak = seen.indexOf(Math.max(...seen))
  return { seen, wrong, peak }
}

// ——— Count what, until when?
export const moments = [2, 9, 13, 26.5, 27.5, 29, 30.5, 32, 33, 44, 52, 57]
export type Cut = 'fixed' | 'sliding' | 'pause'
export function buckets(s: { kind: Cut; size: number; step: number; gap: number }) {
  const list: { from: number; to: number; n: number }[] = [],
    count = (from: number, to: number) => moments.filter((t) => t >= from && t < to).length
  if (s.kind === 'pause') {
    let from = moments[0],
      last = from,
      n = 1
    for (const t of [...moments.slice(1), 1e9]) {
      if (t - last > s.gap) {
        list.push({ from: from - 0.4, to: last + 0.4, n })
        from = t
        n = 0
      }
      last = t
      n++
    }
  } else {
    const step = s.kind === 'fixed' ? s.size : s.step
    for (let t = 0; t < 60; t += step)
      list.push({ from: t, to: Math.min(60, t + s.size), n: count(t, t + s.size) })
  }
  return { list, most: Math.max(...list.map((b) => b.n)), count: list.length }
}

// ——— Is anybody still coming?
// How many of 1,000 flashes have arrived after so many seconds
const late: [number, number][] = [
  [0, 0],
  [1, 700],
  [2, 860],
  [5, 940],
  [15, 975],
  [60, 984],
  [600, 989],
  [3600, 994],
  [10800, 1000],
]
export const arrived = (seconds: number) => {
  const i = late.findIndex((x) => x[0] >= seconds)
  if (i < 0) return 1000
  if (i === 0) return 0
  const [a, b] = [late[i - 1], late[i]]
  return Math.round(a[1] + ((seconds - a[0]) / (b[0] - a[0])) * (b[1] - a[1]))
}
export function door(s: { wait: number; again: number }) {
  const first = arrived(s.wait),
    final = arrived(Math.max(s.wait, s.again))
  return {
    first,
    fixed: final - first,
    lost: 1000 - final,
    open: Math.ceil(Math.max(s.wait, s.again) / 60) + 1,
  }
}

// ——— A memory that survives
export const river = [
  [3, 1, 2, 4, 2],
  [2, 5, 1, 3, 1],
] as const
export const total = river.flat().reduce((a, b) => a + b, 0)
export type Drop = { v: number; left: number; mark?: boolean }
export type River = {
  pos: number[]
  pipe: Drop[][]
  sum: number
  got: boolean[]
  photo: { pos: number[]; sum: number } | null
  draft: number[] | null
  crashed: number
  photos: number
  again: number
}
export const spring = (): River => ({
  pos: [0, 0],
  pipe: [[], []],
  sum: 0,
  got: [false, false],
  photo: null,
  draft: null,
  crashed: 0,
  photos: 0,
  again: 0,
})
// The Andes are close, the Cape is far away.
const far = [1, 3]
export function flow(s: River, wait: boolean): River {
  const n: River = {
    ...s,
    pos: [...s.pos],
    pipe: s.pipe.map((p) => p.map((d) => ({ ...d, left: d.left - 1 }))),
    got: [...s.got],
  }
  for (const i of [0, 1]) {
    while (n.pipe[i].length && n.pipe[i][0].left <= 0) {
      if (wait && n.got[i]) break
      const d = n.pipe[i].shift()!
      if (!d.mark) {
        n.sum += d.v
        continue
      }
      n.got[i] = true
      if (n.got[0] && n.got[1]) {
        n.photo = { pos: n.draft!, sum: n.sum }
        n.draft = null
        n.photos++
        n.got = [false, false]
      }
    }
    if (n.pos[i] < river[i].length) n.pipe[i].push({ v: river[i][n.pos[i]++], left: far[i] })
  }
  return n
}
export const marker = (s: River): River => ({
  ...s,
  draft: [...s.pos],
  pipe: s.pipe.map((p, i) => [...p, { v: 0, left: far[i], mark: true }]),
})
export function crash(s: River): River {
  const back = s.photo ?? { pos: [0, 0], sum: 0 }
  return {
    ...spring(),
    pos: [...back.pos],
    sum: back.sum,
    photo: s.photo,
    crashed: s.crashed + 1,
    photos: s.photos,
    again: s.again + s.pos[0] + s.pos[1] - back.pos[0] - back.pos[1],
  }
}
export const still = (s: River) =>
  s.pos.every((p, i) => p >= river[i].length) && s.pipe.every((p) => !p.length)

// ——— Once, as seen from outside
export type Ring = 'now' | 'hold' | 'number'
export const bangs = [
  ['Mira', 4],
  ['Vega', 11],
  ['Algol', 18],
  ['Rigel', 22],
  ['Izar', 31],
] as const
export const broken = 24
export function rings(s: { how: Ring; every: number }) {
  const list: { name: string; at: number; how: 'first' | 'again' | 'quiet'; wait: number }[] = [],
    last = Math.floor((broken - 0.1) / s.every) * s.every
  for (const [name, at] of bangs) {
    if (s.how === 'hold') {
      let sent = Math.ceil((at + 0.1) / s.every) * s.every
      if (at < broken && sent > last) sent = broken + 3 + Math.ceil((at - last) / 4) + s.every
      list.push({ name, at: sent, how: 'first', wait: sent - at })
      continue
    }
    list.push({ name, at, how: 'first', wait: 0 })
    if (at > last && at < broken)
      list.push({
        name,
        at: broken + 3 + (at - last) / 4,
        how: s.how === 'now' ? 'again' : 'quiet',
        wait: 0,
      })
  }
  list.sort((a, b) => a.at - b.at)
  return {
    list,
    twice: list.filter((x) => x.how === 'again').length,
    quiet: list.filter((x) => x.how === 'quiet').length,
    wait: Math.max(...list.map((x) => x.wait)),
    last,
  }
}

// ——— Too fast for the last one
export type Help = 'log' | 'drop' | 'people'
export function squeezed(on: readonly Help[]) {
  let waiting = 0,
    helpers = 5,
    most = 0,
    worst = 0,
    dropped = 0,
    crashed = 0
  const line: number[] = []
  for (let t = 0; t < 2400; t += 5) {
    const burst = t >= 600 && t < 1200,
      rush = burst ? 2800 : 278
    let coming = rush
    const speed = helpers * 200,
      delay = waiting / speed
    if (on.includes('drop') && delay > 30) {
      coming = rush * 0.4 // only the bright ones
      dropped += rush * 0.6 * 5
    }
    if (on.includes('people')) {
      if (burst && t >= 780) helpers = 16
      if (t >= 1500) helpers = 5
    }
    if (!crashed || t > crashed + 120) waiting = Math.max(0, waiting + (coming - speed) * 5)
    if (!on.includes('log') && waiting > 45_000) {
      crashed ||= t
      waiting = 0
    }
    most = Math.max(most, waiting)
    worst = Math.max(worst, delay)
    line.push(delay)
  }
  return { line, most, worst, dropped, crashed: +(crashed > 0), helpers: on.includes('people') ? 16 : 5 }
}

// ——— Two rivers meet
export type Pair = { flash: number; arrives: number; minute: number; weather: number }
const pairs: Pair[] = (() => {
  const roll = dice(11)
  return Array.from({ length: 400 }, () => {
    const flash = roll() * 60,
      r = roll(),
      minute = Math.floor(flash),
      w = dice(100 + minute)(),
      // Most flashes arrive at once, a few from the mountain with the bad line take minutes
      arrives = flash + (r < 0.94 ? 0.03 : r < 0.985 ? 1 + r * 3 : 9),
      // The report about a minute comes after it's over, usually 20 seconds later
      weather = minute + 1 + (w < 0.8 ? 0.33 : w < 0.93 ? 1.5 : 4)
    return { flash, arrives, minute, weather }
  })
})()
export function meet(s: { wait: number; keep: number; newest: boolean }) {
  let right = 0,
    wrong = 0,
    alone = 0
  const sum = pairs.map((p) => {
    if (s.newest) {
      // Take whatever report is there at this moment
      const ok = p.weather <= p.arrives
      if (ok) right++
      else wrong++
      return ok ? 'right' : 'wrong'
    }
    const ok = p.weather <= p.arrives + s.wait && p.arrives <= p.weather + s.keep
    if (ok) right++
    else alone++
    return ok ? 'right' : 'alone'
  })
  const all = pairs.length / 100
  return {
    right: right / all,
    wrong: wrong / all,
    alone: alone / all,
    // 278 flashes a second, with 0.5 KB each, and five reports a minute
    memory: s.newest ? 0.01 : (278 * s.wait * 60 * 0.5) / 1000 + s.keep * 5 * 0.001,
    how: sum,
    sample: pairs.slice(0, 400).map((p, i) => ({ ...p, how: sum[i] })),
  }
}

// ——— A flash in sixty seconds
export type Place = 'palma' | 'mountain'
export type Check = 'none' | 'list' | 'photo'
export type Reach = 'mail' | 'push' | 'both'
export function chain(s: { place: Place; every: number; check: Check; reach: Reach }) {
  const steps = [
    { name: 'camera', typical: 4, slow: 5 },
    s.place === 'palma'
      ? { name: 'send 4 GB', typical: 32, slow: 55 }
      : { name: 'find it', typical: 9, slow: 13 },
    s.place === 'palma'
      ? { name: 'find it', typical: 3, slow: 6 }
      : { name: 'send 80 KB', typical: 0.3, slow: 3 },
    { name: 'group', typical: s.every / 2, slow: s.every },
    s.check === 'photo'
      ? { name: 'check', typical: 25, slow: 32 }
      : { name: 'check', typical: s.check === 'list' ? 2 : 0, slow: s.check === 'list' ? 4 : 0 },
    s.reach === 'mail'
      ? { name: 'mail', typical: 35, slow: 240 }
      : s.reach === 'push'
        ? { name: 'phone', typical: 2, slow: 45 }
        : { name: 'phone', typical: 2, slow: 12 },
  ].filter((x) => x.slow > 0)
  return {
    steps,
    typical: steps.reduce((n, x) => n + x.typical, 0),
    slow: steps.reduce((n, x) => n + x.slow, 0),
    wrong: s.check === 'none' ? 40 : s.check === 'list' ? 4 : 1,
    sent: s.place === 'palma' ? 4e6 : 80,
  }
}
