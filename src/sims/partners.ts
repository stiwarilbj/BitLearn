// The calculations behind the thirteenth unit of Scalability, Security and Reliability: when others fail you

const seed = (n: number) => {
  const x = Math.sin(n * 78.233 + 12.9) * 43758.5453
  return x - Math.floor(x)
}

// ——— How long do you wait?
export const waits = [0.1, 0.3, 0.6, 1, 2, 3, 5, 10, 30, 60]
// 200 answers of the payment partner on an ordinary day, in seconds
export const replies = Array.from({ length: 200 }, (_, i) => {
  const u = (i + 0.5) / 200
  return u < 0.985 ? 0.18 + 0.32 * u ** 3 + (u > 0.9 ? (u - 0.9) * 14 : 0) : 1.4 + (u - 0.985) * 130
}).sort((a, b) => a - b)
export function patience(limit: number, hang: boolean) {
  const cut = replies.filter((r) => r > limit).length / 2,
    mean = replies.reduce((n, r) => n + Math.min(r, limit), 0) / 200,
    // 20 purchases a second, and 200 workers. When the partner hangs, each one waits until the very end.
    busy = 20 * (hang ? limit : mean)
  return { cut, busy: Math.min(200, busy), full: busy >= 200, asked: busy }
}

// ——— Three times three times three
export function tries(o: {
  a: number
  b: number
  c: number
  grow: boolean
  spread: boolean
  cap: boolean
}) {
  const times = o.a * o.b * o.c,
    load = o.cap ? Math.min(times, 1.1) : times,
    // On an ordinary day, one in twenty attempts fails
    works = 100 * (1 - 0.05 ** times)
  // 1,000 callers fail in the same second. When do they come back?
  const beats = Array.from({ length: 60 }, () => 0)
  for (let i = 0; i < 1000; i++) {
    let at = 0
    beats[0]++
    for (let k = 1; k < Math.min(times, 9); k++) {
      if (o.cap && i % 10) break
      const wait = o.grow ? 1 * 2 ** (k - 1) : 1
      at += o.spread ? wait * (0.1 + 1.8 * seed(i * 17 + k)) : wait
      const slot = Math.round(at * 4)
      if (slot < 60) beats[slot]++
    }
  }
  return { times, load, works, beats, peak: Math.max(...beats.slice(1)) }
}

// ——— The fuse
export type State = 'closed' | 'open' | 'half'
export function fuse(o: { on: boolean; after: number; rest: number }) {
  // 60 seconds with five requests each. The partner is gone from second 10 to second 40.
  const down = (t: number) => t >= 10 && t < 40,
    hiccup = (t: number, i: number) => (t === 4 && i === 2) || (t === 52 && i === 1)
  let state: State = 'closed',
    bad = 0,
    until = 0,
    waited = 0,
    blocked = 0,
    wrong = 0
  const line: { state: State; cells: ('ok' | 'wait' | 'quick')[] }[] = []
  for (let t = 0; t < 60; t++) {
    if (state === 'open' && t >= until) state = 'half'
    const shown = state,
      cells: ('ok' | 'wait' | 'quick')[] = []
    for (let i = 0; i < 5; i++) {
      if (o.on && (state === 'open' || (state === 'half' && i > 0 && shown === 'half' && bad))) {
        cells.push('quick')
        if (!down(t)) blocked++
        continue
      }
      const fails = down(t) || hiccup(t, i)
      cells.push(fails ? 'wait' : 'ok')
      if (fails) {
        waited++
        bad++
        if (o.on && state !== 'open' && (state === 'half' || bad >= o.after)) {
          state = 'open'
          until = t + 1 + o.rest
          if (!down(t)) wrong++
        }
      } else {
        bad = 0
        state = 'closed'
      }
    }
    line.push({ state: shown, cells })
  }
  return { line, waited, blocked, wrong }
}

// ——— Watertight rooms
export const rooms = [
  { key: 'buy', name: 'Buying', need: 30 },
  { key: 'search', name: 'Searching', need: 16 },
  { key: 'like', name: '“You may also like”', need: 6 },
  { key: 'report', name: 'Reports', need: 4 },
] as const
export function ship(sizes: readonly number[], walls: boolean, hang: boolean) {
  const all = 60,
    used = sizes.reduce((a, b) => a + b, 0)
  const list = rooms.map((r, i) => {
    const stuck = hang && r.key === 'like'
    if (!walls) return { ...r, size: 0, stuck, served: hang ? 0 : 100 }
    return { ...r, size: sizes[i], stuck, served: stuck ? 0 : Math.min(100, (100 * sizes[i]) / r.need) }
  })
  const others = list.filter((r) => r.key !== 'like')
  return {
    list,
    used,
    over: used > all,
    others: used > all ? 0 : Math.min(...others.map((r) => r.served)),
    normal: walls
      ? used > all
        ? 0
        : Math.min(...rooms.map((r, i) => Math.min(100, (100 * sizes[i]) / r.need)))
      : 100,
  }
}

// ——— Say no early
export type Door = 'all' | 'equal' | 'first'
export function shed(o: { asked: number; line: number; door: Door }) {
  // The shop answers 100 a second. Whoever has waited for more than two seconds is gone.
  const pay = o.asked * 0.3,
    look = o.asked * 0.5,
    robots = o.asked * 0.2
  const wait = o.asked <= 100 ? 0 : o.door === 'all' ? 20 : o.line / 100,
    late = wait > 2,
    room = Math.min(100, o.asked)
  const share = Math.min(1, 100 / o.asked)
  const take =
    o.door === 'first'
      ? { pay: Math.min(pay, room), look: 0, robots: 0 }
      : { pay: pay * share, look: look * share, robots: robots * share }
  if (o.door === 'first') {
    take.look = Math.min(look, room - take.pay)
    take.robots = Math.min(robots, room - take.pay - take.look)
  }
  const useful = late ? 0 : take.pay + take.look + take.robots
  return {
    wait,
    late,
    useful,
    pay: late ? 0 : (100 * take.pay) / pay,
    refused: Math.max(0, o.asked - 100),
    take,
    groups: { pay, look, robots },
  }
}

// ——— A little worse is fine
export type Plan = 'fail' | 'leave' | 'old'
export const pieces = [
  {
    key: 'seats',
    name: 'Free seats',
    old: 'wrong',
    leave: 'lost',
    say: 'Three people buy the same seat.',
  },
  { key: 'price', name: 'Price', old: 'fine', leave: 'lost', say: 'An hour old, and still right.' },
  {
    key: 'photo',
    name: 'Pictures',
    old: 'fine',
    leave: 'fine',
    say: 'A gray box. Nobody leaves because of that.',
  },
  { key: 'like', name: '“You may also like”', old: 'fine', leave: 'fine', say: 'Nobody notices.' },
  { key: 'stars', name: 'Reviews', old: 'fine', leave: 'fine', say: 'Yesterday’s stars will do.' },
] as const
// One night for each piece, on which exactly that piece is broken
export function nights(plan: readonly Plan[]) {
  const list = pieces.map((p, i) => {
    const how = plan[i],
      sold = how === 'fail' ? 0 : how === 'old' ? 100 : p.leave === 'lost' ? 5 : 97,
      wrong = how === 'old' && p.old === 'wrong' ? 14 : 0
    return { ...p, how, sold, wrong }
  })
  return {
    list,
    sold: list.reduce((n, p) => n + p.sold, 0) / list.length,
    wrong: list.reduce((n, p) => n + p.wrong, 0),
  }
}

// ——— Saved, but not sent
export type Way = 'send' | 'save' | 'both'
export const moments = [
  'Nothing happens',
  'Before the first step',
  'Between the two steps',
  'After sending, before the check mark',
] as const
export function ticket(way: Way, crash: number, knows: boolean) {
  // What’s left once the power is back
  let order = 1,
    tickets = 1
  if (way === 'send') {
    if (crash === 1) [order, tickets] = [0, 0]
    if (crash === 2) [order, tickets] = [0, 1]
  } else if (way === 'save') {
    if (crash === 1) [order, tickets] = [0, 0]
    if (crash === 2) [order, tickets] = [1, 0]
  } else {
    if (crash === 1) [order, tickets] = [0, 0]
    // The note is still there, so it’s sent. Or sent again.
    if (crash === 3) [order, tickets] = [1, knows ? 1 : 2]
  }
  return { order, tickets, fine: order === tickets }
}
export const everyMoment = (way: Way, knows: boolean) =>
  moments.filter((_, i) => !ticket(way, i, knows).fine).length

// ——— The payment partner is slow
export const measures = [
  { key: 'limit', name: 'Give up after 3 seconds', say: 'Until now, it was 60.', days: 1 },
  {
    key: 'room',
    name: 'A room of its own for payments',
    say: '40 of 200 workers, and no more.',
    days: 2,
  },
  { key: 'fuse', name: 'A fuse', say: 'Stop asking when nobody answers.', days: 2 },
  {
    key: 'later',
    name: 'Hold the seat, charge later',
    say: '“Your seats are safe. We’ll confirm by mail.”',
    days: 4,
  },
  {
    key: 'number',
    name: 'A number for each payment',
    say: 'So that the partner recognizes a repeat.',
    days: 1,
  },
  { key: 'again', name: 'Try again right away, five times', say: 'It’ll work eventually.', days: 0 },
  {
    key: 'second',
    name: 'A second partner',
    say: 'With a contract, tests and new bookkeeping.',
    days: 15,
  },
] as const
export type Measure = (typeof measures)[number]['key']
export function evening(on: readonly Measure[]) {
  const has = (m: Measure) => on.includes(m),
    held = has('limit') || has('room') || has('fuse') || has('second')
  const look = !held ? 8 : has('room') || has('fuse') || has('second') ? 100 : has('again') ? 40 : 82,
    sold = has('second')
      ? 97
      : !held
        ? 6
        : has('later')
          ? look > 90
            ? 93
            : 74
          : has('limit')
            ? 38
            : 24,
    twice = !has('number') && (has('again') || has('later')) ? (has('again') ? 210 : 60) : 0
  return { look, sold, twice, days: measures.reduce<number>((n, m) => n + (has(m.key) ? m.days : 0), 0) }
}
