// TCP with whole milliseconds. One packet leaves per tick, and answers name the next missing packet.
export type Trip = {
  id: number
  n: number
  sent: number
  arrives: number
  lost: boolean
  again: boolean
}
export type Answer = { n: number; sent: number; arrives: number }
export function transfer(p: {
  packets: number
  delay: number
  window: number
  lost: number[]
  fixed?: boolean
}) {
  const trips: Trip[] = [],
    answers: Answer[] = [],
    windows: number[] = []
  let cwnd = p.window,
    edge = Infinity,
    next = 0,
    acked = 0,
    same = 0,
    quiet = 0,
    repair = -1,
    due: number[] = []
  const got = new Set<number>()
  const patience = p.delay * 4 + 2
  let t = 0
  const send = (n: number, again: boolean) => {
    const id = trips.length
    trips.push({ id, n, sent: t, arrives: t + p.delay, lost: p.lost.includes(id), again })
  }
  for (; acked < p.packets && t < 400; t++) {
    trips
      .filter((x) => x.arrives === t && !x.lost)
      .forEach((x) => {
        got.add(x.n)
        let want = 0
        while (got.has(want)) want++
        answers.push({ n: want, sent: t, arrives: t + p.delay })
      })
    for (const a of answers.filter((x) => x.arrives === t)) {
      if (a.n > acked) {
        const fresh = a.n - acked
        acked = a.n
        same = 0
        quiet = t
        next = Math.max(next, acked)
        // While a gap is being repaired, every partial answer asks for the next hole.
        if (repair > acked) due.push(acked)
        else {
          repair = -1
          if (!p.fixed) for (let k = 0; k < fresh; k++) cwnd += cwnd < edge ? 1 : 1 / cwnd
        }
      } else if (acked < next) {
        same++
        if (same === 3 && repair < 0) {
          edge = Math.max(2, cwnd / 2)
          if (!p.fixed) cwnd = edge
          repair = next
          due.push(acked)
        }
      }
    }
    if (next > acked && t - quiet > patience) {
      edge = Math.max(2, cwnd / 2)
      if (!p.fixed) cwnd = 1
      repair = next
      due = [acked]
      same = 0
      quiet = t
    }
    windows.push(cwnd)
    if (due.length) send(due.shift()!, true)
    else if (next < p.packets && next - acked < Math.floor(cwnd)) {
      if (next === acked) quiet = t
      send(next++, false)
    }
  }
  return { trips, answers, windows, end: t }
}

// Two transactions over a tiny database, with the four usual isolation levels.
export type Level = 0 | 1 | 2 | 3
export const levels = ['Read uncommitted', 'Read committed', 'Repeatable read', 'Serializable']
type Version = { v: number; at: number }
export type Tx = {
  pc: number
  start: number
  reg: Record<string, number>
  mine: Record<string, number>
  seen: string[]
  state: 'open' | 'done' | 'undone' | 'failed'
}
export type Base = { time: number; data: Record<string, Version[]>; tx: Tx[]; said: string }
type Do = {
  text: string
  read?: [string, string]
  write?: [string, (r: Record<string, number>) => number]
  only?: (r: Record<string, number>) => boolean
  // Reads every row that matches at this moment.
  count?: [string[], string]
  end?: 'COMMIT' | 'ROLLBACK'
}
export type Tale = {
  name: string
  about: string
  start: Record<string, number>
  steps: [Do[], Do[]]
  // Says what went wrong, or nothing.
  check: (db: Record<string, number>, a: Tx, b: Tx) => string
  names: Record<string, string>
}
const commit: Do = { text: 'COMMIT', end: 'COMMIT' }
export const tales: Record<string, Tale> = {
  dirty: {
    name: 'Seen too early',
    about: 'A pays in $100 and changes its mind. B looks at the balance.',
    start: { x: 50 },
    names: { x: 'balance' },
    steps: [
      [
        { text: 'balance = 150', write: ['x', () => 150] },
        { text: 'ROLLBACK', end: 'ROLLBACK' },
      ],
      [{ text: 'read balance', read: ['x', 'saw'] }, commit],
    ],
    check: (_, __, b) => (b.reg.saw === 150 ? 'B saw $150, although that never really happened.' : ''),
  },
  report: {
    name: 'A report in between',
    about: 'A adds up two accounts. B moves $50 from one to the other. The sum should be $200.',
    start: { x: 100, y: 100 },
    names: { x: 'savings', y: 'checking' },
    steps: [
      [
        { text: 'read savings', read: ['x', 'savings'] },
        { text: 'read checking', read: ['y', 'checking'] },
        commit,
      ],
      [
        { text: 'savings = 50', write: ['x', () => 50] },
        { text: 'checking = 150', write: ['y', () => 150] },
        commit,
      ],
    ],
    check: (_, a) =>
      a.state === 'done' && a.reg.savings + a.reg.checking !== 200
        ? `The report says $${a.reg.savings + a.reg.checking}, but there were always $200.`
        : '',
  },
  phantom: {
    name: 'A row out of nowhere',
    about: 'A counts the bookings twice. In between, B might add one.',
    start: { r1: 1, r2: 1, r3: 0 },
    names: { r1: 'Ann', r2: 'Ben', r3: 'Cy' },
    steps: [
      [
        { text: 'count bookings', count: [['r1', 'r2', 'r3'], 'first'] },
        { text: 'count them again', count: [['r1', 'r2', 'r3'], 'second'] },
        commit,
      ],
      [{ text: 'add a booking for Cy', write: ['r3', () => 1] }, commit],
    ],
    check: (_, a) =>
      a.state === 'done' && a.reg.first !== a.reg.second
        ? `The same question gave ${a.reg.first} and then ${a.reg.second}.`
        : '',
  },
  lost: {
    name: 'A sale gets lost',
    about: 'There are 10 cups in stock. A sells 1 and B sells 3, so 6 should be left.',
    start: { x: 10 },
    names: { x: 'stock' },
    steps: [
      [
        { text: 'read stock', read: ['x', 'n'] },
        { text: 'stock = n − 1', write: ['x', (r) => r.n - 1] },
        commit,
      ],
      [
        { text: 'read stock', read: ['x', 'n'] },
        { text: 'stock = n − 3', write: ['x', (r) => r.n - 3] },
        commit,
      ],
    ],
    check: (db, a, b) => {
      const want = 10 - (a.state === 'done' ? 1 : 0) - (b.state === 'done' ? 3 : 0)
      return db.x === want ? '' : `The stock says ${db.x}, but it should be ${want}. One sale is gone.`
    },
  },
  doctors: {
    name: 'Nobody on call',
    about:
      'Two doctors are on call, and at least one has to stay. Both check, and both want to go home.',
    start: { a: 1, b: 1 },
    names: { a: 'Ann on call', b: 'Ben on call' },
    steps: [
      [
        { text: 'count who’s on call', count: [['a', 'b'], 'n'] },
        { text: 'if n > 1: Ann goes home', write: ['a', () => 0], only: (r) => r.n > 1 },
        commit,
      ],
      [
        { text: 'count who’s on call', count: [['a', 'b'], 'n'] },
        { text: 'if n > 1: Ben goes home', write: ['b', () => 0], only: (r) => r.n > 1 },
        commit,
      ],
    ],
    check: (db) => (db.a + db.b ? '' : 'Both have gone home, and nobody is on call.'),
  },
}
export const begin = (tale: string): Base => ({
  time: 0,
  said: 'You decide who goes first.',
  data: Object.fromEntries(Object.entries(tales[tale].start).map(([k, v]) => [k, [{ v, at: -1 }]])),
  tx: [0, 1].map(() => ({ pc: 0, start: -1, reg: {}, mine: {}, seen: [], state: 'open' })),
})
export const latest = (b: Base) =>
  Object.fromEntries(Object.entries(b.data).map(([k, v]) => [k, v.at(-1)!.v]))
export function sees(b: Base, me: number, key: string, level: Level) {
  const t = b.tx[me],
    other = b.tx[1 - me]
  if (key in t.mine) return t.mine[key]
  if (level === 0 && other.state === 'open' && key in other.mine) return other.mine[key]
  const old = b.data[key]
  return (level > 1 && t.start >= 0 ? old.findLast((v) => v.at < t.start)! : old.at(-1)!).v
}
// Returns nothing if this transaction is finished or has to wait for the other one.
export function next(tale: string, old: Base, me: number, level: Level): Base | undefined {
  const b = structuredClone(old),
    t = b.tx[me],
    other = b.tx[1 - me],
    op = tales[tale].steps[me][t.pc],
    who = 'AB'[me],
    names = tales[tale].names
  if (!op || t.state !== 'open') return
  b.time++
  if (t.start < 0) t.start = b.time
  const fail = (why: string) => {
    t.state = 'failed'
    t.mine = {}
    b.said = why
    return b
  }
  if (op.read || op.count) {
    const keys = op.count?.[0] ?? [op.read![0]],
      sum = keys.reduce((s, k) => s + sees(b, me, k, level), 0)
    t.seen.push(...keys)
    t.reg[(op.count ?? op.read)![1]] = sum
    b.said = `${who} gets ${sum}.`
  } else if (op.write) {
    if (op.only && !op.only(t.reg)) b.said = `The condition isn’t true, so ${who} changes nothing.`
    else {
      const k = op.write[0]
      // Two transactions can’t change the same row at once. The second one waits.
      if (other.state === 'open' && k in other.mine) return
      if (level > 1 && b.data[k].at(-1)!.at >= t.start)
        return fail(
          `${names[k]} has been changed since ${who} started. ${who} is stopped and has to start over.`,
        )
      t.mine[k] = op.write[1](t.reg)
      b.said = `${who} writes ${t.mine[k]}, but hasn’t committed yet.`
    }
  } else if (op.end === 'ROLLBACK') {
    t.mine = {}
    t.state = 'undone'
    b.said = `${who} takes everything back.`
  } else {
    const wrote = Object.keys(t.mine).length > 0
    if (level === 3 && wrote && t.seen.some((k) => !(k in t.mine) && b.data[k].at(-1)!.at >= t.start))
      return fail(
        `${who} has read something that has changed since then. It’s stopped and has to start over.`,
      )
    Object.entries(t.mine).forEach(([k, v]) => b.data[k].push({ v, at: b.time }))
    t.state = 'done'
    t.mine = {}
    b.said = `${who} is committed.`
  }
  t.pc++
  return b
}
export function everyMix(tale: string, level: Level) {
  let all = 0,
    failed = 0
  const wrong: string[] = []
  const walk = (b: Base, path: string) => {
    const two = [0, 1].map((i) => next(tale, b, i, level))
    if (!two[0] && !two[1]) {
      all++
      if (b.tx.some((t) => t.state === 'failed')) failed++
      if (tales[tale].check(latest(b), b.tx[0], b.tx[1])) wrong.push(path)
      return
    }
    two.forEach((n, i) => n && walk(n, path + 'AB'[i]))
  }
  walk(begin(tale), '')
  return { all, wrong, failed }
}
