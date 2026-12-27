import {
  isName,
  names,
  next,
  reads,
  say,
  swap,
  work,
  writes,
  type Block,
  type Draft,
  type Fn,
  type Ins,
  type Value,
} from './draft.ts'
import { above, flow, loops, plain, ssa, unused } from './flow.ts'

// Less work, same result. Every pass takes a function whose names have versions and returns a new one,
// together with a list of what it did.
export type Note = { line: number; was: string; now: string }
export type Pass = (f: Fn, d?: Draft) => { fn: Fn; notes: Note[] }
// Steps that only calculate. Leaving one out changes nothing but its own result. A division could stop the
// program, and so could a look into a list, so these two stay unless they are known to be safe.
export const pure = (x: Ins) =>
  x.op === 'copy' ||
  x.op === 'phi' ||
  (x.op === 'pair' && (!/[/%]/.test(x.sign) || (typeof x.b === 'number' && x.b !== 0))) ||
  (x.op === 'call' && x.name === 'size')

const clone = (f: Fn): Fn => ({ ...f, blocks: f.blocks.map((b) => ({ ...b, ins: [...b.ins] })) })
// Blocks that nobody reaches disappear, and a chain of two blocks becomes one.
export function tidy(f: Fn): Fn {
  const g = clone(f)
  for (let again = true; again;) {
    again = false
    const reached = new Set<string>(),
      by = new Map(g.blocks.map((b) => [b.name, b]))
    const visit = (n: string) => {
      if (reached.has(n)) return
      reached.add(n)
      next(by.get(n)!).forEach(visit)
    }
    visit(g.blocks[0].name)
    if (reached.size < g.blocks.length) g.blocks = g.blocks.filter((b) => reached.has(b.name))
    for (const b of g.blocks)
      b.ins = b.ins.map((x) =>
        x.op === 'phi'
          ? {
              ...x,
              from: Object.fromEntries(
                Object.entries(x.from).filter(
                  ([p]) => reached.has(p) && next(by.get(p)!).includes(b.name),
                ),
              ),
            }
          : x,
      )
    const w = flow(g)
    for (const b of g.blocks) {
      if (b.end.op !== 'go' || b.end.go === b.name) continue
      const n = w.by.get(b.end.go)!
      if (w.before.get(n.name)!.length !== 1 || n === g.blocks[0]) continue
      const swaps = new Map<string, Value>()
      for (const x of n.ins) if (x.op === 'phi') swaps.set(x.to, Object.values(x.from)[0])
      b.ins.push(...n.ins.filter((x) => x.op !== 'phi'))
      b.end = n.end
      g.blocks = g.blocks.filter((x) => x !== n)
      const f2 = (v: Value): Value => (isName(v) && swaps.has(v) ? f2(swaps.get(v)!) : v)
      for (const x of g.blocks) {
        x.ins = x.ins.map((i) => {
          const y = swap(i, f2)
          return y.op === 'phi' && n.name in y.from
            ? {
                ...y,
                from: Object.fromEntries(
                  Object.entries(y.from).map(([p, v]) => [p === n.name ? b.name : p, v]),
                ),
              }
            : y
        })
        x.end = swap(x.end, f2)
      }
      again = true
      break
    }
  }
  return g
}

// What the compiler can calculate itself, it calculates now.
export const fold: Pass = (f0) => {
  const notes: Note[] = []
  let f = clone(f0)
  for (let again = true; again;) {
    again = false
    const known = new Map<string, Value>()
    const get = (v: Value): Value => (isName(v) && known.has(v) ? get(known.get(v)!) : v)
    for (const b of f.blocks)
      for (const x of b.ins) {
        if (x.op === 'copy' && x.a !== x.to) known.set(x.to, x.a)
        if (x.op === 'phi') {
          const all = new Set(Object.values(x.from).filter((v) => v !== x.to))
          if (all.size === 1) known.set(x.to, [...all][0])
        }
      }
    for (const b of f.blocks) {
      b.ins = b.ins.flatMap((x): Ins[] => {
        const to = writes(x)
        if (to && known.has(to)) {
          again = true
          return []
        }
        let y = swap(x, get)
        if (say(y) !== say(x)) {
          again = true
          notes.push({ line: x.line, was: say(x), now: say(y) })
        }
        if (y.op === 'pair') {
          const v = simple(y.sign, y.a, y.b)
          if (v !== undefined) {
            const z: Ins = { op: 'copy', to: y.to, a: v, line: y.line }
            notes.push({ line: x.line, was: say(y), now: say(z) })
            y = z
            again = true
          }
        }
        return [y]
      })
      b.end = swap(b.end, get)
      if (b.end.op === 'if' && typeof b.end.a === 'number') {
        const e = b.end
        b.end = { op: 'go', go: e.a ? e.yes : e.no, line: e.line }
        notes.push({ line: e.line, was: say(e), now: say(b.end) })
        again = true
      }
    }
    f = tidy(f)
  }
  return { fn: f, notes }
}
// A sum whose result is known, or that changes nothing
export function simple(sign: string, a: Value, b: Value): Value | undefined {
  if (typeof a === 'number' && typeof b === 'number')
    return /[/%]/.test(sign) && !b ? undefined : work(sign, a, b)
  if (sign === '+') return b === 0 ? a : a === 0 ? b : undefined
  if (sign === '-') return b === 0 ? a : a === b ? 0 : undefined
  if (sign === '*') return b === 1 ? a : a === 1 ? b : a === 0 || b === 0 ? 0 : undefined
  if (sign === '/') return b === 1 ? a : undefined
  if (a === b && isName(a))
    return /^(==|<=|>=)$/.test(sign) ? 1 : /^(!=|<|>)$/.test(sign) ? 0 : undefined
}

// The same sum twice is one sum too many.
export const share: Pass = (f0) => {
  const f = clone(f0),
    w = flow(f),
    notes: Note[] = [],
    found: { key: string; to: string; block: string }[] = [],
    same = new Map<string, Value>()
  const get = (v: Value): Value => (isName(v) && same.has(v) ? get(same.get(v)!) : v)
  for (const n of w.order) {
    const b = w.by.get(n)!
    // What was read from a list is only known until somebody could have written to one.
    let inside: { key: string; to: string; block: string }[] = []
    b.ins = b.ins.flatMap((x): Ins[] => {
      const y = swap(x, get)
      if (y.op === 'store' || (y.op === 'call' && !/^(flash|dark|show|size)$/.test(y.name))) inside = []
      if (y.op !== 'pair' && y.op !== 'load') return [y]
      const flip = y.op === 'pair' && /^([+*&]|==|!=)$/.test(y.sign) && String(y.a) > String(y.b)
      const key =
        y.op === 'load'
          ? `${y.list}[${y.a}]`
          : flip
            ? `${y.b} ${y.sign} ${y.a}`
            : `${y.a} ${y.sign} ${y.b}`
      const had = (y.op === 'load' ? inside : found).find((o) => o.key === key && above(w, o.block, n))
      if (had) {
        same.set(y.to, had.to)
        notes.push({ line: y.line, was: say(y), now: say({ op: 'copy', to: y.to, a: had.to, line: 0 }) })
        return []
      }
      ;(y.op === 'load' ? inside : found).push({ key, to: y.to, block: n })
      return [y]
    })
    b.end = swap(b.end, get)
  }
  for (const b of f.blocks) {
    b.ins = b.ins.map((x) => swap(x, get))
    b.end = swap(b.end, get)
  }
  return { fn: f, notes }
}

// Nobody reads it, so nobody has to calculate it.
export const drop: Pass = (f0) => {
  const f = clone(f0),
    notes: Note[] = []
  const used = new Set<string>(),
    maker = new Map<string, Ins>()
  for (const b of f.blocks) for (const x of b.ins) if (writes(x)) maker.set(writes(x)!, x)
  const need = (v: Value) => {
    if (!isName(v) || used.has(v)) return
    used.add(v)
    const x = maker.get(v)
    if (x) reads(x).forEach(need)
  }
  for (const b of f.blocks) {
    reads(b.end).forEach(need)
    for (const x of b.ins) if (!pure(x) && x.op !== 'list') reads(x).forEach(need)
  }
  for (const b of f.blocks)
    b.ins = b.ins.filter((x) => {
      const keep = (!pure(x) && x.op !== 'list') || used.has(writes(x)!)
      if (!keep) notes.push({ line: x.line, was: say(x), now: '' })
      return keep
    })
  return { fn: f, notes }
}

// What stays the same in every round of a loop moves in front of it.
export const hoist: Pass = (f0) => {
  let f = clone(f0)
  const notes: Note[] = []
  for (const l of loops(f)) {
    const w = flow(f),
      inside = new Set<string>()
    for (const n of l.body) for (const x of w.by.get(n)!.ins) if (writes(x)) inside.add(writes(x)!)
    const out: Ins[] = []
    for (let again = true; again;) {
      again = false
      for (const n of l.body) {
        const b = w.by.get(n)!
        b.ins = b.ins.filter((x) => {
          if (x.op === 'phi' || x.op === 'copy' || !pure(x) || names(x).some((v) => inside.has(v)))
            return true
          if (x.op === 'call') return true
          out.push(x)
          inside.delete(writes(x)!)
          notes.push({ line: x.line, was: say(x), now: 'before the loop' })
          again = true
          return false
        })
      }
    }
    if (out.length) f = beforeLoop(f, l.head, l.body, out)
  }
  return { fn: tidy(f), notes }
}
// Puts steps into a block of their own right in front of a loop.
export function beforeLoop(f: Fn, head: string, body: Set<string>, ins: Ins[]): Fn {
  const g = clone(f),
    name = 'B' + (Math.max(...g.blocks.map((b) => +b.name.slice(1))) + 1),
    at = g.blocks.findIndex((b) => b.name === head),
    outside = g.blocks.filter((b) => !body.has(b.name) && next(b).includes(head)).map((b) => b.name)
  const front: Block = { name, ins: [], end: { op: 'go', go: head, line: ins[0]?.line ?? 0 } }
  for (const b of g.blocks) {
    if (!outside.includes(b.name)) continue
    if (b.end.op === 'go') b.end = { ...b.end, go: name }
    else if (b.end.op === 'if')
      b.end = {
        ...b.end,
        yes: b.end.yes === head ? name : b.end.yes,
        no: b.end.no === head ? name : b.end.no,
      }
  }
  g.blocks[at].ins = g.blocks[at].ins.map((x) => {
    if (x.op !== 'phi') return x
    const from = Object.fromEntries(Object.entries(x.from).filter(([p]) => !outside.includes(p))),
      came = outside.map((p) => [p, x.from[p]] as const)
    if (came.length === 1) return { ...x, from: { [name]: came[0][1], ...from } }
    const to = unused(f, x.to.replace(/\.\d+$/, '') + 'in')()
    front.ins.push({ op: 'phi', to, from: Object.fromEntries(came), line: x.line })
    return { ...x, from: { [name]: to, ...from } }
  })
  front.ins.push(...ins)
  g.blocks.splice(at, 0, front)
  return g
}

// Some sums have a cheaper neighbor with the same result.
export const cheaper: Pass = (f0) => {
  const f = clone(f0),
    notes: Note[] = []
  const extra = unused(f, 's')
  for (const b of f.blocks)
    b.ins = b.ins.flatMap((x): Ins[] => {
      if (x.op !== 'pair' || x.sign !== '*') return [x]
      const [a, n] = typeof x.a === 'number' ? [x.b, x.a] : [x.a, x.b]
      if (typeof n !== 'number' || n < 2 || !isName(a)) return [x]
      const bits = Math.log2(n)
      if (Number.isInteger(bits)) {
        const y: Ins = { ...x, sign: '<<', a, b: bits }
        notes.push({ line: x.line, was: say(x), now: say(y) })
        return [y]
      }
      const near = Math.log2(n - 1)
      if (Number.isInteger(near)) {
        const to = extra(),
          y: Ins[] = [
            { op: 'pair', to, sign: '<<', a, b: near, line: x.line },
            { ...x, sign: '+', a: to, b: a },
          ]
        notes.push({ line: x.line, was: say(x), now: y.map(say).join('; ') })
        return y
      }
      return [x]
    })
  return { fn: f, notes }
}

// A small function moves in with its callers. Works before names get versions.
// `pick` may turn down the calls on a line.
export function inline(
  d: Draft,
  most = 12,
  pick?: (line: number) => boolean,
): { draft: Draft; notes: Note[] } {
  const notes: Note[] = []
  const small = (g?: Fn) =>
    !!g &&
    g.blocks.reduce((n, b) => n + b.ins.length + 1, 0) <= most &&
    !g.blocks.some((b) => b.ins.some((x) => x.op === 'call' && d.some((o) => o.name === x.name)))
  let copies = Math.max(
    0,
    ...d.flatMap((f) =>
      f.blocks.flatMap((b) =>
        b.ins.flatMap((x) => [...(writes(x) ?? '').matchAll(/’(\d+)/g)].map((m) => +m[1])),
      ),
    ),
  )
  const draft = d.map((f) => {
    let blocks = f.blocks.map((b) => ({ ...b, ins: [...b.ins] })),
      number = Math.max(...blocks.map((b) => +b.name.slice(1))) + 1
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i],
        at = b.ins.findIndex(
          (x) =>
            x.op === 'call' &&
            x.name !== f.name &&
            (pick?.(x.line) ?? true) &&
            small(d.find((g) => g.name === x.name)),
        )
      if (at < 0) continue
      const x = b.ins[at] as Extract<Ins, { op: 'call' }>,
        g = d.find((o) => o.name === x.name)!,
        mark = '’' + ++copies,
        my = (v: Value) => (isName(v) ? v + mark : v),
        block = new Map(g.blocks.map((o) => [o.name, 'B' + number++])),
        rest: Block = { name: 'B' + number++, ins: b.ins.slice(at + 1), end: b.end }
      const inner = g.blocks.map((o): Block => {
        const ins = o.ins.map((y) => {
          const z = swap(y, my)
          if ('to' in z && z.to) z.to = my(z.to) as string
          return z
        })
        const e = swap(o.end, my)
        if (e.op === 'back') {
          if (x.to) ins.push({ op: 'copy', to: x.to, a: e.a ?? 0, line: e.line })
          return { name: block.get(o.name)!, ins, end: { op: 'go', go: rest.name, line: e.line } }
        }
        return {
          name: block.get(o.name)!,
          ins,
          end:
            e.op === 'go'
              ? { ...e, go: block.get(e.go)! }
              : { ...e, yes: block.get(e.yes)!, no: block.get(e.no)! },
        }
      })
      b.ins = [
        ...b.ins.slice(0, at),
        ...g.params.map((p, k): Ins => ({
          op: 'copy',
          to: my(p) as string,
          a: x.args[k],
          line: x.line,
        })),
      ]
      b.end = { op: 'go', go: inner[0].name, line: x.line }
      blocks = [...blocks.slice(0, i + 1), ...inner, rest, ...blocks.slice(i + 1)]
      notes.push({ line: x.line, was: say(x), now: `the ${g.name} steps themselves` })
    }
    return { ...f, blocks }
  })
  // A function that nobody calls anymore doesn’t have to come along.
  const called = new Set(['main'])
  for (let again = true; again;) {
    again = false
    for (const f of draft)
      if (called.has(f.name))
        for (const b of f.blocks)
          for (const x of b.ins)
            if (x.op === 'call' && draft.some((g) => g.name === x.name) && !called.has(x.name)) {
              called.add(x.name)
              again = true
            }
  }
  return { draft: draft.filter((f) => called.has(f.name)), notes }
}
// Numbers the blocks again, from top to bottom.
export function renumber(f: Fn): Fn {
  const w = flow(f),
    names = new Map(w.order.map((n, i) => [n, 'B' + i])),
    at = (n: string) => names.get(n)!
  return {
    ...f,
    blocks: w.order.map((n) => {
      const b = w.by.get(n)!
      return {
        name: at(n),
        ins: b.ins.map((x) =>
          x.op === 'phi'
            ? { ...x, from: Object.fromEntries(Object.entries(x.from).map(([p, v]) => [at(p), v])) }
            : x,
        ),
        end:
          b.end.op === 'go'
            ? { ...b.end, go: at(b.end.go) }
            : b.end.op === 'if'
              ? { ...b.end, yes: at(b.end.yes), no: at(b.end.no) }
              : b.end,
      }
    }),
  }
}
export const passes = { fold, share, drop, hoist, cheaper }
// “none” only gives the names their versions.
export type PassName = keyof typeof passes | 'inline' | 'none'
// Runs passes in the given order and keeps every stage.
export function improve(d: Draft, order: PassName[]) {
  let now = d,
    done = false
  const stages: { pass: PassName; draft: Draft; notes: Note[] }[] = []
  for (const p of order) {
    let notes: Note[] = []
    if (p === 'inline') {
      const r = inline(done ? now.map(plain) : now)
      now = r.draft
      notes = r.notes
      if (done) now = now.map((f) => ssa(f))
    } else if (p === 'none') {
      if (!done) now = now.map((f) => ssa(f))
      done = true
    } else {
      if (!done) now = now.map((f) => ssa(f))
      done = true
      now = now.map((f) => {
        const r = passes[p](f, now)
        notes.push(...r.notes)
        return r.fn
      })
    }
    stages.push({ pass: p, draft: now, notes })
  }
  return { draft: done ? now.map((f) => renumber(f)) : now, stages, versions: done }
}
export const usual: PassName[] = ['inline', 'fold', 'share', 'hoist', 'cheaper', 'fold', 'drop']
