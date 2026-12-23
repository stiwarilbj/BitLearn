import { dice } from './goal.ts'
import type { Evict, Shape, Sort, Way } from './model.ts'

// Every sort writes down its comparisons and moves, so two of them can be compared fairly.
export type Move = { look?: [number, number]; list?: number[]; done?: number[] }
export function sortSteps(kind: Sort, start: number[]): Move[] {
  const a = [...start],
    out: Move[] = []
  const less = (i: number, j: number) => {
    out.push({ look: [i, j] })
    return a[i] < a[j]
  }
  const swap = (i: number, j: number) => {
    ;[a[i], a[j]] = [a[j], a[i]]
    out.push({ look: [i, j], list: [...a] })
  }
  if (kind === 'bubble')
    for (let end = a.length - 1; end > 0; end--) {
      let moved = false
      for (let i = 0; i < end; i++)
        if (less(i + 1, i)) {
          swap(i, i + 1)
          moved = true
        }
      if (!moved) break
    }
  if (kind === 'insertion')
    for (let i = 1; i < a.length; i++) for (let j = i; j > 0 && less(j, j - 1); j--) swap(j, j - 1)
  if (kind === 'selection')
    for (let i = 0; i < a.length - 1; i++) {
      let low = i
      for (let j = i + 1; j < a.length; j++) if (less(j, low)) low = j
      if (low !== i) swap(i, low)
    }
  if (kind === 'heap') {
    const sink = (i: number, n: number) => {
      for (;;) {
        let top = i
        if (2 * i + 1 < n && less(top, 2 * i + 1)) top = 2 * i + 1
        if (2 * i + 2 < n && less(top, 2 * i + 2)) top = 2 * i + 2
        if (top === i) return
        swap(i, top)
        i = top
      }
    }
    for (let i = a.length >> 1; i-- > 0;) sink(i, a.length)
    for (let n = a.length - 1; n > 0; n--) {
      swap(0, n)
      sink(0, n)
    }
  }
  if (kind === 'quick') {
    // The last value of each part is its pivot.
    const part = (low: number, high: number) => {
      if (low >= high) return
      let at = low
      for (let i = low; i < high; i++)
        if (less(i, high)) {
          if (i !== at) swap(i, at)
          at++
        }
      if (at !== high) swap(at, high)
      part(low, at - 1)
      part(at + 1, high)
    }
    part(0, a.length - 1)
  }
  if (kind === 'merge') {
    const part = (low: number, high: number) => {
      if (high - low < 2) return
      const mid = (low + high) >> 1
      part(low, mid)
      part(mid, high)
      const mixed: number[] = []
      let i = low,
        j = mid
      while (i < mid && j < high) mixed.push(less(j, i) ? a[j++] : a[i++])
      mixed.push(...a.slice(i, mid), ...a.slice(j, high))
      mixed.forEach((v, k) => {
        a[low + k] = v
        out.push({ look: [low + k, low + k], list: [...a] })
      })
    }
    part(0, a.length)
  }
  return out
}
export function bars(n: number, shape: Shape, seed = 1) {
  const roll = dice(seed * 97),
    a = Array.from({ length: n }, (_, i) => i + 1)
  if (shape === 'backward') return a.reverse()
  if (shape === 'few') return a.map(() => (1 + Math.floor(roll() * 4)) * Math.ceil(n / 4))
  if (shape === 'mixed')
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(roll() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
  if (shape === 'nearly')
    for (let k = 0; k < Math.ceil(n / 8); k++) {
      const i = Math.floor(roll() * (n - 2))
      ;[a[i], a[i + 2]] = [a[i + 2], a[i]]
    }
  return a
}

export const wide = 15,
  high = 11
// Maps: # is a wall, ~ is mud, S the start and G the goal.
export const maps = [
  [
    '...............',
    '...............',
    '........#......',
    '........#......',
    '........#......',
    '..S.....#...G..',
    '........#......',
    '........#......',
    '........#......',
    '...............',
    '...............',
  ],
  [
    '...............',
    '......~~~......',
    '......~~~......',
    '......~~~......',
    '......~~~......',
    '..S...~~~...G..',
    '......~~~......',
    '......~~~......',
    '......~~~......',
    '...............',
    '...............',
  ],
  [
    '.#.....#.......',
    '.#.###.#.#####.',
    '...#...#.#...#.',
    '.###.###.#.#.#.',
    '.#...#...#.#...',
    'S#.###.###.####',
    '.#.#...#.......',
    '.#.#.###.#####.',
    '...#...#.#...#.',
    '.#####.#.#.#.#.',
    '.......#...#..G',
  ],
  [
    '...............',
    '...............',
    '...............',
    '...............',
    '...............',
    '..S.........G..',
    '...............',
    '...............',
    '...............',
    '...............',
    '...............',
  ],
]
export type Walk = { order: number[]; path: number[]; cost: number; frontier: number[][] }
export function search(cells: string[], start: number, goal: number, way: Way): Walk {
  const from = new Map<number, number>([[start, -1]]),
    cost = new Map<number, number>([[start, 0]]),
    shut = new Set<number>(),
    order: number[] = [],
    frontier: number[][] = []
  let open = [start]
  const guess = (i: number) =>
    Math.abs((i % wide) - (goal % wide)) + Math.abs(Math.floor(i / wide) - Math.floor(goal / wide))
  const rank = (i: number) => cost.get(i)! + (way === 'astar' ? guess(i) : 0)
  while (open.length) {
    let k = 0
    if (way === 'dfs') k = open.length - 1
    // Among equal places, A* prefers the one closest to the goal.
    else if (way !== 'bfs')
      open.forEach((c, i) => {
        const d = rank(c) - rank(open[k])
        if (d < 0 || (d === 0 && way === 'astar' && guess(c) < guess(open[k]))) k = i
      })
    const at = open.splice(k, 1)[0]
    if (shut.has(at)) continue
    shut.add(at)
    order.push(at)
    frontier.push([...open])
    if (at === goal) break
    const [x, y] = [at % wide, Math.floor(at / wide)]
    for (const [dx, dy] of [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ]) {
      const [nx, ny] = [x + dx, y + dy],
        next = ny * wide + nx
      if (nx < 0 || ny < 0 || nx >= wide || ny >= high || cells[next] === '#' || shut.has(next)) continue
      const price = cost.get(at)! + (cells[next] === '~' ? 5 : 1)
      const known = cost.has(next)
      if (way === 'bfs' && known) continue
      if (way !== 'bfs' && way !== 'dfs' && known && price >= cost.get(next)!) continue
      cost.set(next, price)
      from.set(next, at)
      open.push(next)
    }
  }
  const path: number[] = []
  if (shut.has(goal)) for (let i = goal; i >= 0; i = from.get(i)!) path.unshift(i)
  return {
    order,
    path,
    frontier,
    cost: path.slice(1).reduce((s, i) => s + (cells[i] === '~' ? 5 : 1), 0),
  }
}

// Search trees, kept as plain objects so that every change makes a new one.
export type Node = { key: number; left?: Node; right?: Node }
export const height = (n?: Node): number => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0)
export const keysOf = (n?: Node): number[] => (n ? [...keysOf(n.left), n.key, ...keysOf(n.right)] : [])
const lift = (n: Node, side: 'left' | 'right'): Node => {
  const other = side === 'left' ? 'right' : 'left',
    child = n[side]!
  return { ...child, [other]: { ...n, [side]: child[other] } }
}
function balance(n: Node): Node {
  const lean = height(n.left) - height(n.right)
  if (lean > 1) {
    const l = n.left!
    return lift(height(l.left) < height(l.right) ? { ...n, left: lift(l, 'right') } : n, 'left')
  }
  if (lean < -1) {
    const r = n.right!
    return lift(height(r.right) < height(r.left) ? { ...n, right: lift(r, 'left') } : n, 'right')
  }
  return n
}
export function insert(n: Node | undefined, key: number, even: boolean): Node {
  if (!n) return { key }
  if (key === n.key) return n
  const next =
    key < n.key ? { ...n, left: insert(n.left, key, even) } : { ...n, right: insert(n.right, key, even) }
  return even ? balance(next) : next
}
export function remove(n: Node | undefined, key: number, even: boolean): Node | undefined {
  if (!n) return
  let next: Node
  if (key < n.key) next = { ...n, left: remove(n.left, key, even) }
  else if (key > n.key) next = { ...n, right: remove(n.right, key, even) }
  else if (!n.left || !n.right) return n.left ?? n.right
  else {
    let low = n.right
    while (low.left) low = low.left
    next = { key: low.key, left: n.left, right: remove(n.right, low.key, even) }
  }
  return even ? balance(next) : next
}
export function trail(n: Node | undefined, key: number) {
  const out: number[] = []
  while (n) {
    out.push(n.key)
    if (key === n.key) break
    n = key < n.key ? n.left : n.right
  }
  return out
}
// A heap with the smallest value on top. Each entry is one state of the list.
export function heapPush(list: number[], key: number) {
  const a = [...list, key],
    out = [[...a]]
  for (let i = a.length - 1; i > 0 && a[(i - 1) >> 1] > a[i]; i = (i - 1) >> 1) {
    ;[a[i], a[(i - 1) >> 1]] = [a[(i - 1) >> 1], a[i]]
    out.push([...a])
  }
  return out
}
export function heapPop(list: number[]) {
  const a = [...list],
    last = a.pop()!
  if (!a.length) return [[]]
  a[0] = last
  const out = [[...a]]
  for (let i = 0; ;) {
    let low = i
    for (const c of [2 * i + 1, 2 * i + 2]) if (c < a.length && a[c] < a[low]) low = c
    if (low === i) return out
    ;[a[i], a[low]] = [a[low], a[i]]
    out.push([...a])
    i = low
  }
}

export const hashes = {
  length: (s: string) => s.length,
  letter: (s: string) => s.toLowerCase().charCodeAt(0) - 97,
  good: (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7),
}

// A recursion written as a tree of calls. Saved answers become leaves.
export type Call = { n: number; value: number; kids: Call[]; saved?: boolean; order: number }
export function unfold(kind: 'fib' | 'stairs' | 'coins', n: number, memo: boolean) {
  const known = new Map<number, number>(),
    steps = kind === 'coins' ? [1, 3, 4] : [1, 2]
  let order = 0
  const go = (k: number): Call => {
    const call: Call = { n: k, value: 0, kids: [], order: order++ }
    if (memo && known.has(k)) return { ...call, value: known.get(k)!, saved: true }
    if (kind === 'fib' && k < 2) call.value = k
    else if (kind === 'stairs' && k < 2) call.value = 1
    else if (kind === 'coins' && !k) call.value = 0
    else {
      call.kids = steps.filter((s) => s <= k).map((s) => go(k - s))
      const v = call.kids.map((c) => c.value)
      call.value = kind === 'coins' ? 1 + Math.min(...v) : v.reduce((a, b) => a + b, 0)
      // Smaller answers were stored on the way, the smallest ones come for free.
    }
    known.set(k, call.value)
    return call
  }
  const root = go(n)
  return { root, calls: order }
}

export const clash = (rows: number[], a: number, b: number) =>
  rows[a] === rows[b] || Math.abs(rows[a] - rows[b]) === Math.abs(a - b)
// Row by row, every try of the search: a queen placed, or a step back.
export function queens(n: number) {
  const out: { rows: number[]; bad?: number }[] = []
  const rows: number[] = []
  const go = (r: number): boolean => {
    if (r === n) return true
    for (let c = 0; c < n; c++) {
      rows[r] = c
      const bad = rows.findIndex((_, i) => i < r && clash(rows, i, r))
      out.push({ rows: rows.slice(0, r + 1), bad: bad < 0 ? undefined : bad })
      if (bad < 0 && go(r + 1)) return true
      rows.length = r
    }
    return false
  }
  go(0)
  return out
}

// Paging, one entry for every request.
export type Fault = {
  page: number
  frames: (number | undefined)[]
  hit: boolean
  out?: number
  slot: number
  used: boolean[]
  hand: number
}
export function pages(refs: number[], frames: number, policy: Evict): Fault[] {
  const slots: (number | undefined)[] = Array(frames).fill(undefined),
    came = Array(frames).fill(0) as number[],
    last = Array(frames).fill(0) as number[],
    used = Array(frames).fill(false) as boolean[]
  let hand = 0
  return refs.map((page, t) => {
    let slot = slots.indexOf(page)
    const hit = slot >= 0
    let out: number | undefined
    if (!hit) {
      slot = slots.indexOf(undefined)
      if (slot < 0) {
        const least = (v: number[]) => v.indexOf(Math.min(...v))
        if (policy === 'fifo') slot = least(came)
        else if (policy === 'lru') slot = least(last)
        else if (policy === 'best') {
          const next = slots.map((p) => {
            const k = refs.indexOf(p!, t + 1)
            return k < 0 ? 1e9 : k
          })
          slot = next.indexOf(Math.max(...next))
        } else {
          while (used[hand]) {
            used[hand] = false
            hand = (hand + 1) % frames
          }
          slot = hand
        }
        out = slots[slot]
      }
      if (policy === 'clock') hand = (slot + 1) % frames
      slots[slot] = page
      came[slot] = t
    }
    last[slot] = t
    used[slot] = true
    return { page, frames: [...slots], hit, out, slot, used: [...used], hand }
  })
}
