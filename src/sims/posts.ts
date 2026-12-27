import { dice } from './goal.ts'
import type { Shift } from '../read/stage.ts'

// Models for unit 6 of Concurrency: letters instead of a shared table.

// ——— Pass it on and let go
export type Hand = 'share' | 'move' | 'copy'
export type Desk = {
  from: string
  to: string
  what: string
  keeps: string
  needs: boolean
  writes: boolean
}
export const desks: Desk[] = [
  {
    from: 'Carver',
    to: 'Painter',
    what: 'the finished head',
    keeps: 'goes home and doesn’t need it anymore',
    needs: false,
    writes: false,
  },
  {
    from: 'Painter',
    to: 'Photographer',
    what: 'the painted head',
    keeps: 'goes on painting while the photo is taken',
    needs: true,
    writes: true,
  },
  {
    from: 'Photographer',
    to: 'Printer',
    what: 'the photo',
    keeps: 'looks at it now and then',
    needs: true,
    writes: false,
  },
]
export type Result = 'fine' | 'mixed' | 'gone' | 'waste'
// Sharing is fine as long as nobody changes it. Whoever gives it away can’t use it anymore.
export function pass(d: Desk, how: Hand): Result {
  if (how === 'move') return d.needs ? 'gone' : 'fine'
  if (how === 'share') return d.writes ? 'mixed' : 'fine'
  return d.writes ? 'fine' : 'waste'
}

// ——— Hand to hand, or leave it on the shelf?
export type Post = {
  size: number
  shelf: number[]
  // The letter that Mara holds out while waiting
  held: number | null
  sent: number
  got: number
  lost: number
  waiting: boolean
  most: number
  log: string
}
export const post = (size: number): Post => ({
  size,
  shelf: [],
  held: null,
  sent: 0,
  got: 0,
  lost: 0,
  waiting: false,
  most: 0,
  log: '',
})
export function send(p: Post): Post {
  if (p.held !== null) return p
  const n = p.sent + 1
  if (p.waiting && !p.shelf.length)
    return {
      ...p,
      sent: n,
      got: p.got + 1,
      waiting: false,
      log: `Ivo is already standing there and takes letter ${n} right out of the hand.`,
    }
  if (p.shelf.length < p.size)
    return {
      ...p,
      shelf: [...p.shelf, n],
      sent: n,
      most: Math.max(p.most, p.shelf.length + 1),
      log: `Mara puts letter ${n} on the shelf and goes on. Ivo hasn’t seen it yet.`,
    }
  return {
    ...p,
    held: n,
    log: p.size
      ? `The shelf is full. Mara stands there with letter ${n}.`
      : `Mara holds out letter ${n} and waits for Ivo.`,
  }
}
export function take(p: Post): Post {
  if (p.waiting) return p
  if (p.shelf.length) {
    const [n, ...rest] = p.shelf
    if (p.held !== null)
      return {
        ...p,
        shelf: [...rest, p.held],
        held: null,
        sent: p.held,
        got: p.got + 1,
        log: `Ivo takes letter ${n}. Now there’s room, and Mara puts down letter ${p.held}.`,
      }
    return { ...p, shelf: rest, got: p.got + 1, log: `Ivo takes letter ${n} from the shelf.` }
  }
  if (p.held !== null)
    return {
      ...p,
      held: null,
      sent: p.held,
      got: p.got + 1,
      log: `Ivo takes letter ${p.held}. Both of them know it, and Mara goes on.`,
    }
  return { ...p, waiting: true, log: 'There’s nothing to take. Ivo stands there and waits.' }
}
// The power fails: everything on the shelf is gone. Whoever still holds a letter simply keeps it.
export const dark = (p: Post): Post => ({
  ...p,
  shelf: [],
  lost: p.lost + p.shelf.length,
  log: p.shelf.length
    ? `The shelf falls over. ${p.shelf.length} ${p.shelf.length === 1 ? 'letter is' : 'letters are'} gone, and Mara thinks everything has arrived.`
    : 'The shelf falls over. Nothing was on it, so nothing’s lost.',
})

// ——— Whoever knocks first
export type Ear = 'turns' | 'front' | 'coin'
export const evening = 60
// Letters come to the front door every few minutes and to the back door once in a while. Each needs a minute.
export function doors(rate: number, ear: Ear, bell: boolean) {
  const roll = dice(5),
    front: number[] = [],
    back = [4, 11, 19, 26, 34, 41, 49, 55]
  for (let t = 0.5; t < evening; t += (10 / rate) * (0.6 + 0.8 * roll())) front.push(+t.toFixed(2))
  const coin = dice(9),
    waits = { front: [] as number[], back: [] as number[] },
    rows: Shift[] = [
      { name: 'Front', bars: [] },
      { name: 'Back', bars: [] },
    ]
  let now = 0,
    f = 0,
    b = 0,
    turn = 0
  while (now < evening) {
    const F = front[f] ?? Infinity,
      B = back[b] ?? Infinity
    let pick: 'front' | 'back'
    if (ear === 'turns') {
      pick = turn % 2 ? 'back' : 'front'
      turn++
    } else if (F > now && B > now) pick = F <= B ? 'front' : 'back'
    else if (F <= now && B <= now) pick = ear === 'front' || coin() < 0.5 ? 'front' : 'back'
    else pick = F <= now ? 'front' : 'back'
    const at = pick === 'front' ? F : B
    if (at === Infinity) break
    const start = Math.max(now, at)
    if (start >= evening) break
    waits[pick].push(start - at)
    rows[pick === 'front' ? 0 : 1].bars.push({ from: start, to: start + 1, kind: undefined, say: '' })
    now = start + 1
    if (pick === 'front') f++
    else b++
  }
  // Whoever is still outside when the evening is over
  const late = (all: number[], done: number) =>
    all
      .slice(done)
      .filter((t) => t < evening)
      .map((t) => evening - t)
  const worst = Math.max(0, ...waits.back, ...late(back, b))
  return {
    rows,
    worst: +worst.toFixed(1),
    worstFront: +Math.max(0, ...waits.front, ...late(front, f)).toFixed(1),
    left: late(front, f).length + late(back, b).length,
    done: f + b,
    home: bell,
  }
}
export const rates = [2, 4, 6, 8, 10, 12]

// ——— Everyone has a mailbox
export const actors = ['Ivo', 'Mara', 'Pim', 'Group'] as const
export type Letter = { from: string; text: string; bad?: boolean }
export type House = {
  boxes: Letter[][]
  seen: number[]
  read: number
  fell: number
  log: string
  most: number
}
export const house = (): House => ({
  boxes: [[], [], [], []],
  seen: [0, 0, 0, 0],
  read: 0,
  fell: 0,
  log: '',
  most: 0,
})
export const drop = (h: House, to: number, l: Letter): House => {
  const boxes = h.boxes.map((b, i) => (i === to ? [...b, l] : b))
  return { ...h, boxes, most: Math.max(h.most, ...boxes.map((b) => b.length)) }
}
export function open(h: House, i: number): House {
  const [l, ...rest] = h.boxes[i]
  if (!l) return h
  const out = { ...h, boxes: h.boxes.map((b, k) => (k === i ? rest : b)) }
  if (l.bad)
    return {
      ...out,
      fell: h.fell + 1,
      seen: h.seen.map((n, k) => (k === i ? 0 : n)),
      log: `${actors[i]} can’t read this letter and falls over. A fresh ${actors[i]} takes over the mailbox and starts from zero.`,
    }
  if (i === 3) {
    // The group doesn’t know what anybody does with it. It only writes to its members.
    const others = [0, 1, 2].filter((k) => actors[k] !== l.from)
    return {
      ...others.reduce((o, k) => drop(o, k, { from: l.from, text: l.text }), out),
      log: `The group passes “${l.text}” on to ${others.map((k) => actors[k]).join(' and ')}.`,
    }
  }
  return {
    ...out,
    read: h.read + 1,
    seen: h.seen.map((n, k) => (k === i ? n + 1 : n)),
    log: `${actors[i]} reads “${l.text}” from ${l.from}.`,
  }
}
// Everyone opens one letter at the same time. What’s sent in this moment is opened in the next one.
export function all(h: House): House {
  const full = [0, 1, 2, 3].filter((i) => h.boxes[i].length)
  const out = full.reduce((o, i) => {
    const alone = open({ ...h, boxes: h.boxes.map((b, k) => (k === i ? b : [])) }, i)
    return {
      boxes: o.boxes.map((b, k) => (k === i ? b.slice(1) : [...b, ...alone.boxes[k]])),
      seen: o.seen.map((n, k) => (k === i ? alone.seen[k] : n)),
      read: o.read + alone.read - h.read,
      fell: o.fell + alone.fell - h.fell,
      most: o.most,
      log: '',
    }
  }, h)
  return {
    ...out,
    most: Math.max(out.most, ...out.boxes.map((b) => b.length)),
    log: `${full.length} ${full.length === 1 ? 'person opens' : 'open'} one letter at the same time, and nobody gets in anybody’s way.`,
  }
}
export const waiting = (h: House) => h.boxes.reduce((s, b) => s + b.length, 0)

// ——— Down the line
export const stations = [
  { name: 'Carve', min: 4 },
  { name: 'Paint', min: 2 },
  { name: 'Dress', min: 6 },
]
export const order = 8
export function line(crew: number[]) {
  const free = crew.map((n) => Array<number>(n).fill(0)),
    rows: Shift[] = [],
    ends: number[] = []
  for (let p = 0; p < order; p++) {
    let at = 0
    const bars: Shift['bars'] = []
    stations.forEach((s, k) => {
      const who = free[k].indexOf(Math.min(...free[k])),
        start = Math.max(at, free[k][who])
      if (start > at && k) bars.push({ from: at, to: start, kind: 'wait', say: '' })
      bars.push({
        from: start,
        to: start + s.min,
        kind: (['hot', undefined, 'done'] as const)[k],
        say: '',
      })
      at = start + s.min
      free[k][who] = at
    })
    rows.push({ name: String(p + 1), bars })
    ends.push(at)
  }
  // How often one comes out of the end when the line runs for a long time
  const pace = Math.max(...stations.map((s, k) => s.min / crew[k])),
    slow = stations.findIndex((s, k) => s.min / crew[k] === pace)
  return {
    rows,
    ends,
    time: ends[order - 1],
    first: ends[0],
    pace,
    slow,
    people: crew.reduce((a, b) => a + b),
  }
}

// ——— A photo of the table
export type Style = 'inside' | 'whole' | 'path'
// A small tree over eight seats. A version is the list of its nodes: 1 is the root, 8 to 15 are the seats.
export type Version = { nodes: number[]; seats: string[] }
export type Album = { versions: Version[]; next: number; made: number; torn: boolean }
export const album = (): Album => ({
  versions: [{ nodes: Array.from({ length: 16 }, (_, i) => i), seats: 'ABCDEFGH'.split('') }],
  next: 16,
  made: 0,
  torn: false,
})
export function change(a: Album, seat: number, style: Style): Album {
  const last = a.versions[a.versions.length - 1],
    seats = last.seats.map((s, i) => (i === seat ? s + '’' : s))
  if (style === 'inside')
    return { ...a, versions: [...a.versions.slice(0, -1), { ...last, seats }], torn: true }
  const touched = new Set<number>()
  if (style === 'whole') for (let i = 1; i < 16; i++) touched.add(i)
  else for (let i = 8 + seat; i >= 1; i >>= 1) touched.add(i)
  let { next } = a
  const nodes = last.nodes.map((id, i) => (touched.has(i) ? next++ : id))
  return { ...a, versions: [...a.versions, { nodes, seats }], next, made: a.made + touched.size }
}
// How many different nodes are needed to keep all versions
export const kept = (a: Album) => new Set(a.versions.flatMap((v) => v.nodes.slice(1))).size

// ——— The ticket office
export type Office = { pays: 'plan' | 'window'; reply: boolean; number: boolean; windows: number }
export const seats = 200
export const wishes = 230
// Every wish goes through one slot to the one who has the plan. In one of twenty cases, an answer
// comes so late that the window asks again.
export function office(o: Office) {
  const roll = dice(17),
    each = o.pays === 'plan' ? 12 : 0.05,
    free = Array<number>(o.windows).fill(0)
  let plan = 0,
    left = seats,
    twice = 0,
    lost = 0,
    served = 0,
    worst = 0,
    sum = 0
  for (let k = 0; k < wishes; k++) {
    const w = free.indexOf(Math.min(...free)),
      at = free[w] + roll() * 2,
      again = roll() < 0.05
    const start = Math.max(at, plan)
    plan = start + each
    const wait = plan - at
    worst = Math.max(worst, wait)
    sum += wait
    if (left > 0) {
      left--
      served++
      // The same person asks once more. Without a number, that looks like a new wish.
      if (again && !o.number && left > 0) {
        left--
        twice++
      }
      if (!o.reply) lost++
    }
    free[w] = plan + (o.pays === 'window' ? 12 : 0)
  }
  return {
    sold: seats - left,
    twice,
    lost,
    served,
    worst: +worst.toFixed(1),
    mean: +(sum / wishes).toFixed(2),
    time: Math.round(Math.max(...free) / 60),
  }
}
