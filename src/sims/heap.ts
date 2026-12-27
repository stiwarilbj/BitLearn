import { compile } from '../run/minnow/index.ts'
import type { Did } from '../run/minnow/draft.ts'
import { bytecode, spellCode, tick, wake, type Code } from '../run/minnow/stack.ts'
import { dice } from './goal.ts'

// ——— Somebody else has that one: putting files together
export type Piece = { name: string; size: number; asks: { name: string; at: number }[] }
export type Unit = { file: string; say: string; gives: Piece[] }
export const units: Unit[] = [
  {
    file: 'main',
    say: 'the start',
    gives: [
      {
        name: 'main',
        size: 8,
        asks: [
          { name: 'blink', at: 2 },
          { name: 'measure', at: 5 },
        ],
      },
    ],
  },
  {
    file: 'lamp',
    say: 'everything about the light',
    gives: [
      { name: 'blink', size: 6, asks: [{ name: 'wait', at: 3 }] },
      { name: 'party', size: 7, asks: [{ name: 'blink', at: 1 }] },
    ],
  },
  {
    file: 'fog',
    say: 'reads the sensor',
    gives: [{ name: 'measure', size: 5, asks: [{ name: 'wait', at: 4 }] }],
  },
  { file: 'clock', say: 'can wait', gives: [{ name: 'wait', size: 4, asks: [] }] },
  { file: 'oldclock', say: 'can wait, too', gives: [{ name: 'wait', size: 9, asks: [] }] },
  { file: 'horn', say: 'makes noise', gives: [{ name: 'honk', size: 6, asks: [] }] },
]
export type Laid = Piece & { file: string; at: number }
export function link(files: string[], trim: boolean) {
  const all = files.flatMap((f) =>
      units.find((u) => u.file === f)!.gives.map((g) => ({ ...g, file: f })),
    ),
    twice = [...new Set(all.map((p) => p.name))].filter(
      (n) => all.filter((p) => p.name === n).length > 1,
    )
  // Whoever can be reached from main
  const need = new Set<string>()
  const walk = (n: string) => {
    if (need.has(n)) return
    need.add(n)
    all.find((p) => p.name === n)?.asks.forEach((a) => walk(a.name))
  }
  walk('main')
  let at = 0
  const laid: Laid[] = (trim ? all.filter((p) => need.has(p.name)) : all).map((p) => {
      const x = { ...p, at }
      at += p.size
      return x
    }),
    holes = laid.flatMap((p) =>
      p.asks.map((a) => ({
        from: p.name,
        at: p.at + a.at,
        name: a.name,
        to: laid.find((q) => q.name === a.name)?.at,
      })),
    ),
    missing = [...new Set(holes.filter((h) => h.to === undefined).map((h) => h.name))]
  return {
    laid,
    holes,
    missing,
    twice,
    size: at,
    idle: all.filter((p) => !need.has(p.name)).map((p) => p.name),
  }
}

// ——— A machine that doesn’t exist: gluing its words together
export const vmText = `let sum = 0
let i = 0
while i < 50 {
  sum = sum + i
  i = i + 1
}
show(sum)`
export const fetchCost = 4
type Word = { parts: Code[]; name: string }
export type Glue = [string, string]
const base = (() => {
  const x = compile(vmText)
  return bytecode(x.tree, x.info!)[0].code
})()
export function glued(glues: Glue[]) {
  const targets = new Set(base.flatMap((c) => (/^(jump|if|ifnot)$/.test(c.w) ? [c.n!] : [])))
  let list: (Word & { from: number })[] = base.map((c, i) => ({ parts: [c], name: c.w, from: i }))
  for (const [a, b] of glues) {
    const next: typeof list = []
    for (let i = 0; i < list.length; i++) {
      const x = list[i],
        y = list[i + 1]
      if (y && x.name === a && y.name === b && !targets.has(y.from)) {
        next.push({ parts: [...x.parts, ...y.parts], name: `${a}+${b}`, from: x.from })
        i++
      } else next.push(x)
    }
    list = next
  }
  // Run the real bytecode once, and count how often each place is reached.
  const seen = base.map(() => 0),
    book = [{ name: 'main', params: [], code: base }],
    v = wake(book)
  while (!v.over && v.steps < 20_000) {
    seen[v.frames[0].at]++
    tick(v, book)
  }
  const times = list.map((w) => seen[w.from]),
    fetches = times.reduce((n, t) => n + t, 0),
    works = seen.reduce((n, t) => n + t, 0)
  const pairs = new Map<string, { glue: Glue; times: number }>()
  list.forEach((w, i) => {
    const y = list[i + 1]
    if (!y || targets.has(y.from) || w.name === 'jump') return
    const k = w.name + '|' + y.name,
      p = pairs.get(k) ?? { glue: [w.name, y.name] as Glue, times: 0 }
    p.times += times[i]
    pairs.set(k, p)
  })
  return {
    list: list.map((w, i) => ({
      say: w.parts.map(spellCode).join(' · '),
      name: w.name,
      times: times[i],
      parts: w.parts.length,
    })),
    fetches,
    works,
    beats: fetches * fetchCost + works,
    pairs: [...pairs.values()].sort(
      (a, b) => b.times - a.times || a.glue.join().localeCompare(b.glue.join()),
    ),
    did: v.did as Did[],
  }
}

// ——— What nobody can reach
export type Thing = { name: string; x: number; y: number; size: number }
export const things: Thing[] = [
  { name: 'door', x: 0, y: 1, size: 0 },
  { name: 'lamp', x: 1, y: 0, size: 2 },
  { name: 'log', x: 1, y: 2, size: 1 },
  { name: 'plan', x: 2, y: 0, size: 2 },
  { name: 'page', x: 2, y: 2, size: 3 },
  { name: 'old', x: 3, y: 1, size: 4 },
  { name: 'copy', x: 4, y: 1, size: 4 },
  { name: 'photo', x: 4, y: 0, size: 8 },
  { name: 'note', x: 3, y: 2, size: 1 },
  { name: 'draft', x: 4, y: 2, size: 5 },
]
export const strings: [string, string][] = [
  ['door', 'lamp'],
  ['door', 'log'],
  ['lamp', 'plan'],
  ['log', 'page'],
  ['plan', 'old'],
  ['page', 'note'],
  ['old', 'copy'],
  ['copy', 'old'],
  ['copy', 'photo'],
  ['note', 'draft'],
]
export type Mark = { seen: string[]; todo: string[]; now?: string; swept: string[] }
export function follow(cut: string[]) {
  const alive = strings.filter((s) => !cut.includes(s.join('>'))),
    trail: Mark[] = [{ seen: [], todo: ['door'], swept: [] }]
  let seen: string[] = [],
    todo = ['door']
  while (todo.length) {
    const now = todo[0]
    seen = [...seen, now]
    todo = [
      ...todo.slice(1),
      ...alive.filter(([a, b]) => a === now && !seen.includes(b) && !todo.includes(b)).map(([, b]) => b),
    ]
    trail.push({ seen, todo, now, swept: [] })
  }
  const gone = things.filter((t) => !seen.includes(t.name)),
    swept: string[] = []
  for (const t of gone) {
    swept.push(t.name)
    trail.push({ seen, todo: [], now: t.name, swept: [...swept] })
  }
  return { trail, gone: gone.map((t) => t.name), room: gone.reduce((n, t) => n + t.size, 0), alive }
}

// ——— The young ones don’t stay long
export type Nap = { at: number; beats: number; kind: 'small' | 'large' }
export const houses = 400
export function raise(young: number, nursery: number, stay: number) {
  const roll = dice(11),
    old: { till: number; age: number }[] = [],
    naps: Nap[] = [],
    room = 64,
    made = houses
  let crib: { till: number; age: number }[] = [],
    copied = 0
  const film: { crib: number; alive: number; old: number; dead: number }[] = []
  for (let t = 0; t < made; t++) {
    const early = roll() * 100 < young
    crib.push({ till: t + (early ? 1 + Math.floor(roll() * 6) : 60 + Math.floor(roll() * 160)), age: 0 })
    if (crib.length >= nursery) {
      const live = crib.filter((o) => o.till > t)
      let beats = 2 + live.length * 3
      copied += live.length
      crib = []
      for (const o of live) {
        o.age++
        if (o.age >= stay) old.push(o)
        else crib.push(o)
      }
      naps.push({ at: t, beats, kind: 'small' })
      if (old.length + nursery > room) {
        const keep = old.filter((o) => o.till > t)
        beats = 6 + old.length + keep.length * 3
        old.splice(0, old.length, ...keep)
        naps.push({ at: t, beats, kind: 'large' })
      }
    }
    film.push({
      crib: crib.length,
      alive: crib.filter((o) => o.till > t).length,
      old: old.length,
      dead: old.filter((o) => o.till <= t).length,
    })
  }
  return {
    naps,
    film,
    copied,
    beats: naps.reduce((n, p) => n + p.beats, 0),
    longest: Math.max(0, ...naps.map((p) => p.beats)),
  }
}
// The same houses without a nursery: everything lies in one place, and each time it’s full, all of it is searched.
export function together(young: number) {
  const roll = dice(11),
    naps: Nap[] = []
  let all: number[] = []
  for (let t = 0; t < houses; t++) {
    const early = roll() * 100 < young
    all.push(t + (early ? 1 + Math.floor(roll() * 6) : 60 + Math.floor(roll() * 160)))
    if (all.length >= 64) {
      const live = all.filter((o) => o > t)
      naps.push({ at: t, beats: 6 + all.length + live.length * 3, kind: 'large' })
      all = live
      if (all.length > 56) break
    }
  }
  return {
    naps,
    beats: naps.reduce((n, p) => n + p.beats, 0),
    longest: Math.max(0, ...naps.map((p) => p.beats)),
  }
}

// ——— Count who’s holding on
export const holdText = `lamp = box
plan = box
lamp.plan = plan
lamp = none
plan = none`
export type Box = { id: number; name: string; count: number; gone: boolean }
export type Tie = { from: string; to: number; how: string; weak: boolean }
export type Look = { boxes: Box[]; ties: Tie[]; line: number; freed: number[] }
export function hold(text: string): { looks: Look[] } | { wrong: string } {
  const boxes: Box[] = [],
    vars = new Map<string, number | undefined>(),
    fields = new Map<string, { to: number; weak: boolean }>(),
    looks: Look[] = []
  const shoot = (line: number, freed: number[]) =>
    looks.push({
      boxes: boxes.map((b) => ({ ...b })),
      ties: [
        ...[...vars].flatMap(([n, to]) =>
          to === undefined ? [] : [{ from: n, to, how: n, weak: false }],
        ),
        ...[...fields].map(([k, f]) => ({
          from: k.split('.')[0],
          to: f.to,
          how: '.' + k.split('.')[1],
          weak: f.weak,
        })),
      ],
      line,
      freed,
    })
  let freed: number[] = []
  const let_go = (id: number | undefined) => {
      if (id === undefined) return
      const b = boxes[id]
      if (--b.count > 0 || b.gone) return
      b.gone = true
      freed.push(id)
      for (const [k, f] of [...fields]) {
        if (k.startsWith(id + '.')) {
          fields.delete(k)
          if (!f.weak) let_go(f.to)
        } else if (f.weak && f.to === id) fields.delete(k)
      }
    },
    grab = (id: number) => boxes[id].count++
  const list = text.split('\n')
  if (list.length > 14) return { wrong: 'That’s more than 14 lines.' }
  shoot(-1, [])
  for (let i = 0; i < list.length; i++) {
    const s = list[i].replace(/#.*|\/\/.*/, '').trim()
    if (!s) continue
    freed = []
    const m = /^([a-z]\w*)(?:\.([a-z]\w*))?\s*=\s*(weak\s+)?([a-z]\w*)$/i.exec(s)
    if (!m) return { wrong: `Line ${i + 1}: it should look like “a = box”, “a.next = b” or “a = none”.` }
    const [, who, field, weak, what] = m
    let to: number | undefined
    if (what === 'box') {
      if (boxes.length >= 6) return { wrong: 'Six boxes are enough here.' }
      if (field || weak) return { wrong: `Line ${i + 1}: give the new box a name first.` }
      to = boxes.push({ id: boxes.length, name: who, count: 0, gone: false }) - 1
    } else if (what !== 'none') {
      if (vars.get(what) === undefined)
        return { wrong: `Line ${i + 1}: “${what}” doesn’t hold a box right now.` }
      to = vars.get(what)
    }
    if (weak && !field)
      return { wrong: `Line ${i + 1}: “weak” only works inside of a box, as in “a.back = weak b”.` }
    if (field) {
      const at = vars.get(who)
      if (at === undefined) return { wrong: `Line ${i + 1}: “${who}” doesn’t hold a box right now.` }
      const k = at + '.' + field,
        old = fields.get(k)
      if (to !== undefined && !weak) grab(to)
      if (to === undefined) fields.delete(k)
      else fields.set(k, { to, weak: !!weak })
      if (old && !old.weak) let_go(old.to)
    } else {
      const old = vars.get(who)
      if (to !== undefined) grab(to)
      vars.set(who, to)
      let_go(old)
    }
    shoot(i, freed)
  }
  return { looks }
}
// Boxes that are still there, although no name leads to them
export function lost(l: Look) {
  const seen = new Set<number>(),
    walk = (id: number) => {
      if (seen.has(id)) return
      seen.add(id)
      l.ties.filter((t) => t.from === String(id)).forEach((t) => walk(t.to))
    }
  l.ties.filter((t) => !/^\d+$/.test(t.from)).forEach((t) => walk(t.to))
  return l.boxes.filter((b) => !b.gone && !seen.has(b.id))
}
export const ringed = (l: Look[]) =>
  l.some((x) => {
    const reach = (from: number, to: number, seen = new Set<number>()): boolean =>
      x.ties
        .filter((t) => t.from === String(from))
        .some((t) => t.to === to || (!seen.has(t.to) && reach(t.to, to, seen.add(t.to))))
    return x.boxes.some((b) => !b.gone && reach(b.id, b.id))
  })

// ——— Which bark is it?
export const animals = ['dog', 'cat', 'frog', 'crow', 'seal', 'bee'] as const
export type Animal = (typeof animals)[number]
export const barks: Record<Animal, string> = {
  dog: 'woof',
  cat: 'meow',
  frog: 'ribbit',
  crow: 'caw',
  seal: 'ark',
  bee: 'bzz',
}
export const searchCost = 12
export type Memo = 'none' | 'one' | 'four'
export function barked(row: Animal[], memo: Memo) {
  let known: Animal[] = []
  const calls = row.map((a) => {
    const at = known.indexOf(a),
      full = memo === 'four' && known.length > 4
    let beats: number
    const hit = memo !== 'none' && at >= 0 && !full
    if (memo === 'none') beats = searchCost
    else if (hit) beats = 1 + at + 1
    else {
      beats = (full ? 0 : known.length) + searchCost
      if (memo === 'one') known = [a]
      else if (!known.includes(a)) known = [...known, a]
    }
    return { a, hit, beats, known: known.length > 4 ? [] : [...known], lost: known.length > 4 }
  })
  return {
    calls,
    beats: calls.reduce((n, c) => n + c.beats, 0),
    searches: calls.filter((c) => !c.hit).length,
    kinds: new Set(row).size,
  }
}
export const herd: Animal[] = [
  'dog',
  'cat',
  'frog',
  'dog',
  'cat',
  'frog',
  'dog',
  'cat',
  'frog',
  'dog',
  'cat',
  'frog',
]

// ——— Only the busy parts
export const jobs = [
  { name: 'draw_fog', size: 6, share: 1000 },
  { name: 'move_ship', size: 4, share: 400 },
  { name: 'play_sound', size: 5, share: 60 },
  { name: 'open_menu', size: 9, share: 8 },
  { name: 'load_map', size: 14, share: 1 },
  { name: 'show_help', size: 12, share: 1 },
]
export const speeds = {
  read: { compile: 0, run: 20 },
  quick: { compile: 60, run: 6 },
  best: { compile: 2400, run: 1 },
} as const
export type Tier = keyof typeof speeds
export const lengths = { page: 1, game: 200 } as const
export function busy(quick: number, best: number, times: number) {
  const rows = jobs.map((j) => {
    const calls = j.share * times,
      parts: { tier: Tier; compile: number; run: number; calls: number }[] = []
    const stops: [Tier, number, number][] = [
      ['read', 0, Math.min(quick, best)],
      ['quick', quick, Math.max(quick, best)],
      ['best', best, Infinity],
    ]
    for (const [tier, from, to] of stops) {
      const n = Math.max(0, Math.min(calls, to) - from)
      if (!n || from >= to) continue
      const s = speeds[tier]
      parts.push({ tier, compile: s.compile * j.size, run: s.run * j.size * n, calls: n })
    }
    return { ...j, calls, parts, beats: parts.reduce((n, p) => n + p.compile + p.run, 0) }
  })
  return { rows, beats: rows.reduce((n, r) => n + r.beats, 0) }
}
export const marks = [0, 10, 100, 1000, 10000, Infinity]

// ——— A bet you can lose
export type Bet = 'none' | 'whole' | 'number'
export type Sort = 'whole' | 'decimal' | 'text'
export const rounds = 5000
export type Guest = { first: number; every: number; text: number }
export const guests: Guest = { first: 3000, every: 10, text: 4200 }
export const sortAt = (i: number, g: Guest): Sort =>
  g.text && i === g.text
    ? 'text'
    : g.first && i >= g.first && (i - g.first) % g.every === 0
      ? 'decimal'
      : 'whole'
export const prices = { slow: 12, whole: 1, number: 2, guard: 1, lost: 150, build: 400, warm: 100 }
export function wager(bet: Bet, guard: boolean, tries: number, g: Guest = guests) {
  let beats = 0,
    fast = false,
    warm = 0,
    losses = 0,
    wrong = 0,
    slow = 0
  const film: { from: number; to: number; how: 'slow' | 'fast' }[] = [],
    note = (i: number, how: 'slow' | 'fast') => {
      const l = film.at(-1)
      if (l && l.how === how) l.to = i + 1
      else film.push({ from: i, to: i + 1, how })
    }
  for (let i = 0; i < rounds; i++) {
    const s = sortAt(i, g),
      fits = s === 'whole' || (bet === 'number' && s === 'decimal')
    if (fast) {
      if (guard) beats += prices.guard
      if (fits || !guard) {
        beats += bet === 'whole' ? prices.whole : prices.number
        if (!fits) wrong++
        note(i, 'fast')
        continue
      }
      losses++
      beats += prices.lost
      fast = false
      warm = 0
    }
    beats += prices.slow
    slow++
    note(i, 'slow')
    warm++
    if (bet !== 'none' && losses < tries && warm >= prices.warm) {
      beats += prices.build
      fast = true
    }
  }
  return { beats, losses, wrong, slow, film }
}
