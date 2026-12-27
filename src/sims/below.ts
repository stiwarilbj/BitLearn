import { read, results, type Machine } from './litmus.ts'

// Models for unit 7 of Concurrency: what processors and compilers do with memory.

// ——— Everyone has a notepad
export type Night = {
  // 0: hang out your own sign, 1: look at the other one’s, 2: done
  at: number[]
  pad: boolean[]
  sign: boolean[]
  // What everybody saw: is the other one’s sign up?
  saw: (boolean | null)[]
  log: string
}
export const night = (): Night => ({
  at: [0, 0],
  pad: [false, false],
  sign: [false, false],
  saw: [null, null],
  log: '',
})
export const two = ['Ivo', 'Mara']
const put = <T>(l: T[], i: number, v: T) => l.map((x, k) => (k === i ? v : x))
export const blocked = (s: Night, i: number, fence: boolean) => s.at[i] === 1 && fence && s.pad[i]
export function act(s: Night, i: number, fence: boolean): Night {
  if (s.at[i] > 1 || blocked(s, i, fence)) return s
  if (!s.at[i])
    return {
      ...s,
      at: put(s.at, i, 1),
      pad: put(s.pad, i, true),
      log: `${two[i]} writes “I’m on stage” on the notepad. Nobody else can see it yet.`,
    }
  const other = s.sign[1 - i]
  return {
    ...s,
    at: put(s.at, i, 2),
    saw: put(s.saw, i, other),
    log: other
      ? `${two[i]} looks at the board, sees ${two[1 - i]}’s sign and stays outside.`
      : `${two[i]} looks at the board. There’s no sign from ${two[1 - i]}, so ${two[i]} goes on stage.`,
  }
}
export const carry = (s: Night, i: number): Night =>
  s.pad[i]
    ? {
        ...s,
        pad: put(s.pad, i, false),
        sign: put(s.sign, i, true),
        log: `${two[i]}’s note arrives on the board. Now everybody can see it.`,
      }
    : s
export const crash = (s: Night) => s.saw[0] === false && s.saw[1] === false

// ——— Somebody tidied up your lines
export type Line = { id: string; code: string; drawer: 'A' | 'B' }
export const lines: Line[] = [
  { id: 'letter', code: 'letter = "The king is ill"', drawer: 'A' },
  { id: 'price', code: 'price = 12', drawer: 'B' },
  { id: 'stamp', code: 'stamp = "Friday"', drawer: 'A' },
  { id: 'ready', code: 'ready = True', drawer: 'B' },
]
const drawer = (id: string) => lines.find((l) => l.id === id)!.drawer
export const trips = (order: string[]) =>
  order.filter((id, i) => !i || drawer(id) !== drawer(order[i - 1])).length
// What Ivo doesn’t see yet at the moment when “ready” is already there
export const missing = (order: string[]) => order.slice(order.indexOf('ready') + 1)
// Two lines may swap if nobody here can tell. An atomic “ready” doesn’t let anything pass it.
export const maySwap = (order: string[], i: number, atomic: boolean) =>
  i > 0 && !(atomic && order[i] === 'ready')

// What a compiler would do: as few trips as possible, and of those, the first order it finds
export const tidy = (atomic: boolean) =>
  atomic ? ['letter', 'stamp', 'price', 'ready'] : ['price', 'ready', 'letter', 'stamp']
export const missingWords = (ids: string[]) =>
  ids.length === 1 ? `the ${ids[0]} is` : `${ids.map((x) => 'the ' + x).join(' and ')} are`

// ——— Finished, and everything before it too
export type Tie = 'plain' | 'tied' | 'fence'
export const price: Record<Tie, number> = { plain: 0, tied: 1, fence: 3 }
export function letter(out: Tie, back: Tie, machine: Machine) {
  const program = [
    `x = 1; y = 1; ${out === 'fence' ? 'fence; ' : ''}z = 1${out === 'tied' ? ':rel' : ''}`,
    `r = z${back === 'tied' ? ':acq' : ''}; ${back === 'fence' ? 'fence; ' : ''}a = x; b = y`,
  ]
  const seen = results(program.map(read), machine).filter((r) => r.r === 1)
  return {
    seen: seen.map((r) => ({ letter: r.a, price: r.b })),
    bad: seen.filter((r) => !r.a || !r.b).length,
    cost: price[out] + price[back],
  }
}

// ——— Try, and try again
export type Race = {
  value: number
  saw: (number | null)[]
  done: boolean[]
  tries: number
  fails: number
  log: string
}
export const crew = ['Ivo', 'Mara', 'Pim', 'Bo', 'Ada']
export const race = (people: number): Race => ({
  value: 0,
  saw: Array(people).fill(null),
  done: Array(people).fill(false),
  tries: 0,
  fails: 0,
  log: '',
})
export function attempt(r: Race, i: number): Race {
  if (r.done[i]) return r
  const saw = r.saw[i]
  if (saw === null)
    return {
      ...r,
      saw: put(r.saw, i, r.value),
      log: `${crew[i]} looks at the wall and keeps the ${r.value} in mind.`,
    }
  const next = { ...r, saw: put(r.saw, i, null), tries: r.tries + 1 },
    wish = `${crew[i]}: “If it still says ${saw}, make it ${saw + 1}.”`
  if (saw !== r.value)
    return {
      ...next,
      fails: r.fails + 1,
      log: `${wish} But it says ${r.value} by now. Nothing happens, and ${crew[i]} has to look again.`,
    }
  return {
    ...next,
    value: saw + 1,
    done: put(r.done, i, true),
    log: `${wish} It does, so it’s done in a single move.`,
  }
}
const open = (r: Race) => r.done.flatMap((d, i) => (d ? [] : [i]))
// Everybody looks, and then everybody tries. Only the first one gets through.
export function rush(r: Race): Race {
  const all = open(r)
  let s = r
  for (const i of all) if (s.saw[i] === null) s = attempt(s, i)
  for (const i of all) s = attempt(s, i)
  return {
    ...s,
    log:
      all.length > 1
        ? `All ${all.length} have looked, and all ${all.length} try. The first one gets through, and the others start over.`
        : s.log,
  }
}
export function single(r: Race): Race {
  const [i] = open(r)
  if (i === undefined) return r
  let s = r
  while (!s.done[i]) s = attempt(s, i)
  return s
}

// ——— The same name, another puppet
export type Pile = {
  top: string
  under: Record<string, string>
  stamp: number
  // Ivo has seen this on top, this below it, and this many changes
  saw: { top: string; below: string; stamp: number } | null
  ivo: string | null
  mara: string[]
  at: number
  refused: number
  log: string
}
export const pile = (): Pile => ({
  top: 'Fox',
  under: { Fox: 'King', King: 'Owl', Owl: '' },
  stamp: 0,
  saw: null,
  ivo: null,
  mara: [],
  at: 0,
  refused: 0,
  log: '',
})
export function ivo(p: Pile, counted: boolean): Pile {
  if (p.ivo !== null || !p.top) return p
  if (!p.saw)
    return {
      ...p,
      saw: { top: p.top, below: p.under[p.top], stamp: p.stamp },
      log: `Ivo looks: the ${p.top} is on top, and below it, there’s ${p.under[p.top] ? 'the ' + p.under[p.top] : 'nothing'}.`,
    }
  const { saw } = p
  if (saw.top !== p.top || (counted && saw.stamp !== p.stamp))
    return {
      ...p,
      saw: null,
      refused: p.refused + 1,
      log:
        saw.top !== p.top
          ? `The ${saw.top} isn’t on top anymore. Ivo has to look again.`
          : `The ${saw.top} is on top, but the pile has changed ${p.stamp - saw.stamp} times since. Ivo has to look again.`,
    }
  return {
    ...p,
    top: saw.below,
    ivo: saw.top,
    saw: null,
    stamp: p.stamp + 1,
    log: `“Still the ${saw.top} on top? Then the ${saw.below} is next.” Ivo takes the ${saw.top}.`,
  }
}
export const plan = ['Take one', 'Take another one', 'Put the first one back']
export function mara(p: Pile): Pile {
  if (p.at > 2 || (p.at < 2 && !p.top)) return p
  if (p.at < 2)
    return {
      ...p,
      mara: [...p.mara, p.top],
      top: p.under[p.top],
      stamp: p.stamp + 1,
      at: p.at + 1,
      log: `Mara takes the ${p.top}.`,
    }
  const [first, ...rest] = p.mara
  return {
    ...p,
    mara: rest,
    under: { ...p.under, [first]: p.top },
    top: first,
    stamp: p.stamp + 1,
    at: 3,
    log: `Mara puts the ${first} back on top and keeps the ${rest[0]}.`,
  }
}
export function stack(p: Pile): string[] {
  const out: string[] = []
  for (let k = p.top; k && out.length < 4; k = p.under[k]) out.push(k)
  return out
}
// A puppet that’s on the pile although somebody holds it
export const double = (p: Pile) => stack(p).filter((x) => p.mara.includes(x) || p.ivo === x)

// ——— Too close together
export const gaps = [8, 16, 32, 64, 128]
export const block = 64
export const cores = 4
// A block of 64 bytes can only be written by one processor at a time. Fetching it from another one takes
// about as long as counting 50 times.
export const trip = 50
export function cache(gap: number, own: boolean) {
  const at = Array.from({ length: cores }, (_, i) => (own ? i * gap : 0)),
    blocks = at.map((a) => Math.floor(a / block)),
    share = blocks.map((b) => blocks.filter((x) => x === b).length)
  // Processors that share a block take turns, and every turn is a trip.
  const pace = share.reduce((s, n) => s + (n > 1 ? 1 / n / trip : 1), 0)
  return {
    at,
    blocks,
    share,
    bytes: (Math.max(...blocks) + 1) * block,
    pace: +((pace / cores) * 100).toFixed(1),
    trips: share.filter((n) => n > 1).length,
  }
}

// ——— What can the two of them see?
export const parts = ['', 'x = 1', 'y = 1', 'read x', 'read y', 'fence'] as const
export type Slot = (typeof parts)[number]
const names = ['Ivo', 'Mara']
export function test(board: Slot[][]) {
  const seen: string[] = []
  const program = board.map((slots, p) =>
    read(
      slots
        .filter(Boolean)
        .map((s, i) => {
          if (!s.startsWith('read')) return s
          const id = `r${p}${i}`
          seen.push(id)
          return `${id} = ${s[5]}`
        })
        .join('; '),
    ),
  )
  const label = (id: string) => {
    const slots = board[+id[1]].filter(Boolean)
    return `${names[+id[1]]} sees ${slots[+id[2]][5]} =`
  }
  const by = (m: Machine) => results(program, m).map((r) => seen.map((id) => r[id]).join())
  const all = { textbook: by('textbook'), intel: by('intel'), arm: by('arm') }
  const rows = [...new Set([...all.textbook, ...all.intel, ...all.arm])].sort()
  return {
    heads: seen.map(label),
    rows: rows.map((r) => ({
      seen: r ? r.split(',') : [],
      textbook: all.textbook.includes(r),
      intel: all.intel.includes(r),
      arm: all.arm.includes(r),
    })),
  }
}
const odd = (board: Slot[][], a: 'arm' | 'intel', b: 'intel' | 'textbook') =>
  test(board).rows.filter((r) => r[a] && !r[b]).length
// Without its fences, a phone can show something that a laptop can’t. With them, all three agree.
export function cured(board: Slot[][]) {
  const bare = board.map((s) => s.filter((x) => x !== 'fence'))
  return (
    odd(bare, 'arm', 'intel') > 0 && !odd(board, 'arm', 'textbook') && !odd(board, 'intel', 'textbook')
  )
}
export const strange = (board: Slot[][]) => odd(board, 'arm', 'intel')
