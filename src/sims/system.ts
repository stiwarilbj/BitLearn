import type { Policy, Program } from './model.ts'

// One processor. A job is [arrival, work, rest], where rest is the pause after every tick of work
// for jobs that keep waiting for the keyboard or the disk (0 for pure computing).
export type Plan = { row: number[]; first: number[]; end: number[]; ran: number[]; switches: number }
export function plan(jobs: number[][], policy: Policy, slice: number, cost: number): Plan {
  const n = jobs.length,
    left = jobs.map((j) => j[1]),
    first = Array(n).fill(-1) as number[],
    end = Array(n).fill(0) as number[],
    ran = Array(n).fill(0) as number[],
    level = Array(n).fill(0) as number[],
    back = jobs.map((j) => j[0]),
    row: number[] = []
  let ready: number[] = [],
    now = -1,
    used = 0,
    switches = 0,
    last = -1,
    pay = 0
  for (let t = 0; left.some((x) => x > 0) && t < 400; t++) {
    jobs.forEach((_, i) => {
      if (back[i] === t && left[i] > 0) ready.push(i)
    })
    const quantum = policy === 'levels' ? slice * 2 ** level[now] : slice
    if (now >= 0 && !pay) {
      const full = (policy === 'turns' || policy === 'levels') && used >= quantum
      const beaten =
        (policy === 'left' && ready.some((i) => left[i] < left[now])) ||
        (policy === 'levels' && ready.some((i) => level[i] < level[now]))
      if (full && policy === 'levels') level[now] = Math.min(2, level[now] + 1)
      if ((full || beaten) && ready.length) {
        ready.push(now)
        now = -1
      } else if (full) used = 0
    }
    if (now < 0 && ready.length) {
      let k = 0
      if (policy === 'short' || policy === 'left')
        ready.forEach((x, i) => {
          const best = ready[k]
          // The earlier arrival wins a tie.
          if ((left[x] - left[best] || jobs[x][0] - jobs[best][0] || x - best) < 0) k = i
        })
      if (policy === 'levels')
        ready.forEach((x, i) => {
          if (level[x] < level[ready[k]]) k = i
        })
      now = ready[k]
      ready = ready.filter((_, i) => i !== k)
      used = 0
      if (last >= 0 && last !== now) {
        switches++
        pay = cost
      }
      last = now
    }
    if (now < 0) {
      row.push(-1)
      continue
    }
    // A switch costs time in which nobody gets anything done.
    if (pay > 0) {
      pay--
      row.push(-2)
      continue
    }
    if (first[now] < 0) first[now] = t
    row.push(now)
    ran[now]++
    used++
    left[now]--
    if (!left[now]) {
      end[now] = t + 1
      now = -1
    } else if (jobs[now][2]) {
      back[now] = t + 1 + jobs[now][2]
      now = -1
    }
  }
  return { row, first, end, ran, switches }
}

// Small programs for two threads. Every state is a plain object, so all orders can be tried.
export type State = {
  pc: number[]
  mem: Record<string, number>
  reg: Record<string, number>
  box: string[][][]
}
type Line = {
  text: string
  // Returns the next line, or -1 while the thread can't go on.
  run: (s: State, me: number) => number
}
export type Threads = {
  name: string
  ends: string
  code: Line[][]
  mem: Record<string, number>
  reg?: Record<string, number>
  check: (s: State) => string
}
const go = (s: State, me: number, f?: () => void) => {
  f?.()
  return s.pc[me] + 1
}
const line = (text: string, f?: (s: State, me: number) => void): Line => ({
  text,
  run: (s, me) => go(s, me, () => f?.(s, me)),
})
const take: Line = {
  text: 'lock()',
  run: (s, me) => (s.mem.lock ? -1 : go(s, me, () => (s.mem.lock = 1))),
}
const give = line('unlock()', (s) => (s.mem.lock = 0))
// Reads look into the thread's own store buffer first.
const peek = (s: State, me: number, k: string) =>
  +(s.box[me].findLast((b) => b[0] === k)?.[1] ?? s.mem[k])
const reg = (me: number) => 'AB'[me]
const add = (n: number) => [
  line('x = count', (s, me) => (s.reg[reg(me) + '.x'] = s.mem.count)),
  line(`x = x + ${n}`, (s, me) => (s.reg[reg(me) + '.x'] += n)),
  line('count = x', (s, me) => (s.mem.count = s.reg[reg(me) + '.x'])),
]
const flag = (mine: string, other: string, out: string, fence: boolean): Line[] => [
  { text: mine + ' = 1', run: (s, me) => go(s, me, () => s.box[me].push([mine, '1'])) },
  ...(fence
    ? [{ text: 'fence()', run: (s: State, me: number) => (s.box[me].length ? -1 : go(s, me)) }]
    : []),
  line(`${out} = ${other}`, (s, me) => (s.reg[out] = peek(s, me, other))),
]
const seat = (atomic: boolean): Line[] =>
  atomic
    ? [
        {
          text: 'if free: take it, in one step',
          run: (s, me) =>
            go(s, me, () => {
              if (s.mem.free) {
                s.mem.free--
                s.mem.tickets++
              }
            }),
        },
      ]
    : [
        { text: 'if free > 0:', run: (s, me) => (s.mem.free > 0 ? s.pc[me] + 1 : 3) },
        line('  free = free - 1', (s) => s.mem.free--),
        line('  tickets = tickets + 1', (s) => s.mem.tickets++),
      ]
export const programs: Record<Program, Threads> = {
  count: {
    name: 'Two counters',
    ends: 'Both add 1, so the count should end at 2.',
    mem: { count: 0 },
    code: [add(1), add(1)],
    check: (s) => (s.mem.count === 2 ? '' : `The count is ${s.mem.count}, so one addition got lost.`),
  },
  locked: {
    name: 'With a lock',
    ends: 'Both add 1, but only while they hold the lock.',
    mem: { count: 0, lock: 0 },
    code: [
      [take, ...add(1), give],
      [take, ...add(1), give],
    ],
    check: (s) => (s.mem.count === 2 ? '' : 'The count is wrong.'),
  },
  atomic: {
    name: 'In one step',
    ends: 'The processor adds 1 without letting anyone in between.',
    mem: { count: 0 },
    code: [0, 1].map(() => [line('count += 1  (atomic)', (s) => s.mem.count++)]),
    check: (s) => (s.mem.count === 2 ? '' : 'The count is wrong.'),
  },
  flags: {
    name: 'Two flags',
    ends: 'Each raises its flag and then looks at the other one. At least one should see a 1.',
    mem: { a: 0, b: 0 },
    code: [flag('a', 'b', 'r1', false), flag('b', 'a', 'r2', false)],
    check: (s) =>
      s.reg.r1 || s.reg.r2 ? '' : 'Both saw a 0, because the flags were still in the store buffers.',
  },
  fenced: {
    name: 'With a fence',
    ends: 'A fence makes each thread wait until its flag has reached the memory.',
    mem: { a: 0, b: 0 },
    code: [flag('a', 'b', 'r1', true), flag('b', 'a', 'r2', true)],
    check: (s) => (s.reg.r1 || s.reg.r2 ? '' : 'Both saw a 0.'),
  },
  seat: {
    name: 'The last seat',
    ends: 'There’s one free seat, so there should be one ticket.',
    mem: { free: 1, tickets: 0 },
    code: [seat(false), seat(false)],
    check: (s) => (s.mem.tickets === 1 ? '' : `There are ${s.mem.tickets} tickets for one seat.`),
  },
  sure: {
    name: 'Look and take at once',
    ends: 'Looking and taking are one step, so nobody gets in between.',
    mem: { free: 1, tickets: 0 },
    code: [seat(true), seat(true)],
    check: (s) => (s.mem.tickets === 1 ? '' : 'There are too many tickets.'),
  },
  swap: {
    name: 'Two locks',
    ends: 'A takes lock 1 first, and B takes lock 2 first. Both should finish.',
    mem: { lock1: 0, lock2: 0 },
    code: [
      ['lock1', 'lock2'],
      ['lock2', 'lock1'],
    ].map((order) => [
      ...order.map((k): Line => ({
        text: `take(${k})`,
        run: (s, me) => (s.mem[k] ? -1 : go(s, me, () => (s.mem[k] = 1))),
      })),
      line('release both', (s) => {
        s.mem.lock1 = 0
        s.mem.lock2 = 0
      }),
    ]),
    check: () => '',
  },
}
export const opening = (p: Program): State => ({
  pc: [0, 0],
  mem: { ...programs[p].mem },
  reg: {},
  box: [[], []],
})
// Choices are 0 and 1 for a thread, and 2 and 3 for emptying one entry of its store buffer.
export function advance(p: Program, s: State, choice: number): State | undefined {
  const n = structuredClone(s)
  if (choice > 1) {
    const b = n.box[choice - 2].shift()
    if (!b) return
    n.mem[b[0]] = +b[1]
    return n
  }
  const op = programs[p].code[choice][n.pc[choice]]
  if (!op) return
  const next = op.run(n, choice)
  if (next < 0) return
  n.pc[choice] = next
  return n
}
export const finished = (p: Program, s: State) =>
  s.pc.every((pc, i) => pc >= programs[p].code[i].length) && s.box.every((b) => !b.length)
// Try every possible order and keep the ones that end badly.
export function everyOrder(p: Program) {
  const wrong: number[][] = [],
    results = new Map<string, number>()
  let all = 0
  const walk = (s: State, path: number[]) => {
    const next = [0, 1, 2, 3].map((c) => [c, advance(p, s, c)] as const).filter((x) => x[1])
    if (!next.length) {
      all++
      const issue = finished(p, s)
        ? programs[p].check(s)
        : 'Both wait for each other, and nobody can go on.'
      results.set(issue, (results.get(issue) ?? 0) + 1)
      if (issue) wrong.push(path)
      return
    }
    next.forEach(([c, n]) => walk(n!, [...path, c]))
  }
  walk(opening(p), [])
  return { all, wrong, results }
}

// Guests around a table, one fork between each pair.
export type Guest = { state: 'thinks' | 'hungry' | 'eats'; has: number[]; meals: number }
export type Table = { guests: Guest[]; forks: number[]; time: number }
export const seats = (n: number): Table => ({
  time: 0,
  forks: Array(n).fill(-1),
  guests: Array.from({ length: n }, () => ({ state: 'thinks', has: [], meals: 0 })),
})
export type Manners = 'left' | 'order' | 'waiter'
// The forks a guest wants, in the order of taking them.
export function wants(i: number, n: number, rule: Manners) {
  const pair = [i, (i + 1) % n]
  return rule === 'order' ? pair.sort((a, b) => a - b) : pair
}
export function act(t: Table, i: number, rule: Manners): Table {
  const s = structuredClone(t),
    n = s.guests.length,
    g = s.guests[i]
  s.time++
  if (g.state === 'eats') {
    g.has.forEach((f) => (s.forks[f] = -1))
    g.has = []
    g.state = 'thinks'
    g.meals++
    return s
  }
  const sitting = s.guests.filter((x) => x.has.length).length
  // The waiter lets one guest fewer than there are seats take a first fork.
  if (!g.has.length && rule === 'waiter' && sitting >= n - 1) {
    g.state = 'hungry'
    return s
  }
  g.state = 'hungry'
  const next = wants(i, n, rule)[g.has.length]
  if (s.forks[next] < 0) {
    s.forks[next] = i
    g.has.push(next)
    if (g.has.length === 2) g.state = 'eats'
  }
  return s
}
export const locked = (t: Table, rule: Manners) =>
  t.guests.every((g, i) => g.has.length === 1 && t.forks[wants(i, t.guests.length, rule)[1]] >= 0)

// A heap of 64 cells. Every block knows its start, its size and the size that was asked for.
export type Block = { at: number; size: number; used: number; id: number }
export type Fit = 'first' | 'best' | 'worst' | 'buddy'
export const cells = 64
export const emptyHeap = (): Block[] => [{ at: 0, size: cells, used: 0, id: 0 }]
export function claim(blocks: Block[], need: number, fit: Fit, id: number): Block[] | undefined {
  const size = fit === 'buddy' ? 2 ** Math.ceil(Math.log2(need)) : need
  const holes = blocks.filter((b) => !b.used && b.size >= size)
  if (!holes.length) return
  let hole = holes[0]
  for (const h of holes)
    if (
      ((fit === 'best' || fit === 'buddy') && h.size < hole.size) ||
      (fit === 'worst' && h.size > hole.size)
    )
      hole = h
  let parts: Block[]
  if (fit === 'buddy') {
    parts = []
    let s = hole.size
    while (s > size) {
      s /= 2
      parts.unshift({ at: hole.at + s, size: s, used: 0, id: 0 })
    }
    parts.unshift({ at: hole.at, size, used: need, id })
  } else {
    parts = [{ at: hole.at, size, used: need, id }]
    if (hole.size > size) parts.push({ at: hole.at + size, size: hole.size - size, used: 0, id: 0 })
  }
  return blocks.flatMap((b) => (b === hole ? parts : [b]))
}
export function giveBack(blocks: Block[], id: number, fit: Fit): Block[] {
  let out = blocks.map((b) => (b.id === id ? { ...b, used: 0, id: 0 } : b))
  for (let i = 0; i + 1 < out.length;) {
    const [a, b] = [out[i], out[i + 1]]
    const twins = fit !== 'buddy' || (a.size === b.size && a.at % (a.size * 2) === 0)
    if (!a.used && !b.used && twins) {
      out = [...out.slice(0, i), { ...a, size: a.size + b.size }, ...out.slice(i + 2)]
      i = Math.max(0, i - 1)
    } else i++
  }
  return out
}

// The order in which a disk head visits the tracks. The last track is 199.
export function route(head: number, asks: number[], rule: 'fcfs' | 'near' | 'look' | 'loop') {
  const up = [...asks].sort((a, b) => a - b),
    above = up.filter((t) => t >= head),
    below = up.filter((t) => t < head)
  if (rule === 'fcfs') return [...asks]
  if (rule === 'look') return [...above, ...below.reverse()]
  if (rule === 'loop') return [...above, ...below]
  const left = [...asks],
    out: number[] = []
  let at = head
  while (left.length) {
    const k = left.reduce((b, t, i) => (Math.abs(t - at) < Math.abs(left[b] - at) ? i : b), 0)
    at = left.splice(k, 1)[0]
    out.push(at)
  }
  return out
}

// Tables for 8-bit addresses: 4 bits choose the page and 4 bits the place in it.
export const oneLevel = [
  5,
  9,
  null,
  2,
  null,
  null,
  null,
  11,
  null,
  null,
  14,
  null,
  null,
  null,
  7,
  3,
] as (number | null)[]
