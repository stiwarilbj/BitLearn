import { isName, names, next, swap, writes, type Block, type End, type Fn, type Ins } from './draft.ts'

// What can be said about the paths through a function without running it
export type Flow = {
  order: string[]
  by: Map<string, Block>
  before: Map<string, string[]>
  after: Map<string, string[]>
  // The nearest block that every way to this one has to pass
  over: Map<string, string | undefined>
  // Where the power of a block ends
  edge: Map<string, Set<string>>
}
export function flow(f: Fn): Flow {
  const by = new Map(f.blocks.map((b) => [b.name, b])),
    after = new Map(f.blocks.map((b) => [b.name, next(b)])),
    before = new Map<string, string[]>(f.blocks.map((b) => [b.name, []]))
  for (const b of f.blocks) for (const n of after.get(b.name)!) before.get(n)!.push(b.name)
  const order: string[] = [],
    seen = new Set<string>()
  const visit = (n: string) => {
    if (seen.has(n)) return
    seen.add(n)
    ;[...after.get(n)!].reverse().forEach(visit)
    order.unshift(n)
  }
  const first = f.blocks[0].name
  visit(first)
  const at = new Map(order.map((n, i) => [n, i])),
    over = new Map<string, string | undefined>([[first, first]])
  const meet = (a: string, b: string) => {
    while (a !== b) {
      while (at.get(a)! > at.get(b)!) a = over.get(a)!
      while (at.get(b)! > at.get(a)!) b = over.get(b)!
    }
    return a
  }
  for (let moved = true; moved;) {
    moved = false
    for (const n of order.slice(1)) {
      const known = before.get(n)!.filter((p) => over.has(p)),
        best = known.reduce(meet)
      if (over.get(n) !== best) {
        over.set(n, best)
        moved = true
      }
    }
  }
  over.set(first, undefined)
  const edge = new Map<string, Set<string>>(order.map((n) => [n, new Set<string>()]))
  for (const n of order) {
    const from = before.get(n)!.filter((p) => at.has(p))
    if (from.length > 1 || (n === first && from.length))
      for (let p of from)
        while (p !== undefined && p !== over.get(n)) {
          edge.get(p)!.add(n)
          p = over.get(p)!
        }
  }
  return { order, by, before, after, over, edge }
}
// Without the blocks that nobody can get to
export function reached(f: Fn): Fn {
  const { order } = flow(f)
  return order.length === f.blocks.length
    ? f
    : { ...f, blocks: f.blocks.filter((b) => order.includes(b.name)) }
}
export const above = (w: Flow, a: string, b: string | undefined) => {
  while (b !== undefined && b !== a) b = w.over.get(b)
  return b === a
}
export type Loop = { head: string; body: Set<string>; from: string[] }
export function loops(f: Fn, w = flow(f)): Loop[] {
  const out = new Map<string, Loop>()
  for (const n of w.order)
    for (const head of w.after.get(n)!)
      if (above(w, head, n)) {
        const l = out.get(head) ?? { head, body: new Set([head]), from: [] }
        l.from.push(n)
        const todo = [n]
        while (todo.length) {
          const x = todo.pop()!
          if (l.body.has(x)) continue
          l.body.add(x)
          todo.push(...w.before.get(x)!)
        }
        out.set(head, l)
      }
  // The innermost ones first
  return [...out.values()].sort((a, b) => a.body.size - b.body.size)
}

// ——— Liveness: whose value is still needed?
export type Life = { in: Map<string, Set<string>>; out: Map<string, Set<string>>; rounds: number }
export function live(
  f: Fn,
  w = flow(f),
  each?: (block: string, round: number, into: Set<string>) => void,
): Life {
  const into = new Map<string, Set<string>>(w.order.map((n) => [n, new Set<string>()])),
    out = new Map<string, Set<string>>(w.order.map((n) => [n, new Set<string>()]))
  let rounds = 0
  for (let moved = true; moved;) {
    moved = false
    rounds++
    for (const n of [...w.order].reverse()) {
      const b = w.by.get(n)!,
        o = new Set<string>()
      for (const s of w.after.get(n)!) {
        into.get(s)!.forEach((v) => o.add(v))
        for (const x of w.by.get(s)!.ins)
          if (x.op === 'phi') {
            const v = x.from[n]
            if (v !== undefined && isName(v)) o.add(v)
          }
      }
      out.set(n, o)
      const i = new Set(o)
      names(b.end).forEach((v) => i.add(v))
      for (const x of [...b.ins].reverse()) {
        const to = writes(x)
        if (to) i.delete(to)
        if (x.op !== 'phi') names(x).forEach((v) => i.add(v))
      }
      if (i.size !== into.get(n)!.size) moved = true
      into.set(n, i)
      each?.(n, rounds, i)
    }
  }
  return { in: into, out, rounds }
}
// The names that are needed after every single step of a block
export function liveAt(b: Block, out: Set<string>) {
  const now = new Set(out),
    list: Set<string>[] = []
  names(b.end).forEach((v) => now.add(v))
  for (const x of [...b.ins].reverse()) {
    list.unshift(new Set(now))
    const to = writes(x)
    if (to) now.delete(to)
    if (x.op !== 'phi') names(x).forEach((v) => now.add(v))
  }
  return { after: list, start: now }
}

// ——— Every name gets a new version with every value it is given
export function ssa(f0: Fn, prune = true): Fn {
  const f = reached(f0)
  const w = flow(f),
    needed = live(f, w).in
  const at = new Map<string, Set<string>>()
  const add = (v: string, b: string) => at.set(v, (at.get(v) ?? new Set()).add(b))
  f.params.forEach((p) => add(p, f.blocks[0].name))
  for (const b of f.blocks)
    for (const x of b.ins) {
      const to = writes(x)
      if (to) add(to, b.name)
    }
  const phis = new Map<string, Set<string>>(w.order.map((n) => [n, new Set<string>()]))
  for (const [v, where] of at) {
    const todo = [...where]
    while (todo.length)
      for (const n of w.edge.get(todo.pop()!) ?? [])
        if (!phis.get(n)!.has(v) && (!prune || needed.get(n)!.has(v))) {
          phis.get(n)!.add(v)
          if (!where.has(n)) todo.push(n)
        }
  }
  const blocks = new Map<string, Block>(
    f.blocks.map((b) => [
      b.name,
      {
        ...b,
        ins: [
          ...[...phis.get(b.name)!].map((v) => ({
            op: 'phi' as const,
            to: v,
            from: {} as Record<string, string>,
            line: b.ins[0]?.line ?? b.end.line,
          })),
          ...b.ins,
        ],
      },
    ]),
  )
  const counts = new Map<string, number>(),
    stacks = new Map<string, string[]>()
  // Names that only ever get one value keep their name.
  const single = new Map<string, number>()
  for (const p of f.params) single.set(p, (single.get(p) ?? 0) + 1)
  for (const b of blocks.values())
    for (const x of b.ins) {
      const to = writes(x)
      if (to) single.set(to, (single.get(to) ?? 0) + 1)
    }
  const fresh = (v: string) => {
    const base = v.replace(/\.\d+$/, ''),
      once = single.get(v) === 1 && base === v,
      n = (counts.get(base) ?? 0) + +!once,
      name = once ? v : `${base}.${n}`
    counts.set(base, n)
    stacks.set(v, [...(stacks.get(v) ?? []), name])
    return name
  }
  const top = (v: string) => stacks.get(v)?.at(-1) ?? v
  const kids = new Map<string, string[]>()
  for (const n of w.order) {
    const p = w.over.get(n)
    if (p) kids.set(p, [...(kids.get(p) ?? []), n])
  }
  const params = f.params.map(fresh)
  // Which name the φs of a block stand for, in the same order
  const stand = new Map([...phis].map(([n, set]) => [n, [...set]]))
  const rename = (n: string) => {
    const b = blocks.get(n)!,
      pushed: string[] = []
    b.ins = b.ins.map((x) => {
      const y = x.op === 'phi' ? { ...x } : swapNames(x, top)
      const to = writes(y)
      if (to) {
        pushed.push(to)
        ;(y as { to: string }).to = fresh(to)
      }
      return y
    })
    b.end = swapNames(b.end, top)
    for (const s of w.after.get(n)!)
      stand.get(s)!.forEach((v, i) => {
        const x = blocks.get(s)!.ins[i]
        if (x.op === 'phi') x.from = { ...x.from, [n]: top(v) }
      })
    kids.get(n)?.forEach(rename)
    for (const v of pushed) stacks.set(v, stacks.get(v)!.slice(0, -1))
  }
  rename(f.blocks[0].name)
  return { name: f.name, params, blocks: f.blocks.map((b) => blocks.get(b.name)!) }
}
const swapNames = <T extends Ins | End>(x: T, top: (v: string) => string): T =>
  swap(x, (v) => (isName(v) ? top(v) : v))

// Names that this function doesn’t use yet: "keep1", "keep2" and so on
export function unused(f: Fn, base: string) {
  const all = new Set([...f.params, ...f.blocks.flatMap((b) => b.ins.map(writes))])
  let n = 0
  return () => {
    while (all.has(base + ++n));
    return base + n
  }
}
// ——— Back to ordinary names: a φ becomes a copy at the end of each block in front of it
export function plain(f: Fn): Fn {
  const w = flow(f)
  const blocks = f.blocks.map((b): Block => ({ ...b, ins: b.ins.filter((x) => x.op !== 'phi') }))
  const by = new Map(blocks.map((b) => [b.name, b])),
    extra: Block[] = []
  const spare = unused(f, 'keep')
  let more = Math.max(...f.blocks.map((b) => +b.name.slice(1))) + 1
  for (const b of f.blocks) {
    const phis = b.ins.filter((x) => x.op === 'phi')
    if (!phis.length) continue
    for (const p of w.before.get(b.name)!) {
      let from = by.get(p)!
      // The way in belongs to another way out as well, so the copies get a small block of their own.
      if (next(from).length > 1) {
        const mid: Block = {
          name: 'B' + more++,
          ins: [],
          end: { op: 'go', go: b.name, line: from.end.line },
        }
        extra.push(mid)
        if (from.end.op === 'if')
          from.end = {
            ...from.end,
            yes: from.end.yes === b.name ? mid.name : from.end.yes,
            no: from.end.no === b.name ? mid.name : from.end.no,
          }
        from = mid
      }
      // All copies happen at once. If one would overwrite a value that another one still needs, it waits.
      let todo = phis.map((x) => ({ to: x.to, a: x.from[p], line: x.line })).filter((c) => c.to !== c.a)
      while (todo.length) {
        const free = todo.find((c) => !todo.some((o) => o !== c && o.a === c.to))
        if (free) {
          from.ins.push({ op: 'copy', ...free })
          todo = todo.filter((c) => c !== free)
        } else {
          const c = todo[0],
            hold = spare()
          from.ins.push({ op: 'copy', to: hold, a: c.to, line: c.line })
          todo = todo.map((o) => (o.a === c.to ? { ...o, a: hold } : o))
        }
      }
    }
  }
  return { ...f, blocks: [...blocks, ...extra] }
}
