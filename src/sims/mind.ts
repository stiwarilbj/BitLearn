import { dice } from './goal.ts'

// Attention. The films and the self-experiments run on fixed seeds. The driver, the ward and the
// day with a phone are small models with made-up numbers that follow published results.

// Which light player has the ball, and when it is thrown to the next one, in seconds
export const throws = [0.7, 1.6, 2.4, 3.3, 4.1, 5.0, 5.8, 6.7, 7.5, 8.3]
export const film = 9.2
export function ballAt(t: number, order: number[], times: number[]) {
  const k = times.findLastIndex((s) => t >= s)
  const from = order[Math.max(0, k) % order.length],
    to = order[(k + 1) % order.length]
  return k < 0
    ? { from: order[0], to: order[0], part: 0 }
    : { from, to, part: Math.min(1, (t - times[k]) / 0.45) }
}

export const changes = ['Roof', 'Tree', 'Car'] as const

export type Channel = 'eyes' | 'ears' | 'mind' | 'hands' | 'voice'
export const channels: Channel[] = ['eyes', 'ears', 'mind', 'hands', 'voice']
export const jobs = {
  none: { name: 'Nothing else', use: {}, message: false },
  radio: { name: 'Listen to the radio', use: { ears: 2, mind: 0.5 }, message: false },
  phone: { name: 'Talk on the phone', use: { ears: 3, mind: 2.5, voice: 3 }, message: true },
  read: { name: 'Read a text message', use: { eyes: 3.5, mind: 2, hands: 2 }, message: true },
  aloud: { name: 'Have the message read aloud', use: { ears: 2.5, mind: 1.5 }, message: true },
} as const
export type Job = keyof typeof jobs
export const most = 4
export function driving(job: Job, traffic: number) {
  const road: Record<Channel, number> = {
    eyes: traffic ? traffic + 1 : 0.5,
    ears: 0.5,
    mind: traffic,
    hands: traffic ? 2 : 0,
    voice: 0,
  }
  const extra = jobs[job].use as Partial<Record<Channel, number>>
  const over = (c: Channel) => Math.max(0, road[c] + (extra[c] ?? 0) - most)
  const missed = Math.min(96, Math.round(3 + 8 * over('eyes') + 6 * over('mind') + 2 * over('hands')))
  return { road, extra, missed, drift: 6 + over('eyes') * 16 + over('hands') * 7 + over('mind') * 2 }
}

export function trail(n: number, seed: number) {
  const roll = dice(seed),
    out: number[][] = []
  while (out.length < n) {
    const at = [24 + roll() * 352, 24 + roll() * 192]
    if (out.every((o) => Math.hypot(o[0] - at[0], o[1] - at[1]) > 50)) out.push(at)
    else if (roll() < 0.004) out.length = 0
  }
  return out
}
export const order = (mixed: boolean) => {
  const a = ['1', '2', '3', '4', '5', '6'],
    b = ['A', 'B', 'C', 'D', 'E', 'F']
  return mixed ? a.flatMap((x, i) => [x, b[i]]) : [...a, ...b]
}

// The lamp and the waiting time of each try
export function lamp(n: number, count: number) {
  const roll = dice(count * 37 + n)
  roll()
  return { at: Math.floor(roll() * n), wait: 700 + Math.round(roll() * 900) }
}

export const inks = ['Red', 'Blue', 'Green', 'Yellow']
export function words(clash: boolean, seed: number) {
  const roll = dice(seed)
  let last = -1
  return Array.from({ length: 8 }, () => {
    let ink = Math.floor(roll() * 4)
    if (ink === last) ink = (ink + 1) % 4
    last = ink
    return { ink, word: clash ? (ink + 1 + Math.floor(roll() * 3)) % 4 : ink }
  })
}

// One night on a ward: every time an oxygen reading drops. Three of the drops are real trouble.
export type Drop = { bed: number; at: number; low: number; secs: number; real: boolean }
export const drops: Drop[] = (() => {
  const roll = dice(4),
    out: Drop[] = []
  for (let i = 0; i < 150; i++) {
    const loose = i % 3 > 0
    out.push({
      bed: Math.floor(roll() * 8),
      at: roll() * 8,
      // A loose clip drops deep and comes back at once. A sleeper drifts a little, for longer.
      low: Math.round(loose ? 62 + roll() * 27 : 87 + roll() * 5),
      secs: Math.round(loose ? 2 + roll() * 11 : 15 + roll() * 50),
      real: false,
    })
  }
  return [
    ...out,
    { bed: 2, at: 1.7, low: 83, secs: 190, real: true },
    { bed: 6, at: 4.4, low: 84, secs: 240, real: true },
    { bed: 4, at: 6.6, low: 80, secs: 150, real: true },
  ]
})()
export function night(limit: number, delay: number) {
  const rings = drops.filter((d) => d.low < limit && d.secs > delay),
    wrong = rings.filter((d) => !d.real).length
  // Every false alarm makes the next one a little less believable.
  const answer = Math.round(18 + 1.6 * wrong)
  return {
    rings,
    wrong,
    missed: drops.filter((d) => d.real).length - (rings.length - wrong),
    help: delay + answer,
  }
}

export const senders = {
  family: ['Family', 'Calls only when it matters'],
  server: ['Server alarm', 'You’re on duty today'],
  boss: ['Boss', 'Usually fine until noon'],
  team: ['Team chat', 'Twenty-two a day'],
  shops: ['Offers', '“Only today!”'],
} as const
export type Sender = keyof typeof senders
export type Rule = 'now' | 'break' | 'evening'
export const rests = [10.5, 12.5, 15]
export const messages: { at: number; who: Sender; urgent?: boolean }[] = (() => {
  const roll = dice(12)
  const some = (who: Sender, n: number) =>
    Array.from({ length: n }, () => ({ at: 8.1 + roll() * 9.6, who }))
  return [
    { at: 14.2, who: 'family' as const, urgent: true },
    { at: 11.4, who: 'server' as const, urgent: true },
    ...some('boss', 4),
    ...some('team', 22),
    ...some('shops', 9),
  ].sort((a, b) => a.at - b.at)
})()
export function workday(rules: Record<Sender, Rule>) {
  const now = messages.filter((m) => rules[m.who] === 'now').map((m) => m.at)
  const late = messages.filter((m) => m.urgent && rules[m.who] !== 'now').length
  // Between two disturbances, only what is left after getting back into the work counts.
  const cuts = [8, ...now, ...rests, 18].sort((a, b) => a - b)
  const blocks = cuts.slice(1).map((end, i) => ({ from: cuts[i], to: end, back: i ? 0.2 : 0 }))
  const focus = blocks.reduce((s, b) => s + (b.to - b.from >= 0.75 ? b.to - b.from - b.back : 0), 0)
  return { rings: now.length, late, blocks, focus: Math.round(focus * 60) }
}
