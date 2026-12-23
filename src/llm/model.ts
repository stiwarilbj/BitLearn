import type { scene, grid } from '../concepts/tools.ts'
import type { ArchFrame } from '../arch/frames.ts'
import type { Lesson } from '../course.ts'

export const nums = (n: number) => Array.from({ length: n }, (_, i) => i)
export const sum = (v: number[]) => v.reduce((s, x) => s + x, 0)
export const dot = (a: number[], b: number[]) => sum(a.map((x, i) => x * b[i]))
export const fmt = (n: number) => String(+n.toFixed(2))
export const pct = (n: number) => fmt(100 * n) + '%'
export function softmax(logits: number[], temp = 1) {
  const peak = Math.max(...logits)
  const weights = logits.map((x) => Math.exp((x - peak) / temp))
  const z = sum(weights)
  return weights.map((x) => x / z)
}
export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
export const norm = (a: number[]) => Math.sqrt(dot(a, a))
export const rotate = (x: number, y: number, angle: number) => [
  x * Math.cos(angle) - y * Math.sin(angle),
  x * Math.sin(angle) + y * Math.cos(angle),
]
export const bits = (p: number) => -Math.log2(p)
export function sample(p: number[], draw: number) {
  let c = 0
  for (let i = 0; i < p.length; i++) {
    c += p[i]
    if (draw < c) return i
  }
  return p.length - 1
}
export function truncate(p: number[], k: number, mass = 1) {
  const order = nums(p.length).sort((a, b) => p[b] - p[a])
  const keep = p.map(() => 0)
  let z = 0
  for (const i of order.slice(0, k)) {
    keep[i] = p[i]
    z += p[i]
    if (z >= mass - 1e-12) break
  }
  return keep.map((x) => x / z)
}
export function merge(tokens: string[], a: string, b: string) {
  const next: string[] = []
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === a && tokens[i + 1] === b) {
      next.push(a + b)
      i++
    } else next.push(tokens[i])
  }
  return next
}
type Cells = string | string[]
const split = (s: Cells) => (typeof s === 'string' ? s.split('|') : s)
export const ribbon = (title: string, s: Cells, note: string, hot: number[] = [], chain = false) => ({
  kind: 'ribbon' as const,
  title,
  labels: split(s),
  note,
  hot,
  chain,
})
export const flow = (s: Cells, i: number, note: string) => ribbon('Follow the signal', s, note, [i], true)
export const bars = (s: Cells, v: number[], note: string, unit = '', max?: number) => ({
  kind: 'bars' as const,
  labels: split(s),
  v,
  note,
  unit,
  max,
})
export const probs = (s: Cells, v: number[], note: string) =>
  bars(
    s,
    v.map((x) => x * 100),
    note,
    '%',
    100,
  )
export const heat = (r: Cells, c: Cells, data: (number | null)[][], note: string) => ({
  kind: 'heat' as const,
  rows: split(r),
  labels: split(c),
  data,
  note,
})
export const fan = (s: Cells, q: number, v: number[], note: string, query?: string) => ({
  kind: 'fan' as const,
  labels: split(s),
  q,
  v,
  note,
  query,
})
export const plane = (s: Cells, points: number[][], note: string) => ({
  kind: 'plane' as const,
  labels: split(s),
  points,
  note,
})
export const curve = (v: number[], i: number, note: string, xLabel = 'Step') => ({
  kind: 'curve' as const,
  v,
  i,
  note,
  xLabel,
})
export const budget = (s: Cells, v: number[], cap: number, note: string) => ({
  kind: 'budget' as const,
  labels: split(s),
  v,
  cap,
  note,
})
// Grid cells share a color when they carry the same job, page or resource.
export const tracks = (labels: string, rows: string[], note: string, focus = -1, cpu = false) => ({
  kind: 'tracks' as const,
  labels: labels.split('|'),
  data: rows.map((r) => r.split(' ')),
  note,
  focus,
  cpu,
})
export type Frame =
  | import('../design/model.ts').Meter
  | ArchFrame
  | ReturnType<typeof scene | typeof grid>
  | ReturnType<typeof tracks>
  | ReturnType<
      typeof ribbon | typeof heat | typeof fan | typeof plane | typeof curve | typeof bars | typeof budget
    >
type Change = (x: number) => Frame
export type Demo = {
  mode: 'tune' | 'swap' | 'pick' | 'order'
  label: string
  items: string[]
  key: string
  view: Change
  start: number
  min?: number
  max: number
}
export function tune(label: string, max: number, key: number, view: Change, start = 0): Demo {
  return { mode: 'tune', label, max, items: [], key: String(key), view, start }
}
export function swap(s: string, key: number, view: Change, start = 0): Demo {
  const items = split(s)
  return {
    mode: 'swap',
    label: 'Compare settings',
    items,
    key: String(key),
    view,
    start,
    max: items.length - 1,
  }
}
function chips(mode: 'pick' | 'order', s: string, key: string, frame: Frame): Demo {
  return {
    mode,
    label: mode === 'pick' ? 'Select all that apply' : 'Build the sequence',
    items: split(s),
    key,
    view: () => frame,
    start: 0,
    max: 0,
  }
}
export const pick = (s: string, key: string, frame: Frame) => chips('pick', s, key, frame)
export const order = (s: string, key: string, frame: Frame) => chips('order', s, key, frame)
export function p(
  title: string,
  prompt: string,
  opts: string,
  hint: string,
  why: string,
  demo: Demo,
  goal: string,
  reason: string,
) {
  return { title, prompt, choices: opts.split('|'), hint, why, demo, goal, reason }
}
export type LanguageLesson = Lesson & { demo: Demo }
export function showKey(d: Demo) {
  if (d.mode === 'tune') return d.label + ' = ' + d.key
  if (d.mode === 'swap') return d.items[+d.key]
  return Array.from(d.key, (i) => d.items[+i]).join(d.mode === 'order' ? ' → ' : ' · ')
}
export function advice(d: Demo, a: string) {
  if (d.mode === 'tune')
    return a
      ? 'Try a ' + (+a > +d.key ? 'lower' : 'higher') + ' value. Recheck the boundary.'
      : 'Move the slider and follow the numbers below the diagram.'
  if (d.mode === 'swap')
    return (
      'Compare the results of all ' +
      d.items.length +
      ' settings. Look for the one that meets every constraint.'
    )
  if (d.mode === 'pick')
    return (
      (Array.from(a).some((i) => !d.key.includes(i))
        ? 'One of your choices conflicts with the rule. '
        : '') +
      'Find ' +
      d.key.length +
      ' matching items.'
    )
  let n = 0
  while (n < a.length && a[n] === d.key[n]) n++
  return n < a.length
    ? 'Reconsider item ' + (n + 1) + '. Undo the last choice or click a step to rewind.'
    : 'Follow the dependencies. You need ' + d.key.length + ' steps.'
}
