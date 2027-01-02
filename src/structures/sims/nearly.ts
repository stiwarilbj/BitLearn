import { bench, dice, plural, range, shuffled } from '../bench.ts'
import type { Part } from '../scene.ts'

// A number that looks random, but is always the same for the same word. With another seed, it’s another
// number.
export function mix(word: string | number, seed = 0) {
  let h = (2166136261 ^ Math.imul(seed + 1, 0x9e3779b1)) >>> 0
  for (const c of String(word)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0
  return (h ^ (h >>> 16)) >>> 0
}
const clean = (s: unknown) =>
  String(s)
    .replace(/[^\p{L}]/gu, '')
    .slice(0, 12)
const pct = (x: number) =>
  (x >= 10 ? Math.round(x) : x >= 1 ? x.toFixed(1) : x >= 0.1 ? x.toFixed(2) : x.toFixed(3)) + '%'

// Do I have to go downstairs? Three lamps for each name.
export const lampCount = 24
export const fingers = (name: string) => range(3).map((k) => mix(name.toLowerCase(), k) % lampCount)
type Down = { names: string[]; typed: string }
const lampsOf = (names: string[]) =>
  range(lampCount).map((i) => names.some((n) => fingers(n).includes(i)))
export const dsDownstairs = bench<Down>({
  start: () => ({ names: ['Ada', 'Ben', 'Cleo', 'Dina', 'Emil'], typed: 'Ada' }),
  above: (s) => [{ type: 'typed', name: 'A name', value: s.typed }],
  below: (s) => [
    { do: 'put', name: 'Put it in the cellar', main: true, off: !s.typed || s.names.includes(s.typed) },
  ],
  act: (s, what, value) =>
    what === 'put' ? { ...s, names: [...s.names, s.typed] } : { ...s, typed: clean(value) },
  scene: (s) => {
    const on = lampsOf(s.names)
    return {
      parts: [
        {
          kind: 'bits',
          name: 'the lamps on the counter',
          bits: on.map((b) => +b).join(''),
          hot: s.typed ? fingers(s.typed) : [],
          wide: 12,
        },
        {
          kind: 'row',
          name: 'really in the cellar',
          from: false,
          wide: 8,
          cells: s.names.map((text) => ({ text, tone: text === s.typed ? 'good' : undefined })),
        },
      ],
    }
  },
  facts: (s) => [
    ['Lamps that are on', `${lampsOf(s.names).filter(Boolean).length} of ${lampCount}`],
    ['Names in the cellar', s.names.length],
  ],
  say: (s) => {
    if (!s.typed) return 'Type a name. Its three lamps turn yellow.'
    const on = lampsOf(s.names),
      dark = fingers(s.typed).filter((i) => !on[i]).length
    if (dark)
      return `Surely not. ${dark === 1 ? 'One of the yellow lamps is' : dark + ' of the yellow lamps are'} off, so ${s.typed} can’t be down there.`
    return s.names.includes(s.typed)
      ? `Probably. And ${s.typed} really is in the cellar.`
      : `Probably. But that’s a false alarm! Others have turned on all of these lamps, and ${s.typed} isn’t there.`
  },
  now: (s) => {
    const on = lampsOf(s.names),
      yes = !!s.typed && fingers(s.typed).every((i) => on[i])
    return { names: s.names.length, probably: +yes, wrong: +(yes && !s.names.includes(s.typed)) }
  },
})

// How many lamps, and how many fingers?
export const alarms = (lamps: number, hands: number) => 100 * (1 - Math.exp(-hands / lamps)) ** hands
export const dsAlarms = bench<{ lamps: number; hands: number }>({
  start: () => ({ lamps: 4, hands: 2 }),
  above: (s) => [
    { slide: 'lamps', name: 'Lamps for each name', value: s.lamps, min: 2, max: 20 },
    { slide: 'hands', name: 'Fingers', value: s.hands, min: 1, max: 12 },
  ],
  act: (s, what, value) => ({ ...s, [what]: Number(value) }),
  scene: (s) => ({
    parts: [
      {
        kind: 'bars',
        bars: range(12).map((i) => ({
          name: String(i + 1),
          value: alarms(s.lamps, i + 1),
          say: pct(alarms(s.lamps, i + 1)).replace('%', ''),
          tone: i + 1 === s.hands ? 'hot' : 'soft',
        })),
      },
    ],
    note: 'False alarms in percent, for 1 to 12 fingers',
  }),
  facts: (s) => [
    ['False alarms', pct(alarms(s.lamps, s.hands))],
    ['For a million names', (s.lamps / 8).toFixed(2) + ' MB'],
  ],
  say: (s) => {
    const good = Math.max(1, Math.round(s.lamps * Math.LN2))
    return s.hands < good - 1
      ? 'With so few fingers, a stranger quickly finds only lamps that are on. Try more of them.'
      : s.hands > good + 1
        ? 'So many fingers turn on nearly all lamps. Then everybody gets a “probably”.'
        : 'That’s about the right number of fingers. Now about half of all lamps are on.'
  },
  now: (s) => ({ lamps: s.lamps, fingers: s.hands, alarms: alarms(s.lamps, s.hands) }),
})

// Small prints in one of two drawers. The second drawer follows from the first one and the print.
export const printOf = (name: string) => 10 + (mix(name.toLowerCase(), 7) % 90)
const firstHome = (name: string) => mix(name.toLowerCase(), 8) % 8
export const otherHome = (home: number, print: number) => home ^ (1 + (mix(print, 9) % 7))
type Prints = {
  names: string[]
  drawers: number[][]
  typed: string
  moved: number
  out: number
  news: string
}
const homes = (name: string) => [firstHome(name), otherHome(firstHome(name), printOf(name))]
const holds = (s: Pick<Prints, 'drawers'>, name: string) =>
  homes(name).some((h) => s.drawers[h].includes(printOf(name)))
function put(s: Prints, name: string): Prints {
  const drawers = s.drawers.map((d) => [...d])
  let [at, other] = homes(name),
    print = printOf(name),
    moved = 0
  if (drawers[at].length >= 2 && drawers[other].length < 2) at = other
  for (; drawers[at].length >= 2; moved++) {
    if (moved > 30)
      return { ...s, news: `There’s no room for ${name} anymore. Nearly everything is full.` }
    const out = drawers[at].shift()!
    drawers[at].push(print)
    print = out
    at = otherHome(at, print)
  }
  drawers[at].push(print)
  return {
    ...s,
    drawers,
    names: [...s.names, name],
    moved: s.moved + moved,
    news: moved
      ? `Both drawers were full, so ${plural(moved, 'print')} had to move to the other drawer.`
      : `${name} is in. Only the print ${printOf(name)} is written down, not the name.`,
  }
}
export const dsPrints = bench<Prints>({
  start: () => ({
    ...['Ada', 'Ben', 'Cleo', 'Dina', 'Emil', 'Finn'].reduce(put, {
      names: [],
      drawers: range(8).map(() => []),
      typed: '',
      moved: 0,
      out: 0,
      news: '',
    } as Prints),
    typed: 'Ada',
    moved: 0,
    news: '',
  }),
  above: (s) => [{ type: 'typed', name: 'A name', value: s.typed }],
  below: (s) => [
    { do: 'put', name: 'Put it in', main: true, off: !s.typed || s.names.includes(s.typed) },
    { do: 'out', name: 'Take it out', off: !s.typed || !holds(s, s.typed) },
  ],
  act: (s, what, value) => {
    if (what === 'typed') return { ...s, typed: clean(value), news: '' }
    if (what === 'put') return put(s, s.typed)
    const print = printOf(s.typed),
      at = homes(s.typed).find((h) => s.drawers[h].includes(print))!
    const drawers = s.drawers.map((d, i) => (i === at ? d.filter((_, k) => k !== d.indexOf(print)) : d)),
      mine = s.names.includes(s.typed)
    return {
      ...s,
      drawers,
      names: s.names.filter((n) => n !== s.typed),
      out: s.out + +mine,
      news: mine
        ? `The print ${print} is gone, and nobody else is missing anything.`
        : `Careful! ${s.typed} was never in, and you’ve just thrown away somebody else’s print.`,
    }
  },
  scene: (s) => {
    const [a, b] = s.typed ? homes(s.typed) : [-1, -1],
      print = printOf(s.typed)
    return {
      parts: [
        {
          kind: 'slots',
          slots: s.drawers.map((d, i) => ({
            name: String(i),
            tone: i === a || i === b ? ('hot' as const) : undefined,
            cells: d.map((p, k) => ({
              id: `p${i}-${k}-${p}`,
              text: String(p),
              tone: p === print && (i === a || i === b) ? ('good' as const) : undefined,
            })),
          })),
        },
      ],
    }
  },
  facts: (s) => [
    ['Prints', `${s.drawers.flat().length} of 16`],
    ['Moved', s.moved],
    ['Taken out', s.out],
  ],
  say: (s) => {
    if (!s.typed) return 'Type a name. Its two drawers turn yellow.'
    const [a, b] = homes(s.typed),
      where = `${s.typed} has the print ${printOf(s.typed)}, and it can only be in drawer ${a} or ${b}.`
    if (s.news) return s.news
    return (
      where +
      (holds(s, s.typed)
        ? s.names.includes(s.typed)
          ? ' There it is.'
          : ' And there is one like that. A false alarm!'
        : ' It’s in neither of them, so surely not.')
    )
  },
  now: (s) => ({ names: s.names.length, moved: s.moved, out: s.out }),
})

// Four rows of counters for any number of callers
const callers = [
  'Ada',
  'Ben',
  'Cleo',
  'Dina',
  'Emil',
  'Finn',
  'Gina',
  'Hugo',
  'Ida',
  'Jon',
  'Kim',
  'Lou',
]
const calling = (() => {
  const roll = dice(4)
  return range(60).map(() => callers[Math.min(11, Math.floor(-Math.log(1 - roll()) * 3.4))])
})()
export const counterOf = (name: string, row: number) => mix(name, 20 + row) % 8
const counting = (calls: string[]) =>
  range(4).map((r) => range(8).map((c) => calls.filter((n) => counterOf(n, r) === c).length))
type Four = { at: number; who: string }
const guessed = (s: Four, who: string) =>
  Math.min(...counting(calling.slice(0, s.at)).map((line, r) => line[counterOf(who, r)]))
const really = (s: Four, who: string) => calling.slice(0, s.at).filter((n) => n === who).length
export const dsFourRows = bench<Four>({
  start: () => ({ at: 0, who: 'Ada' }),
  pace: 180,
  tap: (_, __, text) => (callers.includes(text) ? `How often did ${text} call?` : undefined),
  more: (s) => s.at < calling.length,
  act: (s, what, value) =>
    what === 'step'
      ? { at: s.at + 1, who: calling[s.at] }
      : { ...s, who: callers[Number(value)] ?? s.who },
  scene: (s) => {
    const table = counting(calling.slice(0, s.at)),
      low = guessed(s, s.who)
    return {
      parts: [
        {
          kind: 'row',
          from: false,
          wide: 6,
          cells: callers.map((text) => ({ text, tone: text === s.who ? 'hot' : undefined })),
        },
        {
          kind: 'grid',
          rows: table.map((line, r) =>
            line.map((n, c) => ({
              text: String(n),
              tone:
                counterOf(s.who, r) !== c ? undefined : n === low ? ('good' as const) : ('hot' as const),
            })),
          ),
        },
      ],
    }
  },
  facts: (s) => [
    ['Calls', s.at],
    ['The smallest of the four', guessed(s, s.who)],
    [`Really from ${s.who}`, really(s, s.who)],
  ],
  say: (s) => {
    const more = guessed(s, s.who) - really(s, s.who)
    if (!s.at) return 'Nobody has called yet. Each caller has one counter in each row.'
    return more
      ? `${plural(more, 'call')} too many. In each of the four rows, somebody else uses the same counter as ${s.who}.`
      : `Exactly right. In at least one row, ${s.who} has a counter without anybody else.`
  },
  now: (s) => ({ calls: s.at, more: guessed(s, s.who) - really(s, s.who) }),
})

// How many different people? Only the longest run of heads is written down.
const runOf = (n: number) => {
  let k = 1
  while (k < 30 && !(n & 1)) {
    n >>>= 1
    k++
  }
  return k
}
export function crowd(people: number, groups: number, seed: number) {
  const longest = range(groups).map(() => 0)
  for (let i = 0; i < people; i++) {
    const h = mix(i, 100 + seed),
      g = h % groups
    longest[g] = Math.max(longest[g], runOf((h / groups) >>> 0))
  }
  return longest
}
const alpha: Record<number, number> = { 1: 0.5, 4: 0.532, 16: 0.673, 64: 0.709 }
export function guessCrowd(longest: number[]) {
  const m = longest.length,
    empty = longest.filter((n) => !n).length
  if (empty && m > 1) return Math.round(m * Math.log(m / empty))
  if (empty) return 0
  return Math.round((alpha[m] * m * m) / longest.reduce((sum, n) => sum + 2 ** -n, 0))
}
type Crowd = { people: number; groups: number; seed: number }
const off = (s: Crowd) =>
  (100 * Math.abs(guessCrowd(crowd(s.people, s.groups, s.seed)) - s.people)) / s.people
export const dsRuns = bench<Crowd>({
  start: () => ({ people: 1000, groups: 1, seed: 1 }),
  above: (s) => [
    { slide: 'people', name: 'People', value: s.people, min: 100, max: 5000, step: 100 },
    {
      pick: 'groups',
      name: 'Groups',
      value: String(s.groups),
      options: ['1', '4', '16', '64'].map((n) => [n, n] as [string, string]),
    },
  ],
  below: () => [{ do: 'again', name: 'Other people' }],
  act: (s, what, value) =>
    what === 'again' ? { ...s, seed: s.seed + 1 } : { ...s, [what]: Number(value) },
  scene: (s) => {
    const longest = crowd(s.people, s.groups, s.seed),
      most = Math.max(...longest)
    return {
      parts: [
        s.groups > 16
          ? {
              kind: 'grid',
              rows: range(4).map((r) =>
                longest
                  .slice(r * 16, r * 16 + 16)
                  .map((n) => ({ text: String(n), tone: n === most ? ('hot' as const) : undefined })),
              ),
            }
          : {
              kind: 'bars',
              bars: longest.map((value, i) => ({
                name: s.groups > 1 ? String(i + 1) : 'everybody',
                value,
                tone: value === most ? 'hot' : 'soft',
              })),
            },
      ],
      note: s.groups > 1 ? 'The longest run in each group' : 'The longest run',
    }
  },
  facts: (s) => [
    ['Really', s.people.toLocaleString('en-US')],
    ['Guess', guessCrowd(crowd(s.people, s.groups, s.seed)).toLocaleString('en-US')],
    ['Off by', Math.round(off(s)) + '%'],
  ],
  say: (s) =>
    s.groups === 1
      ? 'A single lucky person ruins the whole guess. Press “Other people” a few times.'
      : s.groups < 64
        ? 'More groups, and less depends on a single lucky person.'
        : 'Just 64 small numbers, no matter how many people come by.',
  now: (s) => ({ people: s.people, groups: s.groups, off: off(s) }),
})

// Three places in the hand, and nobody knows how many things will come.
const stream = 12
export const rules = {
  half: ['take it half of the time', (_: number) => 0.5],
  first: ['keep the first three', (_: number) => 0],
  fair: ['three chances in n', (n: number) => 3 / n],
} as const
type Rule = keyof typeof rules
type Fair = { rule: Rule; at: number; hand: number[]; kept: number[]; rounds: number; seed: number }
export const oneRound = (rule: Rule, roll: () => number, hand: number[] = [], from = 1, to = stream) => {
  const h = [...hand]
  for (let n = from; n <= to; n++) {
    if (h.length < 3) h.push(n)
    else if (roll() < rules[rule][1](n)) h[Math.floor(roll() * 3)] = n
  }
  return h
}
export const dsFairHand = bench<Fair>({
  start: () => ({ rule: 'half', at: 0, hand: [], kept: range(stream).map(() => 0), rounds: 0, seed: 1 }),
  above: (s) => [
    {
      pick: 'rule',
      name: 'When something new comes by',
      value: s.rule,
      options: Object.entries(rules).map(([k, v]) => [k, v[0]] as [string, string]),
    },
  ],
  below: () => [{ do: 'many', name: 'Do it 10,000 times', main: true }],
  pace: 500,
  more: (s) => s.at < stream,
  act: (s, what, value) => {
    if (what === 'rule')
      return {
        rule: value as Rule,
        at: 0,
        hand: [],
        kept: range(stream).map(() => 0),
        rounds: 0,
        seed: s.seed + 1,
      }
    if (what === 'step')
      return {
        ...s,
        at: s.at + 1,
        hand: oneRound(s.rule, dice(s.seed * 100 + s.at), s.hand, s.at + 1, s.at + 1),
      }
    const roll = dice(s.seed * 777),
      kept = [...s.kept]
    for (let i = 0; i < 10000; i++) for (const n of oneRound(s.rule, roll)) kept[n - 1]++
    return { ...s, kept, rounds: s.rounds + 10000, seed: s.seed + 1 }
  },
  scene: (s) => {
    const parts: Part[] = [
      {
        kind: 'row',
        name: 'coming by',
        from: false,
        wide: 12,
        cells: range(stream).map((i) => ({
          id: 't' + i,
          text: String(i + 1),
          tone: i === s.at - 1 ? 'hot' : i < s.at ? 'soft' : undefined,
        })),
      },
      {
        kind: 'row',
        name: 'in the hand',
        from: false,
        cells: range(3).map((i) => ({
          id: 'h' + i,
          text: s.hand[i] ? String(s.hand[i]) : '',
          tone: s.hand[i] ? (s.hand[i] === s.at ? 'hot' : 'good') : 'empty',
        })),
      },
    ]
    if (s.rounds)
      parts.push({
        kind: 'bars',
        name: 'how often each of them was kept, in percent',
        top: 55,
        bars: s.kept.map((n, i) => ({
          name: String(i + 1),
          value: (100 * n) / s.rounds,
          say: String(Math.round((100 * n) / s.rounds)),
          tone: 'soft',
        })),
      })
    return { parts }
  },
  say: (s) =>
    s.rounds
      ? s.rule === 'fair'
        ? 'A quarter for each of them: three of twelve. It doesn’t matter who came first.'
        : s.rule === 'half'
          ? 'Whoever comes late has a much better chance to stay.'
          : 'The first three always stay, and nobody else has a chance.'
      : !s.at
        ? 'Press Play to let twelve things come by once.'
        : s.at > 3 && s.rule === 'fair'
          ? `The chance for number ${s.at} was 3 in ${s.at}.`
          : `Number ${s.at} just came by.`,
  now: (s) => {
    const share = s.kept.map((n) => (s.rounds ? (100 * n) / s.rounds : 0))
    return {
      rounds: s.rounds,
      gap: s.rounds ? Math.max(...share) - Math.min(...share) : 100,
      seen: s.at,
    }
  },
})

// How alike are two bags? Compare the smallest numbers.
const bagThings = [
  'hat',
  'key',
  'ring',
  'lamp',
  'drum',
  'book',
  'coin',
  'shoe',
  'scarf',
  'glove',
  'phone',
  'ball',
]
const bagOne = bagThings.slice(0, 8)
export const smallest = (bag: string[], k: number) =>
  Math.min(...bag.map((t) => mix(t, 300 + k) % 10000))
type Bags = { two: string[]; numbers: number }
export const truly = (one: string[], two: string[]) =>
  (100 * one.filter((t) => two.includes(t)).length) / new Set([...one, ...two]).size
const guessBags = (s: Bags) =>
  s.two.length
    ? (100 * range(s.numbers).filter((k) => smallest(bagOne, k) === smallest(s.two, k)).length) /
      s.numbers
    : 0
export const dsBags = bench<Bags>({
  start: () => ({ two: ['ring', 'lamp', 'scarf', 'glove', 'ball'], numbers: 4 }),
  above: (s) => [
    {
      pick: 'numbers',
      name: 'How many numbers to compare',
      value: String(s.numbers),
      options: ['4', '16', '64', '256'].map((n) => [n, n] as [string, string]),
    },
  ],
  tap: (s, what, text) =>
    /^\d+$/.test(what) && Number(what) < 12
      ? s.two.includes(bagThings[Number(what)])
        ? `Take the ${text} out`
        : `Put the ${text} in`
      : undefined,
  act: (s, what, value) => {
    if (what === 'numbers') return { ...s, numbers: Number(value) }
    const t = bagThings[Number(value)]
    return { ...s, two: s.two.includes(t) ? s.two.filter((x) => x !== t) : [...s.two, t] }
  },
  scene: (s) => {
    const a = range(4).map((k) => smallest(bagOne, k)),
      b = range(4).map((k) => (s.two.length ? smallest(s.two, k) : 10000))
    const line = (name: string, id: string, list: number[]): Part => ({
      kind: 'row',
      name,
      tap: id,
      from: false,
      cells: list.map((n, k) => ({
        id: id + k,
        text: n > 9999 ? '' : String(n),
        tone: n > 9999 ? 'empty' : a[k] === b[k] ? 'good' : undefined,
      })),
    })
    return {
      parts: [
        {
          kind: 'row',
          name: 'the second bag',
          from: false,
          wide: 6,
          cells: bagThings.map((text) => ({ text, tone: s.two.includes(text) ? 'good' : 'off' })),
        },
        line('the first bag: its first four numbers', 'a', a),
        line('the second bag: its first four numbers', 'b', b),
      ],
    }
  },
  facts: (s) => [
    ['Really alike', Math.round(truly(bagOne, s.two)) + '%'],
    ['Numbers that match', `${Math.round((guessBags(s) * s.numbers) / 100)} of ${s.numbers}`],
    ['Guess', Math.round(guessBags(s)) + '%'],
  ],
  say: (s) =>
    s.two.length
      ? 'The first bag holds everything from the hat to the shoe. Tap things to put them into the second bag.'
      : 'An empty bag has no smallest number.',
  now: (s) => ({
    alike: truly(bagOne, s.two),
    numbers: s.numbers,
    off: Math.abs(truly(bagOne, s.two) - guessBags(s)),
  }),
})

// Who’s calling all the time? A few counters, and strangers cancel each other out.
const loud = 'K'.repeat(10) + 'N'.repeat(6) + 'S'.repeat(4) + 'ABCD'
export const orders = { mixed: shuffled([...loud], dice(5)).join(''), mean: loud }
type Loud = {
  counters: number
  order: keyof typeof orders
  at: number
  held: [who: string, n: number][]
  news: string
}
export function hear(
  held: [string, number][],
  who: string,
  counters: number,
): [held: [string, number][], what: 'again' | 'new' | 'less'] {
  if (held.some(([w]) => w === who)) return [held.map(([w, n]) => [w, n + +(w === who)]), 'again']
  if (held.length < counters) return [[...held, [who, 1]], 'new']
  return [held.map(([w, n]) => [w, n - 1] as [string, number]).filter(([, n]) => n > 0), 'less']
}
export const dsLoudest = bench<Loud>({
  start: () => ({ counters: 1, order: 'mixed', at: 0, held: [], news: '' }),
  above: (s) => [
    { slide: 'counters', name: 'Counters', value: s.counters, min: 1, max: 5 },
    {
      pick: 'order',
      name: 'The calls come',
      value: s.order,
      options: [
        ['mixed', 'mixed'],
        ['mean', 'in the meanest order'],
      ],
    },
  ],
  pace: 260,
  more: (s) => s.at < loud.length,
  act: (s, what, value) => {
    if (what !== 'step')
      return { ...s, [what]: what === 'counters' ? Number(value) : value, at: 0, held: [], news: '' }
    const who = orders[s.order][s.at],
      [held, news] = hear(s.held, who, s.counters)
    return { ...s, at: s.at + 1, held, news }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'row',
        name: 'the calls',
        from: false,
        wide: 12,
        cells: [...orders[s.order]].map((text, i) => ({
          id: 'c' + i,
          text,
          tone: i === s.at - 1 ? 'hot' : i < s.at ? 'off' : undefined,
        })),
      },
      {
        kind: 'bars',
        top: 10,
        bars: range(s.counters).map((i) => ({
          name: s.held[i]?.[0] ?? 'free',
          value: s.held[i]?.[1] ?? 0,
          tone: s.held[i]?.[0] === orders[s.order][s.at - 1] ? 'hot' : 'soft',
        })),
      },
    ],
  }),
  facts: (s) => [
    ['Calls', `${s.at} of ${loud.length}`],
    ['Still there', s.held.map(([w]) => w).join(', ') || 'nobody'],
  ],
  say: (s) =>
    s.at >= loud.length
      ? s.held.some(([w]) => w === 'K')
        ? 'K has called 10 times out of 24, and K is still there.'
        : 'K has called 10 times out of 24, and nobody remembers. That’s not enough counters.'
      : {
          '': 'Each letter is somebody who calls. Press Play.',
          again: 'This one already has a counter. One more.',
          new: 'A new one, and there’s a free counter.',
          less: 'No counter is free. So everybody loses one, and the new one is forgotten.',
        }[s.news]!,
  now: (s) => ({
    counters: s.counters,
    mean: +(s.order === 'mean'),
    done: +(s.at >= loud.length),
    found: +s.held.some(([w]) => w === 'K'),
  }),
})
