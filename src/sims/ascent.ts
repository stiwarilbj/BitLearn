// The numbers behind the simulators of “The Ride to the Top”

// ——— A new way to work out the price runs along in the dark. Which guests would have paid something else?
const some = (k: number, n: number) => ((k * 7919 + 131) % 9973) % n
export const quirks = [
  { key: 'card', name: 'children with a card', every: 9, right: 12, wrong: 9.6 },
  { key: 'group', name: 'groups of more than 20', every: 140, right: 384, wrong: 480 },
  { key: 'late', name: 'tickets after midnight', every: 1100, right: 24, wrong: 0 },
] as const
export const DAY = 2000
export function dark(share: number, days: number, mails: boolean, shown: boolean) {
  const guests = days * DAY,
    // The hash decides who runs along. The same guest always gets the same answer.
    along = (k: number) => some(k * 3 + 17, 100) < share,
    seen = quirks.map((q) => {
      let n = 0,
        first = -1
      for (let k = 1; k <= guests; k++)
        if (k % q.every === q.every - 1 && along(k)) {
          n++
          if (first < 0) first = k
        }
      return { ...q, n, first }
    })
  const load = Math.round(58 + share * 0.27),
    ran = Math.round((guests * share) / 100)
  return {
    seen,
    found: seen.filter((q) => q.n).length,
    ran,
    load,
    // Guests who notice something: wrong prices, double mails, a page that’s slow
    felt:
      (shown ? seen.reduce((s, q) => s + q.n, 0) : 0) + (mails ? ran : 0) + (load > 84 ? days * 90 : 0),
    slow: load > 84,
  }
}

// ——— Twelve cabins on one cable, swapped a few at a time
export const CABINS = 12
export type Cabin = 'old' | 'new' | 'gone' | 'bad'
export function swap(step: number, spare: boolean, doors: boolean, broken: boolean) {
  // One tick is a minute. A swap takes three: off the cable, onto the cable, check the doors.
  const cabins: Cabin[] = Array(CABINS).fill('old'),
    film: { cabins: Cabin[]; spare: number; say: string }[] = [
      { cabins: [...cabins], spare: 0, say: 'All twelve are the old ones.' },
    ]
  let at = 0,
    halted = false
  while (at < CABINS && !halted) {
    const now = Array.from({ length: Math.min(step, CABINS - at) }, (_, i) => at + i),
      names = now.length > 1 ? `Cabins ${now[0] + 1} to ${now.at(-1)! + 1}` : `Cabin ${now[0] + 1}`
    if (!spare) for (const i of now) cabins[i] = 'gone'
    film.push({
      cabins: [...cabins],
      spare: spare ? now.length : 0,
      say: spare ? 'New ones are hung up next to the old ones.' : `${names}: off the cable.`,
    })
    if (doors) {
      if (broken) {
        halted = true
        film.push({
          cabins: [...cabins],
          spare: spare ? now.length : 0,
          say: 'The doors of the new ones don’t open. The swap stops here.',
        })
        // Back to the old ones
        if (!spare) for (const i of now) cabins[i] = 'old'
        film.push({ cabins: [...cabins], spare: 0, say: 'The old ones are back on the cable.' })
        break
      }
      film.push({ cabins: [...cabins], spare: spare ? now.length : 0, say: 'Do the doors open? Yes.' })
    }
    for (const i of now) cabins[i] = broken ? 'bad' : 'new'
    film.push({ cabins: [...cabins], spare: 0, say: `${names}: new, and in use.` })
    at += step
  }
  const running = film.map((f) => f.cabins.filter((c) => c === 'old' || c === 'new').length)
  return {
    film,
    least: Math.min(...running),
    bad: Math.max(...film.map((f) => f.cabins.filter((c) => c === 'bad').length)),
    minutes: film.length - 1,
    mixed: film.filter((f) => f.cabins.includes('old') && f.cabins.includes('new')).length,
    halted,
  }
}

// ——— Two cables and a lever. Every move takes its time, and the clock runs on.
export type Move = 'build' | 'test' | 'lever' | 'fix' | 'down' | 'wait'
export type Two = {
  minute: number
  on: 'blue' | 'green'
  green: 'none' | 'sick' | 'well'
  tested: boolean
  blue: boolean
  errors: number
  // Minutes in which both cables were paid for
  both: number
  log: { at: number; say: string; bad?: boolean }[]
}
export const twoStart: Two = {
  minute: 0,
  on: 'blue',
  green: 'none',
  tested: false,
  blue: true,
  errors: 0,
  both: 0,
  log: [],
}
export const lasts: Record<Move, number> = { build: 12, test: 5, lever: 0, fix: 25, down: 2, wait: 2 }
export function pull(s: Two, m: Move): Two {
  const n = { ...s, log: [...s.log] },
    took = lasts[m],
    say = (t: string, bad = false) => n.log.push({ at: n.minute, say: t, bad })
  if (n.on === 'green' && n.green === 'sick') n.errors += took
  if (n.blue && n.green !== 'none') n.both += took
  n.minute += took
  if (m === 'build') {
    if (n.on === 'green') n.blue = true
    else n.green = 'sick'
    say(
      n.on === 'green'
        ? 'The old cable is built up again.'
        : 'The green cable hangs next to the blue one.',
    )
  }
  if (m === 'test') {
    n.tested = true
    say(
      n.green === 'sick'
        ? 'Test ride: doors, brakes and price are fine. Only two people were on board.'
        : 'Test ride: all fine.',
    )
  }
  if (m === 'lever') {
    n.on = n.on === 'blue' ? 'green' : 'blue'
    if (n.on === 'green' && n.green === 'sick') {
      n.minute += 1
      n.errors += 1
      n.both += n.blue ? 1 : 0
      say('Everybody rides green. With 800 guests, the ticket reader is overloaded.', true)
    } else
      say(
        n.on === 'green'
          ? 'Everybody rides green, and it runs smoothly.'
          : 'Everybody rides blue again.',
      )
  }
  if (m === 'fix') {
    n.green = 'well'
    say('The ticket reader is repaired, and it’s built into the green cable.')
  }
  if (m === 'down') {
    if (n.on === 'green') n.blue = false
    else n.green = 'none'
    say(n.on === 'green' ? 'The blue cable is taken down.' : 'The green cable is taken down.')
  }
  if (m === 'wait') say('Two minutes go by.', n.on === 'green' && n.green === 'sick')
  return n
}
export const canDo = (s: Two, m: Move) =>
  m === 'build'
    ? s.on === 'blue'
      ? s.green === 'none'
      : !s.blue
    : m === 'test'
      ? s.green !== 'none' && s.on === 'blue'
      : m === 'lever'
        ? s.on === 'blue'
          ? s.green !== 'none'
          : s.blue
        : m === 'fix'
          ? s.green === 'sick' && s.log.some((l) => l.bad)
          : m === 'down'
            ? s.on === 'green'
              ? s.blue
              : s.green !== 'none'
            : true

// ——— How many guests must ride before you can trust the first cabin?
export const HOUR = 2000
// Normally, five in a thousand have some trouble, whatever you do.
export const USUAL = 0.005
const chances = (mean: number, most: number) => {
  // Poisson, built up from the first term
  const out = [Math.exp(-mean)]
  for (let k = 1; k <= most; k++) out.push((out[k - 1] * mean) / k)
  return out
}
export function first(share: number, minutes: number, rate: number) {
  const rode = Math.round((HOUR * minutes * share) / 60 / 100),
    calm = rode * USUAL,
    ill = rode * rate,
    most = Math.max(8, Math.ceil(Math.max(calm, ill) + 4 * Math.sqrt(Math.max(calm, ill)) + 2)),
    a = chances(calm, most),
    b = chances(ill, most)
  // Ring the bell at so many troubles that a good cabin rings it in fewer than 5 of 100 rides
  let bell = 0,
    left = 1
  while (left > 0.05 && bell < most) left -= a[bell++]
  const seen = 1 - b.slice(0, bell).reduce((s, x) => s + x, 0)
  return {
    rode,
    good: a,
    sick: b,
    bell,
    seen: Math.max(0, Math.min(1, seen)),
    alarm: Math.max(0, left),
    hurt: Math.round(rode * (rate - USUAL)),
  }
}

// ——— A switch for some of the guests
export type Lot = 'dice' | 'name' | 'both'
export const VISITS = 4
const mix = (s: string) => {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  h ^= h >>> 15
  h = Math.imul(h, 2246822519)
  h ^= h >>> 13
  return (h >>> 0) % 100
}
export const riders = Array.from({ length: 50 }, (_, i) => 'rider-' + (i + 1))
export function lot(how: Lot, share: number, feature: string, visit: number) {
  return riders.map(
    (g) =>
      mix(how === 'dice' ? `${g}/${feature}/${visit}` : how === 'name' ? g : g + '/' + feature) < share,
  )
}
export function drawn(how: Lot, share: number) {
  const map = Array.from({ length: VISITS }, (_, v) => lot(how, share, 'snow', v)),
    pay = Array.from({ length: VISITS }, (_, v) => lot(how, share, 'tickets', v))
  return {
    map,
    pay,
    // Guests whose app looks different from one visit to the next
    flicker: riders.filter((_, i) => map.some((v) => v[i] !== map[0][i])).length,
    on: map[0].filter(Boolean).length,
    // Guests who get every experiment there is
    twice: riders.filter((_, i) => map[0][i] && pay[0][i]).length,
  }
}

// ——— An old and a new column, and how far back you can still go
export const LAST = 8
export type Fate = 'ok' | 'lost' | 'crash'
// In which release does the code read the new column, stop writing the old one, and is it dropped?
export function wayDown(read: number, stop: number, drop: number) {
  // Release 0 knows only the old column. Release 1 adds the new one and writes both.
  const fate = (now: number, back: number): Fate => {
    const reads = back >= read ? 'new' : 'old',
      writesOld = back < stop,
      gone = now >= drop
    if (gone && (reads === 'old' || writesOld)) return 'crash'
    // While the cabins are being swapped, release 0 still writes only the old column.
    if (now === 1 && back === 1 && read === 1) return 'lost'
    // Some release in between has stopped writing the old column, and this one reads it
    if (reads === 'old' && now >= stop) return 'lost'
    return 'ok'
  }
  const rows = Array.from({ length: LAST + 1 }, (_, now) =>
      Array.from({ length: now + 1 }, (_, back) => fate(now, back)),
    ),
    // How many releases back is it safe, at least, as soon as there are that many?
    safe = rows.map((r, now) => {
      let n = 0
      while (n < now && r[now - n - 1] === 'ok') n++
      return { now, n }
    })
  return {
    rows,
    wrong: rows.some((r, now) => r[now] !== 'ok') ? 1 : 0,
    back: Math.min(...safe.filter((s) => s.now >= 2).map((s) => s.n)),
    tidy: drop,
  }
}

// ——— Something’s wrong at the top. Two ways to make it right again.
export type Ready = 'alarm' | 'shelf' | 'button' | 'table'
export function outage(ready: readonly Ready[], hunt: number, line: number) {
  const has = (r: Ready) => ready.includes(r),
    notice = has('alarm') ? 2 : 25,
    decide = has('button') ? 1 : 12,
    // Without yesterday’s package, it has to be built again first.
    swap = has('shelf') ? 3 : 3 + line,
    possible = has('table')
  const back = [
    { name: 'notice it', len: notice, tone: 'warm' },
    { name: 'decide', len: decide, tone: 'cool' },
    { name: 'go back', len: swap, tone: 'good' },
  ]
  const forth = [
    { name: 'notice it', len: notice, tone: 'warm' },
    { name: 'find it', len: hunt, tone: 'bad' },
    { name: 'repair it', len: 8, tone: 'cool' },
    { name: 'pipeline', len: line, tone: 'violet' },
  ]
  const sum = (x: { len: number }[]) => x.reduce((s, y) => s + y.len, 0)
  return { back, forth, down: possible ? sum(back) : Infinity, fix: sum(forth), possible }
}

// ——— Twelve weeks, a change every day, and the question of Friday
export type Rule = 'friday' | 'first' | 'back' | 'duty' | 'tests'
export const WEEKS = 12
const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const
export function season(rules: readonly Rule[]) {
  const has = (r: Rule) => rules.includes(r)
  let bag = 0,
    waited = 0,
    changes = 0
  const days: {
    day: string
    size: number
    state: 'none' | 'ok' | 'caught' | 'bad'
    weekend: boolean
  }[] = []
  for (let w = 0; w < WEEKS; w++)
    for (let d = 0; d < 5; d++) {
      // Two changes are finished every day.
      bag += 2
      changes += 2
      const closed = has('friday') && d === 4
      if (closed) {
        // Until Monday, over the weekend
        waited += bag * 3
        days.push({ day: dayNames[d], size: 0, state: 'none', weekend: false })
        continue
      }
      const size = bag,
        // The bigger the bag, the more likely it is that something’s wrong with it.
        luck = (some(w * 5 + d + 3, 1000) + 1) / 1000,
        ill = luck < 1 - (has('tests') ? 0.97 : 0.92) ** (size * (size > 2 ? 1.25 : 1))
      bag = 0
      const state = !ill ? 'ok' : has('first') && has('back') ? 'caught' : 'bad'
      days.push({ day: dayNames[d], size, state, weekend: state === 'bad' && d === 4 && !has('duty') })
    }
  return {
    days,
    bad: days.filter((d) => d.state === 'bad').length,
    caught: days.filter((d) => d.state === 'caught').length,
    ruined: days.filter((d) => d.weekend).length,
    wait: +(waited / changes).toFixed(1),
    monday: days.filter((d) => d.day === 'Mon' && (d.state === 'bad' || d.state === 'caught')).length,
    rides: days.filter((d) => d.size).length,
  }
}
