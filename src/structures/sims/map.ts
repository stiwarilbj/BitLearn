import { bench, plural, range } from '../bench.ts'
import type { Cell, Part, Tone, Way, WebNode } from '../scene.ts'

// The same eight stops everywhere in this unit
export const stops: Record<string, [x: number, y: number]> = {
  Depot: [0, 1],
  Zoo: [1, 0],
  Market: [1, 1],
  School: [1, 2],
  Park: [2, 0],
  Station: [2, 1],
  Harbor: [2, 2],
  Museum: [3, 1],
}
const names = Object.keys(stops)
type Node = { tone?: Tone; sub?: string }
const map = (look: (name: string) => Node, ways: Way[], marks: [string, string][] = []): Part => ({
  kind: 'web',
  high: 215,
  nodes: names.map((n): WebNode => ({ id: n, text: n, x: stops[n][0], y: stops[n][1], ...look(n) })),
  ways,
  marks,
})
// How many groups are there? Everybody starts alone, and each line joins two groups.
export function groups(all: string[], lines: [string, string][]) {
  const of = new Map(all.map((n) => [n, n]))
  const top = (n: string): string => (of.get(n) === n ? n : top(of.get(n)!))
  for (const [a, b] of lines) of.set(top(a), top(b))
  return new Set(all.map(top)).size
}
const same = (a: [string, string], b: [string, string]) =>
  (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0])

// Build a network
type Net = { lines: [string, string][]; from: string }
const degree = (s: Net, n: string) => s.lines.filter((l) => l.includes(n)).length
export const dsMap = bench<Net>({
  start: () => ({
    lines: [
      ['Depot', 'Zoo'],
      ['Zoo', 'Market'],
      ['Depot', 'Market'],
      ['Station', 'Museum'],
      ['School', 'Harbor'],
      ['Park', 'Station'],
    ],
    from: '',
  }),
  tap: (s, what) =>
    !s.from
      ? `Start at ${what}`
      : s.from === what
        ? `Not ${what} after all`
        : s.lines.some((l) => same(l, [s.from, what]))
          ? `Remove the line to ${what}`
          : `Build a line to ${what}`,
  act: (s, _, value) => {
    const to = String(value)
    if (!s.from) return { ...s, from: to }
    if (s.from === to) return { ...s, from: '' }
    const line: [string, string] = [s.from, to]
    return {
      from: '',
      lines: s.lines.some((l) => same(l, line))
        ? s.lines.filter((l) => !same(l, line))
        : [...s.lines, line],
    }
  },
  scene: (s) => ({
    parts: [
      map(
        (n) => ({
          tone: n === s.from ? 'hot' : degree(s, n) ? undefined : 'off',
          sub: String(degree(s, n)),
        }),
        s.lines.map(([from, to]) => ({ from, to })),
      ),
    ],
  }),
  facts: (s) => [
    ['Lines', s.lines.length],
    ['All numbers in the stops together', names.reduce((t, n) => t + degree(s, n), 0)],
    ['Separate pieces', groups(names, s.lines)],
  ],
  say: (s) => {
    const n = groups(names, s.lines)
    if (s.from) return `From ${s.from} to where? Tap another stop.`
    return n > 1
      ? `There are ${n} separate pieces. From one to the other, no tram will take you.`
      : 'Every stop can be reached from every other one.'
  },
  now: (s) => ({ lines: s.lines.length, groups: groups(names, s.lines) }),
})

// The table and the map are the same thing.
const six = ['Zoo', 'Park', 'Dock', 'Hill', 'Mill', 'Lake']
type Table = { on: string[]; both: boolean }
const links = (s: Table): [string, string][] => s.on.map((k) => k.split('>') as [string, string])
export const dsMatrix = bench<Table>({
  start: () => ({
    on: ['Zoo>Park', 'Park>Zoo', 'Park>Dock', 'Dock>Park', 'Hill>Mill', 'Mill>Hill'],
    both: true,
  }),
  above: (s) => [{ turn: 'both', name: 'Lines go both ways', on: s.both }],
  tap: (s, what) => {
    const [r, c] = what.split(',').map(Number)
    if (!(r < 6 && c < 6) || r === c) return undefined
    return `${s.on.includes(six[r] + '>' + six[c]) ? 'Remove' : 'Build'} ${six[r]} to ${six[c]}`
  },
  act: (s, what, value) => {
    if (what === 'both') {
      const both = value === true
      return {
        both,
        on: both ? [...new Set(links(s).flatMap(([a, b]) => [`${a}>${b}`, `${b}>${a}`]))] : s.on,
      }
    }
    const [r, c] = String(value).split(',').map(Number)
    const keys = [six[r] + '>' + six[c], ...(s.both ? [six[c] + '>' + six[r]] : [])]
    return {
      ...s,
      on: s.on.includes(keys[0]) ? s.on.filter((k) => !keys.includes(k)) : [...s.on, ...keys],
    }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'web',
        high: 190,
        nodes: six.map((n) => ({ id: n, text: n })),
        ways: links(s)
          .filter(([a, b]) => !s.both || six.indexOf(a) < six.indexOf(b))
          .map(([from, to]) => ({ from, to, one: !s.both })),
      },
      {
        kind: 'grid',
        heads: six,
        sides: six,
        rows: six.map((a) =>
          six.map((b): Cell =>
            a === b
              ? { text: '', tone: 'off' }
              : s.on.includes(a + '>' + b)
                ? { text: '1', tone: 'good' }
                : { text: '0' },
          ),
        ),
      },
    ],
  }),
  facts: (s) => [
    ['Squares', 36],
    ['With a 1', s.on.length],
    ['Empty', Math.round(((36 - s.on.length) / 36) * 100) + '%'],
  ],
  say: (s) =>
    s.both
      ? 'If a tram goes there and back, the table is the same on both sides of the diagonal.'
      : 'Now each line is an arrow: from the name on the left to the name at the top.',
  now: (s) => {
    const each = six.map((n) => s.on.filter((k) => k.startsWith(n + '>')).length)
    return {
      ones: s.on.length,
      least: Math.min(...each),
      most: Math.max(...each),
      groups: groups(six, links(s)),
      both: +s.both,
    }
  },
})

// Three long lists: where each stop begins, where its lines go, and how long they take
const five = ['Zoo', 'Park', 'Hill', 'Dock', 'Mill']
type Packed = {
  begin: number[]
  to: string[]
  minutes: number[]
  look: number
  goal: number
  built: number
  moved: number
  last: number
}
export function pack(lists: [string, number][][]) {
  const begin = [0]
  for (const l of lists) begin.push(begin.at(-1)! + l.length)
  return { begin, to: lists.flat().map((l) => l[0]), minutes: lists.flat().map((l) => l[1]) }
}
export const dsPacked = bench<Packed>({
  start: () => ({
    ...pack([
      [
        ['Park', 4],
        ['Hill', 7],
      ],
      [['Zoo', 4]],
      [
        ['Zoo', 7],
        ['Dock', 3],
        ['Mill', 5],
      ],
      [['Hill', 3]],
      [['Hill', 5]],
    ]),
    look: 2,
    goal: 0,
    built: 0,
    moved: 0,
    last: -1,
  }),
  above: (s) => [
    {
      pick: 'look',
      name: 'Who are the neighbors of',
      value: String(s.look),
      options: five.map((n, i) => [String(i), n]),
    },
  ],
  below: (s) => [
    ...five.map((n, i) => ({
      do: 'to' + i,
      name: `Line to ${n}`,
      off: i === s.look || s.to.slice(s.begin[s.look], s.begin[s.look + 1]).includes(n),
    })),
  ],
  act: (s, what, value) => {
    if (what === 'look') return { ...s, look: Number(value), last: -1 }
    const at = s.begin[s.look + 1],
      name = five[Number(what.slice(2))]
    return {
      ...s,
      to: [...s.to.slice(0, at), name, ...s.to.slice(at)],
      minutes: [...s.minutes.slice(0, at), 6, ...s.minutes.slice(at)],
      begin: s.begin.map((b, i) => (i > s.look ? b + 1 : b)),
      built: s.built + 1,
      moved: s.moved + s.to.length - at,
      last: at,
    }
  },
  scene: (s) => {
    const [a, b] = [s.begin[s.look], s.begin[s.look + 1]]
    const tone = (i: number): Tone | undefined =>
      i === s.last ? 'new' : i >= a && i < b ? 'good' : undefined
    return {
      parts: [
        {
          kind: 'row',
          name: 'begins at',
          from: false,
          cells: s.begin.map((v, i) => ({
            id: 'b' + i,
            text: String(v),
            sub: five[i] ?? 'end',
            tone: i === s.look || i === s.look + 1 ? 'hot' : undefined,
          })),
        },
        {
          kind: 'row',
          name: 'goes to',
          cells: s.to.map((v, i) => ({ id: 't' + i, text: v, tone: tone(i) })),
        },
        {
          kind: 'row',
          name: 'minutes',
          cells: s.minutes.map((v, i) => ({ id: 'm' + i, text: String(v), tone: tone(i) })),
        },
      ],
    }
  },
  facts: (s) => [
    ['Lines', s.to.length],
    ['Built', s.built],
    ['Had to move over', s.moved],
  ],
  say: (s) =>
    `${five[s.look]} begins at ${s.begin[s.look]}, and the next one at ${s.begin[s.look + 1]}. So its neighbors are everything in between.`,
  now: (s) => ({ lines: s.to.length, built: s.built, moved: s.moved }),
})

// Walk it yourself: one way only, and every line takes its time.
export const arrows: [from: string, to: string, minutes: number][] = [
  ['Depot', 'Zoo', 3],
  ['Depot', 'Market', 7],
  ['Zoo', 'Park', 4],
  ['Park', 'Station', 2],
  ['Station', 'Market', 3],
  ['Market', 'School', 2],
  ['School', 'Harbor', 3],
  ['Station', 'Museum', 9],
  ['Harbor', 'Museum', 4],
  ['Park', 'Museum', 12],
]
type Trip = { way: string[] }
const took = (way: string[]) =>
  range(way.length - 1).reduce(
    (t, i) => t + arrows.find((a) => a[0] === way[i] && a[1] === way[i + 1])![2],
    0,
  )
export const dsTrip = bench<Trip>({
  start: () => ({ way: ['Depot'] }),
  below: (s) => [{ do: 'back', name: 'One step back', off: s.way.length < 2 }],
  tap: (s, what) =>
    arrows.some((a) => a[0] === s.way.at(-1) && a[1] === what) ? `Go to ${what}` : undefined,
  act: (s, what, value) => ({ way: what === 'back' ? s.way.slice(0, -1) : [...s.way, String(value)] }),
  scene: (s) => {
    const here = s.way.at(-1)!
    return {
      parts: [
        map(
          (n) => ({
            tone:
              n === here
                ? 'hot'
                : s.way.includes(n)
                  ? 'good'
                  : arrows.some((a) => a[0] === here && a[1] === n)
                    ? 'new'
                    : undefined,
          }),
          arrows.map(([from, to, m]) => ({
            from,
            to,
            one: true,
            text: String(m),
            tone: s.way.some((n, i) => n === from && s.way[i + 1] === to) ? 'hot' : undefined,
          })),
        ),
      ],
    }
  },
  facts: (s) => [
    ['Minutes', took(s.way)],
    ['Lines', s.way.length - 1],
  ],
  say: (s) =>
    s.way.at(-1) === 'Museum'
      ? `${s.way.join(', ')}: ${took(s.way)} minutes.`
      : 'Green stops with a bold border are one arrow away. Tap one of them.',
  now: (s) => ({ there: +(s.way.at(-1) === 'Museum'), minutes: took(s.way), lines: s.way.length - 1 }),
})

// The same walk with three waiting rooms
export const roads: [string, string, number][] = [
  ['Depot', 'Market', 4],
  ['Depot', 'Zoo', 3],
  ['Zoo', 'Park', 4],
  ['Park', 'Museum', 12],
  ['Park', 'Station', 2],
  ['Station', 'Museum', 9],
  ['Market', 'Station', 6],
  ['Market', 'School', 2],
  ['School', 'Harbor', 3],
  ['Harbor', 'Museum', 4],
]
export type Room = 'line' | 'pile' | 'heap'
type Waiting = { stop: string; from: string; minutes: number }
export type Search = { room: Room; waiting: Waiting[]; came: Record<string, Waiting>; order: string[] }
export const begin = (room: Room): Search => ({
  room,
  waiting: [{ stop: 'Depot', from: '', minutes: 0 }],
  came: {},
  order: [],
})
export const nextUp = (s: Search) => {
  const open = s.waiting.filter((w) => !s.came[w.stop])
  if (!open.length) return undefined
  return s.room === 'line'
    ? open[0]
    : s.room === 'pile'
      ? open.at(-1)!
      : open.reduce((a, b) => (b.minutes < a.minutes ? b : a))
}
export function visit(s: Search): Search {
  const w = nextUp(s)
  if (!w || s.came.Museum) return s
  const around = roads.flatMap(([a, b, m]) =>
    a === w.stop ? [[b, m] as const] : b === w.stop ? [[a, m] as const] : [],
  )
  const came = { ...s.came, [w.stop]: w }
  return {
    ...s,
    came,
    order: [...s.order, w.stop],
    waiting: [
      ...s.waiting.filter((o) => o !== w && !came[o.stop]),
      ...around
        .filter(([n]) => !came[n])
        .map(([n, m]) => ({ stop: n, from: w.stop, minutes: w.minutes + m })),
    ],
  }
}
export const route = (s: Search, to = 'Museum') => {
  const out: string[] = []
  for (let at = to; at && s.came[at]; at = s.came[at].from) out.unshift(at)
  return out
}
export const dsWaiting = bench<Search>({
  start: () => begin('line'),
  above: (s) => [
    {
      pick: 'room',
      name: 'The waiting room is',
      value: s.room,
      options: [
        ['line', 'a line'],
        ['pile', 'a pile'],
        ['heap', 'a heap'],
      ],
    },
  ],
  more: (s) => !s.came.Museum,
  pace: 700,
  act: (s, what, value) => (what === 'room' ? begin(value as Room) : visit(s)),
  scene: (s) => {
    const way = route(s),
      next = s.came.Museum ? undefined : nextUp(s)
    const on = (a: string, b: string) =>
      way.some((n, i) => (n === a && way[i + 1] === b) || (n === b && way[i + 1] === a))
    return {
      parts: [
        map(
          (n) => ({
            tone: way.includes(n) ? 'good' : n === next?.stop ? 'hot' : s.came[n] ? 'soft' : undefined,
            sub: s.came[n] ? `${s.order.indexOf(n) + 1}. · ${s.came[n].minutes} min` : undefined,
          }),
          roads.map(([from, to, m]) => ({
            from,
            to,
            text: String(m),
            tone: on(from, to) ? 'hot' : undefined,
          })),
        ),
        {
          kind: 'row',
          name: 'in the waiting room',
          from: false,
          cells: s.waiting.map((w, i) => ({
            id: w.stop + w.from + i,
            text: w.stop,
            sub: w.minutes + ' min',
            tone: w === next ? 'hot' : undefined,
          })),
        },
      ],
    }
  },
  facts: (s) => [
    ['Visited', s.order.length],
    ['Lines to the museum', s.came.Museum ? route(s).length - 1 : '?'],
    ['Minutes', s.came.Museum ? s.came.Museum.minutes : '?'],
  ],
  say: (s) => {
    if (s.came.Museum)
      return `${route(s).join(', ')}. ${{ line: 'No other way has fewer lines.', pile: 'It’s a way. Whether it’s a good one is pure luck.', heap: 'No other way is quicker.' }[s.room]}`
    const n = nextUp(s)!
    return `Next: ${n.stop}, ${{ line: 'because it has waited the longest.', pile: 'because it came last.', heap: `because it’s the quickest to reach, with ${plural(n.minutes, 'minute')}.` }[s.room]}`
  },
  now: (s) => ({
    there: +!!s.came.Museum,
    minutes: s.came.Museum?.minutes ?? 99,
    lines: route(s).length - 1,
    visited: s.order.length,
  }),
})

// A maze that you build yourself. Each free square is a stop.
const [ROWS, COLUMNS] = [5, 7]
export function flood(walls: string[]) {
  const far: Record<string, number> = { '0,0': 0 },
    from: Record<string, string> = {},
    line = ['0,0']
  for (const at of line) {
    const [r, c] = at.split(',').map(Number)
    for (const [dr, dc] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ]) {
      const to = `${r + dr},${c + dc}`
      if (
        r + dr < 0 ||
        c + dc < 0 ||
        r + dr >= ROWS ||
        c + dc >= COLUMNS ||
        walls.includes(to) ||
        to in far
      )
        continue
      far[to] = far[at] + 1
      from[to] = at
      line.push(to)
    }
  }
  const way: string[] = []
  for (
    let at: string | undefined = `${ROWS - 1},${COLUMNS - 1}`;
    at !== undefined && at in far;
    at = from[at]
  )
    way.push(at)
  return { far, way, steps: way.length ? way.length - 1 : 0 }
}
export const dsMaze = bench<{ walls: string[] }>({
  start: () => ({ walls: ['0,1', '1,1'] }),
  tap: (s, what) => {
    if (what === '0,0' || what === `${ROWS - 1},${COLUMNS - 1}`) return undefined
    const [r, c] = what.split(',')
    return `${s.walls.includes(what) ? 'No wall' : 'Wall'} at row ${r}, column ${c}`
  },
  act: (s, _, value) => ({
    walls: s.walls.includes(String(value))
      ? s.walls.filter((w) => w !== value)
      : [...s.walls, String(value)],
  }),
  scene: (s) => {
    const f = flood(s.walls)
    return {
      parts: [
        {
          kind: 'grid',
          rows: range(ROWS).map((r) =>
            range(COLUMNS).map((c): Cell => {
              const at = `${r},${c}`
              return s.walls.includes(at)
                ? { text: '', tone: 'bad' }
                : {
                    text: at in f.far ? String(f.far[at]) : '',
                    tone: f.way.includes(at) ? 'good' : at in f.far ? undefined : 'off',
                  }
            }),
          ),
        },
      ],
    }
  },
  facts: (s) => [
    ['Walls', s.walls.length],
    ['Shortest way out', flood(s.walls).steps || 'none'],
  ],
  say: (s) =>
    flood(s.walls).steps
      ? 'Each number says how many steps it is from the top left. The green way is the shortest one.'
      : 'Now nobody gets out. The walk has reached everything it could, and the exit wasn’t part of it.',
  now: (s) => ({ walls: s.walls.length, steps: flood(s.walls).steps }),
})

// A morning in the office: first this, then that
export const tasks: Record<string, [x: number, y: number]> = {
  Unlock: [0, 1],
  Lights: [1, 0],
  Bags: [1, 2],
  Coffee: [2, 0],
  Mail: [2, 1],
  Sort: [2, 2],
  Tag: [3, 2],
  Open: [4, 1],
}
export const needs: [string, string][] = [
  ['Unlock', 'Lights'],
  ['Unlock', 'Bags'],
  ['Lights', 'Coffee'],
  ['Lights', 'Mail'],
  ['Lights', 'Sort'],
  ['Bags', 'Sort'],
  ['Sort', 'Tag'],
  ['Coffee', 'Open'],
  ['Mail', 'Open'],
  ['Tag', 'Open'],
]
type Morning = { done: string[]; circle: boolean }
const rules = (s: Morning) => (s.circle ? [...needs, ['Coffee', 'Unlock'] as [string, string]] : needs)
const waits = (s: Morning, t: string) =>
  rules(s).filter(([a, b]) => b === t && !s.done.includes(a)).length
const ready = (s: Morning) => Object.keys(tasks).filter((t) => !s.done.includes(t) && !waits(s, t))
export const dsFirst = bench<Morning>({
  start: () => ({ done: [], circle: false }),
  above: (s) => [{ turn: 'circle', name: 'Nobody unlocks without coffee', on: s.circle }],
  tap: (s, what) => (ready(s).includes(what) ? `Do ${what}` : undefined),
  act: (s, what, value) =>
    what === 'circle'
      ? { done: [], circle: value === true }
      : { ...s, done: [...s.done, String(value)] },
  scene: (s) => ({
    parts: [
      {
        kind: 'web',
        high: 200,
        nodes: Object.entries(tasks).map(([t, [x, y]]) => ({
          id: t,
          text: t,
          x,
          y,
          tone: s.done.includes(t) ? 'good' : waits(s, t) ? undefined : 'hot',
          sub: s.done.includes(t) ? `${s.done.indexOf(t) + 1}.` : `waits for ${waits(s, t)}`,
        })),
        ways: rules(s).map(([from, to]) => ({
          from,
          to,
          one: true,
          tone: s.done.includes(from) ? 'soft' : undefined,
        })),
      },
    ],
  }),
  facts: (s) => [
    ['Done', s.done.length],
    ['Ready', ready(s).length],
  ],
  say: (s) => {
    const r = ready(s)
    if (s.done.length === 8) return `${s.done.join(', ')}. Each arrow points to the right in this list.`
    return r.length
      ? `${r.join(', ')}: ${r.length > 1 ? 'they wait for nobody' : 'it waits for nobody'}. Tap one.`
      : 'Nothing is at zero, so nothing can ever begin. Three tasks are waiting for each other in a circle.'
  },
  now: (s) => ({ done: s.done.length, ready: ready(s).length, circle: +s.circle }),
})
