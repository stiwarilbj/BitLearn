import { bell, dice } from './goal.ts'

// What happens between a person and a button. The two formulas of Fitts and Hick are real. The
// shares of people who give up or press twice are made up, but follow the known limits for waiting.
export type Hold = 'mouse' | 'thumb' | 'bus'
export const holds: Record<Hold, { spread: number; base: number; slope: number }> = {
  mouse: { spread: 4, base: 120, slope: 140 },
  thumb: { spread: 9, base: 100, slope: 120 },
  bus: { spread: 16, base: 140, slope: 170 },
}
// Fitts's law: far takes longer, and small takes longer.
export const reach = (far: number, size: number, hold: Hold) =>
  holds[hold].base + holds[hold].slope * Math.log2(far / size + 1)
export function presses(size: number, gap: number, hold: Hold, n = 40, seed = 7) {
  const roll = dice(seed)
  return Array.from({ length: n }, () => {
    const x = bell(roll) * holds[hold].spread,
      y = bell(roll) * holds[hold].spread
    const inside = Math.abs(x) <= size / 2 && Math.abs(y) <= size / 2
    const beside =
      Math.abs(y) <= size / 2 && Math.abs(x) >= size / 2 + gap && Math.abs(x) <= size * 1.5 + gap
    return { x, y, hit: inside, wrong: beside }
  })
}

// Four burners in a square. A knob seems to belong to the burner that is in the same direction.
export const burners = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
]
export const knobs = {
  row: [0, 1, 2, 3].map((i) => [i / 3, 0.5]),
  square: burners,
  bent: [
    [0, 1],
    [0.3, 0],
    [0.7, 0],
    [1, 1],
  ],
}
export type Knobs = keyof typeof knobs
// Of 100 cooks per knob, how many expect a different burner from the one that gets hot?
export function wrongBurner(layout: Knobs, wires: number[], labels: boolean) {
  const missed = knobs[layout].map(([x, y], k) => {
    const pull = burners.map(([u, v]) => Math.exp(-14 * ((x - u) ** 2 + (y - v) ** 2)))
    const all = pull.reduce((a, b) => a + b, 0)
    return 1 - pull[wires[k]] / all
  })
  const share = missed.reduce((a, b) => a + b, 0) / 4
  return Math.round(100 * (labels ? 0.12 * share : share))
}

export type Order = 'mixed' | 'abc' | 'groups' | 'often'
// Seconds until the right entry is found. A mixed list has to be read. One in order can be cut in half
// again and again, which is Hick's law. Groups add a first choice, and a short one afterward.
export function find(n: number, order: Order) {
  const read = (k: number) => 0.4 + (0.24 * (k + 1)) / 2,
    halve = (k: number) => 0.45 + 0.28 * Math.log2(k + 1)
  if (order === 'mixed') return read(n)
  if (order === 'abc') return halve(n)
  if (order === 'often') return n <= 5 ? read(n) : 0.8 * read(4) + 0.2 * (read(4) + halve(n - 4))
  const groups = groupsOf(n)
  return n <= 5 ? read(n) : read(groups) * 0.9 + 0.3 + read(Math.ceil(n / groups))
}
export const groupsOf = (n: number) => Math.max(1, Math.round(Math.sqrt(n * 0.8)))

export type Answer = 'none' | 'press' | 'spin' | 'bones' | 'bar' | 'now'
export function waiting(seconds: number, answer: Answer) {
  const rise = (from: number, each: number, top: number) =>
    Math.round(Math.min(top, Math.max(0, (seconds - from) * each)))
  const leave = (at: number, wide: number) =>
    Math.round(100 / (1 + Math.exp(-(seconds - at) / wide)) - 100 / (1 + Math.exp(at / wide)))
  return {
    none: { again: rise(0.6, 24, 82), left: leave(5, 1.6) },
    press: { again: rise(1.2, 12, 60), left: leave(6.5, 1.9) },
    spin: { again: rise(4, 4, 25), left: leave(9, 2.4) },
    bones: { again: rise(5, 3, 18), left: leave(10, 2.6) },
    bar: { again: rise(8, 1, 6), left: leave(16, 3.6) },
    now: { again: 0, left: 0 },
  }[answer]
}

// A CSS timing curve: how far along the way something is at a given share of its time
export type Curve = [number, number, number, number]
export const curves = {
  even: [0, 0, 1, 1],
  in: [0.6, 0, 0.95, 0.4],
  out: [0.05, 0.7, 0.1, 1],
  both: [0.65, 0, 0.35, 1],
  spring: [0.3, 1.5, 0.5, 1],
} satisfies Record<string, Curve>
export type Push = keyof typeof curves
export function eased([x1, y1, x2, y2]: Curve, t: number) {
  if (t <= 0) return 0
  if (t >= 1) return 1
  const at = (a: number, b: number, u: number) =>
    3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3
  let low = 0,
    high = 1
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2
    if (at(x1, x2, mid) < t) low = mid
    else high = mid
  }
  return at(y1, y2, low)
}
// Speed at the start and at the end, compared with an even motion (which has 100)
export const speeds = (c: Curve) => ({
  starts: Math.round((100 * eased(c, 0.05)) / 0.05),
  lands: Math.round((100 * (1 - eased(c, 0.95))) / 0.05),
  over: Math.round(100 * Math.max(0, ...Array.from({ length: 40 }, (_, i) => eased(c, i / 40) - 1))),
})

export type Guard = 'none' | 'ask' | 'undo' | 'bin'
// Somebody deletes mail every day and slips now and then. A question that comes up every time gets
// read less and less.
export function slips(guard: Guard, each: number, days: number, rate = 0.03) {
  let lost = 0,
    clicks = 0,
    asked = 0,
    all = 0
  const reads: number[] = []
  for (let d = 0; d < days; d++) {
    const care = Math.max(0.06, 0.92 * 0.985 ** asked)
    reads.push(care)
    const wrong = each * rate
    all += wrong
    if (guard === 'none') lost += wrong
    if (guard === 'ask') {
      lost += wrong * (1 - care)
      clicks += each
      asked += each
    }
    if (guard === 'undo') {
      lost += wrong * 0.12
      clicks += wrong * 0.88
    }
    if (guard === 'bin') {
      lost += wrong * 0.02
      clicks += wrong * 3
    }
  }
  return { lost: Math.round(lost), clicks: Math.round(clicks), all: Math.round(all), reads }
}
