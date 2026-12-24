import { bell, dice } from './goal.ts'

// Models of work that is split up, and of the numbers that tell you whether it went well.

// ---- A plan as a graph ----
export type Job = { name: string; min: number }
export type Plan = { jobs: Job[]; links: number[][] }
export const plans: Record<'trip' | 'dinner' | 'release', Plan> = {
  trip: {
    jobs: [
      { name: 'Dates', min: 2 },
      { name: 'Flights', min: 6 },
      { name: 'Hotel', min: 4 },
      { name: 'Visa rules', min: 3 },
      { name: 'Compare', min: 2 },
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  dinner: {
    jobs: [
      { name: 'Shop', min: 6 },
      { name: 'Chop', min: 4 },
      { name: 'Oven on', min: 5 },
      { name: 'Bake', min: 8 },
      { name: 'Set table', min: 3 },
      { name: 'Serve', min: 1 },
    ],
    links: [
      [0, 1],
      [1, 3],
      [2, 3],
      [3, 5],
      [4, 5],
    ],
  },
  release: {
    jobs: [
      { name: 'Read code', min: 3 },
      { name: 'Fix bug', min: 5 },
      { name: 'Write docs', min: 4 },
      { name: 'Run tests', min: 6 },
      { name: 'Ship', min: 1 },
    ],
    links: [
      [0, 1],
      [1, 3],
      [3, 4],
    ],
  },
}
export function toggle(p: Plan, a: number, b: number): Plan {
  const has = p.links.some(([x, y]) => x === a && y === b)
  return {
    ...p,
    links: has ? p.links.filter(([x, y]) => x !== a || y !== b) : [...p.links, [a, b]],
  }
}
// The longest way from each job to the end, or nothing if the plan waits for itself.
export function tails({ jobs, links }: Plan): number[] | undefined {
  const tail: (number | undefined)[] = jobs.map(() => undefined),
    open = new Set<number>()
  const walk = (i: number): number | undefined => {
    if (tail[i] !== undefined) return tail[i]
    if (open.has(i)) return undefined
    open.add(i)
    let most = 0
    for (const [a, b] of links)
      if (a === i) {
        const t = walk(b)
        if (t === undefined) return undefined
        most = Math.max(most, t)
      }
    open.delete(i)
    return (tail[i] = most + jobs[i].min)
  }
  return jobs.every((_, i) => walk(i) !== undefined) ? (tail as number[]) : undefined
}
export type Slot = { job: number; worker: number; from: number; to: number }
export function schedule(p: Plan, workers: number): Slot[] | undefined {
  const tail = tails(p)
  if (!tail) return undefined
  const free = Array<number>(workers).fill(0),
    out: Slot[] = []
  while (out.length < p.jobs.length) {
    // Whichever job can start first goes first. In a tie, the one with the longest way to go.
    const ready = p.jobs
      .map((_, i) => i)
      .filter((i) => !out.some((s) => s.job === i))
      .filter((i) => p.links.every(([a, b]) => b !== i || out.some((s) => s.job === a)))
      .map((job) => ({
        job,
        after: Math.max(
          0,
          ...p.links.filter((l) => l[1] === job).map((l) => out.find((s) => s.job === l[0])!.to),
        ),
      }))
    const worker = free.indexOf(Math.min(...free))
    ready.sort(
      (a, b) =>
        Math.max(a.after, free[worker]) - Math.max(b.after, free[worker]) || tail[b.job] - tail[a.job],
    )
    const { job, after } = ready[0],
      from = Math.max(after, free[worker])
    free[worker] = from + p.jobs[job].min
    out.push({ job, worker, from, to: free[worker] })
  }
  return out
}
export const finish = (s: Slot[]) => Math.max(...s.map((x) => x.to))

// ---- Who talks to whom ----
export const pieces = 12
export type Crew = { size: number; links: number[][] }
export const crews: Record<'solo' | 'chain' | 'lead' | 'all', (n: number) => number[][]> = {
  solo: () => [],
  chain: (n) => Array.from({ length: n - 1 }, (_, i) => [i, i + 1]),
  lead: (n) => Array.from({ length: n - 1 }, (_, i) => [0, i + 1]),
  all: (n) =>
    Array.from({ length: n }, (_, i) =>
      Array.from({ length: n - i - 1 }, (_, k) => [i, i + k + 1]),
    ).flat(),
}
export const join = (c: Crew, a: number, b: number): Crew => {
  const [x, y] = a < b ? [a, b] : [b, a],
    has = c.links.some((l) => l[0] === x && l[1] === y)
  return { ...c, links: has ? c.links.filter((l) => l[0] !== x || l[1] !== y) : [...c.links, [x, y]] }
}
// Made-up but fixed prices: 4 minutes and 1,500 tokens per piece of work, 2,000 tokens to brief an
// agent, and a minute and 400 tokens for each message. Above 12,000 tokens, one agent loses track.
export function work(c: Crew) {
  const far = Array<number>(c.size).fill(-1)
  far[0] = 0
  const line = [0]
  for (const at of line)
    for (const [a, b] of c.links) {
      const next = a === at ? b : b === at ? a : -1
      if (next >= 0 && far[next] < 0) {
        far[next] = far[at] + 1
        line.push(next)
      }
    }
  const team = line.length,
    helpers = team - 1,
    // The first agent does everything alone, or hands it out and puts it together.
    share = helpers ? Math.ceil(pieces / helpers) : pieces
  const talks = c.links.filter(([a]) => far[a] >= 0).length,
    busiest = Math.max(...line.map((i) => c.links.filter((l) => l.includes(i)).length)),
    messages = 2 * talks,
    room = 2000 + 1500 * share + 400 * 2 * busiest
  const tokens = 2000 * team + 1500 * pieces + 400 * messages * (helpers ? 1 : 0) + (helpers ? 3000 : 0)
  // Links beyond the first one per helper are side talk, and they cost time as well.
  const side = Math.max(0, talks - helpers)
  const minutes = 4 * share + 2 * busiest + 2 * Math.max(0, ...far) + side
  return {
    minutes,
    tokens: Math.round(tokens / 100) / 10,
    messages,
    team,
    share,
    alone: c.size - team,
    lost: room > 12000 ? Math.ceil((room - 12000) / 3000) : 0,
    far,
  }
}

// ---- Where the time and the money go ----
export type Bill = {
  turns: number
  cache: boolean
  clock: boolean
  side: boolean
  short: boolean
  small: boolean
}
export type Span = {
  name: string
  kind: 'read' | 'write' | 'tool'
  from: number
  to: number
  row: number
}
// Example prices in dollars for a million tokens, and speeds in tokens per second
export const price = { in: 3, kept: 0.3, out: 15, smallIn: 0.8, smallKept: 0.08, smallOut: 4 }
const speed = { read: 4000, kept: 40000, write: 75, smallWrite: 200 }
export function trace(b: Bill) {
  const spans: Span[] = []
  let at = 0,
    cents = 0,
    context = 4000,
    kept = 0,
    readAll = 0,
    keptAll = 0,
    row = 0,
    before = b.small && b.turns > 1
  for (let n = 1; n <= b.turns; n++) {
    const last = n === b.turns,
      small = b.small && !last,
      // A clock at the top of the prompt changes the first line, so nothing after it can be reused.
      // What one model has read doesn’t help another, so switching starts from nothing as well.
      hit = b.cache && !b.clock && small === before ? kept : 0,
      out = last ? 300 : 90
    const reading = (context - hit) / speed.read + hit / speed.kept,
      writing = out / (small ? speed.smallWrite : speed.write)
    spans.push({ name: 'Read ' + n, kind: 'read', from: at, to: at + reading, row })
    at += reading
    spans.push({
      name: last ? 'Answer' : 'Decide ' + n,
      kind: 'write',
      from: at,
      to: at + writing,
      row: row++,
    })
    at += writing
    cents +=
      ((context - hit) * (small ? price.smallIn : price.in) +
        hit * (small ? price.smallKept : price.kept) +
        out * (small ? price.smallOut : price.out)) /
      10000
    readAll += context
    keptAll += hit
    kept = context
    before = small
    context += out
    if (!last) {
      // Every turn asks two tools, one slower than the other.
      const lens = [1.6, 1]
      const start = at
      lens.forEach((len, i) => {
        const from = b.side ? start : at
        spans.push({ name: i ? 'Prices' : 'Search', kind: 'tool', from, to: from + len, row: row++ })
        at = Math.max(at, from + len)
      })
      context += b.short ? 500 : 3000
    }
  }
  return {
    spans,
    seconds: at,
    cents,
    kept: Math.round((100 * keptAll) / readAll),
    rows: row,
    tokens: readAll,
  }
}

// ---- Is the new version really better? ----
// The range of success rates that fits the result, with 95% confidence (Wilson's formula)
export function between(wins: number, n: number): [number, number] {
  const z = 1.96,
    p = wins / n,
    mid = (p + (z * z) / (2 * n)) / (1 + (z * z) / n),
    half = (z / (1 + (z * z) / n)) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))
  return [Math.max(0, mid - half), Math.min(1, mid + half)]
}
export type Test = { wins: [number, number]; n: number }
export function measure(rates: [number, number], n: number, seed: number): Test {
  const roll = dice(seed * 7919 + n)
  const count = (p: number) => {
    let wins = 0
    for (let i = 0; i < n; i++) if (roll() < p) wins++
    return wins
  }
  return { wins: [count(rates[0]), count(rates[1])], n }
}
export const apart = (t: Test) => {
  const [a, b] = t.wins.map((w) => between(w, t.n))
  return a[1] < b[0] ? 1 : b[1] < a[0] ? -1 : 0
}
// Tasks differ. Some almost always work, others hardly ever, and the average hides that.
export function streaks(rate: number, k: number, spread: number, seed = 3): boolean[][] {
  const roll = dice(seed)
  return Array.from({ length: 40 }, () => {
    const p = Math.min(1, Math.max(0, rate / 100 + (spread / 100) * bell(roll)))
    return Array.from({ length: k }, () => roll() < p)
  })
}
