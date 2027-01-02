import { bench, dice, plural, range } from '../bench.ts'
import type { Cell } from '../scene.ts'

// The formula of this unit: times 31, plus the next letter. Exactly the same as in the programs.
export const numberOf = (name: string, times = 31) =>
  [...name].reduce((n, c) => (n * times + c.charCodeAt(0)) % 2 ** 32, 0)
export const letter = (c: string) => c.toLowerCase().charCodeAt(0) - 96

// Name in, locker out
type Hash = { name: string; n: number; put: string[] }
export const dsHash = bench<Hash>({
  start: () => ({ name: 'hat', n: 8, put: [] }),
  above: (s) => [
    { type: 'name', name: 'A name', value: s.name },
    { count: 'n', name: 'Lockers', value: s.n, min: 2, max: 12 },
  ],
  below: (s) => [
    {
      do: 'put',
      name: 'Put it in',
      main: true,
      off: !s.name || s.put.includes(s.name) || s.put.length > 11,
    },
  ],
  act: (s, what, value) =>
    what === 'name'
      ? {
          ...s,
          name: String(value)
            .toLowerCase()
            .replace(/[^a-z]/g, '')
            .slice(0, 8),
        }
      : what === 'n'
        ? { ...s, n: Number(value) }
        : { ...s, put: [...s.put, s.name] },
  scene: (s) => {
    const sum = [...s.name].reduce((n, c) => n + letter(c), 0)
    return {
      parts: [
        {
          kind: 'row',
          name: 'each letter is a number',
          from: false,
          cells: [...(s.name || ' ')].map((c, i) => ({
            id: 'l' + i,
            text: c,
            sub: c === ' ' ? '' : String(letter(c)),
          })),
        },
        {
          kind: 'slots',
          slots: range(s.n).map((i) => ({
            name: String(i),
            tone: s.name && sum % s.n === i ? ('hot' as const) : undefined,
            cells: s.put
              .filter((p) => [...p].reduce((n, c) => n + letter(c), 0) % s.n === i)
              .map((text): Cell => ({ id: text, text, tone: text === s.name ? 'good' : undefined })),
          })),
        },
      ],
    }
  },
  facts: (s) => {
    const sum = [...s.name].reduce((n, c) => n + letter(c), 0)
    return s.name
      ? [
          ['All letters added', sum],
          [`Remainder after dividing by ${s.n}`, sum % s.n],
        ]
      : []
  },
  say: (s) => {
    if (!s.name) return 'Type a name made of letters.'
    const sum = [...s.name].reduce((n, c) => n + letter(c), 0)
    return `${[...s.name].map(letter).join(' + ')} = ${sum}, and ${sum} % ${s.n} = ${sum % s.n}. So “${s.name}” belongs in locker ${sum % s.n}.`
  },
  now: (s) => {
    const at = s.put.map((p) => [...p].reduce((n, c) => n + letter(c), 0) % s.n)
    return {
      put: s.put.length,
      most: Math.max(0, ...range(s.n).map((i) => at.filter((a) => a === i).length)),
      lockers: s.n,
    }
  },
})

// How many guests until two have the same birthday?
type Party = { seed: number; days: number[]; runs: number[] }
const DAYS = 365
const guest = (seed: number, i: number) => {
  const roll = dice(seed * 1000 + i * 7 + 3)
  roll()
  return Math.floor(roll() * DAYS)
}
export const chanceOfTwo = (n: number, days = DAYS) =>
  1 - range(n).reduce((p, i) => p * Math.max(0, 1 - i / days), 1)
const twice = (days: number[]) => days.findIndex((d, i) => days.indexOf(d) < i)
export const dsBirthday = bench<Party>({
  start: () => ({ seed: 1, days: [], runs: [] }),
  below: (s) => [
    { do: 'one', name: 'Invite one', off: twice(s.days) >= 0 },
    { do: 'all', name: 'Invite until two match', main: true, off: twice(s.days) >= 0 },
    { do: 'new', name: 'A new party', off: twice(s.days) < 0 },
  ],
  act: (s, what) => {
    if (what === 'new') return { ...s, seed: s.seed + 1, days: [] }
    const days = [...s.days]
    do days.push(guest(s.seed, days.length))
    while (what === 'all' && twice(days) < 0)
    return { ...s, days, runs: twice(days) >= 0 ? [...s.runs, days.length] : s.runs }
  },
  scene: (s) => {
    const both = twice(s.days) >= 0 ? s.days.at(-1) : -1
    return {
      parts: [
        {
          kind: 'grid',
          rows: range(13).map((r) =>
            range(r < 12 ? 29 : 17).map((c): Cell => {
              const d = r * 29 + c
              return {
                id: 'd' + d,
                text: '',
                tone: d === both ? 'bad' : s.days.includes(d) ? 'good' : undefined,
              }
            }),
          ),
        },
      ],
    }
  },
  facts: (s) => [
    ['Guests', s.days.length],
    ['Chance of a match by now', Math.round(chanceOfTwo(s.days.length) * 100) + '%'],
    ...(s.runs.length ? ([['Parties so far', s.runs.join(', ')]] as const) : []),
  ],
  say: (s) =>
    twice(s.days) >= 0
      ? `Two of ${s.days.length} guests have the same birthday, and ${DAYS - s.days.length + 1} days are still free.`
      : s.days.length
        ? 'Each square is a day of the year. Green ones are taken.'
        : 'Each square is a day of the year. Nobody has arrived yet.',
  now: (s) => ({
    parties: s.runs.length,
    shortest: s.runs.length ? Math.min(...s.runs) : 999,
    guests: s.days.length,
  }),
})

// Many things, few lockers, and a string in each
export const words = (
  'hat key glove ring scarf phone wallet book lamp coin watch teddy camera pen umbrella bag ' +
  'drum kite guitar letter card apple ball boat'
).split(' ')
export const formulas = {
  first: 'the first letter',
  length: 'how long the name is',
  all: 'every letter, mixed',
} as const
export const home = (by: keyof typeof formulas, name: string, n: number) =>
  (by === 'first' ? letter(name[0]) : by === 'length' ? name.length : numberOf(name)) % n
type Strings = { n: number; by: keyof typeof formulas; things: number }
export const dsStrings = bench<Strings>({
  start: () => ({ n: 4, by: 'length', things: 16 }),
  above: (s) => [
    { pick: 'by', name: 'The formula looks at', value: s.by, options: Object.entries(formulas) },
    { slide: 'n', name: 'Lockers', value: s.n, min: 2, max: 16 },
    { slide: 'things', name: 'Things', value: s.things, min: 4, max: 24 },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'by' ? value : Number(value) }) as Strings,
  scene: (s) => ({
    parts: [
      {
        kind: 'slots',
        slots: range(s.n).map((i) => {
          const list = words.slice(0, s.things).filter((w) => home(s.by, w, s.n) === i)
          return {
            name: String(i),
            cells: list.map((text, k): Cell => ({
              id: text,
              text,
              tone: k > 2 ? 'bad' : k ? undefined : 'good',
            })),
          }
        }),
      },
    ],
  }),
  facts: (s) => {
    const at = range(s.n).map(
      (i) => words.slice(0, s.things).filter((w) => home(s.by, w, s.n) === i).length,
    )
    return [
      ['Longest string', at.length ? Math.max(...at) : 0],
      ['Empty lockers', at.filter((a) => !a).length],
      ['Looks on average', looksOn(at).toFixed(1)],
    ]
  },
  say: (s) => {
    const at = range(s.n).map(
      (i) => words.slice(0, s.things).filter((w) => home(s.by, w, s.n) === i).length,
    )
    const most = Math.max(...at)
    return at.filter((a) => !a).length > s.n / 3
      ? 'Many lockers stay empty, while others are crowded. That’s the formula’s fault, and more lockers won’t help much.'
      : most > 4
        ? 'There are simply too few lockers for that many things.'
        : 'Short strings everywhere. Whoever asks for something finds it after a look or two.'
  },
  now: (s) => {
    const at = range(s.n).map(
      (i) => words.slice(0, s.things).filter((w) => home(s.by, w, s.n) === i).length,
    )
    return {
      longest: Math.max(...at),
      things: s.things,
      lockers: s.n,
      looks: Math.round(looksOn(at) * 100) / 100,
    }
  },
})
// Finding each thing once: the first one on a string takes one look, the second two, and so on
export const looksOn = (at: number[]) =>
  at.reduce((sum, a) => sum + (a * (a + 1)) / 2, 0) /
  Math.max(
    1,
    at.reduce((a, b) => a + b, 0),
  )

// Open addressing in a table of 24. Where to go when the place is taken?
export const PLACES = 24
export const ways = {
  next: 'the next one',
  jump: 'further and further away',
  own: 'its own step',
} as const
type Crowd = {
  way: keyof typeof ways
  table: (number | null)[]
  seed: number
  last: number[]
  came: number
  looks: number[]
}
// A guest is a number. The last part says where its home is, and the front how far it jumps.
export const visit = (way: Crowd['way'], who: number, i: number, n = PLACES) => {
  const at = who % n
  if (way === 'next') return (at + i) % n
  if (way === 'jump') return (at + (i * (i + 1)) / 2) % n
  const step = 1 + 2 * (Math.floor(who / n) % (n / 2))
  return (at + i * (step % 3 ? step : step + 2)) % n
}
export function seat(s: Crowd): Crowd {
  const roll = dice(900 + s.seed)
  const who = Math.floor(roll() * 9999)
  const last: number[] = []
  // A jumping guest may miss a free place. After one round, it takes the next one.
  for (let i = 0; i < PLACES * 2; i++) {
    const at = i < PLACES ? visit(s.way, who, i) : i - PLACES
    last.push(at)
    if (s.table[at] === null) {
      const table = [...s.table]
      table[at] = who % PLACES
      return { ...s, table, last, came: s.came + 1, seed: s.seed + 1, looks: [...s.looks, last.length] }
    }
  }
  return s
}
const longest = (table: (number | null)[]) => {
  if (table.every((t) => t !== null)) return table.length
  let best = 0,
    run = 0
  for (const t of [...table, ...table]) {
    run = t === null ? 0 : run + 1
    best = Math.max(best, run)
  }
  return best
}
const fresh = (way: Crowd['way']): Crowd => ({
  way,
  table: range(PLACES).map(() => null),
  seed: 0,
  last: [],
  came: 0,
  looks: [],
})
export const dsCrowd = bench<Crowd>({
  start: () => fresh('next'),
  above: (s) => [
    { pick: 'way', name: 'If it’s taken, try', value: s.way, options: Object.entries(ways) },
  ],
  below: (s) => [
    { do: 'one', name: 'One guest', off: s.came >= PLACES },
    { do: 'five', name: 'Five guests', off: s.came + 5 > PLACES },
  ],
  act: (s, what, value) => {
    if (what === 'way') {
      let t = fresh(value as Crowd['way'])
      for (const _ of range(s.came)) t = seat(t)
      return { ...t, last: [] }
    }
    let t = s
    for (const _ of range(what === 'five' ? 5 : 1)) t = seat(t)
    return t
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'grid',
        rows: [0, 1].map((r) =>
          range(12).map((c): Cell => {
            const i = r * 12 + c,
              v = s.table[i]
            return {
              id: 'p' + i,
              text: v === null ? '' : String(v),
              sub: String(i),
              tone:
                i === s.last.at(-1)
                  ? 'new'
                  : s.last.includes(i)
                    ? 'hot'
                    : v === null
                      ? undefined
                      : v === i
                        ? 'good'
                        : 'bad',
            }
          }),
        ),
      },
    ],
  }),
  facts: (s) => [
    ['Full', Math.round((100 * s.came) / PLACES) + '%'],
    ['Looks for the last guest', s.looks.at(-1) ?? 0],
    ['Longest crowd', longest(s.table)],
  ],
  say: (s) =>
    !s.came
      ? 'The number on a guest is the place it would like. Green means it got it.'
      : s.last.length > 4
        ? `This guest wanted place ${s.table[s.last.at(-1)!]} and had to ask ${s.last.length} times. Yellow shows the way.`
        : 'Green sits at home, and red had to move on. Yellow were the places it asked before.',
  now: (s) => ({
    came: s.came,
    crowd: longest(s.table),
    most: Math.max(0, ...s.looks),
    sum: s.looks.reduce((a, b) => a + b, 0),
  }),
})

// Taking something out of a table with the next free place
export const EIGHT = 8
type Ghost = {
  table: (string | null | 0)[]
  leave: 'empty' | 'mark'
  path: number[]
  asked: string
  found: number
}
const homes: Record<string, number> = { hat: 2, key: 2, ring: 3, lamp: 2, book: 6 }
const first: Ghost['table'] = [null, null, 'hat', 'key', 'ring', 'lamp', 'book', null]
function search(table: Ghost['table'], who: string) {
  const path: number[] = []
  for (let i = 0; i < EIGHT; i++) {
    const at = (homes[who] + i) % EIGHT
    path.push(at)
    if (table[at] === who) return { path, found: 1 }
    if (table[at] === null) break
  }
  return { path, found: 0 }
}
export const dsGhost = bench<Ghost>({
  start: () => ({ table: first, leave: 'empty', path: [], asked: '', found: -1 }),
  above: (s) => [
    {
      pick: 'leave',
      name: 'What stays behind',
      value: s.leave,
      options: [
        ['empty', 'an empty place'],
        ['mark', 'a note: “was taken”'],
      ],
    },
  ],
  below: (s) => [
    ...['key', 'lamp'].map((who) => ({ do: 'find ' + who, name: 'Look for ' + who })),
    { do: 'new', name: 'Put in a coin', off: s.table.includes('coin') },
  ],
  tap: (s, what) => (typeof s.table[+what] === 'string' ? `Take ${s.table[+what]} out` : undefined),
  act: (s, what, value) => {
    if (what === 'leave')
      return { table: first, leave: value as Ghost['leave'], path: [], asked: '', found: -1 }
    if (what === 'tap') {
      const table = [...s.table]
      table[Number(value)] = s.leave === 'mark' ? 0 : null
      return { ...s, table, path: [], asked: '', found: -1 }
    }
    if (what === 'new') {
      const table = [...s.table]
      const at = range(EIGHT)
        .map((i) => (2 + i) % EIGHT)
        .find((i) => typeof table[i] !== 'string')
      if (at !== undefined) table[at] = 'coin'
      return { ...s, table, path: at === undefined ? [] : [at], asked: '', found: -1 }
    }
    const asked = what.slice(5)
    return { ...s, asked, ...search(s.table, asked) }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'row',
        cells: s.table.map((t, i) => ({
          id: typeof t === 'string' ? t : 'e' + i,
          text: t === 0 ? '†' : (t ?? ''),
          tone:
            s.path.at(-1) === i
              ? s.found === 0
                ? 'bad'
                : 'good'
              : s.path.includes(i)
                ? 'hot'
                : t === 0
                  ? 'soft'
                  : undefined,
        })),
        marks: s.asked ? [[homes[s.asked], 'start here']] : [],
      },
    ],
  }),
  facts: (s) => [
    ['Things', s.table.filter((t) => typeof t === 'string').length],
    ['Notes', s.table.filter((t) => t === 0).length],
    ['Looks', s.path.length],
  ],
  say: (s) => {
    if (!s.asked)
      return s.table.includes(0)
        ? '† means: somebody was here, so please keep walking. A new thing may move in.'
        : 'Hat, key and lamp all wanted place 2. Tap a thing to take it out, then look for another.'
    const here = s.table.includes(s.asked)
    return s.found
      ? `${s.asked} was found after ${plural(s.path.length, 'look')}.`
      : here
        ? `The search stopped at the empty place. But ${s.asked} is still there, a little further on!`
        : `${s.asked} isn’t here, and that’s correct.`
  },
  now: (s) => ({
    notes: s.table.filter((t) => t === 0).length,
    lost: +(s.found === 0 && s.table.includes(s.asked)),
    lamp: +(s.asked === 'lamp' && s.found === 1),
    gone: first.filter((t) => t && !s.table.includes(t)).length,
    coin: +s.table.includes('coin'),
  }),
})

// How full may it get? Measured with a table of 1,000 places.
const SIZE = 1000
export function measure(full: number, kind: 'next' | 'string', seed = 5) {
  const roll = dice(seed),
    n = Math.round((SIZE * full) / 100)
  const homesOf = range(n).map(() => Math.floor(roll() * SIZE))
  if (kind === 'string') {
    const at = Array<number>(SIZE).fill(0)
    for (const h of homesOf) at[h]++
    return { hit: looksOn(at), miss: 1 + n / SIZE }
  }
  const table = Array<boolean>(SIZE).fill(false)
  let sum = 0
  for (const h of homesOf) {
    let i = h,
      k = 1
    while (table[i]) {
      i = (i + 1) % SIZE
      k++
    }
    table[i] = true
    sum += k
  }
  let miss = 0
  for (const h of range(SIZE)) {
    let i = h,
      k = 1
    while (table[i] && k <= SIZE) {
      i = (i + 1) % SIZE
      k++
    }
    miss += k
  }
  return { hit: n ? sum / n : 1, miss: miss / SIZE }
}
type Load = { full: number; kind: 'next' | 'string' }
const levels = [10, 20, 30, 40, 50, 60, 70, 80, 90, 95]
const measured = {
  next: levels.map((f) => measure(f, 'next')),
  string: levels.map((f) => measure(f, 'string')),
}
export const dsLoad = bench<Load>({
  start: () => ({ full: 90, kind: 'next' }),
  above: (s) => [
    {
      pick: 'kind',
      name: 'If a place is taken',
      value: s.kind,
      options: [
        ['next', 'take the next free one'],
        ['string', 'share it, with a string'],
      ],
    },
    {
      slide: 'full',
      name: 'Move at',
      value: s.full,
      min: 30,
      max: 95,
      step: 5,
      show: s.full + '% full',
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'kind' ? value : Number(value) }) as Load,
  scene: (s) => ({
    parts: [
      {
        kind: 'bars',
        name: 'looks for a name that isn’t there, by how full it is',
        bars: levels.map((f, i) => ({
          name: f + '%',
          value: f > s.full ? 0 : Math.min(40, measured[s.kind][i].miss),
          tone:
            f > s.full
              ? 'off'
              : measured[s.kind][i].miss > 8
                ? 'bad'
                : measured[s.kind][i].miss > 3
                  ? 'hot'
                  : 'good',
          say:
            f > s.full ? '–' : measured[s.kind][i].miss.toFixed(measured[s.kind][i].miss < 10 ? 1 : 0),
        })),
        top: 40,
      },
    ],
  }),
  facts: (s) => {
    const m = measure(s.full, s.kind)
    return [
      ['Found, at worst', m.hit.toFixed(1) + ' looks'],
      ['Not there, at worst', m.miss.toFixed(1) + ' looks'],
      // After a move, it’s half as full. So on average, it’s three quarters of the limit.
      ['Empty places on average', Math.round(100 - s.full * 0.75) + '%'],
    ]
  },
  say: (s) =>
    s.kind === 'string'
      ? 'With strings, nothing dramatic happens. They only get a little longer.'
      : s.full > 80
        ? 'Above 80%, the crowds grow together, and each search walks through several of them.'
        : s.full < 50
          ? 'Very quick, but most of the memory is empty.'
          : 'A good compromise. Most tables in the world move somewhere between 50% and 90%.',
  now: (s) => {
    const m = measure(s.full, s.kind)
    return {
      miss: Math.round(m.miss * 10) / 10,
      empty: Math.round(100 - s.full * 0.75),
      open: +(s.kind === 'next'),
    }
  },
})

// One bit changes. What happens to the result?
export const mixes = {
  last: 'keep the number as it is',
  times: 'multiply by a large odd number',
  stir: 'multiply, and fold the top down',
} as const
export const mix = (how: keyof typeof mixes, n: number) => {
  if (how === 'last') return n & 0xffff
  if (how === 'times') return Math.imul(n, 40503) & 0xffff
  let x = Math.imul(n ^ (n >>> 7), 40503) & 0xffff
  x = Math.imul(x ^ (x >>> 9), 24251) & 0xffff
  return x ^ (x >>> 8)
}
const bin = (n: number) => (n >>> 0).toString(2).padStart(16, '0').slice(-16)
type Mix = { how: keyof typeof mixes; n: number; was: number }
const changed = (s: Mix) =>
  range(16).filter((i) => bin(mix(s.how, s.n))[i] !== bin(mix(s.how, s.was))[i])
// Flip each of the 16 bits once: how many of the results end in the same three bits as before?
const same = (s: Mix) =>
  range(16).filter((b) => (mix(s.how, s.n ^ (1 << b)) & 7) === (mix(s.how, s.n) & 7)).length
export const dsMix = bench<Mix>({
  start: () => ({ how: 'last', n: 0b0010110100110100, was: 0b0010110100110100 }),
  above: (s) => [{ pick: 'how', name: 'The formula', value: s.how, options: Object.entries(mixes) }],
  act: (s, what, value) =>
    what === 'how'
      ? ({ ...s, how: value } as Mix)
      : { ...s, was: s.n, n: s.n ^ (1 << (15 - Number(value))) },
  tap: (_, what) => (+what < 16 && /^\d+$/.test(what) ? 'Flip this bit' : undefined),
  scene: (s) => ({
    parts: [
      {
        kind: 'bits',
        name: 'the name, as bits',
        bits: bin(s.n),
        from: false,
        hot: range(16).filter((i) => bin(s.n)[i] !== bin(s.was)[i]),
      },
      {
        kind: 'bits',
        name: 'the number that comes out',
        bits: bin(mix(s.how, s.n)),
        from: false,
        hot: changed(s),
      },
    ],
  }),
  facts: (s) => [
    ['Bits that changed', changed(s).length],
    ['Locker (the last 3 bits)', mix(s.how, s.n) & 7],
    ['Changes with the same locker', `${same(s)} of 16`],
  ],
  say: (s) =>
    s.n === s.was
      ? 'Tap a bit in the upper row. Yellow shows what changes below.'
      : s.how === 'last'
        ? 'One bit in, one bit out. Names that look alike will end up in the same locker.'
        : s.how === 'times'
          ? 'It looks different, but every bit only changes what’s on its left. The last three hardly hear about it.'
          : 'One small change, and the result looks completely different. That’s what you want.',
  now: (s) => ({ changed: s.n === s.was ? 0 : changed(s).length, same: same(s) }),
})
