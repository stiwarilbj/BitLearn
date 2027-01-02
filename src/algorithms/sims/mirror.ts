import { bench, film, range, type Cell, type Part, type Shot, type Tone } from '../kit.ts'
import type { TreeNode } from '../../structures/scene.ts'

// A function that calls itself. Does it ever stop?
type Mirror = { start: number; next: string; stop: string }
const calls = ({ start, next, stop }: Mirror) => {
  const all: number[] = []
  for (let n = start; all.length < 14; n = next === 'half' ? Math.floor(n / 2) : n - Number(next)) {
    all.push(n)
    if (stop === 'zero' ? n === 0 : stop === 'below' ? n <= 0 : false) return { all, ends: true }
  }
  return { all, ends: false }
}
export const alMirror = bench<Mirror>({
  start: () => ({ start: 6, next: '1', stop: 'zero' }),
  above: (s) => [
    { slide: 'start', name: 'Start with n', value: s.start, min: 0, max: 9 },
    {
      pick: 'next',
      name: 'It calls itself with',
      value: s.next,
      options: [
        ['1', 'n − 1'],
        ['2', 'n − 2'],
        ['half', 'half of n'],
        ['0', 'n'],
      ],
    },
    {
      pick: 'stop',
      name: 'It stops if',
      value: s.stop,
      options: [
        ['zero', 'n is exactly 0'],
        ['below', 'n is 0 or less'],
        ['never', 'nothing. No stop sign'],
      ],
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: value as never }),
  scene: (s) => {
    const { all, ends } = calls(s)
    return {
      parts: [
        {
          kind: 'row',
          name: 'n in each mirror',
          from: 1,
          wide: 7,
          cells: [
            ...all.slice(0, ends ? 14 : 13).map((n, i): Cell => ({
              text: String(n).replace('-', '−'),
              tone:
                ends && i === all.length - 1
                  ? 'good'
                  : n < 0 || (s.next === '0' && i)
                    ? 'bad'
                    : undefined,
            })),
            ...(ends ? [] : [{ text: '…', tone: 'bad' as const }]),
          ],
        },
      ],
    }
  },
  facts: (s) => {
    const { all, ends } = calls(s)
    return [
      ['Mirrors', ends ? all.length : 'no end'],
      ['Stop sign', s.stop === 'never' ? 'none' : 'yes'],
    ]
  },
  say: (s) => {
    const { all, ends } = calls(s)
    if (ends)
      return `It stops in mirror number ${all.length}. From there, everything goes back to the start.`
    return s.stop === 'never'
      ? 'Without a stop sign, it goes on until the memory is full.'
      : s.next === '0'
        ? 'The stop sign is there, but the problem never gets any smaller.'
        : `There’s a stop sign at 0. The jump goes from ${all.find((n) => n > 0 && n - Number(s.next) < 0)} to ${String(all.find((n) => n < 0)).replace('-', '−')}, right past it.`
  },
  now: (s) => ({ lost: calls(s).ends ? 0 : 1, sign: s.stop === 'never' || s.next === '0' ? 0 : 1 }),
})

// Who has to wait for whom?
type Pile = { when: string }
export const alPile = film<Pile>({
  start: () => ({ when: 'before' }),
  above: (s) => [
    {
      pick: 'when',
      name: 'Each call says its number',
      value: s.when,
      options: [
        ['before', 'before the next call'],
        ['after', 'after the next call'],
        ['both', 'both times'],
      ],
    },
  ],
  shots: ({ when }) => {
    const out: Shot[] = [],
      said: number[] = []
    let pile: number[] = [],
      high = 0
    const shot = (say: string, tone?: Tone) =>
      out.push({
        parts: [
          {
            kind: 'slots',
            name: 'The pile, newest call on top',
            slots: range(4).map((i) => {
              const n = pile[3 - i]
              return {
                name: `line ${4 - i}`,
                cells:
                  n === undefined
                    ? []
                    : [
                        {
                          id: 'call' + n,
                          text: n === pile.at(-1) ? `tell(${n}) is at work` : `tell(${n}) is waiting`,
                          tone: n === pile.at(-1) ? (tone ?? 'hot') : 'soft',
                        },
                      ],
              }
            }),
          },
          {
            kind: 'row',
            name: 'Said so far',
            from: false,
            cells: said.length ? said.map((n) => ({ text: String(n) })) : [{ text: '', tone: 'empty' }],
          },
        ],
        say,
        facts: [
          ['Calls on the pile', pile.length],
          ['Most at once', high],
        ],
        now: { right: said.join('') === '1234' ? 1 : 0 },
      })
    const tell = (n: number) => {
      pile = [...pile, n]
      high = Math.max(high, pile.length)
      shot(
        n === 4 ? 'Somebody calls tell(4).' : `tell(${n + 1}) calls tell(${n}) and has to wait for it.`,
      )
      if (when !== 'after') {
        said.push(n)
        shot(`tell(${n}) says ${n}.`)
      }
      if (n > 1) tell(n - 1)
      else shot('tell(1) is the smallest one. It calls nobody.')
      if (when !== 'before') {
        said.push(n)
        shot(`Nothing left to wait for, so tell(${n}) says ${n}.`)
      }
      shot(
        n === 4
          ? 'tell(4) is done as well.'
          : `tell(${n}) is done. Its note gets thrown away, and tell(${n + 1}) goes on.`,
        'good',
      )
      pile = pile.slice(0, -1)
    }
    tell(4)
    shot(`The pile is empty. ${said.join(' ')}`)
    return out
  },
  pace: 620,
})

// Check one link, and the whole chain holds
type Trust = { base: string; step: string }
const hand = [4, 7, 2, 5, 9, 3, 6]
const counted = ({ base, step }: Trust) => {
  const all = [Number(base)]
  hand.forEach((c, i) =>
    all.push(step === 'sum' ? all[i] + c : step === 'one' ? all[i] + 1 : Math.max(all[i], c)),
  )
  return all
}
const truth = [0]
hand.forEach((c, i) => truth.push(truth[i] + c))
export const alTrust = bench<Trust>({
  start: () => ({ base: '1', step: 'one' }),
  above: (s) => [
    {
      pick: 'base',
      name: 'With no cards at all, the answer is',
      value: s.base,
      options: [
        ['0', '0'],
        ['1', '1'],
      ],
    },
    {
      pick: 'step',
      name: 'Otherwise, ask the helper about all cards but the last, and then',
      value: s.step,
      options: [
        ['one', 'add 1'],
        ['sum', 'add the last card'],
        ['max', 'take the larger of both'],
      ],
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: String(value) }),
  scene: (s) => {
    const all = counted(s)
    return {
      parts: [
        {
          kind: 'row',
          name: 'The cards',
          cards: true,
          from: 1,
          cells: hand.map((c) => ({ text: String(c) })),
        },
        {
          kind: 'grid',
          heads: range(8).map((i) => String(i)),
          sides: ['says', 'true'],
          rows: [
            all.map((v, i): Cell => ({ text: String(v), tone: v === truth[i] ? 'good' : 'bad' })),
            truth.map((v): Cell => ({ text: String(v) })),
          ],
        },
      ],
      note: 'The sum of the first 0, 1, 2, … cards',
    }
  },
  facts: (s) => [['Correct', counted(s).filter((v, i) => v === truth[i]).length + ' of 8']],
  say: (s) => {
    const right = s.base === '0',
      good = s.step === 'sum'
    return right && good
      ? 'The start is right, and each step turns a right answer into the next right answer. So it’s right for every number of cards.'
      : good
        ? 'Each step is fine. But the first answer is off by one, and every other one has inherited that.'
        : right
          ? 'The start is right. The step isn’t, so the chain breaks.'
          : 'Neither the start nor the step is right.'
  },
  now: (s) => ({ right: counted(s).filter((v, i) => v === truth[i]).length }),
})

// The tower
type Rods = { discs: number; rods: number[][]; from: number; moves: number }
const rodNames = ['left', 'middle', 'right']
const tower = (n: number) => [range(n).map((i) => n - i), [], []] as number[][]
export const alRods = bench<Rods>({
  start: () => ({ discs: 3, rods: tower(3), from: -1, moves: 0 }),
  above: (s) => [
    {
      pick: 'discs',
      name: 'Discs',
      value: String(s.discs),
      options: [
        ['2', '2'],
        ['3', '3'],
        ['4', '4'],
      ],
    },
  ],
  tap: (s, what) => {
    const i = rodNames.indexOf(what)
    if (i < 0 || s.rods[2].length === s.discs) return undefined
    if (s.from < 0) return s.rods[i].length ? `Take the top disc on the ${what}` : undefined
    return i === s.from ? 'Put it back' : `Put it on the ${what}`
  },
  act: (s, what, value) => {
    if (what === 'discs') return { discs: Number(value), rods: tower(Number(value)), from: -1, moves: 0 }
    const i = rodNames.indexOf(String(value))
    if (s.from < 0) return { ...s, from: i }
    const d = s.rods[s.from].at(-1)!
    if (i === s.from || (s.rods[i].at(-1) ?? 9) < d) return { ...s, from: -1 }
    return {
      ...s,
      from: -1,
      moves: s.moves + 1,
      rods: s.rods.map((r, k) => (k === s.from ? r.slice(0, -1) : k === i ? [...r, d] : r)),
    }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'rods',
        most: s.discs,
        rods: s.rods.map((r, i) => ({
          name: rodNames[i],
          discs: r.map((size, k) => ({
            size,
            tone:
              i === s.from && k === r.length - 1
                ? 'hot'
                : r.length === s.discs && i === 2
                  ? 'good'
                  : undefined,
          })),
        })),
      },
    ],
    note: 'Tap a rod to take its top disc, and another rod to put it there',
  }),
  facts: (s) => [
    ['Moves', s.moves],
    ['Fewest possible', 2 ** s.discs - 1],
  ],
  say: (s) => {
    if (s.rods[2].length === s.discs)
      return s.moves === 2 ** s.discs - 1
        ? `The whole tower is on the right, with ${s.moves} moves. It can’t be done with fewer.`
        : `The whole tower is on the right, with ${s.moves} moves. ${2 ** s.discs - 1} would be enough.`
    if (s.from >= 0)
      return `Disc ${s.rods[s.from].at(-1)} may only go on a larger one, or on an empty rod.`
    const free = s.rods[2].length === 0 && s.rods[0].length === 1 && s.rods[0][0] === s.discs
    return free
      ? 'The largest disc is free, and the right rod is empty. That’s the moment that everything else was for.'
      : 'The tower should move to the right. A large disc may never lie on a smaller one.'
  },
  now: (s) => ({
    moves: s.moves,
    done: s.discs >= 3 && s.rods[2].length === s.discs ? 1 : 0,
    discs: s.discs,
  }),
})

// Every call makes two
const nest = (n: number, lit: (n: number, again: boolean) => Tone | undefined, known?: Set<number>) => {
  const nodes: TreeNode[] = []
  let calls = 0
  const go = (k: number): string => {
    const id = 'c' + calls++,
      again = known?.has(k) ?? false
    const me: TreeNode = { id, text: String(k), tone: lit(k, again), kids: [] }
    nodes.push(me)
    if (k > 2 && !again)
      me.kids = [
        [go(k - 1), ''],
        [go(k - 2), ''],
      ]
    known?.add(k)
    return id
  }
  const root = go(n)
  return { part: { kind: 'tree', calls: true, nodes, roots: [root] } as Part, calls, nodes }
}
type Twice = { month: number; lit: number }
export const alTwice = bench<Twice>({
  start: () => ({ month: 4, lit: 1 }),
  above: (s) => [{ slide: 'month', name: 'Month', value: s.month, min: 1, max: 8 }],
  tap: (_, what, text) => (what[0] === 'c' ? `Show every rabbits(${text})` : undefined),
  act: (s, what, value) =>
    what === 'month'
      ? { ...s, month: Number(value) }
      : {
          ...s,
          lit: Number(nest(s.month, () => undefined).nodes.find((n) => n.id === value)?.text ?? s.lit),
        },
  scene: (s) => ({
    parts: [nest(s.month, (k) => (k === s.lit ? 'hot' : undefined)).part],
    note: 'Each box is a call, and the number in it is the month. Tap one to find all the same calls',
  }),
  facts: (s) => {
    const { nodes } = nest(s.month, () => undefined)
    return [
      ['Calls', nodes.length],
      [`Times that rabbits(${s.lit}) is asked`, nodes.filter((n) => n.text === String(s.lit)).length],
    ]
  },
  say: (s) => {
    const { nodes } = nest(s.month, () => undefined),
      n = nodes.filter((x) => x.text === String(s.lit)).length
    return n > 1
      ? `The same question gets asked ${n} times, and ${n} times, somebody works out the same answer.`
      : n
        ? `Here, rabbits(${s.lit}) is asked only once.`
        : `Nobody asks for rabbits(${s.lit}) here.`
  },
  now: (s) => {
    const { nodes } = nest(s.month, () => undefined)
    return {
      calls: nodes.length,
      same: nodes.filter((n) => n.text === String(s.lit)).length,
      lit: s.lit,
    }
  },
})

// …unless somebody writes the answers down
type Memo = { month: number; notes: boolean }
const rabbits = (n: number): number => (n <= 2 ? 1 : rabbits(n - 1) + rabbits(n - 2))
export const alMemo = bench<Memo>({
  start: () => ({ month: 5, notes: false }),
  above: (s) => [
    { slide: 'month', name: 'Month', value: s.month, min: 3, max: s.notes ? 12 : 8 },
    { turn: 'notes', name: 'Write every answer down, and look there first', on: s.notes },
  ],
  act: (s, what, value) =>
    what === 'notes' ? { month: Math.min(8, s.month), notes: !s.notes } : { ...s, month: Number(value) },
  scene: (s) => {
    const { part } = nest(
      s.month,
      (k, again) => (again ? 'good' : k <= 2 ? 'soft' : undefined),
      s.notes ? new Set() : undefined,
    )
    return {
      parts: [
        part,
        ...(s.notes
          ? [
              {
                kind: 'row',
                name: 'The notebook',
                from: 1,
                wide: 12,
                cells: range(s.month).map((i): Cell => ({ text: String(rabbits(i + 1)) })),
              } as Part,
            ]
          : []),
      ],
      note: s.notes ? 'Green: the answer was in the notebook already' : undefined,
    }
  },
  facts: (s) => [
    ['Calls', nest(s.month, () => undefined, s.notes ? new Set() : undefined).calls],
    ['Answer', rabbits(s.month)],
  ],
  say: (s) =>
    s.notes
      ? `One branch goes all the way down. Everything on its side gets answered from the notebook.`
      : `Month ${s.month} without a notebook. Each month more makes it about 1.6 times as many calls.`,
  now: (s) => ({
    calls: nest(s.month, () => undefined, s.notes ? new Set() : undefined).calls,
    month: s.month,
  }),
})

// Every order of three cards
type Orders = { done: string[]; found: string[]; put: number }
const abc = ['A', 'K', 'Q']
export const alOrders = bench<Orders>({
  start: () => ({ done: [], found: [], put: 0 }),
  tap: (s, what) => (abc.includes(what) && !s.done.includes(what) ? `Put down the ${what}` : undefined),
  below: (s) => [{ do: 'back', name: 'Take the last one back', off: !s.done.length }],
  act: (s, what, value) => {
    if (what === 'back') return { ...s, done: s.done.slice(0, -1) }
    const done = [...s.done, String(value)],
      word = done.join(' ')
    return {
      done,
      put: s.put + 1,
      found: done.length === 3 && !s.found.includes(word) ? [...s.found, word] : s.found,
    }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'slots',
        slots: [
          {
            name: 'On the table',
            cells: s.done.map((c) => ({ id: 'put' + c, text: c, tone: 'hot' as const })),
          },
          {
            name: 'In your hand',
            cells: abc.filter((c) => !s.done.includes(c)).map((c) => ({ id: c, text: c })),
          },
        ],
      },
      {
        kind: 'row',
        name: 'Found',
        from: 1,
        wide: 3,
        cells: range(6).map((i): Cell =>
          s.found[i] ? { text: s.found[i], tone: 'good' } : { text: '', tone: 'empty' },
        ),
      },
    ],
  }),
  facts: (s) => [
    ['Orders found', s.found.length + ' of 6'],
    ['Cards put down', s.put],
  ],
  say: (s) =>
    s.found.length === 6
      ? s.put <= 15
        ? 'All six, and never a card too many. That’s exactly how the recursion does it.'
        : `All six. ${s.put} cards were put down, and 15 would have been enough.`
      : s.done.length === 3
        ? 'That’s one order. Now take back as little as possible to get a new one.'
        : 'Choose one of the cards in your hand.',
  now: (s) => ({ found: s.found.length, put: s.put }),
})

// Boxes in boxes, with a pile of notes instead of recursion
type Notes = { take: string; put: string }
const kids: Record<string, string[]> = {
  Stage: ['Left', 'Right'],
  Left: ['rope', 'veil'],
  Right: ['saw', 'Box'],
  Box: ['dove', 'mask'],
}
const wanted = ['Stage', 'Left', 'rope', 'veil', 'Right', 'saw', 'Box', 'dove', 'mask']
export const alNotes = film<Notes>({
  start: () => ({ take: 'new', put: 'front' }),
  above: (s) => [
    {
      pick: 'take',
      name: 'From the notes, take',
      value: s.take,
      options: [
        ['new', 'the newest one'],
        ['old', 'the oldest one'],
      ],
    },
    {
      pick: 'put',
      name: 'What’s in a box goes on the notes',
      value: s.put,
      options: [
        ['front', 'from left to right'],
        ['back', 'from right to left'],
      ],
    },
  ],
  shots: ({ take, put }) => {
    const out: Shot[] = [],
      seen: string[] = []
    let notes = ['Stage']
    const part = (now?: string): Part => ({
      kind: 'tree',
      calls: true,
      roots: ['Stage'],
      nodes: wanted.map((id) => ({
        id,
        text: id,
        kids: (kids[id] ?? []).map((k) => [k, ''] as [string, string]),
        tone: id === now ? 'hot' : seen.includes(id) ? 'good' : undefined,
      })),
    })
    const shot = (say: string, now?: string) =>
      out.push({
        parts: [
          part(now),
          {
            kind: 'row',
            name: 'Notes, the newest on the right',
            from: false,
            cells: notes.length
              ? notes.map((id) => ({ id: 'n' + id, text: id }))
              : [{ text: '', tone: 'empty' }],
          },
          {
            kind: 'row',
            name: 'Opened so far',
            from: false,
            wide: 5,
            cells: seen.length
              ? seen.map((id, i): Cell => ({
                  id: 's' + id,
                  text: id,
                  tone: wanted[i] === id ? 'good' : 'bad',
                }))
              : [{ text: '', tone: 'empty' }],
          },
        ],
        say,
        facts: [['Notes', notes.length]],
        now: { same: seen.join() === wanted.join() ? 1 : 0 },
      })
    shot('There’s one note, and it says “Stage.”')
    while (notes.length) {
      const now = take === 'new' ? notes.at(-1)! : notes[0]
      notes = take === 'new' ? notes.slice(0, -1) : notes.slice(1)
      seen.push(now)
      const inside = [...(kids[now] ?? [])]
      if (put === 'back') inside.reverse()
      notes = [...notes, ...inside]
      shot(
        inside.length ? `Open “${now}” and write down what’s in it.` : `“${now}” has nothing in it.`,
        now,
      )
    }
    shot(
      seen.join() === wanted.join()
        ? 'The same order as with recursion, and nothing ever called itself.'
        : `Everything was opened, but in another order than with recursion. ${take === 'old' ? 'It went floor by floor.' : 'It went to the right first.'}`,
    )
    return out
  },
  pace: 620,
})
