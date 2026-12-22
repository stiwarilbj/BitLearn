import { nums, sum } from './tools.ts'

export const names = ['A', 'B', 'C']
export const policies = ['FIFO', 'Shortest job', 'Shortest remaining', 'Round robin']
// One CPU, integer release times, positive service, no switch overhead.
// Arrivals at a slice boundary enter before the preempted task.
export function schedule(bursts: number[], arrival: number[], policy: number, quantum: number) {
  const left = bursts.slice(),
    ready: number[] = [],
    ticks: string[] = [],
    first = left.map(() => -1),
    finish = left.map(() => 0)
  let running = -1,
    used = 0
  for (let t = 0; left.some((n) => n > 0); t++) {
    arrival.forEach((a, i) => {
      if (a === t) ready.push(i)
    })
    if (
      running >= 0 &&
      ((policy === 3 && used === quantum) || (policy === 2 && ready.some((i) => left[i] < left[running])))
    ) {
      ready.push(running)
      running = -1
    }
    if (running < 0 && ready.length) {
      if (policy === 1 || policy === 2)
        ready.sort((i, j) => left[i] - left[j] || arrival[i] - arrival[j] || i - j)
      running = ready.shift()!
      used = 0
    }
    if (running === -1) {
      ticks.push('·')
      continue
    }
    if (first[running] === -1) first[running] = t
    ticks.push(names[running])
    used++
    if (--left[running] === 0) {
      finish[running] = t + 1
      running = -1
    }
  }
  const stats = finish.map((end, i) => [
    first[i] - arrival[i],
    end - arrival[i] - bursts[i],
    end - arrival[i],
  ])
  const means = nums(3).map((j) => sum(stats.map((r) => r[j])) / stats.length)
  const switches = ticks.filter(
    (s, i) => i > 0 && s !== '·' && ticks[i - 1] !== '·' && ticks[i - 1] !== s,
  ).length
  return { ticks, stats, switches, means }
}

export function interleave(trace: number[], locked: boolean) {
  const pc = [0, 0],
    local = [0, 0],
    events: string[] = []
  let shared = 0,
    owner = -1
  for (const id of trace) {
    if (pc[id] >= 3 || (locked && owner >= 0 && owner !== id)) continue
    if (pc[id] === 0) {
      if (locked) owner = id
      local[id] = shared
    }
    if (pc[id] === 1) local[id]++
    if (pc[id] === 2) {
      shared = local[id]
      owner = -1
    }
    events.push(names[id] + ['↓', '+', '↑'][pc[id]++])
  }
  const enabled = pc.map((n, i) => n < 3 && (owner === -1 || owner === i))
  return { local, pc, events, owner, shared, enabled }
}

// Each worker takes two locks and releases both as its final operation.
export function lockState(trace: number[], ordered: boolean) {
  const owners = [-1, -1],
    step = [0, 0],
    wait = [-1, -1],
    events: string[] = []
  const next = (i: number) => (i === 1 && !ordered ? 1 - step[i] : step[i])
  for (const id of trace) {
    if (wait[id] >= 0 || step[id] >= 3) continue
    const wanted = next(id)
    if (step[id] === 2) {
      owners.fill(-1)
      wait.fill(-1)
      events.push(names[id] + ' frees')
      step[id]++
    } else if (owners[wanted] === -1) {
      owners[wanted] = id
      step[id]++
      events.push(names[id] + ' +' + 'XY'[wanted])
    } else {
      wait[id] = owners[wanted]
      events.push(names[id] + ' waits')
    }
  }
  return {
    owners,
    step,
    wait,
    events,
    cycle: wait.every((x) => x !== -1),
    next: step.map((n, i) => (n === 2 ? 'Release' : n === 3 ? 'Done' : 'Take ' + 'XY'[next(i)])),
  }
}

export const pages = [3, 0, -1, 5, 2, -1, 1, 4]
export function resolve(address: number, tlb: number[], mappings = pages) {
  const page = address >> 3,
    offset = address % 8,
    frame = mappings[page]
  return {
    page,
    offset,
    frame,
    physical: frame < 0 ? null : frame * 8 + offset,
    hit: frame >= 0 && tlb.includes(page),
  }
}
export const strategies = ['FIFO', 'LRU', 'Clock', 'Optimal']
export function replace(refs: number[], capacity: number, mode: number) {
  const slots = nums(capacity).map(() => -1),
    bits = slots.map(() => 0),
    recent = slots.slice()
  let hand = 0,
    faults = 0
  return refs.map((page, t) => {
    const hit = slots.includes(page)
    let index = slots.indexOf(page),
      victim = -1
    const cleared: number[] = []
    if (!hit) {
      faults++
      index = slots.indexOf(-1)
      if (index === -1) {
        if (mode === 0) index = hand
        if (mode === 1) index = recent.indexOf(Math.min(...recent))
        if (mode === 2) {
          while (bits[hand]) {
            cleared.push(hand)
            bits[hand] = 0
            hand = (hand + 1) % capacity
          }
          index = hand
        }
        if (mode === 3) {
          const next = slots.map((p) => {
            const n = refs.indexOf(p, t + 1)
            return n < 0 ? Infinity : n
          })
          index = next.indexOf(Math.max(...next))
        }
      }
      victim = slots[index]
      slots[index] = page
      if (mode === 0 || mode === 2) hand = (index + 1) % capacity
    }
    recent[index] = t
    bits[index] = 1
    return { page, slots: slots.slice(), bits: bits.slice(), index, hand, cleared, victim, faults, hit }
  })
}

export function pipeState(events: string[], size: number, duplicate: boolean) {
  const queue: string[] = [],
    read: string[] = []
  let writer = true,
    parent = duplicate,
    seq = 0
  for (const op of events) {
    if (op === 'Send byte' && writer && queue.length < size)
      queue.push(String.fromCharCode(65 + (seq++ % 26)))
    if (op === 'Read byte' && queue.length) read.push(queue.shift()!)
    if (op === 'Close writer') writer = false
    if (op === 'Close duplicate') parent = false
  }
  return {
    queue,
    read,
    writer,
    parent,
    reader: queue.length ? 'Ready' : writer || parent ? 'Would block' : 'EOF',
    sender: !writer ? 'Closed' : queue.length === size ? 'Would block' : 'Ready',
  }
}
export const diskPolicies = ['Arrival order', 'Nearest', 'LOOK right', 'LOOK left']
export function disk(start: number, requests: number[], policy: number) {
  const pending = requests.slice(),
    route = [start],
    distance = [0]
  let head = start,
    direction = policy === 3 ? -1 : 1
  while (pending.length) {
    if (policy > 1 && !pending.some((n) => (n - head) * direction >= 0)) direction *= -1
    if (policy)
      pending.sort((a, b) => {
        const cost = (v: number) =>
          policy === 1 || direction * (v - head) >= 0 ? Math.abs(v - head) : Infinity
        return cost(a) - cost(b)
      })
    const next = pending.shift()!
    distance.push(distance.at(-1)! + Math.abs(head - next))
    head = next
    route.push(head)
  }
  return { route, distance }
}

export const stages = ['Start', 'Log images', 'Commit', 'Inode', 'Bitmap', 'Retire log']
export function crash(point: number, journal: boolean) {
  const homes = journal ? point - 2 : point
  const before = [Number(homes >= 1), Number(homes >= 2)]
  const replay = journal && point >= 2 && point < 5
  const after = replay ? [1, 1] : before
  const log = !journal
    ? 'Off'
    : point === 0 || point === 5
      ? 'Empty'
      : point === 1
        ? 'Draft'
        : 'Committed'
  return { before, after, replay, log, consistent: after[0] === after[1] }
}
