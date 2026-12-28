// The numbers behind the simulators of “Often Offline”

// ——— The mountain without a line
export type Kept = 'stars' | 'rules' | 'keys' | 'numbers' | 'outbox' | 'videos'
export const duties: { say: string; needs: Kept[]; disk?: boolean }[] = [
  { say: 'Take pictures', needs: [], disk: true },
  { say: 'Find flashes in them', needs: ['stars'] },
  { say: 'Log in at the telescope', needs: ['keys'] },
  { say: 'Give new entries a number', needs: ['numbers'] },
  { say: 'Decide who may observe', needs: ['rules', 'keys'] },
  { say: 'Remember what has to be sent', needs: ['outbox'] },
]
export function alone(s: { kept: readonly Kept[]; days: number }) {
  const works = duties.map((d) => d.needs.every((k) => s.kept.includes(k)) && (!d.disk || s.days > 0))
  return {
    works,
    count: works.filter(Boolean).length,
    tb: s.days * 4 + (s.kept.includes('stars') ? 4 : 0) + (s.kept.includes('videos') ? 20 : 0),
  }
}

// ——— What did I miss?
export type Ask = 'all' | 'clock' | 'number'
export type Change = { no: number; at: number; star: string; how: 'new' | 'gone' }
// The tablet was last here at 10:00. Its own clock is a few minutes fast.
export const changes: Change[] = [
  { no: 41, at: 2, star: 'Mira', how: 'new' },
  { no: 42, at: 4, star: 'Vega', how: 'new' },
  { no: 43, at: 9, star: 'Algol', how: 'gone' },
  { no: 44, at: 15, star: 'Izar', how: 'new' },
  { no: 45, at: 22, star: 'Naos', how: 'gone' },
  { no: 46, at: 31, star: 'Spica', how: 'new' },
]
export function missed(s: { ask: Ask; fast: number; stones: boolean }) {
  const got = changes.filter(
      (c) =>
        (s.ask === 'clock' ? c.at > s.fast : true) && (c.how === 'new' || (s.stones && s.ask !== 'all')),
    ),
    lost = changes.filter((c) => c.how === 'new' && !got.includes(c)),
    // Whoever gets everything replaces everything. So there, nothing deleted stays behind.
    ghosts = s.ask === 'all' ? [] : changes.filter((c) => c.how === 'gone' && !got.includes(c))
  return { got, lost, ghosts, sent: s.ask === 'all' ? 40_000 : got.length }
}

// ——— Three hours of satellite
export const freight = [
  { key: 'alerts', name: 'The 600 best flashes', say: 'Others are waiting for them', gb: 0.05, worth: 5 },
  {
    key: 'entries',
    name: 'Tonight’s entries',
    say: 'So that the catalog is complete',
    gb: 0.2,
    worth: 4,
  },
  { key: 'cuts', name: 'Small cuts around each flash', say: 'Enough to check them', gb: 0.6, worth: 4 },
  {
    key: 'thumbs',
    name: 'A small version of each picture',
    say: 'Was the sky clear?',
    gb: 1.2,
    worth: 3,
  },
  { key: 'full', name: 'One picture in full size', say: 'The prettiest one', gb: 4, worth: 2 },
  {
    key: 'logs',
    name: 'What the machines wrote down',
    say: 'For the repair on Monday',
    gb: 0.9,
    worth: 1,
  },
] as const
export type Load = (typeof freight)[number]['key']
export function sent(s: { order: readonly Load[]; resume: boolean }) {
  // 2 Mbit/s for three hours. The line breaks after 50 and after 110 minutes.
  const speed = 0.9 / 60,
    breaks = [50, 110, 180]
  let t = 0,
    wasted = 0
  const parts: { key: Load; from: number; to: number; ok: boolean }[] = [],
    done: Load[] = []
  let at = 0
  for (const key of s.order) {
    let left: number = freight.find((f) => f.key === key)!.gb
    const whole = left
    while (left > 1e-9 && at < breaks.length) {
      const room = breaks[at] - t,
        need = left / speed
      if (need <= room + 1e-9) {
        parts.push({ key, from: t, to: t + need, ok: true })
        t += need
        left = 0
        done.push(key)
      } else {
        parts.push({ key, from: t, to: breaks[at], ok: s.resume })
        if (s.resume) left -= room * speed
        else {
          wasted += room
          left = whole
        }
        t = breaks[at++]
      }
    }
  }
  return {
    parts,
    done,
    wasted,
    worth: done.reduce((n, k) => n + freight.find((f) => f.key === k)!.worth, 0),
    first: done.includes('alerts') ? parts.find((p) => p.key === 'alerts' && p.ok)!.to : 999,
  }
}

// ——— Two notes about one night
export const fields = ['Weather', 'Brightness', 'Note'] as const
export const before = ['clear', '6.2', '–'],
  pilar = ['windy', '9.1', 'look at the east side'],
  elin = ['fog later', '9.0', 'ask Kai']
export type Merge = 'last' | 'field' | 'both'
export function merged(s: { how: Merge; p: readonly number[]; e: readonly number[] }) {
  const rows = fields.map((_, i) => {
    const a = s.p.includes(i),
      b = s.e.includes(i)
    if (s.how === 'last')
      return {
        say: s.e.length ? (b ? elin[i] : before[i]) : a ? pilar[i] : before[i],
        lost: a && s.e.length ? 1 : 0,
        ask: 0,
      }
    if (a && b)
      return s.how === 'field'
        ? { say: elin[i], lost: 1, ask: 0 }
        : { say: `${pilar[i]} / ${elin[i]}`, lost: 0, ask: 1 }
    return { say: a ? pilar[i] : b ? elin[i] : before[i], lost: 0, ask: 0 }
  })
  return {
    rows,
    lost: rows.reduce((n, r) => n + r.lost, 0),
    asked: rows.reduce((n, r) => n + r.ask, 0),
    edits: s.p.length + s.e.length,
  }
}

// ——— Typing together: every letter has a name and knows which letter it stands behind
export type Name = `${number}${'a' | 'b'}`
export type Letter = { id: Name; ch: string; gone: boolean }
export type Move =
  { do: 'add'; id: Name; after: Name | ''; ch: string; at: number } | { do: 'cut'; id: Name; at: number }
export type Sheet = { letters: Letter[]; clock: number }
const no = (id: Name) => parseInt(id)
const later = (a: Name, b: Name) => no(a) > no(b) || (no(a) === no(b) && a > b)
export const sheet = (text: string): Sheet => ({
  letters: [...text].map((ch, i) => ({ id: `${i + 1}a`, ch, gone: false })),
  clock: text.length,
})
export const text = (s: Sheet) =>
  s.letters
    .filter((l) => !l.gone)
    .map((l) => l.ch)
    .join('')
export function put(s: Sheet, m: Move): Sheet {
  if (m.do === 'cut')
    return { ...s, letters: s.letters.map((l) => (l.id === m.id ? { ...l, gone: true } : l)) }
  if (s.letters.some((l) => l.id === m.id)) return s
  let i = m.after ? s.letters.findIndex((l) => l.id === m.after) + 1 : 0
  // Two letters behind the same one: the later name comes first, on both sides
  while (i < s.letters.length && later(s.letters[i].id, m.id)) i++
  const letters = [...s.letters]
  letters.splice(i, 0, { id: m.id, ch: m.ch, gone: false })
  return { letters, clock: Math.max(s.clock, no(m.id)) }
}
/** What somebody typed: the difference between two texts, as moves */
export function typed(s: Sheet, next: string, who: 'a' | 'b'): { sheet: Sheet; moves: Move[] } {
  const was = text(s),
    moves: Move[] = []
  let from = 0
  while (from < was.length && from < next.length && was[from] === next[from]) from++
  let tail = 0
  while (
    tail < was.length - from &&
    tail < next.length - from &&
    was[was.length - 1 - tail] === next[next.length - 1 - tail]
  )
    tail++
  const seen = s.letters.filter((l) => !l.gone)
  for (let i = was.length - tail - 1; i >= from; i--) moves.push({ do: 'cut', id: seen[i].id, at: i })
  let after: Name | '' = from ? seen[from - 1].id : '',
    clock = s.clock
  for (let i = from; i < next.length - tail; i++) {
    const id: Name = `${++clock}${who}`
    moves.push({ do: 'add', id, after, ch: next[i], at: i })
    after = id
  }
  return { sheet: moves.reduce(put, s), moves }
}
/** The naive way: “third letter from the left”, no matter what has happened there since */
export const blind = (was: string, moves: readonly Move[]) =>
  moves.reduce(
    (t, m) =>
      m.do === 'cut' ? t.slice(0, m.at) + t.slice(m.at + 1) : t.slice(0, m.at) + m.ch + t.slice(m.at),
    was,
  )

// ——— Numbers for the road
export type Way = 'ask' | 'own' | 'block' | 'dice' | 'name'
export function numbers(s: { way: Way; block: number; days: number }) {
  // Four new entries a minute, for ten hours: 2,400 a night
  const need = s.days * 2400
  return {
    need,
    stops:
      s.way === 'ask'
        ? s.days
          ? 1
          : 0
        : s.way === 'block' && need > s.block
          ? Math.floor(s.block / 2400) + 1
          : 0,
    twice: s.way === 'own' ? need : 0,
    digits: { ask: 11, own: 11, block: 11, dice: 36, name: 19 }[s.way],
    unused: s.way === 'block' ? Math.max(0, s.block - need) : 0,
  }
}

// ——— Trust, but check at home
export type Check = 'who' | 'seen' | 'sane' | 'age'
export const parcel = [
  { say: 'Pilar: Mira is 9.1', bad: null },
  { say: 'Pilar: Mira is 9.1 (sent again)', bad: 'seen' },
  { say: 'Pilar: fog since two o’clock', bad: null },
  { say: 'Somebody who left in March: delete Vega', bad: 'who' },
  { say: 'Pilar: Izar is 9,100', bad: 'sane' },
  { say: 'Pilar: two new flashes', bad: null },
] as const
export function gate(on: readonly Check[]) {
  const rows = parcel.map((p) => ({
    ...p,
    in: on.includes('age') ? false : !(p.bad && on.includes(p.bad)),
  }))
  return {
    rows,
    slipped: rows.filter((r) => r.bad && r.in).length,
    lost: rows.filter((r) => !r.bad && !r.in).length,
  }
}

// ——— The snowed-in station
export type First = 'old' | 'new' | 'small'
export function snowed(s: { first: First; disk: number; share: number }) {
  // 4 TB per night. The line takes 10.8 TB a day, and pictures can be squeezed to 70 percent.
  const line: number[] = []
  let left = 0,
    full = 0,
    back = 99
  for (let d = 0; d <= 24; d++) {
    if (d < 11) left += 4
    else {
      // What the backlog leaves free is for tonight’s pictures. If that isn’t enough, they join the backlog.
      const tonight = Math.max(0, 4 - 10.8 * (1 - s.share / 100))
      left = Math.max(0, left + tonight - 10.8 * (s.share / 100))
    }
    if (left > s.disk) {
      full += d < 11 ? 1 : 0
      left = s.disk
    }
    line.push(left)
    if (d >= 11 && left === 0 && back === 99) back = d - 10
  }
  return {
    line,
    full,
    back,
    // When is the catalog complete? The small things first: minutes. Behind 44 TB: days.
    catalog: s.first === 'small' ? 0.5 : s.first === 'new' ? 24 * (back - 1) : 24 * back,
    // Tonight’s flashes only get out in time if the backlog leaves some room
    alert: s.share > 90 ? 900 : s.first === 'old' ? 400 : 20,
  }
}
