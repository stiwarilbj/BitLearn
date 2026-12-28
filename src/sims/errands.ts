import { dice } from './plans.ts'

// The numbers behind the simulators of “Long Errands”

// ——— A job that takes three weeks
export type Night = 'new' | 'again' | 'cut'
export function weeks(s: { every: number; save: number }) {
  const days: { how: Night; saved: boolean }[] = []
  let at = 0,
    safe = 0,
    best = 0,
    saves = 0
  while (at < 21 && days.length < 63) {
    at++
    const day = { how: (at > best ? 'new' : 'again') as Night, saved: false }
    best = Math.max(best, at)
    if (s.save && at % s.save === 0 && at > safe) {
      safe = at
      saves++
      day.saved = true
    }
    if ((days.length + 1) % s.every === 0 && at < 21) at = safe
    days.push(day)
  }
  return {
    days,
    done: at === 21 ? days.length : 999,
    saves,
    again: days.filter((d) => d.how === 'again').length,
  }
}

// ——— Write down every step
export const errand = [
  'Look up the star',
  'Book a telescope',
  'Write to Elin',
  'Get the picture',
  'File it',
]
export type Diary = {
  at: number
  notes: number
  up: boolean
  did: number[]
  crashes: number
  replayed: boolean
}
export const morning = (): Diary => ({
  at: 0,
  notes: 0,
  up: true,
  did: [0, 0, 0, 0, 0],
  crashes: 0,
  replayed: false,
})
export const onward = (d: Diary, diary: boolean): Diary => ({
  ...d,
  at: d.at + 1,
  notes: diary ? d.at + 1 : 0,
  did: d.did.map((n, i) => (i === d.at ? n + 1 : n)),
  replayed: false,
})
export const lights = (d: Diary): Diary => ({ ...d, up: false, at: 0, crashes: d.crashes + 1 })
export const awake = (d: Diary, diary: boolean): Diary => ({
  ...d,
  up: true,
  at: diary ? d.notes : 0,
  replayed: diary && d.notes > 0,
})

// ——— Wake me in nine days
export type Bell = 'all' | 'sorted' | 'memory'
export function bells(s: { way: Bell; count: number; every: number; spread: number }) {
  const due = s.count / (9 * 86400),
    looked = s.way === 'all' ? s.count / s.every : s.way === 'sorted' ? due + 1 / s.every : 0,
    // One in five wants to be woken at exactly 22:00
    rush = s.count / 5
  return {
    looked,
    late: s.way === 'memory' ? 0 : s.every,
    lost: s.way === 'memory' ? s.count : 0,
    peak: s.spread ? rush / (s.spread * 60) : rush,
  }
}

// ——— When step four says no
export const plain = ['Set money aside', 'Book Palma', 'Book the Andes'] as const
export function saga(s: { news: number; fails: number; undo: readonly number[] }) {
  const order = [...plain.keys()].map(Number) as number[]
  order.splice(s.news, 0, 3)
  const steps = order.map((k, i) => ({
    k,
    how:
      i > s.fails
        ? 'never'
        : i === s.fails
          ? 'failed'
          : s.fails > 3
            ? 'done'
            : k < 3 && s.undo.includes(k)
              ? 'undone'
              : 'left',
  }))
  return { steps, left: s.fails > 3 ? 0 : steps.filter((x) => x.how === 'left').length }
}

// ——— Waiting for a person
export function people(s: { remind: number; deputy: number }) {
  const d = dice(5),
    all = Array.from({ length: 100 }, (_, i) => {
      const a = d(),
        b = d(),
        c = d(),
        own = i < 55 ? 0.2 + a * 3 : i < 80 ? 6 + a * 14 : i < 92 ? 30 + a * 120 : Infinity
      let at = own,
        mails = 1,
        by = 'self'
      if (s.remind && own > s.remind) {
        mails++
        // A reminder helps every second person who’s there at all
        if (own < Infinity && b < 0.6) at = Math.min(at, s.remind + 0.3 + c * 2)
      }
      if (s.deputy && at > s.deputy) {
        mails++
        at = Math.min(at, s.deputy + 0.5 + c * 3)
        by = 'deputy'
      }
      return { at, mails, by }
    }),
    sorted = all.map((x) => x.at).sort((a, b) => a - b)
  return {
    line: Array.from({ length: 73 }, (_, h) => all.filter((x) => x.at <= h).length),
    slow: sorted[94],
    stuck: all.filter((x) => x.at === Infinity).length,
    mails: all.reduce((n, x) => n + x.mails, 0) / 100,
    deputy: all.filter((x) => x.by === 'deputy').length,
  }
}

// ——— Change the recipe midway
export type Swap = 'all' | 'wait' | 'each'
export const old = (day: number) =>
  Math.round(3880 * Math.max(0, 1 - day / 21) + 120 * Math.max(0, 1 - day / 28))
export function swapped(s: { way: Swap; gone: number }) {
  const days = Array.from({ length: 36 }, (_, d) => d),
    line = {
      old: days.map((d) => (s.way === 'all' ? 0 : s.way === 'each' && d > s.gone ? 0 : old(d))),
      new: days.map((d) =>
        s.way === 'all'
          ? 1714 + (4000 - 1714) * Math.min(1, d / 21)
          : s.way === 'wait'
            ? d < 28
              ? 0
              : 4000 * ((d - 28) / 21)
            : 4000 * Math.min(1, d / 21),
      ),
    }
  return {
    line,
    // Everyone past the third of seven steps has a diary that no longer fits
    broken: s.way === 'all' ? 2286 : s.way === 'each' ? old(s.gone) : 0,
    refused: s.way === 'wait' ? 28 * 190 : 0,
    days: s.way === 'all' ? 0 : s.way === 'wait' ? 28 : s.gone,
  }
}

// ——— Ten thousand at once
export type Fair = 'one' | 'turns' | 'cap'
export function lineup(s: { way: Fair; helpers: number; minute: number }) {
  const h = s.helpers,
    cap = Math.round(h * 0.2),
    who = (t: number) =>
      Array.from({ length: h }, (_, k) => {
        const i = t * h + k
        if (s.way === 'one') return i < 9000 ? 'big' : i < 9990 ? 'small' : ''
        if (s.way === 'turns')
          return i < 1000 ? (i % 100 === 0 ? 'big' : 'small') : i < 9990 ? 'big' : ''
        if (k < cap) return t * cap + k < 9000 ? 'big' : ''
        return t * (h - cap) + (k - cap) < 990 ? 'small' : ''
      })
  return {
    now: who(s.minute),
    small: Math.ceil(s.way === 'one' ? 9990 / h : s.way === 'turns' ? 1000 / h : 990 / (h - cap)),
    all: Math.ceil(s.way === 'cap' ? 9000 / cap : 9990 / h),
    idle: s.way === 'cap' ? Math.round(100 * (1 - 9990 / (h * Math.ceil(9000 / cap)))) : 0,
  }
}

// ——— From a flash to a spectrum
export type Guard = 'diary' | 'key' | 'alarm' | 'deputy' | 'undo' | 'lock' | 'own'
export function trip(on: readonly Guard[]) {
  const has = (g: Guard) => on.includes(g),
    out: { day: number; say: string; bad: boolean }[] = []
  let twice = 0,
    left = 0,
    done = true
  const note = (day: number, say: string, bad = false) => out.push({ day, say, bad })
  note(1, 'A flash. The errand books Palma, and then the power goes out.')
  if (!has('diary')) {
    note(1, 'After the restart, nobody remembers this errand.', true)
    return { out, twice, left: 1, done: false, blocked: has('lock') ? 1 : 0 }
  }
  if (has('key'))
    note(1, 'The diary doesn’t know whether it worked. It asks again, with the same key: one booking.')
  else {
    note(1, 'The diary doesn’t know whether it worked. It asks again: Palma is booked twice.', true)
    twice = 1
  }
  if (has('deputy')) note(3, 'Elin has to say yes, but is on vacation. After a day, Kai is asked.')
  else {
    note(3, 'Elin has to say yes, but is on vacation. The errand waits, and the star fades.', true)
    done = false
  }
  if (done) {
    if (has('undo'))
      note(5, 'Hilo says it’s too cloudy. The booking there is returned, and the Cape takes over.')
    else {
      note(5, 'Hilo says it’s too cloudy. The Cape takes over, but Hilo stays booked for nothing.', true)
      left = 1
    }
    if (has('alarm'))
      note(9, 'The alarm in the database rings: time for the second picture. The spectrum is there.')
    else {
      note(9, 'The program was supposed to wake up today, but it was replaced on Tuesday.', true)
      done = false
    }
  }
  if (has('lock'))
    note(9, 'By the way: the star was locked for nine days. Nobody else could work with it.', true)
  return { out, twice, left, done, blocked: has('lock') ? 1 : 0 }
}
