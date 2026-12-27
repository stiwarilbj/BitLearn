import { lay, stones } from '../run/gpu/pictures.ts'

// The numbers behind the simulators of “Nobody May Shove”

// ——— Eight people put something on the shelf, and each takes the neighbor’s. Where do they wait?
export type Stop = 'never' | 'before' | 'between' | 'after'
export const arrive = [0, 3, 1, 6, 2, 0, 5, 2],
  handy = [2, 3, 2, 4, 2, 3, 2, 3]
export function table(stop: Stop, haste: number) {
  const take = 2,
    come = arrive.map((t) => Math.round((t * haste) / 2)),
    all = (t: number[]) => Math.max(...t),
    begin = stop === 'before' ? come.map(() => all(come)) : come,
    down = begin.map((t, i) => t + handy[i]),
    go = stop === 'between' ? down.map(() => all(down)) : down,
    end = go.map((t) => t + take),
    rows = come.map((c, i) => {
      const bars: { from: number; to: number; say: string; kind?: 'wait' | 'bad' | 'hot' | 'done' }[] =
        []
      if (begin[i] > c) bars.push({ from: c, to: begin[i], say: '', kind: 'wait' })
      bars.push({ from: begin[i], to: down[i], say: 'put' })
      if (go[i] > down[i]) bars.push({ from: down[i], to: go[i], say: '', kind: 'wait' })
      // The neighbor’s stone has to be there when somebody reaches for it.
      const ok = down[(i + 1) % 8] <= go[i]
      bars.push({ from: go[i], to: end[i], say: 'take', kind: ok ? 'hot' : 'bad' })
      if (stop === 'after' && all(end) > end[i])
        bars.push({ from: end[i], to: all(end), say: '', kind: 'wait' })
      return { ok, bars }
    })
  return { rows, wrong: rows.filter((r) => !r.ok).length, end: all(end) }
}

// ——— A crew counts: everybody reads, adds one and writes, all at the same call
export function count(bowls: number[], atomic: boolean) {
  const n = Math.max(...bowls) + 1,
    seen = Array.from({ length: n }, (_, b) => bowls.filter((x) => x === b).length)
  return {
    // Without an atomic command, all who share a bowl have read the same number.
    bowls: seen.map((k) => (atomic ? k : Math.min(1, k))),
    right: bowls.length,
    total: seen.reduce((s, k) => s + (atomic ? k : Math.min(1, k)), 0),
    beats: atomic ? Math.max(...seen) + 2 : 3,
  }
}

// ——— How many bowls for 65,536 stones? One line at each bowl, and adding up all the bowls at the end
export const crowd = 65536
export function lines(bowls: number) {
  const queue = Math.ceil(crowd / bowls),
    merge = bowls * 32
  return { queue, merge, beats: queue + merge }
}

// ——— Everybody takes the number of the person k places further and adds it to their own.
export const seats = 8
export const listen = (now: number[], k: number) => now.map((v, i) => v + now[(i + k) % now.length])
export const total = (n: number[]) => n.reduce((a, b) => a + b, 0)

// ——— A key for one bowl, and a crew with one caller
export type Lock = 'old' | 'new' | 'atomic' | 'own'
export function keyDay(way: Lock) {
  const people = 4,
    rows: { say: string; on: number[]; kind: 'try' | 'work' | 'free' | 'stuck' }[] = []
  let left = [0, 1, 2, 3]
  if (way === 'own')
    rows.push(
      { say: 'Everybody puts their stone in their own bowl', on: [0, 1, 2, 3], kind: 'work' },
      { say: 'Add the bowl of the neighbor 2 further', on: [0, 1, 2, 3], kind: 'work' },
      { say: 'Add the bowl of the neighbor 1 further', on: [0, 1, 2, 3], kind: 'work' },
    )
  else if (way === 'atomic')
    rows.push({
      say: 'One command: “add 1”. The memory takes them one by one',
      on: [0, 1, 2, 3],
      kind: 'work',
    })
  else
    for (let beat = 0; left.length && rows.length < 16;) {
      const has = left[0],
        rest = left.slice(1)
      rows.push({ say: `Who gets the key? Person ${has} does`, on: left, kind: 'try' })
      beat++
      if (way === 'old' && rest.length) {
        for (let k = 0; k < 3; k++) rows.push({ say: 'The others try again', on: rest, kind: 'try' })
        rows.push({
          say: `Person ${has} would like to go on, but isn’t called`,
          on: [has],
          kind: 'stuck',
        })
        break
      }
      rows.push({ say: `Person ${has} reads, adds and writes`, on: [has], kind: 'work' })
      if (rest.length) rows.push({ say: 'The others try again', on: rest, kind: 'try' })
      rows.push({ say: `Person ${has} gives the key back`, on: [has], kind: 'free' })
      left = rest
    }
  const stuck = way === 'old'
  return { rows, stuck, calls: stuck ? Infinity : rows.length, people }
}

// ——— Blocks that wait for each other, and only a few rooms
export type Need = 'none' | 'next' | 'last'
export function rooms(n: number, need: Need, two: boolean) {
  const blocks = 6,
    work = 3,
    rows = Array.from(
      { length: n },
      () => [] as { from: number; to: number; say: string; kind?: 'bad' | 'hot' }[],
    )
  if (two || need === 'none') {
    const free = Array(n).fill(0) as number[],
      run = (say: string, start: number) => {
        for (let b = 0; b < blocks; b++) {
          const r = free.indexOf(Math.min(...free)),
            from = Math.max(free[r], start)
          rows[r].push({ from, to: from + work, say: say + b, kind: say === 'B' ? 'hot' : undefined })
          free[r] = from + work
        }
        return Math.max(...free)
      }
    const half = run(two ? 'A' : '', 0),
      end = two ? run('B', half) : half
    return { rows, stuck: false, end }
  }
  // Everybody does their first half, keeps the room, and waits for another block.
  const done = new Set<number>(),
    wants = (b: number) => (b === blocks - 1 ? -1 : need === 'next' ? b + 1 : blocks - 1),
    inside: (number | undefined)[] = Array(n).fill(undefined),
    ready = new Map<number, number>()
  let next = 0,
    t = 0,
    left = 0
  while (left < blocks && t < 60) {
    let moved = false
    for (let r = 0; r < n; r++)
      if (inside[r] === undefined && next < blocks) {
        inside[r] = next
        rows[r].push({ from: t, to: t + work, say: String(next) })
        ready.set(next, t + work)
        next++
        moved = true
      }
    t++
    for (const [b, at] of ready) if (at <= t) done.add(b)
    for (let r = 0; r < n; r++) {
      const b = inside[r]
      if (b === undefined || !done.has(b)) {
        if (b !== undefined) moved = true
        continue
      }
      if (wants(b) < 0 || done.has(wants(b))) {
        rows[r][rows[r].length - 1].to = Math.max(rows[r][rows[r].length - 1].to, t)
        inside[r] = undefined
        left++
        moved = true
      }
    }
    if (!moved) {
      for (let r = 0; r < n; r++)
        if (inside[r] !== undefined)
          rows[r].push({ from: t, to: t + 12, say: 'waits forever', kind: 'bad' })
      return { rows, stuck: true, end: t + 12 }
    }
  }
  return { rows, stuck: false, end: t }
}

// ——— Numbers with only four digits: the order of the sum changes the result.
export const parts = [5000, 0.4, 0.4, 300, 0.4, 0.4, 0.4, 20, 0.4, 0.4, 7, 0.4, 0.4, 0.4, 0.4, 0.4]
export const round4 = (v: number) => (v ? Number(v.toPrecision(4)) : 0)
export type Order = 'list' | 'small' | 'pairs' | 'mixed'
export function add(order: Order, seed = 1) {
  const list = [...parts]
  if (order === 'small') list.sort((a, b) => a - b)
  if (order === 'mixed') {
    let x = seed * 7 + 3
    for (let i = list.length - 1; i > 0; i--) {
      x = (x * 1103515245 + 12345) % 2147483648
      const j = x % (i + 1)
      ;[list[i], list[j]] = [list[j], list[i]]
    }
  }
  const rounds: number[][] = [list]
  if (order === 'pairs')
    for (let now = list; now.length > 1;) {
      now = now.flatMap((v, i) => (i % 2 ? [] : [round4(v + (now[i + 1] ?? 0))]))
      rounds.push(now)
    }
  else {
    let sum = 0
    rounds.push(list.map((v) => (sum = round4(sum + v))))
  }
  const last = rounds[rounds.length - 1],
    sum = last[last.length - 1],
    exact = Math.round(parts.reduce((a, b) => a + b, 0) * 10) / 10
  return { rounds, sum, exact, off: Math.abs(sum - exact) }
}

// ——— Count the colors of a wall with 64 by 32 stones.
export const palette = [stones.sea, stones.deep, stones.coral, stones.red, stones.sun, stones.sand]
export type Tally = 'plain' | 'yard' | 'shelf'
export function tally(motif: 'fish' | 'sun' | 'bird', way: Tally, block: number) {
  const wall = lay(motif, 64, 32),
    near = (c: number) => {
      const at = palette.indexOf(c)
      if (at >= 0) return at
      let best = 0,
        gap = Infinity
      palette.forEach((p, k) => {
        const d = [16, 8, 0].reduce((s, b) => s + (((p >> b) & 255) - ((c >> b) & 255)) ** 2, 0)
        if (d < gap) [best, gap] = [k, d]
      })
      return best
    },
    kinds = wall.map(near),
    real = palette.map((_, k) => kinds.filter((x) => x === k).length),
    crews = Array.from({ length: kinds.length / 32 }, (_, i) => kinds.slice(i * 32, i * 32 + 32)),
    lost = palette.map((_, k) => crews.filter((c) => c.includes(k)).length),
    most = Math.max(...real),
    blocks = kinds.length / block
  return {
    kinds,
    real,
    counts: way === 'plain' ? lost : real,
    // In the warehouse, all who want the same bowl stand in one line. On the shelf, each block has its own.
    beats:
      way === 'plain'
        ? 600
        : way === 'yard'
          ? 600 + most
          : Math.round(30 + (most / real.reduce((a, b) => a + b, 0)) * block * 1.5) + 500 + blocks * 6,
  }
}
