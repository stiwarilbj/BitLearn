// The numbers behind the simulators of “Limits, Liars and Proofs”
import { dice } from './plans.ts'

// ——— Two generals
/** A sends the plan, B confirms, A confirms the confirmation … Each letter goes out with several riders. */
export function letters(s: { letters: number; riders: number; caught: number }) {
  // The chance that at least one rider of a letter gets through
  const p = 1 - s.caught ** s.riders,
    // Both rely on the last letter that they were waiting for. The one who sent the last letter never knows.
    all = p ** s.letters,
    // Everything arrived but the last letter: its sender attacks alone
    alone = p ** (s.letters - 1) * (1 - p),
    none = 1 - all - alone
  return { p, all, alone, none, riders: s.letters * s.riders }
}

// ——— No clock, no promise
export type Room = {
  want: number[]
  round: number
  done: boolean
  path: number[]
  heard: number[][]
  coins: number
}
export const room = (): Room => ({
  want: [1, 1, 1, 0, 0],
  round: 0,
  done: false,
  path: [3],
  heard: [],
  coins: 0,
})
/** One round with five servers. Each waits for four votes only, because the fifth one might be dead. */
export function vote(r: Room, s: { mean: boolean; coin: boolean; seed: number }): Room {
  if (r.done) return r
  const roll = dice(s.seed * 389 + r.round * 101 + 5),
    ones = r.want.filter(Boolean).length,
    heard: number[][] = []
  let coins = r.coins
  const want = r.want.map((mine) => {
    // The mean network holds back one vote of the larger side, so that everybody hears two against two
    const late = s.mean ? r.want.indexOf(ones > 2 ? 1 : 0) : -1,
      votes = r.want.filter((_, i) => i !== late),
      yes = votes.filter(Boolean).length,
      no = votes.length - yes
    heard.push([yes, no])
    if (yes > no) return 1
    if (no > yes) return 0
    if (!s.coin) return mine
    coins++
    return roll() < 0.5 ? 1 : 0
  })
  const now = want.filter(Boolean).length,
    done = now === 0 || now === 5
  return { want, round: r.round + 1, done, path: [...r.path, now], heard, coins }
}

// ——— Promise first, then propose
export type Keeper = { promised: number; took: { no: number; value: string } | null; up: boolean }
export type Office = {
  keepers: Keeper[]
  // What each of the two proposers is about to do
  asks: { no: number; value: string; mine: string; ready: boolean }[]
  next: number
  chosen: string[]
  note: string
}
export const office = (): Office => ({
  keepers: Array.from({ length: 3 }, () => ({ promised: 0, took: null, up: true })),
  asks: ['blue', 'red'].map((c) => ({ no: 0, value: c, mine: c, ready: false })),
  next: 1,
  chosen: [],
  note: '',
})
export function promise(o: Office, who: number, listen: boolean): Office {
  const no = o.next,
    keepers = o.keepers.map((k) => (k.up && k.promised < no ? { ...k, promised: no } : k)),
    said = keepers.filter((k) => k.up),
    found = said.flatMap((k) => (k.took ? [k.took] : [])).sort((a, b) => b.no - a.no)[0],
    ready = said.length >= 2,
    value = listen && found ? found.value : o.asks[who].mine
  return {
    ...o,
    keepers,
    next: no + 1,
    asks: o.asks.map((a, i) => (i === who ? { ...a, no, ready, value } : a)),
    note: !ready
      ? 'Only one is there. Without a majority, there are no promises.'
      : found
        ? listen
          ? `${said.length} promises, and one of them already has “${found.value}”. So number ${no} has to propose that, too.`
          : `One of them already has “${found.value}”. Number ${no} doesn’t care, and wants “${o.asks[who].mine}”.`
        : `${said.length} promises, and nobody has taken anything yet. Number ${no} may propose what it wants.`,
  }
}
export function propose(o: Office, who: number): Office {
  const a = o.asks[who],
    keepers = o.keepers.map((k) =>
      k.up && k.promised <= a.no ? { ...k, promised: a.no, took: { no: a.no, value: a.value } } : k,
    ),
    took = keepers.filter((k) => k.up && k.took?.no === a.no).length,
    // A value is chosen for good as soon as a majority has taken it under one number
    chosen = took >= 2 && !o.chosen.includes(a.value) ? [...o.chosen, a.value] : o.chosen
  return {
    ...o,
    keepers,
    chosen,
    asks: o.asks.map((x, i) => (i === who ? { ...x, ready: false } : x)),
    note:
      took >= 2
        ? `${took} of 3 have taken “${a.value}” with number ${a.no}. It’s chosen.`
        : `Refused: they’ve already promised a higher number than ${a.no}.`,
  }
}

// ——— One of us is lying
/** Everybody tells the others what they were told. Traitors say whatever they like. */
function told(
  chief: number,
  value: number,
  group: readonly number[],
  depth: number,
  bad: readonly boolean[],
  lie: (from: number, to: number) => number,
): Map<number, number> {
  const got = new Map<number, number>()
  for (const g of group) got.set(g, bad[chief] ? lie(chief, g) : value)
  if (!depth) return got
  const votes = new Map(group.map((g) => [g, [got.get(g)!]]))
  for (const g of group)
    for (const [to, v] of told(
      g,
      got.get(g)!,
      group.filter((x) => x !== g),
      depth - 1,
      bad,
      lie,
    ))
      votes.get(to)!.push(v)
  return new Map(
    group.map((g) => {
      const v = votes.get(g)!,
        ones = v.filter(Boolean).length
      return [g, ones * 2 > v.length ? 1 : 0]
    }),
  )
}
export function council(s: { people: number; traitors: number; rounds: number }) {
  const group = Array.from({ length: s.people - 1 }, (_, i) => i + 1),
    roll = dice(77)
  let broken = 0,
    tried = 0,
    sample: { bad: boolean[]; out: Map<number, number>; order: number } | null = null
  for (let t = 0; t < 400; t++) {
    const bad = Array.from({ length: s.people }, () => false),
      order = roll() < 0.5 ? 1 : 0
    // Every second time, the chief is one of them
    if (t % 2) bad[0] = s.traitors > 0
    while (bad.filter(Boolean).length < s.traitors) bad[Math.floor(roll() * s.people)] = true
    // Some lie at random, and some tell one half this and the other half that
    const flip = roll() < 0.5,
      side = group.map(() => (roll() < 0.5 ? 1 : 0)),
      always = roll() < 0.3,
      lie = (_: number, to: number) => (always ? 1 - order : flip ? side[to - 1] : roll() < 0.5 ? 1 : 0),
      out = told(0, order, group, s.rounds, bad, lie),
      honest = group.filter((g) => !bad[g]).map((g) => out.get(g)!)
    tried++
    if (new Set(honest).size > 1 || (!bad[0] && honest.some((h) => h !== order))) {
      broken++
      sample ??= { bad, out, order }
    }
  }
  const messages = (n: number, d: number): number => (n - 1) * (1 + (d ? messages(n - 1, d - 1) : 0))
  return { tried, broken, sample, messages: messages(s.people, s.rounds) }
}

// ——— Three rounds against a traitor
export function overlap(s: { servers: number; liars: number; needed: number }) {
  const common = Math.max(0, 2 * s.needed - s.servers)
  return {
    common,
    // Two groups can only decide differently if everybody they share is lying
    safe: common > s.liars,
    // The liars may simply stay silent
    live: s.needed <= s.servers - s.liars,
    messages: 3 * s.servers * (s.servers - 1),
  }
}

// ——— A chain that’s hard to rewrite
/** A small hash that mixes well. Real chains use SHA-256. */
export function mix(text: string) {
  let a = 0x811c9dc5,
    b = 0x1b873593
  for (const c of new TextEncoder().encode(text)) {
    a = Math.imul(a ^ c, 0x01000193)
    b = Math.imul((b ^ c) + (a >>> 13), 0x85ebca6b)
  }
  a = Math.imul(a ^ (a >>> 15) ^ b, 0x2c1b3c6d)
  a = Math.imul(a ^ (a >>> 12), 0x297a2d39)
  return ((a ^ (a >>> 15)) >>> 0).toString(16).padStart(8, '0')
}
export type Block = { text: string; nonce: number }
export const nameOf = (b: Block, before: string) => mix(`${before}|${b.text}|${b.nonce}`)
export function names(blocks: readonly Block[]) {
  let before = '00000000'
  return blocks.map((b) => (before = nameOf(b, before)))
}
/** Tries numbers until the name begins with enough zeros */
export function dig(b: Block, before: string, zeros: number) {
  for (let nonce = 0; nonce < 2_000_000; nonce++) {
    if (nameOf({ ...b, nonce }, before).startsWith('0'.repeat(zeros))) return { nonce, tries: nonce + 1 }
  }
  return { nonce: 0, tries: 2_000_000 }
}
/** The chance that someone with a share of all the machines ever catches up from `deep` blocks behind */
export function catches(share: number, deep: number) {
  if (share >= 0.5) return 1
  const q = share,
    p = 1 - q,
    l = (deep * q) / p
  let sum = 1,
    poisson = Math.exp(-l)
  for (let k = 0; k <= deep; k++) {
    if (k) poisson *= l / k
    sum -= poisson * (1 - (q / p) ** (deep - k))
  }
  return Math.max(0, sum)
}

// ——— Four banks, one ledger
export type Scheme = 'one' | 'leader' | 'rounds' | 'work'
export const schemes: Record<Scheme, string> = {
  one: 'One bank keeps the book',
  leader: 'A leader and a majority',
  rounds: 'Three rounds with signatures',
  work: 'A chain with a lot of work',
}
export function ledger(s: { scheme: Scheme; banks: number; down: number; liars: number }) {
  const n = s.banks,
    gone = s.down + s.liars,
    f = Math.floor((n - 1) / 3),
    x = {
      one: { runs: s.down === 0, honest: s.liars === 0, wait: 0.05, per: 20_000 },
      leader: { runs: gone <= Math.floor((n - 1) / 2), honest: s.liars === 0, wait: 0.12, per: 10_000 },
      rounds: {
        runs: gone <= f,
        honest: s.liars <= f,
        wait: 0.3 + n * 0.02,
        per: Math.round(16_000 / n),
      },
      work: { runs: s.down < n, honest: s.liars * 2 < n - s.down, wait: 3600, per: 7 },
    }[s.scheme]
  return x
}
