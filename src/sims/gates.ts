// The numbers behind the simulators of “Gates You Can Trust”

// ——— Three nets with different meshes. 24 mistakes fall from the top.
export type Net = 'small' | 'middle' | 'big'
// How many tests of each kind it takes until this mistake gets stuck. Infinity: never.
type Slip = { kind: 'inside' | 'between' | 'whole'; small: number; middle: number; big: number }
export const slips: readonly Slip[] = Array.from({ length: 24 }, (_, i) => {
  if (i < 14) return { kind: 'inside', small: 20 * (i + 1), middle: 14 + 12 * i, big: 8 + 6 * i }
  if (i < 20) return { kind: 'between', small: Infinity, middle: 8 * (i - 13), big: 10 + 8 * (i - 14) }
  return { kind: 'whole', small: Infinity, middle: Infinity, big: 4 * (i - 19) }
})
export const nets = {
  small: { name: 'Small tests', seconds: 0.03, find: 2 },
  middle: { name: 'Middle ones', seconds: 3, find: 15 },
  big: { name: 'Big ones', seconds: 20, find: 60 },
} as const
export function fall(n: Record<Net, number>) {
  const where = slips.map(
      (s) => (['small', 'middle', 'big'] as const).find((k) => n[k] >= s[k]) ?? null,
    ),
    stuck = where.filter((w): w is Net => !!w)
  return {
    where,
    caught: stuck.length,
    minutes: (['small', 'middle', 'big'] as const).reduce((t, k) => t + n[k] * nets[k].seconds, 0) / 60,
    // Minutes that somebody needs, on average, to find the line behind a red test
    find: stuck.length ? stuck.reduce((t, k) => t + nets[k].find, 0) / stuck.length : 0,
  }
}

// ——— Five gates in a row. A hundred broken changes want to get through.
export const gates = [
  { key: 'browser', name: 'Click through the app', min: 14, stops: 0.25 },
  { key: 'small', name: 'Small tests', min: 2, stops: 0.35 },
  { key: 'libs', name: 'Look for old libraries', min: 1.5, stops: 0.05 },
  { key: 'style', name: 'Check the style', min: 0.3, stops: 0.2 },
  { key: 'types', name: 'Check the types', min: 0.5, stops: 0.15 },
] as const
export type Gate = (typeof gates)[number]['key']
export function inARow(order: readonly Gate[], together: boolean) {
  const row = order.map((k) => gates.find((g) => g.key === k)!)
  let left = 1,
    wait = 0
  const lines = row.map((g) => {
    const before = left
    left *= 1 - g.stops
    wait += before * g.min
    return { ...g, before: before * 100, stopped: (before - left) * 100 }
  })
  const all = row.reduce((t, g) => t + g.min, 0),
    longest = Math.max(...row.map((g) => g.min))
  // Side by side, the quickest gate that finds something answers first.
  let open = 1,
    first = 0
  for (const g of [...row].sort((a, b) => a.min - b.min)) {
    first += open * g.stops * g.min
    open *= 1 - g.stops
  }
  first += open * longest
  return {
    lines,
    through: left * 100,
    red: together ? first : wait,
    paid: together ? all : wait,
    green: together ? longest : all,
  }
}

// ——— Six commits, three runs each. Which tests change their mind although nothing has changed?
export const moods = [
  { key: 'wind', name: 'may it run?', runs: '000 000 000 000 000 000', real: false },
  { key: 'last', name: 'last cabin', runs: '000 000 010 000 100 000', real: false },
  { key: 'season', name: 'season ticket', runs: '000 111 000 000 000 000', real: true },
  { key: 'map', name: 'map loads', runs: '010 000 001 010 000 000', real: false },
  { key: 'login', name: 'login', runs: '000 000 000 000 000 000', real: false },
  { key: 'total', name: 'sum of the bill', runs: '000 000 000 000 111 111', real: true },
  { key: 'seats', name: 'free seats', runs: '000 000 100 000 000 010', real: false },
  { key: 'hours', name: 'opening hours', runs: '000 000 000 000 000 000', real: false },
] as const
export type Mood = (typeof moods)[number]['key']
const beats = (s: string) => [...s.replaceAll(' ', '')].map(Number)
export const turnsRed = (k: Mood) => beats(moods.find((m) => m.key === k)!.runs)
export function mood(aside: readonly Mood[]) {
  const runs = Array.from({ length: 18 }, (_, i) => {
    const red = moods.filter((m) => !aside.includes(m.key) && beats(m.runs)[i]),
      truth = moods.some((m) => m.real && beats(m.runs)[i])
    return { red: red.length > 0, truth, wrong: red.length > 0 !== truth }
  })
  return {
    runs,
    red: runs.filter((r) => r.red).length,
    meant: runs.filter((r) => r.red && r.truth).length,
    // Red without a reason, or green although something is broken
    wrong: runs.filter((r) => r.wrong).length,
    lost: moods.filter((m) => m.real && aside.includes(m.key)).length,
  }
}

// ——— Mutants: somebody changes one spot in the program. Does any test notice?
type Fare = (age: number, guests: number) => number
const fare =
  (
    child = (a: number) => a < 6,
    zero = 0,
    young = (a: number) => a < 16,
    half = 12,
    full = 24,
    group = (g: number) => g >= 10,
    less = -4,
  ): Fare =>
  (age, guests) =>
    child(age) ? zero : young(age) ? half : full + (group(guests) ? less : 0)
export const fareLines = [
  'def fare(age, guests):',
  '    if age < 6:',
  '        return 0',
  '    if age < 16:',
  '        return 12',
  '    price = 24',
  '    if guests >= 10:',
  '        price -= 4',
  '    return price',
]
export const mutants: readonly { line: number; from: string; to: string; run: Fare }[] = [
  { line: 1, from: '< 6', to: '<= 6', run: fare((a) => a <= 6) },
  { line: 2, from: '0', to: '1', run: fare(undefined, 1) },
  { line: 3, from: '< 16', to: '<= 16', run: fare(undefined, undefined, (a) => a <= 16) },
  { line: 4, from: '12', to: '13', run: fare(undefined, undefined, undefined, 13) },
  { line: 5, from: '24', to: '25', run: fare(undefined, undefined, undefined, undefined, 25) },
  {
    line: 6,
    from: '>= 10',
    to: '> 10',
    run: fare(undefined, undefined, undefined, undefined, undefined, (g) => g > 10),
  },
  {
    line: 7,
    from: '-= 4',
    to: '+= 4',
    run: fare(undefined, undefined, undefined, undefined, undefined, undefined, 4),
  },
]
export const checks = [
  { key: 'tour', name: 'call it for everybody', say: 'and don’t look at the result', at: [] },
  { key: 'baby', name: 'fare(3, 1) == 0', at: [3, 1] },
  { key: 'six', name: 'fare(6, 1) == 12', at: [6, 1] },
  { key: 'ten', name: 'fare(10, 1) == 12', at: [10, 1] },
  { key: 'sixteen', name: 'fare(16, 1) == 24', at: [16, 1] },
  { key: 'forty', name: 'fare(40, 1) == 24', at: [40, 1] },
  { key: 'crowd', name: 'fare(40, 30) == 20', at: [40, 30] },
  { key: 'exact', name: 'fare(40, 10) == 20', at: [40, 10] },
] as const
export type Check = (typeof checks)[number]['key']
const path = (age: number, guests: number) =>
  age < 6 ? [1, 2] : age < 16 ? [1, 3, 4] : [1, 3, 5, 6, ...(guests >= 10 ? [7] : []), 8]
export function mutate(on: readonly Check[]) {
  const seen = new Set<number>()
  const real = fare()
  for (const c of checks) {
    if (!on.includes(c.key)) continue
    const at: readonly (readonly number[])[] =
      c.key === 'tour'
        ? [
            [3, 1],
            [10, 1],
            [40, 12],
          ]
        : [c.at]
    for (const [a, g] of at) for (const l of path(a, g)) seen.add(l)
  }
  const killed = mutants.map((m) =>
    checks.find((c) => {
      if (!on.includes(c.key) || c.key === 'tour') return false
      const [a, g] = c.at
      return m.run(a, g) !== real(a, g)
    }),
  )
  return {
    seen,
    cover: Math.round((seen.size / 8) * 100),
    by: killed.map((k) => k?.key ?? null),
    killed: killed.filter(Boolean).length,
    tests: on.length,
  }
}

// ——— A pile of test files for several helpers
export type Share = 'name' | 'free' | 'time'
const pile = [1, 2, 1, 3, 1, 1, 2, 1, 1, 8, 1, 3, 2, 1]
export function heap(cut: boolean) {
  return pile.flatMap((min, i) =>
    min === 8 && cut
      ? 'abcd'.split('').map((x) => ({ name: `${i + 1}${x}`, min: 2 }))
      : [{ name: String(i + 1), min }],
  )
}
export function share(how: Share, helpers: number, cut: boolean) {
  const files = heap(cut),
    lanes = Array.from({ length: helpers }, () => [] as { name: string; min: number }[]),
    sum = (l: { min: number }[]) => l.reduce((t, f) => t + f.min, 0)
  if (how === 'name') {
    // The same number of files for everybody, from the top of the list
    let at = 0
    lanes.forEach((l, i) => {
      const n = Math.floor(files.length / helpers) + +(i < files.length % helpers)
      l.push(...files.slice(at, at + n))
      at += n
    })
  } else {
    const line = how === 'time' ? [...files].sort((a, b) => b.min - a.min) : files
    for (const f of line) lanes.reduce((a, b) => (sum(b) < sum(a) ? b : a)).push(f)
  }
  const ends = lanes.map((l) => sum(l) + 1)
  return {
    lanes,
    ends,
    minutes: Math.max(...ends),
    paid: ends.reduce((a, b) => a + b, 0),
    idle: Math.max(...ends) * helpers - ends.reduce((a, b) => a + b, 0),
  }
}

// ——— Eight green changes want to get into main. The second and the fifth don’t get along.
export type Queueing = 'loose' | 'fresh' | 'queue'
export const wants = [
  'New timetable',
  'price() is now fare()',
  'Bigger letters',
  'Snow report',
  'Group page, uses price()',
  'Fix a typo',
  'Faster map',
  'Ferry times',
]
const LONG = 15
export type Try = { from: number; to: number; tone: 'good' | 'bad' | 'dim' }
export function lineup(how: Queueing, ahead: number) {
  const came = wants.map((_, i) => i * 3),
    tries: Try[][] = wants.map(() => []),
    inside: number[] = wants.map(() => -1)
  let runs = 0,
    broken = 0
  if (how === 'loose') {
    // Everybody was green against an older main, so everybody may go in at once.
    came.forEach((t, i) => {
      tries[i].push({ from: t, to: t + LONG, tone: i === 4 ? 'bad' : i > 4 ? 'bad' : 'good' })
      inside[i] = t
      runs++
    })
    // Seen after the tests on main, then found and repaired within twenty minutes
    broken = LONG + 20
  } else if (how === 'fresh') {
    // Only one can be up to date. The next one updates, waits, merges.
    let t = 0
    wants.forEach((_, i) => {
      const from = Math.max(t, came[i])
      const ok = i !== 4
      tries[i].push({ from, to: from + LONG, tone: ok ? 'good' : 'bad' })
      runs++
      t = from + LONG + 3
      if (ok) inside[i] = from + LONG
    })
  } else {
    // Speculate: the first few run at the same time, each on top of all those in front.
    let line: { i: number; from: number }[] = []
    for (let t = 0; t < 300; t++) {
      came.forEach((c, i) => c === t && line.push({ i, from: -1 }))
      for (;;) {
        const spot = line.findIndex((x) => x.from >= 0 && x.from + LONG <= t)
        if (spot < 0) break
        const x = line[spot]
        const bad = x.i === 4
        if (!bad && spot > 0) break
        tries[x.i].push({ from: x.from, to: x.from + LONG, tone: bad ? 'bad' : 'good' })
        if (bad) {
          // Whoever stood behind it was tested with it, so they begin again.
          for (const y of line.slice(spot + 1))
            if (y.from >= 0) {
              tries[y.i].push({ from: y.from, to: t, tone: 'dim' })
              y.from = -1
            }
        } else inside[x.i] = t
        line = line.filter((y) => y !== x)
      }
      line.slice(0, ahead).forEach((x) => {
        if (x.from < 0) {
          x.from = t
          runs++
        }
      })
    }
  }
  const last = Math.max(...inside)
  return { tries, inside, runs, broken, last }
}

// ——— Eight attempts to get into main, and the rules of the lock
export const locks = [
  { key: 'pull', name: 'Only through a pull request' },
  { key: 'checks', name: 'The tests must be green' },
  { key: 'review', name: 'Somebody else has read it' },
  { key: 'stale', name: 'New commits need a new look' },
  { key: 'admins', name: 'It holds for administrators, too' },
  { key: 'always', name: 'The robot answers every time', say: 'even if only a text has changed' },
  { key: 'shut', name: 'Nobody may change main' },
] as const
export type Lock = (typeof locks)[number]['key']
export const attempts = [
  { key: 'typo', who: 'Jonna', name: 'pushes straight to main. “Only a typo!”', want: false },
  { key: 'red', who: 'Emre', name: 'wants to merge with one red test', want: false },
  { key: 'alone', who: 'Emre', name: 'merges something that nobody else has seen', want: false },
  { key: 'later', who: 'Jonna', name: 'changes it once more after Emre’s approval', want: false },
  { key: 'boss', who: 'Wim', name: 'is an administrator, and pushes at 11 p.m.', want: false },
  { key: 'text', who: 'Wim', name: 'corrects the README, and Emre has read it', want: true },
  { key: 'good', who: 'Jonna', name: 'merges. All green, read by Emre an hour ago', want: true },
] as const
export function knock(on: readonly Lock[]) {
  const has = (k: Lock) => on.includes(k),
    // Without “only through a pull request”, the other rules have nothing to hold on to.
    door = has('pull')
  return attempts.map((a) => {
    let why = ''
    if (has('shut')) why = 'main is closed for everybody'
    else if (a.key === 'typo') why = door ? 'needs a pull request' : ''
    else if (a.key === 'boss') why = door && has('admins') ? 'the rules hold for Wim, too' : ''
    else if (a.key === 'red') why = has('checks') ? 'a test is red' : ''
    else if (a.key === 'alone') why = door && has('review') ? 'needs one approval' : ''
    else if (a.key === 'later')
      why = door && has('review') && has('stale') ? 'the approval is out of date' : ''
    else if (a.key === 'text')
      why = has('checks') && !has('always') ? 'waits for a test that never starts' : ''
    return { ...a, why, in: !why, right: !why === a.want }
  })
}

// ——— Where to put each gate? Before the merge, after it, at night, or nowhere
export type Place = 'before' | 'after' | 'night' | 'never'
export const guards = [
  { key: 'style', name: 'Style', min: 1, finds: 6, wrong: 0 },
  { key: 'small', name: 'Small tests', min: 4, finds: 50, wrong: 0 },
  { key: 'five', name: 'The five most important clicks', min: 7, finds: 16, wrong: 1 },
  { key: 'all', name: 'All 300 clicks', min: 38, finds: 14, wrong: 12 },
  { key: 'load', name: 'A thousand guests at once', min: 45, finds: 6, wrong: 5 },
  { key: 'sign', name: 'A signature from the office', min: 1440, finds: 1, wrong: 0 },
] as const
export type Guard = (typeof guards)[number]['key']
export function gatePlan(at: Record<Guard, Place>) {
  const front = guards.filter((g) => at[g.key] === 'before'),
    wait = Math.max(0, ...front.map((g) => g.min)),
    alarms = (1 - front.reduce((p, g) => p * (1 - g.wrong / 100), 1)) * 100,
    // Long waits and false alarms teach people to look for a side door.
    around = Math.min(60, Math.max(0, wait - 10) * 1.2 + Math.max(0, alarms - 3) * 2.5),
    sum = (p: Place) => guards.filter((g) => at[g.key] === p).reduce((t, g) => t + g.finds, 0),
    before = sum('before') * (1 - around / 100),
    slipped = sum('before') - before,
    after = sum('after') * 1 + 0,
    night = sum('night')
  return {
    wait,
    alarms,
    around,
    before,
    after,
    night,
    guests: 100 - before - after - night,
    slipped,
  }
}
