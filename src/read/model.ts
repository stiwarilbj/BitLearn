import type { Board } from '../dsa/model.ts'
import type { Demo, Frame } from '../llm/model.ts'
import type { Play } from '../play/model.ts'
import type { Run } from '../run/model.ts'
import type { Sim, SimName, Sims } from '../sims/model.ts'

// Illustrations are plain data, so lesson text stays readable and tests can load it in Node.
export type Art =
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
  | { art: 'cloud'; dots: string[][]; lines: number[][]; x: string; y: string }
  | { art: 'runs'; rows: { name: string; cells: string[] }[]; hot: number[]; steps: boolean }
  | { art: 'links'; sides: string[][]; joins: number[][]; heads: string[]; hot: number[] }
  | { art: 'gate'; kinds: string[]; bits: number[]; names: string[]; outs: string[] }
  | { art: 'waves'; rows: string[][]; hot: number[] }
// A message between two lanes. Without a destination it is work done in place.
export type Send = { from: number; to?: number; lost: boolean; text: string }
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
  | { touch: 'guess'; ask: string; choices: string[][] }
  | { touch: 'walk'; stops: string[][]; view?: (i: number) => Show }
  | { touch: 'parts'; shape: 'row' | 'stack' | 'grid' | 'nest'; items: string[][] }
  | { touch: 'flip'; sides: { name: string; say: string; show?: Show }[] }
  | { touch: 'cards'; cards: string[][] }
  | { touch: 'race'; lanes: string[][]; unit: string; say: string }
  | Sim
  // The model that belongs to the lesson itself, with something to aim for
  | { touch: 'lab'; goal: string; done: string }
  // A program to run and change
  | Run
// Illustrations between two paragraphs. Everything is visible at once, so there's nothing to tap.
export type Still =
  | { still: 'tiles'; items: string[][] }
  | { still: 'compare'; sides: { name: string; say: string; show?: Show }[] }
  | { still: 'story'; stops: string[][]; view?: (i: number) => Show }
  | { still: 'bars'; bars: string[][]; unit: string; say: string }
  | { still: 'labels'; shape: 'row' | 'stack' | 'grid' | 'nest'; items: string[][] }
export type Widget = {
  widget:
    'tally' | 'tokenize' | 'picker' | 'draws' | 'surprise' | 'cache' | 'reader' | 'train' | 'pieces'
}
export type Show =
  | { database: 'flow' | 'trace' | 'sql'; index: number }
  | { agent: 'flow' | 'snapshot'; index: number }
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
export type Taught = {
  // The two hands-on pages: one after `before`, one after `between`
  tries?: [Page, Page]
  before: Page[]
  between: Page[]
  after: Page[]
  // Shown above each question. An empty note leaves the primer of the question in place.
  notes?: [string, string]
  // One reason per piece of the first question, shown once it is solved.
  reasons?: string[]
  // Replacements for the first and second question.
  one?: Play
  two?: Play
  // What each question proves about the text.
  claims: [string, string]
}
const list = (s: string) => curly(s).split('|')
export const curly = (s: string) =>
  s
    .replace(/((?:^|[\s([|=])\*{0,2})"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/'/g, '’')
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
// The usual lesson: pages, a question, pages, a question, and sometimes a last page.
export const lesson = (
  before: Page[],
  between: Page[],
  after: Page[],
  notes: [string, string],
  claims: [string, string],
  reasons = '',
): Taught => ({
  before,
  between,
  after,
  notes: [curly(notes[0]), curly(notes[1])],
  claims: [curly(claims[0]), curly(claims[1])],
  reasons: reasons ? list(curly(reasons)) : undefined,
})
export function teach(
  before: Page[],
  between: Page[],
  after: Page[],
  claims: [string, string],
  one?: Play,
  two?: Play,
): Taught {
  return { before, between, after, claims, one, two }
}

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
// Points as "x y group", from 0 to 10, and lines as [x1, y1, x2, y2].
export const cloud = (s: string, lines: number[][] = [], x = '', y = ''): Art => ({
  art: 'cloud',
  dots: list(s).map((d) => d.split(' ')),
  lines,
  x,
  y,
})
export const board = (b: Board, lit: number[] = [], order = false): Show => ({ board: b, lit, order })
export const own: Show = { own: true }
export const table = (s: string): Show => ({ table: s })
export const fit = (s: string): Show => ({ fit: s })

// A page where the reader does the work: a sentence or two, and then something to run or operate.
export const hands = (...args: Parameters<typeof page>): Page => ({ ...page(...args), hands: true })
// The lesson's own model with something to aim for. `done` says what the reader sees at that point.
export const lab = (goal: string, done = ''): Touch => ({
  touch: 'lab',
  goal: curly(goal),
  done: curly(done),
})
export function withHands(taught: Record<number, Taught>, ...sets: Record<number, [Page, Page]>[]) {
  const out = { ...taught }
  for (const [id, tries] of sets.flatMap((s) => Object.entries(s))) out[+id] = { ...out[+id], tries }
  return out
}

// "Label=text|Label=text"
const facts = (s: string) =>
  list(curly(s)).map((x) => {
    const i = x.indexOf('=')
    return [x.slice(0, i).trim(), x.slice(i + 1).trim()]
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
// A star marks the best answer: "*Yes=Right, because…|No=…"
export const guess = (ask: string, choices: string): Touch => ({
  touch: 'guess',
  ask: curly(ask),
  choices: facts(choices),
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
export const cards = (s: string): Touch => ({ touch: 'cards', cards: facts(s) })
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
    const [[name, say]] = facts(s)
    return { name, say, show: i ? second : first }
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
