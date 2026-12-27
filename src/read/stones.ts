import { css, lay, motifs, stones, type Motif } from '../run/gpu/pictures.ts'

// What the drawings of the GPU course are made of, without any drawing, so that Node can test it.
export type Grid = { wide: number; high: number; cells: (string | null)[] }
// '0-3 8 12' as a list of numbers, and 'all'
export const places = (s: string, all = 32): number[] =>
  s.trim() === 'all'
    ? Array.from({ length: all }, (_, i) => i)
    : s
        .trim()
        .split(' ')
        .filter(Boolean)
        .flatMap((p) => {
          const [from, to = from, step = 1] = p.split(/[-/]/).map(Number)
          const out = []
          for (let i = from; i <= to; i += step) out.push(i)
          return out
        })
// The same order every time, in which nobody lays next to the last stone
const scatter = (n: number) =>
  Array.from({ length: n }, (_, i) => i).sort((a, b) => hash(a) - hash(b) || a - b)
const hash = (i: number) => {
  let h = Math.imul(i + 11, 0x9e3779b1)
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b)
  return (h ^ (h >>> 13)) >>> 0
}
// Pictures that come from one question to every stone
const rules: Record<string, (x: number, y: number, wide: number, high: number) => boolean> = {
  half: (x, y, wide) => x < wide / 2,
  checks: (x, y) => (x + y) % 2 === 0,
  disk: (x, y, wide, high) => (x + 0.5 - wide / 2) ** 2 + (y + 0.5 - high / 2) ** 2 < (high * 0.38) ** 2,
  triangles: (x, y) => (x & y) !== 0,
  rows: (x, y) => y % 2 === 0,
}
const draw = (m: Mosaic) =>
  m.motif in motifs
    ? lay(m.motif as Motif, m.wide, m.high)
    : Array.from({ length: m.wide * m.high }, (_, i) =>
        rules[m.motif](i % m.wide, Math.floor(i / m.wide), m.wide, m.high) ? stones.sea : stones.sand,
      )
export type Mosaic = {
  motif: string
  wide: number
  high: number
  laid: number
  // The first stones that are missing, in percent
  from: number
  loose: boolean
  blocks?: [number, number]
  hot: number[]
  coarse: number
  blur: number
  turn: boolean
  gray: boolean
}
// 'fish 32x20' and what to do with it: 'laid 40|blocks 4x2|hot 1'
export function mosaicOf(what: string, how = ''): Mosaic {
  const [motif, size] = what.split(' '),
    [wide, high] = size.split('x').map(Number),
    m: Mosaic = {
      motif,
      wide,
      high,
      laid: 100,
      from: 0,
      loose: false,
      hot: [],
      coarse: 1,
      blur: 0,
      turn: false,
      gray: false,
    }
  for (const w of how.split('|').filter(Boolean)) {
    const [k, v = ''] = w.split(/ (.*)/)
    if (k === 'laid') m.laid = +v
    else if (k === 'from') m.from = +v
    else if (k === 'dots') {
      m.laid = +v
      m.loose = true
    } else if (k === 'blocks') m.blocks = v.split('x').map(Number) as [number, number]
    else if (k === 'hot') m.hot = places(v)
    else if (k === 'coarse') m.coarse = +v
    else if (k === 'blur') m.blur = +v
    else if (k === 'turn') m.turn = true
    else if (k === 'gray') m.gray = true
    else throw Error('No option ' + k)
  }
  return m
}
const parts = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255]
export function gridOf(m: Mosaic): Grid {
  let { wide, high } = m
  let colors = draw(m)
  if (m.coarse > 1)
    colors = colors.map((_, i) => {
      const x = Math.floor((i % wide) / m.coarse) * m.coarse + (m.coarse >> 1),
        y = Math.floor(Math.floor(i / wide) / m.coarse) * m.coarse + (m.coarse >> 1)
      return colors[Math.min(y, high - 1) * wide + Math.min(x, wide - 1)]
    })
  for (let k = 0; k < m.blur; k++) colors = soften(colors, wide, high)
  if (m.gray)
    colors = colors.map((c) => {
      const [r, g, b] = parts(c),
        v = Math.round(0.3 * r + 0.59 * g + 0.11 * b)
      return (v << 16) | (v << 8) | v
    })
  if (m.turn) {
    colors = Array.from(
      { length: wide * high },
      (_, i) => colors[(i % high) * wide + Math.floor(i / high)],
    )
    ;[wide, high] = [high, wide]
  }
  const n = Math.round((colors.length * m.laid) / 100),
    from = (colors.length * m.from) / 100,
    order = m.loose ? scatter(colors.length) : undefined,
    done = new Set(order?.slice(0, n))
  return {
    wide,
    high,
    cells: colors.map((c, i) => ((order ? done.has(i) : i < n && i >= from) ? css(c) : null)),
  }
}
// Every stone becomes the average of itself and its neighbors.
export const soften = (colors: number[], wide: number, high: number) =>
  colors.map((_, i) => {
    const x = i % wide,
      y = Math.floor(i / wide),
      sum = [0, 0, 0]
    let n = 0
    for (let b = y - 1; b <= y + 1; b++)
      for (let a = x - 1; a <= x + 1; a++)
        if (a >= 0 && a < wide && b >= 0 && b < high) {
          parts(colors[b * wide + a]).forEach((v, k) => (sum[k] += v))
          n++
        }
    const [r, g, b] = sum.map((v) => Math.round(v / n))
    return (r << 16) | (g << 8) | b
  })
export type Team = { name: string; on: number[]; tone: string; say: string }
export const tones: Record<string, string> = {
  blue: '#6f9dff',
  coral: '#ff8f74',
  sun: '#ffcf4a',
  leaf: '#4cc38a',
  plum: '#b795f5',
}
// 'Look at the color:all|red# Polish:0-7:while the others wait'. The word after the # is the tone.
export const teamsOf = (s: string, wide: number): Team[] =>
  s.split('|').map((r) => {
    const [head, on = 'all', say = ''] = r.split(':'),
      [, tone, name] = head.match(/^(?:(\w+)# )?(.*)$/)!
    return { name, on: places(on, wide), tone: tone ?? 'blue', say }
  })
export type Side = { name: string; rows: number; cols: number; hot: string[]; cells?: string[] }
// 'A:4x4:row 1|B:4x4:col 2|C:4x4:cell 1 2|Weights:3x3:=1 1 1 1 2 1 1 1 1'
export const sidesOf = (s: string): Side[] =>
  s.split('|').map((x) => {
    const [name, size, ...rest] = x.split(':'),
      [rows, cols] = size.split('x').map(Number),
      cells = rest.find((r) => r[0] === '=')
    return {
      name,
      rows,
      cols,
      hot: rest.filter((r) => r !== cells),
      cells: cells?.slice(1).split(' '),
    }
  })
export const glows = (hot: string[], y: number, x: number) =>
  hot.some((h) => {
    const [k, a, b, c = b, d = c] = h.split(' ')
    if (k === 'row') return y === +a
    if (k === 'col') return x === +a
    if (k === 'cell') return y === +a && x === +b
    // tile from row a to b, and from column c to d
    return y >= +a && y <= +b && x >= +c && x <= +d
  })
// How quick something can get: arithmetic, or whatever the memory delivers
export const roofAt = (peak: number, wide: number, perByte: number) => Math.min(peak, wide * perByte)
