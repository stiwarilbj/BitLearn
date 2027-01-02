import type { Scene } from '../structures/scene.ts'
import type { Box, Knot, Path, State } from './plan.ts'
import type { Role, Shift, Tie, Wall } from './stage.ts'
import { mosaicOf, sidesOf, teamsOf, type Mosaic, type Side, type Team } from './stones.ts'
import { limbsOf, packsOf, ridesOf, stationsOf, tasksOf } from './cable.ts'
import type { Limb, Pack, Ride, Station, Task } from './cable.ts'
import { bandRows, logRows, ringStops, shelves } from './sky.ts'
import type { BandRow, LogRow, Shelf, Stop } from './sky.ts'
import { lineOf, pastOf, stepsOf, thingsOf, traysOf, wordOf } from './tape.ts'
import type { Past, Sheet, Step as Hop, Thing, Tray, Word } from './tape.ts'
import { curly } from './quotes.ts'
import type { Board } from '../dsa/model.ts'
import type { Demo, Frame } from '../llm/model.ts'
import type { Run } from '../run/model.ts'
import type { Sim, SimName, Sims } from '../sims/model.ts'
import type { City } from './world.ts'

// Illustrations are plain data, so lesson text stays readable and tests can load it in Node.
export type Art =
  | {
      art: 'cvFrame'
      index: number
      a: number
      b: number
      result: number
      metric: string
      x: string
      y: string
    }
  | {
      art: 'pickFrame'
      index: number
      a: number
      b: number
      result: number
      metric: string
      x: string
      y: string
    }
  | {
      art: 'vectorFrame'
      index: number
      a: number
      b: number
      result: number
      metric: string
      x: string
      y: string
    }
  | {
      art: 'retrievalFrame'
      index: number
      a: number
      b: number
      result: number
      metric: string
      x: string
      y: string
    }
  | {
      art: 'nlpFrame'
      index: number
      a: number
      b: number
      result: number
      metric: string
      x: string
      y: string
    }
  | {
      art: 'rlFrame'
      index: number
      a: number
      b: number
      result: number
      metric: string
      x: string
      y: string
    }
  | {
      art: 'qaFrame'
      index: number
      a: number
      b: number
      result: number
      metric: string
      x: string
      y: string
    }
  | {
      art: 'unixFrame'
      index: number
      a: number
      b: number
      result: number
      metric: string
      x: string
      y: string
    }
  | {
      art: 'robotFrame'
      index: number
      a: number
      b: number
      result: number
      metric: string
      x: string
      y: string
    }
  | {
      art: 'nnPlot'
      values: number[]
      xs: number[]
      label: string
      metric: string
      at: number
      overlay?: number[]
      baseline?: string
    }
  | { art: 'journey'; unit: number; flow: string[]; kind: number }
  | { art: 'talk'; lines: string[][] }
  | { art: 'chips'; words: string[]; hot: number[] }
  | { art: 'machine'; input: string[]; name: string; output: string[] }
  | { art: 'versus'; sides: { head: string; items: string[] }[] }
  | { art: 'stack'; layers: string[]; hot: number }
  | { art: 'loop'; steps: string[] }
  | { art: 'steps'; steps: string[] }
  | { art: 'formula'; parts: string[][] }
  | { art: 'note'; head: string; rows: string[][] }
  | { art: 'shelf'; items: string[][] }
  | { art: 'balance'; left: string; right: string; tilt: number }
  | { art: 'arcs'; words: string[]; from: number; to: number[] }
  | { art: 'map'; dots: string[][]; arrows: string[][] }
  | { art: 'box'; lines: string[] }
  | { art: 'lines'; series: { name: string; v: number[] }[]; x: string; y: string }
  | { art: 'lanes'; names: string[]; sends: Send[] }
  | { art: 'code'; lines: string[]; hot: number[]; caption: string }
  | { art: 'waffle'; groups: string[][] }
  | { art: 'branch'; root: Twig }
  | { art: 'ruler'; marks: string[][]; unit: string; log: boolean }
  | { art: 'strip'; cells: string[]; hot: number[]; under: string[] }
  | { art: 'venn'; left: string; both: string; right: string; lit: string }
  | { art: 'trio'; names: string[]; both: string }
  // A single column needs a `top`, or it would be full height whatever its number is
  | { art: 'columns'; bars: string[][]; unit: string; say: string; top?: number }
  | { art: 'cloud'; dots: string[][]; lines: number[][]; x: string; y: string }
  | { art: 'runs'; rows: { name: string; cells: string[] }[]; hot: number[]; steps: boolean }
  | { art: 'links'; sides: string[][]; joins: number[][]; heads: string[]; hot: number[] }
  | { art: 'gate'; kinds: string[]; bits: number[]; names: string[]; outs: string[] }
  | { art: 'waves'; rows: string[][]; hot: number[] }
  | { art: 'thread'; lines: string[][] }
  | { art: 'cheat'; head: string; rows: string[][] }
  | { art: 'wire'; nodes: Node[]; arrows: Arrow[]; hot: number[]; zones: Zone[] }
  | { art: 'term'; name: string; lines: string[][]; hot: number[] }
  | { art: 'folders'; rows: Leaf[] }
  | { art: 'belt'; stops: { command: string; rows: string[] }[]; hot: number[] }
  | { art: 'anatomy'; parts: string[][] }
  | { art: 'atlas'; dots: City[]; lines: { from: City; to: City; say: string; cut: boolean }[] }
  | { art: 'letter'; sheets: { name: string; lines: string[][] }[] }
  | { art: 'nest'; layers: string[][]; hot: number }
  | {
      art: 'cascade'
      rows: { name: string; at: number; long: number; hot: boolean }[]
      marks: string[][]
    }
  | { art: 'bits'; address: number[]; front: number; names: string[] }
  | { art: 'pulse'; levels: number[]; top: number; noise: number; soft: number; cut: boolean }
  | { art: 'header'; fields: { name: string; size: number; hot: boolean }[]; per: number }
  | { art: 'topo'; spots: Spot[]; ways: Way[]; wide: number; high: number }
  | { art: 'ladder'; names: string[]; mails: Slant[]; marks: string[][]; end: number }
  | { art: 'buffer'; rows: { name: string; cells: string; say: string }[]; key: string[][] }
  | { art: 'panel'; name: string; ports: string[][]; key: string[] }
  | { art: 'glimpse'; letters: string }
  | { art: 'react'; parts: string[][] }
  | { art: 'slices'; names: string[]; stop: number }
  | {
      art: 'hills'
      hills: { name: string; at: number; wide: number }[]
      cut?: number
      low: string
      high: string
    }
  | { art: 'beats'; rows: string[][] }
  | { art: 'strokes'; items: string[][]; dots: number }
  | { art: 'twig'; trees: { knot: Knot; hot: string[]; say: string }[] }
  | { art: 'states'; states: State[]; paths: Path[]; hot: string[]; say: string }
  | { art: 'boxes'; boxes: Box[]; hot: string[]; say: string }
  | { art: 'film'; rows: string[][] }
  | { art: 'stage'; roles: Role[]; closed: number; dark: boolean; say: string }
  | {
      art: 'plane'
      x: string[]
      y: string[]
      names: [string, string]
      walls: Wall[]
      path: string
      doom: boolean
      say: string
    }
  | { art: 'knots'; nodes: string[]; ties: Tie[]; say: string }
  | {
      art: 'shifts'
      rows: Shift[]
      unit: string
      mark?: { at: number; say: string }
      say: string
      end?: number
    }
  | { art: 'mosaic'; walls: Mosaic[]; names: string[]; say: string }
  | { art: 'crew'; rows: Team[]; wide: number; say: string }
  | { art: 'trolley'; rows: Team[]; say: string }
  | { art: 'die'; kinds: ('cpu' | 'gpu')[]; say: string }
  | {
      art: 'roof'
      peak: number
      wide: number
      dots: { name: string; per: number; at?: number; hot?: boolean }[]
      say: string
    }
  | { art: 'tables'; sides: Side[]; signs: string[]; say: string }
  | { art: 'past'; past: Past; say: string }
  // Shelves, chains, trees and lockers, written with the helpers in src/structures/draw.ts
  | { art: 'shape'; scene: Scene }
  | { art: 'logs'; rows: LogRow[]; say: string }
  | {
      art: 'bands'
      rows: BandRow[]
      end: number
      ticks: [number, string][]
      marks: [number, string][]
      say: string
    }
  | { art: 'racks'; racks: Shelf[]; say: string }
  | { art: 'ring'; stops: Stop[]; keys: Stop[]; say: string }
  | { art: 'trays'; trays: Tray[]; steps: Hop[]; say: string }
  | { art: 'sheets'; sheets: Sheet[]; say: string }
  | { art: 'vault'; columns: [string, Thing[]][]; say: string }
  | {
      art: 'request'
      title: string
      no: number
      from: string
      to: string
      state: string
      words: Word[]
      say: string
    }
  | { art: 'ride'; stations: Station[]; rides: Ride[]; say: string }
  | { art: 'jobs'; tasks: Task[]; say: string }
  | { art: 'trunk'; limbs: Limb[]; say: string }
  | { art: 'fleet'; packs: Pack[]; say: string }
  | { art: 'crate'; name: string; tags: [string, string, boolean][]; tone: string; say: string }
  | { art: 'keys'; groups: { who: string; on: string }[]; folder: boolean }
  | {
      art: 'mock'
      frame: 'phone' | 'page' | 'card'
      name: string
      rows: string[][]
      blur: boolean
      dark?: boolean
    }
// One line of a folder tree. `last` holds, for each level, whether nothing follows there.
export type Leaf = {
  name: string
  kind: 'dir' | 'file' | 'link'
  last: boolean[]
  hot: boolean
  gone: boolean
  note: string
}
// A message between two lanes. Without a destination it is work done in place.
export type Send = { from: number; to?: number; lost: boolean; text: string }
// Parts of a system on a grid. Arrows are numbered, and the list below says what each one carries.
// A device on a plan, a line between two of them, and a message that takes its time
export type Spot = { kind: string; name: string; under: string; x: number; y: number; lit: boolean }
export type Way = {
  from: number
  to: number
  say: string
  how: '' | 'hot' | 'cut' | 'idle'
  arrow: boolean
}
export type Slant = {
  from: number
  to: number
  at: number
  till: number
  text: string
  lost: boolean
  hot: boolean
}
export type Node = { name: string; x: number; y: number }
export type Arrow = { from: number; to: number; both: boolean; shut: boolean; text: string }
export type Zone = { x: number; y: number; x2: number; y2: number; name: string }
export type Twig = { name: string; edge: string; kids: Twig[] }
// One value inside a sentence. The sentence is written out for every setting.
export type Setting = {
  touch: 'dial' | 'choose'
  label: string
  values: string[]
  start: number
  say: string[]
  view?: (i: number) => Show
}
// Parts of a page that respond to the reader. They sit between paragraphs, they are
// never graded, and nothing about them is saved.
export type Touch =
  | Setting
  | { touch: 'walk'; stops: string[][]; view?: (i: number) => Show }
  | { touch: 'parts'; shape: 'row' | 'stack' | 'grid' | 'nest'; items: string[][] }
  | { touch: 'flip'; sides: { name: string; say: string; show?: Show }[] }
  | { touch: 'race'; lanes: string[][]; unit: string; say: string }
  | Sim
  // The model that belongs to the lesson itself, with something to aim for
  | { touch: 'lab'; goal: string; done: string }
  // A program to run and change
  | Run
// Illustrations between two paragraphs. Everything is visible at once, so there's nothing to tap.
export type Still =
  | { still: 'tiles'; items: string[][] }
  | { still: 'compare'; sides: { name: string; say: string; sign?: string; show?: Show }[] }
  | { still: 'story'; stops: string[][]; view?: (i: number) => Show }
  | { still: 'bars'; bars: string[][]; unit: string; say: string }
  | { still: 'labels'; shape: 'row' | 'stack' | 'grid' | 'nest'; items: string[][] }
export type Widget = {
  widget:
    'tally' | 'tokenize' | 'picker' | 'draws' | 'surprise' | 'cache' | 'reader' | 'train' | 'pieces'
}
export type Show =
  | { database: 'flow' | 'trace' | 'sql'; index: number }
  | {
      design: 'path'
      unit: number
      labels: string[]
      route: string
      ordered: boolean
      details: string[]
    }
  | { design: 'trace'; unit: number }
  | Art
  | Widget
  | Demo
  | Frame
  | { board: Board; lit: number[]; order: boolean }
  // Pictures that belong to one course: the lesson's own diagram, a table and a model to tune.
  | { own: true }
  | { table: string }
  | { fit: string }
export type Page = {
  title: string
  text: string
  show?: Show
  act?: Touch
  still?: Still
  // How many paragraphs come before the interactive part or the second picture
  at?: number
  // A page where the reader does most of the work
  hands?: boolean
}
// The pages of a lesson, in three groups with a hands-on page after the first and the second
export type Taught = { tries: [Page, Page]; before: Page[]; between: Page[]; after: Page[] }
// What a course writes down. The hands-on pages come from a file of their own.
export type Told = Omit<Taught, 'tries'>
// A bar inside a text is written as ¦.
const list = (s: string) =>
  curly(s)
    .split('|')
    .map((x) => x.replaceAll('¦', '|'))
// Takes a picture, an interactive part or a second picture, and the number of paragraphs before it.
export function page(
  title: string,
  text: string,
  ...extra: (Show | Touch | Still | number | undefined)[]
): Page {
  const made: Page = { title: curly(title), text: curly(text.trim()), at: 1 }
  for (const x of extra)
    if (typeof x === 'number') made.at = x
    else if (x && 'touch' in x) made.act = x
    else if (x && 'still' in x) made.still = x
    else if (x) made.show = x
  return made
}
export const lesson = (before: Page[], between: Page[], after: Page[]): Told => ({
  before,
  between,
  after,
})

const head = (s: string) => {
  const i = s.indexOf(':')
  return [s.slice(0, i).trim(), s.slice(i + 1).trim()]
}
const pairs = (s: string) => list(s).map((x) => x.split(':').map((y) => y.trim()))
// "you: Hello|model: Hi"
export const talk = (s: string): Art => ({
  art: 'talk',
  lines: list(s).map((l) => {
    const i = l.indexOf(':')
    return [l.slice(0, i), l.slice(i + 1).trim()]
  }),
})
// A "?" is the word that has not been written yet.
export const chips = (s: string, hot: number[] = []): Art => ({ art: 'chips', words: list(s), hot })
export const machine = (input: string, name: string, output: string): Art => ({
  art: 'machine',
  input: list(input),
  name,
  output: list(output),
})
// "Heading: item; item"
export const versus = (left: string, right: string): Art => ({
  art: 'versus',
  sides: [left, right].map((s) => {
    const i = s.indexOf(':')
    return {
      head: s.slice(0, i),
      items: s
        .slice(i + 1)
        .split(';')
        .map((x) => x.trim()),
    }
  }),
})
export const stack = (s: string, hot = -1): Art => ({ art: 'stack', layers: list(s), hot })
export const loop = (s: string): Art => ({ art: 'loop', steps: list(s) })
export const steps = (s: string): Art => ({ art: 'steps', steps: list(s) })
// "p:chance|×|v:value". A part without a label is an operator.
export const formula = (s: string): Art => ({ art: 'formula', parts: pairs(s) })
// "banana: 3|kiwi: 5". Up to 20, a number is also drawn as tally marks.
export const note = (title: string, s: string): Art => ({
  art: 'note',
  head: title,
  rows: list(s).map(head),
})
// Book sizes run from 1 to 10.
export const shelf = (s: string): Art => ({ art: 'shelf', items: pairs(s) })
// A positive tilt lowers the right side.
export const balance = (left: string, right: string, tilt: number): Art => ({
  art: 'balance',
  left,
  right,
  tilt,
})
export const arcs = (s: string, from: number, to: number[]): Art => ({
  art: 'arcs',
  words: list(s),
  from,
  to,
})
// "cat:2:3|dog:3:3", with coordinates from 0 to 10. Arrows join two labels: "cat>dog".
export const map = (s: string, arrows = ''): Art => ({
  art: 'map',
  dots: pairs(s),
  arrows: arrows ? list(arrows).map((a) => a.split('>')) : [],
})
export const box = (s: string): Art => ({ art: 'box', lines: list(s) })
// "Train:9 6 4|Test:9 7 8"
export const lines = (s: string, x: string, y: string): Art => ({
  art: 'lines',
  series: pairs(s).map(([name, v]) => ({ name, v: v.split(' ').map(Number) })),
  x,
  y,
})
// Lanes by number: "0>1 Request|1 Save it|1>0x Lost reply". An x means it never arrives.
export const lanes = (names: string, s: string): Art => ({
  art: 'lanes',
  names: list(names),
  sends: list(s).map((m) => {
    const [, from, to, lost, text] = m.match(/^(\d)(?:>(\d)(x?))? (.+)$/)!
    return { from: +from, to: to === undefined ? undefined : +to, lost: !!lost, text: curly(text) }
  }),
})
export const code = (s: string, hot: number[] = [], caption = ''): Art => ({
  art: 'code',
  lines: s.split('\n'),
  hot,
  caption: curly(caption),
})
// "Caught:18|Missed:2|Fine:80" draws one square for each.
export const waffle = (s: string): Art => ({ art: 'waffle', groups: pairs(s) })
// "Raining?{yes~Umbrella;no~Walk}"
export function branch(s: string): Art {
  let at = 0
  const read = (): Twig => {
    let name = ''
    while (at < s.length && !'{};'.includes(s[at])) name += s[at++]
    const kids: Twig[] = []
    if (s[at] === '{') {
      do {
        at++
        kids.push(read())
      } while (s[at] === ';')
      at++
    }
    const cut = name.indexOf('~')
    return { name: curly(name.slice(cut + 1)), edge: cut < 0 ? '' : name.slice(0, cut), kids }
  }
  return { art: 'branch', root: read() }
}
export const ruler = (s: string, unit = '', log = false): Art => ({
  art: 'ruler',
  marks: pairs(s),
  unit,
  log,
})
// A row of memory, blocks or slots. "-" is an empty one, and `under` holds the labels below.
export const strip = (s: string, hot: number[] = [], under = ''): Art => ({
  art: 'strip',
  cells: list(s),
  hot,
  under: under ? list(under) : [],
})
// Several rows over the same time: "Core 0:A A B -|Core 1:B B - -". Numbers mark the moments
// between cells, or the cells themselves with `steps`. `hot` holds columns to point out.
export const runs = (s: string, hot: number[] = [], steps = false): Art => ({
  art: 'runs',
  rows: list(s).map((r) => {
    const [name, cells] = head(r)
    return { name, cells: cells.split(/ +/) }
  }),
  hot,
  steps,
})
// Boxes on the left lead to boxes on the right: links('Page 0|Page 1', 'Frame 4|Frame 7', '0>1|1>0').
export const links = (
  left: string,
  right: string,
  joins: string,
  heads = '',
  hot: number[] = [],
): Art => ({
  art: 'links',
  sides: [list(left), list(right)],
  joins: joins ? list(joins).map((j) => j.split('>').map(Number)) : [],
  heads: heads ? list(heads) : [],
  hot,
})
// Logic gates that share their inputs: gate('XOR|AND', '11', 'A|B', 'Sum|Carry'). Wires carrying a 1 are lit.
export const gate = (kinds: string, bits: string, names = 'A|B', outs = ''): Art => ({
  art: 'gate',
  kinds: list(kinds),
  bits: [...bits].map(Number),
  names: list(names),
  outs: outs ? list(outs) : [],
})
// Signals over time: waves('Clock:0101|Data:0011'). A "?" is a level nobody can rely on.
export const waves = (s: string, hot: number[] = []): Art => ({ art: 'waves', rows: pairs(s), hot })
// `lit` names the shaded areas: l, b and r.
export const venn = (left: string, both: string, right: string, lit = 'lbr'): Art => ({
  art: 'venn',
  left,
  both,
  right,
  lit,
})
// Three circles, with the part in the middle in color: trio('Fuel|Air|Heat', 'Fire').
export const trio = (names: string, both: string): Art => ({
  art: 'trio',
  names: list(names),
  both: curly(both),
})
// Upright bars, for a few amounts or for something that changes over time: columns('Week 1:10|Week 2:25', '%').
export const columns = (s: string, unit = '', say = ''): Art => ({
  art: 'columns',
  bars: pairs(s),
  unit,
  say: curly(say),
})
// Points as "x y group", from 0 to 10, and lines as [x1, y1, x2, y2].
export const cloud = (s: string, lines: number[][] = [], x = '', y = ''): Art => ({
  art: 'cloud',
  dots: list(s).map((d) => d.split(' ')),
  lines,
  x,
  y,
})
// What an agent has in front of it: thread('user: Where is it?|call: scan(42)|result: {"state": 1}').
// The kinds are user, model, other (a second model), call, result and app. Calls and results keep their straight quotes.
export const thread = (s: string): Art => ({
  art: 'thread',
  lines: s.split('|').map((l) => {
    const [who, text] = head(l)
    return [who, /call|result/.test(who) ? text : curly(text)]
  }),
})
// A card to come back to: cheat('Before you ship', 'Scope: Only what it needs|Who pays? The one who asked').
export const cheat = (title: string, s: string): Art => ({
  art: 'cheat',
  head: curly(title),
  rows: list(s).map((x) => x.match(/^([^:?]+\??):? (.+)$/)!.slice(1)),
})
// A system seen from above: wire('User:0:0|Agent:1:0', '0>1 Asks|1<>2 Reads|1>3x Blocked', [1],
// '1:0:2:1:Your server'). Nodes have a column and a row, and an x marks a way that is closed.
export const wire = (s: string, arrows: string, hot: number[] = [], zones = ''): Art => ({
  art: 'wire',
  nodes: pairs(s).map(([name, x, y]) => ({ name, x: +x, y: +y })),
  arrows: list(arrows).map((a) => {
    const [, from, both, to, shut, text] = a.match(/^(\d+)(<?)>(\d+)(x?) (.+)$/)!
    return { from: +from, to: +to, both: !!both, shut: !!shut, text }
  }),
  hot,
  zones: zones
    ? pairs(zones).map(([x, y, x2, y2, name]) => ({ x: +x, y: +y, x2: +x2, y2: +y2, name }))
    : [],
})
// A drawn screen, with one part on each line: mock('phone Tickets', 'h Where to?\nfield From | Home\nmain Buy').
// The kinds are in Screen.tsx. "main.small Buy" adds a look to a part, "*" marks the chosen one of several,
// ":trash:" is a symbol, "card.dark" is a dark screen, "phone.blur" shows what's left when you squint, and "#1" at the end puts a number on it. "box" and "end" draw a frame around parts.
export function mock(frame: string, rows: string): Art {
  const [, kind, way, name] = frame.match(/^(phone|page|card)(\.blur|\.dark)? ?(.*)$/)!
  return {
    art: 'mock',
    frame: kind as 'phone' | 'page' | 'card',
    name: curly(name),
    blur: way === '.blur',
    ...(way === '.dark' && { dark: true }),
    rows: rows
      .trim()
      .split('\n')
      .map((r) => {
        const [, part, text] = r.trim().match(/^(\S+) ?(.*)$/)!
        return [part, ...(text ? list(text).map((x) => x.trim()) : [])]
      }),
  }
}
// A terminal window: term('~/photos', '$ ls\ncat.jpg\n! an error\n# a remark', [1]). Lines keep
// their straight quotes, and the numbers mark lines to point out.
export const term = (name: string, s: string, hot: number[] = []): Art => ({
  art: 'term',
  name,
  hot,
  lines: s
    .replace(/^\n+|\s+$/g, '')
    .split('\n')
    .map((l) => {
      const kind = { '$ ': 'ask', '! ': 'bad', '# ': 'note' }[l.slice(0, 2)]
      return kind ? [kind, kind === 'note' ? curly(l.slice(2)) : l.slice(2)] : ['out', l]
    }),
})
// A folder tree, with two spaces for each level: "photos/\n  cat.jpg * the new one". A star marks
// a line, a minus in front of the remark crosses it out, and "->" draws a signpost.
export function folders(s: string): Art {
  const raw = s
    .replace(/^\n+|\s+$/g, '')
    .split('\n')
    .map((l) => {
      const [, pad, name, mark = '', note = ''] = l.match(/^( *)(.+?)(?: ([*#-])(?: (.*))?)?$/)!
      return { depth: pad.length / 2, name, mark, note: curly(note) }
    })
  return {
    art: 'folders',
    rows: raw.map((r, i) => ({
      name: r.name,
      kind: r.name.includes(' -> ') ? 'link' : /(\/|^~)$/.test(r.name) ? 'dir' : 'file',
      note: r.note,
      hot: r.mark === '*',
      gone: r.mark === '-',
      last: Array.from({ length: r.depth }, (_, d) => {
        const next = raw.slice(i + 1).find((x) => x.depth <= d + 1)
        return !next || next.depth < d + 1
      }),
    })),
  }
}
// Commands joined by pipes, with what each one prints below it, indented by two spaces
export function belt(s: string, hot: number[] = []): Art {
  const stops: { command: string; rows: string[] }[] = []
  for (const l of s.replace(/^\n+|\s+$/g, '').split('\n'))
    if (l.startsWith('  ')) stops.at(-1)!.rows.push(l.slice(2))
    else stops.push({ command: l, rows: [] })
  return { art: 'belt', stops, hot }
}
// One command with a label under each piece: anatomy('ls:program|-l:option|~/photos:folder').
export const anatomy = (s: string): Art => ({
  art: 'anatomy',
  parts: s.split('|').map((p) => {
    const i = p.lastIndexOf(':')
    return [p.slice(0, i), curly(p.slice(i + 1))]
  }),
})
// Cables on a map of the world: atlas('London>New York:56 ms|London>Lagos:cut!|Tokyo'). An exclamation
// mark at the end shows a line that is broken.
export function atlas(s: string): Art {
  const dots = new Set<City>()
  const lines = list(curly(s)).flatMap((l) => {
    const [way, say = ''] = l.split(':'),
      [from, to] = way.split('>') as City[]
    dots.add(from)
    if (!to) return []
    dots.add(to)
    return [{ from, to, say: say.replace(/!$/, ''), cut: say.endsWith('!') }]
  })
  return { art: 'atlas', dots: [...dots], lines }
}
// Requests and answers as they are sent: letter('You ask', 'GET /tea HTTP/1.1\nHost: tea.example').
// An empty line ends the headers, and what follows is the body.
export function letter(...sheets: string[]): Art {
  const read = (text: string) => {
    let body = false
    return text.split('\n').map((l, i) => {
      if (!l && !body) return (body = true) && ['gap', '']
      return [body ? 'body' : i ? 'head' : 'start', l]
    })
  }
  return {
    art: 'letter',
    sheets: sheets.flatMap((name, i) =>
      i % 2 ? [] : [{ name: curly(name), lines: read(sheets[i + 1]) }],
    ),
  }
}
// Envelopes in envelopes, from the outside in: nest('Wi-Fi:to the router|IP:to 203.0.113.7|TCP:to port 443')
export const nest = (s: string, hot = -1): Art => ({
  art: 'nest',
  layers: list(curly(s)).map((l) => l.split(':')),
  hot,
})
// What loads when: cascade('page:0:120|style.css:120:90!|photo.jpg:120:300', 'First words:210')
export const cascade = (s: string, marks = ''): Art => ({
  art: 'cascade',
  rows: list(curly(s)).map((r) => {
    const [name, at, long] = r.split(':')
    return { name, at: +at, long: parseFloat(long), hot: long.endsWith('!') }
  }),
  marks: marks ? list(curly(marks)).map((m) => m.split(':')) : [],
})
// An address as 32 bits, cut after the first `front` of them
export const bits = (address: string, front: number, names = 'the network|the machine'): Art => ({
  art: 'bits',
  address: address.split('.').map(Number),
  front,
  names: list(names),
})
// Like list, but an empty text gives an empty list
const some = (s: string) => list(s).filter(Boolean)
// A signal on a wire: pulse('0 1 1 0', 0.2). Higher numbers use more levels, `noise` shakes the line,
// `soft` rounds its corners, and `cut` draws the line between high and low.
export const pulse = (s: string, noise = 0, soft = 0.2, cut = true): Art => {
  const levels = s.split(' ').map(Number)
  return { art: 'pulse', levels, top: Math.max(1, ...levels), noise, soft, cut }
}
// The fields of a packet: header('To:6|From:6|Type:2|Data:46!'). With `per`, the fields fill rows of
// that size, as in the drawings of the standards.
export const header = (s: string, per = 0): Art => ({
  art: 'header',
  fields: list(curly(s)).map((f) => {
    const [name, size] = f.split(':')
    return { name, size: parseFloat(size), hot: size.endsWith('!') }
  }),
  per,
})
// A plan of a network: topo('laptop Ana:0:0|router R1/10.0.0.1:1:0*', 'Ana-R1:5 ms|R1>R2*|R2-R3x').
// Lines are hot with *, broken with x, and unused with ~. An arrow instead of a dash has a direction.
export function topo(s: string, ways = ''): Art {
  const spots = list(curly(s)).map((d) => {
    const [who, x, y] = d.split(':'),
      cut = who.indexOf(' '),
      kind = cut < 0 ? who : who.slice(0, cut),
      [name, under = ''] = (cut < 0 ? '' : who.slice(cut + 1)).split('/')
    return { kind, name, under, x: +x, y: parseFloat(y), lit: y.endsWith('*') }
  })
  const find = (n: string) => {
    const i = spots.findIndex((p) => p.name === n || (!p.name && p.kind === n))
    if (i < 0) throw Error('No device called ' + n)
    return i
  }
  return {
    art: 'topo',
    spots,
    ways: some(ways).map((w) => {
      const [, from, sign, to, say = '', mark = ''] = w.match(
        /^([^->]+)([->])([^:]+?)(?::(.*?))?([*x~]?)$/,
      )!
      return {
        from: find(from),
        to: find(to),
        say,
        how: mark === '*' ? 'hot' : mark === 'x' ? 'cut' : mark === '~' ? 'idle' : '',
        arrow: sign === '>',
      }
    }),
    wide: Math.max(...spots.map((p) => p.x)),
    high: Math.max(...spots.map((p) => p.y)),
  }
}
// Messages that take time, so they lean: ladder('Sender|Receiver', '0>1:0:40:Packet 1|1>0x:40:80:Receipt').
// The last part marks moments: '0:120:the alarm rings'.
export function ladder(names: string, s: string, marks = ''): Art {
  const mails = list(curly(s)).map((m) => {
    const [way, at, till, ...rest] = m.split(':'),
      text = rest.join(':'),
      [from, to] = way.split('>')
    return {
      from: +from,
      to: parseInt(to, 10),
      at: +at,
      till: +till,
      text: text.replace(/!$/, ''),
      lost: to.endsWith('x'),
      hot: text.endsWith('!'),
    }
  })
  const notes = some(marks).map((m) => m.split(':'))
  return {
    art: 'ladder',
    names: list(curly(names)),
    mails,
    marks: notes,
    end: Math.max(...mails.map((m) => m.till), ...notes.map((n) => +n[1])),
  }
}
// Packets that wait: buffer('Router:AABA--:full in 2 s', 'A:Backup|B:Voice'). A dash is an empty place.
export const buffer = (s: string, key = ''): Art => ({
  art: 'buffer',
  rows: list(curly(s)).map((r) => {
    const [name, cells, say = ''] = r.split(':')
    return { name, cells, say }
  }),
  key: some(key).map((k) => k.split(':')),
})
// The front of a switch: panel('Floor 2', 'Ana:0|Ben:0|Till:1|-|Uplink:*', 'Office|Shop'). Numbers name
// the group of a port, a star stands for all of them, and a dash is a free port.
export const panel = (name: string, ports: string, key = ''): Art => ({
  art: 'panel',
  name: curly(name),
  ports: list(curly(ports)).map((p) => p.split(':')),
  key: some(key),
})
// Letters that grow with their distance from the center, so that all of them can be read at once
export const glimpse = (letters: string): Art => ({ art: 'glimpse', letters })
// The parts of a reaction: react('See:100:the eye|Decide:70:the mind'). Times are in milliseconds.
export const react = (s: string): Art => ({
  art: 'react',
  parts: list(curly(s)).map((p) => p.split(':')),
})
// Layers of defense with holes. An arrow goes through all of them, or ends at the layer `stop`.
export const slices = (s: string, stop = -1): Art => ({ art: 'slices', names: list(s), stop })
// Two bell curves on a scale from 0 to 10: hills('Noise:4:1|Signal:7:1', 'quiet|loud', 5.5).
export const hills = (s: string, ends: string, cut?: number): Art => ({
  art: 'hills',
  hills: list(s).map((h) => {
    const [name, at, wide] = h.split(':')
    return { name, at: +at, wide: +wide }
  }),
  cut,
  low: list(ends)[0],
  high: list(ends)[1],
})
// Tasks as keystrokes: beats('With the mouse:H P B|With a shortcut:M K K'). The letters are K for a key,
// B for a click, P for pointing, H for changing hands and M for thinking.
export const beats = (s: string): Art => ({
  art: 'beats',
  rows: list(curly(s)).map((r) => r.split(':')),
})
// Gestures: strokes('circle:A circle|check:A check, turned:20', 16) with 16 points along each line
export const strokes = (s: string, dots = 0): Art => ({
  art: 'strokes',
  items: list(s).map((r) => r.split(':')),
  dots,
})
// Who may read, write and run something: keys('rwxr-x---', 'Ann|The team|Everyone else').
export const keys = (s: string, who = 'Owner|Group|Everyone else', folder = false): Art => ({
  art: 'keys',
  folder,
  groups: list(who).map((w, i) => ({ who: w, on: s.slice(i * 3, i * 3 + 3) })),
})
// Syntax trees, written the way Lisp does it: twig('(+ 2 (* 3 4))'), or two of them side by side with a line
// under each: twig('(+ 2 3)::brackets first|(* 2 3)::…'). A sign is an op, a number is a leaf, and names that
// start with a colon are only words.
export function knot(s: string): Knot {
  const parts = s.match(/"[^"]*"|\\[()]|[()]|[^\s()"\\]+/g)!
  let i = 0
  const kind = (n: string, kids: number) =>
    /^-?\d|^"|^(true|false)$/.test(n)
      ? 'leaf'
      : /^[-+*/%<>=!&|]+$|^[[\\]/.test(n)
        ? 'op'
        : /\(\)$|^flash|^dark|^show/.test(n)
          ? 'call'
          : /^(let|if|while|repeat|fn|return|do|then|else)\b/.test(n)
            ? 'stmt'
            : /^[A-Z:]/.test(n)
              ? 'part'
              : kids
                ? 'stmt'
                : 'name'
  const word = (n: string) => n.replace(/^[:\\]/, '').replaceAll('_', ' ')
  const one = (): Knot => {
    if (parts[i] !== '(') {
      const n = parts[i++]
      return { name: word(n), kids: [], kind: kind(n, 0) }
    }
    i++
    const n = parts[i++],
      kids: Knot[] = []
    while (parts[i] !== ')') kids.push(one())
    i++
    return { name: word(n), kids, kind: kind(n, kids.length) }
  }
  return one()
}
export const twig = (s: string, hot = ''): Art => ({
  art: 'twig',
  trees: s.split('|').map((t) => {
    const [tree, say = ''] = t.split('::')
    return { knot: knot(tree.trim()), hot: hot ? hot.split(' ') : [], say: say.trim() }
  }),
})
// Circles with arrows. The first one is the start, and a star marks an end:
// states('start:0:0|digits:1:0*', 'start>digits digit|digits>digits digit', 'digits')
export const states = (s: string, paths: string, hot = '', say = ''): Art => ({
  art: 'states',
  states: list(s).map((x) => {
    const [name, a, b] = x.replace(/\*$/, '').split(':')
    return { name, x: +a, y: +b, end: x.endsWith('*') }
  }),
  paths: list(paths).map((x) => {
    const [, from, to, say] = x.match(/^(.+?)>(\S+)\s*(.*)$/)!
    return { from, to, say }
  }),
  hot: hot ? hot.split(' ') : [],
  say,
})
// Blocks of code with arrows: boxes('B0: x = 3; y = 4|B1: show(x)', 'B0>B1 yes|…')
export const boxes = (s: string, paths: string, hot = '', say = ''): Art => ({
  art: 'boxes',
  boxes: list(s).map((x) => {
    const [, name, lines] = x.match(/^(.+?)(?::\s*([^]*))?$/)!
    return {
      name,
      lines: lines ? lines.split(';').map((l) => l.trim()) : [],
      to: list(paths)
        .filter(Boolean)
        .map((p) => p.match(/^(.+?)>(\S+)\s*(.*)$/)!)
        .filter((m) => m[1] === name)
        .map((m) => ({ to: m[2], say: m[3] || undefined })),
    }
  }),
  hot: hot ? hot.split(' ') : [],
  say,
})
// The lamp of the lighthouse: film('slow:6 -2 6|quick:1 -1 1:a comment'). A minus means darkness.
export const film = (s: string): Art => ({ art: 'film', rows: list(s).map((r) => r.split(':')) })
// The puppet theater: stage('fox:Ivo:Boo!|king:Mara:Who’s there?'). A star means that the puppet is missing.
// The curtain closes from 0 to 1, and a minus in front of the number switches off the light.
export const stage = (s: string, say = '', closed = 0, dark = false): Art => ({
  art: 'stage',
  roles: list(curly(s)).map((r) => {
    const [who, hand = '', words = ''] = r.split(':')
    return { who: who.replace('*', ''), hand, say: words, gone: who.endsWith('*') }
  }),
  closed,
  dark,
  say: curly(say),
})
// All orders of two threads as a map. Walls are ranges of finished steps in which both can’t be at once:
// plane('Ivo:take crown|speak|give back', 'Mara:take crown|…', '1-2:1-2:both wear it', 'RRRUUU')
export const plane = (x: string, y: string, walls = '', path = '', say = '', doom = false): Art => {
  const [[one, a], [two, b]] = [head(x), head(y)],
    pair = (s: string) => s.split('-').map(Number) as [number, number]
  return {
    art: 'plane',
    names: [one, two],
    x: list(a),
    y: list(b),
    walls: some(walls).map((w) => {
      const [x, y, say] = w.split(':')
      return { x: pair(x), y: pair(y), say }
    }),
    path,
    doom,
    say: curly(say),
  }
}
// Who has what and who wants what. Things start with a #, and a question mark means wanting:
// knots('Ivo|#Sword|Mara|#Crown', 'Ivo>Crown has|Ivo>Sword? wants')
export const knots = (nodes: string, ties: string, say = ''): Art => ({
  art: 'knots',
  nodes: list(nodes),
  ties: list(ties).map((t) => {
    const [, from, to, wants, hot, text] = t.match(/^(.+?)>([^\s?!]+)(\?)?(!)?\s*(.*)$/)!
    return { from, to, wants: !!wants, hot: !!hot, say: text || undefined }
  }),
  say: curly(say),
})
// Who works when: shifts('Ivo:0-3 Carve;3-5? waits|Mara:0-2 Paint', 'h'). A ? is waiting, a ! is bad news,
// a * is the bar to look at. `mark` draws a line: '5 Done'. With `end`, the scale stays the same from step to step.
export const shifts = (s: string, unit = '', mark = '', say = '', end?: number): Art => ({
  art: 'shifts',
  end,
  unit,
  mark: mark ? { at: parseFloat(mark), say: curly(mark.replace(/^\S+ /, '')) } : undefined,
  rows: list(s).map((r) => {
    const [name, bars] = head(r)
    return {
      name,
      bars: (bars ? bars.split(';') : []).map((b) => {
        const [, from, to, sign, text] = b.trim().match(/^([\d.]+)-([\d.]+)([?!*])?\s*(.*)$/)!
        const kind = ({ '?': 'wait', '!': 'bad', '*': 'hot' } as const)[sign as '?']
        return { from: +from, to: +to, kind, say: text ? curly(text) : undefined }
      }),
    }
  }),
  say: curly(say),
})

// Walls made of stones: mosaic('fish 32x20', 'laid 40', 'After an hour'). Several walls stand between
// semicolons, with an equals sign after their names: mosaic('Now=sun 24x16; Later=sun 24x16', 'laid 30;')
export const mosaic = (s: string, how = '', say = ''): Art => {
  const all = s.split(';').map((x) => x.trim().match(/^(?:(.*)=)?(.*)$/)!),
    ways = how.split(';')
  return {
    art: 'mosaic',
    walls: all.map((m, i) => mosaicOf(m[2], (ways[i] ?? ways[0]).trim())),
    names: all.map((m) => curly(m[1] ?? '')),
    say: curly(say),
  }
}
// A crew that follows one voice: crew('Lift:all|coral# Polish:0-7:the others wait', 'Who works', 16)
export const crew = (s: string, say = '', wide = 32): Art => ({
  art: 'crew',
  rows: teamsOf(curly(s), wide),
  wide,
  say: curly(say),
})
// Trolleys with 32 stones each: trolley('In a row:0-31|Every other:0-31/2')
export const trolley = (s: string, say = ''): Art => ({
  art: 'trolley',
  rows: teamsOf(curly(s), 32),
  say: curly(say),
})
export const die = (kinds: string, say = ''): Art => ({
  art: 'die',
  kinds: list(kinds) as ('cpu' | 'gpu')[],
  say: curly(say),
})
// The roofline, in billions of sums and GB per second: roof(82600, 1008, 'Add two pictures:0.17:120!')
export const roof = (peak: number, wide: number, dots: string, say = ''): Art => ({
  art: 'roof',
  peak,
  wide,
  dots: list(curly(dots)).map((d) => {
    const [name, per, at] = d.replace(/!$/, '').split(':')
    return { name, per: +per, at: at ? +at : undefined, hot: d.endsWith('!') }
  }),
  say: curly(say),
})
// Tables of numbers: tables('A:4x4:row 1|B:4x4:col 2|C:4x4:cell 1 2', '×|=')
export const tables = (s: string, signs = '', say = ''): Art => ({
  art: 'tables',
  sides: sidesOf(curly(s)),
  signs: list(signs),
  say: curly(say),
})
// Logs with numbered entries and bookmarks: logs('Lane 0:a b c+:2 Ana|Lane 1@7:d~ e'). See sky.ts.
export const logs = (s: string, say = ''): Art => ({ art: 'logs', rows: logRows(s), say: curly(say) })
// Ranges on one scale, for keys, files or time: bands('Memory:4-12 new*|On disk:0-13,13-26', 26, '0 a|13 n')
export const bands = (s: string, end: number, ticks: string, say = '', marks = ''): Art => {
  const at = (x: string) =>
    some(x).map((t): [number, string] => [parseFloat(t), curly(t.replace(/^\S+ ?/, ''))])
  return { art: 'bands', rows: bandRows(s), end, ticks: at(ticks), marks: at(marks), say: curly(say) }
}
// Copies in racks, buildings or files: racks('Rack 1=S1:A B,S2:C|Rack 2!=S3:A*')
export const racks = (s: string, say = ''): Art => ({ art: 'racks', racks: shelves(s), say: curly(say) })
// Servers on a ring from 0 to 100, and keys that belong to them: ring('A@10|B@45*', 'M31@20', 'Clockwise')
export const ring = (stops: string, keys = '', say = ''): Art => ({
  art: 'ring',
  stops: ringStops(stops),
  keys: ringStops(keys),
  say: curly(say),
})
// A history from left to right, with sticky notes for branches, tags and the place where we are:
// past('main:0T First songs,1K Louder,4T<3 Merge|loud:2J<0 Slower,3J', 'main*@4|loud@3')
export const past = (s: string, notes = '', say = ''): Art => ({
  art: 'past',
  past: pastOf(curly(s), notes),
  say: curly(say),
})
// Papers in several places. Those with the same number have the same text:
// trays('Your desk:ferry.txt=2|Next commit:ferry.txt=1|Last commit:ferry.txt=1', 'git add:0>1')
export const trays = (s: string, steps = '', say = ''): Art => ({
  art: 'trays',
  trays: traysOf(curly(s)),
  steps: stepsOf(steps),
  say: curly(say),
})
// Pages of a song next to each other: sheets([['Tilda’s', ['T The last ferry', '+T leaves at nine']]])
export const sheets = (list: [name: string, lines: string[]][], say = ''): Art => ({
  art: 'sheets',
  sheets: list.map(([name, lines]) => ({
    name: curly(name),
    lines: lines.map((l) => (l[0] === '!' ? lineOf(l) : lineOf(curly(l)))),
  })),
  say: curly(say),
})
// What Git keeps for every commit: vault('c1 First songs>t1', 't1>b1 ferry.txt', 'b1 The last ferry…')
export const vault = (commits: string, folders: string, texts: string, say = ''): Art => ({
  art: 'vault',
  columns: [
    ['Commits', thingsOf(curly(commits))],
    ['Folders', thingsOf(curly(folders))],
    ['Texts', thingsOf(curly(texts))],
  ],
  say: curly(say),
})
// A pull request with its conversation: request('12 Add an outro', 'outro > main', ['J+ Lovely.'], 'open')
export const request = (title: string, way: string, words: string[], state = 'open', say = ''): Art => ({
  art: 'request',
  no: +title.split(' ')[0],
  title: curly(title.replace(/^\d+ /, '')),
  from: way.split(' > ')[0],
  to: way.split(' > ')[1],
  state,
  words: words.map((w) => wordOf(curly(w))),
  say: curly(say),
})
// The mountain, with stations from the valley to the summit and cabins on their way:
// ride('Valley:your laptop|Middle:the checks|Summit:2,000 guests', '0.3 coral New prices|0.7 green Map!')
export const ride = (stations: string, cabins = '', say = ''): Art => ({
  art: 'ride',
  stations: stationsOf(curly(stations)),
  rides: ridesOf(curly(cabins)),
  say: curly(say),
})
// Jobs and what they wait for: jobs('lint+:12 s|test!:3 min<lint|deploy-:<test')
export const jobs = (s: string, say = ''): Art => ({
  art: 'jobs',
  tasks: tasksOf(curly(s)),
  say: curly(say),
})
// Branches: trunk('main:0,1,4+=Merge,6!|prices:1>2,3>4')
export const trunk = (s: string, say = ''): Art => ({
  art: 'trunk',
  limbs: limbsOf(curly(s)),
  say: curly(say),
})
// Machines and their versions: fleet('Blue:v1 v1 v1:all guests|Green:v2 v2~ -:nobody yet')
export const fleet = (s: string, say = ''): Art => ({
  art: 'fleet',
  packs: packsOf(curly(s)),
  say: curly(say),
})
// A package and what’s written on it. An exclamation mark at the end is a warning.
export const crate = (name: string, tags: string, say = '', tone = 'sun'): Art => ({
  art: 'crate',
  name: curly(name),
  tags: list(curly(tags)).map((t) => {
    const cut = t.indexOf('='),
      bad = t.endsWith('!')
    return [t.slice(0, cut), t.slice(cut + 1, bad ? -1 : undefined), bad]
  }),
  tone,
  say: curly(say),
})
export const board = (b: Board, lit: number[] = [], order = false): Show => ({ board: b, lit, order })
export const own: Show = { own: true }
// table('Star,Flashes/Mira,2'), or one row on each line: table('Star|Seen\nMira|once, in May')
export const table = (s: string): Show => ({ table: curly(s) })
export const fit = (s: string): Show => ({ fit: s })

// A page where the reader does the work: a sentence or two, and then something to run or operate.
// A sentence behind the program or simulator stands below it and says what it means.
export const hands = (title: string, text: string, act?: Show | Touch | Still, after = ''): Page => ({
  ...page(title, after ? text + '\n\n' + after : text, act),
  hands: true,
})
// The lesson's own model with something to aim for. `done` says what the reader sees at that point.
export const lab = (goal: string, done = ''): Touch => ({
  touch: 'lab',
  goal: curly(goal),
  done: curly(done),
})
export const withHands = (told: Record<number, Told>, tries: Record<number, [Page, Page]>) =>
  Object.fromEntries(Object.entries(told).map(([id, l]) => [id, { ...l, tries: tries[+id] }])) as Record<
    number,
    Taught
  >

// "Label=text|Label=text". A label in `code` may contain an equals sign. ":folder: Label" picks a
// picture from `signs` in icons.ts, or shows a short text such as ":1: Label" in its place.
const facts = (s: string) =>
  list(curly(s)).map((x) => {
    const [, sign, name, text] = x.match(/^\s*(?::(\w+): )?((?:`[^`]*`|[^`=])*)=([^]*)$/)!
    return [name.trim(), text.trim(), ...(sign ? [sign] : [])]
  })
// The sentence holds the control where it says {}. Values are a range or a list like "1|*4|16",
// where the star marks the one to start from.
export function dial(
  label: string,
  range: [min: number, max: number, start: number, step?: number] | string,
  say: (n: number) => string,
  view?: (n: number) => Show,
): Touch {
  const [min, max, start, step = 1] = typeof range === 'string' ? [0, 0, 0] : range
  const raw =
    typeof range === 'string'
      ? list(range)
      : Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => fixed(min + i * step))
  const values = raw.map((v) => v.replace('*', ''))
  const first =
    typeof range === 'string' ? raw.findIndex((v) => v[0] === '*') : raw.indexOf(fixed(start))
  return {
    touch: 'dial',
    label,
    values,
    start: Math.max(0, first),
    say: values.map((v) => curly(say(+v))),
    view: view && ((i) => view(+values[i])),
  }
}
const fixed = (n: number) => String(+n.toFixed(6))
export const choose = (options: string, say: string[], view?: (i: number) => Show): Touch => ({
  touch: 'choose',
  label: 'Change this word',
  values: list(options),
  start: 0,
  say: say.map(curly),
  view,
})
export const walk = (s: string, view?: (i: number) => Show): Touch => ({
  touch: 'walk',
  stops: facts(s),
  view,
})
export const parts = (shape: 'row' | 'stack' | 'grid' | 'nest', s: string): Touch => ({
  touch: 'parts',
  shape,
  items: facts(s),
})
export const flip = (one: string, two: string, first?: Show, second?: Show): Touch => ({
  touch: 'flip',
  sides: [one, two].map((s, i) => {
    const [[name, say]] = facts(s)
    return { name, say, show: i ? second : first }
  }),
})
// "Memory:100|Disk:9000" with times in the same unit.
export const race = (s: string, unit: string, say = ''): Touch => ({
  touch: 'race',
  lanes: pairs(s),
  unit,
  say: curly(say),
})
// A simulator from src/sims, with its starting point, a task to try and the numbers that solve it:
// sim('net', { layers: [2] }, 'Split the circle.', 'accuracy>=95').
export const sim = <K extends SimName>(name: K, set: Sims[K], task = '', reach = ''): Touch =>
  ({ touch: 'sim', sim: name, set, task: task && curly(task), reach }) as Sim
// Small cards with an icon for each: tiles('Fast=Answers at once.|Cheap=Costs little.')
export const tiles = (s: string): Still => ({ still: 'tiles', items: facts(s) })
// Two sides next to each other, with a picture for each if there is one
export const compare = (one: string, two: string, first?: Show, second?: Show): Still => ({
  still: 'compare',
  sides: [one, two].map((s, i) => {
    const [[name, say, sign]] = facts(s)
    return { name, say, sign, show: i ? second : first }
  }),
})
// Stations along a line. With a view, each one has a picture, like in a comic.
export const story = (s: string, view?: (i: number) => Show): Still => ({
  still: 'story',
  stops: facts(s),
  view,
})
// "Memory:100|Disk:9000" as bars in their true proportion
export const lengths = (s: string, unit: string, say = ''): Still => ({
  still: 'bars',
  bars: pairs(s),
  unit,
  say: curly(say),
})
// A thing made of parts, with the meaning of each part next to it
export const labels = (shape: 'row' | 'stack' | 'grid' | 'nest', s: string): Still => ({
  still: 'labels',
  shape,
  items: facts(s),
})
export const live = (widget: Widget['widget']): Widget => ({ widget })

// What a page offers to touch, if anything. The lesson decides for its own diagram.
export function touches(p: Page, own = ''): string[] {
  const { show, act } = p
  const kinds: string[] = act ? [act.touch === 'sim' ? 'sim-' + act.sim : act.touch] : []
  if (!show) return kinds
  if ('database' in show && show.database === 'sql') kinds.push('sql-editor')
  else if ('design' in show && show.design !== 'path') kinds.push(show.design)
  else if ('widget' in show) kinds.push(show.widget)
  else if ('fit' in show) kinds.push('fit')
  else if ('own' in show) kinds.push(...(own ? [own] : []))
  else if ('mode' in show) kinds.push(show.mode)
  return kinds
}
export const words = (s: string) =>
  s
    .replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1')
    .replace(/[*`]/g, '')
    .split(/\s+/)
    .filter(Boolean).length
