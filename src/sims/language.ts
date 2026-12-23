import { dice } from './goal.ts'

export const soften = (v: number[]) => {
  const top = Math.max(...v.filter(Number.isFinite), -1e9),
    e = v.map((x) => (Number.isFinite(x) ? Math.exp(x - top) : 0)),
    all = e.reduce((a, b) => a + b, 0)
  return e.map((x) => x / all)
}
export const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0)
export const size = (a: number[]) => Math.hypot(...a)

// A writer that only counts which word followed the last one, two or three.
export type Writer = { order: number; next: Map<string, Map<string, number>>; words: string[] }
export const chop = (s: string) =>
  (s.toLowerCase().match(/[\p{L}\d’']+|[.,!?;:]/gu) ?? []).slice(0, 4000)
export function learnText(text: string, order: number): Writer {
  const words = chop(text),
    next: Writer['next'] = new Map()
  // Shorter memories are kept too, for places the longer one has never seen.
  for (let n = 1; n <= order; n++)
    for (let i = 0; i + n < words.length; i++) {
      const key = words.slice(i, i + n).join(' ')
      if (!next.has(key)) next.set(key, new Map())
      const row = next.get(key)!
      row.set(words[i + n], (row.get(words[i + n]) ?? 0) + 1)
    }
  return { order, next, words }
}
export function options(w: Writer, said: string[]) {
  for (let n = Math.min(w.order, said.length); n > 0; n--) {
    const row = w.next.get(said.slice(-n).join(' '))
    if (row) return { used: n, rows: [...row].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)) }
  }
  const all = new Map<string, number>()
  w.words.forEach((x) => all.set(x, (all.get(x) ?? 0) + 1))
  return { used: 0, rows: [...all].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)) }
}
// Counts become chances. Heat below 1 favors the front-runner, and `top` cuts off the rest.
export function chances(rows: [string, number][], heat: number, top: number) {
  const kept = rows.slice(0, top || undefined)
  const p = soften(kept.map((r) => Math.log(r[1]) / heat))
  return kept.map((r, i) => [r[0], p[i]] as [string, number])
}
export function draw(rows: [string, number][], seed: number) {
  let u = dice(seed)()
  for (const [w, p] of rows) if ((u -= p) < 0) return w
  return rows.at(-1)![0]
}
// The longest run of written words that also stands in the text.
export function copied(said: string[], words: string[]) {
  let best = 0
  for (let i = 0; i < said.length; i++)
    for (let j = 0; j < words.length; j++) {
      let n = 0
      while (i + n < said.length && said[i + n] === words[j + n]) n++
      if (n > best) best = n
    }
  return best
}
export const join = (w: string[]) =>
  w
    .join(' ')
    .replace(/ ([.,!?;:])/g, '$1')
    .replace(/(^|[.!?] )(\p{L})/gu, (_, a, b) => a + b.toUpperCase())

// The numbers in a decoder with a plain feed-forward part of four times the width, without biases.
export function parameters(m: { vocab: number; width: number; layers: number; share: number }) {
  const attention = m.layers * (2 * m.width ** 2 + (2 * m.width ** 2) / m.share),
    thinking = m.layers * 8 * m.width ** 2,
    words = m.vocab * m.width
  return { attention, thinking, words, all: attention + thinking + words }
}
// Bytes of keys and values that are kept for one conversation, at 16 bits each.
export const kept = (m: { width: number; layers: number; share: number; context: number }) =>
  (2 * m.layers * m.width * m.context * 2) / m.share

export const map: [string, number, number][] = [
  ['king', 7.6, 8.1],
  ['queen', 7.6, 5.4],
  ['man', 4.1, 8.3],
  ['woman', 4.1, 5.6],
  ['boy', 2.3, 8.6],
  ['girl', 2.3, 5.9],
  ['apple', 7.9, 1.4],
  ['pear', 8.9, 1.9],
  ['bread', 6.6, 1.1],
  ['car', 1.2, 1.6],
  ['truck', 2.2, 1.1],
]
export const closest = (x: number, y: number, skip: string[] = []) =>
  map
    .filter((w) => !skip.includes(w[0]))
    .map((w) => [w[0], Math.hypot(w[1] - x, w[2] - y)] as const)
    .sort((a, b) => a[1] - b[1])[0][0]
