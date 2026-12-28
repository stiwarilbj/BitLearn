import { curly } from './quotes.ts'

// Pictures for the course on the architecture of distributed systems: logs with bookmarks, ranges of keys,
// racks full of copies, and a ring of servers.
const some = (s: string) => (s ? s.split('|') : [])
const cut = (s: string, at = ':'): [string, string] => {
  const i = s.indexOf(at)
  return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 1)]
}

export type Cell = { text: string; tone: string; how: '' | 'gone' | 'new' | 'bad' | 'seal' }
export type LogRow = { name: string; first: number; cells: Cell[]; marks: { at: number; say: string }[] }
const signs = { '~': 'gone', '+': 'new', '!': 'bad', '/': 'seal' } as const
// 'Lane 0:a b c+ d!:2 Ana,4 Ben' or 'Lane 0@12:a b' to begin with number 12. A letter gives the color, and
// after the text ~ is deleted, + is not safe yet, ! is wrong, and a lone / closes a file. The marks stand
// in front of the entry with that number.
export const logRows = (s: string): LogRow[] =>
  some(s).map((r) => {
    const [head, rest] = cut(r),
      [name, first = '0'] = head.split('@'),
      [cells, marks] = cut(rest)
    return {
      name: curly(name),
      first: +first,
      cells: cells
        .split(' ')
        .filter(Boolean)
        .map((c) => {
          if (c === '/') return { text: '', tone: '', how: 'seal' as const }
          const how = signs[c.at(-1) as '~'],
            [text, tone] = (how ? c.slice(0, -1) : c).split('#')
          return {
            text: curly(text.replaceAll('_', ' ')),
            tone: tone ?? text[0].toLowerCase(),
            how: how ?? '',
          }
        }),
      marks: marks
        ? marks.split(',').map((m) => ({ at: parseInt(m), say: curly(m.trim().replace(/^\d+ /, '')) }))
        : [],
    }
  })

export type Band = { from: number; to: number; say: string; how: '' | 'hot' | 'old' | 'bad' }
export type BandRow = { name: string; bands: Band[] }
// 'Memory:4-12 new*|Level 1:0-6,6-13 h–m,13-26' on a scale from 0 to `end`
export const bandRows = (s: string): BandRow[] =>
  some(s).map((r) => {
    const [name, bands] = cut(r)
    return {
      name: curly(name),
      bands: bands
        ? bands.split(',').map((b) => {
            const [, from, to, say] = b.trim().match(/^(-?[\d.]+)-([\d.]+) ?(.*)$/)!,
              how = ({ '*': 'hot', '~': 'old', '!': 'bad' } as const)[say.at(-1) as '*']
            return { from: +from, to: +to, say: curly(how ? say.slice(0, -1) : say), how: how ?? '' }
          })
        : [],
    }
  })

export type Shelf = {
  name: string
  off: boolean
  boxes: { name: string; off: boolean; items: string[] }[]
}
// 'Rack 1=S1:A B,S2:C|Rack 2!=S3:A' with ! for something that has failed. A * lights up an item.
export const shelves = (s: string): Shelf[] =>
  some(s).map((r) => {
    const [name, boxes] = cut(r, '=')
    return {
      name: curly(name.replace(/!$/, '')),
      off: name.endsWith('!'),
      boxes: boxes.split(',').map((b) => {
        const [n, items] = cut(b)
        return {
          name: curly(n.replace(/!$/, '')),
          off: n.endsWith('!'),
          items: items.split(' ').filter(Boolean),
        }
      }),
    }
  })

export type Stop = { name: string; at: number; hot: boolean; off: boolean }
// Places on a ring from 0 to 100: 'A@10|B@35*|C@70!'
export const ringStops = (s: string): Stop[] =>
  some(s).map((p) => {
    const [, name, at, sign] = p.match(/^(.+)@([\d.]+)([*!]?)$/)!
    return { name: curly(name), at: +at, hot: sign === '*', off: sign === '!' }
  })
