// A picture of data: shelves, chains, trees, lockers and maps. Programs, simulators and pages all use
// the same parts, so a tree looks the same wherever it turns up. This file finds the places for everything
// and has no drawing in it. Shapes.tsx draws the result and moves things that have changed their place.
export type Tone = 'hot' | 'new' | 'soft' | 'bad' | 'good' | 'gone' | 'red' | 'black' | 'empty' | 'off'
// A few words in a line of text. What has a tone is marked, and what has an id can be tapped.
export type Ink = { text: string; tone?: Tone; id?: string }
export type Cell = { id?: string; text: string; tone?: Tone; sub?: string }
type Mark<T> = [at: T, text: string]
export type ChainNode = Cell & { id: string; next?: string; prev?: string }
export type TreeNode = Cell & { id: string; kids: ([id: string, edge: string] | null)[] }
export type WebNode = Cell & { id: string; x?: number; y?: number }
export type Span = { id: string; from: number; to: number; text?: string; tone?: Tone }
export type Way = { from: string; to: string; text?: string; one?: boolean; tone?: Tone }
export type Part = { name?: string } & (
  | {
      kind: 'row'
      cells: Cell[]
      marks?: Mark<number>[]
      // The number of the first place. Without numbers, `false`.
      from?: number | false
      count?: [looks: number, moves: number]
      // At most this many in a line
      wide?: number
      // With more than one row that can be tapped: this goes in front of the number of the place.
      tap?: string
      // Playing cards: 7, 7♥, and ? for one that lies on its face
      cards?: boolean
    }
  | {
      kind: 'bits'
      bits: string
      // Numbered from the right, like the switches in a number
      down?: boolean
      tap?: string
      hot?: number[]
      marks?: Mark<number>[]
      from?: number | false
      wide?: number
    }
  | { kind: 'chain'; nodes: ChainNode[]; marks?: Mark<string>[]; wide?: number }
  | {
      kind: 'tree'
      nodes: TreeNode[]
      roots: string[]
      marks?: Mark<string>[]
      // Parents stand over the middle of their kids, and not each in a column of its own.
      calls?: boolean
    }
  | { kind: 'slots'; slots: { name: string; cells: Cell[]; tone?: Tone }[]; wide?: boolean }
  | { kind: 'web'; nodes: WebNode[]; ways: Way[]; marks?: Mark<string>[]; high?: number }
  | { kind: 'grid'; rows: Cell[][]; heads?: string[]; sides?: string[] }
  | {
      kind: 'levels'
      nodes: { id: string; text: string; high: number; tone?: Tone }[]
      lit?: [level: number, id: string][]
    }
  | {
      kind: 'plane'
      size: number
      // Wider than high: this many units from left to right
      wide?: number
      dots: { id: string; x: number; y: number; text?: string; tone?: Tone }[]
      areas?: { id: string; x: number; y: number; w: number; h: number; tone?: Tone; text?: string }[]
      // Strings between two dots
      lines?: [from: string, to: string, tone?: Tone][]
      high?: number
    }
  | {
      // Who does what, and when: bars on a scale
      kind: 'spans'
      rows: { name?: string; bars: Span[] }[]
      from?: number
      to: number
      unit?: string
      ticks?: [at: number, text: string][]
      // A line at this moment
      line?: number
    }
  | {
      // How something grows. All lines share the same scale.
      kind: 'curve'
      lines: { name: string; points: [x: number, y: number][]; soft?: boolean }[]
      x: string
      y: string
      top?: number
      // A moment to point at
      at?: number
      dots?: boolean
      high?: number
    }
  | {
      kind: 'bars'
      bars: { name: string; value: number; tone?: Tone; say?: string }[]
      line?: number
      top?: number
    }
  | {
      // Discs on rods, the lowest one first. `most` is the largest disc there is.
      kind: 'rods'
      rods: { name: string; discs: { size: number; tone?: Tone }[] }[]
      most: number
    }
  | {
      // A sheet of paper with lines of text: a letter, a log, a request, a page
      kind: 'lines'
      lines: Ink[][]
    }
  | {
      // Small pictures side by side. Each sign is a pixel: # and . are ink and paper, a to h are colors,
      // 0 to 9 go from light to dark blue, and A to P from white to black.
      kind: 'pixels'
      pics: { name?: string; rows: string[] }[]
      high?: number
    }
)
export type Scene = { parts: Part[]; note?: string; more?: boolean }

export type Look = 'box' | 'card' | 'ball' | 'small' | 'slot' | 'area' | 'dot' | 'bar' | 'ink' | 'paper'
// x and y are the middle.
export type Box = {
  key: string
  x: number
  y: number
  w: number
  h: number
  text: string
  look: Look
  tone?: Tone
  sub?: string
  // The small text is in the box, and not below it.
  inner?: boolean
  // In trees and maps, a yellow lamp would look as if it were chosen. So things have no colors of their own.
  flat?: boolean
  // What a simulator hears when somebody taps it
  tap?: string
  icon?: boolean
  size?: number
}
export type Wire = {
  key: string
  from: string
  to?: string
  text?: string
  tone?: Tone
  // straight, over or under the row, from line to line, or down to a tree
  // It starts this far below the middle of the box, and ends at the top of the next one.
  low?: number
  bend: 'straight' | 'over' | 'under' | 'next' | 'last' | 'back' | 'end'
  arrow?: boolean
}
export type Tag = {
  key: string
  at: string
  text: string
  side: 'over' | 'under' | 'left'
  line?: number
}
export type Word = {
  key: string
  x: number
  y: number
  text: string
  anchor?: 'middle' | 'start' | 'end'
  strong?: boolean
  // A dot in the color of this line stands in front of it.
  dot?: number
}
export type Bend = { key: string; points: [x: number, y: number][]; color: number; soft?: boolean }
export type Mosaic = { key: string; x: number; y: number; size: number; rows: string[] }
export type Layout = {
  w: number
  h: number
  boxes: Box[]
  wires: Wire[]
  tags: Tag[]
  words: Word[]
  bends: Bend[]
  maps: Mosaic[]
}

export const W = 400
// Things from the office. They get a picture wherever their name turns up.
export const things = new Set(
  'umbrella hat key glove scarf phone teddy trombone book ring boot cane drum kite lamp watch cup bag coat ball wallet camera guitar ticket glasses bike crown shirt card letter pen cat'.split(
    ' ',
  ),
)
const plain = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '')
export const isThing = (s: string) => things.has(plain(s))
const longest = (cells: { text: string }[]) => Math.max(1, ...cells.map((c) => c.text.length))
const width = (n: number, size = 14) => n * size * 0.56 + 12
const noted = (s?: string) => (s ? 1 : 0)
// 1,200 and 45K and 3M
const short = (n: number) =>
  n >= 1e9
    ? +(n / 1e9).toFixed(1) + 'B'
    : n >= 1e6
      ? +(n / 1e6).toFixed(1) + 'M'
      : n >= 1e4
        ? +(n / 1e3).toFixed(1) + 'K'
        : (+n.toFixed(1)).toLocaleString('en-US')

export function layout(scene: Scene): Layout {
  const out: Layout = { w: W, h: 0, boxes: [], wires: [], tags: [], words: [], bends: [], maps: [] }
  let y = 4
  scene.parts.forEach((part, p) => {
    const id = (s: string | number) => `${p}.${s}`
    if (part.name) {
      out.words.push({
        key: id('name'),
        x: 6,
        y: y + 14,
        text: part.name,
        anchor: 'start',
        strong: true,
      })
      y += 24
    }
    y = place(part, y, id, out) + 12
  })
  out.h = Math.max(24, y - 6)
  return out
}

function place(part: Part, top: number, id: (s: string | number) => string, out: Layout): number {
  const marked = <T>(marks: Mark<T>[] | undefined, at: (t: T) => string) => {
    const by = new Map<string, string[]>()
    for (const [where, text] of marks ?? []) {
      const key = at(where)
      by.set(key, [...(by.get(key) ?? []), text])
    }
    return by
  }
  if (part.kind === 'row' || part.kind === 'bits') {
    const bits = part.kind === 'bits'
    const cells: Cell[] = bits
      ? [...part.bits].map((b, i) => ({
          text: b,
          tone: part.hot?.includes(i) ? 'hot' : b === '1' ? 'good' : undefined,
        }))
      : part.cells
    if (!cells.length) {
      out.words.push({ key: id('none'), x: 6, y: top + 20, text: '(empty)', anchor: 'start' })
      return top + 30
    }
    const pictures = !bits && !part.cards && cells.some((c) => isThing(c.text)),
      cards = !bits && part.cards
    // Single letters may stand close together.
    const fit = bits
      ? 22
      : cards
        ? Math.min(Math.max(26, width(longest(cells), 15)), (W - 8) / (part.wide ?? 1) - 3)
        : longest(cells) < 2 && !cells.some((c) => c.sub)
          ? 25
          : Math.min(86, Math.max(pictures ? 52 : 29, width(longest(cells))))
    const gap = bits ? 1 : 3
    const most = Math.max(1, Math.min(part.wide ?? 99, Math.floor((W - 8 + gap) / (fit + gap))))
    const lines = Math.ceil(cells.length / most)
    const per = part.wide ? most : lines > 1 ? Math.ceil(cells.length / lines) : cells.length
    const w = Math.min(
      bits ? 22 : 86,
      Math.max(fit, Math.min(bits ? 22 : cards ? 38 : 44, (W - 8) / per - gap)),
    )
    const h = bits ? 24 : cards ? 50 : pictures ? 52 : 34
    const numbers = part.from !== false
    // A small text below each box moves the numbers further down.
    const subs = cells.some((c) => c.sub) ? 15 : 0
    const below = marked(part.marks, String)
    const markRoom = Math.max(0, ...[...below.values()].map((v) => v.length)) * 21 + (below.size ? 8 : 0)
    const step = h + (numbers ? 18 : 6) + subs + (below.size ? markRoom : 0)
    const wide = Math.min(per, cells.length) * (w + gap) - gap
    const left = (W - wide) / 2
    const seen = new Map<string, number>()
    const spot = (i: number) => ({
      x: left + (i % per) * (w + gap) + w / 2,
      y: top + 2 + Math.floor(i / per) * step + h / 2,
    })
    cells.forEach((c, i) => {
      const { x, y } = spot(i)
      out.boxes.push({
        key: id('s' + i),
        x,
        y,
        w,
        h,
        text: '',
        look: 'slot',
        tone: c.tone === 'hot' && !c.text ? 'hot' : undefined,
        tap: ('tap' in part && part.tap ? part.tap : '') + i,
      })
      if (c.text) {
        // The same thing keeps its key, so it slides when it moves to another place.
        const again = (seen.get(c.text) ?? 0) + 1
        seen.set(c.text, again)
        const key = bits ? id('b' + i) : id((c.id ?? c.text) + '#' + again)
        out.boxes.push({
          key,
          x,
          y,
          w: w - (bits ? 0 : 2),
          h: h - (bits ? 0 : 2),
          text: c.text,
          sub: c.sub,
          look: cards ? 'card' : 'box',
          tone: c.tone,
          tap: ('tap' in part && part.tap ? part.tap : '') + i,
          icon: pictures && isThing(c.text),
          size: bits ? 14 : undefined,
        })
      }
      if (numbers)
        out.words.push({
          key: id('i' + i),
          x,
          y: y + h / 2 + 14 + subs,
          text: String('down' in part && part.down ? cells.length - 1 - i : (part.from || 0) + i),
        })
    })
    for (const [at, texts] of below) {
      const i = Number(at)
      const inside = i >= 0 && i < cells.length
      const near = inside ? i : i < 0 ? 0 : cells.length - 1
      const { x, y } = spot(near)
      const key = id('m' + i)
      // An invisible place just before or behind the shelf
      if (!inside) {
        const free = Math.min(W - 16, Math.max(16, x + (i < 0 ? -1 : 1) * (w + gap)))
        out.boxes.push({ key, x: free, y, w: 20, h, text: '', look: 'slot', tone: 'gone' })
      }
      texts.forEach((text, n) =>
        out.tags.push({
          key: id('t' + text),
          at: inside ? id('s' + i) : key,
          text,
          side: 'under',
          line: n + (numbers ? 0.75 : 0) + subs / 21,
        }),
      )
    }
    const end = top + 2 + lines * step
    if (!bits && part.count) {
      out.words.push({
        key: id('count'),
        x: W - 6,
        y: end + 12,
        anchor: 'end',
        text: `looked ${part.count[0]}×, put down ${part.count[1]}×`,
      })
      return end + 18
    }
    return end
  }
  if (part.kind === 'chain') {
    const { nodes } = part
    if (!nodes.length) {
      out.words.push({ key: id('none'), x: 6, y: top + 20, text: '(empty)', anchor: 'start' })
      return top + 30
    }
    const pictures = nodes.some((c) => isThing(c.text))
    const w = Math.min(92, Math.max(pictures ? 54 : 34, width(longest(nodes))))
    const h = pictures ? 52 : 36
    const gap = 30
    const per = Math.max(1, Math.min(part.wide ?? 99, Math.floor((W - 16 + gap) / (w + gap))))
    const marks = marked(part.marks, String)
    const markRoom = marks.size ? Math.max(...[...marks.values()].map((v) => v.length)) * 21 + 6 : 0
    const at = new Map(nodes.map((n, i) => [n.id, i]))
    // Everything that doesn’t go to the next one takes a way over the row, and needs some room there.
    const far = nodes.some((n, i) => n.next && at.get(n.next) !== i + 1)
    const low = nodes.some((n, i) => n.prev && at.get(n.prev) !== i - 1)
    // Notes stay out of the way of such an arc.
    const side = far && !low && !nodes.some((n) => n.sub) ? 'under' : 'over'
    const subs = Math.max(...nodes.map((n) => noted(n.sub))) * 16
    const step = h + 24 + markRoom + subs + (far ? 14 : 0)
    const shown = Math.min(per, nodes.length)
    const left = Math.max(8, (W - (shown * (w + gap) - gap)) / 2 - (nodes.length < per ? 8 : 0))
    const first = top + 4 + (far ? 22 : 0)
    nodes.forEach((n, i) => {
      const x = left + (i % per) * (w + gap) + w / 2,
        y = first + (side === 'over' ? markRoom : 0) + Math.floor(i / per) * step + h / 2
      out.boxes.push({
        key: id(n.id),
        x,
        y,
        w,
        h,
        text: n.text,
        sub: n.sub,
        look: 'box',
        tone: n.tone,
        tap: n.id,
        icon: pictures && isThing(n.text),
      })
      const line = (k: number) => Math.floor(k / per)
      const go = (to: string | undefined, back: boolean) => {
        const j = to === undefined ? -1 : at.get(to)!
        if (to !== undefined && j === undefined) return
        if (to === undefined) {
          if (!back)
            out.wires.push({
              key: id(n.id + '>'),
              from: id(n.id),
              bend: 'end',
              tone: n.tone === 'gone' ? 'gone' : undefined,
            })
          return
        }
        const near = Math.abs(j - i) === 1 && line(i) === line(j)
        out.wires.push({
          key: id(n.id + (back ? '<' : '>')),
          from: id(n.id),
          to: id(to),
          arrow: true,
          tone: n.tone === 'gone' ? 'gone' : back ? 'soft' : undefined,
          bend:
            near && (back ? j < i : j > i)
              ? back
                ? 'back'
                : 'straight'
              : line(j) === line(i) + 1 && j === i + 1 && !back
                ? 'next'
                : line(j) === line(i) - 1
                  ? 'last'
                  : back
                    ? 'under'
                    : 'over',
        })
      }
      go(n.next, false)
      if (n.prev !== undefined) go(n.prev, true)
    })
    for (const [who, texts] of marks)
      texts.forEach((text, n) =>
        out.tags.push({ key: id('t' + text), at: id(who), text, side, line: n }),
      )
    return first + markRoom + Math.ceil(nodes.length / per) * step - markRoom - 12
  }
  if (part.kind === 'tree') {
    const by = new Map(part.nodes.map((n) => [n.id, n]))
    if (!part.roots.length) {
      out.words.push({ key: id('none'), x: 6, y: top + 20, text: '(empty)', anchor: 'start' })
      return top + 30
    }
    const twoWay = part.nodes.some((n) => n.kids.length === 2 && n.kids.includes(null))
    // A single way on without an empty side belongs to a tree of letters: it goes straight down.
    const binary =
      !part.calls &&
      (twoWay ||
        (!part.nodes.some((n) => n.kids.length === 1 && n.kids[0]) &&
          part.nodes.every((n) => n.kids.length <= 2 && !n.kids.some((k) => k?.[1]))))
    const long = longest(part.nodes)
    const size = long > 2 ? Math.min(96, width(long)) : 32
    const spots = new Map<string, { x: number; depth: number }>()
    let column = 0
    // From left to right, a search tree is in order. So every node gets a column of its own.
    const walk = (who: string, depth: number): number => {
      const n = by.get(who)!,
        kids = n.kids
      if (binary) {
        if (kids[0]) walk(kids[0][0], depth + 1)
        const x = column++
        spots.set(who, { x, depth })
        if (kids[1]) walk(kids[1][0], depth + 1)
        return x
      }
      const xs = kids.flatMap((k) => (k ? [walk(k[0], depth + 1)] : []))
      const x = xs.length ? (xs[0] + xs.at(-1)!) / 2 : column++
      spots.set(who, { x, depth })
      return x
    }
    part.roots.forEach((r, i) => {
      if (i) column += 0.6
      walk(r, 0)
    })
    const wide = Math.max(1, column)
    const space = Math.min(binary ? 54 : Math.max(44, size + 8), (W - 12) / wide)
    const w = Math.min(size, Math.max(26, binary ? space * 1.9 : space - 3))
    const left = (W - space * (wide - 1)) / 2
    const at = (x: number) => left + x * space
    const ball = Math.min(32, part.calls ? Math.max(15, space - 2) : Math.max(24, space * 1.5))
    // Calls say what they’ve been given, and each one may be as wide as its neighbors allow.
    const broad = (n: TreeNode) => {
      if (!part.calls || long <= 2) return w
      const me = spots.get(n.id)!
      const gaps = [...spots.values()].flatMap((s) =>
        s !== me && s.depth === me.depth ? [Math.abs(at(s.x) - at(me.x)) - 4] : [],
      )
      const side = 2 * Math.min(at(me.x), W - at(me.x)) - 4
      return Math.max(w, Math.min(width(n.text.length), side, ...gaps))
    }
    const tall = part.nodes.some((n) => n.sub) ? 16 : 0
    const marks = marked(part.marks, String)
    const edges = part.nodes.some((n) => n.kids.some((k) => k?.[1]))
    const step = 48 + tall + (edges ? 8 : 0)
    const room = marks.size ? 20 : 0
    let deep = 0
    for (const n of part.nodes) {
      const s = spots.get(n.id)
      if (!s) continue
      deep = Math.max(deep, s.depth)
      out.boxes.push({
        key: id(n.id),
        x: Math.min(W - w / 2 - 2, Math.max(w / 2 + 2, at(s.x))),
        y: top + room + 18 + s.depth * step,
        w: long > 2 ? broad(n) : ball,
        h: long > 2 ? 28 : ball,
        text: n.text,
        sub: n.sub,
        flat: true,
        look: long > 2 ? 'box' : 'ball',
        tone: n.tone,
        tap: n.id,
        size: broad(n) < width(part.calls ? n.text.length : long) - 8 ? 12 : undefined,
      })
      for (const k of n.kids)
        if (k)
          out.wires.push({
            key: id(n.id + '-' + k[0]),
            from: id(n.id),
            to: id(k[0]),
            text: k[1] || undefined,
            low: n.sub ? 19 : long > 2 ? 2 : undefined,
            bend: 'straight',
            tone:
              n.tone === 'gone'
                ? 'gone'
                : by.get(k[0])?.tone === 'hot' && n.tone === 'hot'
                  ? 'hot'
                  : undefined,
          })
    }
    // Below a leaf there’s always room. Above it, a label would hide the strings.
    let under = 0
    for (const [who, texts] of marks) {
      const s = spots.get(who)
      if (!s) continue
      const low = s.depth > 0 && !by.get(who)!.kids.some(Boolean) && !by.get(who)!.sub
      if (low && s.depth === deep) under = 24
      out.tags.push({
        key: id('t' + texts.join()),
        at: id(who),
        text: texts.join(', '),
        side: low ? 'under' : 'over',
      })
    }
    return top + room + 18 + deep * step + 18 + tall + under
  }
  if (part.kind === 'slots') {
    const all = part.slots.flatMap((s) => s.cells)
    const pictures = false
    const label = Math.min(130, Math.max(28, width(longest(part.slots.map((s) => ({ text: s.name }))))))
    const w = Math.min(150, Math.max(34, width(longest(all))))
    const h = pictures ? 44 : 28
    const per = Math.max(1, Math.floor((W - 14 - label - 8) / (w + 16)))
    // The lockers stand in the middle, as wide as the longest row needs.
    const most = Math.min(per, Math.max(1, ...part.slots.map((s) => s.cells.length)))
    const left = Math.max(6, (W - (label + 16 + most * (w + 16) - 16)) / 2)
    let y = top + 2
    part.slots.forEach((s, i) => {
      const lines = Math.max(1, Math.ceil(s.cells.length / per))
      const high = lines * (h + 5)
      out.boxes.push({
        key: id('slot' + i),
        x: left + label / 2,
        y: y + high / 2 - 2,
        w: label,
        h: high - 3,
        text: s.name,
        look: 'slot',
        tone: s.tone ?? (s.cells.length ? undefined : 'empty'),
        tap: s.name,
      })
      s.cells.forEach((c, k) => {
        const x = left + label + 16 + (k % per) * (w + 16) + w / 2
        const key = id(
          (c.id ?? c.text) +
            (part.wide ? '@' + s.name : '') +
            '#' +
            s.cells.slice(0, k).filter((o) => o.text === c.text).length,
        )
        out.boxes.push({
          key,
          x,
          y: y + Math.floor(k / per) * (h + 5) + h / 2,
          w,
          h: h - 2,
          text: c.text,
          look: 'box',
          tone: c.tone,
          sub: c.sub,
          tap: c.id ?? c.text,
          icon: false,
        })
        if (k % per) {
          const last = s.cells[k - 1]
          const from = id(
            (last.id ?? last.text) +
              (part.wide ? '@' + s.name : '') +
              '#' +
              s.cells.slice(0, k - 1).filter((o) => o.text === last.text).length,
          )
          if (!part.wide)
            out.wires.push({ key: id(`w${i}.${k}`), from, to: key, bend: 'straight', arrow: true })
        } else if (!k)
          out.wires.push({
            key: id(`w${i}`),
            from: id('slot' + i),
            to: key,
            bend: 'straight',
            arrow: true,
          })
      })
      y += high
    })
    return y
  }
  if (part.kind === 'web') {
    const n = part.nodes.length
    const placed = part.nodes.every((p) => p.x !== undefined)
    const high = part.high ?? (placed ? 230 : Math.min(290, 150 + n * 12))
    const xs = part.nodes.map((p) => p.x ?? 0),
      ys = part.nodes.map((p) => p.y ?? 0)
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const long = longest(part.nodes)
    // The lines leave in all directions, so the small text goes inside.
    const inner = part.nodes.some((p) => p.sub)
    let w = Math.max(
      long > 2 ? Math.min(92, width(long, 13)) : 34,
      inner ? longest(part.nodes.map((p) => ({ text: p.sub ?? '' }))) * 6 + 12 : 0,
    )
    // One long name can’t push its neighbors into each other.
    const own = (i: number) => Math.max(34, width(longest([part.nodes[i]]), 13))
    const crowded =
      placed &&
      !inner &&
      part.nodes.some((_, i) =>
        part.nodes.some(
          (_, k) =>
            k > i && ys[k] === ys[i] && (Math.abs(xs[k] - xs[i]) / (x1 - x0)) * (W - w - 12) < w + 8,
        ),
      )
    if (crowded)
      w = Math.max(...part.nodes.flatMap((_, i) => (xs[i] === x0 || xs[i] === x1 ? [own(i)] : [])))
    const tags = part.marks?.length ? 18 : 0
    const pos = (i: number) =>
      placed
        ? {
            x: x1 > x0 ? w / 2 + 6 + ((xs[i] - x0) / (x1 - x0)) * (W - w - 12) : W / 2,
            y: top + tags + 18 + (y1 > y0 ? ((ys[i] - y0) / (y1 - y0)) * (high - 36) : (high - 36) / 2),
          }
        : {
            x: W / 2 + (W / 2 - w / 2 - 12) * 0.86 * Math.sin((i / n) * 2 * Math.PI),
            y: top + tags + high / 2 - (high / 2 - 20) * Math.cos((i / n) * 2 * Math.PI),
          }
    part.nodes.forEach((p, i) => {
      out.boxes.push({
        key: id(p.id),
        ...pos(i),
        w: crowded ? own(i) : w,
        h: inner ? 42 : long > 2 ? 28 : 34,
        text: p.text,
        sub: p.sub,
        inner,
        flat: true,
        look: inner || long > 2 ? 'box' : 'ball',
        tone: p.tone,
        tap: p.id,
        size: long > 2 ? 13 : undefined,
      })
    })
    part.ways.forEach((e) =>
      out.wires.push({
        key: id(e.from + '-' + e.to),
        from: id(e.from),
        to: id(e.to),
        text: e.text,
        tone: e.tone,
        bend: 'straight',
        arrow: e.one,
      }),
    )
    for (const [who, text] of part.marks ?? [])
      out.tags.push({ key: id('t' + text), at: id(who), text, side: 'over' })
    return top + tags + high + (inner ? 8 : 0)
  }
  if (part.kind === 'grid') {
    const wide = Math.max(...part.rows.map((r) => r.length))
    const long = longest(part.rows.flat())
    const sides = part.sides ? Math.min(110, Math.max(...part.sides.map((s) => width(s.length, 13)))) : 0
    // Wide enough for the words above the columns, too
    const head = Math.max(0, ...(part.heads ?? []).map((t) => width(t.length, 12)))
    const w = Math.min(
      Math.max(long > 2 ? 74 : 40, head),
      Math.max(long * 7 + 4, Math.min(34, (W - 8 - sides) / wide), head),
      (W - 8 - sides) / wide,
    )
    const h = Math.min(w, 32)
    const left = (W - w * wide - sides) / 2 + sides
    let y = top + 2
    if (part.heads) {
      part.heads.forEach((t, i) =>
        out.words.push({ key: id('h' + i), x: left + i * w + w / 2, y: y + 13, text: t }),
      )
      y += 20
    }
    part.rows.forEach((r, j) => {
      if (part.sides)
        out.words.push({
          key: id('r' + j),
          x: left - 7,
          y: y + j * h + h / 2 + 5,
          text: part.sides[j],
          anchor: 'end',
        })
      r.forEach((c, i) =>
        out.boxes.push({
          key: id(`${j},${i}`),
          x: left + i * w + w / 2,
          y: y + j * h + h / 2,
          w: w - 1,
          h: h - 1,
          text: c.text,
          look: 'small',
          tone: c.tone,
          tap: `${j},${i}`,
          size: w < 20 ? 11 : 13,
        }),
      )
    })
    return y + part.rows.length * h + 2
  }
  if (part.kind === 'levels') {
    const top0 = Math.max(1, ...part.nodes.map((n) => n.high))
    const w = Math.min(44, (W - 8) / part.nodes.length - 8)
    const space = (W - 8) / part.nodes.length
    const step = 32
    const foot = top + 4 + top0 * step
    const lit = new Set((part.lit ?? []).map(([level, who]) => level + '.' + who))
    for (let level = 0; level < top0; level++) {
      const row = part.nodes.filter((n) => n.high > level)
      row.forEach((n, k) => {
        const i = part.nodes.indexOf(n)
        const key = id(`${n.id}^${level}`)
        out.boxes.push({
          key,
          x: 4 + space * i + space / 2,
          y: foot - level * step - 14,
          w,
          h: 24,
          text: n.text,
          look: 'box',
          tone: n.tone ?? (lit.has(level + '.' + n.id) ? 'hot' : undefined),
          tap: n.id,
          size: w < 30 ? 11 : 13,
        })
        const next = row[k + 1]
        if (next)
          out.wires.push({
            key: key + '>',
            from: key,
            to: id(`${next.id}^${level}`),
            bend: 'straight',
            arrow: true,
            tone: lit.has(level + '.' + n.id) && lit.has(level + '.' + next.id) ? 'hot' : undefined,
          })
      })
    }
    return foot + 4
  }
  if (part.kind === 'plane') {
    const high = part.high ?? 300,
      s = high / part.size,
      broad = (part.wide ?? part.size) * s,
      left = (W - broad) / 2
    out.boxes.push({
      key: id('all'),
      x: W / 2,
      y: top + high / 2,
      w: broad,
      h: high,
      text: '',
      look: 'area',
      tap: 'plane',
    })
    for (const a of part.areas ?? [])
      out.boxes.push({
        key: id('a' + a.id),
        x: left + (a.x + a.w / 2) * s,
        y: top + (a.y + a.h / 2) * s,
        w: a.w * s,
        h: a.h * s,
        text: a.text ?? '',
        look: 'area',
        tone: a.tone,
      })
    for (const d of part.dots)
      out.boxes.push({
        key: id('d' + d.id),
        x: left + d.x * s,
        y: top + d.y * s,
        w: d.text ? 20 : 11,
        h: d.text ? 20 : 11,
        text: d.text ?? '',
        look: 'dot',
        tone: d.tone,
        tap: d.id,
        size: 12,
      })
    for (const [from, to, tone] of part.lines ?? [])
      out.wires.push({
        key: id('l' + from + '-' + to),
        from: id('d' + from),
        to: id('d' + to),
        bend: 'straight',
        tone,
      })
    return top + high
  }
  if (part.kind === 'spans') {
    const from = part.from ?? 0
    const label = Math.min(
      104,
      Math.max(0, ...part.rows.map((r) => (r.name ? width(r.name.length, 13) : 0))),
    )
    const left = label + 10,
      scale = (W - left - 12) / (part.to - from)
    const at = (t: number) => left + (t - from) * scale
    const h = 26,
      step = h + 7,
      foot = top + 4 + part.rows.length * step
    const every = [1, 2, 5, 10, 15, 30, 60, 120, 240].find((n) => (part.to - from) / n <= 8) ?? 480
    const ticks: [number, string][] =
      part.ticks ??
      Array.from({ length: Math.floor((part.to - from) / every) + 1 }, (_, i) => [
        from + i * every,
        String(from + i * every),
      ])
    for (const [t, text] of ticks) {
      out.bends.push({
        key: id('tick' + t),
        points: [
          [at(t), top + 2],
          [at(t), foot],
        ],
        color: -1,
      })
      out.words.push({ key: id('at' + t), x: at(t), y: foot + 15, text })
    }
    if (part.unit)
      out.words.push({ key: id('unit'), x: W - 6, y: foot + 31, text: part.unit, anchor: 'end' })
    part.rows.forEach((r, i) => {
      const y = top + 4 + i * step + h / 2
      if (r.name)
        out.words.push({ key: id('row' + i), x: left - 8, y: y + 5, text: r.name, anchor: 'end' })
      for (const b of r.bars)
        out.boxes.push({
          key: id(b.id),
          x: at((b.from + b.to) / 2),
          y,
          w: Math.max(3, (b.to - b.from) * scale - 2),
          h,
          // A name that would be too small to read stays out.
          text: b.text && width(b.text.length, 13) <= (b.to - b.from) * scale + 14 ? b.text : '',
          look: 'box',
          flat: true,
          tone: b.tone,
          tap: b.id,
          size: 13,
        })
    })
    if (part.line !== undefined)
      out.bends.push({
        key: id('now'),
        points: [
          [at(part.line), top],
          [at(part.line), foot + 2],
        ],
        color: 1,
      })
    return foot + (part.unit ? 36 : 20)
  }
  if (part.kind === 'curve') {
    const high = part.high ?? 170
    const all = part.lines.flatMap((l) => l.points)
    const most = part.top ?? Math.max(1, ...all.map((p) => p[1])),
      x0 = Math.min(...all.map((p) => p[0])),
      x1 = Math.max(...all.map((p) => p[0]), x0 + 1e-9)
    const big = short(most),
      left = Math.max(34, big.length * 7.4 + 10)
    const foot = top + 22 + high
    const at = (x: number) => left + ((x - x0) / (x1 - x0)) * (W - left - 14),
      up = (y: number) => foot - (Math.min(y, most) / most) * high
    for (const [n, text] of [
      [0, '0'],
      [most / 2, short(most / 2)],
      [most, big],
    ] as const) {
      out.bends.push({
        key: id('rule' + n),
        points: [
          [left, up(n)],
          [W - 10, up(n)],
        ],
        color: -1,
      })
      out.words.push({ key: id('y' + n), x: left - 6, y: up(n) + 4.5, text, anchor: 'end' })
    }
    out.words.push({ key: id('unit'), x: 4, y: top + 11, text: part.y, anchor: 'start' })
    const ends = [...new Set(part.lines[0].points.map((p) => p[0]))]
    const shown = ends.filter((x, i) => i === 0 || i === ends.length - 1 || at(x) - at(ends[0]) > 44)
    shown.forEach((x, i) => {
      const next = shown[i + 1]
      if (next !== undefined && i && at(next) - at(x) < 44) return
      out.words.push({ key: id('x' + x), x: Math.min(W - 14, at(x)), y: foot + 15, text: short(x) })
    })
    out.words.push({ key: id('xname'), x: W - 6, y: foot + 31, text: part.x, anchor: 'end' })
    if (part.at !== undefined)
      out.bends.push({
        key: id('at'),
        points: [
          [at(part.at), top + 16],
          [at(part.at), foot],
        ],
        color: -2,
      })
    let x = left,
      row = 0
    part.lines.forEach((l, i) => {
      // A line that leaves the picture at the top ends there.
      const inside: [number, number][] = []
      for (const [k, p] of l.points.entries()) {
        const before = l.points[k - 1]
        if (p[1] > most && before && before[1] <= most) {
          const share = (most - before[1]) / (p[1] - before[1])
          inside.push([before[0] + share * (p[0] - before[0]), most])
        }
        if (p[1] > most) break
        inside.push(p)
      }
      out.bends.push({
        key: id('line' + i),
        points: inside.map(([a, b]) => [at(a), up(b)]),
        color: i,
        soft: l.soft,
      })
      // The names stand below, each with a dot in the color of its line.
      const w = width(l.name.length, 12.5) + 10
      // The first row ends before the name of the axis. What doesn’t fit gets a row of its own.
      if (i && x + w > W - (row ? 0 : width(part.x.length, 12.5) + 14)) {
        x = left
        row++
      }
      out.words.push({
        key: id('name' + i),
        x: x + 12,
        y: foot + 31 + row * 18,
        text: l.name,
        anchor: 'start',
        dot: i,
      })
      x += w + 8
    })
    return foot + 36 + row * 18
  }
  if (part.kind === 'lines') {
    const wide = 7.3,
      most = Math.floor((W - 16) / wide),
      step = 20
    let row = 0
    part.lines.forEach((line, i) => {
      let col = 0
      line.forEach((ink, k) => {
        // Words that don't fit go on in the next row, a little further in.
        let text = '',
          n = 0
        const put = () => {
          if (text)
            out.boxes.push({
              key: id(`${i}.${k}.${n++}`),
              x: 8 + (col - text.length / 2) * wide,
              y: top + 15 + row * step,
              w: text.length * wide,
              h: step - 1,
              text,
              look: 'ink',
              tone: ink.tone,
              tap: ink.id,
              size: 12,
            })
          text = ''
        }
        for (const word of ink.text.match(/\s+|\S{1,40}/g) ?? []) {
          if (col + word.length > most) {
            put()
            row++
            col = 2
            if (!word.trim()) continue
          }
          text += word
          col += word.length
        }
        put()
      })
      row++
    })
    const high = row * step + 10
    out.boxes.push({
      key: id('paper'),
      x: W / 2,
      y: top + high / 2,
      w: W - 4,
      h: high,
      text: '',
      look: 'paper',
    })
    return top + high
  }
  if (part.kind === 'pixels') {
    const n = part.pics.length,
      space = (W - 8 - (n - 1) * 12) / n,
      high = part.high ?? 190
    const size = Math.min(
      space / Math.max(...part.pics.map((p) => Math.max(...p.rows.map((r) => r.length)))),
      high / Math.max(...part.pics.map((p) => p.rows.length)),
    )
    const tall = size * Math.max(...part.pics.map((p) => p.rows.length))
    part.pics.forEach((p, i) => {
      const x = 4 + i * (space + 12) + space / 2
      out.maps.push({
        key: id('p' + i),
        x: x - (size * Math.max(...p.rows.map((r) => r.length))) / 2,
        y: top + 2,
        size,
        rows: p.rows,
      })
      if (p.name) out.words.push({ key: id('n' + i), x, y: top + tall + 18, text: p.name })
    })
    return top + tall + (part.pics.some((p) => p.name) ? 24 : 4)
  }
  // Bars: their heights say how much is in each
  if (part.kind === 'rods') {
    const space = (W - 8) / part.rods.length,
      foot = top + 10 + part.most * 21
    part.rods.forEach((rod, i) => {
      const x = 4 + space * i + space / 2
      if (rod.discs.length < part.most)
        out.boxes.push({
          key: id('pole' + i),
          x,
          y: top + (foot - top - rod.discs.length * 21) / 2,
          w: 6,
          h: foot - top - rod.discs.length * 21 - 2,
          text: '',
          look: 'area',
          tone: 'off',
        })
      rod.discs.forEach((d, k) =>
        out.boxes.push({
          key: id('disc' + d.size),
          x,
          y: foot - 21 * k - 10.5,
          w: 24 + ((space - 40) * d.size) / part.most,
          h: 20,
          text: String(d.size),
          look: 'small',
          tone: d.tone,
          tap: rod.name,
          size: 12,
        }),
      )
      out.boxes.push({
        key: id('rod' + i),
        x,
        y: foot + 15,
        w: space - 8,
        h: 27,
        text: rod.name,
        look: 'slot',
        tap: rod.name,
      })
    })
    return foot + 31
  }
  const { bars } = part,
    most = part.top ?? Math.max(1, part.line ?? 0, ...bars.map((b) => b.value)),
    high = 110,
    space = (W - 8) / bars.length,
    w = Math.min(46, space - (space > 12 ? 4 : 1)),
    foot = top + 20 + high
  bars.forEach((b, i) => {
    const h = Math.max(1.5, (Math.min(b.value, most) / most) * high)
    const x = 4 + space * i + space / 2
    // A number that would sit on the line goes just above it.
    const rule = part.line === undefined ? undefined : foot - (part.line / most) * high
    const over = rule !== undefined && rule < foot - h + 1 && rule > foot - h - 18
    out.boxes.push({
      key: id('bar' + i),
      x,
      y: foot - h / 2,
      w,
      h,
      text: '',
      look: 'bar',
      tone: b.tone,
      tap: b.name,
    })
    if (space > 20 || b.say)
      out.words.push({
        key: id('v' + i),
        x,
        y: (over ? rule : foot - h) - 5,
        text: b.say ?? b.value.toLocaleString('en-US'),
      })
    if (space > 13 || i % Math.ceil(16 / space) === 0)
      out.words.push({ key: id('n' + i), x, y: foot + 15, text: b.name })
  })
  if (part.line !== undefined)
    out.boxes.push({
      key: id('line'),
      x: W / 2,
      y: foot - (part.line / most) * high,
      w: W - 8,
      // A box without any height wouldn’t be drawn at all.
      h: 1,
      text: '',
      look: 'area',
      tone: 'bad',
    })
  return foot + 20
}

// The picture in words, for readers who can't see it and for the tests
export function told(scene: Scene): string[] {
  const list = (cells: Cell[]) => cells.map((c) => c.text || '_').join(' ')
  return scene.parts.map((part) => {
    const name = part.name ? part.name + ': ' : ''
    const marks = 'marks' in part && part.marks?.length ? part.marks : []
    if (part.kind === 'row')
      return name + (list(part.cells) || 'empty') + marks.map(([i, t]) => ` · ${t} at ${i}`).join('')
    if (part.kind === 'bits') return name + part.bits
    if (part.kind === 'slots')
      return name + part.slots.map((s) => `${s.name}: ${list(s.cells) || 'empty'}`).join(', ')
    if (part.kind === 'grid') return name + part.rows.map(list).join(' / ')
    if (part.kind === 'lines')
      return name + part.lines.map((l) => l.map((i) => i.text).join('')).join(' / ')
    if (part.kind === 'pixels')
      return name + part.pics.map((p) => p.name ?? `${p.rows.length} rows of pixels`).join(', ')
    if (part.kind === 'levels') return name + part.nodes.map((n) => n.text + '^' + n.high).join(' ')
    if (part.kind === 'bars')
      return name + part.bars.map((b) => `${b.name} ${b.say ?? b.value}`).join(', ')
    if (part.kind === 'rods')
      return (
        name +
        part.rods.map((r) => `${r.name}: ${r.discs.map((d) => d.size).join(' ') || 'empty'}`).join(', ')
      )
    if (part.kind === 'plane') return name + part.dots.length + ' points'
    if (part.kind === 'spans')
      return (
        name +
        part.rows
          .map(
            (r) =>
              (r.name ? r.name + ': ' : '') +
              (r.bars.map((b) => `${b.text ? b.text + ' ' : ''}${b.from} to ${b.to}`).join(', ') ||
                'empty'),
          )
          .join('; ')
      )
    if (part.kind === 'curve')
      return (
        name +
        part.lines
          .map(
            (l) => `${l.name}: ` + l.points.map(([x, y]) => `${x} ${part.x} ${y} ${part.y}`).join(', '),
          )
          .join('; ')
      )
    const by = new Map<string, Cell>(part.nodes.map((n) => [n.id, n]))
    const points = marks.map(([who, t]) => ` · ${t} at ${by.get(String(who))?.text}`).join('')
    if (part.kind === 'web')
      return (
        name +
        part.nodes.map((n) => n.text).join(' ') +
        ' · ' +
        part.ways
          .map(
            (w) =>
              by.get(w.from)?.text +
              (w.one ? ' > ' : ' - ') +
              by.get(w.to)?.text +
              (w.text ? ' ' + w.text : ''),
          )
          .join(', ') +
        points
      )
    if (part.kind === 'chain') {
      const live = part.nodes.filter((n) => n.tone !== 'gone'),
        lost = part.nodes.filter((n) => n.tone === 'gone')
      return (
        name +
        live.map((n) => n.text).join(' > ') +
        (lost.length ? ' · lost: ' + list(lost) : '') +
        points
      )
    }
    const tree = (who: string): string => {
      const n = by.get(who) as TreeNode
      const kids = n.kids.map((k) => (k ? tree(k[0]) : '_'))
      return n.kids.some(Boolean) ? `(${n.text} ${kids.join(' ')})` : n.text
    }
    return name + part.roots.map(tree).join(' + ') + points
  })
}
