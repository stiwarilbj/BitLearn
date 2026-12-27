import { dice } from './goal.ts'

// The numbers behind the simulators of “The View from the Summit”

// ——— The diary of a month. Habits change the five numbers.
export type Habit = 'small' | 'tests' | 'alarm' | 'back' | 'sign' | 'night'
export type Ride = { day: number; state: 'good' | 'bad' | 'repair'; size: number }
const middle = (list: number[]) => {
  const s = [...list].sort((a, b) => a - b)
  return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0
}
export function month(habits: readonly Habit[]) {
  const has = (h: Habit) => habits.includes(h),
    // One change is finished each day. When does it ride?
    gap = Math.max(has('small') ? 1 : 15, has('sign') ? 7 : 1),
    chance = has('tests') ? 0.02 : 0.08,
    // Hours until somebody notices, and until it works again
    notice = has('alarm') ? 0.1 : 5,
    mend = has('back') ? 0.2 : has('night') ? 3 : 8,
    roll = dice(2),
    rolls = Array.from({ length: 30 }, () => roll()),
    rides: Ride[] = [],
    waits: number[] = []
  for (let day = 0; day < 30; day++) {
    if ((day + 1) % gap) continue
    // Those that have piled up since the last ride
    const from = day - gap + 1,
      bad = rolls.slice(from, day + 1).some((r) => r < chance)
    for (let d = from; d <= day; d++) waits.push(day - d + 0.3)
    rides.push({ day, state: bad ? 'bad' : 'good', size: gap })
    if (bad) rides.push({ day, state: 'repair', size: 1 })
  }
  const planned = rides.filter((r) => r.state !== 'repair'),
    bad = rides.filter((r) => r.state === 'bad').length
  return {
    rides,
    often: planned.length,
    // Days from the finished change to the summit
    wait: middle(waits),
    fail: (100 * bad) / planned.length,
    // Without a bad ride, nobody knows how long it would take.
    hours: notice + mend,
    rework: (100 * bad) / rides.length,
  }
}

// ——— A board with four people. A change is written, checked, and waits for its ride.
export type Card = { id: number; stage: 'write' | 'check' | 'wait' | 'up'; left: number; born: number }
export const TEAM = 4
const TICK = 0.25 // days
export function board(limit: number, batch: number, robot: boolean, days = 40) {
  const WRITE = 1.5,
    CHECK = 0.5,
    ride = robot ? 0 : 1 // person-days for one ride
  let cards: Card[] = [],
    next = 1,
    owed = 0
  const film: { day: number; cards: Card[]; up: number; riding: boolean }[] = [],
    took: number[] = []
  let sum = 0,
    seen = 0,
    late = 0
  for (let t = 0; t <= days / TICK; t++) {
    const day = t * TICK
    if (day >= days / 2) {
      sum += cards.length
      seen++
    }
    const busy = () => cards.filter((c) => c.stage === 'write' || c.stage === 'check')
    while (busy().length < limit) cards.push({ id: next++, stage: 'write', left: WRITE, born: day })
    film.push({ day, cards: cards.map((c) => ({ ...c })), up: took.length, riding: owed > 0 })
    // Somebody drives the cabin by hand and can’t do anything else meanwhile.
    let hands = TEAM * TICK
    const drive = Math.min(TICK, owed)
    owed -= drive
    hands -= drive
    // Whoever has several open things loses time with every switch.
    const list = busy().sort((a, b) =>
        a.stage === b.stage ? a.id - b.id : a.stage === 'check' ? -1 : 1,
      ),
      each = Math.max(1, list.length / TEAM),
      pace = 1 / (1 + 0.15 * (each - 1))
    hands *= pace
    // Everything is pushed on a little, at most one person per card
    const share = Math.min(TICK, hands / Math.max(1, list.length))
    for (const c of list) {
      c.left -= share
      if (c.left <= 1e-9) {
        c.stage = c.stage === 'write' ? 'check' : 'wait'
        c.left = c.stage === 'check' ? CHECK : 0
      }
    }
    const done = cards.filter((c) => c.stage === 'wait')
    if (done.length >= batch && owed <= 1e-9) {
      for (const c of done) {
        took.push(day + TICK - c.born)
        if (day >= days / 2) late++
      }
      cards = cards.filter((c) => c.stage !== 'wait')
      owed = ride
    }
  }
  const open = sum / seen,
    perDay = late / (days / 2)
  return { film, open, perDay, week: perDay * 5, wait: perDay ? open / perDay : 99, took }
}

// ——— The plan and the mountain. A robot compares them.
export const screws = [
  { key: 'cabins', name: 'Cabins', from: 12, step: 1, unit: '' },
  { key: 'speed', name: 'Speed', from: 5, step: 1, unit: ' m/s' },
  { key: 'price', name: 'Ticket', from: 24, step: 1, unit: ' €' },
] as const
export type Screw = (typeof screws)[number]['key']
export type Watch = {
  minute: number
  plan: Record<Screw, number>
  real: Record<Screw, number>
  notes: { at: number; say: string; by: 'git' | 'hand' | 'robot' }[]
  undone: number
  lasting: number // rounds in which 14 cabins have stayed
}
const begin = { cabins: 12, speed: 5, price: 24 }
export const watchStart: Watch = {
  minute: 0,
  plan: begin,
  real: begin,
  notes: [],
  undone: 0,
  lasting: 0,
}
export const ROUND = 3
export function turnScrew(w: Watch, where: 'plan' | 'real', key: Screw, by: number): Watch {
  const s = screws.find((x) => x.key === key)!,
    to = Math.max(1, w[where][key] + by),
    say =
      where === 'plan'
        ? `Jonna: ${s.name.toLowerCase()} ${w.plan[key]} → ${to}`
        : `Somebody at the summit: ${s.name.toLowerCase()} is now ${to}`
  if (to === w[where][key]) return w
  return {
    ...w,
    [where]: { ...w[where], [key]: to },
    notes: [...w.notes, { at: w.minute, say, by: where === 'plan' ? 'git' : 'hand' }],
  }
}
export function compare(w: Watch, robot: 'off' | 'tell' | 'turn'): Watch {
  const minute = w.minute + ROUND,
    other = screws.filter((s) => w.plan[s.key] !== w.real[s.key]),
    notes = [...w.notes]
  if (robot === 'off') return { ...w, minute, lasting: 0 }
  for (const s of other) {
    // Did somebody turn it at the summit, or has the plan moved?
    const hand = notes.findLast((n) => n.say.toLowerCase().includes(s.name.toLowerCase() + ' '))
    notes.push({
      at: minute,
      by: 'robot',
      say:
        robot === 'tell'
          ? `The robot: ${s.name.toLowerCase()} should be ${w.plan[s.key]}, but it’s ${w.real[s.key]}`
          : `The robot: ${s.name.toLowerCase()} ${hand?.by === 'hand' ? 'back' : 'set'} to ${w.plan[s.key]}`,
    })
  }
  const real = robot === 'turn' ? w.plan : w.real,
    back = robot === 'turn' && w.real.cabins !== w.plan.cabins && w.plan.cabins === 12
  return {
    ...w,
    minute,
    notes,
    real,
    undone: w.undone + (back ? 1 : 0),
    lasting: real.cabins === 14 && w.plan.cabins === 14 ? w.lasting + 1 : 0,
  }
}

// ——— A test mountain for everybody, or one for each change
export type Hills = 'one' | 'three' | 'each'
export type Sweep = 'never' | 'week' | 'merged'
export const DAYS = 20
export const visits = (() => {
  const roll = dice(7)
  return Array.from({ length: 30 }, (_, i) => ({
    id: i + 1,
    from: Math.floor((i / 30) * (DAYS - 2)),
    len: 1 + Math.floor(roll() * 3),
  }))
})()
export function hills(mode: Hills, sweep: Sweep, light: boolean, sleep: boolean) {
  const used = Array<number>(DAYS).fill(0),
    left = Array<number>(DAYS).fill(0)
  let wait = 0,
    late = 0
  if (mode === 'each') {
    for (const v of visits)
      for (let d = v.from; d < DAYS; d++) {
        const age = d - v.from - v.len
        if (age < 0) used[d]++
        else if (sweep === 'never' || (sweep === 'week' && age < 5)) left[d]++
      }
  } else {
    // First come, first served. The others stand in line.
    const free = Array<number>(mode === 'one' ? 1 : 3).fill(0)
    for (const v of visits) {
      const k = free.indexOf(Math.min(...free)),
        start = Math.max(v.from, free[k])
      free[k] = start + v.len
      if (start > v.from) late++
      wait += start - v.from
      for (let d = start; d < Math.min(DAYS, start + v.len); d++) used[d]++
    }
    for (let d = 0; d < DAYS; d++) left[d] = free.length - used[d]
  }
  const price = (light ? 3 : 12) * (sleep ? 0.45 : 1),
    busy = used.map((u, d) => u + left[d]),
    // A month has about 22 working days, plus the weekends for whatever stays up
    cost = busy.reduce((t, n) => t + n * price, 0) * 1.1
  return {
    used,
    left,
    wait: wait / visits.length,
    late,
    cost: Math.round(cost),
    most: Math.max(...busy),
  }
}

// ——— Nine hundred lines. One of them is the reason.
export const LINES = 900
export const REASON = 487
export const logbook: readonly string[] = (() => {
  const roll = dice(3),
    parts = ['cabin', 'ticket', 'wind', 'fares', 'map', 'snow', 'guest', 'cable', 'queue', 'login'],
    libs = ['requests', 'pytest', 'urllib3', 'idna', 'certifi', 'pluggy', 'iniconfig', 'packaging'],
    pick = <T>(a: readonly T[]) => a[Math.floor(roll() * a.length)],
    out: string[] = []
  const at = (n: number) => {
    if (n === 1) return 'Set up job'
    if (n === 2) return 'Runner image: ubuntu-24.04'
    if (n < 60)
      return n % 3
        ? `Downloading ${pick(libs)}-${1 + (n % 4)}.${n % 10}.whl (${20 + ((n * 7) % 90)} kB)`
        : `Collecting ${pick(libs)}`
    if (n === 60) return 'WARNING: Running pip as the root user can lead to errors'
    if (n < 64) return 'Successfully installed 38 packages, 0 errors'
    if (n === REASON - 1) return 'Fetching prices from prices.arven.example'
    if (n === REASON) return 'ERROR: certificate for prices.arven.example has expired'
    if (n === REASON + 1) return 'No prices today, going on with an empty list'
    if (n < REASON) {
      if (n % 53 === 0) return `tests/test_error_page.py::test_error_${n} PASSED`
      if (n % 97 === 0) return 'DeprecationWarning: old_price() will go in version 9'
      return `tests/test_${pick(parts)}.py::test_${pick(parts)}_${n} PASSED`
    }
    if (n < 700) {
      return n % 4 === 0
        ? `tests/test_ticket.py::test_price_${n} FAILED`
        : `tests/test_${pick(parts)}.py::test_${pick(parts)}_${n} PASSED`
    }
    if (n < 890)
      return [
        '_______ test_price ________',
        '>   assert price("adult") == 24',
        "E   KeyError: 'adult'",
        'tests/test_ticket.py: KeyError',
        '',
      ][n % 5]
    if (n < 898) return `FAILED tests/test_ticket.py::test_price_${516 + (n - 890) * 4} - KeyError`
    if (n === 898) return '====== 53 failed, 612 passed in 94.21s ======'
    if (n === 899) return ''
    return 'Error: Process completed with exit code 1.'
  }
  for (let n = 1; n <= LINES; n++) out.push(at(n))
  return out
})()
export const words = ['Error', 'FAILED', 'WARNING'] as const
export const hits = (word: string) => logbook.flatMap((l, i) => (l.includes(word) ? [i + 1] : []))
export function judge(n: number) {
  const l = logbook[n - 1]
  if (n === REASON) return 'reason'
  if (n > REASON && /FAILED|KeyError|assert|failed|test_price __/.test(l)) return 'follows'
  if (n === LINES) return 'end'
  if (/WARNING|Warning/.test(l)) return 'warning'
  if (n === REASON - 1 || n === REASON + 1) return 'near'
  return 'fine'
}

// ——— The robot is ill, and a fix has to go up
export type Way = 'wait' | 'second' | 'hand'
export type Drawer = 'recipe' | 'key' | 'pair' | 'second'
export function detour(way: Way, drawer: readonly Drawer[], ill: number, house: boolean) {
  const has = (d: Drawer) => drawer.includes(d),
    steps: { name: string; len: number; tone: string }[] = []
  const add = (name: string, len: number, tone: string) => steps.push({ name, len, tone })
  let checks = { tested: true, two: true, same: true, noted: true }
  if (way === 'wait' || (way === 'second' && house)) {
    add('the robot is ill', ill, 'bad')
    add('ride', 12, 'good')
  } else if (way === 'second') {
    if (!has('second')) add('set up another robot', 150, 'bad')
    add('ride', 14, 'good')
  } else {
    add('decide', 3, 'dim')
    if (!has('recipe')) add('how did it go again?', 50, 'bad')
    if (!has('key')) add('who has the key?', 40, 'bad')
    if (has('pair')) add('read it out', 4, 'cool')
    add('ride', has('recipe') ? 14 : 25, 'good')
    checks = { tested: has('recipe'), two: has('pair'), same: has('recipe'), noted: has('key') }
  }
  return {
    steps,
    minutes: steps.reduce((t, s) => t + s.len, 0),
    checks,
    kept: Object.values(checks).filter(Boolean).length,
  }
}

// ——— Who agrees, and what does it change?
export type Eyes = 'committee' | 'colleague' | 'both'
export const PER_DAY = 3
export function agree(eyes: Eyes, every: number, notes: boolean) {
  const RISKY = 0.1, // one in ten changes touches money or logins
    MEETING = 60,
    pile = eyes === 'committee' ? PER_DAY * every : eyes === 'both' ? PER_DAY * RISKY * every : 0,
    minutes = eyes === 'colleague' ? 15 : Math.min(15, MEETING / Math.max(1, pile)),
    // The committee doesn’t know the code, so it finds less in the same time.
    look = (m: number, knows: number) => knows * (1 - Math.exp(-m / 6)),
    friend = look(15, 0.6),
    boss = look(minutes, 0.35),
    found =
      eyes === 'committee' ? boss : eyes === 'colleague' ? friend : friend + (1 - friend) * RISKY * 0.8,
    half = every / 2,
    wait = eyes === 'committee' ? half : eyes === 'colleague' ? 0.1 : 0.1 + RISKY * half
  return {
    pile: eyes === 'committee' ? pile : eyes === 'both' ? Math.max(1, Math.round(pile)) : 0,
    minutes,
    found: Math.round(100 * found),
    // Of the mistakes in the dangerous changes
    risky: Math.round(100 * (eyes === 'both' ? friend + (1 - friend) * 0.8 : found)),
    wait,
    // Changes that ride up together
    together: eyes === 'committee' ? pile : 1,
    proof: eyes !== 'colleague' || notes,
    days: Array.from({ length: 28 }, (_, d) => {
      const since = d % every
      return eyes === 'committee' ? PER_DAY * (since + 1) : 0
    }),
  }
}

// ——— The whole line. Twenty changes ride, and six of them have a mistake.
export const stations = [
  { key: 'style', name: 'Style and types', min: 1 },
  { key: 'small', name: 'Small tests', min: 2 },
  { key: 'big', name: 'Click through the app', min: 16 },
  { key: 'stage', name: 'Test station', min: 6 },
  { key: 'sign', name: 'Wait for a signature', min: 240 },
  { key: 'cabin', name: 'First cabin', min: 10 },
  { key: 'back', name: 'Comes down by itself', min: 0 },
  { key: 'split', name: 'Big tests on four machines', min: 0 },
] as const
export type Part = (typeof stations)[number]['key']
// Where a mistake can be found
export const flaws: { change: number; name: string; by: Part[] }[] = [
  { change: 2, name: 'a typo in a name', by: ['style', 'small', 'big', 'stage', 'cabin'] },
  { change: 5, name: 'a wrong price for children', by: ['small', 'cabin'] },
  { change: 9, name: 'the button does nothing', by: ['big', 'cabin'] },
  { change: 12, name: 'a setting is missing up there', by: ['stage', 'cabin'] },
  { change: 14, name: 'wind limit too high', by: ['small'] },
  { change: 18, name: 'slow with many guests', by: ['cabin'] },
]
const order: Part[] = ['style', 'small', 'big', 'stage', 'sign', 'cabin']
export function whole(parts: readonly Part[]) {
  const has = (p: Part) => parts.includes(p),
    BUILD = 3,
    UP = 2,
    min = (k: Part) => (k === 'big' && has('split') ? 5 : stations.find((s) => s.key === k)!.min),
    line = order.filter(has).map((k) => ({ key: k, min: min(k) })),
    minutes = line.reduce((t, s) => t + s.min, 0) + BUILD + UP,
    // Without a first cabin, somebody has to call. Without the automatic way back, somebody has to come.
    notice = has('cabin') ? 5 : 20,
    down = has('back') ? 1 : 25,
    fate = Array.from({ length: 20 }, (_, i) => {
      const f = flaws.find((x) => x.change === i + 1)
      if (!f) return { change: i + 1, at: 'top' as const, hurt: 0, name: '' }
      const by = line.find((s) => f.by.includes(s.key))
      if (!by) {
        const hurt = Math.round((2000 / 60) * (20 + down))
        return { change: i + 1, at: 'hurt' as const, hurt, name: f.name }
      }
      // The first cabin carries one guest in twenty.
      const hurt = by.key === 'cabin' ? Math.round((2000 / 60 / 20) * (notice + down)) : 0
      return { change: i + 1, at: by.key, hurt, name: f.name }
    }),
    hurt = fate.reduce((t, f) => t + f.hurt, 0)
  return {
    line,
    minutes,
    back: notice + down,
    fate,
    hurt,
    top: fate.filter((f) => f.at === 'top').length,
  }
}
