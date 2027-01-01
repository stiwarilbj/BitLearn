// Distances use cm for the rover and arm. Positive angles turn counterclockwise.
export const rad = (deg: number) => (deg * Math.PI) / 180
export function drive(left: number, right: number, time: number, track = 20) {
  const speed = (left + right) / 2,
    yaw = (right - left) / track,
    angle = time * yaw
  return {
    x: yaw === 0 ? speed * time : (speed * Math.sin(angle)) / yaw,
    y: yaw === 0 ? 0 : (speed * (1 - Math.cos(angle))) / yaw,
    angle,
    speed,
    yaw,
  }
}
export function joints(shoulder: number, elbow: number) {
  const x = 6 * Math.cos(shoulder),
    y = 6 * Math.sin(shoulder)
  return {
    x,
    y,
    tipX: x + 4 * Math.cos(shoulder + elbow),
    tipY: y + 4 * Math.sin(shoulder + elbow),
  }
}
export function solve(x: number, y: number, flip: boolean) {
  const cos = (x * x + y * y - 52) / 48
  if (Math.abs(cos) > 1 + 1e-9) return null
  const elbow = Math.acos(Math.max(-1, Math.min(1, cos))) * (flip ? -1 : 1)
  const shoulder = Math.atan2(y, x) - Math.atan2(4 * Math.sin(elbow), 6 + 4 * Math.cos(elbow))
  return { shoulder, elbow, ...joints(shoulder, elbow) }
}
export function polls(pulse: number, gap: number, phase: number) {
  const points = Array.from({ length: 40 }, (_, i) => ({
    high: i % 10 < pulse,
    read: i % gap === phase,
  }))
  return {
    points,
    hits: [0, 10, 20, 30].filter((i) => points.slice(i, i + 10).some((p) => p.high && p.read))
      .length,
  }
}
export type Ring = {
  slots: (number | null)[]
  head: number
  tail: number
  next: number
  lost: number
  read: number[]
}
export const fresh = (): Ring => ({
  slots: Array(8).fill(null),
  head: 0,
  tail: 0,
  next: 1,
  lost: 0,
  read: [],
})
export function transfer(r: Ring, n: number) {
  const s = { ...r, slots: [...r.slots], read: [...r.read] }
  for (let k = 0; k < Math.abs(n); k++) {
    if (n > 0) {
      const next = (s.head + 1) % 8
      if (next === s.tail) s.lost++
      else {
        s.slots[s.head] = s.next
        s.head = next
      }
      s.next++
    } else if (s.tail !== s.head) {
      s.read.push(s.slots[s.tail]!)
      s.slots[s.tail] = null
      s.tail = (s.tail + 1) % 8
    }
  }
  s.read = s.read.slice(-8)
  return s
}
// A releases at multiples of five, B at multiples of eight. Each deadline equals its period.
export function schedule(fast: number, slow: number, preempt: boolean) {
  const jobs: { kind: number; left: number; end: number }[] = [],
    lane: number[] = [],
    late: number[] = []
  let current: (typeof jobs)[number] | undefined
  for (let t = 0; t < 40; t++) {
    if (t % 5 === 0) jobs.push({ kind: 1, left: fast, end: t + 5 })
    if (t % 8 === 0) jobs.push({ kind: 2, left: slow, end: t + 8 })
    if (!current || !current.left || preempt)
      current = jobs.find((j) => j.left && j.kind === 1) ?? jobs.find((j) => j.left)
    lane.push(current?.kind ?? 0)
    if (current) current.left--
    for (const job of jobs) if (job.end === t + 1 && job.left) late.push(t + 1)
  }
  return { lane, late, load: 100 * (fast / 5 + slow / 8) }
}
// Normalized discrete motor, velocity retains 60% per tick. Command limited to ±3.
export function control(kp: number, ki: number, kd: number, delay: number, guard: boolean) {
  const path = [0],
    effort: number[] = [],
    memory: number[] = []
  let v = 0,
    sum = 0
  for (let t = 0; t < 60; t++) {
    const n = Math.max(0, t - delay),
      err = 10 - path[n]
    const p = kp * err - kd * (path[n] - path[Math.max(0, n - 1)])
    const next = sum + ki * err
    if (!guard || Math.abs(p + next) <= 3 || err * (p + next) < 0) sum = next
    const u = Math.max(-3, Math.min(3, p + sum))
    effort.push(u)
    memory.push(sum)
    v = 0.6 * v + 0.4 * u
    path.push(path[t] + v)
  }
  return { path, effort, memory }
}
// Deterministic observations make filter comparisons repeatable.
export function fuse(q: number, r: number, outlier: boolean, gate: boolean) {
  let estimate = 0,
    variance = 1
  return Array.from({ length: 24 }, (_, i) => {
    const truth = i + 1,
      observed = truth + [1, -2, 0, 1, -1, 0][i % 6] + (outlier && i === 12 ? 14 : 0)
    const prior = estimate + 1.15
    variance += q
    const innovation = observed - prior,
      gain = variance / (variance + r)
    const used = !gate || innovation ** 2 <= 9 * (variance + r)
    estimate = prior + (used ? gain * innovation : 0)
    if (used) variance *= 1 - gain
    return { truth, observed, estimate, gain, variance, used }
  })
}
export const markers = [0, 1, 0, 0, 1, 0, 1, 0, 0, 0]
export const uniform = () => markers.map(() => 0.1)
export function belief(p: number[], action: 'Move' | 'Landmark' | 'Empty', trust: number) {
  if (action === 'Move') return p.map((v, i) => 0.2 * v + 0.8 * p[(i + 9) % 10])
  const likelihood = p.map(
    (v, i) => v * (markers[i] === Number(action === 'Landmark') ? trust : 1 - trust),
  )
  const total = likelihood.reduce((a, b) => a + b)
  return likelihood.map((v) => v / total)
}
// Four-connected, unit-cost A* with Manhattan distance. A zero heuristic gives uniform-cost search.
export function route(blocked: number[], guided: boolean, limit = 60) {
  const dist = Array(60).fill(Infinity),
    prev: number[] = [],
    closed: number[] = [],
    open = [20]
  const h = (n: number) => (guided ? 9 - (n % 10) + Math.abs(3 - Math.floor(n / 10)) : 0)
  dist[20] = 0
  while (open.length && closed.length < limit) {
    open.sort((a, b) => dist[a] + h(a) - dist[b] - h(b) || h(a) - h(b) || a - b)
    const node = open.shift()!
    closed.push(node)
    if (node === 39) {
      const path = [node]
      while (path[0] !== 20) path.unshift(prev[path[0]])
      return { closed, open, path }
    }
    for (const n of [node + 1, node - 1, node + 10, node - 10]) {
      if (
        n < 0 ||
        n >= 60 ||
        Math.abs((n % 10) - (node % 10)) > 1 ||
        blocked.includes(n) ||
        dist[n] <= dist[node] + 1
      )
        continue
      dist[n] = dist[node] + 1
      prev[n] = node
      if (!open.includes(n)) open.push(n)
    }
  }
  return { closed, open, path: [] as number[] }
}
export const missionStart = { energy: 24, legs: 5, scans: 0, detour: false, docked: false }
export const surplus = (s: typeof missionStart) => s.energy - 2 * s.legs - (s.docked ? 0 : 3) - 5
export function mission(s: typeof missionStart, action: string) {
  if (s.docked) return s
  if (action === 'Detour' && !s.detour && s.legs) return { ...s, legs: s.legs + 2, detour: true }
  if (action === 'Survey' && surplus(s) >= 2 && s.legs)
    return { ...s, energy: s.energy - 2, scans: s.scans + 1 }
  if (action === 'Drive' && s.legs && s.energy >= 2)
    return { ...s, energy: s.energy - 2, legs: s.legs - 1 }
  if (action === 'Dock' && !s.legs && s.energy >= 3)
    return { ...s, energy: s.energy - 3, docked: true }
  return s
}
