import type { Checked } from './check.ts'
import type { Expr, Stmt, Tree, Type } from './tree.ts'

// The draft: a program as small steps in blocks. A block has one way in at the top and leaves at its end.
// A value is a number, a name, or a text with its quotation mark in front.
export type Value = number | string
type Step =
  | { op: 'copy'; to: string; a: Value }
  | { op: 'pair'; to: string; sign: string; a: Value; b: Value }
  | { op: 'list'; to: string; items: Value[] }
  | { op: 'load'; to: string; list: string; a: Value }
  | { op: 'store'; list: string; a: Value; b: Value }
  | { op: 'call'; to?: string; name: string; args: Value[]; kind?: Type }
  | { op: 'phi'; to: string; from: Record<string, Value> }
export type Ins = Step & { line: number }
export type End = { line: number } & (
  { op: 'go'; go: string } | { op: 'if'; a: Value; yes: string; no: string } | { op: 'back'; a?: Value }
)
export type Block = { name: string; ins: Ins[]; end: End }
export type Fn = { name: string; params: string[]; blocks: Block[] }
export type Draft = Fn[]

const low = '₀₁₂₃₄₅₆₇₈₉'
// Versions of a name are written as "turns.2" and shown as "turns₂".
export const shown = (v: Value) =>
  typeof v === 'number'
    ? String(v)
    : v[0] === '"'
      ? v + '"'
      : v.replace(/\.(\d+)$/, (_, d: string) => [...d].map((c) => low[+c]).join(''))
export function say(x: Ins | End): string {
  switch (x.op) {
    case 'copy':
      return `${shown(x.to)} = ${shown(x.a)}`
    case 'pair':
      return `${shown(x.to)} = ${shown(x.a)} ${x.sign} ${shown(x.b)}`
    case 'list':
      return `${shown(x.to)} = [${x.items.map(shown).join(', ')}]`
    case 'load':
      return `${shown(x.to)} = ${shown(x.list)}[${shown(x.a)}]`
    case 'store':
      return `${shown(x.list)}[${shown(x.a)}] = ${shown(x.b)}`
    case 'call':
      return `${x.to ? shown(x.to) + ' = ' : ''}${x.name}(${x.args.map(shown).join(', ')})`
    case 'phi':
      return `${shown(x.to)} = φ(${Object.values(x.from).map(shown).join(', ')})`
    case 'go':
      return `go ${x.go}`
    case 'if':
      return `if ${shown(x.a)} go ${x.yes} else ${x.no}`
    case 'back':
      return x.a === undefined ? 'return' : `return ${shown(x.a)}`
  }
}
export const print = (d: Draft, names = d.length > 1) =>
  d
    .map((f) =>
      [
        ...(names ? [`${f.name}(${f.params.map(shown).join(', ')})`] : []),
        ...f.blocks.flatMap((b) => [b.name + ':', ...[...b.ins, b.end].map((x) => '  ' + say(x))]),
      ].join('\n'),
    )
    .join('\n')
export const count = (f: Fn) => f.blocks.reduce((n, b) => n + b.ins.length, 0)

// ——— Which values does a step read, and which name does it write?
export const reads = (x: Ins | End): Value[] => {
  switch (x.op) {
    case 'copy':
      return [x.a]
    case 'pair':
      return [x.a, x.b]
    case 'list':
      return x.items
    case 'load':
      return [x.list, x.a]
    case 'store':
      return [x.list, x.a, x.b]
    case 'call':
      return x.args
    case 'phi':
      return Object.values(x.from)
    case 'if':
      return [x.a]
    case 'back':
      return x.a === undefined ? [] : [x.a]
    case 'go':
      return []
  }
}
export const isName = (v: Value): v is string => typeof v === 'string' && v[0] !== '"'
export const names = (x: Ins | End) => reads(x).filter(isName)
export const writes = (x: Ins | End) => ('to' in x ? x.to : undefined)
// The same step with other values in it
export function swap<T extends Ins | End>(x: T, f: (v: Value) => Value): T {
  const n = (v: string) => f(v) as string
  const y = x as Ins | End
  switch (y.op) {
    case 'copy':
      return { ...y, a: f(y.a) } as T
    case 'pair':
      return { ...y, a: f(y.a), b: f(y.b) } as T
    case 'list':
      return { ...y, items: y.items.map(f) } as T
    case 'load':
      return { ...y, list: n(y.list), a: f(y.a) } as T
    case 'store':
      return { ...y, list: n(y.list), a: f(y.a), b: f(y.b) } as T
    case 'call':
      return { ...y, args: y.args.map(f) } as T
    case 'phi':
      return { ...y, from: Object.fromEntries(Object.entries(y.from).map(([b, v]) => [b, f(v)])) } as T
    case 'if':
      return { ...y, a: f(y.a) } as T
    case 'back':
      return y.a === undefined ? x : ({ ...y, a: f(y.a) } as T)
    case 'go':
      return x
  }
}
export const next = (b: Block) =>
  b.end.op === 'go' ? [b.end.go] : b.end.op === 'if' ? [...new Set([b.end.yes, b.end.no])] : []

// ——— From the tree to the draft
export function draft(tree: Tree, info: Checked): Draft {
  const taken = new Set([...info.things.map((t) => t.key), ...tree.tokens.map((t) => t.text)])
  const letter = ['t', 'u', 'v', 'w', 'tmp'].find((c) => ![...taken].some((k) => k.match(`^${c}\\d+$`)))!
  const out: Draft = []
  const build = (name: string, params: string[], body: Stmt[]) => {
    const blocks: Block[] = []
    let temps = 0,
      line = 1
    const fresh = () => letter + ++temps
    const start = (b: Block) => {
      blocks.push(b)
      here = b
      return b
    }
    // A block without a name yet. Blocks get their numbers in the order in which they’re written.
    const make = (): Block => ({ name: '', ins: [], end: { op: 'back', line: 0 } })
    let here = make()
    start(here)
    const put = (x: Step) => {
      here.ins.push({ ...x, line })
    }
    const ends = new Map<Block, { op: 'go' | 'if'; a?: Value; to: Block[]; line: number }>()
    const go = (b: Block) => {
      if (!closed(here)) ends.set(here, { op: 'go', to: [b], line })
    }
    const closed = (b: Block) => ends.has(b) || b.end.line > 0
    const value = (e: Expr): Value => {
      switch (e.is) {
        case 'number':
          return e.value
        case 'bool':
          return +e.value
        case 'text':
          return '"' + e.value
        case 'name':
          return info.means.get(e.id)!.key
        case 'list': {
          const items = e.items.map(value),
            to = fresh()
          put({ op: 'list', to, items })
          return to
        }
        case 'pick': {
          const list = value(e.list) as string,
            a = value(e.index),
            to = fresh()
          put({ op: 'load', to, list, a })
          return to
        }
        case 'single': {
          const a = value(e.inner)
          if (typeof a === 'number') return e.op === '-' ? -a | 0 : +!a
          const to = fresh()
          put(
            e.op === '-'
              ? { op: 'pair', to, sign: '-', a: 0, b: a }
              : { op: 'pair', to, sign: '==', a, b: 0 },
          )
          return to
        }
        case 'pair': {
          if (e.op === '&&' || e.op === '||') {
            // The right side only runs if the left side hasn’t decided yet.
            const to = fresh(),
              more = make(),
              done = make(),
              a = value(e.left)
            put({ op: 'copy', to, a })
            ends.set(here, { op: 'if', a: to, to: e.op === '&&' ? [more, done] : [done, more], line })
            start(more)
            put({ op: 'copy', to, a: value(e.right) })
            go(done)
            start(done)
            return to
          }
          const a = value(e.left),
            b = value(e.right),
            to = fresh()
          put({ op: 'pair', to, sign: e.op, a, b })
          return to
        }
        case 'call': {
          const args = e.args.map(value)
          const none = (info.fns.get(e.name)?.back ?? 'none') === 'none' && e.name !== 'size',
            to = none ? undefined : fresh()
          const kind = e.name === 'show' ? info.types.get(e.args[0].id) : undefined
          put({ op: 'call', ...(to && { to }), name: e.name, args, ...(kind && { kind }) })
          return to ?? 0
        }
      }
    }
    // A condition jumps right away. It doesn’t have to become a value first.
    const test = (e: Expr, yes: Block, no: Block): void => {
      if (e.is === 'single' && e.op === '!') return test(e.inner, no, yes)
      if (e.is === 'pair' && (e.op === '&&' || e.op === '||')) {
        const more = make()
        if (e.op === '&&') test(e.left, more, no)
        else test(e.left, yes, more)
        start(more)
        return test(e.right, yes, no)
      }
      const a = value(e)
      ends.set(here, { op: 'if', a, to: [yes, no], line })
    }
    // Writes straight into a name instead of a temporary one
    const into = (to: string, e: Expr) => {
      const v = value(e),
        last = here.ins.at(-1)
      if (isName(v) && last && 'to' in last && last.to === v && v.match(`^${letter}\\d+$`)) {
        last.to = to
        // The temporary name was never needed.
        if (v === letter + temps) temps--
      } else put({ op: 'copy', to, a: v })
    }
    const walk = (list: Stmt[]) => {
      for (const s of list) {
        line = s.line
        if (closed(here)) start(make())
        switch (s.is) {
          case 'let':
            into(info.means.get(s.id)!.key, s.value)
            break
          case 'set': {
            const to = info.means.get(s.id)!.key
            if (s.index) {
              const a = value(s.index)
              put({ op: 'store', list: to, a, b: value(s.value) })
            } else into(to, s.value)
            break
          }
          case 'do':
            value(s.value)
            break
          case 'if': {
            const yes = make(),
              no = s.other ? make() : undefined,
              after = make()
            test(s.test, yes, no ?? after)
            start(yes)
            walk(s.then)
            go(after)
            if (no) {
              start(no)
              walk(s.other!)
              go(after)
            }
            start(after)
            break
          }
          case 'while': {
            const head = make(),
              inside = make(),
              after = make()
            go(head)
            start(head)
            test(s.test, inside, after)
            start(inside)
            walk(s.body)
            line = s.line
            go(head)
            start(after)
            break
          }
          case 'repeat': {
            let rounds = 'left'
            for (let i = 2; taken.has(rounds); i++) rounds = 'left' + i
            taken.add(rounds)
            const head = make(),
              inside = make(),
              after = make(),
              check = fresh()
            into(rounds, s.times)
            go(head)
            start(head)
            put({ op: 'pair', to: check, sign: '>', a: rounds, b: 0 })
            ends.set(here, { op: 'if', a: check, to: [inside, after], line })
            start(inside)
            walk(s.body)
            line = s.line
            if (!closed(here)) put({ op: 'pair', to: rounds, sign: '-', a: rounds, b: 1 })
            go(head)
            start(after)
            break
          }
          case 'return':
            here.end = { op: 'back', line, ...(s.value && { a: value(s.value) }) }
            break
          case 'fn':
            break
        }
      }
    }
    const back = (x: End) => (here.end = x)
    walk(body)
    if (!closed(here)) back({ op: 'back', line })
    // Only blocks that can be reached stay. Empty ones in the middle are skipped.
    const skip = (b: Block, seen = new Set<Block>()): Block => {
      const e = ends.get(b)
      if (b.ins.length || e?.op !== 'go' || seen.has(b)) return b
      return skip(e.to[0], seen.add(b))
    }
    const first = blocks[0],
      reached = new Set<Block>(),
      visit = (b: Block) => {
        if (reached.has(b)) return
        reached.add(b)
        const e = ends.get(b)
        if (e) (e.to = e.to.map((x) => skip(x))).forEach(visit)
      }
    visit(first)
    const kept = blocks.filter((b) => reached.has(b))
    kept.forEach((b, i) => (b.name = 'B' + i))
    for (const b of kept) {
      const e = ends.get(b)
      if (e)
        b.end =
          e.op === 'if' && e.to[0] !== e.to[1]
            ? { op: 'if', a: e.a!, yes: e.to[0].name, no: e.to[1].name, line: e.line }
            : { op: 'go', go: e.to[0].name, line: e.line }
    }
    out.push({ name, params, blocks: kept })
  }
  build(
    'main',
    [],
    tree.body.filter((s) => s.is !== 'fn'),
  )
  for (const s of tree.body)
    if (s.is === 'fn')
      build(
        s.name,
        s.params.map((p) => info.things.find((t) => t.at === p.at)!.key),
        s.body,
      )
  return out
}
// ——— What happens when the program runs
export type Did = { flash: number } | { dark: number } | { show: string } | { error: string }
export class Trap extends Error {}
export const trouble = {
  zero: 'Can’t divide by zero',
  place: (i: number, n: number) => `There’s no place ${i} in a list of ${n}`,
  long: 'Stopped, because the program doesn’t seem to end',
  deep: 'Too many calls inside each other',
}
export function work(sign: string, a: number, b: number): number {
  switch (sign) {
    case '+':
      return (a + b) | 0
    case '-':
      return (a - b) | 0
    case '*':
      return Math.imul(a, b)
    case '/':
      if (!b) throw new Trap(trouble.zero)
      return (a / b) | 0
    case '%':
      if (!b) throw new Trap(trouble.zero)
      return (a % b) | 0
    case '<<':
      return a << b
    case '>>':
      return a >> b
    case '&':
      return a & b
    case '<':
      return +(a < b)
    case '<=':
      return +(a <= b)
    case '>':
      return +(a > b)
    case '>=':
      return +(a >= b)
    case '==':
      return +(a === b)
    case '!=':
      return +(a !== b)
  }
  throw new Trap('Unknown sign ' + sign)
}
export const written = (v: unknown, kind?: Type): string =>
  kind === 'bool'
    ? v
      ? 'true'
      : 'false'
    : Array.isArray(v)
      ? `[${v.join(', ')}]`
      : typeof v === 'string'
        ? v.replace(/^"/, '')
        : String(v)
export type Trail = { fn: string; block: string; at: number; line: number }
// Runs the draft itself, step by step.
export function play(d: Draft, most = 200_000, trail?: Trail[]) {
  const did: Did[] = []
  let steps = 0
  type Cell = number | string | number[]
  const call = (f: Fn, args: Cell[], depth: number): Cell | undefined => {
    if (depth > 60) throw new Trap(trouble.deep)
    const env = new Map<string, Cell>(f.params.map((p, i) => [p, args[i]])),
      by = new Map(f.blocks.map((b) => [b.name, b]))
    const get = (v: Value): Cell => (isName(v) ? env.get(v)! : v),
      num = (v: Value) => get(v) as number,
      list = (v: string) => env.get(v) as number[]
    let b = f.blocks[0],
      from = ''
    for (;;) {
      const phis = b.ins.filter((x) => x.op === 'phi').map((x) => [x.to, get(x.from[from])] as const)
      phis.forEach(([to, v]) => env.set(to, v))
      for (const [at, x] of b.ins.entries()) {
        if (x.op === 'phi') continue
        if (++steps > most) throw new Trap(trouble.long)
        if (trail && trail.length < 2000) trail.push({ fn: f.name, block: b.name, at, line: x.line })
        switch (x.op) {
          case 'copy':
            env.set(x.to, get(x.a))
            break
          case 'pair': {
            const [p, q] = [get(x.a), get(x.b)]
            env.set(
              x.to,
              typeof p === 'number' && typeof q === 'number'
                ? work(x.sign, p, q)
                : +((p === q) === (x.sign === '==')),
            )
            break
          }
          case 'list':
            env.set(x.to, x.items.map(num))
            break
          case 'load':
          case 'store': {
            const l = list(x.list),
              i = num(x.a)
            if (i < 0 || i >= l.length) throw new Trap(trouble.place(i, l.length))
            if (x.op === 'load') env.set(x.to, l[i])
            else l[i] = num(x.b)
            break
          }
          case 'call': {
            if (x.name === 'flash') did.push({ flash: num(x.args[0]) })
            else if (x.name === 'dark') did.push({ dark: num(x.args[0]) })
            else if (x.name === 'show') did.push({ show: written(get(x.args[0]), x.kind) })
            else if (x.name === 'size') env.set(x.to!, (get(x.args[0]) as number[]).length)
            else {
              const v = call(
                d.find((g) => g.name === x.name)!,
                x.args.map(get),
                depth + 1,
              )
              if (x.to) env.set(x.to, v ?? 0)
            }
            break
          }
        }
      }
      if (++steps > most) throw new Trap(trouble.long)
      if (trail && trail.length < 2000)
        trail.push({ fn: f.name, block: b.name, at: b.ins.length, line: b.end.line })
      if (b.end.op === 'back') return b.end.a === undefined ? undefined : get(b.end.a)
      from = b.name
      b = by.get(b.end.op === 'go' ? b.end.go : num(b.end.a) ? b.end.yes : b.end.no)!
    }
  }
  try {
    call(d[0], [], 0)
  } catch (e) {
    if (!(e instanceof Trap)) throw e
    did.push({ error: e.message })
  }
  return { did, steps }
}
