import { bell, dice, reseed } from './goal.ts'

// A test for something rare, on a thousand people. With several tests, all of them have to be positive.
export function screen(rare: number, catches: number, alarms: number, tests: number) {
  const hit = rare * (catches / 100) ** tests,
    wrong = (1000 - rare) * (alarms / 100) ** tests
  return { hit, wrong, missed: rare - hit, chance: hit + wrong ? (100 * hit) / (hit + wrong) : 0 }
}

// Small networks of causes and effects. `p` holds the chance of a yes for every combination of the
// parents: no/no, no/yes, yes/no, yes/yes.
export type Node = { key: string; name: string; x: number; y: number; up: number[]; p: number[] }
export const nets = {
  lawn: [
    { key: 'cloudy', name: 'Cloudy', x: 180, y: 28, up: [], p: [0.5] },
    { key: 'sprinkler', name: 'Sprinkler', x: 80, y: 108, up: [0], p: [0.5, 0.1] },
    { key: 'rain', name: 'Rain', x: 280, y: 108, up: [0], p: [0.2, 0.8] },
    { key: 'wet', name: 'Wet lawn', x: 180, y: 190, up: [1, 2], p: [0, 0.9, 0.9, 0.99] },
  ],
  alarm: [
    { key: 'burglar', name: 'Burglar', x: 80, y: 28, up: [], p: [0.01] },
    { key: 'quake', name: 'Earthquake', x: 280, y: 28, up: [], p: [0.02] },
    { key: 'alarm', name: 'Alarm', x: 180, y: 108, up: [0, 1], p: [0.001, 0.3, 0.94, 0.95] },
    { key: 'call', name: 'Neighbor calls', x: 90, y: 190, up: [2], p: [0.02, 0.9] },
    { key: 'news', name: 'On the news', x: 290, y: 190, up: [1], p: [0.001, 0.95] },
  ],
  car: [
    { key: 'battery', name: 'Battery empty', x: 80, y: 28, up: [], p: [0.06] },
    { key: 'fuel', name: 'Tank empty', x: 280, y: 28, up: [], p: [0.04] },
    { key: 'dark', name: 'Lights are off', x: 80, y: 118, up: [0], p: [0.02, 0.95] },
    { key: 'dead', name: 'Won’t start', x: 190, y: 190, up: [0, 1], p: [0.02, 0.99, 0.98, 1] },
    { key: 'gauge', name: 'Gauge at zero', x: 300, y: 118, up: [1], p: [0.03, 0.9] },
  ],
} satisfies Record<string, Node[]>
export type NetName = keyof typeof nets
const chance = (net: Node[], world: boolean[], i: number) => {
  const at = net[i].up.reduce((n, u) => n * 2 + +world[u], 0)
  return world[i] ? net[i].p[at] : 1 - net[i].p[at]
}
// The chance of a yes at every node, from all worlds that fit what was seen. A `forced` node was set by
// hand, so its own causes no longer have a say.
export function exact(net: Node[], seen: (boolean | undefined)[], forced: boolean[] = []) {
  const sum = net.map(() => 0)
  let all = 0
  for (let k = 0; k < 2 ** net.length; k++) {
    const world = net.map((_, i) => !!((k >> i) & 1))
    if (world.some((v, i) => seen[i] !== undefined && seen[i] !== v)) continue
    const p = net.reduce((p, _, i) => p * (forced[i] ? 1 : chance(net, world, i)), 1)
    all += p
    world.forEach((v, i) => v && (sum[i] += p))
  }
  return sum.map((s) => s / all)
}
// The same by drawing worlds. Those that don't fit what was seen are thrown away.
export function draw(net: Node[], seen: (boolean | undefined)[], n: number, seed: number) {
  const roll = dice(seed),
    sum = net.map(() => 0)
  let kept = 0
  for (let k = 0; k < n; k++) {
    const world: boolean[] = []
    net.forEach((node, i) => {
      const at = node.up.reduce((n, u) => n * 2 + +world[u], 0)
      world[i] = roll() < node.p[at]
    })
    if (world.some((v, i) => seen[i] !== undefined && seen[i] !== v)) continue
    kept++
    world.forEach((v, i) => v && sum[i]++)
  }
  return { kept, share: sum.map((s) => (kept ? s / kept : 0)) }
}

// A robot in a round hallway with a few doors. It knows the map, but not where it is.
export const hall = 16
export const doors = [0, 2, 3, 7, 12]
export type Lost = {
  belief: number[]
  at: number
  looks: number
  steps: number
  saw?: boolean
  seed: number
}
export const lost = (at = 5): Lost => ({
  belief: Array(hall).fill(1 / hall),
  at,
  looks: 0,
  steps: 0,
  seed: 21,
})
const whole = (b: number[]) => {
  const all = b.reduce((x, y) => x + y, 0)
  return b.map((x) => x / all)
}
export function look(l: Lost, good: number): Lost {
  const roll = dice(l.seed),
    right = roll() < good,
    saw = doors.includes(l.at) === right
  return {
    ...l,
    saw,
    looks: l.looks + 1,
    seed: reseed(l.seed),
    belief: whole(l.belief.map((b, i) => b * (doors.includes(i) === saw ? good : 1 - good))),
  }
}
// With a slippery floor, a step sometimes doesn't happen, and sometimes it's two.
export function step(l: Lost, slip: number): Lost {
  const r = dice(l.seed)(),
    far = r < slip / 2 ? 0 : r < slip ? 2 : 1
  return {
    ...l,
    at: (l.at + far) % hall,
    steps: l.steps + 1,
    saw: undefined,
    seed: reseed(l.seed),
    belief: l.belief.map(
      (_, i) =>
        l.belief[(i + hall - 1) % hall] * (1 - slip) +
        (l.belief[i] * slip) / 2 +
        (l.belief[(i + hall - 2) % hall] * slip) / 2,
    ),
  }
}

// A car on a road, seen by a sensor that shakes. All positions are in meters.
export const ticks = 60
export const road = Array.from({ length: ticks }, (_, t) =>
  Math.round(50 + 26 * Math.sin(t / 9) + 9 * Math.sin(t / 3.7 + 1)),
)
export const measured = (noise: number, seed: number) => {
  const roll = dice(seed)
  return road.map((x) => x + bell(roll) * noise)
}
export const tunnel = [30, 40]
// Guess where it is now, look, and move toward what was measured. With `trust` undefined, the filter
// works out for itself how much a measurement is worth.
export function follow(seen: (number | undefined)[], noise: number, trust?: number) {
  let x = seen[0] ?? 50,
    v = 0,
    // How unsure it is about the place, the speed, and both together
    [a, b, c] = [noise ** 2 + 1, 0, 9]
  const q = 0.9
  return seen.map((z, t) => {
    if (t) {
      x += v
      ;[a, b, c] = [a + 2 * b + c + q / 4, b + c + q / 2, c + q]
    }
    let k = 0
    if (z !== undefined) {
      k = trust ?? a / (a + noise ** 2 + 0.01)
      const h = trust === undefined ? b / (a + noise ** 2 + 0.01) : (trust * trust) / (2 - trust),
        off = z - x
      x += k * off
      if (t) v += h * off
      ;[a, b, c] = [(1 - k) * a, (1 - k) * b, c - (h * b || 0)]
    }
    return { x, k, spread: Math.sqrt(Math.max(a, 0)) }
  })
}
export const error = (a: (number | undefined)[]) => {
  const d = a.flatMap((x, t) => (x === undefined ? [] : [Math.abs(x - road[t])]))
  return d.reduce((s, x) => s + x, 0) / d.length
}

// A robot in a big room with beacons that tell it how far away they are, but not in which direction
export const room = { w: 360, h: 220 }
export const beacons = [
  [40, 36],
  [326, 60],
  [150, 196],
]
export type Dot = [x: number, y: number, turn: number]
export type Swarm = { me: Dot; dots: Dot[]; steps: number; moved: boolean; seed: number }
const anywhere = (roll: () => number): Dot => [roll() * room.w, roll() * room.h, roll() * 2 * Math.PI]
export function swarm(n: number, seed = 8): Swarm {
  const roll = dice(seed)
  return {
    me: [80, 150, -0.35],
    dots: Array.from({ length: n }, () => anywhere(roll)),
    steps: 0,
    moved: false,
    seed: reseed(seed),
  }
}
// Everyone takes the same step. The real robot also keeps away from the walls, and the dots copy its turns.
export function wander(s: Swarm, lights: number, shake: number, fresh: boolean): Swarm {
  const roll = dice(s.seed)
  let [x, y, a] = s.me
  const [ax, ay] = [x + 46 * Math.cos(a), y + 46 * Math.sin(a)]
  const bend = ax < 8 || ax > room.w - 8 || ay < 8 || ay > room.h - 8 ? 0.6 : 0.06
  a += bend
  x += 13 * Math.cos(a)
  y += 13 * Math.sin(a)
  const far = beacons.slice(0, lights).map(([bx, by]) => Math.hypot(x - bx, y - by) + bell(roll) * shake)
  const moved = s.dots.map(([dx, dy, da]): Dot => {
    const t = da + bend + bell(roll) * 0.16,
      l = 13 + bell(roll) * 4
    return [dx + l * Math.cos(t), dy + l * Math.sin(t), t]
  })
  // How well each dot explains what the robot measured
  const wide = Math.max(shake, 11)
  const fit = moved.map(([dx, dy]) =>
    dx < 0 || dy < 0 || dx > room.w || dy > room.h
      ? 0
      : Math.exp(
          -beacons
            .slice(0, lights)
            .reduce((e, [bx, by], i) => e + ((Math.hypot(dx - bx, dy - by) - far[i]) / wide) ** 2, 0) /
            2,
        ) + 1e-30,
  )
  const all = fit.reduce((p, q) => p + q, 0),
    n = moved.length
  let sum = fit[0],
    i = 0
  const first = roll()
  const dots = Array.from({ length: n }, (_, k): Dot => {
    // A few newcomers start anywhere, so the swarm can recover from a big mistake.
    const goal = ((k + first) / n) * all
    while (sum < goal && i < n - 1) sum += fit[++i]
    if (fresh && k % 12 === 0) return anywhere(roll)
    return moved[i]
  })
  return { me: [x, y, a], dots, steps: s.steps + 1, moved: s.moved, seed: reseed(s.seed) }
}
export const carry = (s: Swarm): Swarm => {
  const [x, y, a] = s.me
  return { ...s, moved: true, me: [room.w - x, room.h - y, a + 2] }
}
// The middle of the densest part, how far off it is, and the share of dots near the robot
export function middle(s: Swarm) {
  const near = (d: Dot, e: Dot, r: number) => Math.hypot(d[0] - e[0], d[1] - e[1]) < r
  const some = s.dots.filter((_, i) => i % Math.ceil(s.dots.length / 80) === 0)
  const count = some.map((d) => s.dots.filter((e) => near(d, e, 30)).length)
  const core = some[count.indexOf(Math.max(...count))],
    group = s.dots.filter((e) => near(core, e, 30))
  const x = group.reduce((t, d) => t + d[0], 0) / group.length,
    y = group.reduce((t, d) => t + d[1], 0) / group.length
  return {
    x,
    y,
    off: Math.round(Math.hypot(x - s.me[0], y - s.me[1])),
    share: Math.round((100 * group.length) / s.dots.length),
  }
}
