import { build, type Program } from '../run/threads/steps.ts'
import { boot, over, ready, step, type World } from '../run/threads/machine.ts'
import { copy, ending, explore, type Orders } from '../run/threads/orders.ts'
import { once } from '../run/threads/run.ts'
import { dice } from './goal.ts'

// Models for unit 8 of Concurrency: how work is shared, and how mistakes are found.
type Bar = { from: number; to: number; say: string; kind?: 'wait' | 'bad' | 'hot' | 'done' }
export type Track = { name: string; bars: Bar[] }

// ——— Thirty costumes by Friday
export const costumes = 30
export const hour = 60
// Every costume takes an hour. Some of it needs the good scissors, and the rest can be done by anybody.
export function sew(people: number, cut: number, scissors: number) {
  const free = Array(people).fill(0),
    pairs = Array(scissors).fill(0),
    tracks: Track[] = free.map((_, i) => ({ name: String(i + 1), bars: [] }))
  let waits = 0
  for (let n = 0; n < costumes; n++) {
    const who = free.indexOf(Math.min(...free)),
      pair = pairs.indexOf(Math.min(...pairs)),
      from = Math.max(free[who], pairs[pair])
    if (from > free[who]) tracks[who].bars.push({ from: free[who], to: from, say: '', kind: 'wait' })
    waits += from - free[who]
    if (cut) tracks[who].bars.push({ from, to: from + cut, say: '', kind: 'hot' })
    tracks[who].bars.push({ from: from + cut, to: from + hour, say: '' })
    pairs[pair] = from + cut
    free[who] = from + hour
  }
  const time = Math.max(...free)
  return { time, waits, tracks, speedup: +((costumes * hour) / time).toFixed(1) }
}
// Amdahl’s law: the part that nobody can share sets the limit.
export const amdahl = (people: number, alone: number) => 1 / (alone + (1 - alone) / people)
export const curve = (cut: number, scissors: number) =>
  Array.from({ length: 30 }, (_, i) => sew(i + 1, cut, scissors).speedup)

// ——— The longest string decides
export type Job = { key: string; mins: number; after: string[]; split?: boolean }
export const jobs: Job[] = [
  { key: 'Measure', mins: 10, after: [] },
  { key: 'Hat', mins: 60, after: ['Measure'], split: true },
  { key: 'Coat', mins: 40, after: ['Measure'], split: true },
  { key: 'Shoes', mins: 30, after: ['Measure'], split: true },
  { key: 'Beard', mins: 20, after: ['Measure'], split: true },
  { key: 'Dress', mins: 20, after: ['Hat', 'Coat', 'Shoes', 'Beard'] },
]
// A job in two halves can be done by two people at once.
export const plan = (split: string[]): Job[] =>
  jobs.flatMap((j) =>
    split.includes(j.key)
      ? ['1', '2'].map((n) => ({ ...j, key: `${j.key} ${n}`, mins: j.mins / 2 }))
      : [{ ...j, after: j.after.flatMap((a) => (split.includes(a) ? [a + ' 1', a + ' 2'] : [a])) }],
  )
export function dress(split: string[], people: number) {
  const all = plan(split),
    by = new Map(all.map((j) => [j.key, j])),
    ends = new Map<string, number>()
  // How long does it take from here to the end, at least?
  const rest = (key: string): number =>
    by.get(key)!.mins + Math.max(0, ...all.filter((j) => j.after.includes(key)).map((j) => rest(j.key)))
  const work = all.reduce((s, j) => s + j.mins, 0),
    span = Math.max(...all.map((j) => rest(j.key)))
  const chain: string[] = []
  for (let left = span, open = all.filter((j) => !j.after.length); open.length;) {
    const j = open.find((x) => rest(x.key) === left)!
    chain.push(j.key)
    left -= j.mins
    open = all.filter((x) => x.after.includes(j.key))
  }
  // Whoever is free takes the open job with the longest way to go.
  const free = Array(people).fill(0),
    tracks: Track[] = free.map((_, i) => ({
      name: ['Ivo', 'Mara', 'Pim', 'Bo', 'Ada', 'Ben'][i],
      bars: [],
    })),
    todo = new Set(all.map((j) => j.key))
  let now = 0
  while (todo.size) {
    const can = [...todo]
        .filter((k) => by.get(k)!.after.every((a) => (ends.get(a) ?? Infinity) <= now))
        .sort((a, b) => rest(b) - rest(a)),
      who = free.findIndex((t) => t <= now)
    if (can.length && who >= 0) {
      const j = by.get(can[0])!
      ends.set(j.key, now + j.mins)
      free[who] = now + j.mins
      tracks[who].bars.push({
        from: now,
        to: now + j.mins,
        say: j.key,
        kind: chain.includes(j.key) ? 'hot' : undefined,
      })
      todo.delete(j.key)
    } else now = Math.min(...[...ends.values()].filter((e) => e > now))
  }
  return { work, span, chain, tracks, time: Math.max(...ends.values()) }
}

// ——— Help your neighbor
export type Way = 'own' | 'shared' | 'top' | 'bottom'
export const piles = [64, 8, 8, 8]
export type Moment = { piles: number[][]; doing: ('sew' | 'fetch' | 'wait' | 'idle')[] }
// Four people with a pile each. A piece of 64 can be split: one half stays on the pile, the other half is
// split again, down to pieces of one minute. Fetching from somebody else’s pile takes a minute too.
export function share(way: Way) {
  const stock = way === 'shared' ? [[...piles], [], [], []] : piles.map((n) => [n]),
    hand: (number | null)[] = [null, null, null, null],
    roll = dice(4),
    film: Moment[] = []
  let time = 0,
    fetched = 0,
    waited = 0
  const total = piles.reduce((a, b) => a + b, 0)
  let left = total
  while (left > 0 && time < 400) {
    const doing: Moment['doing'] = [],
      fresh: (number | null)[] = [null, null, null, null]
    // The shared pile has one crown, so only one of them can take or put something in a minute.
    let crown = false
    for (let p = 0; p < 4; p++) {
      if (hand[p] === null && way !== 'shared' && stock[p].length) hand[p] = stock[p].pop()!
      if (hand[p] !== null) {
        const mine = way === 'shared' ? 0 : p
        let n = hand[p]!
        if (way === 'shared') {
          // Whoever has a big piece keeps splitting it, and that needs the crown.
          if (n > 4) {
            if (crown) {
              doing.push('wait')
              waited++
              continue
            }
            crown = true
            stock[0].push(n / 2)
            hand[p] = n / 2
            doing.push('fetch')
            fetched++
            continue
          }
          hand[p] = n > 1 ? n - 1 : null
        } else {
          while (n > 1) {
            stock[mine].push(n / 2)
            n /= 2
          }
          hand[p] = null
        }
        left--
        doing.push('sew')
        continue
      }
      if (way === 'own') {
        doing.push('idle')
        waited++
        continue
      }
      const from =
        way === 'shared'
          ? stock[0].length
            ? 0
            : -1
          : (() => {
              const full = [0, 1, 2, 3].filter((q) => q !== p && stock[q].length)
              return full.length ? full[Math.floor(roll() * full.length)] : -1
            })()
      if (from < 0 || (way === 'shared' && crown)) {
        doing.push(from < 0 ? 'idle' : 'wait')
        waited++
        continue
      }
      if (way === 'shared') crown = true
      fresh[p] = way === 'bottom' ? stock[from].shift()! : stock[from].pop()!
      fetched++
      doing.push('fetch')
    }
    fresh.forEach((n, p) => {
      if (n !== null) hand[p] = n
    })
    time++
    film.push({ piles: stock.map((s) => [...s]), doing })
  }
  return { time, fetched, waited, film, total }
}

// ——— Add it up like a tournament
export const numbers = [3, 7, 1, 8, 2, 6, 5, 4, 9, 1, 4, 2, 7, 3, 6, 5]
export type Op = 'plus' | 'most' | 'minus' | 'mean' | 'join'
const ops: Record<Op, (a: number, b: number) => number> = {
  plus: (a, b) => a + b,
  most: (a, b) => Math.max(a, b),
  minus: (a, b) => a - b,
  mean: (a, b) => (a + b) / 2,
  join: (a, b) => a * 10 + b,
}
const letters = 'THELOOSETHREADS!'
export function row(op: Op): string {
  if (op === 'join') return [...letters].reduce((a, b) => a + b)
  return neat(numbers.reduce((a, b) => ops[op](a, b)))
}
const neat = (n: number) => String(+n.toFixed(2))
export function tree(op: Op, count: number) {
  let line: (number | string)[] = op === 'join' ? [...letters].slice(0, count) : numbers.slice(0, count)
  const rounds = [line]
  while (line.length > 1) {
    line = Array.from({ length: Math.ceil(line.length / 2) }, (_, i) => {
      const [a, b] = [line[2 * i], line[2 * i + 1]]
      if (b === undefined) return a
      return op === 'join' ? `${a}${b}` : ops[op](a as number, b as number)
    })
    rounds.push(line)
  }
  return rounds.map((r) => r.map((x) => (typeof x === 'string' ? x : neat(x))))
}
export const tournament = (op: Op, people: number) => {
  const rounds = tree(op, 16),
    games = rounds.slice(1).map((r) => r.length),
    time = games.reduce((s, g) => s + Math.ceil(g / people), 0)
  return {
    rounds,
    games,
    time,
    alone: 15,
    same: rounds.at(-1)![0] === row(op),
    result: rounds.at(-1)![0],
  }
}

// ——— How many hands do we need?
export const cores = 8
// Threads go around in a circle: they compute for a while, and then they wait for an answer. Exact mean
// values for such a circle with several cores, with times that vary at random.
export function pool(threads: number, compute: number, wait: number, limit = Infinity) {
  // Threads go around in a circle: wait, stand in line, compute. For each k, how likely is it that k of them
  // are at the cores? One arrives (threads − k) times per wait, and one leaves min(k, cores) times per compute.
  const alone = compute + wait
  let p = 1,
    all = 0,
    x = 0
  for (let k = threads; k >= 0; k--) {
    const out = Math.min(k, cores) / compute
    all += p
    x += p * out
    p *= (out * wait) / (threads - k + 1)
  }
  x /= all
  // Whoever answers can only handle so many at once.
  const most = limit / Math.max(wait, 1e-9),
    rate = Math.min(x, most)
  return {
    rate: +(rate * 1000).toFixed(1),
    busy: +((rate * compute * 100) / cores).toFixed(1),
    line: +(threads / rate - alone).toFixed(1),
    guess: Math.round((cores * alone) / compute),
  }
}
export const sizes = [1, 2, 4, 8, 12, 16, 24, 32, 48, 64, 72, 80, 88, 96, 112, 128, 160, 200, 256]

// ——— Looking for the one bad night
export type Bug = 'count' | 'seat' | 'keys'
export type Hunt = 'run' | 'shake' | 'orders' | 'knots'
// The function “work” stands for everything that a bigger program does before it gets to the point.
const start = `import threading
crown = threading.Lock()
left = threading.Lock()
right = threading.Lock()
guests = 0
seats = 1
sold = 0
tick = 0
def reset():
    global tick
    tick = 0
def work(n):
    for _ in range(n):
        tick + 1
def run(*jobs):
    crew = [threading.Thread(target=j, args=(way,)) for j, way in jobs]
    for p in crew: p.start()
    for p in crew: p.join()
`
export const bugs: Record<Bug, { name: string; code: string; good: string }> = {
  count: {
    name: 'Two guests, one count',
    code: `def door(way):
    global guests
    work(way)
    guests += 1

run((door, 2), (door, 30))
print(guests)`,
    good: '2',
  },
  seat: {
    name: 'Look, then take',
    code: `def window(way):
    global seats, sold
    work(way)
    with crown:
        free = seats > 0
    if free:
        with crown:
            seats -= 1
            sold += 1

run((window, 2), (window, 30))
print(sold)`,
    good: '1',
  },
  keys: {
    name: 'Two keys, two hands',
    code: `def ivo(way):
    work(way)
    with left:
        with right:
            pass

def mara(way):
    work(way)
    with right:
        with left:
            pass

run((ivo, 2), (mara, 30))
print("done")`,
    good: 'done',
  },
}
const programs = new Map<Bug, Program>()
const program = (bug: Bug) => {
  let p = programs.get(bug)
  if (!p) programs.set(bug, (p = build(bugs[bug].code, start)))
  return p
}
export type Found = { runs: number; hit: number; first: number; say: string; way?: number[] }
// Runs a program again and again, or tries its orders one by one, and says when something went wrong.
export function hunt(bug: Bug, how: Hunt, from = 0, nights = 100): Found {
  const p = program(bug),
    { good } = bugs[bug]
  if (how === 'orders') {
    // All orders with at most one switch, starting with none
    let runs = 0
    for (const switches of [0, 1, 2]) {
      const o = explore(p, {}, { switches }),
        bad = o.outcomes.find((x) => x.text !== good)
      runs += Number(o.total)
      if (bad) return { runs, hit: 1, first: runs, say: bad.text.replaceAll('\n', ', '), way: bad.way }
    }
    return { runs, hit: 0, first: 0, say: 'Nothing found' }
  }
  let hit = 0,
    first = 0,
    say = ''
  const many = how === 'knots' ? 1 : nights
  for (let i = 1; i <= many; i++) {
    const { w } = once(p, {
      seed: 7919 * (from + i) + 13,
      // On a normal day, somebody is only interrupted once in a few thousand steps.
      cut: how === 'shake' ? 0.05 : how === 'run' ? 0.0004 : 0,
      watch: how === 'knots',
    })
    const end = ending(w).text
    if (end !== good || w._watch?.clashes.length) {
      hit++
      if (!first) {
        first = from + i
        say =
          end !== good
            ? end.replaceAll('\n', ', ')
            : `${w._watch!.clashes[0].name} is used by two threads, and nothing ties them together`
      }
    }
  }
  return { runs: from + many, hit, first, say: say || 'Nothing found' }
}

// ——— Opening night
// Three puppets hang on two shelves. Ivo carries one from left to right, Mara one from right to left, and
// Pim counts. The curtain may only go up if there are three.
export type Rule = 'none' | 'one' | 'same' | 'own'
export type Repair = { movers: Rule; pim: boolean }
export const rules: [Rule, string][] = [
  ['none', 'No crown'],
  ['one', 'One crown for everything'],
  ['same', 'A crown per shelf, always left first'],
  ['own', 'A crown per shelf, first the one I take from'],
]
const withs: Record<Rule, [string[], string[], string[]]> = {
  none: [[], [], []],
  one: [['crown'], ['crown'], ['crown']],
  same: [
    ['left_crown', 'right_crown'],
    ['left_crown', 'right_crown'],
    ['left_crown', 'right_crown'],
  ],
  own: [
    ['left_crown', 'right_crown'],
    ['right_crown', 'left_crown'],
    ['left_crown', 'right_crown'],
  ],
}
const wrap = (locks: string[], lines: string[]) =>
  locks.length ? [`with ${locks.join(', ')}:`, ...lines.map((l) => '    ' + l)] : lines
export const scripts = (r: Repair): string[][] => [
  wrap(withs[r.movers][0], ['left -= 1', 'right += 1']),
  wrap(withs[r.movers][1], ['right -= 1', 'left += 1']),
  wrap(r.pim ? withs[r.movers][2] : [], ['seen = left + right']),
]
export const cast = ['Ivo', 'Mara', 'Pim']
const built = new Map<string, Program>()
export function show(r: Repair): Program {
  const key = r.movers + r.pim,
    was = built.get(key)
  if (was) return was
  const globals = ['left, right', 'left, right', 'seen']
  const text =
    cast
      .map(
        (name, i) =>
          `def ${name.toLowerCase()}():\n    global ${globals[i]}\n${scripts(r)
            [i].map((l) => '    ' + l)
            .join('\n')}\n`,
      )
      .join('') +
    `run(ivo, mara, pim)
print("Pim counted", seen)
if left + right != 3: print("On the shelves:", left + right)`
  const p = build(
    text,
    `import threading
crown = threading.Lock()
left_crown = threading.Lock()
right_crown = threading.Lock()
left = 2
right = 1
seen = 0
def run(*jobs):
    crew = [threading.Thread(target=j, name=j.__name__.capitalize()) for j in jobs]
    for p in crew: p.start()
    for p in crew: p.join()
`,
  )
  built.set(key, p)
  return p
}
export const goodNight = 'Pim counted 3'
// The one who starts everybody and waits for them moves whenever that’s possible.
const settled = (w: World) => {
  while (ready(w, w.threads[0])) step(w, w.threads[0])
  return w
}
export const open = (r: Repair) => settled(boot(show(r), { loose: true }))
export const may = (w: World, i: number) => ready(w, w.threads[i + 1])
export function move(w: World, i: number): World {
  const next = copy(w)
  step(next, next.threads[i + 1])
  return settled(next)
}
export type Look = { left: number; right: number; seen: number | null; at: number[]; next: string[] }
export function look(w: World, r: Repair): Look {
  const lines = scripts(r)
  let first = 0
  const starts = lines.map((l) => {
    const at = first + 3
    first += l.length + 2
    return at
  })
  const number = (name: string) => Number(w.vars.get(name))
  const at: number[] = [],
    next: string[] = []
  w.threads.slice(1).forEach((t, i) => {
    const f = t.frames.at(-1)
    if (!f) {
      at.push(lines[i].length)
      next.push('Done')
      return
    }
    const [op, a, line] = f.code.body[f.at]
    at.push(line - starts[i])
    next.push(
      op === 'get'
        ? `Look: how many ${a}?`
        : op === 'put'
          ? a === 'seen'
            ? `Say “I see ${f.pile.at(-1)}”`
            : `Write down ${a} = ${f.pile.at(-1)}`
          : op === 'enter'
            ? may(w, i)
              ? 'Take a crown'
              : 'Has to wait for a crown'
            : 'Give a crown back',
    )
  })
  return {
    left: number('left'),
    right: number('right'),
    seen: over(w) ? number('seen') : null,
    at,
    next,
  }
}
export const stopped = (w: World) => over(w) || !cast.some((_, i) => may(w, i))
export const verdict = (w: World) => ending(w).text.replaceAll('\n', ', ')
export const nights = (r: Repair): Orders => explore(show(r))
// The same night again, with the new rules: everybody moves in the same order as far as the rules allow it.
export function again(r: Repair, way: number[]): World {
  let w = open(r)
  const line = [...way]
  while (!stopped(w)) {
    const i = line.length ? line.shift()! : cast.findIndex((_, k) => may(w, k))
    if (may(w, i)) w = move(w, i)
  }
  return w
}
export type { World }
