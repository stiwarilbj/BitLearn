import { between, sites, type Site } from './plans.ts'

// The numbers behind the simulators of “Somebody Has to Decide”

// ——— Where does the council sit?
export type Seats = Record<Site, number>
export function council(seats: Seats) {
  const all = sites.flatMap((s) => Array.from({ length: seats[s] }, () => s)),
    n = all.length,
    need = Math.floor(n / 2) + 1
  // The leader waits for the nearest seats until there’s a majority.
  const wait = (lead: Site) => {
    const rest = [...all]
    rest.splice(rest.indexOf(lead), 1)
    const ms = rest.map((s) => (s === lead ? 1 : between(lead, s))).sort((a, b) => a - b)
    return need < 2 ? 1 : ms[need - 2]
  }
  const used = sites.filter((s) => seats[s]),
    lead = [...used].sort((a, b) => wait(a) - wait(b))[0]
  // How many whole sites may go dark, in the worst case?
  let dark = 0,
    left = n
  for (const s of [...used].sort((a, b) => seats[b] - seats[a])) {
    left -= seats[s]
    if (left < need) break
    dark++
  }
  return { n, need, lead, ms: n ? wait(lead) : 0, dark, spare: n - need }
}

// ——— A note that two people write to
export type Note = {
  value: string[]
  version: number
  seen: Record<string, { value: string[]; version: number }>
  refused: number
  lost: number
  said: string
}
export const note = (): Note => ({
  value: [],
  version: 1,
  seen: { Pilar: { value: [], version: 1 }, Elin: { value: [], version: 1 } },
  refused: 0,
  lost: 0,
  said: 'Both have read the empty list.',
})
const wishes: Record<string, string[]> = {
  Pilar: ['Mira', 'Algol', 'Deneb', 'Izar'],
  Elin: ['Vega', 'Rigel', 'Spica', 'Naos'],
}
export function writes(t: Note, who: string, check: boolean): Note {
  const mine = t.seen[who],
    star = wishes[who][mine.value.filter((x) => wishes[who].includes(x)).length % 4]
  if (check && mine.version !== t.version)
    return {
      ...t,
      refused: t.refused + 1,
      said: `“Version ${mine.version}? We’re at ${t.version}. Read it again, please.”`,
    }
  const value = [...mine.value, star],
    gone = t.value.filter((x) => !value.includes(x))
  return {
    ...t,
    value,
    version: t.version + 1,
    seen: { ...t.seen, [who]: { value, version: t.version + 1 } },
    lost: t.lost + gone.length,
    said: gone.length
      ? `${who} wrote the list back, and ${gone.join(' and ')} disappeared. Nobody was told.`
      : `${who} added ${star}. That’s version ${t.version + 1}.`,
  }
}
export const reads = (t: Note, who: string): Note => ({
  ...t,
  seen: { ...t.seen, [who]: { value: t.value, version: t.version } },
  said: `${who} has read version ${t.version}.`,
})

// ——— A lock that runs out
export function lease(s: { ttl: number; beat: number }) {
  // Forty short breaks a night, two seconds long on average
  const slack = Math.max(0, s.ttl - s.beat)
  return { gap: s.ttl, wrong: 40 * Math.exp(-slack / 2), messages: 600 / s.beat }
}

// ——— The guard who fell asleep
export function guard(s: { ttl: number; at: number; nap: number; number: boolean }) {
  // A gets the lock at 0, checks it, and needs two seconds until it gives the command.
  const checks = 4,
    sends = checks + 2,
    asleep = s.nap > 0 && s.at <= sends,
    wakes = s.at + s.nap,
    // It checks once more right away if it slept before the check
    before = asleep && s.at < checks,
    stops = before && wakes > s.ttl,
    command = asleep ? wakes + (before ? sends - Math.max(s.at, checks - 1) : sends - s.at) : sends,
    late = !stops && command > s.ttl,
    b = s.ttl,
    other = b + 3
  // B only steps in if A didn’t give the lock back in time.
  const second = stops || late,
    harm = late && command > other && !s.number
  return {
    checks,
    command,
    wakes,
    asleep,
    stops,
    late,
    b,
    other,
    second,
    wrong: harm ? 1 : 0,
    refused: late && command > other && s.number ? 1 : 0,
  }
}

// ——— Tell me when it changes
export type Listen = 'ask' | 'tell' | 'line'
export const changes = [6, 21, 23, 33, 47] // seconds
export const broken = [30, 38] as const
export function listens(way: Listen, every: number, n: number) {
  const known: { at: number; what: number }[] = []
  if (way === 'ask')
    for (let t = every / 2; t < 60; t += every) {
      if (t > broken[0] && t < broken[1]) continue
      known.push({ at: t, what: changes.filter((c) => c <= t).length })
    }
  else {
    changes.forEach((c, i) => {
      if (c < broken[0] || c > broken[1]) known.push({ at: c + 0.05, what: i + 1 })
    })
    if (way === 'line') known.push({ at: broken[1], what: changes.filter((c) => c <= broken[1]).length })
    known.sort((a, b) => a.at - b.at)
  }
  // What the program believes, and for how long it’s wrong
  const bars: { from: number; to: number; what: number }[] = []
  let now = 0,
    from = 0,
    wrong = 0
  for (const k of [...known, { at: 60, what: -1 }]) {
    if (k.what !== now) {
      bars.push({ from, to: k.at, what: now })
      now = k.what
      from = k.at
    }
  }
  for (let t = 0; t < 60; t += 0.05) {
    const real = changes.filter((c) => c <= t).length,
      think = bars.find((b) => t >= b.from && t < b.to)?.what
    if (real !== think) wrong += 0.05
  }
  const missed = changes.length - new Set(bars.map((b) => b.what).filter((w) => w > 0)).size
  return {
    bars,
    wrong,
    missed: way === 'line' ? 0 : missed,
    load: way === 'ask' ? n / every : (n * changes.length) / 60,
  }
}

// ——— What do you put in there?
export const loads = [
  { key: 'boss', name: 'Who leads each lane', say: 'Changes a few times a day', writes: 0.01, mb: 1 },
  { key: 'rules', name: 'Settings', say: 'A few hundred lines', writes: 0.1, mb: 2 },
  {
    key: 'lock',
    name: 'Who may move which mirror',
    say: 'A lease for each telescope',
    writes: 10,
    mb: 1,
  },
  { key: 'alive', name: 'Signs of life', say: '5,000 devices, every second', writes: 5000, mb: 10 },
  { key: 'count', name: 'A counter for flashes', say: 'One more for each flash', writes: 2800, mb: 1 },
  { key: 'small', name: 'Small pictures', say: '200 KB for each big one', writes: 30, mb: 6000 },
] as const
export type Load = (typeof loads)[number]['key']
export function burden(on: readonly Load[], seats: number) {
  const all = loads.filter((l) => on.includes(l.key)),
    // Large values cost as much as many small ones.
    writes = all.reduce((n, l) => n + l.writes * (l.key === 'small' ? 100 : 1), 0),
    most = 9000 - seats * 400,
    mb = all.reduce((n, l) => n + l.mb, 0),
    busy = writes / most
  return {
    writes: all.reduce((n, l) => n + l.writes, 0),
    busy,
    ms: 2 / Math.max(0.02, 1 - busy),
    mb,
    back: 2 + mb / 100,
  }
}

// ——— Who points the telescope?
export type Aim = 'send' | 'check' | 'number'
export const naps = [2, 3, 3, 4, 6, 7, 9, 12] // short breaks in one night, in seconds
export function pointing(s: { ttl: number; aim: Aim; seats: number; dead: boolean }) {
  // 21:00 A falls asleep for 22 s, 23:00 its line is cut, 01:00 it crashes
  const works = s.seats - (s.dead ? 1 : 0) > s.seats / 2,
    swaps = naps.filter((n) => n > s.ttl - 1).length + (22 > s.ttl ? 1 : 0) + 2,
    idle = Math.min(22, s.ttl) + s.ttl + s.ttl,
    wrong = s.aim === 'number' ? 0 : s.aim === 'check' ? (22 > s.ttl ? 1 : 0) : (22 > s.ttl ? 1 : 0) + 6
  return { works, swaps, idle: works ? idle : 5 * 3600, wrong: works ? wrong : 0 }
}
