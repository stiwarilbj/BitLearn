// The calculations behind the last unit of Scalability, Security and Reliability: the worst day

// ——— One building burns
export type Home = 'one' | 'copy' | 'three'
export function zones(o: { count: number; each: number; home: Home }, burnt: number | null) {
  // On a Friday evening, the shop needs 12 servers
  const need = 12,
    left = (o.count - (burnt === null ? 0 : 1)) * o.each,
    share = Math.min(1, left / need),
    // The database lives in the first building, or in the first two, or in the first three
    homes = o.home === 'one' ? 1 : o.home === 'copy' ? Math.min(2, o.count) : Math.min(3, o.count),
    hit = burnt !== null && burnt < homes,
    data = !hit || homes > 1,
    // With two copies, a person has to decide whether the other one is really gone. With three, the other two outvote it.
    wait = burnt === null ? 0 : !hit ? 0 : homes === 1 ? Infinity : homes === 2 ? 25 : 0.5
  return { need, left, share, homes, data, wait, servers: o.count * o.each }
}
export function worstFire(o: { count: number; each: number; home: Home }) {
  const all = Array.from({ length: o.count }, (_, i) => zones(o, i))
  return {
    share: Math.min(...all.map((x) => x.share)),
    wait: Math.max(...all.map((x) => x.wait)),
    servers: o.count * o.each,
  }
}

// ——— How much may you lose?
export const plans = [
  { key: 'night', name: 'A copy every night', gap: 1440, back: 480, cost: 20 },
  { key: 'hour', name: 'A copy every hour', gap: 60, back: 240, cost: 90 },
  { key: 'stream', name: 'Every change goes to another city', gap: 0.2, back: 30, cost: 400 },
  { key: 'twin', name: 'A second shop, always running', gap: 0, back: 1, cost: 1900 },
] as const
export type Plan = (typeof plans)[number]['key']
export const goods = [
  {
    key: 'orders',
    name: 'Orders and seats',
    perHour: 1800,
    say: 'Whoever’s order is gone is standing at the door on Friday.',
  },
  {
    key: 'photos',
    name: 'Pictures of the theaters',
    perHour: 2,
    say: 'The theaters still have the originals.',
  },
  { key: 'stats', name: 'Statistics', perHour: 0, say: 'They can be calculated again from the orders.' },
] as const
export type Good = (typeof goods)[number]['key']
// The fire breaks out `at` minutes after midnight. When was the last copy made?
export function lose(plan: Plan, at: number) {
  const p = plans.find((x) => x.key === plan)!
  // The nightly copy starts at 2 am, the hourly one on the hour
  const gap = plan === 'night' ? (at - 120 + 1440) % 1440 : plan === 'hour' ? at % 60 : p.gap
  return { ...p, last: gap, most: p.gap }
}
export const bill = (o: Record<Good, Plan>) =>
  goods.reduce((n, g) => n + plans.find((p) => p.key === o[g.key])!.cost, 0)

// ——— The backup nobody tried
export const traps = [
  {
    key: 'empty',
    at: 'Open the file',
    bad: 'It has 0 bytes. The job has been failing since March, and the warning went to a mailbox that nobody reads.',
    fix: 'Ring if a copy is missing or small',
    hours: 0.2,
  },
  {
    key: 'key',
    at: 'Unlock it',
    bad: 'It’s encrypted, and the key was on the server that burned down.',
    fix: 'Keep the key in a second place',
    hours: 0.2,
  },
  {
    key: 'slow',
    at: 'Copy it back',
    bad: '900 gigabytes over a slow line. That takes 21 hours.',
    fix: 'Keep the latest copy in the same city, too',
    hours: 21,
    better: 1.5,
  },
  {
    key: 'version',
    at: 'Load it',
    bad: 'The new database can’t read a file from the old one.',
    fix: 'Note the version, and keep the installer',
    hours: 1,
  },
  {
    key: 'check',
    at: 'Look inside',
    bad: 'It runs. But the table with the seats was never part of the copy.',
    fix: 'Count the rows afterward',
    hours: 0.3,
  },
] as const
export type Trap = (typeof traps)[number]['key']
export function rehearse(fixed: readonly Trap[]) {
  let hours = 0
  const line: { at: string; ok: boolean; say: string; key: Trap }[] = []
  for (const t of traps) {
    const ok = fixed.includes(t.key)
    if (t.key === 'slow') {
      hours += ok ? t.better : t.hours
      line.push({ at: t.at, ok, say: ok ? 'An hour and a half.' : t.bad, key: t.key })
      continue
    }
    hours += t.hours
    line.push({ at: t.at, ok, say: ok ? 'Fine.' : t.bad, key: t.key })
    if (!ok) return { line, hours, works: false }
  }
  return { line, hours, works: true }
}

// ——— Break it on purpose
export const plugs = [
  {
    key: 'web',
    name: 'Turn off a web server',
    weak: 'The load balancer keeps sending people there for 60 seconds.',
    fix: 'Now it asks every 2 seconds',
    hit: 9,
  },
  {
    key: 'cache',
    name: 'Empty the cache',
    weak: 'The database gets 20 times the load, and falls over.',
    fix: 'Now only one request fetches each page',
    hit: 60,
  },
  {
    key: 'mail',
    name: 'Slow down the mail partner',
    weak: 'Buying suddenly takes 30 seconds. It was waiting for the mail.',
    fix: 'Now the mail goes into a tray',
    hit: 40,
  },
  {
    key: 'base',
    name: 'Turn off the main database',
    weak: 'The copy takes over, but only after somebody types in a password. Which one?',
    fix: 'Now it happens on its own, in 20 seconds',
    hit: 100,
  },
  {
    key: 'shop',
    name: 'Turn off suggestions',
    weak: '',
    fix: 'Nothing happened. The gap stays empty, as planned',
    hit: 0,
  },
] as const
export type Plug = (typeof plugs)[number]['key']
export const spans = [1, 10, 100]
export function pull(plug: Plug, o: { share: number; day: boolean; stop: boolean }) {
  // 200 people a minute. In the afternoon, somebody’s watching. At night, they have to wake up first.
  const p = plugs.find((x) => x.key === plug)!,
    minutes = o.stop ? 1 : o.day ? 6 : 50
  return { ...p, minutes, hurt: Math.round((p.hit / 100) * (o.share / 100) * minutes * 200) }
}

// ——— Who does what?
export function call(o: { people: number; lead: boolean; voice: boolean; notes: boolean }) {
  const lines = o.lead ? o.people - 1 : (o.people * (o.people - 1)) / 2,
    // Two or three pairs of hands help. After that, it’s only talking.
    hands = Math.max(1, o.people - +o.lead - +o.voice - +o.notes),
    search = 40 / Math.min(4, hands),
    talk = lines * 0.9,
    calls = o.voice ? 0 : 14,
    twice = o.notes ? 0 : o.lead ? 5 : 12
  return {
    lines,
    hands,
    minutes: Math.round(8 + search + talk + calls + twice),
    talk: Math.round(talk),
    twice,
  }
}

// ——— Nobody’s fault
export const lessons = [
  { key: 'scold', name: 'Give Lou a warning', say: '“Be more careful next time.”', days: 0, helps: 0.9 },
  {
    key: 'rule',
    name: 'Write a rule',
    say: '“Always check which server you’re on.” On page 41.',
    days: 1,
    helps: 0.75,
  },
  {
    key: 'red',
    name: 'Make the real one look different',
    say: 'A red bar at the top: “This is the real shop.”',
    days: 1,
    helps: 0.35,
  },
  {
    key: 'type',
    name: 'Have people type the name',
    say: '“To delete it, type: curtain-main”',
    days: 1,
    helps: 0.2,
  },
  {
    key: 'rights',
    name: 'Nobody can delete it alone',
    say: 'It takes a second person.',
    days: 3,
    helps: 0.1,
  },
  {
    key: 'undo',
    name: 'Deleting only hides it for a week',
    say: 'One click, and it’s back.',
    days: 3,
    helps: 0.05,
  },
] as const
export type Lesson = (typeof lessons)[number]['key']
export function evenings(on: readonly Lesson[]) {
  // 100 tired evenings, on which somebody has two windows open that look alike
  const risk = lessons.reduce<number>((n, l) => (on.includes(l.key) ? n * l.helps : n), 0.3)
  return {
    gone: Math.round(100 * risk),
    // Whoever gets scolded won’t talk about the next near miss
    told: on.includes('scold') ? 1 : 14,
    days: lessons.reduce<number>((n, l) => n + (on.includes(l.key) ? l.days : 0), 0),
  }
}

// ——— The concert of the year
export const kit = [
  {
    key: 'room',
    name: 'A waiting room',
    say: '1,000 people a minute, in a fair order',
    days: 3,
    part: 'more',
  },
  {
    key: 'cache',
    name: 'The start page from a cache',
    say: 'So the wave never reaches the shop',
    days: 2,
    part: 'more',
  },
  {
    key: 'servers',
    name: 'Ten times as many servers',
    say: 'All year round, just in case',
    days: 9,
    part: 'more',
  },
  {
    key: 'limit',
    name: 'Four tickets for each account',
    say: 'And only for accounts that existed yesterday',
    days: 2,
    part: 'safe',
  },
  {
    key: 'puzzle',
    name: 'A picture puzzle for everyone',
    say: 'Click all the traffic lights',
    days: 1,
    part: 'safe',
  },
  { key: 'zones', name: 'Three buildings', say: 'Any two can carry everything', days: 5, part: 'sure' },
  {
    key: 'drill',
    name: 'Practice a fire once',
    say: 'Last Tuesday, at two in the afternoon',
    days: 1,
    part: 'sure',
  },
  { key: 'number', name: 'A number for each payment', say: 'Nobody pays twice', days: 1, part: 'sure' },
] as const
export type Item = (typeof kit)[number]['key']
export function concert(on: readonly Item[]) {
  const has = (k: Item) => on.includes(k),
    calm = has('room') || has('servers'),
    // Minute by minute, from 9:50 to 10:50: how much of what it could sell does the shop sell?
    line = Array.from({ length: 61 }, (_, t) => {
      let able = 1
      if (t >= 10 && t < 40 && !calm) able = Math.min(able, has('cache') ? 0.45 : 0.08)
      else if (t >= 10 && t < 40 && !has('cache')) able = Math.min(able, 0.7)
      // At 10:35, the first building fails
      const lost = t - 45
      if (lost >= 0 && !has('zones')) able = 0
      else if (lost >= 0 && lost < (has('drill') ? 1 : 9)) able = 0
      return t < 10 ? 0 : able
    }),
    sold = (100 * line.slice(10).reduce((a, b) => a + b, 0)) / 51,
    robots = has('limit') ? (has('puzzle') ? 4 : 6) : has('puzzle') ? 48 : 61,
    down = line.slice(10).filter((x) => x === 0).length,
    twice = has('number') ? 0 : 130,
    days = kit.reduce<number>((n, k) => n + (has(k.key) ? k.days : 0), 0)
  return {
    line,
    sold: Math.round(sold),
    robots,
    fans: Math.round((sold * (100 - robots)) / 100),
    down,
    twice,
    days,
  }
}
