import { curly } from '../read/quotes.ts'
import type { Art } from '../read/model.ts'
import type { Cell, ChainNode, Ink, Part, Tone, TreeNode, Way, WebNode } from './scene.ts'

// Short ways to write down a picture for a page. Things are separated by spaces. `_` is an empty place,
// and inside a word it's a space. A sign at the end says how something looks: `hat*` is being looked at,
// `hat+` is new, `hat!` is a problem, `hat=` is fine, `hat~` is lost and `hat-` is faded.
const signs: Record<string, Tone> = {
  '*': 'hot',
  '+': 'new',
  '!': 'bad',
  '=': 'good',
  '~': 'gone',
  '-': 'soft',
}
export function cell(s: string): Cell {
  if (s === '_') return { text: '' }
  const tone = s.length > 1 ? signs[s.at(-1)!] : undefined
  const [text, sub] = (tone ? s.slice(0, -1) : s).split('/')
  return {
    text: text === '_' ? '' : text.replaceAll('_', ' '),
    ...(tone && { tone }),
    ...(sub && { sub: sub.replaceAll('_', ' ') }),
  }
}
const split = (s: string) => s.trim().split(/\s+/).filter(Boolean)
// '0:left 3:right_end'
const marked = (s: string): [string, string][] =>
  split(s).map((m) => {
    const k = m.indexOf(':')
    return [m.slice(0, k).replaceAll('_', ' '), m.slice(k + 1).replaceAll('_', ' ')]
  })

// A picture with one or more parts, and a line below it
export const shape = (parts: Part | Part[], note = ''): Art => ({
  art: 'shape',
  scene: { parts: [parts].flat(), note: curly(note) },
})
type Extra = { name?: string; from?: number | false; wide?: number; down?: boolean }
// row('hat key* umbrella _', '1:here')
export const row = (s: string, marks = '', more: Extra = {}): Part => ({
  kind: 'row',
  cells: split(s).map(cell),
  marks: marked(marks).map(([i, t]) => [Number(i), t]),
  ...more,
})
// Playing cards: cards('7♥ 3♠* ?', '1:here'). A ? lies on its face.
export const cards = (s: string, marks = '', more: Extra = { from: false }): Part =>
  ({
    ...row(s, marks, more),
    cards: true,
  }) as Part
// Bars on a scale: spans('Stage:0-3_Ana* 4-6|Bar:1-2', 8, 'hours'). A bar is from-to, and after a `_` what’s in it.
export const spans = (
  s: string,
  to: number,
  unit = '',
  more: { from?: number; line?: number } = {},
): Part => ({
  kind: 'spans',
  to,
  unit,
  ...more,
  rows: s.split('|').map((r, i) => {
    const k = r.indexOf(':'),
      name = r.slice(0, k).trim()
    return {
      name: name || undefined,
      bars: split(r.slice(k + 1)).map((b, j) => {
        const tone = signs[b.at(-1)!],
          [time, ...text] = (tone ? b.slice(0, -1) : b).split('_'),
          [from, end] = time.split('-').map(Number)
        return { id: `${i}.${j}`, from, to: end, text: text.join(' '), tone }
      }),
    }
  }),
})
// How something grows: curve({ 'one by one': (n) => n, halving: Math.log2 }, [1, 64], 'cards', 'looks')
export const curve = (
  ways: Record<string, (n: number) => number>,
  [from, to]: [number, number],
  x: string,
  y: string,
  more: { top?: number; at?: number; high?: number } = {},
): Part => ({
  kind: 'curve',
  x,
  y,
  ...more,
  lines: Object.entries(ways).map(([name, f]) => ({
    name,
    points: Array.from({ length: 41 }, (_, i) => {
      const n = from + ((to - from) * i) / 40
      return [n, f(n)] as [number, number]
    }),
  })),
})
// bits('01100', '1 2')
export const bits = (s: string, hot = '', marks = '', more: Extra = {}): Part => ({
  kind: 'bits',
  bits: s,
  hot: split(hot).map(Number),
  marks: marked(marks).map(([i, t]) => [Number(i), t]),
  ...more,
})
// chain('hat > key > glove', 'hat:head'), chain('hat <> key'), chain('hat key', '', 'key>hat')
export function chain(s: string, marks = '', ways = '', more: Extra = {}): Part {
  const words = split(s),
    nodes: ChainNode[] = []
  words.forEach((w, i) => {
    if (/^[<>]+$/.test(w)) return
    const c = cell(w)
    const before = words[i - 1],
      last = nodes.at(-1)
    const n: ChainNode = { ...c, id: c.text }
    if (last && before?.includes('>')) last.next = n.id
    if (last && before?.includes('<')) n.prev = last.id
    nodes.push(n)
  })
  const by = new Map(nodes.map((n) => [n.id, n]))
  for (const w of split(ways)) {
    const [a, b] = w.replaceAll('_', ' ').split(/[<>]/)
    if (w.includes('>')) by.get(a)!.next = b
    else by.get(a)!.prev = b
  }
  return { kind: 'chain', nodes, marks: marked(marks), ...more }
}
// tree('(m (d a g) (t _ z))') · A node with a / has a small text below it, as in m/3.
export function tree(s: string, marks = '', more: { name?: string; calls?: boolean } = {}): Part {
  const words = s.match(/[()]|[^\s()]+/g)!,
    nodes: TreeNode[] = [],
    roots: string[] = [],
    used = new Map<string, number>()
  let i = 0
  const make = (w: string): TreeNode => {
    const color = w.match(/\^([rb])$/)?.[1],
      c = cell(color ? w.slice(0, -2) : w),
      n = (used.get(c.text) ?? 0) + 1
    used.set(c.text, n)
    const node: TreeNode = { ...c, id: c.text + (n > 1 ? '#' + n : ''), kids: [] }
    if (color) node.tone = color === 'r' ? 'red' : 'black'
    nodes.push(node)
    return node
  }
  const read = (): string | null => {
    const w = words[i++]
    if (w === '_') return null
    if (w !== '(') return make(w).id
    const node = make(words[i++])
    while (words[i] !== ')') {
      const kid = read()
      node.kids.push(kid === null ? null : [kid, ''])
    }
    i++
    return node.id
  }
  while (i < words.length) roots.push(read()!)
  return { kind: 'tree', nodes, roots, marks: marked(marks), ...more }
}
// slots('0=hat key|1=|2=scarf*')
export const slots = (s: string, wide = false, name?: string): Part => ({
  kind: 'slots',
  wide,
  name,
  slots: s.split('|').map((l) => {
    const k = l.indexOf('=')
    const c = cell(l.slice(0, k))
    return { name: c.text, tone: c.tone, cells: split(l.slice(k + 1)).map(cell) }
  }),
})
// web('Museum:0:0 Harbor:1:1*', 'Museum-Harbor:4 Harbor>Zoo')
export function web(s: string, ways: string, marks = '', high?: number): Part {
  const nodes: WebNode[] = split(s).map((w) => {
    const tone = signs[w.at(-1)!],
      [text, x, y] = (tone ? w.slice(0, -1) : w).split(':')
    const c = cell(text)
    return {
      ...c,
      id: c.text,
      ...(tone && { tone }),
      ...(x !== undefined && { x: Number(x), y: Number(y) }),
    }
  })
  const list: Way[] = split(ways).map((w) => {
    const tone = signs[w.at(-1)!],
      [pair, text] = (tone ? w.slice(0, -1) : w).split(':'),
      one = pair.includes('>'),
      [from, to] = pair.replaceAll('_', ' ').split(/[->]/)
    return {
      from,
      to,
      ...(text && { text: text.replaceAll('_', ' ') }),
      ...(one && { one }),
      ...(tone && { tone }),
    }
  })
  return { kind: 'web', nodes, ways: list, marks: marked(marks), high }
}
// cells('1 1 0/0 1 1')
export const cells = (s: string, heads = '', sides = ''): Part => ({
  kind: 'grid',
  rows: s.split('/').map((r) => split(r).map(cell)),
  heads: heads ? split(heads).map((h) => h.replaceAll('_', ' ')) : undefined,
  sides: sides ? split(sides).map((h) => h.replaceAll('_', ' ')) : undefined,
})
// levels('3:1 7:3 12:1', '2:7 0:12')
export const levels = (s: string, lit = ''): Part => ({
  kind: 'levels',
  nodes: split(s).map((w) => {
    const [text, high] = w.split(':')
    return { id: text, text, high: Number(high) }
  }),
  lit: marked(lit).map(([l, id]) => [Number(l), id]),
})
// bars('0:4 1:7*', 5)
export const bars = (s: string, line?: number, top?: number): Part => ({
  kind: 'bars',
  bars: split(s).map((w) => {
    const tone = signs[w.at(-1)!],
      [name, value] = (tone ? w.slice(0, -1) : w).split(':')
    return { name: name.replaceAll('_', ' '), value: Number(value), tone }
  }),
  line,
  top,
})
// rods('left:3 2|middle:1*|right:', 3): discs from the lowest to the highest
export const rods = (s: string, most: number): Part => ({
  kind: 'rods',
  most,
  rods: s.split('|').map((r) => {
    const [name, discs] = r.split(':')
    return { name, discs: split(discs).map((d) => ({ size: parseInt(d), tone: signs[d.at(-1)!] })) }
  }),
})
// plane('30:60 32:58:A*', '0:0:50* 50:0:25'): dots, some with a name, and squares as left:top:width,
// on a map of 100 × 100
export const plane = (
  s: string,
  areas = '',
  high = 220,
  lines = '',
  more: { size?: number; wide?: number } = {},
): Part => ({
  kind: 'plane',
  size: 100,
  high,
  ...more,
  dots: split(s).map((d, i) => {
    const { text, tone } = cell(d),
      [x, y, name] = text.split(':')
    return { id: String(i), x: +x, y: +y, text: name, tone: tone ?? (name ? undefined : 'black') }
  }),
  areas: split(areas).map((a) => {
    const { text, tone } = cell(a),
      [x, y, w] = text.split(':').map(Number)
    return { id: text, x, y, w, h: w, tone }
  }),
  // '0-3 3-5*': strings between the dots, which are numbered from 0
  lines: split(lines).map((l) => {
    const tone = signs[l.at(-1)!],
      [a, b] = (tone ? l.slice(0, -1) : l).split('-')
    return [a, b, tone]
  }),
})
// lines(`10:14  {room 12}*  opened the door`): every line of the text is a line on paper, and what’s between
// { and } gets the color of the sign behind it.
export const inked = (s: string): Ink[] =>
  s.split(/(\{[^{}]*\}[*+!=~-])/).flatMap((t) => {
    const m = t.match(/^\{([^{}]*)\}([*+!=~-])$/)
    return m ? [{ text: m[1], tone: signs[m[2]] }] : t ? [{ text: t }] : []
  })
export const lines = (s: string, name?: string): Part => ({
  kind: 'lines',
  name,
  lines: s
    .replace(/^\n|\n\s*$/g, '')
    .split('\n')
    .map((l) => (l ? inked(l) : [{ text: ' ' }])),
})
// pixels({ Before: rows, After: rows })
export const pixels = (pics: Record<string, string[]>, high?: number): Part => ({
  kind: 'pixels',
  high,
  pics: Object.entries(pics).map(([name, rows]) => ({ name, rows })),
})
