import {
  dim3,
  none,
  num,
  ptr,
  spell,
  Wrong,
  type Ex,
  type Fn,
  type Num,
  type Program,
  type St,
  type Type,
  type Var,
} from './read.ts'
import { casts, cut, fetch, GB4, Memory, put, type Room } from './memory.ts'
import { functions, type Native } from './natives.ts'

// A warp works like the real thing: one instruction at a time for all of its lanes, and a mask that says
// which of them take part. Every expression becomes a small function that fills a whole row of values.
export class Mask {
  on: Uint8Array
  n = 0
  constructor(wide: number) {
    this.on = new Uint8Array(wide)
  }
  count() {
    let n = 0
    for (let i = 0; i < this.on.length; i++) n += this.on[i]
    this.n = n
    return this
  }
}
export type Row = Float64Array
type Run = (w: Warp, m: Mask) => Row
// A value: a row of numbers, or several rows if it's a struct
export type Val = { t: Type; run: Run; k?: number; many?: Run[]; at?: At }
// Something that can be written to: a variable of the lane, or a place in memory
type At = { slot: number; t: Type } | { where: Run; t: Type }
type Plain = (w: Warp, m: Mask) => void
type Step = { go: Plain; wait?: (w: Warp, m: Mask) => Generator<number, void>; jumps: boolean }

// What a warp did, for the clock: instructions, lines from memory, shared memory, and waiting at a barrier
export type Did = [kind: 'work' | 'far' | 'near' | 'wait', n: number][]
export type Strand = { line: number; on: number[]; n: number }
export type Fetch = { line: number; room: string; write: boolean; at: number[]; size: number }
export type Clash = { room: string; at: number; a: Touch; b: Touch }
type Touch = { who: number; line: number; write: boolean }

export class Warp {
  wide: number
  vars: Row[]
  off: Uint8Array
  // threadIdx.x and .y, blockIdx.x and .y, blockDim.x and .y, gridDim.x and .y
  sys: Row[]
  steps = 0
  busy = 0
  lines = 0
  parts = 0
  work = 0
  did: Did = []
  lanes: Mask
  first = 0
  block = 0
  own: Room[] = []
  shared: Room[] = []
  epoch = 0
  trace?: Strand[]
  fetches?: Fetch[]
  world: World
  constructor(world: World, wide: number, slots: number) {
    this.world = world
    this.wide = wide
    this.vars = Array.from({ length: slots }, () => new Float64Array(wide))
    this.off = new Uint8Array(wide)
    this.sys = Array.from({ length: 8 }, () => new Float64Array(wide))
    this.lanes = new Mask(wide)
  }
  tick(m: Mask, line: number, cost = 1) {
    this.steps += cost
    this.busy += cost * m.n
    this.work += cost
    if ((this.world.left -= cost * 8 + m.n) < 0) {
      this.world.left = 0
      throw new Wrong('This went on and on, so it was stopped', line)
    }
    if (this.trace) this.note(m, line, cost)
  }
  note(m: Mask, line: number, cost: number) {
    const all = this.trace!,
      last = all.at(-1)
    if (last && last.line === line && last.on.every((v, i) => v === m.on[i])) last.n += cost
    else if (all.length < 4000) all.push({ line, on: [...m.on], n: cost })
  }
  // One access of a whole warp. Places next to each other share a line of 128 bytes.
  touch(at: Row, m: Mask, size: number, line: number, r: Room, write: boolean) {
    this.tick(m, line)
    if (r.where === 'own') return
    const { world } = this
    if (r.where === 'shared') {
      this.log('near', 1)
      return
    }
    if (world.host) return
    let lines = 0,
      parts = 0,
      a = -1,
      b = -1
    const { seen } = world
    seen.clear()
    for (let i = 0; i < this.wide; i++) {
      if (!m.on[i]) continue
      const p = Math.floor(at[i] / 32)
      if (p !== a && !seen.has(p)) {
        seen.add(p)
        parts++
        const l = Math.floor(p / 4)
        if (l !== b && !seen.has(-1 - l)) {
          seen.add(-1 - l)
          lines++
        }
        b = l
      }
      a = p
    }
    this.lines += lines
    this.parts += parts
    this.log('far', lines)
    if (this.fetches && this.fetches.length < 400)
      this.fetches.push({
        line,
        room: r.name,
        write,
        size,
        at: Array.from(at, (x, i) => (m.on[i] ? x - r.id * GB4 : -1)),
      })
  }
  log(kind: Did[0][0], n: number) {
    if (this.work) this.did.push(['work', this.work])
    this.work = 0
    this.did.push([kind, n])
  }
}
export type Launched = {
  name: string
  blocks: number
  threads: number
  steps: number
  busy: number
  lanes: number
  lines: number
  bytes: number
  warps: Did[][]
  trace: Strand[]
  fetches: Fetch[]
  cycles: number
}
// Everything a running program shares
export class World {
  memory = new Memory()
  out: string[] = []
  left = 30e6
  seen = new Set<number>()
  host = true
  wide = 32
  clashes: Clash[] = []
  watch?: Map<
    number,
    {
      last?: Touch & { epoch: number; block: number; atomic: boolean }
      reads: (Touch & { epoch: number; block: number })[]
    }
  >
  look = 0
  runs: Launched[] = []
  shuffle?: () => number
  // Set by the office
  launch?: (name: string, how: number[], args: number[][], line: number) => void
  print(s: string) {
    this.out.push(s)
  }
  // Two threads used the same place, one of them wrote, and nothing decides who’s first.
  saw(
    r: Room,
    off: number,
    who: number,
    block: number,
    epoch: number,
    line: number,
    write: boolean,
    atomic: boolean,
  ) {
    const key = r.id * GB4 + (off & ~3),
      map = this.watch!
    let c = map.get(key)
    if (!c) map.set(key, (c = { reads: [] }))
    const ordered = (o: { who: number; epoch: number; block: number }) =>
      o.who === who || (o.block === block && o.epoch < epoch)
    const { last } = c
    const clash = (o: Touch) => {
      if (
        this.clashes.length < 60 &&
        !this.clashes.some((x) => x.room === r.name && x.a.line === o.line && x.b.line === line)
      )
        this.clashes.push({
          room: r.name,
          at: Math.floor(off / (r.of.size || 1)),
          a: o,
          b: { who, line, write },
        })
    }
    if (last && !ordered(last) && !(last.atomic && atomic)) clash(last)
    if (write) {
      if (!atomic) for (const x of c.reads) if (!ordered(x)) clash(x)
      c.reads = []
      c.last = { who, line, write, epoch, block, atomic }
    } else if (c.reads.length < 4) c.reads.push({ who, line, write, epoch, block })
  }
}

const isNum = (t: Type): t is Extract<Type, { k: 'num' }> => t.k === 'num'
const isFloat = (t: Type) => isNum(t) && (t.name === 'float' || t.name === 'double')
export const code = (t: Type): Num | 'ptr' => (isNum(t) ? t.name : 'ptr')
const order: Num[] = ['bool', 'char', 'uchar', 'int', 'uint', 'long', 'float', 'double']
// Which type a sum of the two has
export const wider = (a: Type, b: Type): Type => {
  if (!isNum(a)) return a
  if (!isNum(b)) return b
  return num(order[Math.max(3, order.indexOf(a.name), order.indexOf(b.name))])
}
const leaves = (t: Type, at = 0): { t: Type; at: number }[] =>
  t.k === 'struct' ? t.fields.flatMap((f) => leaves(f.t, at + f.at)) : [{ t, at }]

type Seen =
  | { is: 'slot'; slot: number; t: Type }
  | { is: 'own'; i: number; t: Type }
  | { is: 'shared'; i: number; t: Type }
  | { is: 'room'; room: Room; t: Type }
  | { is: 'const'; k: number; t: Type }
  | { is: 'text'; v: string }

// Turns the tree of one kernel, or of main, into functions
export class Maker {
  slots = 0
  owns: { name: string; t: Type }[] = []
  shares: { name: string; t: Type }[] = []
  scopes: Map<string, Seen>[] = []
  waits = false
  calls: string[] = []
  // Variables with a & in front of them somewhere. They live in memory, not in a register.
  taken = new Set<string>()
  ret?: { t: Type; slots: number[] }
  loops = 0
  world: World
  program: Program
  host: boolean
  wide: number
  constructor(world: World, program: Program, host: boolean, outer: Map<string, Seen>) {
    this.world = world
    this.program = program
    this.host = host
    this.wide = host ? 1 : world.wide
    this.scopes.push(outer)
  }
  row = () => new Float64Array(this.wide)
  fail(say: string, line: number): never {
    throw new Wrong(say, line)
  }
  look(name: string) {
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      const v = this.scopes[i].get(name)
      if (v) return v
    }
  }
  constant(k: number, t: Type): Val {
    const row = this.row().fill(k)
    return { t, k, run: () => row }
  }
  // The same value as another type
  turn(v: Val, t: Type, line: number): Val {
    if (t.k === 'struct' || v.t.k === 'struct') {
      if (t === dim3 && isNum(v.t)) {
        const one = this.constant(1, num('int')).run,
          many = [this.turn(v, num('int'), line).run, one, one]
        return { t, run: many[0], many }
      }
      if (t.k === 'struct' && v.t.k === 'struct' && t.name === v.t.name) return v
      return this.fail(`${spell(v.t)} can’t become ${spell(t)}`, line)
    }
    if (v.t.k === 'array') v = this.decay(v)
    if (t.k === 'ptr') {
      if (v.t.k === 'ptr' || v.k === 0) return { ...v, t }
      return this.fail(`${spell(v.t)} can’t become a pointer`, line)
    }
    if (t.k === 'thing' || v.t.k === 'thing') return v.t.k === t.k ? v : { ...v, t }
    if (v.t.k === 'void') return this.fail('This function doesn’t return anything', line)
    if (!isNum(t)) return this.fail(`${spell(v.t)} can’t become ${spell(t)}`, line)
    if (v.t.k === 'ptr') {
      if (t.name === 'bool') return this.map(v, t, (x) => (x ? 1 : 0))
      return this.fail(`A pointer can’t become ${spell(t)}`, line)
    }
    const from = (v.t as { name: Num }).name,
      to = t.name
    if (from === to) return v
    if (v.k !== undefined) return this.constant(cut(v.k, to), t)
    if (isFloat(v.t) && !isFloat(t)) return this.map(v, t, (x) => cut(x, to))
    if (to === 'double' || to === 'long' || (to === 'int' && order.indexOf(from) < 3))
      return { ...v, t, at: undefined }
    return this.map(v, t, casts[to])
  }
  map(v: Val, t: Type, f: (x: number) => number): Val {
    const out = this.row(),
      { run } = v
    return {
      t,
      run: (w, m) => {
        const a = run(w, m)
        for (let i = 0; i < out.length; i++) if (m.on[i]) out[i] = f(a[i])
        return out
      },
    }
  }
  // An array is the address of its first place.
  decay(v: Val): Val {
    if (v.t.k !== 'array') return v
    const at = v.at as { where: Run }
    return { t: ptr(v.t.of), run: at.where }
  }
  // Reads what's at a place
  load(at: At, line: number): Val {
    const { t } = at
    if ('slot' in at) {
      const { slot } = at
      if (t.k === 'struct') {
        const many = leaves(t).map(
          (_, i): Run =>
            (w) =>
              w.vars[slot + i],
        )
        return { t, at, many, run: many[0] }
      }
      return { t, at, run: (w) => w.vars[slot] }
    }
    if (t.k === 'array') return { t, at, run: at.where }
    const read = (t: Type, by: number): Run => {
      const kind = code(t),
        { size } = t,
        out = this.row(),
        there = this.row(),
        { memory } = this.world,
        { host } = this
      return (w, m) => {
        const a = at.where(w, m)
        let r: Room | undefined,
          base = 0
        for (let i = 0; i < out.length; i++) {
          if (!m.on[i]) continue
          const x = a[i] + by
          there[i] = x
          if (!r || x < base || x >= base + r.size || r.gone || x % size) {
            r = memory.find(x, size, host, line, false)
            base = r.id * GB4
          }
          out[i] = fetch(r, x - base, kind)
          if (w.world.watch && !host && r.where !== 'own')
            w.world.saw(r, x - base, w.first + i, w.block, w.epoch, line, false, false)
        }
        if (r) w.touch(there, m, size, line, r, false)
        return out
      }
    }
    if (t.k === 'struct') {
      const many = leaves(t).map((l) => read(l.t, l.at))
      return { t, at, many, run: many[0] }
    }
    return { t, at, run: read(t, 0) }
  }
  // Writes a value to a place
  store(at: At, v: Val, line: number): Plain {
    const { t } = at
    if ('slot' in at) {
      const { slot } = at,
        from = v.many ?? [v.run],
        hold = from.map(() => this.row())
      return (w, m) => {
        // All parts are read before the first one is written.
        from.forEach((f, k) => {
          const a = f(w, m)
          if (from.length === 1) {
            const to = w.vars[slot]
            for (let i = 0; i < to.length; i++) if (m.on[i]) to[i] = a[i]
          } else hold[k].set(a)
        })
        if (from.length > 1)
          hold.forEach((a, k) => {
            const to = w.vars[slot + k]
            for (let i = 0; i < to.length; i++) if (m.on[i]) to[i] = a[i]
          })
      }
    }
    if (t.k === 'array')
      return this.fail('An array can’t be replaced as a whole. Copy it place by place.', line)
    const { memory } = this.world,
      { host } = this
    const write = (t: Type, by: number, from: Run) => {
      const kind = code(t),
        { size } = t,
        there = this.row()
      return (w: Warp, m: Mask, a: Row) => {
        const v = from(w, m)
        let r: Room | undefined,
          base = 0
        for (let i = 0; i < there.length; i++) {
          if (!m.on[i]) continue
          const x = a[i] + by
          there[i] = x
          if (!r || x < base || x >= base + r.size || r.gone || x % size) {
            r = memory.find(x, size, host, line, true)
            base = r.id * GB4
          }
          put(r, x - base, kind, v[i])
          if (w.world.watch && !host && r.where !== 'own')
            w.world.saw(r, x - base, w.first + i, w.block, w.epoch, line, true, false)
        }
        if (r) w.touch(there, m, size, line, r, true)
      }
    }
    const all =
      t.k === 'struct' ? leaves(t).map((l, i) => write(l.t, l.at, v.many![i])) : [write(t, 0, v.run)]
    return (w, m) => {
      const a = at.where(w, m)
      for (const f of all) f(w, m, a)
    }
  }
  // The same place for reading and then for writing. Its address is only worked out once.
  once(at: At): [At, At] {
    if ('slot' in at) return [at, at]
    const held = this.row(),
      { where, t } = at
    return [
      {
        t,
        where: (w, m) => {
          held.set(where(w, m))
          return held
        },
      },
      { t, where: () => held },
    ]
  }
  place(x: Ex): At {
    const v = this.ex(x)
    if (!v.at) this.fail('Only a variable or a place in memory can be on this side', x.line)
    return v.at!
  }
  number(x: Ex): Val {
    const v = this.decay(this.ex(x))
    if (v.t.k !== 'num' && v.t.k !== 'ptr') this.fail(`${spell(v.t)} isn’t a number`, x.line)
    return v
  }
  truth(x: Ex): Val {
    const v = this.number(x)
    return v.t.k === 'ptr' ? this.map(v, num('bool'), (n) => (n ? 1 : 0)) : v
  }
  two(op: string, a: Val, b: Val, line: number): Val {
    a = this.decay(a)
    b = this.decay(b)
    const out = this.row()
    if (a.t.k === 'ptr' || b.t.k === 'ptr') {
      if (/^([=!]=|[<>]=?)$/.test(op) && (a.t.k === b.t.k || a.k === 0 || b.k === 0))
        return this.zip(a, b, num('bool'), line, 1, compare[op])
      if (op === '-' && a.t.k === 'ptr' && b.t.k === 'ptr') {
        const { size } = a.t.to
        return this.zip(a, b, num('long'), line, 1, (x, y) => (x - y) / size)
      }
      if (b.t.k === 'ptr' && op === '+') [a, b] = [b, a]
      if (a.t.k !== 'ptr' || !isNum(b.t) || isFloat(b.t) || !/^[-+]$/.test(op))
        return this.fail(`${spell(a.t)} ${op} ${spell(b.t)} doesn’t work`, line)
      const size = a.t.to.size || 1,
        sign = op === '-' ? -size : size
      const { run: p } = a,
        { run: q } = b
      // The address is worked out together with the access, so it doesn't count as an instruction.
      return {
        t: a.t,
        run: (w, m) => {
          const x = p(w, m),
            y = q(w, m)
          for (let i = 0; i < out.length; i++) if (m.on[i]) out[i] = x[i] + sign * y[i]
          return out
        },
      }
    }
    if (!isNum(a.t) || !isNum(b.t))
      return this.fail(`${spell(a.t)} ${op} ${spell(b.t)} doesn’t work`, line)
    if (op in compare) {
      const t = wider(a.t, b.t)
      return this.zip(this.turn(a, t, line), this.turn(b, t, line), num('bool'), line, 1, compare[op])
    }
    if (op === '<<' || op === '>>') {
      const t = wider(a.t, num('int')),
        u = (t as { name: Num }).name
      if (isFloat(t) || isFloat(b.t)) return this.fail(`${op} needs whole numbers`, line)
      return this.zip(
        this.turn(a, t, line),
        b,
        t,
        line,
        1,
        u === 'long'
          ? op === '<<'
            ? (x, y) => x * 2 ** y
            : (x, y) => Math.floor(x / 2 ** y)
          : op === '<<'
            ? u === 'uint'
              ? (x, y) => (y > 31 ? 0 : (x << y) >>> 0)
              : (x, y) => (y > 31 ? 0 : x << y)
            : u === 'uint'
              ? (x, y) => (y > 31 ? 0 : x >>> y)
              : (x, y) => x >> Math.min(y, 31),
      )
    }
    const t = wider(a.t, b.t),
      u = (t as { name: Num }).name
    a = this.turn(a, t, line)
    b = this.turn(b, t, line)
    if (/^[%&|^]$/.test(op) && isFloat(t))
      return this.fail(
        op === '%' ? '% needs whole numbers. For floats, there’s fmodf.' : `${op} needs whole numbers`,
        line,
      )
    const f = math[u === 'int' || u === 'uint' || u === 'long' || u === 'float' ? u : 'double'][op]
    if (!f) return this.fail(`${op} isn’t part of the practice GPU`, line)
    if (/^[/%]$/.test(op) && !isFloat(t)) {
      if (b.k === 0) return this.fail('This divides by zero', line)
      return this.zip(a, b, t, line, power(b.k) ? 1 : 4, (x, y) => {
        if (!y) throw new Wrong('This divides by zero', line)
        return f(x, y)
      })
    }
    return this.zip(a, b, t, line, op === '/' && b.k === undefined ? 4 : 1, f)
  }
  zip(a: Val, b: Val, t: Type, line: number, cost: number, f: (x: number, y: number) => number): Val {
    if (a.k !== undefined && b.k !== undefined) return this.constant(f(a.k, b.k), t)
    const out = this.row(),
      { run: p } = a,
      { run: q } = b
    return {
      t,
      run: (w, m) => {
        const x = p(w, m),
          y = q(w, m)
        for (let i = 0; i < out.length; i++) if (m.on[i]) out[i] = f(x[i], y[i])
        w.tick(m, line, cost)
        return out
      },
    }
  }
  mask = () => new Mask(this.wide)
  ex(x: Ex): Val {
    const { line } = x
    switch (x.e) {
      case 'num':
        return this.constant(x.v, x.t)
      case 'text':
        return this.fail('Text can only be printed', line)
      case 'size':
        return this.constant(this.ex(x.x).t.size, num('long'))
      case 'name': {
        const v = this.look(x.name)
        if (!v) {
          if (this.program.fns.has(x.name))
            return this.fail(`${x.name} is a function. It needs (…).`, line)
          if (/^cuda[A-Z]/.test(x.name)) return { t: none, run: () => this.row() }
          return this.fail(`There’s no “${x.name}” here`, line)
        }
        if (v.is === 'text') return this.fail('Text can only be printed', line)
        if (v.is === 'const') return this.constant(v.k, v.t)
        if (v.is === 'slot') return this.load({ slot: v.slot, t: v.t }, line)
        const out = this.row()
        if (v.is === 'room') {
          out.fill(v.room.id * GB4)
          if (this.host && v.room.where === 'gpu')
            return this.fail(`${x.name} lives in the memory of the GPU, so the CPU can’t use it`, line)
          return this.load({ where: () => out, t: v.t }, line)
        }
        const { i } = v
        if (v.is === 'shared')
          return this.load({ where: (w) => out.fill(w.shared[i].id * GB4), t: v.t }, line)
        const { size } = v.t
        return this.load(
          {
            where: (w) => {
              const b = w.own[i].id * GB4
              for (let l = 0; l < out.length; l++) out[l] = b + l * size
              return out
            },
            t: v.t,
          },
          line,
        )
      }
      case 'dot': {
        const spot = x.a.e === 'name' && !x.arrow ? builtin[x.a.name] : undefined
        if (spot !== undefined && !this.look((x.a as { name: string }).name)) {
          const y = 'xyz'.indexOf(x.name)
          if (y < 0) return this.fail(`${(x.a as { name: string }).name} has x, y and z`, line)
          if (this.host)
            return this.fail(`${(x.a as { name: string }).name} only exists inside a kernel`, line)
          if (y === 2) return this.constant(spot < 4 ? 0 : 1, num('int'))
          const k = spot + y
          return { t: num('int'), run: (w) => w.sys[k] }
        }
        const v = x.arrow ? this.ex({ e: 'one', op: '*', a: x.a, line }) : this.ex(x.a)
        if (v.t.k !== 'struct')
          return this.fail(`${spell(v.t)} has no parts, so there’s no “.${x.name}”`, line)
        const i = v.t.fields.findIndex((f) => f.name === x.name)
        if (i < 0) return this.fail(`${v.t.name} has no part called ${x.name}`, line)
        const f = v.t.fields[i],
          before = v.t.fields.slice(0, i).reduce((n, g) => n + leaves(g.t).length, 0)
        if (v.at && 'slot' in v.at) return this.load({ slot: v.at.slot + before, t: f.t }, line)
        if (v.at) {
          const { where } = v.at,
            out = this.row()
          return this.load(
            {
              where: (w, m) => {
                const a = where(w, m)
                for (let l = 0; l < out.length; l++) out[l] = a[l] + f.at
                return out
              },
              t: f.t,
            },
            line,
          )
        }
        const many = v.many!.slice(before, before + leaves(f.t).length)
        return { t: f.t, run: many[0], many: f.t.k === 'struct' ? many : undefined }
      }
      case 'at':
        return this.ex({ e: 'one', op: '*', a: { e: 'two', op: '+', a: x.a, b: x.i, line }, line })
      case 'one': {
        if (x.op === '*') {
          const p = this.decay(this.ex(x.a))
          if (p.t.k !== 'ptr') return this.fail(`${spell(p.t)} isn’t a pointer or an array`, line)
          if (p.t.to.k === 'void')
            return this.fail('void* has to become a pointer to something first', line)
          return this.load({ where: p.run, t: p.t.to }, line)
        }
        if (x.op === '&') {
          const at = this.place(x.a)
          if ('slot' in at)
            return this.fail(
              'Only places in memory have an address here, not the variables of a thread',
              line,
            )
          return { t: ptr(at.t), run: at.where }
        }
        const a = this.number(x.a)
        if (x.op === '!') {
          if (a.k !== undefined) return this.constant(+!a.k, num('bool'))
          return this.count(
            this.map(a, num('bool'), (n) => (n ? 0 : 1)),
            line,
          )
        }
        if (!isNum(a.t)) return this.fail(`${x.op} needs a number`, line)
        const t = wider(a.t, num('int')),
          v = this.turn(a, t, line)
        if (x.op === '-') {
          const f = math[code(t) === 'float' ? 'float' : isFloat(t) ? 'double' : (code(t) as 'int')]['-']
          return v.k !== undefined
            ? this.constant(f(0, v.k), t)
            : this.count(this.map(v, t, isFloat(t) ? (n) => -n : (n) => f(0, n)), line)
        }
        if (isFloat(t)) return this.fail('~ needs whole numbers', line)
        return this.count(this.map(v, t, code(t) === 'uint' ? (n) => ~n >>> 0 : (n) => ~n), line)
      }
      case 'two': {
        if (x.op === ',') {
          const a = this.ex(x.a),
            b = this.ex(x.b)
          return { ...b, at: undefined, run: (w, m) => (a.run(w, m), b.run(w, m)) }
        }
        if (x.op === '&&' || x.op === '||') {
          const a = this.truth(x.a),
            b = this.truth(x.b),
            both = x.op === '&&',
            sub = this.mask(),
            out = this.row()
          if (a.k !== undefined && b.k !== undefined)
            return this.constant(+(both ? !!a.k && !!b.k : !!a.k || !!b.k), num('bool'))
          return {
            t: num('bool'),
            run: (w, m) => {
              const p = a.run(w, m)
              for (let i = 0; i < out.length; i++) {
                sub.on[i] = m.on[i] && !!p[i] === both ? 1 : 0
                if (m.on[i]) out[i] = both ? 0 : 1
              }
              // The right side only runs for the lanes that need it.
              if (!sub.count().n) return out
              const q = b.run(w, sub)
              for (let i = 0; i < out.length; i++) if (sub.on[i]) out[i] = q[i] ? 1 : 0
              return out
            },
          }
        }
        return this.two(x.op, this.ex(x.a), this.ex(x.b), line)
      }
      case 'if': {
        const c = this.truth(x.c)
        let a = this.decay(this.ex(x.a)),
          b = this.decay(this.ex(x.b))
        if (a.t.k === 'struct' || b.t.k === 'struct')
          return this.fail('? : only works with numbers here', line)
        const t =
          a.t.k === 'ptr' || b.t.k === 'ptr'
            ? a.t.k === 'ptr'
              ? a.t
              : b.t
            : a.t.k === 'num' && b.t.k === 'num' && a.t.name === b.t.name
              ? a.t
              : wider(a.t, b.t)
        a = this.turn(a, t, line)
        b = this.turn(b, t, line)
        const yes = this.mask(),
          no = this.mask(),
          out = this.row()
        return {
          t,
          run: (w, m) => {
            const p = c.run(w, m)
            for (let i = 0; i < out.length; i++) {
              yes.on[i] = m.on[i] && p[i] ? 1 : 0
              no.on[i] = m.on[i] && !p[i] ? 1 : 0
            }
            if (yes.count().n) {
              const v = a.run(w, yes)
              for (let i = 0; i < out.length; i++) if (yes.on[i]) out[i] = v[i]
            }
            if (no.count().n) {
              const v = b.run(w, no)
              for (let i = 0; i < out.length; i++) if (no.on[i]) out[i] = v[i]
            }
            w.tick(m, line)
            return out
          },
        }
      }
      case 'cast': {
        const v = this.decay(this.ex(x.a))
        return { ...this.turn(v, x.t, line), at: undefined }
      }
      case 'set': {
        let at = this.place(x.a),
          v = this.ex(x.b)
        if (x.op) {
          // a += b reads a once and writes it once.
          const [from, to] = this.once(at)
          v = this.two(x.op, this.load(from, line), v, line)
          at = to
        }
        v = this.turn(v, at.t, line)
        let last: Row = this.row()
        const { run: work } = v,
          put = this.store(at, { ...v, run: (w, m) => (last = work(w, m)) }, line)
        const run: Run = (w, m) => (put(w, m), last)
        return { t: at.t, run, many: v.many && [run] }
      }
      case 'step': {
        const [from, at] = this.once(this.place(x.a)),
          t = at.t,
          old = this.row(),
          was = this.load(from, line),
          held: Val = {
            t,
            run: (w, m) => {
              old.set(was.run(w, m))
              return old
            },
          },
          next = this.turn(this.two(x.op[0], held, this.constant(1, num('int')), line), t, line),
          now = this.row(),
          put = this.store(at, { t, run: (w, m) => (now.set(next.run(w, m)), now) }, line)
        return {
          t,
          run: (w, m) => {
            put(w, m)
            return x.post ? old : now
          },
        }
      }
      case 'new': {
        if (!this.host) return this.fail('A kernel can’t ask for new memory here', line)
        const n = this.number(x.n),
          out = this.row()
        return {
          t: ptr(x.t),
          run: (w, m) => {
            const r = this.world.memory.make('this memory', n.run(w, m)[0] * x.t.size, 'office', x.t)
            this.world.memory.litter(r)
            out[0] = r.id * GB4
            return out
          },
        }
      }
      case 'list':
        return this.fail('A list in { } only works as the start value of an array', line)
      case 'launch':
        return this.start(x)
      case 'call':
        return this.call(x)
    }
  }
  count(v: Val, line: number, cost = 1): Val {
    const { run } = v
    return { ...v, run: (w, m) => (w.tick(m, line, cost), run(w, m)) }
  }
  start(x: Extract<Ex, { e: 'launch' }>): Val {
    const f = this.program.fns.get(x.name)
    if (!f) return this.fail(`There’s no kernel called ${x.name}`, x.line)
    if (f.kind !== 'kernel')
      return this.fail(`${x.name} isn’t a kernel. It needs __global__ in front of it.`, x.line)
    if (!this.host) return this.fail('A kernel can’t start another kernel here', x.line)
    if (x.how.length < 2)
      return this.fail(
        'Between <<< and >>>, there are two numbers: blocks and threads per block',
        x.line,
      )
    if (x.args.length !== f.args.length)
      return this.fail(`${x.name} takes ${f.args.length} values, not ${x.args.length}`, x.line)
    const how = x.how.map((h) => {
        const v = this.ex(h)
        return v.t === dim3 ? v : this.turn(v, num('int'), x.line)
      }),
      args = x.args.map((a, i) => this.turn(this.ex(a), f.args[i].t, x.line)),
      out = this.row()
    return {
      t: none,
      run: (w, m) => {
        const h = how.map((v) => (v.many ? v.many.map((r) => r(w, m)[0]) : [v.run(w, m)[0]]))
        const sizes = [h[0][0], h[0][1] ?? 1, h[1][0], h[1][1] ?? 1, h[2]?.[0] ?? 0, h[3]?.[0] ?? 0]
        this.world.launch!(
          x.name,
          sizes,
          args.map((a) => (a.many ?? [a.run]).map((r) => r(w, m)[0])),
          x.line,
        )
        return out
      },
    }
  }
  // A text in quotes, or a name that stands for one
  words(x: Ex): string | undefined {
    if (x.e === 'text') return x.v
    const v = x.e === 'name' ? this.look(x.name) : undefined
    return v?.is === 'text' ? v.v : undefined
  }
  call(x: Extract<Ex, { e: 'call' }>): Val {
    const { line, name } = x,
      f = this.program.fns.get(name)
    if (!f) {
      const n: Native | undefined = functions[name]
      if (!n) return this.fail(`There’s no function called ${name}`, line)
      if (n.only === 'cpu' && !this.host) return this.fail(`${name} only works on the CPU`, line)
      if (n.only === 'gpu' && this.host) return this.fail(`${name} only works inside a kernel`, line)
      return n.make(this, x.args, line)
    }
    if (f.kind === 'kernel')
      return this.fail(`${name} is a kernel. Start it with ${name}<<<blocks, threads>>>(…).`, line)
    if (this.host && f.kind === 'device')
      return this.fail(`${name} only exists on the GPU, because of __device__`, line)
    if (!this.host && f.kind === 'host')
      return this.fail(`A kernel can’t call ${name}, because it has no __device__ in front of it`, line)
    if (this.calls.includes(name))
      return this.fail(`${name} calls itself. That doesn’t work here.`, line)
    if (f.args.length !== x.args.length)
      return this.fail(`${name} takes ${f.args.length} values, not ${x.args.length}`, line)
    // Small functions are copied into the place that calls them, as the real compiler does it.
    const words = x.args.map((a) => this.words(a)),
      args = x.args.map((a, i) =>
        words[i] === undefined ? this.turn(this.ex(a), f.args[i].t, line) : undefined,
      ),
      kept = [this.scopes, this.ret, this.loops] as const,
      scope = new Map<string, Seen>()
    this.scopes = [this.scopes[0], scope]
    this.loops = 0
    const puts = f.args.map((a, i) => {
      const v = words[i],
        given = args[i],
        slot = this.slots
      if (v !== undefined || !given) {
        scope.set(a.name, { is: 'text', v: v ?? '' })
        return () => {}
      }
      this.slots += leaves(a.t).length
      scope.set(a.name, { is: 'slot', slot, t: a.t })
      return this.store({ slot, t: a.t }, given, line)
    })
    const parts = f.ret.k === 'void' ? 0 : leaves(f.ret).length,
      from = this.slots
    this.slots += parts
    this.ret = { t: f.ret, slots: Array.from({ length: parts }, (_, i) => from + i) }
    this.calls.push(name)
    addresses(f.body, this.taken)
    const body = this.st(f.body)
    this.calls.pop()
    ;[this.scopes, this.ret, this.loops] = kept
    if (body.wait) return this.fail('__syncthreads() has to be in the kernel itself here', line)
    const run =
      (i: number): Run =>
      (w, m) => {
        if (!i) {
          for (const p of puts) p(w, m)
          body.go(w, m)
          for (let l = 0; l < w.wide; l++) if (m.on[l]) w.off[l] = 0
        }
        return w.vars[from + i]
      }
    return {
      t: f.ret,
      run: parts ? run(0) : (w, m) => (run(0)(w, m), m.on as unknown as Row),
      many: f.ret.k === 'struct' ? Array.from({ length: parts }, (_, i) => run(i)) : undefined,
    }
  }
  declare(v: Var): Step {
    const here = this.scopes.at(-1)!,
      { line } = v
    let { t } = v
    if (v.place === 'shared') {
      if (this.host) this.fail('__shared__ only exists inside a kernel', line)
      here.set(v.name, { is: 'shared', i: this.shares.length, t })
      this.shares.push({ name: v.name, t })
      return { go: () => {}, jumps: false }
    }
    if (v.t.k === 'void') {
      if (!v.start) this.fail('void isn’t a type for a variable', line)
      t = this.decay(this.ex(v.start!)).t
    }
    if (t.k === 'array') {
      const i = this.owns.length
      here.set(v.name, { is: 'own', i, t })
      this.owns.push({ name: v.name, t })
      if (!v.start) return { go: () => {}, jumps: false }
      if (v.start.e !== 'list') return this.fail('An array starts with a list in { }', line)
      // The rest of a started array is zero.
      const flat: { at: Ex; v?: Ex }[] = []
      const spread = (at: Ex, t: Type, x?: Ex) => {
        if (t.k !== 'array') return void flat.push({ at, v: x })
        if (x && x.e !== 'list') return this.fail('Expected a list in { }', line)
        const items = (x as { items: Ex[] } | undefined)?.items ?? []
        if (items.length > t.n)
          this.fail(`${v.name} has ${t.n} places, but the list has ${items.length}`, line)
        for (let k = 0; k < t.n; k++)
          spread({ e: 'at', a: at, i: { e: 'num', v: k, t: num('int'), line }, line }, t.of, items[k])
      }
      if (t.size / leaves(t.of)[0].t.size > 4096) return this.fail('This list is too long', line)
      spread({ e: 'name', name: v.name, line }, t, v.start)
      const all = flat.map(({ at, v }) => {
        const place = this.place(at)
        if (place.t.k === 'struct') {
          const s = place.t,
            items = v?.e === 'list' ? v.items : []
          const go = s.fields.map((f, k) =>
            this.store(
              this.place({ e: 'dot', a: at, name: f.name, arrow: false, line }),
              items[k] ? this.turn(this.ex(items[k]), f.t, line) : this.constant(0, f.t),
              line,
            ),
          )
          return (w: Warp, m: Mask) => go.forEach((g) => g(w, m))
        }
        return this.store(
          place,
          v ? this.turn(this.ex(v), place.t, line) : this.constant(0, place.t),
          line,
        )
      })
      return { go: (w, m) => all.forEach((g) => g(w, m)), jumps: false }
    }
    let start: Val | undefined
    if (v.start) {
      if (v.start.e === 'list' && t.k === 'struct') {
        const s = t,
          items = v.start.items
        if (items.length > s.fields.length) this.fail(`${s.name} has ${s.fields.length} parts`, line)
        const many = s.fields.map((f, i) =>
          items[i] ? this.turn(this.ex(items[i]), f.t, line).run : this.constant(0, f.t).run,
        )
        start = { t, run: many[0], many }
      } else start = this.turn(this.ex(v.start), t, line)
    }
    if (this.taken.has(v.name) && t.k !== 'thing') {
      const i = this.owns.length
      this.owns.push({ name: v.name, t })
      here.set(v.name, { is: 'own', i, t })
      const at = this.place({ e: 'name', name: v.name, line })
      return {
        go: start
          ? this.store(at, start, line)
          : t.k === 'ptr'
            ? this.store(at, this.constant(0, t), line)
            : () => {},
        jumps: false,
      }
    }
    const slot = this.slots,
      n = leaves(t).length
    this.slots += n
    here.set(v.name, { is: 'slot', slot, t })
    if (start) return { go: this.store({ slot, t }, start, line), jumps: false }
    // A variable without a start value holds whatever was in the register.
    return {
      go: (w, m) => {
        for (let k = 0; k < n; k++)
          for (let i = 0; i < w.wide; i++)
            if (m.on[i])
              w.vars[slot + k][i] =
                t.k === 'ptr' || t.k === 'thing' ? 0 : isFloat(t) ? -431602080 : -858993460
      },
      jumps: false,
    }
  }
  st(x: St): Step {
    const { line } = x
    switch (x.s) {
      case 'var': {
        const all = x.vars.map((v) => this.declare(v))
        if (all.length === 1) return all[0]
        return { go: (w, m) => all.forEach((s) => s.go(w, m)), jumps: false }
      }
      case 'do': {
        if (x.x.e === 'call' && x.x.name === '__syncthreads') {
          if (this.host) this.fail('__syncthreads only works inside a kernel', line)
          this.waits = true
          return {
            jumps: false,
            go: () => {},
            wait: function* (w, m) {
              let away = 0
              for (let i = 0; i < w.wide; i++) if (w.lanes.on[i] && w.off[i] !== 3 && !m.on[i]) away++
              if (away)
                throw new Wrong(
                  `${m.n} thread${m.n === 1 ? '' : 's'} of a warp wait${m.n === 1 ? 's' : ''} at __syncthreads(), but ${away} never come${away === 1 ? 's' : ''} here. So everybody waits forever.`,
                  line,
                )
              w.tick(m, line)
              w.log('wait', 1)
              yield line
            },
          }
        }
        const v = this.ex(x.x)
        return { go: (w, m) => void v.run(w, m), jumps: false }
      }
      case 'block': {
        this.scopes.push(new Map())
        const all = x.list.map((s) => this.st(s))
        this.scopes.pop()
        if (all.length === 1) return all[0]
        const jumps = all.some((s) => s.jumps),
          next = this.mask()
        const go: Plain = (w, m) => {
          let on = m
          for (const s of all) {
            s.go(w, on)
            if (s.jumps) {
              for (let i = 0; i < w.wide; i++) next.on[i] = m.on[i] && !w.off[i] ? 1 : 0
              on = next.count()
              if (!on.n) return
            }
          }
        }
        if (!all.some((s) => s.wait)) return { go, jumps }
        const { wide } = this
        return {
          go,
          jumps,
          wait: function* (w, m) {
            let on = m
            for (const s of all) {
              if (s.wait) yield* s.wait(w, on)
              else s.go(w, on)
              if (s.jumps) {
                const fresh = new Mask(wide)
                for (let i = 0; i < w.wide; i++) fresh.on[i] = m.on[i] && !w.off[i] ? 1 : 0
                on = fresh.count()
                if (!on.n) return
              }
            }
          },
        }
      }
      case 'if': {
        const c = this.truth(x.c)
        this.scopes.push(new Map())
        const a = this.st(x.a)
        this.scopes.pop()
        this.scopes.push(new Map())
        const b = x.b && this.st(x.b)
        this.scopes.pop()
        const sides = [this.mask(), this.mask()]
        const part = (w: Warp, m: Mask, [yes, no]: Mask[]) => {
          const p = c.run(w, m)
          for (let i = 0; i < w.wide; i++) {
            yes.on[i] = m.on[i] && p[i] ? 1 : 0
            no.on[i] = m.on[i] && !p[i] ? 1 : 0
          }
          yes.count()
          no.count()
        }
        const { wide } = this
        return {
          jumps: a.jumps || !!b?.jumps,
          go: (w, m) => {
            part(w, m, sides)
            const [yes, no] = sides
            if (yes.n) a.go(w, yes)
            if (b && no.n) b.go(w, no)
          },
          wait:
            a.wait || b?.wait
              ? function* (w, m) {
                  const own = [new Mask(wide), new Mask(wide)]
                  part(w, m, own)
                  if (own[0].n) {
                    if (a.wait) yield* a.wait(w, own[0])
                    else a.go(w, own[0])
                  }
                  if (b && own[1].n) {
                    if (b.wait) yield* b.wait(w, own[1])
                    else b.go(w, own[1])
                  }
                }
              : undefined,
        }
      }
      case 'loop': {
        this.scopes.push(new Map())
        this.loops++
        const init = x.init && this.st(x.init),
          c = x.c && this.truth(x.c),
          body = this.st(x.body),
          next = x.next && this.ex(x.next)
        this.loops--
        this.scopes.pop()
        const kept = this.mask(),
          { wide } = this
        const ask = (w: Warp, live: Mask) => {
          // Even an empty loop has to come to an end.
          if ((w.world.left -= 8) < 0) w.tick(live, line)
          if (!c) return
          const p = c.run(w, live)
          for (let i = 0; i < w.wide; i++) if (!p[i]) live.on[i] = 0
          live.count()
        }
        // Whoever said continue is back for the next round. Break and return stay out.
        const after = (w: Warp, live: Mask) => {
          for (let i = 0; i < w.wide; i++)
            if (live.on[i] && w.off[i]) {
              if (w.off[i] === 1) w.off[i] = 0
              else live.on[i] = 0
            }
          live.count()
        }
        const leave = (w: Warp, m: Mask) => {
          for (let i = 0; i < w.wide; i++) if (m.on[i] && w.off[i] === 2) w.off[i] = 0
        }
        const jumps = body.jumps,
          rest = returns(x.body)
        return {
          jumps: rest,
          go: (w, m) => {
            const live = kept
            init?.go(w, m)
            live.on.set(m.on)
            live.n = m.n
            if (!x.late) ask(w, live)
            while (live.n) {
              if (!c) w.tick(live, line)
              body.go(w, live)
              if (jumps) after(w, live)
              if (next && live.n) next.run(w, live)
              if (live.n) ask(w, live)
            }
            if (jumps) leave(w, m)
          },
          wait: body.wait
            ? function* (w, m) {
                const live = new Mask(wide)
                init?.go(w, m)
                live.on.set(m.on)
                live.n = m.n
                if (!x.late) ask(w, live)
                while (live.n) {
                  yield* body.wait!(w, live)
                  if (jumps) after(w, live)
                  if (next && live.n) next.run(w, live)
                  if (live.n) ask(w, live)
                }
                if (jumps) leave(w, m)
              }
            : undefined,
        }
      }
      case 'break':
      case 'continue': {
        if (!this.loops) this.fail(`${x.s} belongs inside a loop`, line)
        const n = x.s === 'continue' ? 1 : 2
        return {
          jumps: true,
          go: (w, m) => {
            for (let i = 0; i < w.wide; i++) if (m.on[i]) w.off[i] = n
          },
        }
      }
      case 'return': {
        const { ret } = this
        if (ret && ret.t.k !== 'void' && !x.x) this.fail(`This has to return ${spell(ret.t)}`, line)
        if (x.x && (!ret || ret.t.k === 'void'))
          this.fail('This function is void, so it can’t return anything', line)
        const put =
          x.x && ret
            ? this.store({ slot: ret.slots[0], t: ret.t }, this.turn(this.ex(x.x), ret.t, line), line)
            : undefined
        return {
          jumps: true,
          go: (w, m) => {
            put?.(w, m)
            for (let i = 0; i < w.wide; i++) if (m.on[i]) w.off[i] = 3
          },
        }
      }
    }
  }
  whole(f: Fn): { body: Step; args: number[] } {
    const scope = new Map<string, Seen>(),
      args: number[] = []
    for (const a of f.args) {
      scope.set(a.name, { is: 'slot', slot: this.slots, t: a.t })
      for (const _ of leaves(a.t)) args.push(this.slots++)
    }
    this.scopes.push(scope)
    this.calls.push(f.name)
    addresses(f.body, this.taken)
    if (f.ret.k !== 'void') {
      this.ret = { t: f.ret, slots: [this.slots++] }
    }
    return { body: this.st(f.body), args }
  }
}
const returns = (x: St): boolean =>
  x.s === 'return' ||
  (x.s === 'block' && x.list.some(returns)) ||
  (x.s === 'if' && (returns(x.a) || (!!x.b && returns(x.b)))) ||
  (x.s === 'loop' && returns(x.body))
// Finds every &name in a function.
function addresses(x: unknown, into: Set<string>) {
  if (!x || typeof x !== 'object') return
  const e = x as Ex
  if (e.e === 'one' && e.op === '&' && e.a.e === 'name') into.add(e.a.name)
  for (const v of Object.values(x)) addresses(v, into)
}
const builtin: Record<string, number> = { threadIdx: 0, blockIdx: 2, blockDim: 4, gridDim: 6 }
const power = (n?: number) => n !== undefined && n > 0 && Number.isInteger(Math.log2(n))
type Two = (a: number, b: number) => number
const compare: Record<string, Two> = {
  '<': (a, b) => +(a < b),
  '>': (a, b) => +(a > b),
  '<=': (a, b) => +(a <= b),
  '>=': (a, b) => +(a >= b),
  '==': (a, b) => +(a === b),
  '!=': (a, b) => +(a !== b),
}
const math: Record<'int' | 'uint' | 'long' | 'float' | 'double', Record<string, Two>> = {
  int: {
    '+': (a, b) => (a + b) | 0,
    '-': (a, b) => (a - b) | 0,
    '*': Math.imul,
    '/': (a, b) => (a / b) | 0,
    '%': (a, b) => (a % b) | 0,
    '&': (a, b) => a & b,
    '|': (a, b) => a | b,
    '^': (a, b) => a ^ b,
  },
  uint: {
    '+': (a, b) => (a + b) >>> 0,
    '-': (a, b) => (a - b) >>> 0,
    '*': (a, b) => Math.imul(a, b) >>> 0,
    '/': (a, b) => Math.floor(a / b),
    '%': (a, b) => a % b,
    '&': (a, b) => (a & b) >>> 0,
    '|': (a, b) => (a | b) >>> 0,
    '^': (a, b) => (a ^ b) >>> 0,
  },
  long: {
    '+': (a, b) => a + b,
    '-': (a, b) => a - b,
    '*': (a, b) => a * b,
    '/': (a, b) => Math.trunc(a / b),
    '%': (a, b) => a % b,
    '&': (a, b) => Number(BigInt(a) & BigInt(b)),
    '|': (a, b) => Number(BigInt(a) | BigInt(b)),
    '^': (a, b) => Number(BigInt(a) ^ BigInt(b)),
  },
  float: {
    '+': (a, b) => Math.fround(a + b),
    '-': (a, b) => Math.fround(a - b),
    '*': (a, b) => Math.fround(a * b),
    '/': (a, b) => Math.fround(a / b),
  },
  double: {
    '+': (a, b) => a + b,
    '-': (a, b) => a - b,
    '*': (a, b) => a * b,
    '/': (a, b) => a / b,
  },
}
