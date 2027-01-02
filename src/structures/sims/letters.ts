import { bench, plural, range } from '../bench.ts'
import type { Cell, Part, Tone, TreeNode } from '../scene.ts'

// A tree of words: every node stands for the letters on the way to it.
export type Trie = { id: string; text: string; end?: boolean; kids: Trie[] }
export function trie(words: string[]): Trie {
  const root: Trie = { id: '^', text: '•', kids: [] }
  for (const word of words) {
    let n = root
    for (let i = 1; i <= word.length; i++) {
      const id = '^' + word.slice(0, i)
      let next = n.kids.find((k) => k.id === id)
      if (!next) n.kids.push((next = { id, text: word[i - 1], kids: [] }))
      n = next
    }
    n.end = true
  }
  const sort = (t: Trie): Trie => ({
    ...t,
    kids: t.kids.map(sort).sort((a, b) => (a.text < b.text ? -1 : 1)),
  })
  return sort(root)
}
// A hallway without a fork becomes a single node.
export const squeeze = (t: Trie, top = true): Trie => {
  let n = t
  while (!top && n.kids.length === 1 && !n.end) n = { ...n.kids[0], text: n.text + n.kids[0].text }
  return { ...n, kids: n.kids.map((k) => squeeze(k, false)) }
}
export const count = (t: Trie): number => t.kids.reduce((a, k) => a + count(k), 1)
const clean = (v: unknown) =>
  String(v)
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .slice(0, 9)
export const wordTree = (
  t: Trie,
  tone?: (n: Trie) => Tone | 'plain' | undefined,
  sub?: (n: Trie) => string | undefined,
): Part => {
  const nodes: TreeNode[] = []
  const visit = (n: Trie) => {
    const t = tone?.(n) ?? (n.end ? 'good' : undefined)
    nodes.push({
      id: n.id,
      text: n.text,
      sub: sub?.(n),
      tone: t === 'plain' ? undefined : t,
      kids: n.kids.map((k) => [k.id, ''] as [string, string]),
    })
    n.kids.forEach(visit)
  }
  visit(t)
  return { kind: 'tree', roots: [t.id], nodes }
}

// Type words, and count how many letters are shared.
const ideas = ['ham', 'harp', 'hard', 'key', 'keys', 'kite']
type Words = { words: string[]; last: string; before: string[] }
const letters = (w: string[]) => w.reduce((a, x) => a + x.length, 0)
export const dsWords = bench<Words>({
  start: () => ({ words: ['hat'], last: 'hat', before: [] }),
  above: () => [{ type: 'add', name: 'A word of your own', value: '', button: 'Add' }],
  below: (s) => {
    const next = ideas.find((w) => !s.words.includes(w))
    return [
      { do: 'next', name: next ? `Add “${next}”` : 'No ideas left', off: !next || s.words.length > 9 },
    ]
  },
  act: (s, what, value) => {
    const w = what === 'next' ? ideas.find((x) => !s.words.includes(x))! : clean(value)
    return !w || s.words.includes(w) || s.words.length > 9
      ? s
      : { words: [...s.words, w], last: w, before: s.words }
  },
  scene: (s) => {
    const old = new Set(s.before.flatMap((w) => range(w.length + 1).map((i) => '^' + w.slice(0, i))))
    return {
      parts: [wordTree(trie(s.words), (n) => (s.before.length && !old.has(n.id) ? 'new' : undefined))],
      note: 'Green: a word ends here',
    }
  },
  facts: (s) => [
    ['Words', s.words.length],
    ['Letters in them', letters(s.words)],
    ['Nodes', count(trie(s.words)) - 1],
  ],
  say: (s) => {
    const fresh = count(trie(s.words)) - count(trie(s.before.length ? s.before : s.words))
    return !s.before.length
      ? 'One word, three nodes. Add another one that begins the same way.'
      : fresh === 0
        ? `“${s.last}” was on the way already. It only needed a mark at its end.`
        : fresh === s.last.length
          ? `“${s.last}” shares nothing with the others, so it gets a branch of its own.`
          : `“${s.last}” shares ${plural(s.last.length - fresh, 'letter')} and needs ${fresh} new ${fresh === 1 ? 'node' : 'nodes'}.`
  },
  now: (s) => ({
    words: s.words.length,
    nodes: count(trie(s.words)) - 1,
    saved: letters(s.words) - count(trie(s.words)) + 1,
  }),
})

// Suggestions: each node knows the best words below it.
export const wanted: Record<string, number> = {
  hat: 40,
  hammer: 12,
  handbag: 60,
  headset: 20,
  helmet: 25,
  key: 95,
  keyring: 30,
  umbrella: 80,
}
export const suggest = (typed: string) =>
  Object.keys(wanted)
    .filter((w) => w.startsWith(typed))
    .sort((a, b) => wanted[b] - wanted[a])
type Typing = { typed: string }
export const dsSuggest = bench<Typing>({
  start: () => ({ typed: '' }),
  below: (s) => [
    ...[...new Set(suggest(s.typed).map((w) => w[s.typed.length]))]
      .filter(Boolean)
      .sort()
      .map((l) => ({ do: l, name: `Type ${l}` })),
    { do: 'back', name: 'Delete one', off: !s.typed },
  ],
  act: (s, what) => ({ typed: what === 'back' ? s.typed.slice(0, -1) : s.typed + what }),
  scene: (s) => {
    const at = '^' + s.typed,
      best = suggest(s.typed).slice(0, 3)
    return {
      parts: [
        wordTree(squeeze(trie(Object.keys(wanted))), (n) =>
          n.id.startsWith(at)
            ? n.end && best.includes(n.id.slice(1))
              ? 'good'
              : 'plain'
            : at.startsWith(n.id)
              ? 'hot'
              : 'off',
        ),
        {
          kind: 'row',
          name: 'the three best',
          from: false,
          cells: range(3).map((i) => ({
            id: 'b' + i,
            text: best[i] ?? '',
            tone: best[i] ? 'good' : 'off',
          })),
        },
      ],
    }
  },
  facts: (s) => [
    ['You typed', s.typed || '-'],
    ['Still possible', suggest(s.typed).length],
    ['Best guess', suggest(s.typed)[0]],
  ],
  say: (s) =>
    !s.typed
      ? 'Nothing typed yet, so the most popular words are offered.'
      : suggest(s.typed).length === 1
        ? `Only one word begins with “${s.typed}”.`
        : `“${s.typed}” is one branch of the tree. Everything that could come next is below it.`,
  now: (s) => ({
    letters: s.typed.length,
    left: suggest(s.typed).length,
    helmet: +(suggest(s.typed)[0] === 'helmet' && s.typed.length > 0),
  }),
})

// Hallways without doors
const longer = ['handbag', 'handle', 'keyboard', 'keychain', 'keyring', 'handles']
type Tight = { n: number; own: string[]; tight: boolean }
const inTree = (s: Tight) => [...new Set([...longer.slice(0, s.n), ...s.own])]
const packed = (s: Tight) => (s.tight ? squeeze(trie(inTree(s))) : trie(inTree(s)))
export const dsSqueeze = bench<Tight>({
  start: () => ({ n: 2, own: [], tight: false }),
  above: (s) => [
    { turn: 'tight', name: 'One node for each hallway', on: s.tight },
    { type: 'add', name: 'A word of your own', value: '', button: 'Add' },
  ],
  below: (s) => [
    {
      do: 'next',
      name: s.n < 6 ? `Add “${longer[s.n]}”` : 'No ideas left',
      off: s.n > 5 || inTree(s).length > 8,
    },
  ],
  act: (s, what, value) => {
    if (what === 'tight') return { ...s, tight: !!value }
    if (what === 'next') return { ...s, n: s.n + 1 }
    const w = clean(value)
    return !w || inTree(s).includes(w) || inTree(s).length > 8 ? s : { ...s, own: [...s.own, w] }
  },
  scene: (s) => ({ parts: [wordTree(packed(s))] }),
  facts: (s) => [
    ['Words', inTree(s).length],
    ['Nodes', count(packed(s)) - 1],
    ['Before', count(trie(inTree(s))) - 1],
  ],
  say: (s) =>
    s.tight
      ? 'Each node now holds as many letters as there are without a fork. The forks are all that’s left.'
      : 'Look at the long straight pieces. Nobody ever has to decide anything there.',
  now: (s) => ({ words: inTree(s).length, nodes: count(packed(s)) - 1, tight: +s.tight }),
})

// How much room does a fork get?
const bits = [
  'ka',
  'le',
  'mi',
  'ro',
  'tu',
  'ben',
  'dor',
  'fi',
  'gan',
  'hol',
  'sa',
  'ver',
  'pa',
  'zo',
  'ny',
  'wi',
  'ju',
  'cle',
  'es',
  'qua',
]
const invented = range(2000).map(
  (i) =>
    bits[(i * 7) % 20] +
    bits[(i * 3 + ((i / 20) | 0)) % 20] +
    (i % 3 ? bits[(i * 11 + ((i / 9) | 0)) % 20] : ''),
)
export const forks = {
  all: 'a drawer for each letter',
  list: 'only what’s used, in a chain',
  grows: '4 drawers, and more if needed',
} as const
type Fork = keyof typeof forks
const memo = new Map<number, number[]>()
// How many ways go on from each node
const widths = (n: number) => {
  if (!memo.has(n)) {
    const all: number[] = []
    const visit = (t: Trie) => {
      all.push(t.kids.length)
      t.kids.forEach(visit)
    }
    visit(trie(invented.slice(0, n)))
    memo.set(n, all)
  }
  return memo.get(n)!
}
const places = (w: number) => (w <= 4 ? 4 : w <= 16 ? 16 : 26)
export function room(n: number, kind: Fork) {
  const all = widths(n)
  const drawers = all.reduce((a, w) => a + (kind === 'all' ? 26 : kind === 'list' ? w : places(w)), 0)
  // 8 bytes for an address. In a chain, each entry also needs its letter and the next one: 24 bytes.
  const bytes = drawers * (kind === 'list' ? 24 : kind === 'grows' ? 9 : 8) + all.length * 8
  const used = all.length - 1
  // Looks for an average step: in a chain, half of the entries
  const steps = all.filter(Boolean)
  const looks =
    kind === 'list' ? steps.reduce((a, w) => a + (w * (w + 1)) / 2, 0) / used : kind === 'all' ? 1 : 2
  return { nodes: all.length, bytes, empty: 1 - used / drawers, looks }
}
type Forks = { n: number; kind: Fork }
export const dsForks = bench<Forks>({
  start: () => ({ n: 500, kind: 'all' }),
  above: (s) => [
    { pick: 'kind', name: 'Each fork has', value: s.kind, options: Object.entries(forks) },
    { slide: 'n', name: 'Words', value: s.n, min: 100, max: 2000, step: 100 },
  ],
  act: (s, what, value) => (what === 'n' ? { ...s, n: Number(value) } : { ...s, kind: value as Fork }),
  scene: (s) => ({
    parts: [
      {
        kind: 'bars',
        bars: (Object.keys(forks) as Fork[]).map((k, i) => ({
          name: ['all letters', 'a chain', '4 and more'][i],
          value: Math.round(room(s.n, k).bytes / 1024),
          tone: k === s.kind ? 'hot' : 'off',
        })),
      },
    ],
    note: 'Memory in KB',
  }),
  facts: (s) => {
    const r = room(s.n, s.kind)
    return [
      ['Nodes', r.nodes.toLocaleString('en-US')],
      ['Empty drawers', `${Math.round(r.empty * 100)}%`],
      ['Looks for each letter', r.looks.toFixed(1)],
    ]
  },
  say: (s) =>
    s.kind === 'all'
      ? 'One look for each letter. But nearly all drawers are empty, and every one of them costs 8 bytes.'
      : s.kind === 'list'
        ? 'Nothing’s empty. But at a wide fork, you have to go through the chain until the letter comes up.'
        : 'Most forks have only a few ways on, so four drawers are enough. Only the wide ones get more.',
  now: (s) => {
    const r = room(s.n, s.kind)
    return { words: s.n, kb: Math.round(r.bytes / 1024), looks: Math.round(r.looks * 10) / 10 }
  },
})

// Nothing but zeros and ones: the most precise rule wins.
export const rules: Record<string, string> = {
  '': 'head office',
  0: 'north',
  10: 'harbor',
  101: 'museum',
  1101: 'zoo',
}
export const route = (address: string) =>
  range(address.length + 1)
    .map((i) => address.slice(0, i))
    .filter((p) => p in rules)
type Address = { bits: string; tried: number }
export const dsParcel = bench<Address>({
  start: () => ({ bits: '0110', tried: 0 }),
  tap: (_, what) => (/^\d$/.test(what) ? `Flip switch ${Number(what) + 1}` : undefined),
  act: (s, _, value) => {
    const i = Number(value)
    return {
      bits: s.bits.slice(0, i) + (s.bits[i] === '1' ? '0' : '1') + s.bits.slice(i + 1),
      tried: s.tried + 1,
    }
  },
  scene: (s) => {
    const all = [
      ...new Set(Object.keys(rules).flatMap((r) => range(r.length + 1).map((i) => r.slice(0, i)))),
    ]
    const won = route(s.bits).at(-1)!
    return {
      parts: [
        {
          kind: 'row',
          name: 'the address',
          from: false,
          cells: [...s.bits].map((b) => ({ text: b, tone: b === '1' ? 'hot' : undefined })),
        },
        {
          kind: 'tree',
          roots: ['r'],
          nodes: all.map((p) => ({
            id: 'r' + p,
            text: rules[p] ?? '·',
            tone: p === won ? 'good' : s.bits.startsWith(p) ? 'hot' : rules[p] ? undefined : 'soft',
            kids: ['0', '1']
              .filter((b) => all.includes(p + b))
              .map((b) => ['r' + p + b, b] as [string, string]),
          })),
        },
      ],
    }
  },
  facts: (s) => [
    ['Goes to', rules[route(s.bits).at(-1)!]],
    ['Rules on the way', route(s.bits).length],
  ],
  say: (s) => {
    const all = route(s.bits)
    return all.length === 1
      ? 'No rule fits except for the one at the top, and that one fits everything.'
      : `${all.map((p) => rules[p]).join(', then ')}. The last one on the way is the most precise, so it wins.`
  },
  now: (s) => ({
    rules: route(s.bits).length,
    museum: +(route(s.bits).at(-1) === '101'),
    zoo: +(route(s.bits).at(-1) === '1101'),
  }),
})

// All endings of a text, in order
export const endings = (text: string) =>
  range(text.length).sort((a, b) => (text.slice(a) < text.slice(b) ? -1 : 1))
export function seek(text: string, piece: string) {
  const all = endings(text)
  let low = 0,
    high = all.length,
    looks = 0
  while (low < high) {
    const mid = (low + high) >> 1
    looks++
    if (text.slice(all[mid], all[mid] + piece.length) < piece) low = mid + 1
    else high = mid
  }
  let end = low
  while (end < all.length && text.startsWith(piece, all[end])) end++
  return { all, from: low, found: piece ? end - low : 0, looks }
}
type Endings = { text: string; piece: string }
export const dsEndings = bench<Endings>({
  start: () => ({ text: 'bananas', piece: 'na' }),
  above: (s) => [
    { type: 'text', name: 'The text', value: s.text, button: 'Use' },
    { type: 'piece', name: 'Look for', value: s.piece, button: 'Find' },
  ],
  act: (s, what, value) => {
    const v = String(value)
      .toLowerCase()
      .replace(/[^a-z]/g, '')
      .slice(0, 12)
    return v ? { ...s, [what]: v } : s
  },
  scene: (s) => {
    const r = seek(s.text, s.piece)
    return {
      parts: [
        {
          kind: 'slots',
          slots: r.all.map((i, k) => ({
            name: String(i),
            tone: k >= r.from && k < r.from + r.found ? 'good' : undefined,
            cells: [
              {
                id: 'e' + i,
                text: s.text.slice(i),
                tone: k >= r.from && k < r.from + r.found ? 'good' : undefined,
              } as Cell,
            ],
          })),
        },
      ],
      note: 'The number says where the ending starts',
    }
  },
  facts: (s) => {
    const r = seek(s.text, s.piece)
    return [
      ['Found', plural(r.found, 'time')],
      ['Looks', r.looks],
      ['Endings', s.text.length],
    ]
  },
  say: (s) => {
    const r = seek(s.text, s.piece)
    return r.found
      ? `“${s.piece}” is at ${r.all
          .slice(r.from, r.from + r.found)
          .sort((a, b) => a - b)
          .join(', ')}. All endings that begin with it are next to each other.`
      : `No ending begins with “${s.piece}”, so it isn’t anywhere in the text.`
  },
  now: (s) => ({ found: seek(s.text, s.piece).found, piece: s.piece.length, text: s.text.length }),
})

// Typing in the middle of a text
const typed = 'redwooly'
type Gap = {
  gap: boolean
  left: string
  right: string
  room: number
  n: number
  moves: number
  last: string
}
const fresh = (gap: boolean): Gap => ({
  gap,
  left: 'myhat',
  right: '',
  room: 8,
  n: 0,
  moves: 0,
  last: '',
})
export const dsGap = bench<Gap>({
  start: () => fresh(false),
  above: (s) => [
    {
      pick: 'gap',
      name: 'The free space is',
      value: String(s.gap),
      options: [
        ['false', 'at the end'],
        ['true', 'at the cursor'],
      ],
    },
  ],
  below: (s) => [
    { do: 'back', name: 'Cursor left', off: !s.left },
    { do: 'on', name: 'Cursor right', off: !s.right },
    { do: 'type', name: s.room ? `Type “${typed[s.n]}”` : 'Type', main: true, off: !s.room },
  ],
  act: (s, what, value) => {
    if (what === 'gap') return fresh(value === 'true')
    if (what === 'type')
      return {
        ...s,
        left: s.left + typed[s.n],
        n: s.n + 1,
        room: s.room - 1,
        moves: s.moves + (s.gap ? 0 : s.right.length),
        last: 'type',
      }
    const moves = s.moves + +s.gap
    return what === 'back'
      ? { ...s, left: s.left.slice(0, -1), right: s.left.at(-1)! + s.right, moves, last: 'move' }
      : { ...s, left: s.left + s.right[0], right: s.right.slice(1), moves, last: 'move' }
  },
  scene: (s) => {
    const free = range(s.room).map((i): Cell => ({ id: 'f' + i, text: '', tone: 'off' }))
    const cell = (l: string, i: number, end: string): Cell => ({ id: end + i, text: l })
    const left = [...s.left].map((l, i) => cell(l, i, 'l')),
      right = [...s.right].map((l, i) => cell(l, s.right.length - i, 'r'))
    if (s.last === 'type') left[left.length - 1].tone = 'new'
    return {
      parts: [
        {
          kind: 'row',
          from: false,
          cells: s.gap ? [...left, ...free, ...right] : [...left, ...right, ...free],
          marks: [[s.left.length, 'cursor']],
        },
      ],
    }
  },
  facts: (s) => [
    ['Letters moved', s.moves],
    ['Typed', s.n],
  ],
  say: (s) =>
    !s.last
      ? 'The cursor’s at the end. Go a few letters to the left, and type something.'
      : s.gap
        ? s.last === 'type'
          ? 'The free space is right here. Nobody had to move.'
          : 'One letter has jumped over the gap. That’s all.'
        : s.last === 'type'
          ? s.right.length
            ? `Everybody behind the cursor had to move over: ${s.right.length} of them.`
            : 'At the end, it’s easy.'
          : 'The cursor moves for free. But when you type here, everybody behind it has to make room.',
  now: (s) => ({ typed: s.n, moves: s.moves, behind: s.right.length }),
})

// A letter that’s never changed: only the list of its pieces
type Piece = [added: boolean, from: number, size: number]
type Letter = { added: string; pieces: Piece[]; at: number; past: Piece[][]; most: number }
const original = 'One black umbrella'
const say = (s: Letter, [a, from, size]: Piece) => (a ? s.added : original).slice(from, from + size)
export const textOf = (s: Letter) => s.pieces.map((p) => say(s, p)).join('')
// Cut the list of pieces at a place.
export const cutAt = (pieces: Piece[], at: number): [Piece[], Piece[]] => {
  const left: Piece[] = [],
    right: Piece[] = []
  let here = 0
  for (const [a, from, size] of pieces) {
    const k = Math.min(size, Math.max(0, at - here))
    if (k) left.push([a, from, k])
    if (k < size) right.push([a, from + k, size - k])
    here += size
  }
  return [left, right]
}
export const dsLetter = bench<Letter>({
  start: () => ({ added: '', pieces: [[false, 0, original.length]], at: 4, past: [], most: 1 }),
  above: (s) => [
    { slide: 'at', name: 'Cursor', value: s.at, min: 0, max: Math.max(1, textOf(s).length) },
    { type: 'add', name: 'Write here', value: '', button: 'Insert' },
  ],
  below: (s) => [
    { do: 'cut', name: 'Delete the next 3 letters', off: textOf(s).length - s.at < 3 },
    { do: 'undo', name: 'Undo', main: true, off: !s.past.length },
  ],
  act: (s, what, value) => {
    if (what === 'at') return { ...s, at: Number(value) }
    if (what === 'undo') {
      const t = { ...s, pieces: s.past.at(-1)!, past: s.past.slice(0, -1) }
      return { ...t, at: Math.min(s.at, textOf(t).length) }
    }
    const text = String(value ?? '').slice(0, 12)
    if (what === 'add' && (!text || textOf(s).length > 40)) return s
    const [left, right] = cutAt(s.pieces, s.at)
    const pieces: Piece[] =
      what === 'add'
        ? [...left, [true, s.added.length, text.length], ...right]
        : [...left, ...cutAt(right, 3)[1]]
    return {
      added: what === 'add' ? s.added + text : s.added,
      pieces,
      at: what === 'add' ? s.at + text.length : s.at,
      past: [...s.past, s.pieces],
      most: Math.max(s.most, pieces.length),
    }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'slots',
        slots: s.pieces.map((p, i) => ({
          name: `${i + 1}. ${p[0] ? 'notes' : 'letter'}`,
          cells: [
            {
              id: `p${p.join('-')}`,
              text: say(s, p).replace(/ /g, '␣'),
              tone: p[0] ? 'new' : undefined,
            } as Cell,
          ],
        })),
      },
      {
        kind: 'row',
        name: 'the notes, where everything new is written',
        from: false,
        cells: s.added ? [{ text: s.added.replace(/ /g, '␣'), tone: 'new' }] : [],
      },
    ],
    note: `“${textOf(s).slice(0, s.at)}¦${textOf(s).slice(s.at)}”`,
  }),
  facts: (s) => [
    ['Pieces', s.pieces.length],
    ['Letters in the text', textOf(s).length],
    ['Can be taken back', s.past.length],
  ],
  say: (s) =>
    s.pieces.length === 1 && s.most > 1
      ? 'The old list of pieces is back, and so is the old text. Nothing had ever been deleted.'
      : s.pieces.length === 1
        ? 'One piece: the whole letter. Put the cursor somewhere in the middle, and write.'
        : 'Read the pieces from top to bottom, and you get the text. The letter itself hasn’t changed.',
  now: (s) => ({ pieces: s.pieces.length, most: s.most, undone: +(s.most > 1 && !s.past.length) }),
})
