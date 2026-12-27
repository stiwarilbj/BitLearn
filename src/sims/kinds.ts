import type { Knot } from '../read/plan.ts'
import { check } from '../run/minnow/check.ts'
import { written, type Did } from '../run/minnow/draft.ts'
import { ends } from '../run/minnow/check.ts'
import { parse, twig, type Expr, type Stmt, type Type } from '../run/minnow/tree.ts'

// ——— A program without a compiler in front of it: what happens when the types don’t fit?
export type Value = number | boolean | string | number[] | null
export type Manner = 'strict' | 'loose'
export const kindOf = (v: Value | undefined): string =>
  v === null || v === undefined
    ? 'nothing'
    : typeof v === 'number'
      ? 'int'
      : typeof v === 'boolean'
        ? 'bool'
        : typeof v === 'string'
          ? 'text'
          : 'list'
const spell = (v: Value) => (typeof v === 'string' ? `"${v}"` : v === null ? 'nothing' : String(v))
class Halt extends Error {}
class Out {
  v?: Value
  constructor(v?: Value) {
    this.v = v
  }
}
export type Ran = { did: Did[]; error?: string; odd: string[] }
export function dare(
  code: string,
  how: Manner,
  start: Record<string, Value> = {},
  ask: Record<string, () => Value> = {},
): Ran {
  const tree = parse(code),
    did: Did[] = [],
    odd: string[] = []
  let steps = 0
  const top = new Map<string, Value>(Object.entries(start))
  type Room = Map<string, Value>[]
  const home = (r: Room, name: string) => [...r].reverse().find((m) => m.has(name))
  const act = (op: string, a: Value, b: Value): Value => {
    const [x, y] = [kindOf(a), kindOf(b)]
    const fits =
      op === '==' || op === '!='
        ? x === y || x === 'nothing' || y === 'nothing'
        : op === '+'
          ? x === y && (x === 'int' || x === 'text')
          : x === 'int' && y === 'int'
    if (!fits && how === 'strict')
      throw new Halt(op === '==' || op === '!=' ? '' : `${op} doesn’t work with ${x} and ${y}`)
    const p = a as number,
      q = b as number
    const v =
      op === '+'
        ? p + q
        : op === '-'
          ? p - q
          : op === '*'
            ? p * q
            : op === '/'
              ? Math.trunc(p / q)
              : op === '%'
                ? p % q
                : op === '<'
                  ? p < q
                  : op === '>'
                    ? p > q
                    : op === '<='
                      ? p <= q
                      : op === '>='
                        ? p >= q
                        : // Loose, like == in JavaScript
                          op === '=='
                          ? // eslint-disable-next-line eqeqeq
                            (a as unknown) == b
                          : // eslint-disable-next-line eqeqeq
                            (a as unknown) != b
    if (!fits) odd.push(`${spell(a)} ${op} ${spell(b)} is ${spell(v as Value)}`)
    return v as Value
  }
  const lamp = (name: 'flash' | 'dark', v: Value) => {
    if (kindOf(v) === 'int')
      return did.push(name === 'flash' ? { flash: v as number } : { dark: v as number })
    if (how === 'strict') throw new Halt(`${name} needs an int, and it got ${kindOf(v)}`)
    odd.push(`${name}(${spell(v)}) does nothing useful`)
    const n = Number(v) || 0
    if (n > 0) did.push(name === 'flash' ? { flash: n } : { dark: n })
  }
  const val = (e: Expr, r: Room, deep: number): Value => {
    if (++steps > 4000) throw new Halt('It never stops')
    const v = (x: Expr) => val(x, r, deep)
    switch (e.is) {
      case 'number':
      case 'bool':
      case 'text':
        return e.value
      case 'name': {
        if (e.name === 'nothing') return null
        const m = home(r, e.name)
        if (!m) throw new Halt(`Nothing here is called ${e.name}`)
        return m.get(e.name)!
      }
      case 'list':
        return e.items.map(v) as number[]
      case 'pick': {
        const l = v(e.list),
          i = v(e.index)
        if (!Array.isArray(l) || typeof i !== 'number' || !(i in l)) {
          if (how === 'strict') throw new Halt('There’s nothing at this place')
          odd.push('a place that doesn’t exist gives nothing')
          return null
        }
        return l[i]
      }
      case 'single':
        return e.op === '!' ? !v(e.inner) : act('-', 0, v(e.inner))
      case 'pair': {
        if (e.op === '&&') {
          const a = v(e.left)
          return a ? v(e.right) : a
        }
        if (e.op === '||') {
          const a = v(e.left)
          return a ? a : v(e.right)
        }
        return act(e.op, v(e.left), v(e.right))
      }
      case 'call': {
        const args = e.args.map(v)
        if (ask[e.name]) return ask[e.name]()
        if (e.name === 'flash' || e.name === 'dark') {
          lamp(e.name, args[0] ?? null)
          return null
        }
        if (e.name === 'show') {
          did.push({
            show: typeof args[0] === 'boolean' ? String(args[0]) : written(args[0] as number, undefined),
          })
          return null
        }
        if (e.name === 'size') {
          if (Array.isArray(args[0]) || typeof args[0] === 'string') return args[0].length
          if (how === 'strict') throw new Halt(`${kindOf(args[0])} has no size`)
          odd.push(`the size of ${spell(args[0])} is nothing`)
          return null
        }
        const f = tree.body.find((s) => s.is === 'fn' && s.name === e.name)
        if (f?.is !== 'fn') throw new Halt(`There’s no function called ${e.name}`)
        if (deep > 40) throw new Halt('It calls itself forever')
        if (args.length !== f.params.length) {
          if (how === 'strict')
            throw new Halt(`${e.name} takes ${f.params.length} values, not ${args.length}`)
          odd.push(`${e.name} got ${args.length} values in place of ${f.params.length}`)
        }
        const room = new Map<string, Value>(f.params.map((p, i) => [p.name, args[i] ?? null]))
        const out = walk(f.body, [room], deep + 1)
        return out?.v === undefined ? null : out.v
      }
    }
  }
  const walk = (list: Stmt[], r: Room, deep: number): Out | undefined => {
    for (const s of list) {
      if (++steps > 4000) throw new Halt('It never stops')
      const v = (x: Expr) => val(x, r, deep),
        inner = (l: Stmt[]) => walk(l, [...r, new Map()], deep)
      switch (s.is) {
        case 'fn':
          break
        case 'let':
          r[r.length - 1].set(s.name, v(s.value))
          break
        case 'set': {
          const m = home(r, s.name)
          if (!m) throw new Halt(`Nothing here is called ${s.name}`)
          if (s.index) (m.get(s.name) as number[])[v(s.index) as number] = v(s.value) as number
          else m.set(s.name, v(s.value))
          break
        }
        case 'do':
          v(s.value)
          break
        case 'if': {
          const b = v(s.test) ? inner(s.then) : s.other && inner(s.other)
          if (b) return b
          break
        }
        case 'while':
          while (v(s.test)) {
            const b = inner(s.body)
            if (b) return b
          }
          break
        case 'repeat':
          for (let i = v(s.times) as number; i > 0; i--) {
            const b = inner(s.body)
            if (b) return b
          }
          break
        case 'return':
          return new Out(s.value && v(s.value))
      }
    }
  }
  if (tree.troubles.length) return { did, odd, error: tree.troubles[0].say }
  try {
    walk(tree.body, [top], 0)
  } catch (e) {
    if (!(e instanceof Halt)) throw e
    return { did, odd, error: e.message || 'Two kinds that are never the same' }
  }
  return { did, odd }
}

// ——— Before it runs, or while it runs?
export const fogs = [2, 5, 3, 1, 6, 4, 8, 2, 9, 3]
export const nightText = `if fog > 7 {
  flash("long")
} else {
  flash(fog)
}`
export function nights(code: string, n: number) {
  const front = check(parse('let fog = 0\n' + code)),
    bad = parse(code).troubles[0]?.say,
    trouble = front.troubles[0],
    rows = fogs.slice(0, n).map((fog) => ({
      fog,
      strict: dare(code, 'strict', { fog }),
      loose: dare(code, 'loose', { fog }),
    }))
  return { bad, before: trouble && { say: trouble.say, line: trouble.line - 1 }, rows }
}

// ——— Types climb up the tree
export const around = 'let fog = 3\nlet windy = true\nlet boat = "Ada"\nlet gaps = [1, 2, 1]\n'
export const aroundNames = [
  ['fog', 'int'],
  ['windy', 'bool'],
  ['boat', 'text'],
  ['gaps', 'list'],
] as const
export type Climbed = {
  tree: Knot
  order: Knot[]
  types: Map<number, Type>
  names: string[]
  trouble?: { say: string; id: number }
}
export function climb(text: string): Climbed | string {
  const code = around + 'show(' + text + ')',
    tree = parse(code)
  if (tree.troubles.length) return tree.troubles[0].say
  const last = tree.body[tree.body.length - 1]
  if (tree.body.length !== 5 || last.is !== 'do' || last.value.is !== 'call')
    return 'That’s more than one value'
  const e = last.value.args[0]
  if (!e || last.value.args.length !== 1) return 'Write one value'
  const info = check(tree),
    knot = twig(e) as Knot
  const order: Knot[] = [],
    go = (k: Knot) => {
      k.kids.forEach(go)
      order.push(k)
    }
  go(knot)
  const t = info.troubles[0]
  return {
    tree: knot,
    order,
    types: info.types,
    names: aroundNames.map(([n]) => n).filter((n) => order.some((k) => k.name === n)),
    // The smallest part that contains the mistake’s place is the one to mark.
    trouble: t && { say: `${t.say}. ${t.hint ?? ''}`.trim(), id: nearestTo(e, t.at, t.till) },
  }
}
function nearestTo(e: Expr, at: number, till: number): number {
  const kids: Expr[] =
    e.is === 'pair'
      ? [e.left, e.right]
      : e.is === 'single'
        ? [e.inner]
        : e.is === 'call'
          ? e.args
          : e.is === 'pick'
            ? [e.list, e.index]
            : e.is === 'list'
              ? e.items
              : []
  const k = kids.find((x) => x.at <= at && till <= x.till)
  return k ? nearestTo(k, at, till) : e.id
}

// ——— You don’t have to say it: collect clues
export type Clue = { say: string; line: number; a: number; b: number }
export type Guess = {
  names: string[]
  gives: number
  clues: Clue[]
  // What each number stands for: a letter for an unknown, or a type
  after: (n: number) => { of: (i: number) => string; clash?: string }
  params: number
}
export const guessText = `fn mix(a, b, c) {
  if a {
    return b + 1
  }
  return size(c)
}`
const fixed: Type[] = ['int', 'bool', 'text', 'list', 'none']
export function guess(code: string): Guess | string {
  const tree = parse(code)
  if (tree.troubles.length) return `Line ${tree.troubles[0].line}: ${tree.troubles[0].say}.`
  const f = tree.body[0]
  if (tree.body.length !== 1 || f.is !== 'fn') return 'Write exactly one function.'
  const clues: Clue[] = [],
    names: string[] = [],
    slot = new Map<string, number>()
  // 0–4 are the five types, and everything after them is unknown.
  let next = fixed.length
  const type = (t: Type) => fixed.indexOf(t),
    fresh = () => next++
  const add = (n: string) => {
    slot.set(n, fresh())
    names.push(n)
  }
  f.params.forEach((p) => add(p.name))
  const gives = fresh()
  const word = (e: Expr) => code.slice(e.at, e.till)
  const clue = (line: number, a: number, b: number, say: string) => {
    if (a !== b) clues.push({ line, a, b, say })
  }
  const a_ = (t: Type) => (t === 'int' ? 'an int' : 'a ' + t)
  const want = (e: Expr, t: Type, why: string) =>
    clue(e.line, expr(e), type(t), `${word(e)} ${why}, so it’s ${a_(t)}`)
  const plain = (e: Expr) => e.is === 'number' || e.is === 'text' || e.is === 'bool'
  const need = (e: Expr, t: Type, why: string) => {
    const x = expr(e)
    if (!(plain(e) && x === type(t))) clue(e.line, x, type(t), `${word(e)} ${why}, so it’s ${a_(t)}`)
  }
  const expr = (e: Expr): number => {
    switch (e.is) {
      case 'number':
        return type('int')
      case 'text':
        return type('text')
      case 'bool':
        return type('bool')
      case 'name':
        if (!slot.has(e.name)) add(e.name)
        return slot.get(e.name)!
      case 'list':
        e.items.forEach((x) => need(x, 'int', 'stands in a list'))
        return type('list')
      case 'pick':
        need(e.list, 'list', 'has a place in brackets behind it')
        need(e.index, 'int', 'is a place in a list')
        return type('int')
      case 'single':
        need(e.inner, e.op === '!' ? 'bool' : 'int', `stands behind ${e.op}`)
        return type(e.op === '!' ? 'bool' : 'int')
      case 'pair': {
        if (e.op === '&&' || e.op === '||') {
          need(e.left, 'bool', `stands next to ${e.op}`)
          need(e.right, 'bool', `stands next to ${e.op}`)
          return type('bool')
        }
        if (e.op === '==' || e.op === '!=') {
          const [a, b] = [expr(e.left), expr(e.right)]
          clue(
            e.line,
            a,
            b,
            `${word(e.left)} is compared with ${word(e.right)}, so both are the same kind`,
          )
          return type('bool')
        }
        need(e.left, 'int', `is used with ${e.op}`)
        need(e.right, 'int', `is used with ${e.op}`)
        return type(/[<>]/.test(e.op) ? 'bool' : 'int')
      }
      case 'call':
        if (e.name === 'size') {
          if (e.args[0]) need(e.args[0], 'list', 'has a size')
          return type('int')
        }
        if (e.name === 'flash' || e.name === 'dark') {
          if (e.args[0]) need(e.args[0], 'int', `is given to ${e.name}`)
          return type('none')
        }
        if (e.name === f.name) {
          e.args.forEach((x, i) => {
            const p = f.params[i]
            if (p) clue(x.line, expr(x), slot.get(p.name)!, `${word(x)} is given to ${p.name}`)
          })
          return gives
        }
        e.args.forEach(expr)
        return e.name === 'show' ? type('none') : fresh()
    }
  }
  const walk = (list: Stmt[]) => {
    for (const s of list)
      switch (s.is) {
        case 'let': {
          const v = expr(s.value)
          if (!slot.has(s.name)) add(s.name)
          clue(s.line, slot.get(s.name)!, v, `${s.name} gets its value from ${word(s.value)}`)
          break
        }
        case 'set': {
          const v = expr(s.value)
          if (!slot.has(s.name)) add(s.name)
          clue(s.line, slot.get(s.name)!, v, `${s.name} gets a new value from ${word(s.value)}`)
          break
        }
        case 'if':
          need(s.test, 'bool', 'stands behind if')
          walk(s.then)
          if (s.other) walk(s.other)
          break
        case 'while':
          need(s.test, 'bool', 'stands behind while')
          walk(s.body)
          break
        case 'repeat':
          need(s.times, 'int', 'says how often')
          walk(s.body)
          break
        case 'return':
          clue(
            s.line,
            gives,
            s.value ? expr(s.value) : type('none'),
            s.value ? `${f.name} gives back ${word(s.value)}` : `${f.name} gives back nothing`,
          )
          break
        case 'do':
          expr(s.value)
      }
  }
  void want
  walk(f.body)
  if (!clues.some((c) => c.a === gives || c.b === gives))
    clues.push({
      line: f.line,
      a: gives,
      b: type('none'),
      say: `${f.name} has no return, so it gives nothing back`,
    })
  const total = next
  return {
    names,
    gives,
    clues,
    params: f.params.length,
    after(n) {
      const up = Array.from({ length: total }, (_, i) => i),
        root = (i: number): number => (up[i] === i ? i : root(up[i]))
      let clash: string | undefined
      for (const c of clues.slice(0, n)) {
        const [a, b] = [root(c.a), root(c.b)].sort((x, y) => x - y)
        if (a === b) continue
        if (b < fixed.length) {
          clash ??= `${c.say}. But it was ${a_(fixed[root(c.a)])} before`
          continue
        }
        up[b] = a
      }
      return {
        clash,
        of: (i) => {
          const at = i < 0 ? root(gives) : root(slot.get(names[i])!)
          if (at < fixed.length) return fixed[at]
          const same = names.filter((m) => root(slot.get(m)!) === at)
          return same.length > 1 && names[i] !== same[0] ? `like ${same[0]}` : '?'
        },
      }
    },
  }
}

// ——— Solve for the question mark
export type T = { k: 'var'; n: number } | { k: 'int' } | { k: 'bool' } | { k: 'fn'; a: T; b: T }
export type Lam =
  | { is: 'name'; name: string }
  | { is: 'int'; n: number }
  | { is: 'bool'; v: boolean }
  | { is: 'fn'; name: string; body: Lam }
  | { is: 'call'; f: Lam; x: Lam }
  | { is: 'plus'; a: Lam; b: Lam }
export function readLam(text: string): Lam | string {
  const words = text.match(/=>|[a-z]\w*|\d+|\S/gi) ?? []
  let i = 0,
    deep = 0
  const fail = (s: string) => {
    throw new Halt(s)
  }
  const whole = (): Lam => {
    if (++deep > 60) fail('That’s too deep')
    if (/^[a-z]/i.test(words[i] ?? '') && words[i + 1] === '=>') {
      const name = words[i]
      i += 2
      return { is: 'fn', name, body: whole() }
    }
    let a = calls()
    while (words[i] === '+') {
      i++
      a = { is: 'plus', a, b: calls() }
    }
    return a
  }
  const calls = (): Lam => {
    let f = atom()
    while (words[i] === '(') {
      i++
      const x = whole()
      if (words[i] !== ')') fail('A ) is missing')
      i++
      f = { is: 'call', f, x }
    }
    return f
  }
  const atom = (): Lam => {
    const w = words[i++]
    if (w === '(') {
      const x = whole()
      if (words[i] !== ')') fail('A ) is missing')
      i++
      return x
    }
    if (/^\d/.test(w ?? '')) return { is: 'int', n: +w }
    if (w === 'true' || w === 'false') return { is: 'bool', v: w === 'true' }
    if (/^[a-z]/i.test(w ?? '')) return { is: 'name', name: w }
    return fail(w ? `“${w}” doesn’t fit here` : 'Something is missing at the end')
  }
  try {
    const l = whole()
    if (i < words.length) return `“${words[i]}” doesn’t fit here`
    return l
  } catch (e) {
    if (e instanceof Halt) return e.message
    throw e
  }
}
export type Eq = { a: T; b: T; why: string }
export type Solving = {
  eqs: Eq[]
  known: [number, T][]
  top: T
  end?: 'clash' | 'endless'
  at?: Eq
  steps: number
}
const letters = 'abcdefghijklmnopqrstuvwxyz'
export const showT = (t: T, inner = false): string =>
  t.k === 'var'
    ? (letters[t.n] ?? '?' + t.n)
    : t.k === 'fn'
      ? inner
        ? `(${showT(t.a, true)} → ${showT(t.b)})`
        : `${showT(t.a, true)} → ${showT(t.b)}`
      : t.k
export const showLam = (l: Lam): string =>
  l.is === 'name'
    ? l.name
    : l.is === 'int'
      ? String(l.n)
      : l.is === 'bool'
        ? String(l.v)
        : l.is === 'fn'
          ? `${l.name} => ${showLam(l.body)}`
          : l.is === 'plus'
            ? `${showLam(l.a)} + ${showLam(l.b)}`
            : `${l.f.is === 'fn' ? `(${showLam(l.f)})` : showLam(l.f)}(${showLam(l.x)})`
export function equations(l: Lam): Solving | string {
  const eqs: Eq[] = []
  let n = 0
  const fresh = (): T => ({ k: 'var', n: n++ })
  const go = (x: Lam, env: Map<string, T>): T => {
    switch (x.is) {
      case 'int':
        return { k: 'int' }
      case 'bool':
        return { k: 'bool' }
      case 'name': {
        const t = env.get(x.name)
        if (!t) throw new Halt(`Nobody has made a ${x.name}`)
        return t
      }
      case 'fn': {
        const a = fresh()
        return { k: 'fn', a, b: go(x.body, new Map([...env, [x.name, a]])) }
      }
      case 'plus': {
        for (const y of [x.a, x.b]) {
          const t = go(y, env)
          if (t.k !== 'int') eqs.push({ a: t, b: { k: 'int' }, why: `${showLam(y)} is added` })
        }
        return { k: 'int' }
      }
      case 'call': {
        const f = go(x.f, env),
          a = go(x.x, env),
          b = fresh()
        eqs.push({ a: f, b: { k: 'fn', a, b }, why: `${showLam(x.f)} is called with ${showLam(x.x)}` })
        return b
      }
    }
  }
  try {
    const top = go(l, new Map())
    return { eqs, known: [], top, steps: 0 }
  } catch (e) {
    if (e instanceof Halt) return e.message
    throw e
  }
}
const put = (t: T, n: number, by: T): T =>
  t.k === 'var'
    ? t.n === n
      ? by
      : t
    : t.k === 'fn'
      ? { k: 'fn', a: put(t.a, n, by), b: put(t.b, n, by) }
      : t
const inside = (t: T, n: number): boolean =>
  t.k === 'var' ? t.n === n : t.k === 'fn' && (inside(t.a, n) || inside(t.b, n))
const alike = (a: T, b: T) => showT(a) === showT(b)
export function solveOne(s: Solving, i: number): Solving {
  const e = s.eqs[i],
    rest = s.eqs.filter((_, j) => j !== i),
    steps = s.steps + 1
  if (alike(e.a, e.b)) return { ...s, eqs: rest, steps }
  const v = e.a.k === 'var' ? e.a : e.b.k === 'var' ? e.b : undefined
  if (v) {
    const by = v === e.a ? e.b : e.a
    if (inside(by, v.n)) return { ...s, end: 'endless', at: e, steps }
    const on = (t: T) => put(t, v.n, by)
    return {
      eqs: rest.map((x) => ({ ...x, a: on(x.a), b: on(x.b) })),
      known: [...s.known.map(([n, t]) => [n, on(t)] as [number, T]), [v.n, by]],
      top: on(s.top),
      steps,
    }
  }
  if (e.a.k === 'fn' && e.b.k === 'fn')
    return {
      ...s,
      eqs: [
        { a: e.a.a, b: e.b.a, why: 'what goes in' },
        { a: e.a.b, b: e.b.b, why: 'what comes out' },
        ...rest,
      ],
      steps,
    }
  return { ...s, end: 'clash', at: e, steps }
}
// The letters in the order in which they appear, so that the result is easy to read
export function neat(t: T): string {
  const seen: number[] = [],
    go = (x: T): T => {
      if (x.k === 'fn') {
        const a = go(x.a)
        return { k: 'fn', a, b: go(x.b) }
      }
      if (x.k !== 'var') return x
      if (!seen.includes(x.n)) seen.push(x.n)
      return { k: 'var', n: seen.indexOf(x.n) }
    }
  return showT(go(t))
}
export function solveAll(text: string): Solving | string {
  const l = readLam(text)
  if (typeof l === 'string') return l
  let s = equations(l)
  if (typeof s === 'string') return s
  while (s.eqs.length && !s.end && s.steps < 200) s = solveOne(s, 0)
  return s
}

// ——— One box for everything, or a copy for each type
export const goods = [
  { name: 'int', direct: true },
  { name: 'bool', direct: true },
  { name: 'real', direct: true },
  { name: 'text', direct: false },
  { name: 'list', direct: false },
]
export type Plan = 'copies' | 'boxes' | 'mixed'
export const plans: { key: Plan; name: string; like: string }[] = [
  { key: 'copies', name: 'A copy for each type', like: 'C++ and Rust' },
  { key: 'boxes', name: 'One for all, with boxes', like: 'Java' },
  { key: 'mixed', name: 'One for all pointers, copies for the rest', like: 'C#' },
]
// Bytes of machine code, and nanoseconds for one call on average
export function plan(p: Plan, used: string[], fns: number) {
  const list = goods.filter((g) => used.includes(g.name)),
    direct = list.filter((g) => g.direct).length,
    versions = p === 'copies' ? list.length : p === 'boxes' ? 1 : direct + +(direct < list.length)
  const each = (d: boolean) => (p === 'copies' ? 1 : p === 'boxes' ? (d ? 12 : 1.5) : d ? 1 : 1.5)
  return {
    versions,
    bytes: versions * fns * 60,
    time: list.length ? list.reduce((s, g) => s + each(g.direct), 0) / list.length : 0,
    code: Array.from({ length: versions }, (_, i) =>
      p === 'boxes' || (p === 'mixed' && i === direct)
        ? 'first(list of anything)'
        : `first(list of ${list[i].name})`,
    ),
  }
}

// ——— A dog is an animal
export const beasts = ['animal', 'dog', 'puppy', 'cat'] as const
export type Beast = (typeof beasts)[number]
const over: Record<Beast, Beast[]> = {
  animal: ['animal'],
  dog: ['dog', 'animal'],
  puppy: ['puppy', 'dog', 'animal'],
  cat: ['cat', 'animal'],
}
export const isA = (a: Beast, b: Beast) => over[a].includes(b)
export type Crate = 'one' | 'read' | 'write' | 'give' | 'take'
export const crates: { key: Crate; name: string; out: boolean; into: boolean }[] = [
  { key: 'one', name: 'a single animal', out: true, into: false },
  { key: 'read', name: 'a list, only for reading', out: true, into: false },
  { key: 'write', name: 'a list you can also add to', out: true, into: true },
  { key: 'take', name: 'a job that takes one', out: false, into: true },
]
const can: Record<Beast, string> = {
  animal: 'eat',
  dog: 'bark',
  puppy: 'chase its own tail',
  cat: 'purr',
}
const an = (b: Beast) => (b === 'animal' ? 'an animal' : 'a ' + b),
  many = (b: Beast) => (b === 'puppy' ? 'puppies' : b + 's')
export function fit(kind: Crate, want: Beast, have: Beast, java = false) {
  const c = crates.find((x) => x.key === kind)!,
    out = c.out ? beasts.find((b) => isA(b, have) && !isA(b, want)) : undefined,
    into = c.into ? beasts.find((b) => isA(b, want) && !isA(b, have)) : undefined,
    safe = !out && !into,
    allowed = safe || (java && kind === 'write' && !out)
  const story = out
    ? `Somebody expects ${an(want)} and gets ${an(out)}. It can’t ${can[want]}.`
    : into
      ? kind === 'take'
        ? `Somebody hands over ${an(into)}. But this job is only for ${an(have)}, and ${an(into)} can’t ${can[have]}.`
        : `Somebody adds ${an(into)}, which is fine for a list of ${many(want)}. But the owner has a list of ${many(have)}, and one of them can’t ${can[have]} now.`
      : want === have
        ? 'Exactly what was asked for.'
        : kind === 'take'
          ? `Somebody hands over ${an(want)}. This job can deal with any ${have}, so that’s fine.`
          : `Whoever wants ${an(want)} is happy with ${an(have)}, too.`
  return { safe, allowed, story, crash: allowed && !safe }
}

// ——— Maybe there’s nothing
export type Known = 'int' | 'nothing' | 'int or nothing' | 'other'
export const boatText = `let boat = radio()
dark(1)
flash(boat)`
export const heard: (number | null)[] = [3, null, 2, null, null, 4, 1, null]
type Env = Map<string, Known>
const join = (a: Env, b: Env): Env =>
  new Map([...a].map(([k, v]) => [k, b.has(k) && b.get(k) !== v ? ('int or nothing' as const) : v]))
export function narrow(code: string) {
  const tree = parse(code),
    troubles: { line: number; say: string }[] = tree.troubles.map((t) => ({ line: t.line, say: t.say })),
    seen: { line: number; env: [string, Known][] }[] = []
  const wrong = (line: number, say: string) => troubles.push({ line, say })
  const note = (line: number, env: Env) =>
    seen.push({ line, env: [...env].filter(([, v]) => v !== 'other') })
  const isNone = (e: Expr) => e.is === 'name' && e.name === 'nothing'
  const type = (e: Expr, env: Env): Known => {
    switch (e.is) {
      case 'number':
        return 'int'
      case 'name':
        if (e.name === 'nothing') return 'nothing'
        if (!env.has(e.name)) wrong(e.line, `Nothing here is called ${e.name}`)
        return env.get(e.name) ?? 'other'
      case 'pair': {
        if (/^(==|!=|&&|\|\|)$/.test(e.op)) {
          if (e.op === '&&' || e.op === '||') {
            const [yes, no] = split(e.left, env)
            type(e.right, e.op === '&&' ? yes : no)
          } else {
            type(e.left, env)
            type(e.right, env)
          }
          return 'other'
        }
        int(e.left, env, e.op)
        int(e.right, env, e.op)
        return /[<>]/.test(e.op) ? 'other' : 'int'
      }
      case 'single':
        if (e.op === '-') int(e.inner, env, '-')
        else type(e.inner, env)
        return e.op === '-' ? 'int' : 'other'
      case 'call':
        if (e.name === 'radio') return 'int or nothing'
        e.args.forEach((a) =>
          e.name === 'flash' || e.name === 'dark' ? int(a, env, e.name) : type(a, env),
        )
        return e.name === 'show' || e.name === 'flash' || e.name === 'dark' ? 'nothing' : 'int'
      default:
        return 'other'
    }
  }
  const int = (e: Expr, env: Env, who: string) => {
    const t = type(e, env)
    if (t === 'int' || t === 'other') return
    wrong(
      e.line,
      t === 'nothing'
        ? `${code.slice(e.at, e.till)} is always nothing here`
        : `${who} needs an int, and ${code.slice(e.at, e.till)} may be nothing`,
    )
  }
  // What do we know if the test is true, and what if it’s false?
  const split = (e: Expr, env: Env): [Env, Env] => {
    if (e.is === 'single' && e.op === '!') {
      const [a, b] = split(e.inner, env)
      return [b, a]
    }
    if (e.is === 'pair' && e.op === '&&') {
      const [a, no1] = split(e.left, env),
        [b, no2] = split(e.right, a)
      return [b, join(no1, no2)]
    }
    if (e.is === 'pair' && e.op === '||') {
      const [yes1, a] = split(e.left, env),
        [yes2, b] = split(e.right, a)
      return [join(yes1, yes2), b]
    }
    type(e, env)
    if (e.is === 'pair' && (e.op === '==' || e.op === '!=')) {
      const x = isNone(e.right) ? e.left : isNone(e.left) ? e.right : undefined
      if (x?.is === 'name' && env.get(x.name) === 'int or nothing') {
        const none = new Map(env).set(x.name, 'nothing'),
          some = new Map(env).set(x.name, 'int')
        return e.op === '==' ? [none, some] : [some, none]
      }
    }
    return [env, env]
  }
  const written = (list: Stmt[]): string[] =>
    list.flatMap((s) =>
      s.is === 'set'
        ? [s.name]
        : s.is === 'if'
          ? [...written(s.then), ...written(s.other ?? [])]
          : s.is === 'while' || s.is === 'repeat'
            ? written(s.body)
            : [],
    )
  const block = (list: Stmt[], env: Env): Env => {
    const own: string[] = []
    let now: Env = new Map(env)
    for (const s of list) {
      switch (s.is) {
        case 'let':
          now = new Map(now).set(s.name, type(s.value, now))
          own.push(s.name)
          break
        case 'set':
          if (!now.has(s.name)) wrong(s.line, `Nothing here is called ${s.name}`)
          now = new Map(now).set(s.name, type(s.value, now))
          break
        case 'if': {
          const [yes, no] = split(s.test, now)
          note(s.line, now)
          const a = block(s.then, yes),
            b = s.other ? block(s.other, no) : no
          now = join(a, b)
          continue
        }
        case 'while': {
          for (const w of written(s.body))
            if (now.get(w) !== 'other') now = new Map(now).set(w, 'int or nothing')
          const [yes, no] = split(s.test, now)
          note(s.line, now)
          block(s.body, yes)
          now = no
          continue
        }
        case 'repeat':
          int(s.times, now, 'repeat')
          for (const w of written(s.body))
            if (now.get(w) !== 'other') now = new Map(now).set(w, 'int or nothing')
          note(s.line, now)
          block(s.body, now)
          continue
        case 'do':
          type(s.value, now)
          break
        default:
          wrong(s.line, 'Keep it simple: no functions here')
      }
      note(s.line, now)
    }
    return new Map([...now].filter(([k]) => !own.includes(k) || env.has(k)))
  }
  if (!tree.troubles.length) block(tree.body, new Map())
  const rows = heard.map((v, i) => {
    let asked = 0
    // Whoever asks twice in one night may get another answer.
    return { v, ...dare(code, 'strict', {}, { radio: () => heard[(i + 3 * asked++) % heard.length] }) }
  })
  return { troubles, seen: seen.sort((a, b) => a.line - b.line), rows }
}

// ——— Rules that let good programs in
export type Rules = {
  plus: 'numbers' | 'same' | 'any'
  test: 'bool' | 'any'
  equal: 'numbers' | 'same' | 'any'
  call: 'kinds' | 'count' | 'any'
  set: 'keeps' | 'never' | 'any'
  back: 'every' | 'last' | 'any'
}
export const loose: Rules = {
  plus: 'any',
  test: 'any',
  equal: 'any',
  call: 'any',
  set: 'any',
  back: 'any',
}
export const wise: Rules = {
  plus: 'same',
  test: 'bool',
  equal: 'same',
  call: 'kinds',
  set: 'keeps',
  back: 'every',
}
export const applicants: { name: string; good: boolean; text: string }[] = [
  { name: 'A warning', good: true, text: 'let what = "Fog"\nshow(what + " ahead")' },
  {
    name: 'Longer and longer',
    good: true,
    text: 'let long = 1\nrepeat 3 {\n  flash(long)\n  dark(1)\n  long = long + 1\n}',
  },
  { name: 'Which boat?', good: true, text: 'let boat = "Ada"\nif boat == "Ada" {\n  flash(3)\n}' },
  {
    name: 'Day or night',
    good: true,
    text: 'fn beam(night: bool) -> int {\n  if night {\n    return 5\n  } else {\n    return 1\n  }\n}\nflash(beam(true))',
  },
  { name: 'Three plus true', good: false, text: 'let fog = 3 + true\nflash(fog)' },
  { name: 'If fog', good: false, text: 'let fog = 0\nif fog {\n  flash(5)\n}\ndark(1)' },
  {
    name: 'Three and “3”',
    good: false,
    text: 'let typed = "3"\nif typed == 3 {\n  flash(5)\n}\ndark(1)',
  },
  { name: 'Two, in letters', good: false, text: 'fn signal(turns) {\n  flash(turns)\n}\nsignal("two")' },
  { name: 'From number to text', good: false, text: 'let fog = 3\nfog = "thick"\nflash(fog)' },
  {
    name: 'Sometimes nothing',
    good: false,
    text: 'fn long(fog) -> int {\n  if fog > 3 {\n    return 5\n  }\n}\nflash(long(1))',
  },
]
export function judge(code: string, r: Rules): string | undefined {
  const tree = parse(code)
  if (tree.troubles.length) return tree.troubles[0].say
  const fns = new Map(tree.body.flatMap((s) => (s.is === 'fn' ? [[s.name, s] as const] : [])))
  let say: string | undefined
  const wrong = (s: string) => {
    say ??= s
  }
  const type = (e: Expr, env: Map<string, Type>): Type => {
    const t = (x: Expr) => type(x, env)
    switch (e.is) {
      case 'number':
        return 'int'
      case 'bool':
        return 'bool'
      case 'text':
        return 'text'
      case 'name':
        return env.get(e.name) ?? '?'
      case 'list':
        return 'list'
      case 'pick':
        return 'int'
      case 'single':
        t(e.inner)
        return e.op === '!' ? 'bool' : 'int'
      case 'pair': {
        const [a, b] = [t(e.left), t(e.right)]
        if (e.op === '+') {
          if (r.plus === 'numbers' && (a !== 'int' || b !== 'int'))
            wrong(`+ is for numbers, not for ${a} and ${b}`)
          if (r.plus === 'same' && a !== b) wrong(`+ needs the same kind twice, not ${a} and ${b}`)
          return a === 'text' || b === 'text' ? 'text' : 'int'
        }
        if (e.op === '==' || e.op === '!=') {
          if (r.equal === 'numbers' && (a !== 'int' || b !== 'int'))
            wrong(`${e.op} is for numbers, not for ${a} and ${b}`)
          if (r.equal === 'same' && a !== b) wrong(`${a} and ${b} are never the same`)
          return 'bool'
        }
        return /[<>]|&&|\|\|/.test(e.op) ? 'bool' : 'int'
      }
      case 'call': {
        const args = e.args.map(t),
          f = fns.get(e.name)
        if (!f) return e.name === 'size' ? 'int' : 'none'
        if (r.call !== 'any' && args.length !== f.params.length)
          wrong(`${e.name} takes ${f.params.length} values`)
        if (r.call === 'kinds')
          f.params.forEach((p, i) => {
            if (args[i] && args[i] !== (p.type ?? 'int'))
              wrong(`${e.name} needs ${p.type ?? 'int'}, and it got ${args[i]}`)
          })
        return f.back ?? 'none'
      }
    }
  }
  const walk = (list: Stmt[], env: Map<string, Type>) => {
    for (const s of list)
      switch (s.is) {
        case 'let':
          env.set(s.name, type(s.value, env))
          break
        case 'set': {
          const t = type(s.value, env)
          if (r.set === 'never') wrong(`${s.name} already has a value`)
          if (r.set === 'keeps' && t !== env.get(s.name))
            wrong(`${s.name} was ${env.get(s.name)}, and now it would be ${t}`)
          env.set(s.name, t)
          break
        }
        case 'if':
          if (r.test === 'bool' && type(s.test, env) !== 'bool')
            wrong(`if needs a bool, and this is ${type(s.test, env)}`)
          type(s.test, env)
          walk(s.then, new Map(env))
          if (s.other) walk(s.other, new Map(env))
          break
        case 'while':
          if (r.test === 'bool' && type(s.test, env) !== 'bool') wrong(`while needs a bool`)
          walk(s.body, new Map(env))
          break
        case 'repeat':
          type(s.times, env)
          walk(s.body, env)
          break
        case 'fn': {
          walk(s.body, new Map(s.params.map((p) => [p.name, p.type ?? 'int'])))
          if (!s.back) break
          if (r.back === 'every' && !ends(s.body)) wrong(`${s.name} can reach its end without a return`)
          if (r.back === 'last' && s.body[s.body.length - 1]?.is !== 'return')
            wrong(`The last line of ${s.name} has to be a return`)
          break
        }
        case 'return':
          if (s.value) type(s.value, env)
          break
        case 'do':
          type(s.value, env)
      }
  }
  walk(tree.body, new Map())
  return say
}
export const verdicts = (r: Rules) =>
  applicants.map((a) => {
    const say = judge(a.text, r)
    return { ...a, say, ok: a.good ? !say : !!say }
  })
