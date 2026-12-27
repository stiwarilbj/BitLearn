import { dice } from './goal.ts'

// The numbers behind the simulators of “Small Cabins, Often”

// ——— Eleven steps by hand. Minutes per release, how often a tired person slips, hours to write a script
export const chores = [
  { key: 'fetch', name: 'Collect everybody’s changes', minutes: 5, slip: 0.02, script: 1 },
  { key: 'test', name: 'Run all tests', minutes: 25, slip: 0.05, script: 2 },
  { key: 'number', name: 'Write the new version number', minutes: 2, slip: 0.06, script: 1 },
  { key: 'pack', name: 'Pack the files', minutes: 8, slip: 0.02, script: 2 },
  { key: 'keep', name: 'Keep a copy of the old version', minutes: 4, slip: 0.08, script: 1 },
  { key: 'login', name: 'Sign in to the server', minutes: 3, slip: 0.01, script: 3 },
  { key: 'close', name: 'Close the ticket office', minutes: 2, slip: 0.02, script: 2 },
  { key: 'copy', name: 'Copy the files', minutes: 10, slip: 0.04, script: 2 },
  { key: 'table', name: 'Change the price table', minutes: 6, slip: 0.05, script: 4 },
  { key: 'open', name: 'Open the ticket office', minutes: 2, slip: 0.02, script: 1 },
  { key: 'look', name: 'Buy a ticket to see if it works', minutes: 10, slip: 0.09, script: 2 },
] as const
export type Chore = (typeof chores)[number]['key']
// The same luck for every setting: only the robot makes the difference.
const luck = (() => {
  const roll = dice(29)
  return chores.map(() => Array.from({ length: 52 }, roll))
})()
export function year(robot: readonly Chore[]) {
  const slips = chores.map((c, i) => luck[i].map((x) => x < (robot.includes(c.key) ? 0.0005 : c.slip))),
    rough = Array.from({ length: 52 }, (_, w) => slips.some((row) => row[w])),
    own = chores.filter((c) => !robot.includes(c.key)),
    smooth = own.reduce((p, c) => p * (1 - c.slip), 1)
  return {
    slips,
    rough: rough.filter(Boolean).length,
    smooth,
    script: chores.filter((c) => robot.includes(c.key)).reduce((n, c) => n + c.script, 0),
    minutes: own.reduce((n, c) => n + c.minutes, 0),
  }
}

// ——— Two people work on a timetable with 48 lines, for 21 days
export const wide = 48
export const days = 21
const diaries = (() => {
  const roll = dice(11)
  return [0, 1].map(() =>
    Array.from({ length: days }, () => Array.from({ length: 5 }, () => Math.floor(roll() * wide))),
  )
})()
export const linesOf = (who: number, from: number, to: number, pace: number) =>
  new Set(diaries[who].slice(from, to).flatMap((d) => d.slice(0, pace)))
export function merges(gap: number, pace: number) {
  const out: { day: number; torn: number }[] = []
  for (let from = 0; from < days; from += gap) {
    const to = Math.min(days, from + gap),
      [a, b] = [0, 1].map((w) => linesOf(w, from, to, pace))
    out.push({ day: to, torn: [...a].filter((x) => b.has(x)).length })
  }
  return out
}

// ——— Six changes to the ticket office. Each one is fine when it’s alone.
export const edits = [
  { key: 'rename', name: 'Rename `price` to `fare`', say: 'and everybody who uses it' },
  { key: 'group', name: 'Tickets for groups', say: 'new, uses `price`' },
  { key: 'month', name: '`price` wants to know the month', say: 'and everybody who uses it' },
  { key: 'season', name: 'A season ticket', say: 'new, uses `price` ten times' },
  { key: 'round', name: 'Round prices to full euros', say: '23.50 becomes 24' },
  { key: 'hours', name: 'The last cabin goes at 19:30', say: 'another file' },
] as const
export type Edit = (typeof edits)[number]['key']
// Which pairs break each other, and why the robot turns red
const clashes: [Edit, Edit, string, 'torn' | 'red'][] = [
  ['rename', 'group', '`group` calls `price`, and nobody has that name anymore.', 'red'],
  ['rename', 'season', '`season` calls `price`, and nobody has that name anymore.', 'red'],
  ['month', 'group', '`group` calls `price` without a month.', 'red'],
  ['month', 'season', '`season` calls `price` without a month.', 'red'],
  ['round', 'group', 'The test for groups still expects 10 × 23.50.', 'red'],
  ['round', 'season', 'The test for the season ticket still expects 10 × 23.50.', 'red'],
  ['rename', 'month', 'Both changed the same line. Git asks a person.', 'torn'],
]
export const mixed = (on: readonly Edit[]) =>
  clashes
    .filter(([a, b]) => on.includes(a) && on.includes(b))
    .map(([a, b, why, kind]) => ({ a, b, why, kind }))

// ——— The routine of a robot
export const moves = [
  { key: 'fetch', name: 'Fetch the code' },
  { key: 'python', name: 'Install Python' },
  { key: 'tools', name: 'Install the test tool' },
  { key: 'test', name: 'Run the tests' },
  { key: 'tell', name: 'Tell Jonna the result' },
] as const
export type Move = (typeof moves)[number]['key']
export type Done = { key: Move; ok: boolean; say: string; skip?: boolean }
export function routine(order: readonly Move[]): { list: Done[]; told: boolean } {
  const done = new Set<Move>(),
    list: Done[] = []
  let red = false,
    known = false,
    told = false
  for (const key of order) {
    if (key === 'tell') {
      told = known
      list.push({
        key,
        ok: known,
        say: known
          ? 'It says: 1 test failed. The cable runs at 80 km/h.'
          : red
            ? 'It says: something went wrong, no idea with the code.'
            : 'It says: all good! But nothing has been tested yet.',
      })
      continue
    }
    if (red) {
      list.push({ key, ok: false, skip: true, say: 'Skipped, because something failed before.' })
      continue
    }
    const why = {
      fetch: '',
      python: '',
      tools: done.has('python') ? '' : 'pip: command not found',
      test: !done.has('tools')
        ? 'pytest: command not found'
        : done.has('fetch')
          ? ''
          : 'no tests ran. The room is empty.',
      tell: '',
    }[key]
    if (why) red = true
    else done.add(key)
    if (key === 'test' && !why) {
      known = true
      red = true
      list.push({ key, ok: true, say: 'assert not may_run(80) failed. That’s a real mistake!' })
    } else list.push({ key, ok: !why, say: why || 'done' })
  }
  return { list, told }
}

// ——— Numbers at the end of a program
export const lines = [
  { text: 'pip install -q pytest', parts: ['pip install -q pytest'] },
  { text: 'pytest | tee log.txt', parts: ['pytest', 'tee log.txt'] },
  { text: 'echo "All done"', parts: ['echo "All done"'] },
] as const
export type Spot = 'install' | 'test' | 'tee' | 'echo'
const spots: Spot[][] = [['install'], ['test', 'tee'], ['echo']]
export function exits(broken: readonly Spot[], stop: boolean, pipe: boolean) {
  const rows: { codes: number[]; code: number; ran: boolean }[] = []
  let last = 0,
    over = false
  for (const row of spots) {
    if (over) {
      rows.push({ codes: row.map(() => 0), code: 0, ran: false })
      continue
    }
    const codes = row.map((s) => (broken.includes(s) ? 1 : 0)),
      code = pipe ? (codes.findLast((c) => c > 0) ?? 0) : codes.at(-1)!
    rows.push({ codes, code, ran: true })
    last = code
    if (stop && code) over = true
  }
  return { rows, last }
}

// ——— A broken main line. Eight people, a day of eight hours, and the mistake lands after an hour.
export const crew = ['Jonna', 'Emre', 'Ada', 'Bo', 'Cleo', 'Dag', 'Eli', 'Finn']
export type Way = 'fix' | 'back' | 'on'
export function standstill(way: Way, repair: number, gap: number) {
  const check = 8,
    from = 60,
    // Somebody who carries on stacks new changes on the mistake, and each one makes the search longer.
    hold = (way === 'back' ? 4 : repair) + 2 * check,
    until = Math.min(480, from + hold)
  const people = crew.map((name, i) => {
    const wants: number[] = []
    for (let t = 15 + ((i * 37) % gap); t < 480; t += gap) wants.push(t)
    const first = wants.find((t) => t >= from && t < until)
    return { name, wants, waits: way === 'on' || first === undefined ? 0 : until - first, first }
  })
  const stacked =
    way === 'on' ? people.flatMap((p) => p.wants.filter((t) => t >= from && t < until)).length : 0
  // Every change on top of a red line is tested by nobody. One in eight brings a mistake of its own.
  const extra = Math.floor(stacked / 8)
  return {
    from,
    until,
    people,
    stacked,
    extra,
    lost: people.reduce((n, p) => n + p.waits, 0) + (way === 'on' ? extra * repair + stacked * 6 : 0),
  }
}

// ——— Sixty-four changes, and one of them is to blame
export const many = 64
export const culprit = (round: number) => 1 + Math.floor(dice(round * 97 + 5)() * many)
// What the tests so far leave over: the last good one and the first bad one
export function left(tests: readonly number[], bad: number) {
  let lo = 0,
    hi = many
  for (const t of tests)
    if (t >= bad) hi = Math.min(hi, t)
    else lo = Math.max(lo, t)
  return { lo, hi, found: hi - lo === 1 }
}

// ——— A month: twenty working days, four people, two changes per day
export function month(o: { gap: number; robot: boolean; back: boolean }) {
  const roll = dice(4),
    faults = Array.from({ length: 40 }, () => roll() < 0.15),
    caught = Array.from({ length: 40 }, () => roll() < 0.8)
  const rides: { day: number; changes: number[]; bad: number[]; hours: number }[] = []
  let team = 0,
    wait = 0
  for (let from = 0; from < 20; from += o.gap) {
    const day = Math.min(20, from + o.gap),
      changes = Array.from({ length: 2 * (day - from) }, (_, i) => from * 2 + i),
      bad = changes.filter((c) => faults[c] && !(o.robot && caught[c]))
    // With a way back, guests wait for fifteen minutes. Without one, until the change has been found:
    // half an hour of repair, and a quarter of an hour for each change that could be the one.
    const hours = bad.length * (o.back ? 0.25 : 0.5 + changes.length * 0.25)
    team += (o.robot ? 0.1 : 1.5) + bad.length * (0.5 + changes.length * 0.25)
    wait += changes.reduce((n, c) => n + day - Math.floor(c / 2) - 0.5, 0)
    rides.push({ day, changes, bad, hours })
  }
  return {
    rides,
    down: rides.reduce((n, r) => n + r.hours, 0),
    team,
    wait: wait / 40,
    worst: Math.max(...rides.map((r) => r.hours)),
  }
}
