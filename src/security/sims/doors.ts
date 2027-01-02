import { bench, dice, money, plural, range, share, type Part, type Tone } from '../kit.ts'

// Three promises: each measure helps one of them and costs another one something.
type Promises = { copies: number; locked: boolean; keys: number; sealed: boolean }
export const risks = (s: Promises) => {
  const seen = 1 - 0.97 ** s.copies,
    gone = (s.sealed ? 0.12 : 0.08) ** s.copies
  return {
    secret: s.locked ? seen * (1 - 0.98 ** s.keys) : seen,
    correct: s.sealed ? 0 : 0.04,
    there: gone + (s.locked ? (1 - gone) * 0.05 ** s.keys : 0),
  }
}
export const cyPromises = bench<Promises>({
  start: () => ({ copies: 1, locked: false, keys: 1, sealed: false }),
  above: (s) => [
    { count: 'copies', name: 'Copies of the guest list', value: s.copies, max: 5 },
    { turn: 'locked', name: 'Lock every copy', on: s.locked },
    { count: 'keys', name: 'People with the key', value: s.keys, max: 4 },
    { turn: 'sealed', name: 'Seal every copy', on: s.sealed },
  ],
  act: (s, what, value) => ({ ...s, [what]: value }),
  scene: (s) => {
    const r = risks(s)
    const bar = (name: string, p: number) => ({
      name,
      value: p,
      say: share(p),
      tone: (p <= 0.01 ? 'good' : p > 0.05 ? 'bad' : 'hot') as Tone,
    })
    return {
      parts: [
        {
          kind: 'row',
          from: false,
          cells: range(s.copies).map((i) => ({
            id: 'copy' + i,
            text: 'guest list',
            tone: s.locked ? 'good' : undefined,
            sub: [s.locked && 'locked', s.sealed && 'sealed'].filter(Boolean).join(', ') || 'open',
          })),
        },
        {
          kind: 'bars',
          name: 'What can go wrong within a year',
          top: 0.15,
          bars: [
            bar('Somebody reads it', r.secret),
            bar('It’s wrong', r.correct),
            bar('It’s gone', r.there),
          ],
        },
      ],
      note: s.locked ? `${plural(s.keys, 'person has', 'people have')} a key` : 'Nobody needs a key',
    }
  },
  say: (s) => {
    const r = risks(s)
    if (r.secret <= 0.01 && r.correct <= 0.01 && r.there <= 0.01)
      return 'All three are below 1%. No single measure did that, and each of them made another one a little harder.'
    if (r.there > 0.03 && s.locked && s.keys === 1)
      return 'It’s locked, and one person has the key. If that key is lost, a perfect lock keeps you out as well.'
    if (s.copies > 1 && !s.locked)
      return 'More copies mean that one of them will survive. They also mean more places where somebody can read it.'
    if (!s.sealed)
      return 'If somebody changes a room number on a copy, nobody will notice. A seal would break.'
    return 'One bar goes down, and another one goes up. Look for a mix that keeps all three small.'
  },
  now: (s) => {
    const r = risks(s)
    return { worst: Math.round(Math.max(r.secret, r.correct, r.there) * 1000) / 10 }
  },
})

// Who comes, how, and what would stop them
export const ways: Record<string, [name: string, by: string, price: number]> = {
  guess: ['guesses', 'Long passwords', 1],
  key: ['old key', 'Collect old keys', 1],
  bug: ['known hole', 'Install updates', 2],
  lie: ['fake call', 'Call people back', 2],
  bribe: ['bribe', 'Two people for each look', 3],
  new: ['unknown hole', '', 99],
}
export const visitors: [name: string, wants: string[], can: string[]][] = [
  ['A bored kid', ['web'], ['guess', 'bug']],
  ['A former cook', ['list', 'cake'], ['key', 'guess']],
  ['A reporter', ['list', 'talk'], ['lie', 'bribe']],
  ['Another hotel', ['cake'], ['bribe', 'lie']],
  ['A secret service', ['talk'], ['lie', 'bribe', 'bug', 'new']],
]
const wanted: Record<string, string> = {
  web: 'the website',
  cake: 'the cake recipe',
  list: 'the guest list',
  talk: 'what the minister says',
}
type Visit = { asset: string; on: string[] }
const through = (s: Visit, v: (typeof visitors)[number]) => v[2].filter((w) => !s.on.includes(w))
export const cyVisitors = bench<Visit>({
  start: () => ({ asset: 'list', on: [] }),
  above: (s) => [
    {
      pick: 'asset',
      name: 'You’re guarding',
      value: s.asset,
      options: Object.entries(wanted) as [string, string][],
    },
  ],
  below: (s) =>
    Object.entries(ways)
      .filter(([, w]) => w[1])
      .map(([id, [, by, price]]) => ({
        turn: id,
        name: `${by} (${plural(price, 'coin')})`,
        on: s.on.includes(id),
      })),
  act: (s, what, value) =>
    what === 'asset'
      ? { ...s, asset: String(value) }
      : { ...s, on: value ? [...s.on, what] : s.on.filter((w) => w !== what) },
  scene: (s) => ({
    parts: [
      {
        kind: 'slots',
        wide: true,
        slots: visitors.map((v) => {
          const comes = v[1].includes(s.asset),
            open = through(s, v)
          return {
            name: v[0],
            tone: !comes ? ('empty' as const) : open.length ? ('bad' as const) : ('good' as const),
            cells: v[2].map((w) => ({
              text: ways[w][0],
              tone: (!comes ? 'soft' : open.includes(w) ? 'bad' : 'gone') as Tone,
            })),
          }
        }),
      },
    ],
    note: 'Red: gets in this way. Gray: doesn’t care about this',
  }),
  facts: (s) => [
    [
      'Spent',
      plural(
        s.on.reduce((n, w) => n + ways[w][2], 0),
        'coin',
      ),
    ],
    ['Still get in', visitors.filter((v) => v[1].includes(s.asset) && through(s, v).length).length],
  ],
  say: (s) => {
    const come = visitors.filter((v) => v[1].includes(s.asset)),
      inside = come.filter((v) => through(s, v).length)
    if (!inside.length)
      return `Nobody who wants ${wanted[s.asset]} gets in. The others could, and they have no reason to.`
    if (s.asset === 'talk' && inside.length === 1 && through(s, inside[0]).join() === 'new')
      return 'You can’t buy protection against a hole that nobody knows yet. So don’t discuss it here, or make sure that little is lost.'
    return `${plural(come.length, 'visitor wants', 'visitors want')} ${wanted[s.asset]}, and ${plural(inside.length, 'one gets', 'of them get')} in. One open way is enough.`
  },
  now: (s) => ({
    list: s.asset === 'list' ? 1 : 0,
    spent: s.on.reduce((n, w) => n + ways[w][2], 0),
    inside: visitors.filter((v) => v[1].includes(s.asset) && through(s, v).length).length,
  }),
})

// Is it worth it? A million letters that cost next to nothing, and what makes them too expensive
type Worth = { filter: number; second: boolean; limit: number }
export const letters = (s: Worth) => {
  const arrive = 1e6 * (1 - s.filter / 100),
    fall = arrive * 0.003,
    useful = fall * (s.second ? 0.04 : 1),
    income = useful * Math.min(s.limit, 900) * 0.3
  // A thousand letters cost 20 cents, and each account costs half an hour of somebody’s time.
  const cost = 1000 + 200 + useful * 8
  return { arrive, fall, useful, income, cost, profit: income - cost }
}
export const cyWorth = bench<Worth>({
  start: () => ({ filter: 50, second: false, limit: 900 }),
  above: (s) => [
    {
      slide: 'filter',
      name: 'Letters that the filter catches',
      value: s.filter,
      min: 50,
      max: 99,
      show: s.filter + '%',
    },
    { turn: 'second', name: 'A second proof at the login', on: s.second },
    {
      slide: 'limit',
      name: 'Most that one account can send in a day',
      value: s.limit,
      min: 50,
      max: 900,
      step: 50,
      show: money(s.limit),
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: value }),
  scene: (s) => {
    const l = letters(s)
    return {
      parts: [
        {
          kind: 'slots',
          wide: true,
          slots: [
            ['Sent', 1e6],
            ['Arrive', l.arrive],
            ['Believe it', l.fall],
            ['Can be used', l.useful],
          ].map(([name, n]) => ({
            name: String(name),
            cells: [{ text: Math.round(Number(n)).toLocaleString('en-US') }],
          })),
        },
        {
          kind: 'bars',
          name: 'The thief’s calculation',
          bars: [
            { name: 'Income', value: l.income, say: money(l.income), tone: 'hot' },
            { name: 'Costs', value: l.cost, say: money(l.cost) },
          ],
        },
      ],
    }
  },
  facts: (s) => [['Left for the thief', money(letters(s).profit)]],
  say: (s) => {
    const p = letters(s).profit
    return p < 0
      ? 'It costs more than it brings. Some letters still arrive, and a few people still believe them. But nobody will keep doing this for long.'
      : p > 1e5
        ? 'One letter is nearly worthless, and a million of them are a good business. That’s why everybody gets them.'
        : 'It still pays, but less. You don’t have to stop every letter. You only have to make it a bad business.'
  },
  now: (s) => ({ profit: Math.round(letters(s).profit) }),
})

// A secret plan against a public one with a key: who has to change what after somebody has talked?
type Plan = { staff: number; swap: number; year: number }
export const nights = (people: number, repair: number, year: number) => {
  const roll = dice(year * 97 + 5),
    out: [from: number, to: number][] = []
  let day = 0
  while (day < 365) {
    // Each person lets something slip once in about five years.
    const wait = Math.ceil(-Math.log(1 - roll()) / (people * 0.00055))
    day += wait
    if (day >= 365) break
    out.push([day, Math.min(365, day + repair)])
    day += repair
  }
  return out
}
const openDays = (list: [number, number][]) => list.reduce((n, [a, b]) => n + b - a, 0)
export const cyPlan = bench<Plan>({
  start: () => ({ staff: 20, swap: 14, year: 1 }),
  above: (s) => [
    { slide: 'staff', name: 'People who know it', value: s.staff, min: 2, max: 40 },
    {
      slide: 'swap',
      name: 'Days until every door has a new key',
      value: s.swap,
      min: 1,
      max: 30,
      show: plural(s.swap, 'day'),
    },
  ],
  below: () => [{ do: 'next', name: 'Another year', main: true }],
  act: (s, what, value) =>
    what === 'next' ? { ...s, year: s.year + 1 } : { ...s, [what]: Number(value) },
  scene: (s) => {
    const row = (name: string, repair: number) => {
      const open = nights(s.staff, repair, s.year),
        bars: { id: string; from: number; to: number; text?: string; tone: Tone }[] = []
      let at = 0
      open.forEach(([a, b], i) => {
        if (a > at) bars.push({ id: name + 'ok' + i, from: at, to: a, tone: 'good' })
        bars.push({ id: name + 'open' + i, from: a, to: b, tone: 'bad', text: 'open' })
        at = b
      })
      if (at < 365) bars.push({ id: name + 'end', from: at, to: 365, tone: 'good' })
      return { name, bars }
    }
    return {
      parts: [
        {
          kind: 'spans',
          to: 365,
          ticks: [
            [0, 'January'],
            [90, 'April'],
            [181, 'July'],
            [273, 'October'],
          ],
          rows: [row('Secret plan', 90), row('Secret key', s.swap)],
        },
      ],
      note: 'Red: somebody has talked, and the doors are still the same',
    }
  },
  facts: (s) => [
    ['Open with the secret plan', plural(openDays(nights(s.staff, 90, s.year)), 'day')],
    ['Open with the secret key', plural(openDays(nights(s.staff, s.swap, s.year)), 'day')],
  ],
  say: (s) => {
    const a = openDays(nights(s.staff, 90, s.year)),
      b = openDays(nights(s.staff, s.swap, s.year))
    return !a
      ? 'Nobody has talked this year. That’s luck, and it isn’t a lock. Try another year.'
      : `People talk in both cases. A new plan means new locks for 63 doors, and that takes three months. A new key takes ${plural(s.swap, 'day')}. So it’s ${a} against ${plural(b, 'day')}.`
  },
  now: (s) => ({
    plan: openDays(nights(s.staff, 90, s.year)),
    key: openDays(nights(s.staff, s.swap, s.year)),
    people: s.staff,
  }),
})

// A tree of ways in. Any child is enough for an “or”, and an “and” needs all of them.
type Node = { id: string; text: string; kind: 'or' | 'and' | 'leaf'; price?: number; kids?: Node[] }
export const tree: Node = {
  id: 'goal',
  text: 'Read the guest list',
  kind: 'or',
  kids: [
    {
      id: 'desk',
      text: 'At the desk',
      kind: 'and',
      kids: [
        { id: 'late', text: 'Be alone', kind: 'leaf', price: 20 },
        { id: 'pass', text: 'Password', kind: 'leaf', price: 5 },
      ],
    },
    {
      id: 'staff',
      text: 'Ask the staff',
      kind: 'or',
      kids: [
        { id: 'bribe', text: 'Pay them', kind: 'leaf', price: 60 },
        { id: 'lie', text: 'Lie', kind: 'leaf', price: 10 },
      ],
    },
    { id: 'bin', text: 'Paper bin', kind: 'leaf', price: 5 },
  ],
}
type Branch = { extra: Record<string, number>; left: number }
export const cheapest = (n: Node, extra: Record<string, number>): { price: number; path: string[] } => {
  if (n.kind === 'leaf') return { price: n.price! + (extra[n.id] ?? 0), path: [n.id] }
  const kids = n.kids!.map((k) => cheapest(k, extra))
  if (n.kind === 'and')
    return { price: kids.reduce((a, k) => a + k.price, 0), path: [n.id, ...kids.flatMap((k) => k.path)] }
  const best = kids.reduce((a, b) => (b.price < a.price ? b : a))
  return { price: best.price, path: [n.id, ...best.path] }
}
const leafOf = (id: string, n = tree): Node | undefined =>
  n.id === id ? n : n.kids?.map((k) => leafOf(id, k)).find(Boolean)
export const cyTree = bench<Branch>({
  start: () => ({ extra: {}, left: 8 }),
  tap: (s, what) => {
    const n = leafOf(what)
    return n?.kind === 'leaf' && s.left ? `Make “${n.text}” harder` : undefined
  },
  act: (s, _, value) => ({
    extra: { ...s.extra, [String(value)]: (s.extra[String(value)] ?? 0) + 10 },
    left: s.left - 1,
  }),
  scene: (s) => {
    const best = cheapest(tree, s.extra),
      nodes: Extract<Part, { kind: 'tree' }>['nodes'] = []
    const walk = (n: Node) => {
      const on = best.path.includes(n.id)
      nodes.push({
        id: n.id,
        text: n.text,
        tone: on ? 'bad' : n.kind === 'leaf' ? undefined : 'soft',
        sub:
          n.kind === 'leaf'
            ? money(cheapest(n, s.extra).price)
            : (n.kind === 'and' ? 'both: ' : 'one of: ') + money(cheapest(n, s.extra).price),
        kids: (n.kids ?? []).map((k) => [k.id, '']),
      })
      n.kids?.forEach(walk)
    }
    walk(tree)
    return {
      parts: [{ kind: 'tree', calls: true, nodes, roots: ['goal'] }],
      note: 'Red: the cheapest way for a thief. Tap a way at the bottom to make it harder',
    }
  },
  facts: (s) => [
    ['Cheapest way in', money(cheapest(tree, s.extra).price)],
    ['Improvements left', s.left],
  ],
  say: (s) => {
    const p = cheapest(tree, s.extra),
      last = leafOf(p.path.at(-1)!)!
    if (p.price >= 35)
      return 'Now every way costs at least €35. You didn’t need a better lock anywhere else. You only worked on the cheapest branch, again and again.'
    return s.left
      ? `The cheapest way is “${last.text}”, for ${money(p.price)}. Whatever you improve anywhere else, a thief won’t even notice.`
      : 'All improvements are used up, and there’s still a cheap way. Start over, and always work on the red branch.'
  },
  now: (s) => ({ price: cheapest(tree, s.extra).price, left: s.left }),
})

// How much trouble people accept before they look for a way around
type Annoy = { lock: number; enter: number; card: boolean }
// Minutes per day that each of the 24 people would give for security
export const patience = [1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 10, 11, 12, 13, 15, 17, 20, 25]
export const trouble = (s: Annoy) => {
  const times = Math.round(300 / s.lock),
    seconds = s.card ? 1 : 3 + s.enter * 0.9
  const minutes = (times * seconds) / 60,
    around = patience.filter((p) => p < minutes).length
  return { times, minutes, around, safe: 24 - around }
}
export const cyAnnoy = bench<Annoy>({
  start: () => ({ lock: 5, enter: 12, card: false }),
  above: (s) => [
    {
      slide: 'lock',
      name: 'The screen locks after',
      value: s.lock,
      min: 1,
      max: 30,
      show: plural(s.lock, 'minute'),
    },
    {
      slide: 'enter',
      name: 'Letters in the password',
      value: s.enter,
      min: 6,
      max: 30,
      off: s.card,
    },
    { turn: 'card', name: 'A card on a cord instead: hold it up, done', on: s.card },
  ],
  act: (s, what, value) => ({ ...s, [what]: value }),
  scene: (s) => {
    const t = trouble(s)
    return {
      parts: [
        {
          kind: 'row',
          name: 'The 24 people who work here',
          from: false,
          wide: 8,
          cells: patience.map((p, i) => ({
            id: 'p' + i,
            text: p < t.minutes ? 'note' : 'fine',
            tone: p < t.minutes ? 'bad' : 'good',
          })),
        },
      ],
      note: '“note” means that the password is on a slip of paper next to the screen',
    }
  },
  facts: (s) => {
    const t = trouble(s)
    return [
      ['Unlocking', plural(t.times, 'time') + ' a day'],
      ['Lost', t.minutes.toFixed(1) + ' minutes a day'],
      ['A screen stays open for', plural(s.lock, 'minute')],
    ]
  },
  say: (s) => {
    const t = trouble(s)
    if (t.safe >= 22 && s.lock <= 3)
      return 'The screens lock quickly, and nearly nobody looks for a way around. The safe way is also the easy way now.'
    if (t.safe >= 22)
      return 'Nobody’s annoyed. But look at how long a screen stays open when somebody walks away.'
    return `${plural(t.around, 'person has', 'people have')} put the password on a note. On paper, this rule is stricter. In the real hotel, it’s weaker.`
  },
  now: (s) => ({ safe: trouble(s).safe, lock: s.lock }),
})

// The night before the summit: a budget, five dangers, and measures that overlap
export const dangers: [name: string, damage: number, chance: number][] = [
  ['Speech leaks', 90, 0.3],
  ['Fake delivery', 60, 0.25],
  ['No power', 40, 0.15],
  ['Wi-Fi spied on', 50, 0.4],
  ['Lost badge', 30, 0.5],
]
export const measures: [name: string, price: number, helps: Record<number, number>][] = [
  ['Talk only in room 3', 2, { 0: 0.2, 3: 0.6 }],
  ['Call every supplier back', 1, { 1: 0.2 }],
  ['Generator', 4, { 2: 0.1 }],
  ['Own Wi-Fi for the guests of honor', 2, { 3: 0.25, 0: 0.8 }],
  ['Badges with photos', 2, { 4: 0.3, 1: 0.7 }],
  ['Second guard at the gate', 3, { 1: 0.5, 4: 0.6 }],
  ['Steel door for the kitchen', 5, { 1: 0.9 }],
]
export const left = (on: number[]) =>
  dangers.map(
    ([, damage, chance], i) => on.reduce((p, m) => p * (measures[m][2][i] ?? 1), chance) * damage,
  )
type Summit = { on: number[] }
const spent = (on: number[]) => on.reduce((n, m) => n + measures[m][1], 0)
export const BUDGET = 7
export const cySummit = bench<Summit>({
  start: () => ({ on: [] }),
  below: (s) =>
    measures.map(([name, price], i) => ({
      do: 'm' + i,
      name: `${s.on.includes(i) ? '✓ ' : ''}${name} (${price})`,
      off: !s.on.includes(i) && spent(s.on) + price > BUDGET,
    })),
  act: (s, what) => {
    const i = Number(what.slice(1))
    return { on: s.on.includes(i) ? s.on.filter((m) => m !== i) : [...s.on, i] }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'bars',
        name: 'Chance × damage, for each danger',
        top: 27,
        bars: left(s.on).map((v, i) => ({
          name: dangers[i][0],
          value: v,
          say: v.toFixed(1),
          tone: v < 5 ? 'good' : v > 12 ? 'bad' : 'hot',
        })),
      },
    ],
    note: `${spent(s.on)} of ${BUDGET} coins are spent`,
  }),
  facts: (s) => [
    [
      'Danger left',
      left(s.on)
        .reduce((a, b) => a + b, 0)
        .toFixed(1),
    ],
    ['Coins left', BUDGET - spent(s.on)],
  ],
  say: (s) => {
    const sum = left(s.on).reduce((a, b) => a + b, 0)
    return !s.on.length
      ? 'Seven coins, and everything on the list costs nineteen. What gives you the most for your money?'
      : sum <= 26
        ? 'That’s the best you can do with seven coins. Something’s left, and you know exactly what it is. Write it down, and tell the director.'
        : sum < 40
          ? 'Much better. Is there something on your list that two measures take care of twice?'
          : 'Some bars are shorter now. Look for the highest one, and for measures that help in two places.'
  },
  now: (s) => ({
    left: Math.round(left(s.on).reduce((a, b) => a + b, 0) * 10) / 10,
    spent: spent(s.on),
  }),
})
