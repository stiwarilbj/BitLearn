import type { Checked } from './check.ts'
import { Trap, trouble, type Did } from './draft.ts'
import type { Expr, Stmt, Tree } from './tree.ts'

// Minnow for the browser: a real WebAssembly module, byte by byte. Lists and texts are left out, because they
// would need a memory of their own.
export type Bit = { say: string; bytes: number[]; deep: number; line: number; note?: string }
export type Piece = { name: string; bytes: number[]; list: Bit[] }
export type Wasm = { pieces: Piece[]; bytes: number[] } | { wrong: string; line: number }

// Small numbers take one byte, larger ones up to five. The top bit says “there’s more”.
export function whole(n: number) {
  const out: number[] = []
  do {
    const low = n & 127
    n >>>= 7
    out.push(n ? low | 128 : low)
  } while (n)
  return out
}
export function signed(n: number) {
  const out: number[] = []
  for (;;) {
    const low = n & 127
    n >>= 7
    if ((n === 0 && !(low & 64)) || (n === -1 && low & 64)) return [...out, low]
    out.push(low | 128)
  }
}
const name = (s: string) => {
  const b = [...new TextEncoder().encode(s)]
  return [...whole(b.length), ...b]
}
const signs: Record<string, [string, number]> = {
  '+': ['i32.add', 0x6a],
  '-': ['i32.sub', 0x6b],
  '*': ['i32.mul', 0x6c],
  '/': ['i32.div_s', 0x6d],
  '%': ['i32.rem_s', 0x6f],
  '==': ['i32.eq', 0x46],
  '!=': ['i32.ne', 0x47],
  '<': ['i32.lt_s', 0x48],
  '>': ['i32.gt_s', 0x4a],
  '<=': ['i32.le_s', 0x4c],
  '>=': ['i32.ge_s', 0x4e],
}
class Missing extends Error {
  line: number
  constructor(say: string, line: number) {
    super(say)
    this.line = line
  }
}

export function wasm(tree: Tree, info: Checked): Wasm {
  type Job = { name: string; params: string[]; body: Stmt[]; back: boolean }
  const jobs: Job[] = [
    { name: 'main', params: [], body: tree.body.filter((s) => s.is !== 'fn'), back: false },
    ...tree.body.flatMap((s) =>
      s.is === 'fn'
        ? [
            {
              name: s.name,
              params: s.params.map((p) => info.things.find((t) => t.at === p.at)!.key),
              body: s.body,
              back: info.fns.get(s.name)!.back !== 'none',
            },
          ]
        : [],
    ),
  ]
  // What the module has to ask the browser for. “tick” may stop a program that never ends.
  const asked: string[] = []
  const outside = (n: string) => {
    if (!asked.includes(n)) asked.push(n)
    return n
  }
  type Loose = Bit & { call?: string }
  const build = (job: Job): { list: Loose[]; locals: number } => {
    const list: Loose[] = [],
      slots = [...job.params]
    let deep = 0,
      line = 1,
      hidden = 0
    const put = (say: string, bytes: number[], note?: string) =>
        list.push({ say, bytes, deep, line, ...(note && { note }) }),
      call = (n: string) => list.push({ say: 'call $' + n, bytes: [], deep, line, call: n }),
      slot = (key: string) => {
        if (!slots.includes(key)) slots.push(key)
        return slots.indexOf(key)
      },
      num = (n: number) => put('i32.const ' + n, [0x41, ...signed(n)]),
      get = (key: string) => put('local.get $' + key, [0x20, ...whole(slot(key))]),
      set = (key: string) => put('local.set $' + key, [0x21, ...whole(slot(key))]),
      open = (say: string, bytes: number[], note?: string) => {
        put(say, bytes, note)
        deep++
      },
      close = () => {
        deep--
        put('end', [0x0b])
      }
    const value = (e: Expr): void => {
      switch (e.is) {
        case 'number':
          return void num(e.value)
        case 'bool':
          return void num(+e.value)
        case 'name': {
          const t = info.means.get(e.id)!
          if (t.type === 'list' || t.type === 'text') throw new Missing('Lists and texts', e.line)
          return void get(t.key)
        }
        case 'single':
          if (e.op === '-') {
            num(0)
            value(e.inner)
            return void put('i32.sub', [0x6b])
          }
          value(e.inner)
          return void put('i32.eqz', [0x45], 'the other way around')
        case 'pair': {
          value(e.left)
          if (e.op === '&&' || e.op === '||') {
            open('if (result i32)', [0x04, 0x7f])
            if (e.op === '&&') value(e.right)
            else num(1)
            deep--
            put('else', [0x05])
            deep++
            if (e.op === '&&') num(0)
            else value(e.right)
            return void close()
          }
          // The smallest number divided by −1 doesn’t fit. WebAssembly would stop there, and Minnow goes on.
          const safe = e.op !== '/' || (e.right.is === 'number' && e.right.value > 0)
          if (!safe) put('i64.extend_i32_s', [0xac])
          value(e.right)
          if (safe) return void put(signs[e.op][0], [signs[e.op][1]])
          put('i64.extend_i32_s', [0xac])
          put('i64.div_s', [0x7f])
          return void put('i32.wrap_i64', [0xa7])
        }
        case 'call': {
          if (e.name === 'size') throw new Missing('Lists', e.line)
          const kind = e.name === 'show' ? info.types.get(e.args[0].id) : undefined
          e.args.forEach(value)
          call(info.fns.has(e.name) ? e.name : outside(kind === 'bool' ? 'show_bool' : e.name))
          return
        }
        default:
          throw new Missing('Lists and texts', e.line)
      }
    }
    const walk = (body: Stmt[]) => {
      for (const s of body) {
        line = s.line
        switch (s.is) {
          case 'let':
            value(s.value)
            set(info.means.get(s.id)!.key)
            break
          case 'set':
            if (s.index) throw new Missing('Lists', s.line)
            value(s.value)
            set(info.means.get(s.id)!.key)
            break
          case 'do': {
            value(s.value)
            const f = info.fns.get((s.value as { name: string }).name)
            if (f && f.back !== 'none') put('drop', [0x1a])
            break
          }
          case 'if':
            value(s.test)
            open('if', [0x04, 0x40])
            walk(s.then)
            if (s.other) {
              deep--
              put('else', [0x05])
              deep++
              walk(s.other)
            }
            close()
            break
          case 'while':
            open('block', [0x02, 0x40])
            open('loop', [0x03, 0x40])
            call(outside('tick'))
            value(s.test)
            put('i32.eqz', [0x45])
            put('br_if 1', [0x0d, 1], 'out of the loop')
            walk(s.body)
            put('br 0', [0x0c, 0], 'once more')
            close()
            close()
            break
          case 'repeat': {
            const left = 'left' + (hidden++ || '')
            value(s.times)
            set(left)
            open('block', [0x02, 0x40])
            open('loop', [0x03, 0x40])
            call(outside('tick'))
            get(left)
            num(0)
            put('i32.le_s', [0x4c])
            put('br_if 1', [0x0d, 1], 'out of the loop')
            walk(s.body)
            get(left)
            num(1)
            put('i32.sub', [0x6b])
            set(left)
            put('br 0', [0x0c, 0], 'once more')
            close()
            close()
            break
          }
          case 'return':
            if (s.value) value(s.value)
            put('return', [0x0f])
        }
      }
    }
    if (job.name !== 'main') call(outside('tick'))
    walk(job.body)
    if (job.back) put('unreachable', [0x00], 'nobody gets here')
    put('end', [0x0b])
    return { list, locals: slots.length - job.params.length }
  }

  let built: { list: Loose[]; locals: number }[]
  try {
    built = jobs.map(build)
  } catch (e) {
    if (!(e instanceof Missing)) throw e
    return {
      wrong: `${e.message} would need a memory, and this small translator leaves that out.`,
      line: e.line,
    }
  }
  // All kinds of functions, each only once
  const kinds: string[] = [],
    kind = (takes: number, back: number) => {
      const k = takes + '>' + back
      if (!kinds.includes(k)) kinds.push(k)
      return kinds.indexOf(k)
    }
  const outer = asked.map((n) => kind(n === 'tick' ? 0 : 1, 0)),
    inner = jobs.map((j) => kind(j.params.length, +j.back)),
    all = [...asked, ...jobs.map((j) => j.name)]
  const bit = (say: string, bytes: number[], note?: string): Bit => ({
    say,
    bytes,
    deep: 0,
    line: 0,
    ...(note && { note }),
  })
  const section = (title: string, id: number, list: Bit[]): Piece => {
    const size = list.reduce((n, b) => n + b.bytes.length, 0)
    const all = [bit(`section ${id}, ${size} bytes long`, [id, ...whole(size)]), ...list]
    return { name: title, list: all, bytes: all.flatMap((b) => b.bytes) }
  }
  const head = [
    bit('“\\0asm”', [0, 0x61, 0x73, 0x6d], 'so that everybody knows what this is'),
    bit('version 1', [1, 0, 0, 0]),
  ]
  const pieces: Piece[] = [
    { name: 'Head', list: head, bytes: head.flatMap((b) => b.bytes) },
    section('Kinds of functions', 1, [
      bit(String(kinds.length), whole(kinds.length)),
      ...kinds.map((k) => {
        const [takes, back] = k.split('>').map(Number)
        return bit(`takes ${takes || 'nothing'}, gives ${back || 'nothing'}`, [
          0x60,
          ...whole(takes),
          ...Array<number>(takes).fill(0x7f),
          back,
          ...(back ? [0x7f] : []),
        ])
      }),
    ]),
    ...(asked.length
      ? [
          section('What it asks for', 2, [
            bit(String(asked.length), whole(asked.length)),
            ...asked.map((n, i) =>
              bit(`lamp.${n}`, [...name('lamp'), ...name(n), 0, ...whole(outer[i])], `function ${i}`),
            ),
          ]),
        ]
      : []),
    section('Which function has which kind', 3, [
      bit(String(jobs.length), whole(jobs.length)),
      ...jobs.map((j, i) => bit(j.name, whole(inner[i]))),
    ]),
    section('What others may call', 7, [
      bit(String(jobs.length), whole(jobs.length)),
      ...jobs.map((j, i) =>
        bit(j.name, [...name(j.name), 0, ...whole(asked.length + i)], `function ${asked.length + i}`),
      ),
    ]),
  ]
  const code: Bit[] = [bit(String(jobs.length), whole(jobs.length))]
  built.forEach((f, i) => {
    const list = f.list.map(({ call, ...b }): Bit =>
        call === undefined ? b : { ...b, bytes: [0x10, ...whole(all.indexOf(call))] },
      ),
      own = f.locals ? [1, ...whole(f.locals), 0x7f] : [0],
      size = own.length + list.reduce((n, b) => n + b.bytes.length, 0)
    code.push(
      bit(`$${jobs[i].name}, ${size} bytes`, whole(size)),
      bit(
        f.locals ? `${f.locals} more place${f.locals > 1 ? 's' : ''} for numbers` : 'no more places',
        own,
      ),
      ...list,
    )
  })
  pieces.push(section('Code', 10, code))
  return { pieces, bytes: pieces.flatMap((p) => p.bytes) }
}

// Lets the browser (or Node) run the module. Every round of a loop asks whether it may go on.
export function runWasm(bytes: number[], most = 200_000) {
  const did: Did[] = []
  let ticks = 0
  const lamp = {
    flash: (n: number) => void did.push({ flash: n }),
    dark: (n: number) => void did.push({ dark: n }),
    show: (n: number) => void did.push({ show: String(n) }),
    show_bool: (n: number) => void did.push({ show: n ? 'true' : 'false' }),
    tick: () => {
      if (++ticks > most || did.length > 5000) throw new Trap(trouble.long)
    },
  }
  const module = new WebAssembly.Instance(new WebAssembly.Module(new Uint8Array(bytes)), { lamp })
  const fns = module.exports as Record<string, (...n: number[]) => number | undefined>
  try {
    fns.main()
  } catch (e) {
    did.push({
      error:
        e instanceof Trap
          ? e.message
          : e instanceof RangeError
            ? trouble.deep
            : /zero/i.test(String(e))
              ? trouble.zero
              : String(e),
    })
  }
  return { did, fns }
}
