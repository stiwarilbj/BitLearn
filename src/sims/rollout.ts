// The calculations behind the fourteenth unit of Scalability, Security and Reliability: change without breaking

const seed = (n: number) => {
  const x = Math.sin(n * 91.17 + 4.7) * 24634.6345
  return x - Math.floor(x)
}

// ——— Most trouble is homemade
export const sizes = [1, 2, 5, 10, 20, 60]
// 60 changes in a quarter, and these three have a mistake in them
export const rotten = [7, 26, 48]
export function quarter(size: number, tests: boolean) {
  const bad = tests ? rotten.slice(0, 1) : rotten
  const releases = Array.from({ length: Math.ceil(60 / size) }, (_, i) => {
    const from = i * size,
      wrong = bad.filter((b) => b >= from && b < from + size).length
    return { from, size: Math.min(size, 60 - from), wrong }
  })
  // Finding the culprit takes 5 minutes, plus 3 for each change that came along. Each mistake after the first takes as long again.
  const down = releases.reduce((n, r) => n + r.wrong * (5 + 3 * r.size), 0),
    longest = Math.max(0, ...releases.map((r) => r.wrong * (5 + 3 * r.size))),
    // Every release costs the team a little work. A robot makes it nearly free.
    wait = Math.round((size / 60) * 90 * 0.5)
  return { releases, down, longest, wait, count: releases.length }
}

// ——— One canary first
export const shares = [0.1, 1, 5, 20, 100]
export function canary(o: { first: number; watch: number; bad: number; look: boolean }) {
  // 600 requests a second. An ordinary version fails for 0.1 percent of them, this one for `bad` percent.
  const share = o.first / 100,
    perMinute = 600 * 60 * share,
    // You need about 30 failures more than usual to be sure
    extra = (perMinute * (o.bad - 0.1)) / 100,
    needs = Math.max(1, 30 / extra),
    seen = o.look && needs <= o.watch,
    // Nobody compares: then it’s customers who tell you, after 45 minutes with everyone on it
    minutes = seen ? needs : o.watch + 45,
    hurt = seen ? extra * needs : extra * o.watch + (36000 * 45 * (o.bad - 0.1)) / 100
  return { seen, needs, minutes, hurt: Math.round(hurt), share }
}
export const lines = (o: { first: number; watch: number; bad: number }) =>
  Array.from({ length: o.watch + 1 }, (_, t) => {
    // With few people, a single failure makes the line jump
    const shake = (k: number, n: number) => (seed(t * 7 + k) - 0.5) * Math.min(4, 40 / Math.sqrt(n))
    return {
      old: Math.max(0, 0.1 + shake(1, 36000)),
      fresh: Math.max(0, o.bad + shake(3, 360 * o.first)),
    }
  })
export const versions = [
  { name: 'Version 212', bad: 0.1, say: 'fine' },
  { name: 'Version 213', bad: 0.5, say: 'a little broken' },
  { name: 'Version 214', bad: 3, say: 'badly broken' },
] as const

// ——— Two of everything for a minute
export type Way = 'stop' | 'one' | 'two'
export function swap(way: Way, warm: boolean, bad: boolean) {
  const servers = 10
  const dark = way === 'stop' ? 12 : 0,
    mixed = way === 'one' ? 20 : 0,
    slow = way === 'two' && !warm ? 3 : way === 'one' && !warm ? 2 : 0,
    // How long until everybody’s back on the old version?
    back = way === 'stop' ? 12 : way === 'one' ? 20 : 0.1,
    machines = way === 'two' ? servers * 2 : way === 'one' ? servers + 1 : servers
  return { dark, mixed, slow, back, machines, trouble: dark + slow + (bad ? 4 + back : 0) }
}

// ——— A switch for every feature
export const crowd = Array.from({ length: 200 }, (_, i) => ({
  id: i,
  bucket: Math.floor(seed(i + 1) * 100),
  team: i < 6,
  beta: i >= 6 && i < 26,
  old: i % 9 === 4 && i > 26,
}))
export function audience(o: {
  on: boolean
  team: boolean
  beta: boolean
  percent: number
  notOld: boolean
}) {
  const see = crowd.map(
    (p) =>
      o.on && !(o.notOld && p.old) && ((o.team && p.team) || (o.beta && p.beta) || p.bucket < o.percent),
  )
  const angry = crowd.filter((p, i) => see[i] && p.old).length
  return {
    see,
    count: see.filter(Boolean).length,
    team: crowd.filter((p, i) => p.team && see[i]).length,
    angry,
  }
}

// ——— Change the table while people eat
export const moves = [
  { key: 'add', name: 'Add the new column', say: 'Empty for now. Nobody uses it.' },
  { key: 'both', name: 'Write into both', say: 'New code, on all servers.' },
  { key: 'copy', name: 'Copy the old rows over', say: 'Slowly, in small steps.' },
  { key: 'read', name: 'Read from the new one', say: 'New code again.' },
  { key: 'stop', name: 'Stop writing the old one', say: 'And once more.' },
  { key: 'drop', name: 'Remove the old column', say: 'There’s no way back from here.' },
] as const
export type Move = (typeof moves)[number]['key']
export function kitchen(done: readonly Move[]) {
  // What goes wrong if you do it in this order?
  const slips: { at: number; say: string }[] = [],
    has = (m: Move, i: number) => done.slice(0, i).includes(m)
  done.forEach((m, i) => {
    if (m === 'both' && !has('add', i))
      slips.push({ at: i, say: 'The code writes into a column that doesn’t exist yet.' })
    if (m === 'copy' && !has('add', i)) slips.push({ at: i, say: 'There’s nothing to copy to.' })
    else if (m === 'copy' && !has('both', i))
      slips.push({
        at: i,
        say: 'Whatever is ordered after the copy is only in the old column. 212 names are missing.',
      })
    if (m === 'read' && !has('add', i))
      slips.push({ at: i, say: 'The code reads a column that doesn’t exist yet.' })
    else if (m === 'read' && !has('copy', i))
      slips.push({ at: i, say: 'All old orders suddenly have no name.' })
    if (m === 'stop' && !has('read', i))
      slips.push({ at: i, say: 'People still read the old column, and nothing new arrives there.' })
    if (m === 'drop' && !has('stop', i))
      slips.push({ at: i, say: 'The code still uses the column that you’ve just removed.' })
  })
  return { slips, done: done.length === moves.length }
}

// ——— The way back
export type What = 'color' | 'add' | 'format' | 'mail' | 'delete'
export const changes = [
  {
    key: 'color',
    name: 'A new button',
    back: 2,
    lost: 0,
    say: 'Only code. The old version simply comes back.',
  },
  {
    key: 'add',
    name: 'A new column, empty',
    back: 2,
    lost: 0,
    say: 'The old version doesn’t even notice it.',
  },
  {
    key: 'format',
    name: 'Dates in a new format',
    back: 95,
    lost: 1,
    say: 'The old version can’t read what the new one has written.',
  },
  {
    key: 'mail',
    name: 'A mail to 40,000 people',
    back: 0,
    lost: 2,
    say: 'You can’t take a mail back. You can only send another one.',
  },
  {
    key: 'delete',
    name: 'Delete old accounts',
    back: 240,
    lost: 2,
    say: 'Gone is gone. Only a backup helps, and it’s from last night.',
  },
] as const
export function regret(
  what: What,
  o: { early: boolean; pile: boolean; keep: boolean },
  minutes: number,
) {
  // early: the old version learned to read it a week earlier. pile: slowly, 100 at first. keep: only hide it for 30 days.
  const c = changes.find((x) => x.key === what)!
  let back: number = c.back,
    left = 0
  if (what === 'format') [back, left] = o.early ? [2, 0] : [35 + minutes, minutes * 20]
  if (what === 'mail') [back, left] = o.pile ? [0, 100] : [0, 40000]
  if (what === 'delete') [back, left] = o.keep ? [2, 0] : [240, 380]
  return { ...c, back, left }
}

// ——— Settings are code, too
export const checks = [
  {
    key: 'form',
    name: 'A program checks the form',
    say: 'Is it a number? Is a comma missing?',
    cost: 'a second',
  },
  {
    key: 'sense',
    name: 'A program checks the sense',
    say: 'Is the price above $1? Is the line longer than 0?',
    cost: 'a second',
  },
  {
    key: 'eyes',
    name: 'A second person looks at it',
    say: 'With the change shown in color.',
    cost: '10 min',
  },
  { key: 'steps', name: 'One server first', say: 'Then ten percent, then everyone.', cost: '15 min' },
  { key: 'undo', name: 'One click to go back', say: 'The last ten versions are kept.', cost: 'nothing' },
] as const
export type Check = (typeof checks)[number]['key']
export const typos = [
  { name: 'A comma is missing', text: '"line": 20  "door": "open"', by: ['form', 'eyes', 'steps'] },
  { name: 'Price: 4.0 instead of 40', text: '"hamlet": 4.0', by: ['eyes'] },
  { name: 'The line may hold 0 people', text: '"line": 0', by: ['sense', 'steps', 'eyes'] },
  { name: 'A rule that’s far too slow', text: '"block": "(.*)*="', by: ['steps'] },
  {
    name: 'Test address instead of the real one',
    text: '"pay": "test.example"',
    by: ['sense', 'steps'],
  },
] as const
export function settings(on: readonly Check[]) {
  const list = typos.map((t) => {
    const caught =
        t.by.find((b) => on.includes(b) && b !== 'steps') ??
        (t.by.some((b) => b === 'steps') && on.includes('steps') ? 'steps' : null),
      // Whatever only shows on the first server hurts few. Whatever slips through hurts everyone.
      minutes = caught && caught !== 'steps' ? 0 : caught ? 0.1 : on.includes('undo') ? 9 : 55
    return { ...t, caught, minutes }
  })
  const slow = (on.includes('eyes') ? 10 : 0) + (on.includes('steps') ? 15 : 0)
  return { list, minutes: Math.round(list.reduce((n, t) => n + t.minutes, 0) * 10) / 10, slow }
}

// ——— Friday, 4 pm
export const moments = [
  { key: 'all', name: 'Now, to everyone', at: 16 },
  { key: 'canary', name: 'Now, to one percent', at: 16 },
  { key: 'monday', name: 'On Monday at 10 am', at: 90 },
] as const
export type When = (typeof moments)[number]['key']
export const jobs = [
  { key: 'button', name: 'A prettier button', wait: 0, say: 'Nobody’s waiting for it.' },
  {
    key: 'double',
    name: 'A fix: some people are charged twice',
    wait: 300,
    say: 'It hits 5 people an hour.',
  },
  { key: 'column', name: 'Remove an old column', wait: 0, say: 'There’s no quick way back.' },
  {
    key: 'hole',
    name: 'A fix: strangers can read orders',
    wait: 2000,
    say: 'It’s been on a forum for an hour.',
  },
] as const
export type Job = (typeof jobs)[number]['key']
export function weekend(job: Job, when: When, o: { back: boolean; people: boolean }) {
  const j = jobs.find((x) => x.key === job)!,
    column = job === 'column',
    monday = when === 'monday',
    // If it goes wrong, how many feel it, and for how long? A table is shared by everyone, and has no way back.
    share = when === 'canary' && !column ? 0.01 : 1,
    minutes = column ? (monday ? 30 : o.people ? 120 : 480) : o.back ? 5 : monday || o.people ? 60 : 600,
    harm = Math.round((column ? 0.2 : 0.1) * share * minutes * 20 * (monday ? 0.4 : 1)),
    waiting = monday ? j.wait : when === 'canary' ? Math.round(j.wait * 0.02) : 0
  return { harm, waiting, sum: harm + waiting }
}
export const total = (plan: Record<Job, When>, o: { back: boolean; people: boolean }) =>
  jobs.reduce((n, j) => n + weekend(j.key, plan[j.key], o).sum, 0)
