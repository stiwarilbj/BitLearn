import { dice } from './goal.ts'

// Seeing and hearing. Most of these measure the reader. Where people are simulated, their numbers are
// made up but follow well-known results.

// Seven steps from a wish to a result. Each repair helps at one or two of them.
export const stations = [
  ['Want', 'My slides should be on the wall.'],
  ['Plan', 'I’ll connect the laptop and switch it on.'],
  ['Pick', 'Which of these buttons is it?'],
  ['Press', 'This one. Press.'],
  ['See', 'Did anything change?'],
  ['Read', 'What does that mean?'],
  ['Compare', 'Is this what I wanted?'],
]
const passes = [1, 0.9, 0.55, 0.95, 0.6, 0.55, 0.85]
export const repairs = {
  plug: ['One plug that fits', [1, 0.98]],
  word: ['The word “Start” on the button', [2, 0.95]],
  big: ['A bigger button', [3, 0.99]],
  light: ['A light that goes on at once', [4, 0.97]],
  text: ['“Warming up, 20 seconds”', [5, 0.95], [6, 0.97]],
  case: ['A nicer case'],
} as const
export type Repair = keyof typeof repairs
export function around(done: readonly Repair[]) {
  const share = [...passes]
  for (const r of done)
    for (const [at, p] of repairs[r].slice(1) as [number, number][]) share[at] = Math.max(share[at], p)
  let left = 100
  const stuck = share.map((p) => {
    const next = left * p,
      lost = Math.round(left) - Math.round(next)
    left = next
    return lost
  })
  return { stuck, made: Math.round(left), share }
}
// One person's walk: the first station that stops them, or 7
export const walkOf = (share: number[], seed: number) => {
  const roll = dice(seed)
  const stop = share.findIndex((p) => roll() > p)
  return stop < 0 ? 7 : stop
}

export const trains = [
  ['8:04', 'Dover', '3'],
  ['8:11', 'Bristol', '7'],
  ['8:15', 'Camden', '1'],
  ['8:19', 'Weston', '4'],
  ['8:26', 'Harlow', '9'],
  ['8:30', 'Salem', '6'],
  ['8:37', 'Milton', '2'],
  ['8:42', 'Newport', '8'],
  ['8:48', 'Ashford', '5'],
]

// A field for visual search: one target among many others.
export type Odd = 'one' | 'two'
export function field(kind: Odd, n: number, seed: number) {
  const roll = dice(seed)
  const spots = Array.from({ length: 40 }, (_, i) => i)
  for (let i = 39; i > 0; i--) {
    const k = Math.floor(roll() * (i + 1))
    ;[spots[i], spots[k]] = [spots[k], spots[i]]
  }
  return spots.slice(0, n).map((s, i) => ({
    x: 36 + (s % 8) * 47 + roll() * 16 - 8,
    y: 30 + Math.floor(s / 8) * 47 + roll() * 16 - 8,
    target: !i,
    // One sign: the only red one. Two signs: the only one that is red and a square.
    red: !i || (kind === 'two' && i % 2 === 0),
    square: kind === 'two' && (!i || i % 2 === 1),
  }))
}
export const counts = [10, 20, 40]
export const searched = (kind: Odd, n: number) => (kind === 'one' ? 0.55 : 0.5 + 0.028 * n)

// Dots in a round field, the same ones for the same seed
export function sprinkle(n: number, seed: number) {
  const roll = dice(seed),
    out: number[][] = []
  for (let tries = 0; out.length < n && tries < 9000; tries++) {
    const a = roll() * 2 * Math.PI,
      r = 82 * Math.sqrt(roll())
    const at = [r * Math.cos(a), r * Math.sin(a)]
    if (out.every((o) => Math.hypot(o[0] - at[0], o[1] - at[1]) > 7.4 - tries / 2500)) out.push(at)
  }
  return out
}

// How alike two short melodies are, from 0 to 100. Zero stands for a rest.
export function alike(a: number[], b: number[]) {
  const far = a.map((x, i) => (x === b[i] ? 0 : !x || !b[i] ? 1 : Math.min(1, Math.abs(x - b[i]) / 3)))
  return Math.round(100 - (100 * far.reduce((s, x) => s + x, 0)) / a.length)
}
export const pitches = [0, 262, 330, 392, 523, 659, 784]

// A wall screen with 24 ambulances and one that needs help. Tenths of a second until it is noticed.
export type Loud = 'word' | 'red' | 'big' | 'blink'
export type Rest = 'bright' | 'soft' | 'gray'
export function noticed(urgent: Loud, rest: Rest, sign: boolean, first: boolean) {
  const rivals = { bright: 18, soft: 5, gray: 0 }[rest]
  // Reading words means going from tile to tile. Everything else is a question of what competes.
  const read = first ? 9 : 31
  const color = 5 + rivals * 0.9
  const secs = { word: read, red: color, big: 5 + rivals * 0.35, blink: 4 + rivals * 0.1 }[urgent]
  // Without red and green, color alone says little. Size, movement and a symbol still work.
  const worst =
    urgent === 'red'
      ? sign
        ? secs + 2
        : Math.min(read, secs + 14)
      : urgent === 'word'
        ? read
        : secs + 1
  const restless = { word: 0, red: 1, big: 1, blink: 6 }[urgent] + { bright: 3, soft: 1, gray: 0 }[rest]
  const best = (v: number) => Math.round(first ? Math.min(v, 9) : v)
  return { secs: best(secs), worst: best(sign && urgent === 'word' ? 14 : worst), restless }
}
