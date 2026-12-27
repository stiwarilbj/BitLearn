// The numbers behind the simulators of “Thirty-Two at the Same Word”

// ——— Eight people, one voice: every call changes all eight numbers.
export const calls: { say: string; code: string; go: (v: number) => number }[] = [
  { say: '+ 1', code: 'a = a + 1', go: (v) => v + 1 },
  { say: '+ 5', code: 'a = a + 5', go: (v) => v + 5 },
  { say: '× 2', code: 'a = a * 2', go: (v) => v * 2 },
  { say: '× 4', code: 'a = a * 4', go: (v) => v * 4 },
  { say: '÷ 4', code: 'a = a / 4', go: (v) => Math.floor(v / 4) },
  { say: 'rest of ÷ 4', code: 'a = a % 4', go: (v) => v % 4 },
]
export const start = [0, 1, 2, 3, 4, 5, 6, 7]
export const heard = (list: number[]) => start.map((v) => list.reduce((a, c) => calls[c].go(a), v))
export const wishes: { row: number[]; par: number }[] = [
  { row: [1, 3, 5, 7, 9, 11, 13, 15], par: 2 },
  { row: [0, 2, 4, 6, 0, 2, 4, 6], par: 2 },
  { row: [5, 5, 5, 5, 9, 9, 9, 9], par: 3 },
]
export const same = (a: number[], b: number[]) => a.every((v, i) => v === b[i])

// ——— Two crews, two colors: whoever has another color waits while the caller speaks to the rest.
export const colorCalls = { all: 2, red: 5, blue: 5 }
export const mixed = 'rbrrbrbb brbbrbrr'.replace(' ', '').split('') as ('r' | 'b')[]
export function crewCalls(crew: ('r' | 'b')[]) {
  const red = crew.flatMap((c, i) => (c === 'r' ? [i] : [])),
    blue = crew.flatMap((c, i) => (c === 'b' ? [i] : []))
  const n = colorCalls.all + (red.length ? colorCalls.red : 0) + (blue.length ? colorCalls.blue : 0),
    work = 8 * colorCalls.all + red.length * colorCalls.red + blue.length * colorCalls.blue
  return { red, blue, calls: n, busy: work / (8 * n) }
}

// ——— How many rounds does each stone of the famous picture need?
export const board = { wide: 64, high: 32, limit: 64 }
export const views: { name: string; at: [number, number, number] }[] = [
  // the middle and the width of the part that’s drawn
  { name: 'The whole picture', at: [-0.6, 0, 3.6] },
  { name: 'Along the edge', at: [-0.745, 0.12, 0.09] },
  { name: 'Far outside', at: [-3.2, 1.6, 1.2] },
]
export function rounds(cx: number, cy: number, limit = board.limit) {
  let x = 0,
    y = 0,
    n = 0
  while (n < limit && x * x + y * y < 4) {
    const next = x * x - y * y + cx
    y = 2 * x * y + cy
    x = next
    n++
  }
  return n
}
export function heights(view: number, wide = board.wide, high = board.high) {
  const [mx, my, w] = views[view].at,
    s = w / wide
  return Array.from({ length: wide * high }, (_, i) =>
    rounds(mx + ((i % wide) - wide / 2 + 0.5) * s, my + (Math.floor(i / wide) - high / 2 + 0.5) * s),
  )
}
// Cut the picture into crews of w by h, and see how long each crew takes.
export function shifts(work: number[], w: number, h: number, wide = board.wide) {
  const high = work.length / wide,
    crews: number[][] = []
  for (let y = 0; y < high; y += h)
    for (let x = 0; x < wide; x += w) {
      const crew: number[] = []
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) crew.push(work[(y + j) * wide + x + i])
      crews.push(crew)
    }
  return { crews, ...tally(crews) }
}
export function tally(crews: number[][]) {
  const beats = crews.reduce((n, c) => n + Math.max(...c), 0),
    done = crews.reduce((n, c) => n + c.reduce((a, b) => a + b, 0), 0),
    seats = crews.reduce((n, c) => n + Math.max(...c) * c.length, 0)
  return { beats, busy: done / seats }
}

// ——— An if with too much in it: which lines can go in front of it, and which behind it?
export type Spot = 'in' | 'before' | 'after'
export const chores = [
  {
    key: 'measure',
    say: 'Measuring',
    code: 'size = measure(i);',
    beats: 4,
    needs: [] as string[],
    both: true,
  },
  {
    key: 'glue',
    say: 'Mixing glue',
    code: 'mix_glue(size);',
    beats: 12,
    needs: ['measure'],
    both: true,
  },
  { key: 'lay', say: 'Laying', code: '', beats: 3, needs: ['glue'], both: false },
  { key: 'press', say: 'Pressing', code: 'press(i);', beats: 8, needs: ['lay'], both: true },
] as const
export function branchPlan(spots: Record<string, Spot>) {
  const where = (k: string) => (k === 'lay' ? 'in' : spots[k]),
    rank = { before: 0, in: 1, after: 2 }
  // A line may only stand behind everything that it needs.
  const wrong = chores.filter((c) => c.needs.some((n) => rank[where(n)] > rank[where(c.key)]))
  const beats = chores.reduce((n, c) => n + c.beats * (where(c.key) === 'in' ? 2 : 1), 0),
    both = chores.reduce((n, c) => n + (where(c.key) === 'in' ? 0 : c.beats), 0)
  return { wrong: wrong.map((c) => c.key), right: !wrong.length, beats, together: both / beats }
}

// ——— The crews of a processor: so and so many numbers per command
export function vectors(n: number, wide: number, mask: boolean) {
  const full = Math.floor(n / wide),
    rest = n - full * wide,
    steps: number[] = [...Array(full).fill(wide), ...(mask && rest ? [rest] : Array(rest).fill(1))]
  return { steps, count: steps.length, rest, times: n / steps.length }
}

// ——— While one crew waits for its stones, the caller speaks to the next one.
export type Bar = { from: number; to: number; say: string; kind?: 'wait' | 'done' | 'hot' }
export function callerDay(crews: number, work: number, wait: number, end = 72) {
  const rows: Bar[][] = Array.from({ length: crews }, () => []),
    free = Array(crews).fill(0) as number[]
  let now = 0,
    busy = 0
  while (now < end) {
    // the crew that has been ready for the longest time
    let k = 0
    for (let i = 1; i < crews; i++) if (free[i] < free[k]) k = i
    const from = Math.max(now, free[k])
    if (from >= end) break
    const to = from + work
    rows[k].push({ from, to: Math.min(to, end), say: '' })
    busy += Math.min(to, end) - from
    if (to < end) rows[k].push({ from: to, to: Math.min(to + wait, end), say: '', kind: 'wait' })
    free[k] = to + wait
    now = to
  }
  // In the long run, a round takes as long as a crew’s own work and wait, or the work of all crews.
  const share = Math.min(1, (crews * work) / (work + wait))
  return { rows, busy, share }
}

// ——— What fits in one room of an H100: seats, rooms, pockets and the shelf
export const room = { crews: 64, blocks: 32, pockets: 65536, shelf: 228 }
export function fits(pockets: number, size: number, shelf: number) {
  const crews = Math.ceil(size / 32)
  const by = {
    seats: Math.floor(room.crews / crews),
    rooms: room.blocks,
    pockets: Math.floor(room.pockets / (pockets * size)),
    shelf: shelf ? Math.floor(room.shelf / shelf) : 999,
  }
  const blocks = Math.min(by.seats, by.rooms, by.pockets, by.shelf),
    tight = (['pockets', 'shelf', 'rooms', 'seats'] as const).find((k) => by[k] === blocks)!
  return {
    by,
    blocks,
    crews: blocks * crews,
    tight,
    used: {
      pockets: (blocks * pockets * size) / room.pockets,
      shelf: (blocks * shelf) / room.shelf,
      seats: (blocks * crews) / room.crews,
      rooms: blocks / room.blocks,
    },
  }
}

// ——— 64 stones with more or less work, for eight crews of eight
export const jobs: { name: string; work: number[] }[] = [
  { name: 'A few hard ones', work: Array.from({ length: 64 }, (_, i) => ((i * 37) % 64 < 8 ? 24 : 3)) },
  {
    name: 'All kinds',
    work: Array.from({ length: 64 }, (_, i) => 2 + ((i * 37) % 64) / 3).map(Math.round),
  },
  { name: 'All alike', work: Array(64).fill(8) as number[] },
]
export type Plan = 'come' | 'sort' | 'refill'
export function shiftPlan(job: number, plan: Plan) {
  const work = [...jobs[job].work]
  if (plan === 'refill') {
    // Whoever is done takes the next stone at once.
    const seats = Array.from({ length: 64 }, () => 0),
      lists: number[][] = Array.from({ length: 8 }, () => [])
    for (const w of work) {
      const at = seats.slice(0, 8).indexOf(Math.min(...seats.slice(0, 8)))
      seats[at] += w
      lists[at].push(w)
    }
    const beats = Math.max(...seats.slice(0, 8))
    return { lists, crews: [], beats, busy: work.reduce((a, b) => a + b, 0) / (8 * beats) }
  }
  if (plan === 'sort') work.sort((a, b) => a - b)
  const crews = Array.from({ length: 8 }, (_, k) => work.slice(k * 8, k * 8 + 8))
  return { lists: [], crews, ...tally(crews) }
}
