import {
  isName,
  Trap,
  trouble,
  work,
  written,
  type Did,
  type Draft,
  type Fn,
  type Ins,
  type Value,
} from './draft.ts'
import type { Type } from './tree.ts'

// Lantern, the computer in the lighthouse. It has a few registers, a small memory and about twenty words.
// Before registers are handed out, a register can have any name.
export type Mi = {
  w: string
  to?: string
  a?: string
  b?: string | number
  n?: number
  go?: string
  text?: string
  kind?: Type
  // Part of putting something away around a call
  keep?: true
  line: number
}
export const cost: Record<string, number> = {
  set: 1,
  copy: 1,
  add: 1,
  sub: 1,
  mul: 4,
  div: 12,
  rest: 12,
  shift: 1,
  shiftdown: 1,
  less: 1,
  most: 1,
  same: 1,
  differ: 1,
  load: 3,
  store: 3,
  room: 2,
  check: 4,
  jump: 2,
  if: 1,
  ifnot: 1,
  call: 4,
  back: 4,
  grow: 1,
  shrink: 1,
  flash: 1,
  dark: 1,
  show: 1,
  say: 1,
  stop: 0,
  at: 0,
}
const words: Record<string, string> = {
  '+': 'add',
  '-': 'sub',
  '*': 'mul',
  '/': 'div',
  '%': 'rest',
  '<<': 'shift',
  '>>': 'shiftdown',
  '<': 'less',
  '<=': 'most',
  '==': 'same',
  '!=': 'differ',
}
export function spell(m: Mi): string {
  const spot = (a: string, n = 0) => (n ? `[${a} + ${n}]` : `[${a}]`)
  switch (m.w) {
    case 'at':
      return m.go + ':'
    case 'set':
      return `set ${m.to}, ${m.n}`
    case 'load':
      return `load ${m.to}, ${spot(m.a!, m.n)}`
    case 'store':
      return `store ${spot(m.a!, m.n)}, ${m.b}`
    case 'room':
      return `room ${m.to}, ${m.n}`
    case 'jump':
    case 'call':
      return `${m.w} ${m.go}`
    case 'if':
    case 'ifnot':
      return `${m.w} ${m.a} jump ${m.go}`
    case 'grow':
    case 'shrink':
      return `${m.w} ${m.n}`
    case 'say':
      return `say "${m.text}"`
    default:
      return [m.w, [m.to, m.a, m.b].filter((x) => x !== undefined).join(', ')].join(' ').trim()
  }
}
export const listing = (list: Mi[]) => list.map((m) => (m.w === 'at' ? '' : '  ') + spell(m)).join('\n')
export const uses = (m: Mi) =>
  [m.a, m.b].filter((x): x is string => typeof x === 'string' && !!x && x !== 'sp' && x !== 'slot')
export const makes = (m: Mi) => m.to

// ——— Choosing the machine’s words for every step
export function select(f: Fn, all: Draft): Mi[] {
  const out: Mi[] = [],
    mine = new Set(all.map((g) => g.name))
  let temps = 0,
    line = 0
  const put = (m: Omit<Mi, 'line'>) => out.push({ ...m, line })
  const temp = () => '#' + ++temps
  const reg = (v: Value): string => {
    if (typeof v !== 'number') return v
    const to = temp()
    put({ w: 'set', to, n: v })
    return to
  }
  const label = (b: string) => (f.name === 'main' ? '' : f.name + '.') + b
  put({ w: 'at', go: f.name })
  // The caller has left the values on the stack, right above the way back.
  f.params.forEach((p, i) => put({ w: 'load', to: p, a: 'sp', n: 1 + i, kind: 'none' }))
  const step = (x: Ins) => {
    line = x.line
    switch (x.op) {
      case 'copy':
        if (typeof x.a === 'number') put({ w: 'set', to: x.to, n: x.a })
        else put({ w: 'copy', to: x.to, a: x.a })
        break
      case 'pair': {
        if (x.sign === '>' || x.sign === '>=')
          put({ w: x.sign === '>' ? 'less' : 'most', to: x.to, a: reg(x.b), b: x.a })
        else put({ w: words[x.sign], to: x.to, a: reg(x.a), b: x.b })
        break
      }
      case 'list':
        put({ w: 'room', to: x.to, n: x.items.length })
        x.items.forEach((v, i) => put({ w: 'store', a: x.to, n: 1 + i, b: reg(v) }))
        break
      case 'load':
      case 'store': {
        const spot = reg(x.a)
        put({ w: 'check', a: spot, b: x.list })
        let a = x.list,
          n = 1
        if (typeof x.a === 'number') n += x.a
        else {
          a = temp()
          put({ w: 'add', to: a, a: x.list, b: spot })
        }
        if (x.op === 'load') put({ w: 'load', to: x.to, a, n })
        else put({ w: 'store', a, n, b: reg(x.b) })
        break
      }
      case 'call': {
        const [v] = x.args
        if (mine.has(x.name)) {
          x.args.forEach((a, i) => put({ w: 'store', a: 'sp', n: i, b: reg(a), kind: 'none' }))
          put({ w: 'call', go: x.name, n: x.args.length, ...(x.to && { to: x.to }) })
        } else if (x.name === 'size') put({ w: 'load', to: x.to, a: v as string, n: 0 })
        else if (typeof v === 'string' && v[0] === '"') put({ w: 'say', text: v.slice(1) })
        else put({ w: x.name, a: reg(v), ...(x.name === 'show' && { kind: x.kind }) })
        break
      }
    }
  }
  f.blocks.forEach((b, i) => {
    if (i) put({ w: 'at', go: label(b.name) })
    b.ins.forEach(step)
    line = b.end.line
    const after = f.blocks[i + 1]?.name
    if (b.end.op === 'go') {
      if (b.end.go !== after) put({ w: 'jump', go: label(b.end.go) })
    } else if (b.end.op === 'if') {
      const a = reg(b.end.a)
      if (b.end.yes === after) put({ w: 'ifnot', a, go: label(b.end.no) })
      else {
        put({ w: 'if', a, go: label(b.end.yes) })
        if (b.end.no !== after) put({ w: 'jump', go: label(b.end.no) })
      }
    } else if (f.name === 'main') put({ w: 'stop' })
    else put({ w: 'back', ...(b.end.a !== undefined && { a: reg(b.end.a) }) })
  })
  return out
}

// ——— Machine code that somebody typed
const three = new Set(Object.values(words))
export function readCode(
  text: string,
  registers = 4,
): { code: Mi[]; wrong?: { line: number; say: string } } {
  const code: Mi[] = [{ w: 'at', go: 'main', line: 0 }],
    asked: [string, number][] = []
  let bad: { line: number; say: string } | undefined
  text.split('\n').forEach((raw, i) => {
    const line = i + 1,
      s = raw.replace(/\/\/.*/, '').trim(),
      stop = (say: string) => (bad ??= { line, say })
    if (!s || bad) return
    const label = /^([a-z]\w*):$/i.exec(s)
    if (label) {
      if (label[1] !== 'main' && code.some((m) => m.w === 'at' && m.go === label[1]))
        return stop(`There are two places called “${label[1]}”.`)
      if (label[1] !== 'main') code.push({ w: 'at', go: label[1], line })
      return
    }
    const [, w, rest] = /^(\S+)\s*(.*)$/.exec(s)!,
      parts = rest ? rest.split(/\s*,\s*/) : []
    const cup = (x = '') => {
        if (!new RegExp(`^r[0-${registers - 1}]$`).test(x))
          stop(`“${x || 'nothing'}” isn’t one of the cups r0 to r${registers - 1}.`)
        return x
      },
      number = (x = '') => {
        if (!/^-?\d+$/.test(x)) stop(`“${x || 'nothing'}” isn’t a number.`)
        if (Number(x) !== (Number(x) | 0)) stop(`${x} is too large. It doesn’t fit into 32 bits.`)
        return Number(x)
      },
      either = (x = '') => (/^r/.test(x) ? cup(x) : number(x)),
      spot = (x = '') => {
        const m = /^\[\s*(\w+)\s*(?:\+\s*(\d+)\s*)?\]$/.exec(x)
        if (!m) {
          stop('An address looks like this: [r1 + 2]')
          return { a: 'r0', n: 0 }
        }
        return { a: m[1] === 'sp' ? 'sp' : cup(m[1]), n: Number(m[2] ?? 0) }
      },
      many = (n: number) =>
        parts.length === n || !stop(`“${w}” needs ${n === 1 ? 'one thing' : n + ' things'} here.`)
    if (three.has(w)) {
      if (many(3)) code.push({ w, to: cup(parts[0]), a: cup(parts[1]), b: either(parts[2]), line })
    } else if (w === 'set') {
      if (many(2)) code.push({ w, to: cup(parts[0]), n: number(parts[1]), line })
    } else if (w === 'copy') {
      if (many(2)) code.push({ w, to: cup(parts[0]), a: cup(parts[1]), line })
    } else if (w === 'load') {
      if (many(2)) code.push({ w, to: cup(parts[0]), ...spot(parts[1]), line })
    } else if (w === 'store') {
      if (many(2)) code.push({ w, ...spot(parts[0]), b: cup(parts[1]), line })
    } else if (w === 'room') {
      if (many(2)) code.push({ w, to: cup(parts[0]), n: number(parts[1]), line })
    } else if (w === 'check') {
      if (many(2)) code.push({ w, a: cup(parts[0]), b: cup(parts[1]), line })
    } else if (w === 'jump') {
      if (many(1)) {
        code.push({ w, go: parts[0], line })
        asked.push([parts[0], line])
      }
    } else if (w === 'if' || w === 'ifnot') {
      const m = /^(\w+)\s+jump\s+(\w+)$/.exec(rest)
      if (!m) stop(`It should look like this: ${w} r0 jump again`)
      else {
        code.push({ w, a: cup(m[1]), go: m[2], line })
        asked.push([m[2], line])
      }
    } else if (w === 'flash' || w === 'dark' || w === 'show') {
      if (many(1))
        code.push({ w, a: cup(parts[0]), ...(w === 'show' && { kind: 'int' as const }), line })
    } else if (w === 'stop') code.push({ w, line })
    else stop(`Lantern has no word called “${w}”.`)
  })
  for (const [go, line] of asked)
    if (!code.some((m) => m.w === 'at' && m.go === go))
      bad ??= { line, say: `There’s no place called “${go}”.` }
  code.push({ w: 'stop', line: 0 })
  return { code, wrong: bad }
}

// ——— Who is needed at the same time as whom?
export type Web = {
  // For every line, the names whose values are still needed after it
  after: Set<string>[]
  names: string[]
  near: Map<string, Set<string>>
  // Pairs that would like the same register, because one is a copy of the other
  pairs: [string, string][]
  // How often a name is used, with loops counted ten times
  worth: Map<string, number>
}
export function web(list: Mi[]): Web {
  const at = new Map(list.flatMap((m, i) => (m.w === 'at' ? [[m.go!, i] as const] : [])))
  const next = (i: number) => {
    const m = list[i]
    if (m.w === 'stop' || m.w === 'back') return []
    if (m.w === 'jump') return [at.get(m.go!)!]
    if (m.w === 'if' || m.w === 'ifnot') return [at.get(m.go!)!, i + 1]
    return [i + 1]
  }
  const before = list.map(() => new Set<string>()),
    after = list.map(() => new Set<string>())
  for (let moved = true; moved;) {
    moved = false
    for (let i = list.length - 1; i >= 0; i--) {
      const o = new Set<string>()
      for (const n of next(i)) before[n]?.forEach((v) => o.add(v))
      const b = new Set(o)
      if (list[i].to) b.delete(list[i].to!)
      uses(list[i]).forEach((v) => b.add(v))
      if (b.size !== before[i].size || o.size !== after[i].size) moved = true
      before[i] = b
      after[i] = o
    }
  }
  const near = new Map<string, Set<string>>(),
    worth = new Map<string, number>(),
    pairs: [string, string][] = []
  // A jump upwards closes a loop.
  const deep = list.map(() => 0)
  list.forEach((m, i) => {
    const to = m.go !== undefined && m.w !== 'at' && m.w !== 'call' ? at.get(m.go) : undefined
    if (to !== undefined && to < i) for (let k = to; k <= i; k++) deep[k]++
  })
  const touch = (v: string) => {
    if (!near.has(v)) near.set(v, new Set())
    return near.get(v)!
  }
  const link = (a: string, b: string) => {
    if (a === b) return
    touch(a).add(b)
    touch(b).add(a)
  }
  list.forEach((m, i) => {
    for (const v of [...uses(m), ...(m.to ? [m.to] : [])]) {
      touch(v)
      worth.set(v, (worth.get(v) ?? 0) + 10 ** Math.min(3, deep[i]))
    }
    if (m.to) for (const v of after[i]) if (!(m.w === 'copy' && v === m.a)) link(m.to, v)
    if (m.w === 'copy' && m.a && m.to) pairs.push([m.to, m.a])
  })
  return { after, names: [...near.keys()], near, pairs, worth }
}

// ——— Handing out registers like colors: neighbors never get the same one
export type Colors = { of: Map<string, number>; order: string[]; out: string[] }
export function color(w: Web, k: number, keep: Set<string> = new Set()): Colors {
  const left = new Map(w.names.map((v) => [v, new Set(w.near.get(v))])),
    stack: string[] = []
  while (left.size) {
    // Whoever has fewer than k neighbors always finds a color later. If nobody does, the name that is used
    // least for its number of neighbors goes, and may have to live in memory.
    const all = [...left.keys()],
      easy = all.find((v) => left.get(v)!.size < k)
    const v =
      easy ??
      all
        .filter((v) => !keep.has(v))
        .concat(all)
        .slice(0, Math.max(1, all.filter((v) => !keep.has(v)).length))
        .reduce((a, b) =>
          w.worth.get(b)! / left.get(b)!.size < w.worth.get(a)! / left.get(a)!.size ? b : a,
        )
    stack.push(v)
    left.get(v)!.forEach((n) => left.get(n)?.delete(v))
    left.delete(v)
  }
  const of = new Map<string, number>(),
    out: string[] = [],
    order = [...stack].reverse()
  for (const v of order) {
    const taken = new Set([...w.near.get(v)!].flatMap((n) => (of.has(n) ? [of.get(n)!] : []))),
      free = Array.from({ length: k }, (_, i) => i).filter((c) => !taken.has(c))
    // A copy prefers the color of the original. Then the copy itself disappears.
    const wish = w.pairs
      .flatMap(([a, b]) => (a === v ? [b] : b === v ? [a] : []))
      .map((n) => of.get(n))
      .find((c) => c !== undefined && free.includes(c))
    if (free.length) of.set(v, wish ?? free[0])
    else out.push(v)
  }
  // A second look at the copies: maybe one side can move over to the other’s color now.
  for (const [a, b] of w.pairs)
    for (const [v, n] of [
      [a, b],
      [b, a],
    ]) {
      const c = of.get(n)
      if (c === undefined || !of.has(v) || of.get(v) === c || w.near.get(v)!.has(n)) continue
      if (![...w.near.get(v)!].some((x) => of.get(x) === c)) of.set(v, c)
    }
  return { of, order, out }
}
// The other way: walk through the program once, from top to bottom, and hand registers out as they get free.
export type Span = { name: string; from: number; to: number; reg?: number }
export function spans(list: Mi[], w = web(list)): Span[] {
  const s = new Map<string, Span>()
  const see = (v: string, i: number) => {
    const x = s.get(v)
    if (!x) s.set(v, { name: v, from: i, to: i })
    else {
      x.from = Math.min(x.from, i)
      x.to = Math.max(x.to, i)
    }
  }
  list.forEach((m, i) => {
    if (m.to) see(m.to, i)
    uses(m).forEach((v) => see(v, i))
    w.after[i].forEach((v) => see(v, i))
  })
  return [...s.values()].sort((a, b) => a.from - b.from || a.to - b.to)
}
export function scan(list: Span[], k: number): Colors {
  const of = new Map<string, number>(),
    out: string[] = []
  let busy: Span[] = []
  for (const s of list) {
    busy = busy.filter((b) => b.to > s.from)
    const taken = new Set(busy.map((b) => of.get(b.name)!)),
      free = Array.from({ length: k }, (_, i) => i).find((c) => !taken.has(c))
    if (free !== undefined) {
      of.set(s.name, free)
      busy.push(s)
      continue
    }
    // Nobody is free. Whoever stays longest has to go.
    const last = [...busy, s].reduce((a, b) => (b.to > a.to ? b : a))
    out.push(last.name)
    if (last !== s) {
      of.set(s.name, of.get(last.name)!)
      of.delete(last.name)
      busy = [...busy.filter((b) => b !== last), s]
    }
  }
  return { of, order: list.map((s) => s.name), out }
}

// ——— Names that found no register live in memory. They’re fetched right before every use.
export type Placed = {
  code: Mi[]
  // What it looked like before names became registers, with the fetching in it
  loose: Mi[]
  web: Web
  colors: Colors
  spilled: string[]
  frame: number
  // Copies that disappeared, because both sides share a register
  gone: number
  rounds: number
}
// Some names can be sent to memory from the start.
export function place(list: Mi[], k = 4, how: 'color' | 'scan' = 'color', first: string[] = []): Placed {
  let loose = list,
    slots = 0,
    rounds = 0,
    temps = 0
  const spilled: string[] = [],
    home = new Map<string, number>(),
    short = new Set<string>()
  let w = web(loose),
    c: Colors
  for (;;) {
    rounds++
    w = web(loose)
    c =
      rounds === 1 && first.length
        ? { of: new Map(), order: [], out: first }
        : how === 'color'
          ? color(w, k, short)
          : scan(spans(loose, w), k)
    if (!c.out.length) break
    if (rounds > 12) throw Error(`Lantern can’t work with ${k} registers here`)
    const bad = c.out.filter((v) => !short.has(v)),
      goes = new Set(bad.length ? bad : c.out)
    for (const v of goes) {
      if (!home.has(v)) home.set(v, slots++)
      if (!short.has(v)) spilled.push(v)
    }
    loose = loose.flatMap((m): Mi[] => {
      const front: Mi[] = [],
        behind: Mi[] = [],
        x = { ...m }
      const fetch = (v: string) => {
        const to = v + '~' + ++temps
        short.add(to)
        front.push({ w: 'load', to, a: 'slot', n: home.get(v)!, line: m.line })
        return to
      }
      const got = new Map<string, string>()
      for (const v of new Set(uses(m))) if (goes.has(v)) got.set(v, fetch(v))
      if (x.a && got.has(x.a)) x.a = got.get(x.a)
      if (typeof x.b === 'string' && got.has(x.b)) x.b = got.get(x.b)
      if (x.to && goes.has(x.to)) {
        const to = x.to + '~' + ++temps
        short.add(to)
        behind.push({ w: 'store', a: 'slot', n: home.get(x.to)!, b: to, line: m.line })
        x.to = to
      }
      return [...front, x, ...behind]
    })
  }
  // Around a call, everything that is still needed goes to memory, because the other function uses the
  // same registers.
  const most = Math.max(0, ...loose.filter((m) => m.w === 'call').map((m) => m.n ?? 0)),
    r = (v: string) => (v === 'sp' ? v : 'r' + c.of.get(v)),
    saved = new Map<string, number>(),
    code: Mi[] = []
  let gone = 0
  const spot = (n: number) => most + n
  loose.forEach((m, i) => {
    const line = m.line
    if (m.w === 'call') {
      const keep = [...w.after[i]].filter((v) => v !== m.to)
      for (const v of keep) if (!saved.has(v)) saved.set(v, slots++)
      for (const v of keep)
        code.push({ w: 'store', a: 'sp', n: spot(saved.get(v)!), b: r(v), keep: true, line })
      code.push({ w: 'call', go: m.go, line })
      if (m.to && r(m.to) !== 'r0') code.push({ w: 'copy', to: r(m.to), a: 'r0', line })
      for (const v of keep)
        code.push({ w: 'load', to: r(v), a: 'sp', n: spot(saved.get(v)!), keep: true, line })
      return
    }
    if (m.w === 'back') {
      if (m.a && r(m.a) !== 'r0') code.push({ w: 'copy', to: 'r0', a: r(m.a), line })
      code.push({ w: 'shrink', n: 0, line }, { w: 'back', line })
      return
    }
    const x = { ...m }
    if (x.to) x.to = r(x.to)
    if (x.a) x.a = x.a === 'slot' ? 'slot' : r(x.a)
    if (typeof x.b === 'string') x.b = r(x.b)
    if (x.w === 'copy' && x.to === x.a) {
      gone++
      return
    }
    code.push(x)
  })
  const frame = most + slots,
    main = list[0].go === 'main'
  const done = code.flatMap((m, i): Mi[] => {
    const x = { ...m }
    if (x.a === 'slot') {
      x.a = 'sp'
      x.n = spot(x.n!)
    } else if (x.w === 'load' && x.kind === 'none') x.n = x.n! + frame
    if (x.w === 'shrink') {
      if (!frame) return []
      x.n = frame
    }
    return i === 0 && frame && !(main && !frame) ? [x, { w: 'grow', n: frame, line: x.line }] : [x]
  })
  return { code: done, loose, web: w, colors: c, spilled, frame, gone, rounds }
}
// Small repairs through a tiny window: jumps to the next line, and a load right after its own store
export function peep(list: Mi[]): { code: Mi[]; notes: string[] } {
  const notes: string[] = []
  let code = list
  for (let again = true; again;) {
    again = false
    const used = new Set(code.flatMap((m) => (m.w !== 'at' && m.go ? [m.go] : [])))
    const next = code.filter((m, i) => {
      const n = code[i + 1],
        p = code[i - 1]
      if (m.w === 'jump' && n?.w === 'at' && n.go === m.go) {
        notes.push(`${spell(m)} leads to the next line`)
        return false
      }
      if (m.w === 'copy' && m.to === m.a) return false
      if (
        m.w === 'load' &&
        p?.w === 'store' &&
        p.a === m.a &&
        (p.n ?? 0) === (m.n ?? 0) &&
        p.b === m.to
      ) {
        notes.push(`${spell(m)} fetches what is there already`)
        return false
      }
      if (m.w === 'at' && i && !used.has(m.go!) && /B\d+$/.test(m.go!)) return false
      return true
    })
    if (next.length < code.length) again = true
    code = next
  }
  return { code, notes }
}

// ——— The machine itself
export type State = {
  at: number
  regs: number[]
  sp: number
  free: number
  mem: Int32Array
  cycles: number
  steps: number
  did: Did[]
  over: boolean
}
export const space = 1024
export const power = (code: Mi[], words = space): State => ({
  at: Math.max(
    0,
    code.findIndex((m) => m.w === 'at' && m.go === 'main'),
  ),
  regs: Array(16).fill(0),
  sp: words,
  free: 0,
  mem: new Int32Array(words),
  cycles: 0,
  steps: 0,
  did: [],
  over: false,
})
export function doors(code: Mi[]) {
  return new Map(code.flatMap((m, i) => (m.w === 'at' ? [[m.go!, i] as const] : [])))
}
export function step(s: State, code: Mi[], at = doors(code)) {
  const m = code[s.at]
  if (!m || s.over) {
    s.over = true
    return
  }
  const stop = (say: string) => {
    s.did.push({ error: say })
    s.over = true
  }
  const get = (v: string | number | undefined) =>
      typeof v === 'number' ? v : v === 'sp' ? s.sp : s.regs[+v!.slice(1)],
    set = (n: number) => (s.regs[+m.to!.slice(1)] = n)
  s.cycles += cost[m.w]
  if (m.w !== 'at') s.steps++
  s.at++
  try {
    switch (m.w) {
      case 'at':
        break
      case 'set':
        set(m.n!)
        break
      case 'copy':
        set(get(m.a))
        break
      case 'load':
        set(s.mem[get(m.a) + (m.n ?? 0)])
        break
      case 'store':
        s.mem[get(m.a) + (m.n ?? 0)] = get(m.b)
        break
      case 'room': {
        const spot = s.free
        s.free += m.n! + 1
        if (s.free >= s.sp) return stop('Lantern’s memory is full')
        s.mem[spot] = m.n!
        set(spot)
        break
      }
      case 'check': {
        const n = s.mem[get(m.b)],
          i = get(m.a)
        if (i < 0 || i >= n) return stop(trouble.place(i, n))
        break
      }
      case 'jump':
        s.at = at.get(m.go!)!
        break
      case 'if':
      case 'ifnot':
        if (!!get(m.a) === (m.w === 'if')) {
          s.at = at.get(m.go!)!
          s.cycles++
        }
        break
      case 'call':
        s.sp--
        s.mem[s.sp] = s.at
        s.at = at.get(m.go!)!
        break
      case 'back':
        s.at = s.mem[s.sp]
        s.sp++
        break
      case 'grow':
        s.sp -= m.n!
        if (s.sp <= s.free + 4) return stop(trouble.deep)
        break
      case 'shrink':
        s.sp += m.n!
        break
      case 'flash':
        s.did.push({ flash: get(m.a) })
        break
      case 'dark':
        s.did.push({ dark: get(m.a) })
        break
      case 'show': {
        const v = get(m.a)
        s.did.push({
          show: written(m.kind === 'list' ? [...s.mem.slice(v + 1, v + 1 + s.mem[v])] : v, m.kind),
        })
        break
      }
      case 'say':
        s.did.push({ show: m.text! })
        break
      case 'stop':
        s.over = true
        break
      default: {
        const sign = Object.keys(words).find((k) => words[k] === m.w)!
        set(work(sign, get(m.a), get(m.b)))
      }
    }
  } catch (e) {
    if (!(e instanceof Trap)) throw e
    stop(e.message)
  }
}
export function runCode(code: Mi[], most = 400_000, words = space): State {
  const s = power(code, words),
    at = doors(code)
  while (!s.over) {
    step(s, code, at)
    if (s.steps > most) {
      s.did.push({ error: trouble.long })
      s.over = true
    }
  }
  return s
}
export { isName }
