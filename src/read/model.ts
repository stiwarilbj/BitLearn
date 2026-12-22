import type { Demo, Frame } from '../llm/model.ts'
import type { Play } from '../play/model.ts'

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
export type Widget = {
  widget:
    'tally' | 'tokenize' | 'picker' | 'draws' | 'surprise' | 'cache' | 'reader' | 'train' | 'pieces'
}
export type Show = Art | Widget | Demo | Frame
export type Page = { title: string; text: string; show?: Show }
export type Taught = {
  before: Page[]
  between: Page[]
  after: Page[]
  // Replacements for the first and second question.
  one?: Play
  two?: Play
  // What each question proves about the text.
  claims: [string, string]
}
const curly = (s: string) =>
  s
    .replace(/(^|[\s([])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/'/g, '’')
export const page = (title: string, text: string, show?: Show): Page => ({
  title: curly(title),
  text: curly(text.trim()),
  show,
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

const list = (s: string) => s.split('|')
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
export const note = (head: string, s: string): Art => ({ art: 'note', head, rows: pairs(s) })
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
export const live = (widget: Widget['widget']): Widget => ({ widget })

export const words = (s: string) =>
  s
    .replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1')
    .replace(/[*`]/g, '')
    .split(/\s+/)
    .filter(Boolean).length
