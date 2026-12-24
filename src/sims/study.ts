import { bell, dice } from './goal.ts'

// Finding out what works: who sees which problem, and when a difference is more than luck.
export const flaws = 20
export function faults(rate: number, seed = 11) {
  const roll = dice(seed)
  // Some problems stop nearly everyone, others only one person in ten.
  return Array.from({ length: flaws }, () => Math.min(0.95, Math.max(0.03, 2 * rate * roll() ** 1.1)))
}
export function tested(rate: number, n: number, open: boolean[], round = 0) {
  const chance = faults(rate),
    roll = dice(100 + round)
  return Array.from({ length: n }, () => chance.map((p, i) => roll() < p && open[i]))
}
// The curve of Nielsen and Landauer, for problems that are all equally easy to find
export const share = (rate: number, n: number) => 100 * (1 - (1 - rate) ** n)

// Two versions of a page. Each day brings `visitors` people to each of them.
export function trial(base: number, lift: number, visitors: number, days: number, seed: number) {
  const roll = dice(seed)
  const count = (p: number) =>
    Math.max(0, Math.round(visitors * p + bell(roll) * Math.sqrt(visitors * p * (1 - p))))
  let a = 0,
    b = 0
  return Array.from({ length: days }, (_, d) => {
    a += count(base)
    b += count(base * (1 + lift))
    const n = (d + 1) * visitors,
      [p, q] = [a / n, b / n],
      both = (a + b) / (2 * n),
      error = Math.sqrt((2 * both * (1 - both)) / n) || 1e-9
    return { a, b, n, gain: (100 * (q - p)) / p, wide: (196 * error) / p, z: (q - p) / error }
  })
}
// A hundred tests of the same length. How many of them announce a winner?
export function hundred(lift: number, visitors: number, days: number, peek: boolean) {
  let wins = 0,
    losses = 0
  const ends: number[] = []
  for (let s = 0; s < 100; s++) {
    const run = trial(0.05, lift, visitors, days, 1000 + s * 37)
    const stop = peek ? run.find((d, i) => i > 0 && Math.abs(d.z) > 1.96) : undefined,
      last = stop ?? run[run.length - 1]
    ends.push(Math.abs(last.z) > 1.96 ? Math.sign(last.z) : 0)
    if (last.z > 1.96) wins++
    if (last.z < -1.96) losses++
  }
  return { wins, losses, ends }
}

export const tricks = [
  { key: 'hide', name: 'Hide the link in the help pages', holds: 0.22, steps: 1 },
  { key: 'offers', name: 'Two offers before the end', holds: 0.16, steps: 2 },
  { key: 'shame', name: '“No, I like paying more”', holds: 0.06, steps: 0 },
  { key: 'swap', name: 'Make “Stay” look like the way on', holds: 0.14, steps: 0 },
  { key: 'call', name: 'Only by phone', holds: 0.4, steps: 2 },
] as const
export type Trick = (typeof tricks)[number]['key']
// A thousand people want to end a plan for $10 a month. Those who are held back pay for a while, then
// find a way out. Many of them never come back, ask for their money, or tell their friends.
export function leaving(on: Trick[]) {
  const used = tricks.filter((t) => on.includes(t.key))
  const out = used.reduce((p, t) => p * (1 - t.holds), 0.98)
  const gone = Math.round(1000 * out),
    held = 1000 - gone
  const back = Math.round(gone * 0.18 * out ** 1.2)
  return {
    steps: 2 + used.reduce((n, t) => n + t.steps, 0),
    gone,
    held,
    back,
    month: held * 10,
    // Refunds, support calls, and people who would have come back or stayed away because of a friend
    year: Math.round(back * 10 * 8 + held * 10 * 3 - held * 45 - used.length * 900),
  }
}

export const facts = [
  { text: 'They pay at the stop, with the bus already in sight', real: true },
  { text: 'Half of them hold a bag or a child', real: true },
  { text: 'The third screen is where most give up', real: true },
  { text: 'They’d love a map with points of interest', real: false },
  { text: 'They always plan the evening before', real: false },
  { text: '“Zone B” means nothing to them', real: true },
  { text: 'They take a photo of the timetable', real: true },
  { text: 'They’re afraid of buying the wrong ticket', real: true },
  { text: 'Two of three only ever use one line', real: true },
]
export const methods = [
  { key: 'survey', name: 'Send a survey', hours: 1, finds: [3, 4, 8] },
  { key: 'logs', name: 'Read the usage data', hours: 1, finds: [2, 8] },
  { key: 'talk', name: 'Interview five riders', hours: 3, finds: [5, 7, 4] },
  { key: 'watch', name: 'Stand at the stop and watch', hours: 3, finds: [0, 1, 6] },
  { key: 'group', name: 'Discuss it in a group', hours: 2, finds: [3, 7] },
] as const
export type Method = (typeof methods)[number]['key']
// Watching shows what people really do, so it takes the false answers off the board.
export function learned(used: Method[]) {
  const list = methods.filter((m) => used.includes(m.key))
  const known = [...new Set(list.flatMap((m) => m.finds as readonly number[]))]
  const checked = used.includes('watch') && used.includes('logs')
  return {
    known,
    checked,
    hours: list.reduce((n, m) => n + m.hours, 0),
    real: known.filter((i) => facts[i].real).length,
    wrong: checked ? 0 : known.filter((i) => !facts[i].real).length,
  }
}
