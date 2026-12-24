import { dice } from './goal.ts'

// Models of movement and time. Throughput follows the ISO ring test with effective widths. The other
// hands and the two workplaces are made-up examples built on published values.

export type Tap = { x: number; y: number; at: number }
export const rim = 9
export const order = (k: number) => (k * 5) % rim
export const spot = (i: number, far: number): [number, number] => [
  200 + (Math.sin((i / rim) * Math.PI * 2) * far) / 2,
  130 - (Math.cos((i / rim) * Math.PI * 2) * far) / 2,
]
export function rate(taps: Tap[], far: number, wide: number) {
  const off: number[] = [],
    long: number[] = []
  let missed = 0
  for (let k = 1; k < taps.length; k++) {
    const from = spot(order(k - 1), far),
      to = spot(order(k), far),
      d = Math.hypot(to[0] - from[0], to[1] - from[1]),
      way = [(to[0] - from[0]) / d, (to[1] - from[1]) / d],
      e = (taps[k].x - to[0]) * way[0] + (taps[k].y - to[1]) * way[1]
    off.push(e)
    long.push(d + e)
    if (Math.hypot(taps[k].x - to[0], taps[k].y - to[1]) > wide / 2) missed++
  }
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length,
    m = mean(off)
  const spread = Math.sqrt(off.reduce((s, e) => s + (e - m) ** 2, 0) / Math.max(1, off.length - 1))
  const real = Math.max(3, 4.133 * spread),
    bits = Math.log2(mean(long) / real + 1),
    secs = (taps.at(-1)!.at - taps[0].at) / (taps.length - 1) / 1000
  return { real, bits, secs, missed, speed: bits / secs }
}
// Typical speeds in bits per second for other hands
export const devices = {
  mouse: ['A mouse', 4.4],
  pad: ['A touchpad', 2.9],
  stick: ['A joystick', 1.8],
} as const
export type Device = keyof typeof devices
export function sample(device: Device, far: number, wide: number): Tap[] {
  const roll = dice(device.length * 7 + far + wide),
    normal = () => Math.sqrt(-2 * Math.log(1 - roll())) * Math.cos(Math.PI * 2 * roll())
  const speed = devices[device][1]
  let at = 0
  return Array.from({ length: rim + 1 }, (_, k) => {
    const [x, y] = spot(order(k), far)
    at += (Math.log2(far / wide + 1) / speed) * 1000 * (0.9 + roll() * 0.2)
    return { x: x + (normal() * wide) / 4.4, y: y + (normal() * wide) / 4.4, at }
  })
}

export const tunnels = {
  straight: [
    [40, 85],
    [360, 85],
  ],
  corner: [
    [40, 40],
    [300, 40],
    [300, 130],
  ],
}
export type Tunnel = keyof typeof tunnels
export const length = (t: Tunnel) =>
  tunnels[t]
    .slice(1)
    .reduce((s, p, i) => s + Math.hypot(p[0] - tunnels[t][i][0], p[1] - tunnels[t][i][1]), 0)
export function away(t: Tunnel, x: number, y: number) {
  return Math.min(
    ...tunnels[t].slice(1).map((b, i) => {
      const a = tunnels[t][i],
        [dx, dy] = [b[0] - a[0], b[1] - a[1]],
        k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)))
      return Math.hypot(x - a[0] - k * dx, y - a[1] - k * dy)
    }),
  )
}

// The keystroke-level model: press a key, click, point, change between keyboard and mouse, think
export const seconds = { K: 0.28, B: 0.2, P: 1.1, H: 0.4, M: 1.35 }
export type Act = keyof typeof seconds
export const sum = (acts: Act[]) => acts.reduce((s, a) => s + seconds[a], 0)

// Work that overlaps: each step waits for others, and belongs to one lane.
export type Step = { id: string; lane: number; name: string; secs: number; after: string[] }
type Change = { name: string; to: Record<string, Partial<Step>> }
export const scenes: Record<'call' | 'till', { lanes: string[]; steps: Step[]; changes: Change[] }> = {
  call: {
    lanes: ['Caller', 'Voice', 'Hands', 'Computer'],
    steps: [
      { id: 'greet', lane: 1, name: 'hello', secs: 1.8, after: [] },
      { id: 'ask', lane: 0, name: 'wish', secs: 1.6, after: ['greet'] },
      { id: 'number', lane: 0, name: 'the card number', secs: 5, after: ['ask'] },
      { id: 'kind', lane: 2, name: 'keys', secs: 1.4, after: ['ask'] },
      { id: 'type', lane: 2, name: 'type', secs: 1.2, after: ['number', 'kind'] },
      { id: 'check', lane: 3, name: 'check', secs: 3, after: ['type'] },
      { id: 'thanks', lane: 1, name: 'bye', secs: 1, after: ['check'] },
      { id: 'end', lane: 2, name: 'end', secs: 0.4, after: ['thanks'] },
    ],
    changes: [
      {
        name: 'New desk: two keys fewer at the start, one more at the end',
        to: { kind: { secs: 0.7 }, end: { secs: 1.2 } },
      },
      { name: 'A faster card check', to: { check: { secs: 1.6 } } },
      {
        name: 'Say “Thank you” during the check',
        to: { thanks: { after: ['type'] }, end: { after: ['thanks', 'check'] } },
      },
      { name: 'A faster keyboard at the start', to: { kind: { secs: 0.5 } } },
      { name: 'A shorter greeting', to: { greet: { secs: 1.1 } } },
    ],
  },
  till: {
    lanes: ['Customer', 'Cashier', 'Card reader', 'Printer'],
    steps: [
      { id: 'scan', lane: 1, name: 'scan 8 items', secs: 8, after: [] },
      { id: 'find', lane: 0, name: 'find card', secs: 4.5, after: ['scan'] },
      { id: 'tap', lane: 0, name: 'card', secs: 1, after: ['find'] },
      { id: 'bank', lane: 2, name: 'bank', secs: 3.5, after: ['tap'] },
      { id: 'print', lane: 3, name: 'print', secs: 2.2, after: ['bank'] },
      { id: 'bag', lane: 1, name: 'bag the items', secs: 6, after: ['scan'] },
      { id: 'bye', lane: 1, name: 'bye', secs: 0.8, after: ['print', 'bag'] },
    ],
    changes: [
      {
        name: 'Take the card while the items are scanned',
        to: { find: { after: [] }, tap: { after: ['find'] } },
      },
      { name: 'A scanner that’s 10% faster', to: { scan: { secs: 7.2 } } },
      { name: 'Two hands more for bagging', to: { bag: { secs: 3 } } },
      { name: 'No receipt, unless you want one', to: { print: { secs: 0.3 } } },
      { name: 'A faster line to the bank', to: { bank: { secs: 1.5 } } },
    ],
  },
}
export function chart(scene: keyof typeof scenes, on: number[]) {
  const steps = scenes[scene].steps.map((s) =>
    on.reduce((now, c) => ({ ...now, ...scenes[scene].changes[c].to[s.id] }), s),
  )
  const plan = new Map<string, { step: Step; from: number; to: number }>()
  const place = (s: Step): number => {
    const known = plan.get(s.id)
    if (known) return known.to
    // The bank only answers once the total is known.
    const wait = s.id === 'bank' ? [...s.after, 'scan'] : s.after
    const from = Math.max(0, ...wait.map((id) => place(steps.find((t) => t.id === id)!)))
    plan.set(s.id, { step: { ...s, after: wait }, from, to: from + s.secs })
    return from + s.secs
  }
  steps.forEach(place)
  const all = [...plan.values()],
    total = Math.max(...all.map((p) => p.to)),
    path: string[] = []
  let now = all.find((p) => p.to === total)
  while (now) {
    path.unshift(now.step.id)
    const from: number = now.from,
      ids: string[] = now.step.after
    now = from ? all.find((p) => ids.includes(p.step.id) && p.to === from) : undefined
  }
  return { all, total, path }
}

export const phrases = [
  'the train leaves in ten minutes',
  'please water the plants on friday',
  'my sister bought a yellow bike',
  'we saw two owls near the lake',
]
// The fewest changes that turn one text into the other, letter by letter
export function align(want: string, got: string) {
  const d = Array.from({ length: want.length + 1 }, (_, i) =>
    Array.from({ length: got.length + 1 }, (_, j) => (i && j ? 0 : i + j)),
  )
  for (let i = 1; i <= want.length; i++)
    for (let j = 1; j <= got.length; j++)
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + +(want[i - 1] !== got[j - 1]),
      )
  const pairs: { want: string; got: string }[] = []
  let [i, j] = [want.length, got.length]
  while (i || j) {
    if (i && j && d[i][j] === d[i - 1][j - 1] + +(want[i - 1] !== got[j - 1]))
      pairs.unshift({ want: want[--i], got: got[--j] })
    else if (i && d[i][j] === d[i - 1][j] + 1) pairs.unshift({ want: want[--i], got: '' })
    else pairs.unshift({ want: '', got: got[--j] })
  }
  return {
    errors: d[want.length][got.length],
    pairs,
    rate: (d[want.length][got.length] / pairs.length) * 100,
  }
}

export const layouts = {
  abc: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ_.?<',
  often: '_EAIRDTOHLYBNSUGXKMWCFJZPVQ.?<',
  qwerty: 'QWERTYUIOPASDFGHJKLZXCVBNM_.?<',
}
export type Letters = keyof typeof layouts
const wide = 6
// Steps of the light until a letter is reached: down the rows, then along the row
export const far = (l: Letters, c: string) => {
  const i = layouts[l].indexOf(c)
  return Math.floor(i / wide) + (i % wide) + 2
}
export const journey = (l: Letters, text: string) => [...text].reduce((s, c) => s + far(l, c), 0)
const book =
  'TEA TEACHER TELL THE THANKS THAT THIS WATER WARM WANT WINDOW HELP HELLO HOT PLEASE PAIN MORE MUSIC NURSE NO YES'.split(
    ' ',
  )
export const guess = (text: string) => {
  const last = text.split('_').at(-1)!
  return last ? book.filter((w) => w.startsWith(last) && w !== last).slice(0, 3) : []
}

// A hand that holds still, jumps to the right and holds still again, seen by a shaky sensor
export const frames = 150
const truth = (i: number) => {
  const t = Math.max(0, Math.min(1, (i - 60) / 24))
  return 80 + 240 * (t * t * (3 - 2 * t))
}
export const hand = Array.from({ length: frames }, (_, i) => truth(i))
export const shaky = (() => {
  const roll = dice(6)
  return hand.map((x) => x + (roll() + roll() - 1) * 11)
})()
export type Filter = { kind: 'raw' | 'mean' | 'euro'; n: number; calm: number; agile: number }
export function smoother(f: Filter) {
  const past: number[] = []
  let last: number | undefined,
    drift = 0
  const share = (hz: number) => 1 / (1 + 60 / (2 * Math.PI * hz))
  return (x: number) => {
    if (f.kind === 'raw') return x
    if (f.kind === 'mean') {
      past.push(x)
      if (past.length > f.n) past.shift()
      return past.reduce((a, b) => a + b, 0) / past.length
    }
    // The 1€ filter: the faster the hand, the less it smooths
    if (last === undefined) return (last = x)
    drift += share(1) * ((x - last) * 60 - drift)
    const a = share(f.calm + f.agile * Math.abs(drift))
    return (last = a * x + (1 - a) * last)
  }
}
export function filtered(f: Filter) {
  const next = smoother(f),
    out = shaky.map(next)
  const still = out.slice(30, 58),
    m = still.reduce((a, b) => a + b, 0) / still.length
  const shake = Math.sqrt(still.reduce((s, v) => s + (v - m) ** 2, 0) / still.length)
  // How much later the output passes the middle
  const pass = (v: number[]) => {
    const i = v.findIndex((x, k) => k > 58 && x >= 200)
    return i < 0 ? frames : i - (v[i] - 200) / (v[i] - v[i - 1])
  }
  return { out, shake, lag: Math.max(0, ((pass(out) - pass(hand)) / 60) * 1000) }
}
