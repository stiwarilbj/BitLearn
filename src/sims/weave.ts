import { build } from '../run/threads/steps.ts'
import { boot, called, ready, step, type World } from '../run/threads/machine.ts'
import { copy, ending, explore, sign } from '../run/threads/orders.ts'

// Models for unit 1 of Concurrency: who goes first, and what can happen in between?

// ——— Two hands, one puppet
export const script = [
  { name: 'Ivo', moves: ['The fox sneaks in', 'The fox shouts “Boo!”'] },
  { name: 'Mara', moves: ['The king sits down', 'The king falls off the chair'] },
]
const thoughts: Record<string, string> = {
  '0011': '“Who was the fox shouting at?”',
  '0101': '“Bravo! Poor king.”',
  '0110': '“Why did the king fall? Oh, the fox is late.”',
  '1001': '“Bravo! What a surprise!”',
  '1010': '“First the king fell, and then somebody said boo?”',
  '1100': '“The king should see a doctor.”',
}
export const thought = (way: number[]) => thoughts[way.join('')]
export const allShows = Object.keys(thoughts)

// ——— One visitor too few
export type Door = { left: number; head: number | null }
export type Hall = { wall: number; inside: number; doors: Door[] }
export const hall = (each: number, doors = 2): Hall => ({
  wall: 0,
  inside: 0,
  doors: Array.from({ length: doors }, () => ({ left: each, head: null })),
})
// Every visitor means two moves: read the number on the wall, then write a new one.
export function count(h: Hall, i: number): Hall {
  const d = h.doors[i]
  if (!d?.left) return h
  const put = (x: Door) => h.doors.map((o, k) => (k === i ? x : o))
  return d.head === null
    ? { ...h, doors: put({ ...d, head: h.wall }) }
    : { wall: d.head + 1, inside: h.inside + 1, doors: put({ left: d.left - 1, head: null }) }
}
// All numbers that can be on the wall in the evening
export function evenings(each: number, doors = 2): number[] {
  const seen = new Set<string>(),
    ends = new Set<number>()
  const go = (h: Hall) => {
    const key = JSON.stringify(h)
    if (seen.has(key)) return
    seen.add(key)
    if (h.doors.every((d) => !d.left)) ends.add(h.wall)
    h.doors.forEach((d, i) => d.left && go(count(h, i)))
  }
  go(hall(each, doors))
  return [...ends].sort((a, b) => a - b)
}

// ——— How many shows are there?
// In how many ways can these moves be shuffled if everyone keeps their own order?
export function shuffles(...moves: number[]): bigint {
  let ways = 1n,
    all = 0n
  for (const n of moves) for (let k = 1n; k <= BigInt(n); k++) ways = (ways * ++all) / k
  return ways
}
export const pieces = (moves: number, chunk: number) => Math.ceil(moves / chunk)
export function howLong(shows: bigint, each: number): string {
  const s = Number(shows) * each
  const units: [number, string][] = [
    [31557600e9, 'billion years'],
    [31557600e6, 'million years'],
    [31557600, 'years'],
    [86400, 'days'],
    [3600, 'hours'],
    [60, 'minutes'],
    [1, 'seconds'],
  ]
  if (s < 1) return 'less than a second'
  const [n, name] = units.find(([n]) => s >= n)!,
    k = s / n,
    say = (k < 10 ? +k.toFixed(1) : Math.round(k)).toLocaleString('en-US')
  return say + ' ' + (say === '1' ? name.replace(/s$/, '') : name)
}

// ——— It worked a thousand times
// Two people each count one visitor at some moment of the same second. It goes wrong if one starts while
// the other one is between reading and writing.
export const gaps = [0.001, 0.01, 0.1, 1, 10, 100]
export const unlucky = (gap: number, second = 1000) => 1 - (1 - gap / second) ** 2
export const allGood = (p: number, shows: number) => Math.exp(shows * Math.log1p(-p))

// ——— Check, then grab
export type Pair = { look: number; grab: number }
export const visit = (start: number, gap: number): Pair => ({ look: start, grab: start + gap })
// Both have looked before anyone has grabbed.
export const bothGet = (a: Pair, b: Pair) => a.look < b.grab && b.look < a.grab
// Mara comes at any time of these ten seconds. How often does it go wrong?
export function risk(ivo: number, gap: number, span = 10): number {
  const from = Math.max(0, ivo - gap),
    to = Math.min(span, ivo + gap)
  return gap ? (to - from) / span : 0
}

// ——— What belongs to whom?
export type Rooms = { count: boolean; person: boolean; total: boolean }
// `true` means that everybody uses the same one.
export function doors(r: Rooms): string {
  const all = [r.count && 'count', r.person && 'person', r.total && 'total'].filter(Boolean)
  return [
    ...(all.length ? [`${all.join(' = ')} = 0`, ''] : []),
    'def door(visitors):',
    ...(all.length ? [`    global ${all.join(', ')}`] : []),
    '    count = 0',
    '    for person in range(visitors):',
    '        count = count + 1',
    r.total ? '    total = total + count' : '    return count',
  ].join('\n')
}
const crowd = `
import threading
results = {}
def run(name, visitors):
    results[name] = door(visitors)
jobs = [
    threading.Thread(target=run, args=("Ivo", 2)),
    threading.Thread(target=run, args=("Mara", 2)),
]
for job in jobs:
    job.start()
for job in jobs:
    job.join()
`
export function rooms(r: Rooms) {
  const o = explore(
    build(doors(r) + crowd + (r.total ? 'print(total)' : 'print(results["Ivo"] + results["Mara"])')),
    {},
    { most: 60000 },
  )
  const good = o.outcomes.find((x) => x.text === '4')?.count ?? 0n
  return {
    orders: o.total ?? 0n,
    right: o.total ? Number((good * 1000000n) / o.total) / 10000 : 0,
    ends: o.outcomes.map((x) => x.text).sort(),
  }
}

// ——— Every possible show
export type Spot = {
  // How many moves each of the two has made
  at: [number, number]
  text: string
  end?: 'good' | 'bad'
  from: number
  by: number
}
export type Map = { spots: Spot[]; ways: { from: number; to: number; by: number }[]; names: string[] }
export const plays = {
  doors: {
    name: 'Two doors',
    good: /^2$/,
    code: (safe: boolean) => `visitors = 0

def door():
    global visitors
${
  safe
    ? `    with crown:
        seen = visitors
        visitors = seen + 1`
    : `    seen = visitors
    visitors = seen + 1`
}`,
    jobs: ['door', 'door'],
    end: 'print(visitors)',
  },
  seat: {
    name: 'One free seat',
    good: /^1$/,
    code: (safe: boolean) => `free = True
sitting = []

def sit(name):
    global free
${
  safe
    ? `    with crown:
        if free:
            free = False
            sitting.append(name)`
    : `    if free:
        free = False
        sitting.append(name)`
}`,
    jobs: ['sit', 'sit'],
    end: 'print(len(sitting))',
  },
  coins: {
    name: 'Moving a coin',
    good: /^10$/,
    code: (safe: boolean) => `fox, king = 5, 5

def move_coin():
    global fox, king
${
  safe
    ? `    with crown:
        fox -= 1
        king += 1

def count_all():
    with crown:
        print(fox + king)`
    : `    fox -= 1
    king += 1

def count_all():
    print(fox + king)`
}`,
    jobs: ['move_coin', 'count_all'],
    end: '',
  },
} as const
export type Play = keyof typeof plays
export const text = (k: Play, safe: boolean) => plays[k].code(safe)
export function worlds(k: Play, safe: boolean): Map {
  const p = plays[k],
    start = p.jobs
      .map(
        (j, i) =>
          `t${i} = threading.Thread(target=${j}, name="${['Ivo', 'Mara'][i]}"${j === 'sit' ? `, args=("${['Ivo', 'Mara'][i]}",)` : ''})`,
      )
      .join('\n')
  const program = build(
    `import threading\ncrown = threading.Lock()\n${text(k, safe)}\n${start}\nt0.start()\nt1.start()\nt0.join()\nt1.join()\n${p.end}`,
  )
  const spots: Spot[] = [],
    ways: Map['ways'] = [],
    known = new globalThis.Map<string, number>(),
    line: World[] = []
  const add = (w: World, at: [number, number], from: number, by: number) => {
    const key = sign(w),
      old = known.get(key)
    if (old !== undefined) return old
    const i = spots.length,
      done = !w.threads.some((t) => ready(w, t)),
      e = done ? ending(w) : undefined
    spots.push({
      at,
      text: e?.text ?? '',
      end: e && (e.kind === 'end' && p.good.test(e.text) ? 'good' : 'bad'),
      from,
      by,
    })
    known.set(key, i)
    line[i] = w
    return i
  }
  const first = boot(program, { loose: true })
  first._said = null
  // The main thread starts both before anything is drawn.
  while (first.threads.length < 3 || ready(first, first.threads[0])) step(first, first.threads[0])
  add(first, [0, 0], -1, -1)
  for (let i = 0; i < spots.length && i < 400; i++) {
    const w = line[i]
    for (const t of w.threads) {
      if (!ready(w, t)) continue
      const next = copy(w),
        who = Math.max(0, t.id - 1),
        at = [...spots[i].at] as [number, number]
      step(next, next.threads[t.id])
      if (t.id) at[who]++
      // Once both have gone home, the main thread sums up on its own.
      while (next.threads.every((o) => o.id === 0 || o.state === 'done') && ready(next, next.threads[0]))
        step(next, next.threads[0])
      const to = add(next, at, i, who)
      if (!ways.some((x) => x.from === i && x.to === to)) ways.push({ from: i, to, by: who })
    }
  }
  return { spots, ways, names: first.threads.slice(1).map(called) }
}
// The first way that leads to a spot, as a list of spots
export function wayTo(m: Map, i: number): number[] {
  const list: number[] = []
  for (let k = i; k >= 0; k = m.spots[k].from) list.unshift(k)
  return list
}
