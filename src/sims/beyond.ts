import { dice } from './goal.ts'

// Two fingers on a picture. The two spots that they first touched stay under them.
export type Spot = readonly [number, number]
export type Follow = 'both' | 'flat' | 'middle'
export type Pose = { scale: number; turn: number; move: (p: Spot) => Spot }
export const photo = { x: 200, y: 122, w: 150, h: 100 }
export const grips: [Spot, Spot] = [
  [165, 145],
  [235, 99],
]
export function pose(now: readonly [Spot, Spot], how: Follow = 'both'): Pose {
  const [a, b] = grips,
    [p, q] = now
  const [dx, dy, ex, ey] = [b[0] - a[0], b[1] - a[1], q[0] - p[0], q[1] - p[1]]
  const scale = Math.max(0.05, Math.hypot(ex, ey) / Math.hypot(dx, dy)),
    turn = how === 'both' ? Math.atan2(ey, ex) - Math.atan2(dy, dx) : 0
  const from: Spot = how === 'middle' ? [photo.x, photo.y] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    to: Spot = how === 'middle' ? from : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  const [c, s] = [Math.cos(turn) * scale, Math.sin(turn) * scale]
  return {
    scale,
    turn: (turn * 180) / Math.PI,
    move: ([x, y]) => [
      to[0] + c * (x - from[0]) - s * (y - from[1]),
      to[1] + s * (x - from[0]) + c * (y - from[1]),
    ],
  }
}
const far = (a: Spot, b: Spot) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const slip = (now: readonly [Spot, Spot], p: Pose) =>
  Math.max(...grips.map((g, i) => far(p.move(g), now[i])))
// The frame that waits for the photo
export const goalAt: [Spot, Spot] = [
  [128, 128],
  [226, 104],
]
export const corners: Spot[] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
].map(([x, y]) => [photo.x + (x * photo.w) / 2, photo.y + (y * photo.h) / 2])
export const misfit = (p: Pose) => {
  const want = pose(goalAt)
  return Math.max(...corners.map((c) => far(p.move(c), want.move(c))))
}

// The $1 recognizer by Wobbrock, Wilson and Li (2007), with switches for its steps
export type Steps = { even: boolean; turn: boolean; size: boolean }
export const all: Steps = { even: true, turn: true, size: true }
const N = 64,
  box = 250
const length = (p: Spot[]) => p.slice(1).reduce((n, q, i) => n + far(p[i], q), 0)
const middle = (p: Spot[]): Spot => [
  p.reduce((n, q) => n + q[0], 0) / p.length,
  p.reduce((n, q) => n + q[1], 0) / p.length,
]
export function resample(points: Spot[]) {
  const step = length(points) / (N - 1),
    rest = [...points],
    out: Spot[] = [points[0]]
  let walked = 0
  for (let i = 1; i < rest.length; i++) {
    const d = far(rest[i - 1], rest[i])
    if (d && walked + d >= step) {
      const t = (step - walked) / d,
        q: Spot = [
          rest[i - 1][0] + t * (rest[i][0] - rest[i - 1][0]),
          rest[i - 1][1] + t * (rest[i][1] - rest[i - 1][1]),
        ]
      out.push(q)
      rest.splice(i, 0, q)
      walked = 0
    } else walked += d
  }
  while (out.length < N) out.push(points[points.length - 1])
  return out.slice(0, N)
}
const spin = (p: Spot[], a: number): Spot[] => {
  const [cx, cy] = middle(p),
    [c, s] = [Math.cos(a), Math.sin(a)]
  return p.map(([x, y]) => [(x - cx) * c - (y - cy) * s + cx, (x - cx) * s + (y - cy) * c + cy])
}
export function prepare(points: Spot[], steps: Steps = all) {
  let p = steps.even
    ? resample(points)
    : Array.from({ length: N }, (_, i) => points[Math.floor((i * points.length) / N)])
  if (steps.turn) {
    const [cx, cy] = middle(p)
    p = spin(p, -Math.atan2(cy - p[0][1], cx - p[0][0]))
  }
  if (steps.size) {
    const xs = p.map((q) => q[0]),
      ys = p.map((q) => q[1]),
      w = Math.max(1, Math.max(...xs) - Math.min(...xs)),
      h = Math.max(1, Math.max(...ys) - Math.min(...ys))
    p = p.map(([x, y]) => [(x * box) / w, (y * box) / h])
  }
  const [cx, cy] = middle(p)
  return p.map(([x, y]): Spot => [x - cx, y - cy])
}
const apart = (a: Spot[], b: Spot[]) => a.reduce((n, p, i) => n + far(p, b[i]), 0) / a.length
export function likeness(a: Spot[], b: Spot[], steps: Steps = all) {
  let d = apart(a, b)
  if (steps.turn)
    for (let deg = -45; deg <= 45; deg += 3) d = Math.min(d, apart(spin(a, (deg * Math.PI) / 180), b))
  return Math.max(0, 1 - d / (0.5 * Math.hypot(box, box)))
}
export type Known = { name: string; points: Spot[]; yours?: boolean }
const ring = (n: number, back = false): Spot[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = -Math.PI / 2 + ((back ? -1 : 1) * i * 2 * Math.PI) / n
    return [200 + 70 * Math.cos(a), 110 + 70 * Math.sin(a)]
  })
export const shapes: Known[] = [
  { name: 'Circle', points: ring(32, true) },
  {
    name: 'Triangle',
    points: [
      [200, 40],
      [125, 170],
      [275, 170],
      [200, 40],
    ],
  },
  {
    name: 'Check mark',
    points: [
      [130, 115],
      [170, 165],
      [275, 50],
    ],
  },
  {
    name: 'Zigzag',
    points: [
      [110, 150],
      [155, 70],
      [200, 150],
      [245, 70],
      [290, 150],
    ],
  },
  {
    name: 'Star',
    points: [
      [150, 172],
      [200, 36],
      [250, 172],
      [122, 88],
      [278, 88],
      [150, 172],
    ],
  },
]
// A hand draws the shape: small or large, tilted, trembling, and slower at the corners.
export function byHand(shape: Known, seed: number): Spot[] {
  const roll = dice(seed),
    size = 0.45 + roll() * 0.55,
    tilt = (roll() - 0.5) * 1.3,
    path = resample(shape.points)
  const out: Spot[] = []
  path.forEach((p, i) => {
    const slow = 0.5 + 0.5 * Math.cos((i / N) * Math.PI * 6)
    if (roll() < 0.35 + 0.65 * slow)
      out.push([
        200 + (p[0] - 200) * size + (roll() - 0.5) * 7,
        110 + (p[1] - 110) * size + (roll() - 0.5) * 7,
      ])
  })
  return spin(out, tilt)
}
export const recognize = (points: Spot[], known: Known[], steps: Steps = all) => {
  const mine = prepare(points, steps),
    best = new Map<string, number>()
  for (const k of known) {
    const s = likeness(mine, prepare(k.points, steps), steps)
    best.set(k.name, Math.max(best.get(k.name) ?? 0, s))
  }
  return [...best].map(([name, score]) => ({ name, score })).sort((a, b) => b.score - a.score)
}

// Speaking and typing, listening and looking. Words per minute, rounded from published studies.
export const paces = { speak: 150, type: 36, hear: 160, read: 240 }
export type Talk = { words: number; results: number; noise: number; busy: boolean }
export type Way = { put: 'speak' | 'type'; get: 'hear' | 'see' }
export const ways: Way[] = [
  { put: 'speak', get: 'hear' },
  { put: 'speak', get: 'see' },
  { put: 'type', get: 'hear' },
  { put: 'type', get: 'see' },
]
export function seconds(t: Talk, w: Way) {
  const per = 9 // words in one result
  const put =
    w.put === 'speak'
      ? 1.2 + (t.words / paces.speak) * 60 + t.words * t.noise * 5
      : 1.5 + (t.words / paces.type) * 60 * (t.busy ? 3 : 1)
  const heard = ((t.results * per) / paces.hear) * 60
  const get =
    w.get === 'hear'
      ? 1 + heard * (1 + Math.max(0, t.results - 4) * 0.15) * (1 + t.noise)
      : (0.8 + ((t.results * per) / paces.read) * 60 * 0.6) * (t.busy ? 4 : 1)
  return { put, get, all: put + get }
}
export const places = [
  'Rosa’s. Pizza, four stars, ten minutes on foot.',
  'Blue Door. Greek, five stars, open until eleven.',
  'Noodle Bar. Asian, four stars, usually crowded at eight.',
  'The Garden. Vegetarian, four stars, tables outside in summer.',
  'Old Mill. Steaks, three stars, twenty minutes by car.',
  'Casa Lola. Tapas, five stars, please book in advance.',
  'Station Diner. Burgers, three stars, open all night long.',
  'Little Istanbul. Turkish, five stars, next to the library.',
  'Harbor Fish. Seafood, four stars, closed on Mondays only.',
  'Curry House. Indian, four stars, delivery in thirty minutes.',
]

// How long eyes rest on something while they only look around, in seconds
export const looks = (() => {
  const roll = dice(11)
  return Array.from({ length: 100 }, () => {
    const p = 0.01 + roll() * 0.98,
      z = 4.91 * (p ** 0.14 - (1 - p) ** 0.14)
    return Math.min(1.9, 0.33 * Math.exp(0.52 * z))
  })
})()
export type Gaze = 'rest' | 'button' | 'key'
export function eyes(way: Gaze, dwell: number) {
  const long = looks.filter((l) => l > dwell).length
  if (way === 'key') return { wrong: 0, each: 0.65, hands: 1 }
  // The second way shows a small button beside the picture. Eyes rarely rest on it by accident.
  if (way === 'button') return { wrong: Math.round(long * 0.05), each: 0.2 + 0.25 + dwell, hands: 0 }
  return { wrong: long, each: 0.2 + dwell, hands: 0 }
}

// A head that turns from side to side, and a picture that arrives late
export type Lag = { late: number; quick: 0 | 1 | 2; ahead: boolean; shift: boolean }
export const sway = 30
export const speeds = [60, 140, 240] // degrees per second, at the fastest moment
export function seen(l: Lag, t: number) {
  const w = speeds[l.quick] / sway,
    head = (at: number) => sway * Math.sin(w * at),
    s = l.late / 1000,
    // The last moment, the picture is moved to where the head is now. That takes a few milliseconds, too.
    left = l.shift ? 0.004 : s
  const past = t - left,
    shown = head(past) + (l.ahead ? sway * w * Math.cos(w * past) * left : 0)
  return { head: head(t), shown, off: head(t) - shown }
}
export const swim = (l: Lag) => {
  const round = (2 * Math.PI * sway) / speeds[l.quick]
  return Math.max(...Array.from({ length: 200 }, (_, i) => Math.abs(seen(l, (i / 200) * round).off)))
}

// A helper that finds appointments in mails, and is never quite sure
export type Help = { ask: number; act: number; wrong: number; proud: boolean }
export const mails = (() => {
  const roll = dice(21)
  return Array.from({ length: 60 }, (_, i) => {
    const p = Math.min(0.99, Math.max(0.01, i % 3 ? 1 - roll() ** 2.1 : roll() ** 1.6))
    return { p, real: roll() < p }
  })
})()
export const prices = { ask: 1, miss: 3 }
export function helped(h: Help) {
  const out = mails.map(({ p, real }) => {
    const says = h.proud ? 1 - (1 - p) ** 2.2 : p
    const does = says >= h.act ? 'act' : says >= h.ask ? 'ask' : 'leave'
    const cost =
      does === 'act' ? (real ? 0 : h.wrong) : does === 'ask' ? prices.ask : real ? prices.miss : 0
    return { says, real, does, cost }
  })
  return { out, cost: out.reduce((n, m) => n + m.cost, 0) }
}

// A text that two people change at once. Each letter has a name and knows its left neighbor (a
// replicated growable array).
type Id = readonly [number, string]
export type Letter = { id: Id; after: Id; ch: string; gone?: boolean }
const start: Id = [0, '']
const same = (a: Id, b: Id) => a[0] === b[0] && a[1] === b[1]
const newer = (a: Id, b: Id) => a[0] > b[0] || (a[0] === b[0] && a[1] > b[1])
export const typed = (doc: Letter[]) => doc.filter((l) => !l.gone)
export const words = (doc: Letter[]) =>
  typed(doc)
    .map((l) => l.ch)
    .join('')
export const fresh = (text: string): Letter[] =>
  [...text].map((ch, i) => ({ id: [i + 1, '·'], after: i ? [i, '·'] : start, ch }))
function put(doc: Letter[], l: Letter) {
  let i = same(l.after, start) ? 0 : doc.findIndex((d) => same(d.id, l.after)) + 1
  while (i < doc.length && newer(doc[i].id, l.id)) i++
  doc.splice(i, 0, { ...l })
}
export function edit(doc: Letter[], who: string, text: string): Letter[] {
  const next = doc.map((l) => ({ ...l })),
    old = typed(next),
    now = [...text]
  let a = 0,
    z = 0
  while (a < old.length && a < now.length && old[a].ch === now[a]) a++
  while (z < old.length - a && z < now.length - a && old.at(-1 - z)!.ch === now.at(-1 - z)) z++
  for (const l of old.slice(a, old.length - z)) l.gone = true
  let clock = Math.max(0, ...next.map((l) => l.id[0])),
    after = a ? old[a - 1].id : start
  for (const ch of now.slice(a, now.length - z)) {
    const id: Id = [++clock, who]
    put(next, { id, after, ch })
    after = id
  }
  return next
}
export function merge(a: Letter[], b: Letter[]): Letter[] {
  const out = a.map((l) => ({ ...l }))
  for (const l of [...b].sort((x, y) => (newer(x.id, y.id) ? 1 : -1))) {
    const mine = out.find((o) => same(o.id, l.id))
    if (!mine) put(out, l)
    else if (l.gone) mine.gone = true
  }
  return out
}

export const inputs = ['Say it', 'Touch it', 'Wave', 'By itself'] as const
export const scenes: { when: string; how: readonly (readonly [number, string])[] }[] = [
  {
    when: 'Timer for 15 minutes, hands in the dough',
    how: [
      [78, 'It sometimes hears 50 instead of 15.'],
      [55, 'Dough on the glass, and the finger slides.'],
      [20, 'How do you wave fifteen?'],
      [71, 'The recipe says 15. But maybe you want 20.'],
    ],
  },
  {
    when: 'Next step, the fan is roaring',
    how: [
      [52, 'It hears the fan more than you.'],
      [70, 'It works, and you wash your hands each time.'],
      [94, 'One large move, one meaning.'],
      [48, 'It turns the page while you’re still reading.'],
    ],
  },
  {
    when: 'Something is burning, nobody in the room',
    how: [
      [5, 'Nobody is there to say anything.'],
      [5, 'Nobody is there to press anything.'],
      [5, 'Nobody is there to wave.'],
      [96, 'It turns the stove down and calls you.'],
    ],
  },
  {
    when: 'Browse for dinner, on the sofa',
    how: [
      [44, 'Ten recipes read aloud, and you remember two.'],
      [97, 'Clean hands, time, and pictures.'],
      [60, 'Your arm gets tired after the fifth photo.'],
      [35, 'It picked fish. Again.'],
    ],
  },
  {
    when: 'How much is 250 grams in cups?',
    how: [
      [86, 'A short question and a short answer.'],
      [62, 'Unlock, open, type, with sticky fingers.'],
      [4, 'There’s no wave for that.'],
      [58, 'It shows cups all the time. The screen gets crowded.'],
    ],
  },
  {
    when: 'Quiet the alarm, a child is asleep',
    how: [
      [66, 'You have to speak up against the alarm.'],
      [84, 'If you’re close enough.'],
      [93, 'A hand over the device, and it’s quiet.'],
      [25, 'Then it isn’t an alarm.'],
    ],
  },
]
export type Extras = { repeats: boolean; hood: boolean }
export const chance = (scene: number, how: number, x: Extras) => {
  const base = scenes[scene].how[how][0]
  if (how) return base
  // Repeating a number catches what was misheard. A quiet fan helps the microphone.
  return Math.min(
    96,
    base + (x.repeats && [0, 4].includes(scene) ? 17 : 0) + (x.hood && scene === 1 ? 32 : 0),
  )
}
