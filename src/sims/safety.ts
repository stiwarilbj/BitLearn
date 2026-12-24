import { dice } from './goal.ts'

// Error and safety. The rates are made up for teaching. They follow the direction of published
// results, and the text of the lessons names the studies.

export const slips = [
  { kind: 'Slip', name: 'Picked the name one line below', n: 14 },
  { kind: 'Slip', name: 'Sent before it was finished', n: 9 },
  { kind: 'Lapse', name: 'Forgot the attachment', n: 21 },
  { kind: 'Mistake', name: 'Thought only one person gets it', n: 11 },
]
export const cures = [
  { name: 'Ask “Are you sure?” every time', to: [0.9, 0.85, 0.95, 1] },
  { name: 'Hold each mail back for ten seconds', to: [0.2, 0.15, 0.6, 0.95] },
  { name: 'Look for the word “attached”', to: [1, 1, 0.1, 1] },
  { name: 'Say “This goes to 214 people”', to: [0.8, 1, 1, 0.12] },
  { name: 'Send everyone to a course', to: [1, 1, 1, 0.6] },
  { name: 'More space between the names', to: [0.4, 1, 1, 1] },
]
export const remaining = (on: number[]) =>
  slips.map((s, i) => Math.round(on.reduce((n, c) => n * cures[c].to[i], s.n)))

// A watch with two buttons. `wires[mode][button]` is the next mode.
export const modes = ['Time', 'Alarm', 'Stopwatch', 'Set hour']
export const trap = [
  [1, 0],
  [2, 3],
  [0, 2],
  [3, 3],
]
export function walk(wires: number[][]) {
  // Fewest presses from each mode back to the time
  const home = [0, 99, 99, 99]
  for (let round = 0; round < 4; round++)
    wires.forEach((w, i) => (home[i] = Math.min(home[i], ...w.map((to) => home[to] + 1))))
  const seen = new Set([0])
  for (let round = 0; round < 4; round++)
    for (const s of [...seen]) wires[s].forEach((to) => seen.add(to))
  return {
    home,
    dead: home.filter((h) => h > 90).length,
    reach: seen.size,
    exit: +[0, 1].some((b) => wires.every((w) => w[b] === 0)),
  }
}

export const guards = ['Training', 'Checklist', 'Second person', 'Alarm']
export type Night = { better: number[]; rested: boolean; extra: boolean }
export function cheese({ better, rested, extra }: Night) {
  const base = [0.3, 0.25, 0.2, 0.25],
    usual = [...base.map((p, i) => p / 2 ** better[i]), ...(extra ? [0.3] : [])]
  // On a bad night, everybody is tired, and every layer gets more holes at once.
  const bad = usual.map((p) => Math.min(0.9, p + (rested ? 0.15 : 0.45)))
  const through = (p: number[]) => p.reduce((a, b) => a * b, 1)
  return {
    usual,
    bad,
    one: through(usual) * 10000,
    other: through(bad) * 10000,
    all: 0.9 * through(usual) * 10000 + 0.1 * through(bad) * 10000,
    cost: better.reduce((a, b) => a + b, 0) + (rested ? 2 : 0) + (extra ? 3 : 0),
  }
}
// Where 60 dangers are stopped: the number of the layer, or -1 for none
export function stream(holes: number[], seed = 3) {
  const roll = dice(seed)
  return Array.from({ length: 60 }, () => {
    const luck = holes.map(() => roll())
    return luck.findIndex((l, i) => l > holes[i])
  })
}

export type Pump = { arrows: boolean; block: boolean; limit: boolean; usual: boolean }
export function wards(p: Pump) {
  // Of 1,000 entries, how many are wrong by a factor of ten or more
  let up = p.arrows ? 1.5 : 8,
    down = p.arrows ? 1 : 4
  if (p.block && !p.arrows) [up, down] = [up / 2, down / 2]
  if (p.limit) up *= 0.1
  if (p.usual) [up, down] = [up * 0.4, down * 0.4]
  return { tens: up + down, secs: (p.arrows ? 6.4 : 2.6) + (p.usual ? 0.8 : 0) }
}
export const number = (s: string) => /^(0|[1-9]\d*)(\.\d*[1-9])?$/.test(s)

export type Driver = { game: boolean; rare: 0 | 1 | 2; practice: boolean; says: boolean }
export function ready(d: Driver, warn: number) {
  const typical = (d.game ? 4.6 : 2.2) * (d.practice ? 1 : [1, 1.25, 1.6][d.rare]) * (d.says ? 0.72 : 1)
  // A hundred drivers, from the quickest to the slowest
  const times = Array.from({ length: 100 }, (_, i) => {
    const p = (i + 0.5) / 100,
      z = 4.91 * (p ** 0.14 - (1 - p) ** 0.14)
    return Math.min(26, typical * Math.exp(0.42 * z))
  })
  return { times, inTime: times.filter((t) => t <= warn).length }
}

export const bank = {
  card: 'Card in',
  pin: 'PIN',
  sum: 'Amount',
  money: 'Money out',
  back: 'Card back',
  slip: 'Receipt',
} as const
export type Bank = keyof typeof bank
export const first: Bank[] = ['card', 'pin', 'sum', 'money', 'back', 'slip']
export function visitors(order: Bank[]) {
  const at = (b: Bank) => order.indexOf(b)
  const wrong =
    at('card') > at('pin')
      ? 'There’s no card to check the PIN against.'
      : at('pin') > at('money')
        ? 'Anybody with the card could take the money.'
        : at('sum') > at('money')
          ? 'The machine doesn’t know how much.'
          : at('card') > at('back')
            ? 'A card can’t come out before it’s in.'
            : at('back') < at('pin')
              ? 'The PIN is checked with the card inside.'
              : ''
  // Once the money is in the hand, the visit feels finished.
  const left = at('back') > at('money') ? 60 + 20 * (at('back') - at('money') - 1) : 4
  return { wrong, left, paper: at('slip') > at('money') ? 400 : 20 }
}

export const hazards = [
  { name: 'Point missed: 25 instead of 2.5', bad: 9, often: 4, unseen: 7 },
  { name: 'A dose per day typed as per hour', bad: 10, often: 3, unseen: 8 },
  { name: 'The wrong bag on the pump', bad: 10, often: 2, unseen: 7 },
  { name: 'Alarm switched off, and forgotten', bad: 8, often: 5, unseen: 5 },
  { name: 'Tube open while changing it', bad: 9, often: 3, unseen: 4 },
  { name: 'Battery empty on the way', bad: 7, often: 4, unseen: 3 },
]
type Part = Partial<{ often: number; unseen: number }>
export const controls: { name: string; to: Record<number, Part> }[] = [
  { name: 'A louder alarm', to: { 3: { often: 7 } } },
  { name: '“That’s four days of medicine in four hours”', to: { 0: { unseen: 3 }, 1: { unseen: 2 } } },
  { name: 'Scan the bag and the wristband', to: { 2: { often: 1, unseen: 2 } } },
  { name: 'A warning page in the manual', to: {} },
  { name: 'A silenced alarm comes back after two minutes', to: { 3: { unseen: 2 } } },
  { name: 'Two hours of training', to: { 0: { often: 3 }, 4: { often: 2 } } },
  { name: 'A clamp that closes with the door', to: { 4: { often: 1 } } },
]
export const risks = (on: number[]) =>
  hazards.map((h, i) => {
    const now = on.reduce((r, c) => ({ ...r, ...controls[c].to[i] }), h)
    return { ...now, risk: now.bad * now.often * now.unseen }
  })
