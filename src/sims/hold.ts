// The numbers behind the simulators of “Would It Hold?”
import { dice } from './plans.ts'

// ——— Every order there is. A small model checker: it tries all steps from all states, and nothing by chance.
export type Way = 'look' | 'key' | 'lease' | 'fence' | 'once'
type Person = { at: 'start' | 'inside' | 'sure' | 'has' | 'no' | 'gone'; key: number }
type State = { who: Person[]; key: number; next: number; seen: number; booked: number; crash: number }
export const team = ['Pilar', 'Elin', 'Kai', 'Thabo']
function moves(s: State, way: Way, crash: boolean): [string, State][] {
  const out: [string, State][] = [],
    // `key` is the person with the key + 1, and `seen` is the highest key number that the calendar knows
    go = (i: number, say: string, p: Partial<Person>, rest: Partial<State> = {}) =>
      out.push([
        `${team[i]} ${say}`,
        { ...s, ...rest, who: s.who.map((w, j) => (j === i ? { ...w, ...p } : w)) },
      ])
  s.who.forEach((w, i) => {
    const free = s.booked === 0,
      mine = s.key === i + 1,
      back = mine ? { key: 0 } : {}
    if (w.at === 'start') {
      if (way === 'once')
        go(
          i,
          free ? 'books in one step' : 'hears “taken”',
          { at: free ? 'has' : 'no' },
          free ? { booked: 1 } : {},
        )
      else if (way === 'look')
        go(i, free ? 'looks: it’s free' : 'looks: taken', { at: free ? 'sure' : 'no' })
      else if (s.key === 0)
        go(i, 'takes the key', { at: 'inside', key: s.next }, { key: i + 1, next: s.next + 1 })
    } else if (w.at === 'inside')
      go(i, free ? 'looks: it’s free' : 'looks: taken', { at: free ? 'sure' : 'no' }, free ? {} : back)
    else if (w.at === 'sure') {
      if (way === 'fence' && w.key < s.seen)
        go(i, 'wants to book, but the key is too old', { at: 'no' }, back)
      else
        go(i, 'books', { at: 'has' }, { ...back, booked: s.booked + 1, seen: Math.max(s.seen, w.key) })
    }
    if (crash && !s.crash && (w.at === 'inside' || w.at === 'sure'))
      go(i, 'loses the connection for good', { at: 'gone' }, { crash: 1 })
    if ((way === 'lease' || way === 'fence') && mine && w.at !== 'start')
      out.push([`${team[i]}’s key runs out`, { ...s, key: 0 }])
  })
  return out
}
// With the fence, looking inside also tells the calendar which key is the newest one
const look = (s: State, way: Way): State =>
  way === 'fence'
    ? { ...s, seen: Math.max(s.seen, ...s.who.map((w) => (w.at === 'sure' ? w.key : 0))) }
    : s
export function everything(s: { way: Way; people: number; crash: boolean }) {
  const start: State = {
      who: Array.from({ length: s.people }, () => ({ at: 'start' as const, key: 0 })),
      key: 0,
      next: 1,
      seen: 0,
      booked: 0,
      crash: 0,
    },
    known = new Map<string, { from: string; say: string }>([
      [JSON.stringify(start), { from: '', say: '' }],
    ]),
    layers: number[] = [],
    story = (key: string) => {
      const out: string[] = []
      for (let k = key; known.get(k)?.from; k = known.get(k)!.from) out.unshift(known.get(k)!.say)
      return out
    }
  let now = [start],
    twice: string[] | null = null,
    stuck: string[] | null = null,
    steps = 0
  while (now.length && known.size < 60_000) {
    layers.push(now.length)
    const next: State[] = []
    for (const at of now) {
      const from = JSON.stringify(at),
        all = moves(at, s.way, s.crash)
      if (at.booked > 1) twice ??= story(from)
      if (!all.length && at.who.some((w) => w.at === 'start' || w.at === 'inside' || w.at === 'sure'))
        stuck ??= story(from)
      for (const [say, raw] of all) {
        steps++
        const to = look(raw, s.way),
          key = JSON.stringify(to)
        if (!known.has(key)) {
          known.set(key, { from, say })
          next.push(to)
        }
      }
    }
    now = next
  }
  return { states: known.size, steps, layers, twice, stuck }
}

// ——— A thousand nights in a minute
export type Rules = { again: boolean; number: boolean; first: boolean }
/** One night with 12 alerts, from one seed. The same seed always gives the same night. */
export function night(seed: number, trouble: number, r: Rules) {
  const roll = dice(seed * 7919 + 13),
    notes: string[] = [],
    kept: number[] = []
  let down = 0
  for (let a = 1; a <= 12; a++) {
    for (let t = 1; t <= (r.again ? 6 : 1); t++) {
      if (roll() < trouble) {
        notes.push(`alert ${a} gets lost on the way`)
        continue
      }
      const crash = roll() < trouble / 2,
        known = r.number && kept.includes(a)
      if (r.first) {
        if (!known) kept.push(a)
        if (crash) {
          // Stored, but the answer never went out
          notes.push(`Palma stores alert ${a}, and crashes before it answers`)
          down++
          continue
        }
      } else if (crash) {
        // Answered, but never stored
        notes.push(`Palma says “thanks” for alert ${a}, and crashes before it’s stored`)
        down++
        break
      } else if (!known) kept.push(a)
      if (roll() < trouble) {
        notes.push(`the “thanks” for alert ${a} gets lost`)
        continue
      }
      break
    }
  }
  const missing = Array.from({ length: 12 }, (_, i) => i + 1).filter((a) => !kept.includes(a)),
    twice = [...new Set(kept.filter((a, i) => kept.indexOf(a) !== i))]
  return { notes, missing, twice, down, bad: missing.length + twice.length > 0 }
}

// ——— Does any story fit?
export type Op = { who: string; from: number; to: number; writes?: string; reads?: string }
/** Tries all orders in which nobody comes before somebody who had already finished */
export function fits(ops: readonly Op[], start: string): number[] | null {
  const go = (order: number[], value: string): number[] | null => {
    if (order.length === ops.length) return order
    for (let i = 0; i < ops.length; i++) {
      if (order.includes(i)) continue
      // Someone who isn’t in the order yet was finished before this one began
      if (ops.some((o, j) => j !== i && !order.includes(j) && o.to < ops[i].from)) continue
      if (ops[i].reads !== undefined && ops[i].reads !== value) continue
      const all = go([...order, i], ops[i].writes ?? value)
      if (all) return all
    }
    return null
  }
  return go([], start)
}
/** Where on the clock each one could have happened, for an order that fits */
export function moments(ops: readonly Op[], order: readonly number[]) {
  const at: number[] = []
  let t = 0
  order.forEach((i, n) => {
    const latest = Math.min(...order.slice(n).map((j) => ops[j].to))
    t = Math.min(latest, Math.max(t + 0.35, ops[i].from + 0.4))
    at[i] = t
  })
  return at
}

// ——— It won’t come back by itself
export function cellar(s: { visitors: number; tries: number; gate: number; away: number }) {
  // The database manages 1,000 questions a second. At second 20, the cache is empty for a moment.
  const can = 1000,
    ok: number[] = [],
    asked: number[] = [],
    cache: number[] = []
  let hit = 0.92,
    back = Infinity
  for (let t = 0; t <= 120; t++) {
    if (t === 20) hit = 0
    const here = s.visitors * (t >= 60 && t < 80 ? 1 - s.away / 100 : 1),
      miss = here * (1 - hit),
      let_in = s.gate ? Math.min(miss, s.gate) : miss,
      // Whoever gets no answer asks again
      ask = let_in > can ? let_in * s.tries : let_in,
      // Too many questions: every answer comes too late, and nobody’s there to take it
      good = ask <= can ? ask : 0
    hit = Math.min(0.92, hit + (good / 9000) * (1 - hit / 0.97))
    const share = here ? (here * hit + good * (1 - hit)) / here : 1,
      served = t < 20 ? 1 : ask <= can && miss <= let_in + 1 ? 1 : Math.min(1, share)
    ok.push(served * 100)
    asked.push(ask)
    cache.push(hit * 100)
    if (t > 20 && served > 0.98 && back === Infinity) back = t - 20
    if (t > 20 && served < 0.98) back = Infinity
  }
  return { ok, asked, cache, back }
}

// ——— Ready before you need it
export function spare(s: { places: number; each: number; order: boolean; desk: boolean }) {
  // The night needs 60 machines. At minute 5, the largest place goes dark.
  const have: number[] = []
  let missing = 0
  for (let t = 0; t <= 30; t++) {
    let n = s.places * s.each
    if (t >= 5) n -= s.each
    // New machines need six minutes, and somebody has to be at the order desk
    if (s.order && !s.desk && t >= 11)
      n = Math.max(n, Math.min(60, (s.places - 1) * s.each + (t - 10) * 15))
    have.push(n)
    missing += Math.max(0, 60 - n)
  }
  return { have, missing, cost: s.places * s.each, lost: missing * 100 }
}

// ——— Explain it to a stranger
export type Bit = 'what' | 'size' | 'boxes' | 'path' | 'cut' | 'choice' | 'names' | 'raft'
export const bits: Record<
  Bit,
  { name: string; say: string; time: number; needs: Bit[]; heavy?: boolean }
> = {
  raft: {
    name: 'How the leader is elected',
    say: 'Terms, votes, and the log',
    time: 120,
    needs: ['boxes', 'cut'],
    heavy: true,
  },
  boxes: {
    name: 'Four boxes and their arrows',
    say: 'Mountain, log, catalog, alarm',
    time: 60,
    needs: ['what'],
  },
  cut: {
    name: 'What happens when the line’s cut',
    say: 'One bad night, in the picture',
    time: 50,
    needs: ['path'],
  },
  what: { name: 'What it’s for', say: 'Five mountains, and an alarm within 60 s', time: 40, needs: [] },
  names: {
    name: 'All 23 programs by name',
    say: 'With version numbers',
    time: 90,
    needs: ['boxes'],
    heavy: true,
  },
  size: { name: 'Three numbers', say: '20 TB, 10 million flashes, 60 s', time: 30, needs: ['what'] },
  choice: {
    name: 'One decision, and what it costs',
    say: 'Why there’s a log in the middle',
    time: 50,
    needs: ['size', 'path'],
  },
  path: {
    name: 'The way of one flash',
    say: 'With your finger, from left to right',
    time: 60,
    needs: ['boxes'],
  },
}
export function talk(order: readonly Bit[]) {
  let time = 0,
    lost = 0
  const got: { key: Bit; how: 'good' | 'lost' | 'late'; from: number }[] = []
  order.forEach((key, i) => {
    const b = bits[key],
      known = b.needs.every((n) => got.some((g) => g.key === n && g.how === 'good')),
      from = time
    time += b.time
    const how = time > 300 ? 'late' : !known || (b.heavy && i < 7) ? 'lost' : 'good'
    if (how === 'lost') lost++
    got.push({ key, how, from })
  })
  return { got, time, lost, clear: got.filter((g) => g.how === 'good').length }
}

// ——— First light
export type Guard =
  'number' | 'outbox' | 'three' | 'gate' | 'count' | 'second' | 'waves' | 'ten' | 'double'
export const guards: Record<Guard, { name: string; say: string; cost: number }> = {
  ten: { name: 'Ten copies of everything', say: 'It surely can’t hurt', cost: 5 },
  number: { name: 'A number on each alert', say: 'Known ones are skipped', cost: 1 },
  outbox: {
    name: 'An outbox on each mountain',
    say: 'What can’t be sent waits, and is sent again',
    cost: 2,
  },
  three: { name: 'Three machines that vote', say: 'If one dies, two go on', cost: 3 },
  double: { name: 'Machines that are twice as fast', say: 'For all cases', cost: 5 },
  gate: { name: 'Important ones first', say: 'If there’s too much, the rest waits', cost: 1 },
  count: { name: 'Counters in place of clocks', say: 'For everything with an order', cost: 1 },
  second: { name: 'A second place that’s always ready', say: 'Hilo can do what Palma does', cost: 4 },
  waves: { name: 'New versions in waves', say: 'One mountain first', cost: 1 },
}
export function firstlight(on: readonly Guard[]) {
  const has = (g: Guard) => on.includes(g),
    row = (
      at: string,
      what: string,
      ok: boolean,
      good: string,
      bad: string,
      hurt: { lost?: number; late?: number; twice?: number },
    ) => ({
      at,
      what,
      ok,
      say: ok ? good : bad,
      lost: ok ? 0 : (hurt.lost ?? 0),
      late: ok ? 0 : (hurt.late ?? 0),
      twice: ok ? 0 : (hurt.twice ?? 0),
    })
  const rows = [
    row(
      '20:40',
      'The network delivers some messages twice',
      has('number'),
      'Skipped, by their number',
      'Telescopes turn twice',
      { twice: 3 },
    ),
    row(
      '22:10',
      'The Cape loses its line for three hours',
      has('outbox'),
      'Everything waits in the outbox',
      'Three hours of the sky are missing',
      { lost: 6 },
    ),
    row(
      '23:55',
      'The leading machine in Palma dies',
      has('three'),
      'A new leader after 2 s',
      'Until somebody drives there',
      { lost: 9 },
    ),
    row(
      '00:30',
      'A swarm of satellites, 40,000 flashes a second',
      has('gate'),
      'The important ones overtake',
      'The real ones are stuck in the line',
      { late: 11 },
    ),
    row(
      '01:15',
      'The clock in Hilo jumps four minutes ahead',
      has('count'),
      'Nobody looks at the clock',
      'New values lose against old ones',
      { lost: 2 },
    ),
    row(
      '02:20',
      'Palma is dark, the whole building',
      has('second'),
      'Hilo takes over',
      'Five mountains, and nobody’s listening',
      { lost: 14 },
    ),
    row(
      '04:00',
      'A new version with a flaw is sent out',
      has('waves'),
      'Only Alice notices it',
      'All five are down',
      { lost: 8 },
    ),
  ]
  // An outbox sends things again when the answer is lost. Without a number, that’s a second alarm.
  const again = has('outbox') && !has('number') ? 4 : 0
  return {
    rows,
    cost: on.reduce((n, g) => n + guards[g].cost, 0),
    lost: rows.reduce((n, r) => n + r.lost, 0),
    late: rows.reduce((n, r) => n + r.late, 0),
    twice: rows.reduce((n, r) => n + r.twice, 0) + again,
  }
}
