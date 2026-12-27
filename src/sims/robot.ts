// The numbers behind the simulators of “A Recipe for a Robot”

// ——— A day of events. Which of them should wake the robot, and how often?
export const events = [
  { key: 'code', at: '9:10', name: 'Jonna pushes code to main', want: 1 },
  { key: 'pull', at: '10:00', name: 'Emre pushes to a branch with a pull request', want: 1 },
  { key: 'typo', at: '11:30', name: 'Wim fixes a typo in README.md, on main', want: 0 },
  { key: 'try', at: '13:00', name: 'Jonna tries something on a new branch', want: 0 },
  { key: 'tag', at: '15:00', name: 'Emre sets the tag v1.5.0', want: 1 },
  { key: 'button', at: '16:20', name: 'Wim presses “Run workflow”', want: 1 },
  { key: 'night', at: '3:00', name: 'Nobody’s there. A library has a new version', want: 1 },
] as const
export type Wakes = {
  push: 'off' | 'all' | 'main'
  pull: boolean
  tags: boolean
  cron: boolean
  button: boolean
  docs: boolean
}
export function wakes(w: Wakes) {
  const push = {
    code: w.push !== 'off',
    pull: w.push === 'all',
    typo: w.push !== 'off' && !w.docs,
    try: w.push === 'all',
    // Without any filter, a tag counts as a push, too.
    tag: w.push === 'all' || w.tags,
    button: false,
    night: false,
  }
  return events.map((e) => {
    const n =
      +push[e.key] +
      +(e.key === 'pull' && w.pull) +
      +(e.key === 'button' && w.button) +
      +(e.key === 'night' && w.cron)
    return { ...e, n, right: n === e.want }
  })
}
export function onBlock(w: Wakes) {
  const lines: string[] = [],
    skip = "    paths-ignore: ['**.md']"
  if (w.push !== 'off' || w.tags) {
    lines.push('  push:')
    if (w.push === 'main') lines.push('    branches: [main]')
    if (w.push === 'all' && w.tags) lines.push("    branches: ['**']")
    if (w.tags) lines.push("    tags: ['v*']")
    if (w.docs && w.push !== 'off') lines.push(skip)
  }
  if (w.pull) lines.push('  pull_request:', ...(w.docs ? [skip] : []))
  if (w.cron) lines.push('  schedule:', "    - cron: '0 3 * * *'")
  if (w.button) lines.push('  workflow_dispatch:')
  return lines
}

// ——— Two jobs, two rooms. What lies on the floor?
export type Doing = 'fetch' | 'build' | 'up' | 'down'
export const doings = [
  { key: 'fetch', name: 'Fetch the code', job: 0 },
  { key: 'build', name: 'Build a cabin', job: 0 },
  { key: 'up', name: 'Upload the cabin', job: 0 },
  { key: 'down', name: 'Download the cabin', job: 1 },
] as const
export function rooms(on: readonly Doing[], fresh: boolean) {
  const has = (k: Doing) => on.includes(k)
  const first: string[] = fresh ? [] : ['old'],
    lines: { key: Doing | 'ride'; ok: boolean; say: string }[] = []
  let stored = false,
    broken = false
  if (has('fetch')) {
    first.push('code')
    lines.push({ key: 'fetch', ok: true, say: 'The code lies in the first room.' })
  }
  if (has('build')) {
    const ok = has('fetch') || !fresh
    lines.push({
      key: 'build',
      ok,
      say: has('fetch')
        ? 'A new cabin, painted green.'
        : ok
          ? 'Builds last week’s code.'
          : 'There’s no code here.',
    })
    if (ok) first.push(has('fetch') ? 'new' : 'old')
    else broken = true
  }
  if (has('up') && !broken) {
    const what = first.includes('new') ? 'new' : first.includes('old') ? 'old' : ''
    lines.push({
      key: 'up',
      ok: !!what,
      say: what ? 'The cabin waits in the storage.' : 'Nothing to upload.',
    })
    if (what) stored = true
    else broken = true
  }
  const cabin = first.includes('new') ? 'new' : first.includes('old') ? 'old' : ''
  // A machine that is never cleaned: both jobs run in the same room.
  const second: string[] = fresh ? [] : cabin ? [cabin] : []
  if (has('down') && !broken) {
    lines.push({
      key: 'down',
      ok: stored,
      say: stored ? 'Here it is, in the second room.' : 'Artifact not found.',
    })
    if (stored) {
      if (!second.includes(cabin)) second.push(cabin)
    } else broken = true
  }
  const rides = broken ? '' : second.includes('new') ? 'new' : second.includes('old') ? 'old' : ''
  lines.push({
    key: 'ride',
    ok: !!rides,
    say: broken
      ? 'Skipped, because something failed before.'
      : rides === 'new'
        ? 'The new cabin rides.'
        : rides === 'old'
          ? 'It rides! But this is last week’s cabin.'
          : 'There’s no cabin in this room.',
  })
  return { first, second, stored, lines, rides }
}

// ——— Jobs that wait for each other, and machines that work on them
export type Task = { key: string; min: number; after: readonly string[] }
export type Slot = { key: string; from: number; to: number; lane: number }
export function plan(tasks: readonly Task[], machines = 99): Slot[] {
  const done = new Map<string, number>(),
    free = Array<number>(machines).fill(0),
    out: Slot[] = [],
    rest = [...tasks]
  while (rest.length) {
    // The next one is the job that can start first. Of several, the first in the list wins.
    let best = -1,
      from = Infinity
    rest.forEach((t, i) => {
      if (!t.after.every((a) => done.has(a) || !tasks.some((x) => x.key === a))) return
      const at = Math.max(Math.min(...free), ...t.after.map((a) => done.get(a) ?? 0))
      if (at < from) [best, from] = [i, at]
    })
    if (best < 0) break
    const [t] = rest.splice(best, 1),
      // Prefer the lane that has waited the shortest time
      lane = free.reduce((b, x, i) => (x <= from && (b < 0 || x > free[b]) ? i : b), -1)
    free[lane] = from + t.min
    done.set(t.key, from + t.min)
    out.push({ key: t.key, from, to: from + t.min, lane })
  }
  return out
}
export const crewJobs = [
  { key: 'lint', name: 'Check the style', min: 1, needs: [] as string[] },
  { key: 'unit', name: 'Small tests', min: 3, needs: [] },
  { key: 'build', name: 'Build the app', min: 4, needs: [] },
  { key: 'browser', name: 'Test in a browser', min: 6, needs: ['build'] },
  { key: 'scan', name: 'Look for old libraries', min: 2, needs: ['build'] },
  { key: 'up', name: 'Send it up', min: 1, needs: ['lint', 'unit', 'browser', 'scan'] },
]
export const chain: [string, string][] = crewJobs.slice(1).map((j, i) => [crewJobs[i].key, j.key])
export const leadsTo = (ties: readonly [string, string][], from: string, to: string): boolean =>
  from === to || ties.some(([a, b]) => a === from && leadsTo(ties, b, to))
export function wired(ties: readonly [string, string][], machines: number) {
  const slots = plan(
      crewJobs.map((j) => ({
        key: j.key,
        min: j.min,
        after: ties.filter((t) => t[1] === j.key).map((t) => t[0]),
      })),
      machines,
    ),
    // Starts before something that it needs has been finished
    early = crewJobs.filter((j) => {
      const me = slots.find((s) => s.key === j.key)!
      return j.needs.some(
        (n) => slots.find((s) => s.key === n)!.to > me.from || !leadsTo(ties, n, j.key),
      )
    })
  return { slots, minutes: Math.max(...slots.map((s) => s.to)), early: early.map((j) => j.key) }
}

// ——— A pantry for packages. Twelve runs, and the list of packages changes twice.
export const lists = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]
export type Label = 'same' | 'list' | 'commit'
export function pantry(label: Label, near: boolean) {
  const kept = new Map<string, number>()
  const runs = lists.map((list, i) => {
    const key = {
      same: 'pip',
      list: 'pip-' + 'a7c'[list - 1] + '4e',
      commit: 'pip-' + (0x3f1 + i * 77).toString(16),
    }[label]
    const exact = kept.get(key),
      newest = near ? [...kept.values()].at(-1) : undefined,
      found = exact ?? newest,
      kind = found === undefined ? 'miss' : found === list ? 'hit' : 'near',
      load = found === undefined ? 90 : found === list ? 4 : 4 + 21 * (list - found)
    const save = exact === undefined ? 8 : 0
    if (exact === undefined) kept.set(key, list)
    return { key, list, kind, seconds: load + save, saved: save > 0 }
  })
  return { runs, seconds: runs.reduce((n, r) => n + r.seconds, 0), copies: kept.size }
}

// ——— Versions and systems. Four mistakes hide in different kitchens.
export const pythons = ['3.11', '3.12', '3.13', '3.14']
export const systems = [
  { name: 'Linux', cost: 1 },
  { name: 'Windows', cost: 2 },
  { name: 'macOS', cost: 10 },
]
export const faults = [
  { key: 'A', name: '`batched` doesn’t exist yet', where: 'Python 3.11', hit: (p: number) => p === 0 },
  {
    key: 'B',
    name: '`prices.csv` is called `Prices.csv`',
    where: 'Linux',
    hit: (_: number, s: number) => s === 0,
  },
  {
    key: 'C',
    name: 'a folder is written with `/`',
    where: 'Windows',
    hit: (_: number, s: number) => s === 1,
  },
  { key: 'D', name: '`get_event_loop` now refuses', where: 'Python 3.14', hit: (p: number) => p === 3 },
]
export const seenIn = (cell: number) =>
  faults.filter((f) => f.hit(cell % pythons.length, Math.floor(cell / pythons.length)))
export function cook(cells: readonly number[]) {
  const found = faults.filter((f) => cells.some((c) => seenIn(c).includes(f)))
  return {
    found: found.map((f) => f.key),
    cost: cells.reduce((n, c) => n + systems[Math.floor(c / pythons.length)].cost, 0),
  }
}

// ——— What still runs when something breaks?
export type When = 'fine' | 'bad' | 'always'
export const whens: [When, string, string][] = [
  ['fine', 'if all is well', ''],
  ['bad', 'after a failure', 'if: failure()'],
  ['always', 'always', 'if: always()'],
]
export const scenes = ['All is well', 'The start fails', 'A test fails', 'Somebody cancels'] as const
export const late = [
  { key: 'log', name: 'Keep the log', want: [false, true, true, false] },
  { key: 'off', name: 'Switch off the cable', want: [true, true, true, true] },
  { key: 'tell', name: 'Send Jonna a message', want: [false, true, true, false] },
] as const
export type Late = (typeof late)[number]['key']
export function sweep(set: Record<Late, When>) {
  const rows = [
    {
      name: 'Start the practice cable',
      cells: ['ok', 'bad', 'ok', 'ok'],
      wrong: [false, false, false, false],
    },
    { name: 'Test the ride', cells: ['ok', 'skip', 'bad', 'stop'], wrong: [false, false, false, false] },
    ...late.map((l) => {
      const w = set[l.key],
        runs = scenes.map((_, i) => w === 'always' || (w === 'fine' ? i === 0 : i === 1 || i === 2))
      return {
        name: l.name,
        cells: runs.map((r) => (r ? 'ok' : 'skip')),
        wrong: runs.map((r, i) => r !== l.want[i]),
      }
    }),
  ]
  return { rows, wrong: rows.reduce((n, r) => n + r.wrong.filter(Boolean).length, 0) }
}

// ——— One repository, nine parts. Who uses whom?
export const pieces = [
  { key: 'wind', x: 90, y: 158, min: 3, uses: [] as string[] },
  { key: 'money', x: 290, y: 158, min: 2, uses: [] },
  { key: 'cabins', x: 50, y: 106, min: 5, uses: ['wind'] },
  { key: 'weather', x: 160, y: 106, min: 4, uses: ['wind'] },
  { key: 'tickets', x: 290, y: 106, min: 6, uses: ['money'] },
  { key: 'screens', x: 90, y: 54, min: 5, uses: ['cabins', 'weather'] },
  { key: 'app', x: 215, y: 54, min: 8, uses: ['cabins', 'tickets'] },
  { key: 'bills', x: 340, y: 54, min: 3, uses: ['tickets'] },
  { key: 'website', x: 215, y: 8, min: 4, uses: ['app'] },
]
export function ripple(changed: readonly string[]) {
  const hit = new Set(changed)
  for (let more = true; more;) {
    more = false
    for (const p of pieces)
      if (!hit.has(p.key) && p.uses.some((u) => hit.has(u))) {
        hit.add(p.key)
        more = true
      }
  }
  return hit
}
export type Reach = 'all' | 'only' | 'users'
export const tested = (how: Reach, changed: readonly string[]) =>
  how === 'all' ? new Set(pieces.map((p) => p.key)) : how === 'only' ? new Set(changed) : ripple(changed)
export const costs = (set: Iterable<string>) =>
  [...set].reduce((n, k) => n + pieces.find((p) => p.key === k)!.min, 0)
// Eight changes of one week, and what each of them broke
export const weekly: { on: string[]; broke?: string }[] = [
  { on: ['bills'] },
  { on: ['weather'], broke: 'screens' },
  { on: ['website'] },
  { on: ['tickets'], broke: 'tickets' },
  { on: ['screens'] },
  { on: ['money'], broke: 'bills' },
  { on: ['app'] },
  { on: ['bills', 'screens'] },
]
export function weekOf(how: Reach) {
  const rows = weekly.map((w) => {
    const set = tested(how, w.on)
    return { ...w, minutes: costs(set), missed: !!w.broke && !set.has(w.broke) }
  })
  return {
    rows,
    minutes: rows.reduce((n, r) => n + r.minutes, 0),
    missed: rows.filter((r) => r.missed).length,
  }
}

// ——— Forty-one minutes, and eight things you could do about it
export const cures = [
  {
    key: 'jobs',
    name: 'Split it into jobs',
    say: 'Each one has to fetch and install for itself',
    days: 0.5,
  },
  { key: 'cache', name: 'Keep the packages', say: 'Installing takes 1 minute instead of 6', days: 0.5 },
  {
    key: 'layers',
    name: 'Keep the layers of the image',
    say: 'Building takes 2 minutes instead of 7',
    days: 0.5,
  },
  { key: 'four', name: 'Four machines for the browser tests', say: '14 minutes become 3.5', days: 1 },
  {
    key: 'touched',
    name: 'Only test what the change can touch',
    say: 'Half of the tests, on average',
    days: 3,
  },
  { key: 'weed', name: 'Weed out the browser tests', say: '14 minutes become 9', days: 2 },
  { key: 'fast', name: 'Rent quicker machines', say: 'A third less time, twice the price', days: 0 },
  { key: 'style', name: 'Check the style first', say: 'A typo is told after a minute', days: 0.5 },
] as const
export type Cure = (typeof cures)[number]['key']
export function ten(on: readonly Cure[]) {
  const has = (k: Cure) => on.includes(k),
    speed = has('fast') ? 1.5 : 1
  const setup = 1 + (has('cache') ? 1 : 6),
    half = has('touched') ? 0.5 : 1,
    browser = (has('weed') ? 9 : 14) * half,
    parts = [
      { key: 'style', name: 'style', min: 2 },
      { key: 'unit', name: 'small tests', min: 9 * half },
      { key: 'build', name: 'build', min: has('layers') ? 2 : 7 },
      { key: 'browser', name: 'browser', min: browser },
      { key: 'pack', name: 'pack', min: 2 },
    ]
  type Bar = { lane: number; from: number; to: number; name: string; kind: string }
  const bars: Bar[] = []
  const lay = (lane: number, at: number, list: { name: string; key: string; min: number }[]) =>
    list.reduce((t, p) => {
      const to = t + p.min / speed
      bars.push({ lane, from: t, to, name: p.name, kind: p.key })
      return to
    }, at)
  const ready = { key: 'setup', name: 'set up', min: setup },
    by = (k: string) => parts.find((p) => p.key === k)!
  let first: number
  if (!has('jobs')) {
    // One job, one step after the other. More machines only help the last long step.
    const order = has('style') ? ['style', 'unit', 'build'] : ['unit', 'build', 'style']
    let t = lay(0, 0, [ready, ...order.map(by)])
    first = bars.find((b) => b.kind === order[0])!.to
    if (has('four')) {
      const ends = [0, 1, 2, 3].map((i) =>
        lay(i, t, [...(i ? [ready] : []), { ...by('browser'), min: browser / 4 }]),
      )
      t = Math.max(...ends)
    } else t = lay(0, t, [by('browser')])
    lay(0, t, [by('pack')])
  } else {
    // Without a quick gate in front, everything starts at once.
    const gate = has('style') ? lay(0, 0, [{ key: 'setup', name: 'set up', min: 1 }, by('style')]) : 0
    if (!has('style')) lay(0, 0, [ready, by('style')])
    const unit = lay(1, gate, [ready, by('unit')]),
      build = lay(2, gate, [ready, by('build')]),
      n = has('four') ? 4 : 1
    first = has('style') ? gate : (setup + 2) / speed
    const ends = Array.from({ length: n }, (_, i) =>
      lay(2 + i, build, [ready, { ...by('browser'), min: browser / n }]),
    )
    lay(0, Math.max(unit, ...ends), [by('pack')])
  }
  return {
    bars,
    first,
    lanes: 1 + Math.max(...bars.map((b) => b.lane)),
    minutes: Math.max(...bars.map((b) => b.to)),
    days: cures.filter((c) => has(c.key)).reduce((n, c) => n + c.days, 0),
    paid: Math.round(bars.reduce((n, b) => n + b.to - b.from, 0) * (has('fast') ? 2 : 1)),
  }
}
