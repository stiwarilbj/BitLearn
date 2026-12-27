import {
  dim3,
  none,
  num,
  ptr,
  spell,
  Wrong,
  type Ex,
  type Num,
  type Program,
  type Type,
} from './read.ts'
import { fetch, GB4, isOffice, put, type Room } from './memory.ts'
import {
  code,
  Maker,
  Mask,
  Warp,
  type Did,
  type Fetch,
  type Strand,
  type Val,
  type World,
} from './machine.ts'
import { functions, type Native } from './natives.ts'
import { cycles, practice, type Chip } from './time.ts'
import { css, lay, motifs, type Motif } from './pictures.ts'
import type { Event } from '../model.ts'

// The program of the CPU. It asks for memory on the GPU, copies things back and forth, and starts kernels.
// Its clock knows that all of this takes time, and that a started kernel runs while the CPU goes on.
export type Bar = { from: number; to: number; say: string; kind: 'copy' | 'work' | 'wait' }
export type Track = { name: string; bars: Bar[] }
const setup = 10, // microseconds until a copy gets going
  speed = 25_000, // bytes per microsecond, which is 25 GB/s
  start = 5, // microseconds until a kernel is on its way
  hop = 3, // microseconds until a copy to the neighbor gets going
  across = 100_000 // 100 GB/s from one GPU to the next
export const gpus = 4
const tick = 0.00025 // microseconds for one instruction of the CPU

export class Office {
  world: World
  program: Program
  chip: Chip
  tell: (e: Event) => void
  line = ''
  now = 0
  seen = 0
  warp!: Warp
  free = new Map<string, number>()
  // When each stream is done. The default stream of GPU 2 has the number -2.
  streams = new Map<number, number>(Array.from({ length: gpus }, (_, i) => [-i, 0]))
  home = new Map<number, number>()
  // When the last copy from or to another GPU is done
  links: number[] = Array(gpus).fill(0)
  events = new Map<number, number>()
  late: { at: number; do: () => void }[] = []
  bars: { row: string; bar: Bar }[] = []
  made = new Map<string, ReturnType<Office['make']>>()
  outer = new Map()
  strands?: number
  trays?: string
  lines = 0
  next = 1
  constructor(world: World, program: Program, tell: (e: Event) => void, chip = practice) {
    this.world = world
    this.program = program
    this.tell = tell
    this.chip = chip
    world.launch = (...a) => this.launch(...a)
    world.print = (s) => this.print(s)
    Object.assign(functions, this.functions())
  }
  // Text comes in pieces, and every finished line is shown.
  print(s: string) {
    const parts = (this.line + s).split('\n')
    this.line = parts.pop()!
    for (const out of parts) if (this.lines++ < 200) this.tell({ out })
  }
  flush() {
    if (this.line) this.print('\n')
    if (this.lines > 200)
      this.tell({ out: `and ${(this.lines - 200).toLocaleString('en-US')} more lines`, tone: 'note' })
  }
  // The clock of the CPU, with everything it has done since the last look
  clock() {
    const { steps } = this.warp
    this.now += (steps - this.seen) * tick
    this.seen = steps
    return this.now
  }
  settle() {
    const now = this.clock() + 1e-9
    this.late = this.late.filter((l) => l.at > now || (l.do(), false))
  }
  until(t: number) {
    this.clock()
    if (t > this.now + 0.5)
      this.bars.push({ row: 'CPU', bar: { from: this.now, to: t, say: 'waits', kind: 'wait' } })
    this.now = Math.max(this.now, t)
    this.settle()
  }
  // Everything in one stream happens in order. The default stream waits for all others, and they for it.
  queue(id: number, unit: 'in' | 'out' | 'run', time: number, gpu = this.world.memory.gpu) {
    if (!this.streams.has(id))
      throw new Wrong('This stream doesn’t exist. Create it with cudaStreamCreate.', 0)
    const of = this.home.get(id) ?? gpu
    if (of !== gpu)
      throw new Wrong(`This stream belongs to GPU ${of}, but the program is talking to GPU ${gpu}`, 0)
    const stream = id || -gpu,
      before = id ? [this.streams.get(id)!, this.streams.get(-gpu)!] : [this.ready(gpu)],
      key = unit + gpu,
      from = Math.max(this.clock(), this.free.get(key) ?? 0, this.links[gpu], ...before),
      to = from + time
    this.free.set(key, to)
    this.streams.set(stream, to)
    return { from, to }
  }
  // When everything that one GPU has been told is done
  ready(gpu: number) {
    let end = this.streams.get(-gpu)!
    for (const [id, of] of this.home) if (of === gpu) end = Math.max(end, this.streams.get(id) ?? 0)
    return end
  }
  // From one GPU to another. Each of them can send and receive at the same time.
  pass(from: number, to: number, bytes: number) {
    const out = `send${from}`,
      into = `get${to}`,
      t0 = Math.max(
        this.clock(),
        this.free.get(out) ?? 0,
        this.free.get(into) ?? 0,
        this.ready(from),
        this.ready(to),
      ),
      t1 = t0 + hop + bytes / across
    for (const k of [out, into]) this.free.set(k, t1)
    for (const g of [from, to]) this.links[g] = Math.max(this.links[g], t1)
    this.bars.push({ row: `${from} sends`, bar: { from: t0, to: t1, say: `to ${to}`, kind: 'copy' } })
    this.now += 1
  }
  global(name: string, room: Room, t: Type) {
    this.outer.set(name, { is: 'room', room, t })
  }
  // Everything outside of a function
  globals() {
    const k = new Maker(this.world, this.program, true, this.outer)
    for (const v of this.program.globals) {
      if (v.place === 'const' && v.t.k === 'num' && v.start) {
        const c = k.turn(k.ex(v.start), v.t, v.line)
        if (c.k !== undefined) {
          this.outer.set(v.name, { is: 'const', k: c.k, t: v.t })
          continue
        }
      }
      const room = this.world.memory.make(
        v.name,
        v.t.size,
        v.place === 'device' ? 'gpu' : 'office',
        v.t.k === 'array' ? v.t.of : v.t,
      )
      this.global(v.name, room, v.t)
      if (!v.start) continue
      const items = v.start.e === 'list' ? v.start.items : [v.start],
        of = v.t.k === 'array' ? v.t.of : v.t
      items.forEach((x, i) => {
        const c = k.turn(k.ex(x), of, v.line)
        if (c.k === undefined || of.k !== 'num')
          throw new Wrong(`${v.name} needs fixed numbers here`, v.line)
        put(room, i * of.size, of.name, c.k)
      })
    }
  }
  main() {
    const f = this.program.fns.get('main')
    if (!f) throw new Wrong('There’s no main() that starts the kernel', 1)
    const k = new Maker(this.world, this.program, true, this.outer),
      { body } = k.whole(f),
      w = new Warp(this.world, 1, k.slots)
    this.warp = w
    w.own = k.owns.map((o) => {
      const r = this.world.memory.make(o.name, o.t.size, 'office', o.t.k === 'array' ? inner(o.t) : o.t)
      this.world.memory.litter(r)
      return r
    })
    const all = new Mask(1)
    all.on[0] = 1
    body.go(w, all.count())
    this.settle()
  }
  make(name: string) {
    const k = new Maker(this.world, this.program, false, this.outer),
      f = this.program.fns.get(name)!,
      { body, args } = k.whole(f)
    return { k, body, args }
  }
  launch(name: string, how: number[], args: number[][], line: number) {
    const { world } = this,
      [gx, gy, bx, by, , stream] = how,
      threads = bx * by,
      blocks = gx * gy
    if (threads < 1 || blocks < 1)
      throw new Wrong('There has to be at least one block with one thread', line)
    if (threads > 1024)
      throw new Wrong(
        `A block can have 1,024 threads at most, not ${threads.toLocaleString('en-US')}`,
        line,
      )
    let made = this.made.get(name)
    if (!made) this.made.set(name, (made = this.make(name)))
    const { k, body } = made,
      { wide, memory } = world,
      flat = args.flat(),
      crew: Warp[] = [],
      shared = k.shares.map((s) =>
        memory.make(s.name, s.t.size, 'shared', s.t.k === 'array' ? inner(s.t) : s.t),
      )
    if (shared.reduce((n, r) => n + r.size, 0) > 48 * 1024)
      throw new Wrong('A block has 48 KB of shared memory at most', line)
    for (let i = 0; i < Math.ceil(threads / wide); i++) {
      const w = new Warp(world, wide, k.slots)
      w.shared = shared
      w.own = k.owns.map((o) =>
        memory.make(o.name, o.t.size * wide, 'own', o.t.k === 'array' ? inner(o.t) : o.t),
      )
      for (let l = 0; l < wide; l++) {
        const t = i * wide + l
        w.lanes.on[l] = t < threads ? 1 : 0
        w.sys[0][l] = t % bx
        w.sys[1][l] = Math.floor(t / bx)
      }
      w.lanes.count()
      ;[bx, by, gx, gy].forEach((n, j) => w.sys[4 + j].fill(n))
      crew.push(w)
    }
    world.host = false
    if (world.watch) world.watch.clear()
    const log: Did[][] = [],
      order = Array.from({ length: blocks }, (_, i) => i)
    if (world.shuffle)
      for (let i = blocks - 1; i > 0; i--) {
        const j = Math.floor(world.shuffle() * (i + 1))
        ;[order[i], order[j]] = [order[j], order[i]]
      }
    let trace: Strand[] = [],
      fetches: Fetch[] = []
    for (const b of order) {
      for (const r of shared) memory.litter(r)
      for (const [i, w] of crew.entries()) {
        w.off.fill(0)
        w.epoch = 0
        w.did = []
        w.block = b
        w.first = b * threads + i * wide
        w.sys[2].fill(b % gx)
        w.sys[3].fill(Math.floor(b / gx))
        for (const r of w.own) if (!b) memory.litter(r)
        made.args.forEach((slot, j) => w.vars[slot].fill(flat[j]))
        const watched = b * crew.length + i
        w.trace = watched === this.strands ? (trace = []) : undefined
        w.fetches = this.trays !== undefined && !watched ? (fetches = []) : undefined
      }
      if (world.watch)
        for (const r of shared)
          for (const key of [...world.watch.keys()])
            if (Math.floor(key / GB4) === r.id) world.watch.delete(key)
      if (!body.wait) for (const w of crew) body.go(w, w.lanes)
      else {
        let open = crew.map((w) => ({ w, run: body.wait!(w, w.lanes) }))
        while (open.length) {
          open = open.filter((o) => !o.run.next().done)
          for (const { w } of open) w.epoch++
        }
      }
      for (const w of crew) w.log('work', 0)
      log.push(crew.map((w) => w.did.filter((d) => d[0] !== 'work' || d[1])))
    }
    world.host = true
    for (const r of [...shared, ...crew.flatMap((w) => w.own)]) r.gone = true
    const time = cycles(log, this.chip),
      sum = (f: (w: Warp) => number) => crew.reduce((n, w) => n + f(w), 0)
    const steps = sum((w) => w.steps)
    world.runs.push({
      name,
      blocks,
      threads,
      steps,
      busy: sum((w) => w.busy),
      lanes: steps * wide,
      lines: sum((w) => w.lines),
      bytes: sum((w) => w.parts) * 32,
      warps: log,
      trace,
      fetches,
      cycles: time,
    })
    this.clock()
    this.now += start
    const { from, to } = this.queue(stream, 'run', time / 1000)
    this.bars.push({ row: `GPU ${world.memory.gpu}`, bar: { from, to, say: name, kind: 'work' } })
  }
  copy(k: Maker, args: Ex[], line: number, async: boolean): Val {
    const name = async ? 'cudaMemcpyAsync' : 'cudaMemcpy'
    if (args.length !== 4 && !(async && args.length === 5))
      return k.fail(`${name} takes a target, a source, the number of bytes and the direction`, line)
    const way = args[3].e === 'name' ? args[3].name : ''
    const pair = {
      cudaMemcpyHostToDevice: 'og',
      cudaMemcpyDeviceToHost: 'go',
      cudaMemcpyDeviceToDevice: 'gg',
      cudaMemcpyHostToHost: 'oo',
      cudaMemcpyDefault: '',
    }[way]
    if (pair === undefined)
      return k.fail('The direction is cudaMemcpyHostToDevice or cudaMemcpyDeviceToHost', line)
    const [to, from] = args.slice(0, 2).map((a) => {
        const v = k.decay(k.ex(a))
        return v.t.k === 'ptr' ? v : k.fail(`${name} needs two pointers`, line)
      }),
      size = k.number(args[2]),
      stream = args[4] && k.ex(args[4]),
      { memory } = this.world,
      zero = k.row()
    return {
      t: none,
      run: (w, m) => {
        const a = to.run(w, m)[0],
          b = from.run(w, m)[0],
          bytes = size.run(w, m)[0],
          s = stream?.run(w, m)[0] ?? 0
        const rooms = [b, a].map((at, i) => {
          const id = Math.floor(at / GB4),
            r = memory.rooms[id - 1]
          if (!r || r.gone)
            throw new Wrong(`The ${i ? 'target' : 'source'} of this copy doesn’t exist`, line)
          const off = at - id * GB4
          if (off + bytes > r.size)
            throw new Wrong(
              `${r.name} has ${(r.size - off).toLocaleString('en-US')} bytes, but this copies ${bytes.toLocaleString('en-US')}`,
              line,
            )
          const side = isOffice(r) ? 'o' : 'g'
          if (pair && pair[i] !== side)
            throw new Wrong(
              `${way} expects a ${i ? 'target' : 'source'} ${pair[i] === 'o' ? 'on the CPU' : 'on the GPU'}, but ${r.name} is ${side === 'o' ? 'on the CPU' : 'on the GPU'}`,
              line,
            )
          return { r, off, side }
        })
        const [src, dst] = rooms,
          data = src.r.bytes.slice(src.off, src.off + bytes),
          write = () => dst.r.bytes.set(data, dst.off)
        if (src.side === 'o' && dst.side === 'o') return (write(), zero)
        const [g0, g1] = [src.r.gpu ?? 0, dst.r.gpu ?? 0]
        if (src.side === dst.side && g0 !== g1) return (write(), this.pass(g0, g1, bytes), zero)
        const inward = src.side === 'o',
          host = inward ? src.r : dst.r,
          { from: t0, to: t1 } = this.queue(
            s,
            inward ? 'in' : src.side === dst.side ? 'run' : 'out',
            setup + bytes / speed,
            s ? undefined : inward ? g1 : g0,
          )
        this.bars.push({
          row: inward ? `To GPU ${g1}` : `Back from ${g0}`,
          bar: { from: t0, to: t1, say: inward ? dst.r.name : src.r.name, kind: 'copy' },
        })
        // Without pinned memory, even the async copy makes the CPU wait.
        if (async && host.where === 'pinned') {
          if (inward) write()
          else this.late.push({ at: t1, do: write })
          this.now += 1
        } else {
          write()
          this.until(t1)
        }
        return zero
      },
    }
  }
  // cudaMalloc(&stones, …) writes the new address into a variable.
  into(k: Maker, x: Ex | undefined, name: string, line: number) {
    while (x?.e === 'cast') x = x.a
    if (x?.e !== 'one' || x.op !== '&')
      return k.fail(`${name} needs the address of a variable, such as &stones`, line)
    const at = k.place(x.a),
      of = x.a.e === 'at' ? x.a.a : x.a
    return { at, name: of.e === 'name' ? of.name : 'this memory' }
  }
  functions(): Record<string, Native> {
    const cpu = (make: Native['make']): Native => ({ only: 'cpu', make })
    const wait = (f: (id: number, line: number) => void, takes = 1): Native =>
      cpu((k, args, line) => {
        if (args.length < takes) return k.fail(`This needs ${takes} value`, line)
        const v = args.map((a) => k.ex(a)),
          zero = k.row()
        return { t: none, run: (w, m) => (f(v[0]?.run(w, m)[0] ?? 0, line), zero) }
      })
    const memory = (name: string, where: 'gpu' | 'pinned') =>
      cpu((k, args, line) => {
        const { at, name: room } = this.into(k, args[0], name, line),
          size = k.number(args[1] ?? k.fail(`${name} needs the number of bytes`, line)),
          zero = k.row()
        if (at.t.k !== 'ptr') return k.fail(`${room} isn’t a pointer`, line)
        const of = at.t.to,
          out = k.row(),
          keep = k.store(at, { t: at.t, run: () => out }, line)
        return {
          t: num('int'),
          run: (w, m) => {
            const bytes = size.run(w, m)[0],
              { rooms } = this.world.memory
            // A program that asks gets an error code. All others stop with a message.
            if (where === 'gpu') {
              const full = 64 * 1024 * 1024,
                used = rooms.reduce(
                  (n, r) =>
                    n + (r.where === 'gpu' && !r.gone && r.gpu === this.world.memory.gpu ? r.size : 0),
                  0,
                )
              if (used + bytes > full) {
                const mb = (v: number) => Math.round(v / 1048576).toLocaleString('en-US') + ' MB'
                if (!this.program.asks)
                  throw new Wrong(
                    used
                      ? `${room} would need ${mb(bytes)}, but this GPU has only ${mb(full - used)} left`
                      : `${room} would need ${mb(bytes)}. The practice GPU has 64 MB.`,
                    line,
                  )
                out[0] = 0
                keep(w, m)
                return k.row().fill(2)
              }
            }
            const r = this.world.memory.make(room, bytes, where, of)
            if (where === 'gpu') r.gpu = this.world.memory.gpu
            this.world.memory.litter(r)
            out[0] = r.id * GB4
            keep(w, m)
            return zero
          },
        }
      })
    const free = (...where: Room['where'][]) =>
      cpu((k, args, line) => {
        const v = k.decay(k.ex(args[0] ?? k.fail('This needs a pointer', line))),
          zero = k.row()
        return {
          t: none,
          run: (w, m) => {
            const at = v.run(w, m)[0],
              r = this.world.memory.rooms[Math.floor(at / GB4) - 1]
            if (!at) return zero
            if (!r || r.gone) throw new Wrong('This memory has already been given back', line)
            if (!where.includes(r.where)) throw new Wrong(`${r.name} can’t be given back this way`, line)
            r.gone = true
            this.world.memory.used -= r.size
            return zero
          },
        }
      })
    const thing = (name: string, f: (id: number) => void): Native =>
      cpu((k, args, line) => {
        const { at } = this.into(k, args[0], name, line),
          out = k.row(),
          zero = k.row(),
          keep = k.store(at, { t: at.t, run: () => out }, line)
        return { t: none, run: (w, m) => ((out[0] = this.next++), f(out[0]), keep(w, m), zero) }
      })
    const list = (k: Maker, args: Ex[], n: number, line: number, name: string) => {
      if (args.length !== n) return k.fail(`${name} takes ${n} values`, line)
      const p = k.decay(k.ex(args[0]))
      if (p.t.k !== 'ptr' || p.t.to.k !== 'num')
        return k.fail(`${name} needs an array of numbers first`, line)
      return { run: p.run, t: p.t.to as Type & { name: Num } }
    }
    const values = (at: number, t: Type, n: number, line: number) => {
      this.settle()
      return Array.from({ length: n }, (_, i) => {
        const r = this.world.memory.find(at + i * t.size, t.size, true, line, false)
        return fetch(r, at + i * t.size - r.id * GB4, code(t))
      })
    }
    return {
      cudaMalloc: memory('cudaMalloc', 'gpu'),
      cudaMallocHost: memory('cudaMallocHost', 'pinned'),
      cudaHostAlloc: memory('cudaHostAlloc', 'pinned'),
      cudaFree: free('gpu'),
      cudaFreeHost: free('pinned'),
      free: free('office'),
      malloc: cpu((k, args, line) => {
        const n = k.number(args[0] ?? k.fail('malloc needs the number of bytes', line)),
          out = k.row()
        return {
          t: ptr(none),
          run: (w, m) => {
            const r = this.world.memory.make('this memory', n.run(w, m)[0], 'office', num('char'))
            this.world.memory.litter(r)
            out[0] = r.id * GB4
            return out
          },
        }
      }),
      cudaMemcpy: cpu((k, args, line) => this.copy(k, args, line, false)),
      cudaMemcpyAsync: cpu((k, args, line) => this.copy(k, args, line, true)),
      cudaMemset: cpu((k, args, line) => {
        if (args.length < 3)
          return k.fail(
            'cudaMemset takes a pointer, a value for every byte, and the number of bytes',
            line,
          )
        const [p, v, n] = args.map((a) => k.decay(k.ex(a))),
          zero = k.row()
        return {
          t: none,
          run: (w, m) => {
            const at = p.run(w, m)[0],
              r = this.world.memory.find(at, 1, false, line, true),
              off = at - r.id * GB4,
              bytes = n.run(w, m)[0]
            if (off + bytes > r.size)
              throw new Wrong(`${r.name} only has ${r.size.toLocaleString('en-US')} bytes`, line)
            r.bytes.fill(v.run(w, m)[0], off, off + bytes)
            this.queue(0, 'run', 1)
            return zero
          },
        }
      }),
      dim3: cpu((k, args, line) => {
        if (!args.length || args.length > 3) return k.fail('dim3 takes one to three numbers', line)
        const many = args.map((a) => k.turn(k.number(a), num('int'), line).run)
        while (many.length < 3) many.push(k.constant(1, num('int')).run)
        return { t: dim3, run: many[0], many }
      }),
      cudaDeviceSynchronize: wait(() => {
        const { gpu } = this.world.memory
        this.until(Math.max(this.ready(gpu), this.links[gpu]))
      }, 0),
      cudaSetDevice: wait((g, line) => {
        if (!Number.isInteger(g) || g < 0 || g >= gpus)
          throw new Wrong(
            `There’s no GPU ${g}. The practice computer has four, from 0 to ${gpus - 1}`,
            line,
          )
        this.world.memory.gpu = g
      }),
      cudaGetDeviceCount: cpu((k, args, line) => {
        const { at } = this.into(k, args[0], 'cudaGetDeviceCount', line),
          out = k.row().fill(gpus),
          zero = k.row(),
          keep = k.store(at, { t: at.t, run: () => out }, line)
        return { t: none, run: (w, m) => (keep(w, m), zero) }
      }),
      // A target and its GPU, a source and its GPU, and the number of bytes
      cudaMemcpyPeer: cpu((k, args, line) => {
        if (args.length !== 5)
          return k.fail(
            'cudaMemcpyPeer takes a target, its GPU, a source, its GPU, and the number of bytes',
            line,
          )
        const [to, , from] = args.map((a, i) => (i % 2 ? undefined : k.decay(k.ex(a)))),
          [there, here] = [args[1], args[3]].map((a) => k.number(a)),
          n = k.number(args[4]),
          zero = k.row()
        return {
          t: none,
          run: (w, m) => {
            const bytes = n.run(w, m)[0],
              [b, a] = [
                { at: from!.run(w, m)[0], gpu: here.run(w, m)[0], say: 'source' },
                { at: to!.run(w, m)[0], gpu: there.run(w, m)[0], say: 'target' },
              ].map(({ at, gpu, say }) => {
                const r = this.world.memory.rooms[Math.floor(at / GB4) - 1]
                if (!r || r.gone) throw new Wrong(`The ${say} of this copy doesn’t exist`, line)
                if (r.where !== 'gpu') throw new Wrong(`${r.name} isn’t on a GPU`, line)
                if (r.gpu !== gpu)
                  throw new Wrong(`${r.name} lies on GPU ${r.gpu}, and not on GPU ${gpu}`, line)
                const off = at - r.id * GB4
                if (off + bytes > r.size)
                  throw new Wrong(
                    `${r.name} has ${(r.size - off).toLocaleString('en-US')} bytes, but this copies ${bytes.toLocaleString('en-US')}`,
                    line,
                  )
                return { r, off, gpu }
              })
            a.r.bytes.set(b.r.bytes.slice(b.off, b.off + bytes), a.off)
            if (a.gpu !== b.gpu) this.pass(b.gpu, a.gpu, bytes)
            else this.queue(0, 'run', bytes / speed, a.gpu)
            return zero
          },
        }
      }),
      cudaStreamCreate: thing('cudaStreamCreate', (id) => {
        this.streams.set(id, 0)
        this.home.set(id, this.world.memory.gpu)
      }),
      cudaStreamSynchronize: wait((s) => this.until(this.streams.get(s) ?? 0)),
      cudaStreamDestroy: wait(() => {}),
      cudaEventCreate: thing('cudaEventCreate', (id) => this.events.set(id, -1)),
      cudaEventDestroy: wait(() => {}),
      cudaEventSynchronize: wait((e) => this.until(this.events.get(e) ?? 0)),
      cudaEventRecord: cpu((k, args, line) => {
        const e = k.ex(args[0] ?? k.fail('cudaEventRecord needs an event', line)),
          s = args[1] && k.ex(args[1]),
          zero = k.row()
        return {
          t: none,
          run: (w, m) => {
            const id = s?.run(w, m)[0] ?? 0
            this.events.set(
              e.run(w, m)[0],
              Math.max(
                this.clock(),
                id ? (this.streams.get(id) ?? 0) : this.ready(this.world.memory.gpu),
              ),
            )
            return zero
          },
        }
      }),
      cudaStreamWaitEvent: cpu((k, args, line) => {
        if (args.length < 2) return k.fail('cudaStreamWaitEvent takes a stream and an event', line)
        const [s, e] = args.map((a) => k.ex(a)),
          zero = k.row()
        return {
          t: none,
          run: (w, m) => {
            const id = s.run(w, m)[0]
            this.streams.set(
              id,
              Math.max(this.streams.get(id) ?? 0, this.events.get(e.run(w, m)[0]) ?? 0),
            )
            return zero
          },
        }
      }),
      cudaEventElapsedTime: cpu((k, args, line) => {
        const { at } = this.into(k, args[0], 'cudaEventElapsedTime', line),
          [a, b] = args.slice(1).map((x) => k.ex(x)),
          out = k.row(),
          zero = k.row(),
          keep = k.store(at, k.turn({ t: num('double'), run: () => out }, at.t, line), line)
        return {
          t: none,
          run: (w, m) => {
            out[0] =
              ((this.events.get(b.run(w, m)[0]) ?? 0) - (this.events.get(a.run(w, m)[0]) ?? 0)) / 1000
            keep(w, m)
            return zero
          },
        }
      }),
      // Not part of CUDA: a clock for the CPU in microseconds, and ways to look at an array
      microseconds: cpu((k) => {
        const out = k.row()
        return { t: num('double'), run: () => out.fill(this.clock()) }
      }),
      load_picture: cpu((k, args, line) => {
        const p = list(k, args, 4, line, 'load_picture(wall, wide, high, "fish")'),
          [, wide, high, name] = args
        const word = k.words(name) ?? ''
        if (!(word in motifs)) return k.fail('The pictures are called fish, sun and bird', line)
        const w0 = k.number(wide),
          h0 = k.number(high),
          motif = word as Motif,
          zero = k.row()
        return {
          t: none,
          run: (w, m) => {
            const at = p.run(w, m)[0]
            lay(motif, w0.run(w, m)[0], h0.run(w, m)[0]).forEach((c, i) => {
              const r = this.world.memory.find(at + i * p.t.size, p.t.size, true, line, true)
              put(r, at + i * p.t.size - r.id * GB4, p.t.name, c)
            })
            return zero
          },
        }
      }),
      show: cpu((k, args, line) => {
        const p = list(k, args, 4, line, 'show(wall, wide, high, "title")')
        const title = k.words(args[3])
        if (title === undefined) return k.fail('The title is a text in quotes', line)
        const w0 = k.number(args[1]),
          h0 = k.number(args[2]),
          gray = p.t.name === 'float' || p.t.name === 'double',
          zero = k.row()
        return {
          t: none,
          run: (w, m) => {
            const wide = w0.run(w, m)[0],
              high = h0.run(w, m)[0]
            if (!(wide > 0 && high > 0 && wide * high <= 40000))
              throw new Wrong('This picture is too large to be shown', line)
            const v = values(p.run(w, m)[0], p.t, wide * high, line)
            this.tell({
              pic: {
                title,
                wide,
                cells: v.map((c) => (gray ? shade(c) : c >= 0 && c <= 0xffffff ? css(c) : null)),
                laid: v.filter((c) => (gray ? c > 0 : c > 0 && c <= 0xffffff)).length,
              },
            })
            return zero
          },
        }
      }),
      bars: cpu((k, args, line) => {
        const p = list(k, args, 3, line, 'bars(counts, n, "title")')
        const title = k.words(args[2])
        if (title === undefined) return k.fail('The title is a text in quotes', line)
        const n = k.number(args[1]),
          zero = k.row()
        return {
          t: none,
          run: (w, m) => {
            const v = values(p.run(w, m)[0], p.t, Math.min(64, n.run(w, m)[0]), line)
            this.tell({ chart: { kind: 'bars', title, rows: v.map((x, i) => [String(i), x]) } })
            return zero
          },
        }
      }),
    }
  }
}
const inner = (t: Type): Type => (t.k === 'array' ? inner(t.of) : t)
const shade = (v: number) => {
  const c = Math.round(255 * Math.min(1, Math.max(0, v || 0)))
  return css((c << 16) | (c << 8) | c)
}
export { spell }
