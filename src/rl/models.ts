// Seeded reward tapes make comparisons reproducible when a single control changes.
function random(seed: number) {
  let x = seed
  return () => {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0
    return x / 4294967296
  }
}
const best = (scores: number[]) => scores.indexOf(Math.max(...scores))
export const arrows = ['↑', '→', '↓', '←']
export const landing = (cell: number, d: number, w = 5, h = 4) => {
  const row = Math.floor(cell / w),
    col = cell % w
  return (
    cell + [-Number(row > 0) * w, Number(col < w - 1), Number(row < h - 1) * w, -Number(col > 0)][d]
  )
}
export const pits = [7, 12]
export function drive(actions: number[], discount: number) {
  let cell = 15
  const trail = [cell],
    rewards: number[] = []
  for (const action of actions) {
    cell = landing(cell, action)
    trail.push(cell)
    rewards.push(cell === 4 ? 9 : pits.includes(cell) ? -6 : -1)
    if (cell === 4 || pits.includes(cell)) break
  }
  return {
    cell,
    trail,
    rewards,
    done: cell === 4 || pits.includes(cell),
    total: rewards.reduce((s, v, i) => s + v * discount ** i, 0),
  }
}
export function bandit(rule: string, n: number, epsilon: number, seed: number, drift: boolean) {
  const choose = random(seed),
    streams = [0, 1, 2].map((i) => random(seed * 301 + i * 1957 + 167))
  const counts = [0, 0, 0],
    means = [0, 0, 0],
    history: number[] = [],
    regrets = [0]
  let wins = 0
  for (let t = 0; t < n; t++) {
    const rates = drift && t >= 60 ? [0.8, 0.55, 0.25] : [0.35, 0.55, 0.75]
    const explore = choose(),
      any = Math.floor(choose() * 3)
    const arm =
      t < 3
        ? t
        : rule === 'UCB'
          ? best(means.map((v, i) => v + Math.sqrt((2 * Math.log(t)) / counts[i])))
          : rule === 'Explore' && explore < epsilon
            ? any
            : best(means)
    history.push(arm)
    const r = Number(streams[arm]() < rates[arm])
    wins += r
    means[arm] += (r - means[arm]) / ++counts[arm]
    regrets.push(regrets[t] + Math.max(...rates) - rates[arm])
  }
  return { counts, means, history, regrets, wins }
}
export function forecast(slip: number, prize: number, gamma: number) {
  const forward = (1 - slip) * (-1 + gamma * prize),
    fall = -6 * slip
  return { forward, fall, bridge: forward + fall, detour: -1 + gamma * 3 }
}
export function planner(walls: number[], rounds: number, slip: number, gamma: number) {
  let v = Array<number>(20).fill(0),
    policy = Array<number>(20).fill(-1)
  const fixed = (i: number) => i === 4 || pits.includes(i) || walls.includes(i)
  function move(i: number, a: number) {
    let j = landing(i, a)
    if (walls.includes(j)) j = i
    return j === 4 ? 9 : pits.includes(j) ? -6 : -1 + gamma * v[j]
  }
  for (let t = 0; t < rounds; t++) {
    v = v.map((_, i) => {
      if (fixed(i)) return 0
      const scores = arrows.map(
        (_, a) => (1 - slip) * move(i, a) + (slip / 2) * (move(i, (a + 1) % 4) + move(i, (a + 3) % 4)),
      )
      policy[i] = best(scores)
      return scores[policy[i]]
    })
  }
  const path = [15]
  while (rounds && path.length <= 20) {
    const i = path.at(-1)!,
      to = landing(i, policy[i])
    if (walls.includes(to) || path.includes(to)) break
    path.push(to)
    if (fixed(to)) break
  }
  return { v, policy, path }
}
export function credit(rewards: number[], n: number, gamma: number, terminal: boolean, tail: number) {
  const earned = rewards.slice(0, n).map((v, i) => v * gamma ** i)
  const boot = n === rewards.length && terminal ? 0 : tail * gamma ** n
  return { earned, boot, total: earned.reduce((s, v) => s + v, boot) }
}
// On the cliff a fall resets position and keeps the same episode running.
export function train(sarsa: boolean, episodes: number, epsilon: number, seed: number) {
  const rng = random(seed),
    q = Array.from({ length: 28 }, () => [0, 0, 0, 0]),
    returns: number[] = []
  const choose = (i: number) => (rng() < epsilon ? Math.floor(4 * rng()) : best(q[i]))
  let falls = 0,
    finished = 0
  for (let t = 0; t < episodes; t++) {
    let i = 21,
      a = choose(i),
      sum = 0
    for (let step = 0; step < 150; step++) {
      let j = landing(i, a, 7)
      const fall = j > 21 && j < 27
      if (fall) {
        j = 21
        falls++
      }
      const reward = fall ? -50 : -1
      sum += reward
      const b = sarsa ? choose(j) : 0
      const target = reward + (j === 27 ? 0 : 0.95 * (sarsa ? q[j][b] : Math.max(...q[j])))
      q[i][a] += 0.25 * (target - q[i][a])
      if (j === 27) {
        finished++
        break
      }
      i = j
      a = sarsa ? b : choose(j)
    }
    returns.push(sum)
  }
  const path = [21]
  while (path.length <= 28) {
    const i = path.at(-1)!,
      j = landing(i, best(q[i]), 7)
    if (path.includes(j)) break
    path.push(j)
    if (j > 21) break
  }
  return { path, returns, falls, finished, q }
}
export function network(x: number, y: number, weights: number[], bias: number) {
  const raw = x * weights[0] + y * weights[1] + bias
  return { raw, out: Math.max(0, raw) }
}
export function learn(x: number, y: number, weights: number[], bias: number, target: number) {
  const { raw, out } = network(x, y, weights, bias)
  const delta = raw > 0 ? 0.1 * (target - out) : 0
  return { weights: [weights[0] + delta * x, weights[1] + delta * y], bias: bias + delta }
}
export function replay(online: number[], frozen: number[], double: boolean) {
  const action = best(double ? online : frozen)
  return { action, value: frozen[action], target: -1 + 0.8 * frozen[action] }
}
export function objective(ratio: number, adv: number, clip: number) {
  const raw = ratio * adv,
    bounded = Math.max(1 - clip, Math.min(1 + clip, ratio)) * adv
  return { raw, bounded, score: Math.min(raw, bounded) }
}
export function audit(logged: number, target: number, outcomes: number[]) {
  const weights = outcomes.map((_, i) => (i === 0 ? target / logged : (1 - target) / (1 - logged)))
  const sum = weights.reduce((a, b) => a + b, 0)
  const total = outcomes.reduce((s, r, i) => s + r * weights[i], 0)
  return {
    weights,
    ips: total / outcomes.length,
    normalized: total / sum,
    ess: sum ** 2 / weights.reduce((s, v) => s + v * v, 0),
  }
}
