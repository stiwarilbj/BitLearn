import { dice } from './goal.ts'

// Raft with whole ticks. Messages take three ticks, and a cut or a crash can swallow them.
export type Entry = { term: number; value: number }
export type Server = {
  up: boolean
  role: 'follower' | 'candidate' | 'leader'
  term: number
  vote: number
  votes: number[]
  log: Entry[]
  saved: number
  wait: number
  next: number[]
  match: number[]
  beat: number
}
export type Mail = { from: number; to: number; at: number; term: number } & (
  | { kind: 'ask'; length: number; last: number }
  | { kind: 'vote'; yes: boolean }
  | { kind: 'log'; before: number; beforeTerm: number; add: Entry[]; saved: number }
  | { kind: 'got'; yes: boolean; match: number }
)
export type World = {
  time: number
  servers: Server[]
  mail: Mail[]
  side: number[]
  seed: number
  said: string
}
export const trip = 3
const patience = (roll: () => number) => 12 + Math.floor(roll() * 14)
export function world(n: number, seed = 4): World {
  const roll = dice(seed)
  return {
    time: 0,
    seed,
    said: 'Nobody leads yet. Every server waits for a sign of life.',
    mail: [],
    side: Array(n).fill(0),
    servers: Array.from({ length: n }, () => ({
      up: true,
      role: 'follower',
      term: 0,
      vote: -1,
      votes: [],
      log: [],
      saved: 0,
      wait: patience(roll),
      next: [],
      match: [],
      beat: 0,
    })),
  }
}
export const letter = (i: number) => 'ABCDEFG'[i]
export function tick(old: World): World {
  const w = structuredClone(old),
    n = w.servers.length,
    most = Math.floor(n / 2) + 1
  w.time++
  const roll = dice(w.seed * 1009 + w.time * 31)
  const send = (m: Mail) => w.mail.push(m)
  const newer = (s: Server, term: number) => {
    s.term = term
    s.role = 'follower'
    s.vote = -1
    s.votes = []
  }
  const pass = (from: number) => {
    const s = w.servers[from]
    s.beat = 6
    w.servers.forEach((_, to) => {
      if (to === from) return
      const before = s.next[to]
      send({
        from,
        to,
        at: w.time,
        term: s.term,
        kind: 'log',
        before,
        beforeTerm: before ? s.log[before - 1].term : 0,
        add: s.log.slice(before),
        saved: s.saved,
      })
    })
  }
  const due = w.mail.filter((m) => w.time - m.at >= trip)
  w.mail = w.mail.filter((m) => w.time - m.at < trip)
  for (const m of due) {
    const s = w.servers[m.to]
    if (!s.up || w.side[m.from] !== w.side[m.to]) continue
    if (m.term > s.term) newer(s, m.term)
    if (m.kind === 'ask') {
      const last = s.log.at(-1)?.term ?? 0
      const fresh = m.last > last || (m.last === last && m.length >= s.log.length)
      const yes = m.term === s.term && fresh && (s.vote < 0 || s.vote === m.from)
      if (yes) {
        s.vote = m.from
        s.wait = patience(roll)
      }
      send({ from: m.to, to: m.from, at: w.time, term: s.term, kind: 'vote', yes })
    } else if (m.kind === 'vote') {
      if (s.role !== 'candidate' || m.term !== s.term || !m.yes || s.votes.includes(m.from)) continue
      s.votes.push(m.from)
      if (s.votes.length >= most) {
        s.role = 'leader'
        s.next = w.servers.map(() => s.log.length)
        s.match = w.servers.map((_, i) => (i === m.to ? s.log.length : 0))
        w.said = `${letter(m.to)} has ${s.votes.length} of ${n} votes and leads term ${s.term}.`
        pass(m.to)
      }
    } else if (m.kind === 'log') {
      if (m.term < s.term) {
        send({ from: m.to, to: m.from, at: w.time, term: s.term, kind: 'got', yes: false, match: 0 })
        continue
      }
      s.role = 'follower'
      s.wait = patience(roll)
      const fits = m.before <= s.log.length && (!m.before || s.log[m.before - 1].term === m.beforeTerm)
      if (fits) {
        m.add.forEach((e, k) => {
          const at = m.before + k
          if (s.log[at] && s.log[at].term !== e.term) s.log.splice(at)
          if (!s.log[at]) s.log.push(e)
        })
        s.saved = Math.max(s.saved, Math.min(m.saved, m.before + m.add.length))
      }
      send({
        from: m.to,
        to: m.from,
        at: w.time,
        term: s.term,
        kind: 'got',
        yes: fits,
        match: fits ? m.before + m.add.length : 0,
      })
    } else {
      if (s.role !== 'leader' || m.term !== s.term) continue
      if (!m.yes) s.next[m.from] = Math.max(0, s.next[m.from] - 1)
      else {
        s.match[m.from] = Math.max(s.match[m.from], m.match)
        s.next[m.from] = Math.max(s.next[m.from], m.match)
        // Only entries of the current term are counted. Older ones are saved along with them.
        for (let k = s.log.length; k > s.saved; k--)
          if (s.log[k - 1].term === s.term && s.match.filter((x) => x >= k).length >= most) {
            s.saved = k
            w.said = `Command ${s.log[k - 1].value} is on ${s.match.filter((x) => x >= k).length} servers, so it’s safe.`
            pass(m.to)
            break
          }
      }
    }
  }
  w.servers.forEach((s, i) => {
    if (!s.up) return
    if (s.role === 'leader') {
      if (--s.beat <= 0) pass(i)
      return
    }
    if (--s.wait > 0) return
    s.term++
    s.role = 'candidate'
    s.vote = i
    s.votes = [i]
    s.wait = patience(roll)
    w.said = `${letter(i)} has waited long enough and asks for votes in term ${s.term}.`
    w.servers.forEach((_, to) => {
      if (to !== i)
        send({
          from: i,
          to,
          at: w.time,
          term: s.term,
          kind: 'ask',
          length: s.log.length,
          last: s.log.at(-1)?.term ?? 0,
        })
    })
  })
  return w
}
export function command(old: World, value: number): World {
  const w = structuredClone(old)
  const lead = w.servers.map((s, i) => [s, i] as const).filter(([s]) => s.up && s.role === 'leader')
  if (!lead.length) return { ...w, said: 'There’s no leader, so nobody takes the command.' }
  // With a split network there can be two. The customer happens to reach the first one.
  const [s, i] = lead[0]
  s.log.push({ term: s.term, value })
  s.match[i] = s.log.length
  s.beat = 0
  w.said = `${letter(i)} writes down command ${value} and sends it around.`
  return w
}
export function toggle(old: World, i: number): World {
  const w = structuredClone(old),
    s = w.servers[i]
  s.up = !s.up
  s.role = 'follower'
  s.votes = []
  s.wait = 22
  w.said = s.up
    ? `${letter(i)} is back, with the log it had on its disk.`
    : `${letter(i)} has crashed. The others don’t know it yet.`
  return w
}

// A hash that spreads short names well.
export function spin(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  h ^= h >>> 13
  h = Math.imul(h, 0x5bd1e995)
  h ^= h >>> 15
  h = Math.imul(h, 0x27d4eb2d)
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296
}
export const spotsOf = (server: number, copies: number) =>
  Array.from({ length: copies }, (_, k) => ({ server, at: spin('server ' + server + ' spot ' + k) }))
// Which server keeps each key: on a ring the next one clockwise, otherwise the remainder.
export function owners(keys: number[], servers: number[], copies: number, plain: boolean) {
  if (plain) return keys.map((k) => servers[Math.floor(k * 1e6) % servers.length])
  const ring = servers.flatMap((s) => spotsOf(s, copies)).sort((a, b) => a.at - b.at)
  return keys.map((k) => (ring.find((p) => p.at >= k) ?? ring[0]).server)
}
export const ringKeys = (n: number) => Array.from({ length: n }, (_, i) => spin('key-' + i * 7))

// A line with random arrivals, in milliseconds. Dropped requests have no start.
export type Job = { at: number; start: number; end: number; who: number }
export function serve(p: {
  rate: number
  time: number
  servers: number
  room: number
  vary: boolean
  span: number
  seed?: number
}) {
  const roll = dice(p.seed ?? 9),
    free = Array(p.servers).fill(0) as number[],
    jobs: Job[] = [],
    lost: number[] = []
  let t = 0
  for (;;) {
    t += p.vary ? (-Math.log(1 - roll()) * 1000) / p.rate : 1000 / p.rate
    if (t > p.span) break
    const need = p.vary ? -Math.log(1 - roll()) * p.time : p.time
    if (jobs.filter((j) => j.start > t).length >= p.room) {
      lost.push(t)
      continue
    }
    const who = free.indexOf(Math.min(...free)),
      start = Math.max(t, free[who])
    free[who] = start + need
    jobs.push({ at: t, start, end: start + need, who })
  }
  return { jobs, lost }
}
export const share = (list: number[], q: number) => {
  const s = [...list].sort((a, b) => a - b)
  return s.length ? s[Math.min(s.length - 1, Math.ceil(q * s.length) - 1)] : 0
}

// Everyone failed at the same moment and tries again until it works.
export function storm(p: {
  clients: number
  able: number
  wait: 'fixed' | 'double' | 'spread'
  breaker: boolean
}) {
  const roll = dice(3),
    slots: number[] = [],
    span = 240
  let waiting = Array.from({ length: p.clients }, () => ({ at: 1, tries: 0 })),
    finished = 0,
    calls = 0
  for (let t = 1; t <= span && waiting.length; t++) {
    const now = waiting.filter((c) => c.at === t),
      later = waiting.filter((c) => c.at !== t)
    // With a breaker, one caller tests the water before the others are let through.
    slots[t - 1] = now.length
    calls += now.length
    // An overloaded server gets less done, because every call costs it something.
    const room = Math.max(1, Math.round(p.able * Math.min(1, (3 * p.able) / Math.max(1, now.length))))
    const failed = now.slice(Math.min(room, now.length))
    failed.forEach((c) => {
      c.tries++
      const gap = p.wait === 'fixed' ? 2 : Math.min(64, 2 ** c.tries)
      c.at = t + (p.wait === 'spread' ? 1 + Math.floor(roll() * gap * 1.99) : gap)
    })
    waiting = [...later, ...failed]
    finished = t
  }
  return {
    slots,
    calls,
    finished: waiting.length ? Infinity : finished,
    left: waiting.length,
    peak: Math.max(...slots.slice(1).map((x) => x ?? 0), 0),
  }
}

// A small history of events on three servers, and the clock each one shows.
export type Event = { who: number; to?: number; from?: number }
export function clocks(list: Event[], n = 3) {
  const vector = Array.from({ length: n }, () => Array(n).fill(0) as number[]),
    lamport = Array(n).fill(0) as number[]
  const seen: { lamport: number; vector: number[] }[] = []
  list.forEach((e) => {
    if (e.from !== undefined) {
      const m = seen[e.from]
      lamport[e.who] = Math.max(lamport[e.who], m.lamport)
      vector[e.who] = vector[e.who].map((x, i) => Math.max(x, m.vector[i]))
    }
    lamport[e.who]++
    vector[e.who][e.who]++
    seen.push({ lamport: lamport[e.who], vector: [...vector[e.who]] })
  })
  return seen
}
export function compare(a: number[], b: number[]) {
  const less = a.every((x, i) => x <= b[i]),
    more = a.every((x, i) => x >= b[i])
  return less && more ? 'same' : less ? 'before' : more ? 'after' : 'together'
}
