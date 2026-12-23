import { Fault, parse, type Expr, type Loop, type Param, type Stmt } from './parse.ts'

// Runs a practical part of Python and records every step, so a reader can move back and forth.
class Float {
  v: number
  constructor(v: number) {
    this.v = v
  }
}
class List {
  id = ++count
  items: Value[]
  kind: 'list' | 'tuple' | 'deque'
  constructor(items: Value[], kind: 'list' | 'tuple' | 'deque' = 'list') {
    this.items = items
    this.kind = kind
  }
}
// Sets and dictionaries keep their order, like in Python 3.
class Table {
  id = ++count
  map = new Map<string, [Value, Value]>()
  set: boolean
  make?: () => Value
  counts = false
  constructor(set = false) {
    this.set = set
  }
}
class Range {
  from: number
  to: number
  by: number
  constructor(from: number, to: number, by: number) {
    this.from = from
    this.to = to
    this.by = by
  }
}
class Func {
  name: string
  params: { name: string; value?: Value }[]
  body: Stmt[] | Expr
  home: Scope
  self?: Value
  constructor(name: string, params: Func['params'], body: Func['body'], home: Scope, self?: Value) {
    this.name = name
    this.params = params
    this.body = body
    this.home = home
    this.self = self
  }
}
class Native {
  name: string
  run: (args: Value[], named: Record<string, Value>) => Value
  constructor(name: string, run: Native['run']) {
    this.name = name
    this.run = run
  }
}
class Class {
  name: string
  vars: Map<string, Value>
  base?: Class
  constructor(name: string, vars: Map<string, Value>, base?: Class) {
    this.name = name
    this.vars = vars
    this.base = base
  }
}
class Thing {
  id = ++count
  of: Class
  vars = new Map<string, Value>()
  constructor(of: Class) {
    this.of = of
  }
}
type Value =
  number | string | boolean | null | Float | List | Table | Range | Func | Native | Class | Thing
type Scope = { vars: Map<string, Value>; up?: Scope; outer: Set<string>; top: Scope | null }
let count = 0

// What the screen shows for a value. `id` tells apart two objects that look the same.
export type Seen =
  | { k: 'text'; v: string }
  | { k: 'list'; id: number; kind: string; items: Seen[]; more: number }
  | { k: 'dict'; id: number; set: boolean; pairs: [Seen, Seen][]; more: number }
  | { k: 'thing'; id: number; name: string; vars: [string, Seen][] }
export type Step = {
  line: number
  frames: { name: string; vars: [string, Seen][] }[]
  out: number
  back?: string
}
export type Run = { steps: Step[]; out: string[]; error?: { line: number; text: string }; cut: boolean }

const isNumber = (v: Value): v is number | Float | boolean =>
  typeof v === 'number' || typeof v === 'boolean' || v instanceof Float
const plain = (v: Value) => (v instanceof Float ? v.v : Number(v))
const kindOf = (v: Value) =>
  v === null
    ? 'NoneType'
    : typeof v === 'number'
      ? 'int'
      : typeof v === 'string'
        ? 'str'
        : typeof v === 'boolean'
          ? 'bool'
          : v instanceof Float
            ? 'float'
            : v instanceof List
              ? v.kind
              : v instanceof Table
                ? v.set
                  ? 'set'
                  : 'dict'
                : v instanceof Range
                  ? 'range'
                  : v instanceof Thing
                    ? v.of.name
                    : v instanceof Class
                      ? 'type'
                      : 'function'
function decimal(x: number) {
  if (Number.isNaN(x)) return 'nan'
  if (!Number.isFinite(x)) return x > 0 ? 'inf' : '-inf'
  if (Number.isInteger(x) && Math.abs(x) < 1e16) return x + '.0'
  return String(x).replace(/e([+-])(\d)$/, 'e$10$2')
}
export function text(v: Value, inside = false, seen: Value[] = []): string {
  if (v === null) return 'None'
  if (typeof v === 'boolean') return v ? 'True' : 'False'
  if (typeof v === 'number') return String(v)
  if (typeof v === 'string')
    return inside ? (v.includes("'") ? '"' + v + '"' : "'" + v.replace(/\n/g, '\\n') + "'") : v
  if (v instanceof Float) return decimal(v.v)
  if (seen.includes(v)) return v instanceof List ? '[...]' : '{...}'
  const deep = (x: Value) => text(x, true, [...seen, v])
  if (v instanceof List) {
    const s = v.items.map(deep).join(', ')
    if (v.kind === 'tuple') return '(' + s + (v.items.length === 1 ? ',' : '') + ')'
    return v.kind === 'deque' ? 'deque([' + s + '])' : '[' + s + ']'
  }
  if (v instanceof Table) {
    if (v.set && !v.map.size) return 'set()'
    return (
      '{' + [...v.map.values()].map(([k, x]) => deep(k) + (v.set ? '' : ': ' + deep(x))).join(', ') + '}'
    )
  }
  if (v instanceof Range) return `range(${v.from}, ${v.to}${v.by === 1 ? '' : ', ' + v.by})`
  if (v instanceof Thing) return '<' + v.of.name + '>'
  return '<' + (v instanceof Class ? 'class ' : 'function ') + v.name + '>'
}
function look(v: Value, depth = 0): Seen {
  if (depth < 4) {
    if (v instanceof List)
      return {
        k: 'list',
        id: v.id,
        kind: v.kind,
        items: v.items.slice(0, 24).map((x) => look(x, depth + 1)),
        more: Math.max(0, v.items.length - 24),
      }
    if (v instanceof Table) {
      const all = [...v.map.values()]
      return {
        k: 'dict',
        id: v.id,
        set: v.set,
        pairs: all.slice(0, 16).map(([k, x]) => [look(k, depth + 1), look(x, depth + 1)]),
        more: Math.max(0, all.length - 16),
      }
    }
    if (v instanceof Thing)
      return {
        k: 'thing',
        id: v.id,
        name: v.of.name,
        vars: [...v.vars].map(([k, x]) => [k, look(x, depth + 1)]),
      }
  }
  return { k: 'text', v: text(v, true) }
}
class Stop extends Error {}
class Leave {
  how: 'break' | 'continue' | 'return'
  v: Value
  constructor(how: Leave['how'], v: Value = null) {
    this.how = how
    this.v = v
  }
}
export function execute(code: string, limit = 700): Run {
  count = 0
  const steps: Step[] = [],
    out: string[] = []
  let line = 0,
    work = 0
  const calls: { name: string; scope: Scope }[] = []
  const fault = (kind: string, say: string): never => {
    throw new Fault(kind, say, line)
  }
  const shown = (v: Value) => !(v instanceof Func || v instanceof Native || v instanceof Class)
  function record(at: number, back?: string) {
    if (steps.length >= limit) throw new Stop()
    steps.push({
      line: at,
      out: out.length,
      back,
      frames: calls.map((c) => ({
        name: c.name,
        vars: [...c.scope.vars].filter(([, v]) => shown(v)).map(([k, v]) => [k, look(v)]),
      })),
    })
  }
  const key = (v: Value): string => {
    if (typeof v === 'string') return 's' + v
    if (isNumber(v)) return 'n' + plain(v)
    if (v === null) return 'none'
    if (v instanceof List && v.kind === 'tuple') return '(' + v.items.map(key).join(',') + ')'
    if (v instanceof Thing) return 'o' + v.id
    if (v instanceof List || v instanceof Table)
      return fault('TypeError', 'unhashable type: ‘' + kindOf(v) + '’')
    return 'f' + text(v)
  }
  const truth = (v: Value) =>
    v instanceof Float
      ? v.v !== 0
      : v instanceof List
        ? v.items.length > 0
        : v instanceof Table
          ? v.map.size > 0
          : v instanceof Range
            ? each(v).length > 0
            : !!v || (typeof v === 'object' && v !== null)
  const same = (a: Value, b: Value): boolean => {
    if (isNumber(a) && isNumber(b)) return plain(a) === plain(b)
    if (a instanceof List && b instanceof List)
      return (
        a.kind === b.kind &&
        a.items.length === b.items.length &&
        a.items.every((x, i) => same(x, b.items[i]))
      )
    if (a instanceof Table && b instanceof Table)
      return (
        a.set === b.set &&
        a.map.size === b.map.size &&
        [...a.map].every(([k, [, x]]) => b.map.has(k) && same(x, b.map.get(k)![1]))
      )
    return a === b
  }
  const order = (a: Value, b: Value): number => {
    if (isNumber(a) && isNumber(b)) return plain(a) - plain(b)
    if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0
    if (a instanceof List && b instanceof List) {
      for (let i = 0; i < Math.min(a.items.length, b.items.length); i++)
        if (!same(a.items[i], b.items[i])) return order(a.items[i], b.items[i])
      return a.items.length - b.items.length
    }
    return fault('TypeError', `can’t compare ${kindOf(a)} and ${kindOf(b)}`)
  }
  function each(v: Value): Value[] {
    if (v instanceof List) return v.items
    if (typeof v === 'string') return [...v]
    if (v instanceof Table) return [...v.map.values()].map((p) => p[0])
    if (v instanceof Range) {
      const n = Math.max(0, Math.ceil((v.to - v.from) / v.by))
      if (n > 100000) return fault('MemoryError', 'that’s too many numbers for this simulator')
      return Array.from({ length: n }, (_, i) => v.from + i * v.by)
    }
    return fault('TypeError', `‘${kindOf(v)}’ object is not iterable`)
  }
  const has = (box: Value, x: Value) =>
    box instanceof Table
      ? box.map.has(key(x))
      : typeof box === 'string'
        ? box.includes(typeof x === 'string' ? x : fault('TypeError', 'only text can be in a text'))
        : each(box).some((y) => same(x, y))
  const table = (items: Value[]) => {
    const t = new Table(true)
    items.forEach((x) => t.map.set(key(x), [x, null]))
    return t
  }
  const num = (x: number, float: boolean): Value => (float ? new Float(x) : x)
  function math(op: string, a: Value, b: Value): Value {
    if (isNumber(a) && isNumber(b)) {
      const x = plain(a),
        y = plain(b),
        float = a instanceof Float || b instanceof Float
      if ('/ // %'.split(' ').includes(op) && !y) return fault('ZeroDivisionError', 'division by zero')
      switch (op) {
        case '+':
          return num(x + y, float)
        case '-':
          return num(x - y, float)
        case '*':
          return num(x * y, float)
        case '/':
          return new Float(x / y)
        case '//':
          return num(Math.floor(x / y), float)
        case '%':
          return num(x - y * Math.floor(x / y), float)
        case '**':
          return num(x ** y, float || y < 0)
        case '<<':
          return x * 2 ** y
        case '>>':
          return Math.floor(x / 2 ** y)
        case '&':
          return Number(BigInt(x) & BigInt(y))
        case '|':
          return Number(BigInt(x) | BigInt(y))
        case '^':
          return Number(BigInt(x) ^ BigInt(y))
      }
    }
    if (op === '+' && typeof a === 'string' && typeof b === 'string') return a + b
    if (op === '+' && a instanceof List && b instanceof List)
      return new List([...a.items, ...b.items], a.kind)
    if (op === '*' && typeof b === 'number') {
      if (typeof a === 'string') return a.repeat(Math.max(0, b))
      if (a instanceof List)
        return new List(Array.from({ length: Math.max(0, b) }, () => a.items).flat(), a.kind)
    }
    if (op === '*' && typeof a === 'number' && typeof b !== 'number') return math(op, b, a)
    if (a instanceof Table && b instanceof Table && a.set && b.set) {
      const l = each(a),
        r = each(b)
      if (op === '|') return table([...l, ...r])
      if (op === '&') return table(l.filter((x) => has(b, x)))
      if (op === '-') return table(l.filter((x) => !has(b, x)))
      if (op === '^') return table([...l.filter((x) => !has(b, x)), ...r.filter((x) => !has(a, x))])
    }
    return fault('TypeError', `can’t use ${op} on ${kindOf(a)} and ${kindOf(b)}`)
  }
  const place = (n: number, i: Value) => {
    if (typeof i !== 'number' && typeof i !== 'boolean')
      return fault('TypeError', 'an index has to be a whole number')
    const k = Number(i) < 0 ? n + Number(i) : Number(i)
    return k < 0 || k >= n ? -1 : k
  }
  function get(x: Value, i: Value): Value {
    if (x instanceof List) {
      const k = place(x.items.length, i)
      return k < 0 ? fault('IndexError', x.kind + ' index out of range') : x.items[k]
    }
    if (typeof x === 'string') {
      const k = place(x.length, i)
      return k < 0 ? fault('IndexError', 'string index out of range') : x[k]
    }
    if (x instanceof Range) return get(new List(each(x)), i)
    if (x instanceof Table && !x.set) {
      const found = x.map.get(key(i))
      if (found) return found[1]
      if (!x.make) return fault('KeyError', text(i, true))
      const v = x.make()
      // A Counter answers 0 without storing anything, and a defaultdict keeps the new value.
      if (!x.counts) x.map.set(key(i), [i, v])
      return v
    }
    return fault('TypeError', `‘${kindOf(x)}’ object has no places to look up`)
  }
  function find(scope: Scope, id: string): Value {
    for (let s: Scope | undefined = scope; s; s = s.up) if (s.vars.has(id)) return s.vars.get(id)!
    return natives[id] ?? fault('NameError', `name ‘${id}’ is not defined`)
  }
  function store(scope: Scope, to: Expr, v: Value): void {
    if (to.e === 'name') {
      let s: Scope = scope
      if (scope.outer.has(to.id)) while (s.up && (s === scope || !s.vars.has(to.id))) s = s.up
      s.vars.set(to.id, v)
    } else if (to.e === 'tuple' || to.e === 'list') {
      const list = each(v)
      if (list.length !== to.items.length)
        fault('ValueError', `expected ${to.items.length} values, got ${list.length}`)
      to.items.forEach((t, i) => store(scope, t, list[i]))
    } else if (to.e === 'at') {
      const x = value(scope, to.x),
        i = value(scope, to.i)
      if (x instanceof List && x.kind !== 'tuple') {
        const k = place(x.items.length, i)
        if (k < 0) fault('IndexError', 'list assignment index out of range')
        x.items[k] = v
      } else if (x instanceof Table && !x.set) x.map.set(key(i), [x.map.get(key(i))?.[0] ?? i, v])
      else fault('TypeError', `‘${kindOf(x)}’ object can’t be changed`)
    } else if (to.e === 'attr') {
      const x = value(scope, to.x)
      if (x instanceof Thing || x instanceof Class) x.vars.set(to.name, v)
      else fault('AttributeError', `‘${kindOf(x)}’ object has no attribute ‘${to.name}’`)
    } else if (to.e === 'slice') {
      const x = value(scope, to.x)
      if (!(x instanceof List)) return fault('TypeError', 'can’t change this part')
      const end = (e: Expr | undefined, d: number) => {
        const k = e ? Number(value(scope, e)) : d
        return Math.max(0, Math.min(x.items.length, k < 0 ? k + x.items.length : k))
      }
      const from = end(to.from, 0)
      x.items.splice(from, Math.max(0, end(to.to, x.items.length) - from), ...each(v))
    } else fault('SyntaxError', 'can’t assign to this')
  }
  function call(f: Value, args: Value[], named: Record<string, Value> = {}): Value {
    if (f instanceof Native) return f.run(args, named)
    if (f instanceof Class) {
      const t = new Thing(f),
        init = method(f, '__init__')
      if (init instanceof Func)
        call(new Func(init.name, init.params, init.body, init.home, t), args, named)
      return t
    }
    if (!(f instanceof Func)) return fault('TypeError', `‘${kindOf(f)}’ object is not callable`)
    const all = f.self === undefined ? args : [f.self, ...args]
    const scope: Scope = { vars: new Map(), up: f.home, outer: new Set(), top: null }
    if (all.length > f.params.length)
      fault('TypeError', `${f.name}() takes ${f.params.length} arguments, got ${all.length}`)
    f.params.forEach((p, i) => {
      const v = i < all.length ? all[i] : (named[p.name] ?? p.value)
      if (v === undefined) fault('TypeError', `${f.name}() is missing ‘${p.name}’`)
      scope.vars.set(p.name, v!)
    })
    if (!Array.isArray(f.body)) return value(scope, f.body)
    if (calls.length > 60) fault('RecursionError', 'maximum recursion depth exceeded')
    const from = line
    calls.push({ name: f.name, scope })
    const end = block(scope, f.body)
    const v = end?.how === 'return' ? end.v : null
    record(line, text(v, true))
    calls.pop()
    line = from
    return v
  }
  function method(c: Class | undefined, name: string): Value | undefined {
    for (; c; c = c.base) if (c.vars.has(name)) return c.vars.get(name)
  }
  function attribute(x: Value, name: string): Value {
    if (x instanceof Thing) {
      const own = x.vars.get(name)
      if (own !== undefined) return own
      const m = method(x.of, name)
      if (m instanceof Func) return new Func(m.name, m.params, m.body, m.home, x)
      if (m !== undefined) return m
    }
    if (x instanceof Class) {
      const m = method(x, name)
      if (m !== undefined) return m
    }
    const f = methods(x, name)
    if (f) return new Native(name, f)
    return fault('AttributeError', `‘${kindOf(x)}’ object has no attribute ‘${name}’`)
  }
  function methods(x: Value, name: string): Native['run'] | undefined {
    if (x instanceof Native && x.name === 'heapq') return heap[name]
    if (x instanceof Native && x.name === 'math')
      return (
        {
          floor: ([a]) => Math.floor(plain(a)),
          ceil: ([a]) => Math.ceil(plain(a)),
          sqrt: ([a]) => new Float(Math.sqrt(plain(a))),
        } as Record<string, Native['run']>
      )[name]
    if (x instanceof List && x.kind !== 'tuple') {
      const l = x.items
      const own: Record<string, Native['run']> = {
        append: ([v]) => (l.push(v), null),
        appendleft: ([v]) => (l.unshift(v), null),
        extend: ([v]) => (l.push(...each(v)), null),
        insert: ([i, v]) => (l.splice(Number(i), 0, v), null),
        pop: ([i]) => {
          if (!l.length) return fault('IndexError', 'pop from an empty ' + x.kind)
          const k = i === undefined ? l.length - 1 : place(l.length, i)
          return k < 0 ? fault('IndexError', 'pop index out of range') : l.splice(k, 1)[0]
        },
        popleft: () => (l.length ? l.shift()! : fault('IndexError', 'pop from an empty deque')),
        remove: ([v]) => {
          const k = l.findIndex((y) => same(y, v))
          if (k < 0) return fault('ValueError', text(v, true) + ' is not in the list')
          l.splice(k, 1)
          return null
        },
        sort: (_, n) => {
          l.splice(0, l.length, ...sorted(l, n))
          return null
        },
        reverse: () => (l.reverse(), null),
        clear: () => (l.splice(0), null),
        copy: () => new List([...l], x.kind),
      }
      if (own[name]) return own[name]
    }
    if (x instanceof List || typeof x === 'string') {
      if (name === 'count')
        return ([v]) =>
          typeof x === 'string'
            ? x.split(String(v)).length - 1
            : x.items.filter((y) => same(y, v)).length
      if (name === 'index')
        return ([v]) => {
          const k = typeof x === 'string' ? x.indexOf(String(v)) : x.items.findIndex((y) => same(y, v))
          return k < 0 ? fault('ValueError', text(v, true) + ' was not found') : k
        }
    }
    if (typeof x === 'string') {
      const test = (r: RegExp) => () => x.length > 0 && r.test(x)
      const own: Record<string, Native['run']> = {
        lower: () => x.toLowerCase(),
        upper: () => x.toUpperCase(),
        strip: () => x.trim(),
        split: ([s]) =>
          new List(s === undefined ? x.trim().split(/\s+/).filter(Boolean) : x.split(String(s))),
        join: ([l]) =>
          each(l)
            .map((y) => (typeof y === 'string' ? y : fault('TypeError', 'only text can be joined')))
            .join(x),
        replace: ([a, b]) => x.replaceAll(String(a), String(b)),
        startswith: ([a]) => x.startsWith(String(a)),
        endswith: ([a]) => x.endsWith(String(a)),
        find: ([a]) => x.indexOf(String(a)),
        isdigit: test(/^\d+$/),
        isalpha: test(/^\p{L}+$/u),
        isalnum: test(/^[\p{L}\d]+$/u),
      }
      return own[name]
    }
    if (x instanceof Table && x.set) {
      const own: Record<string, Native['run']> = {
        add: ([v]) => {
          if (!x.map.has(key(v))) x.map.set(key(v), [v, null])
          return null
        },
        discard: ([v]) => (x.map.delete(key(v)), null),
        pop: () => {
          const [k, v] = [...x.map][0] ?? fault('KeyError', "'pop from an empty set'")
          x.map.delete(k)
          return v[0]
        },
        remove: ([v]) => (x.map.delete(key(v)) ? null : fault('KeyError', text(v, true))),
        copy: () => table(each(x)),
        clear: () => (x.map.clear(), null),
      }
      return own[name]
    }
    if (x instanceof Table) {
      const own: Record<string, Native['run']> = {
        get: ([k, d]) => x.map.get(key(k))?.[1] ?? d ?? null,
        keys: () => new List(each(x)),
        values: () => new List([...x.map.values()].map((p) => p[1])),
        items: () => new List([...x.map.values()].map((p) => new List(p, 'tuple'))),
        pop: ([k, d]) => {
          const found = x.map.get(key(k))
          x.map.delete(key(k))
          return found ? found[1] : (d ?? fault('KeyError', text(k, true)))
        },
        setdefault: ([k, d]) => {
          if (!x.map.has(key(k))) x.map.set(key(k), [k, d ?? null])
          return x.map.get(key(k))![1]
        },
        copy: () => copy(x),
        most_common: ([n]) =>
          new List(
            [...x.map.values()]
              .sort((a, b) => plain(b[1]) - plain(a[1]))
              .slice(0, n === undefined ? undefined : Number(n))
              .map((p) => new List(p, 'tuple')),
          ),
        clear: () => (x.map.clear(), null),
      }
      return own[name]
    }
  }
  function copy(x: Table) {
    const t = new Table(x.set)
    t.map = new Map([...x.map].map(([k, p]) => [k, [...p]]))
    t.make = x.make
    t.counts = x.counts
    return t
  }
  function sorted(list: Value[], n: Record<string, Value>) {
    const by = n.key ? list.map((x) => call(n.key, [x])) : list
    const back = n.reverse && truth(n.reverse) ? -1 : 1
    return list
      .map((x, i) => [x, by[i], i] as const)
      .sort((a, b) => back * order(a[1], b[1]) || a[2] - b[2])
      .map((p) => p[0])
  }
  const best = (sign: number) =>
    new Native(sign < 0 ? 'min' : 'max', (args, n) => {
      const list = args.length === 1 ? each(args[0]) : args
      if (!list.length) return n.default ?? fault('ValueError', 'nothing to compare')
      const by = list.map((x) => (n.key ? call(n.key, [x]) : x))
      let k = 0
      by.forEach((x, i) => {
        if (sign * order(x, by[k]) > 0) k = i
      })
      return list[k]
    })
  const sift = (l: Value[]) => {
    // The same moves as Python’s heapq, so the list looks the same after every step.
    const down = (start: number, at: number) => {
      const x = l[at]
      while (at > start) {
        const up = (at - 1) >> 1
        if (order(x, l[up]) >= 0) break
        l[at] = l[up]
        at = up
      }
      l[at] = x
    }
    const up = (at: number) => {
      const start = at,
        x = l[at]
      let kid = 2 * at + 1
      while (kid < l.length) {
        if (kid + 1 < l.length && order(l[kid], l[kid + 1]) >= 0) kid++
        l[at] = l[kid]
        at = kid
        kid = 2 * at + 1
      }
      l[at] = x
      down(start, at)
    }
    return { down, up }
  }
  const items = (v: Value) =>
    v instanceof List ? v.items : fault('TypeError', 'a heap has to be a list')
  const heap: Record<string, Native['run']> = {
    heappush: ([h, v]) => {
      const l = items(h)
      l.push(v)
      sift(l).down(0, l.length - 1)
      return null
    },
    heappop: ([h]) => {
      const l = items(h)
      if (!l.length) return fault('IndexError', 'pop from an empty heap')
      const last = l.pop()!
      if (!l.length) return last
      const top = l[0]
      l[0] = last
      sift(l).up(0)
      return top
    },
    heapify: ([h]) => {
      const l = items(h)
      for (let i = (l.length >> 1) - 1; i >= 0; i--) sift(l).up(i)
      return null
    },
  }
  const native = (name: string, run: Native['run']) => new Native(name, run)
  const natives: Record<string, Value> = Object.fromEntries(
    [
      ...Object.entries(heap).map(([k, f]) => native(k, f)),
      native('heapq', () => null),
      native('math', () => null),
      native('print', (args, n) => {
        const s = args.map((a) => text(a)).join(n.sep === undefined ? ' ' : text(n.sep))
        out.push(...s.split('\n'))
        return null
      }),
      native('len', ([v]) =>
        typeof v === 'string'
          ? v.length
          : v instanceof List || v instanceof Table || v instanceof Range
            ? each(v).length
            : fault('TypeError', `‘${kindOf(v)}’ has no length`),
      ),
      native('range', (a) => {
        const n = a.map((x) =>
          typeof x === 'number' ? x : fault('TypeError', 'range needs whole numbers'),
        )
        return n.length === 1 ? new Range(0, n[0], 1) : new Range(n[0], n[1], n[2] ?? 1)
      }),
      best(-1),
      best(1),
      native('sum', ([v, s]) => each(v).reduce((a, b) => math('+', a, b), s ?? 0)),
      native('abs', ([v]) => num(Math.abs(plain(v)), v instanceof Float)),
      native('round', ([v, n]) =>
        n === undefined
          ? Math.abs(plain(v) % 1) === 0.5
            ? 2 * Math.round(plain(v) / 2)
            : Math.round(plain(v))
          : num(+plain(v).toFixed(Number(n)), v instanceof Float),
      ),
      native('sorted', ([v], n) => new List(sorted(each(v), n))),
      native('reversed', ([v]) => new List([...each(v)].reverse())),
      native(
        'enumerate',
        ([v, s]) => new List(each(v).map((x, i) => new List([i + Number(s ?? 0), x], 'tuple'))),
      ),
      native('zip', (a) => {
        const l = a.map(each)
        return new List(
          Array.from(
            { length: Math.min(...l.map((x) => x.length)) },
            (_, i) =>
              new List(
                l.map((x) => x[i]),
                'tuple',
              ),
          ),
        )
      }),
      native('map', ([f, v]) => new List(each(v).map((x) => call(f, [x])))),
      native('list', ([v]) => new List(v === undefined ? [] : [...each(v)])),
      native('tuple', ([v]) => new List(v === undefined ? [] : [...each(v)], 'tuple')),
      native('deque', ([v]) => new List(v === undefined ? [] : [...each(v)], 'deque')),
      native('set', ([v]) => table(v === undefined ? [] : each(v))),
      native('dict', ([v], n) => {
        const t = v instanceof Table ? copy(v) : new Table()
        if (v !== undefined && !(v instanceof Table))
          each(v).forEach((p) => {
            const [k, x] = each(p)
            t.map.set(key(k), [k, x])
          })
        Object.entries(n).forEach(([k, x]) => t.map.set(key(k), [k, x]))
        return t
      }),
      native('Counter', ([v]) => {
        const t = new Table()
        t.make = () => 0
        t.counts = true
        if (v !== undefined)
          each(v).forEach((x) => t.map.set(key(x), [x, plain(t.map.get(key(x))?.[1] ?? 0) + 1]))
        return t
      }),
      native('defaultdict', ([f]) => {
        const t = new Table()
        t.make = () => call(f, [])
        return t
      }),
      native('str', ([v]) => (v === undefined ? '' : text(v))),
      native('int', ([v]) => {
        if (v === undefined) return 0
        const n = typeof v === 'string' ? (/^\s*[+-]?\d+\s*$/.test(v) ? Number(v) : NaN) : plain(v)
        return Number.isNaN(n)
          ? fault('ValueError', 'can’t turn ' + text(v, true) + ' into a whole number')
          : Math.trunc(n)
      }),
      native(
        'float',
        ([v]) =>
          new Float(
            typeof v === 'string'
              ? /^-?inf/.test(v)
                ? (v[0] === '-' ? -1 : 1) / 0
                : Number(v)
              : plain(v),
          ),
      ),
      native('bool', ([v]) => v !== undefined && truth(v)),
      native('any', ([v]) => each(v).some(truth)),
      native('all', ([v]) => each(v).every(truth)),
      native('ord', ([v]) => String(v).codePointAt(0)!),
      native('chr', ([v]) => String.fromCodePoint(Number(v))),
      native('id', ([v]) => (v instanceof List || v instanceof Table || v instanceof Thing ? v.id : 0)),
      native('type', ([v]) => native(kindOf(v), () => null)),
      native('divmod', ([a, b]) => new List([math('//', a, b), math('%', a, b)], 'tuple')),
      native('deepcopy', ([v]) => deepcopy(v)),
      ...['ValueError', 'KeyError', 'IndexError', 'TypeError', 'Exception', 'RuntimeError'].map((k) =>
        native(k, ([v]) => native(k + ':' + (v === undefined ? '' : text(v)), () => null)),
      ),
    ].map((f) => [f.name, f]),
  )
  function deepcopy(v: Value): Value {
    if (v instanceof List) return new List(v.items.map(deepcopy), v.kind)
    if (v instanceof Table) {
      const t = new Table(v.set)
      t.map = new Map([...v.map].map(([k, p]) => [k, [p[0], deepcopy(p[1])]]))
      return t
    }
    return v
  }
  function comprehend(scope: Scope, loops: Loop[], emit: (s: Scope) => void) {
    const s: Scope = { vars: new Map(), up: scope, outer: new Set(), top: null }
    const go = (i: number) => {
      if (i === loops.length) return emit(s)
      each(value(s, loops[i].over)).forEach((v) => {
        busy()
        store(s, loops[i].into, v)
        if (loops[i].tests.every((t) => truth(value(s, t)))) go(i + 1)
      })
    }
    go(0)
  }
  const busy = () => {
    if (++work > 200000) throw new Stop()
  }
  function value(scope: Scope, x: Expr): Value {
    busy()
    switch (x.e) {
      case 'num':
        return x.float ? new Float(x.v) : x.v
      case 'str':
        return x.v
      case 'const':
        return x.v
      case 'name':
        return find(scope, x.id)
      case 'fstr':
        return x.parts
          .map((p) => {
            if (typeof p === 'string') return p
            const v = value(scope, p.x),
              m = p.spec.match(/^(,)?(?:\.(\d+))?([f%])?$/)
            if (!p.spec || !m || !isNumber(v)) {
              const [, side, size] = p.spec.match(/^([<>])?(\d*)$/) ?? [],
                said = text(v, p.quote)
              return (side ?? (isNumber(v) ? '>' : '<')) === '>'
                ? said.padStart(+size)
                : said.padEnd(+size)
            }
            const n = plain(v) * (m[3] === '%' ? 100 : 1),
              s = m[2] ? n.toFixed(+m[2]) : text(v)
            return (m[1] ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s) + (m[3] === '%' ? '%' : '')
          })
          .join('')
      case 'list':
      case 'tuple':
        return new List(
          x.items.map((i) => value(scope, i)),
          x.e,
        )
      case 'set':
        return table(x.items.map((i) => value(scope, i)))
      case 'dict': {
        const t = new Table()
        x.pairs.forEach(([k, v]) => {
          const name = value(scope, k)
          t.map.set(key(name), [name, value(scope, v)])
        })
        return t
      }
      case 'comp': {
        const list: Value[] = [],
          t = new Table()
        comprehend(scope, x.loops, (s) => {
          const v = value(s, x.out)
          if (x.kind === 'dict') t.map.set(key(v), [v, value(s, x.val!)])
          else list.push(v)
        })
        return x.kind === 'dict' ? t : x.kind === 'set' ? table(list) : new List(list)
      }
      case 'un': {
        const v = value(scope, x.x)
        if (x.op === 'not') return !truth(v)
        if (!isNumber(v)) return fault('TypeError', `can’t use ${x.op} on ${kindOf(v)}`)
        const n = plain(v)
        return x.op === '~' ? -n - 1 : num(x.op === '-' ? -n : n, v instanceof Float)
      }
      case 'bin':
        return math(x.op, value(scope, x.a), value(scope, x.b))
      case 'logic': {
        const a = value(scope, x.a)
        return truth(a) === (x.op === 'or') ? a : value(scope, x.b)
      }
      case 'cmp': {
        let a = value(scope, x.first)
        for (const [op, e] of x.rest) {
          const b = value(scope, e)
          const ok =
            op === '=='
              ? same(a, b)
              : op === '!='
                ? !same(a, b)
                : op === 'in'
                  ? has(b, a)
                  : op === 'not in'
                    ? !has(b, a)
                    : op === 'is'
                      ? a === b
                      : op === 'is not'
                        ? a !== b
                        : op === '<'
                          ? order(a, b) < 0
                          : op === '>'
                            ? order(a, b) > 0
                            : op === '<='
                              ? order(a, b) <= 0
                              : order(a, b) >= 0
          if (!ok) return false
          a = b
        }
        return true
      }
      case 'if':
        return truth(value(scope, x.test)) ? value(scope, x.a) : value(scope, x.b)
      case 'call': {
        const f = value(scope, x.f),
          args = x.args.map((a) => value(scope, a))
        return call(f, args, Object.fromEntries(x.named.map(([k, v]) => [k, value(scope, v)])))
      }
      case 'attr':
        return attribute(value(scope, x.x), x.name)
      case 'at':
        return get(value(scope, x.x), value(scope, x.i))
      case 'slice': {
        const v = value(scope, x.x),
          list = each(v),
          n = list.length
        const by = x.by ? Number(value(scope, x.by)) : 1
        const end = (e: Expr | undefined, d: number) => {
          if (!e) return d
          const k = Number(value(scope, e))
          return Math.max(by < 0 ? -1 : 0, Math.min(by < 0 ? n - 1 : n, k < 0 ? k + n : k))
        }
        const from = end(x.from, by < 0 ? n - 1 : 0),
          to = end(x.to, by < 0 ? -1 : n)
        const got: Value[] = []
        for (let i = from; by < 0 ? i > to : i < to; i += by) got.push(list[i])
        return typeof v === 'string' ? got.join('') : new List(got, v instanceof List ? v.kind : 'list')
      }
      case 'fn':
        return new Func('lambda', given(scope, x.params), x.out, scope)
    }
  }
  const given = (scope: Scope, p: Param[]) =>
    p.map((q) => ({ name: q.name, value: q.value && value(scope, q.value) }))
  function block(scope: Scope, list: Stmt[]): Leave | undefined {
    for (const s of list) {
      const end = one(scope, s)
      if (end) return end
    }
  }
  function one(scope: Scope, s: Stmt): Leave | undefined {
    line = s.line
    // Definitions run too, but following them step by step teaches little.
    if (s.s !== 'def' && s.s !== 'class' && s.s !== 'outer' && s.s !== 'try') record(s.line)
    busy()
    switch (s.s) {
      case 'expr':
        value(scope, s.x)
        return
      case 'set': {
        const v = value(scope, s.x)
        s.to.forEach((t) => store(scope, t, v))
        return
      }
      case 'change': {
        const old = value(scope, s.to),
          x = value(scope, s.x)
        // A list grows in place, so every name for it sees the change.
        if (s.op === '+' && old instanceof List && old.kind !== 'tuple') old.items.push(...each(x))
        else store(scope, s.to, math(s.op, old, x))
        return
      }
      case 'if':
        return block(scope, truth(value(scope, s.test)) ? s.body : s.other)
      case 'while':
        for (let first = true; ; first = false) {
          line = s.line
          if (!first) record(s.line)
          if (!truth(value(scope, s.test))) return block(scope, s.other)
          const end = block(scope, s.body)
          if (end?.how === 'break') return
          if (end?.how === 'return') return end
        }
      case 'for': {
        const over = value(scope, s.over)
        let i = 0
        for (;;) {
          // A list that changes during the loop is read as it is now, like Python does.
          const list = each(over)
          if (i >= list.length) return block(scope, s.other)
          line = s.line
          if (i) record(s.line)
          store(scope, s.into, list[i++])
          const end = block(scope, s.body)
          if (end?.how === 'break') return
          if (end?.how === 'return') return end
        }
      }
      case 'def':
        scope.vars.set(s.name, new Func(s.name, given(scope, s.params), s.body, scope))
        return
      case 'class': {
        const inner: Scope = { vars: new Map(), up: scope, outer: new Set(), top: null }
        const base = s.base ? find(scope, s.base) : undefined
        block(inner, s.body)
        inner.vars.forEach((v) => {
          if (v instanceof Func) v.home = scope
        })
        scope.vars.set(s.name, new Class(s.name, inner.vars, base instanceof Class ? base : undefined))
        return
      }
      case 'return':
        return new Leave('return', s.x ? value(scope, s.x) : null)
      case 'break':
      case 'continue':
        return new Leave(s.s)
      case 'pass':
        return
      case 'outer':
        s.names.forEach((n) => scope.outer.add(n))
        return
      case 'del': {
        if (s.x.e === 'name') scope.vars.delete(s.x.id)
        else if (s.x.e === 'at') {
          const x = value(scope, s.x.x),
            i = value(scope, s.x.i)
          if (x instanceof Table && !x.map.delete(key(i))) fault('KeyError', text(i, true))
          if (x instanceof List) x.items.splice(place(x.items.length, i), 1)
        }
        return
      }
      case 'assert':
        if (!truth(value(scope, s.test)))
          fault('AssertionError', s.say ? text(value(scope, s.say)) : 'this isn’t true')
        return
      case 'raise': {
        const v = s.x ? value(scope, s.x) : null
        const [kind, ...say] = v instanceof Native ? v.name.split(':') : ['Exception']
        return fault(kind, say.join(':'))
      }
      case 'try':
        try {
          const depth = calls.length
          try {
            const end = block(scope, s.body)
            if (end) return end
          } catch (e) {
            if (!(e instanceof Fault) || (s.kind && s.kind !== 'Exception' && s.kind !== e.kind)) throw e
            if (!s.caught.length && !s.kind) throw e
            calls.length = depth
            if (s.as) scope.vars.set(s.as, e.message)
            const end = block(scope, s.caught)
            if (end) return end
          }
        } finally {
          block(scope, s.last)
        }
        return
    }
  }
  const top: Scope = { vars: new Map(), outer: new Set(), top: null }
  calls.push({ name: 'Your code', scope: top })
  let error: Run['error'],
    cut = false
  try {
    block(top, parse(code))
    record(0)
  } catch (e) {
    if (e instanceof Stop) cut = true
    else if (e instanceof Fault)
      error = { line: e.line || line, text: e.kind + (e.message ? ': ' + e.message : '') }
    else if (e instanceof RangeError) error = { line, text: 'RecursionError: too many calls at once' }
    else throw e
    if (error)
      steps.push({
        line: error.line,
        out: out.length,
        frames: calls.map((c) => ({
          name: c.name,
          vars: [...c.scope.vars].filter(([, v]) => shown(v)).map(([k, v]) => [k, look(v)]),
        })),
      })
  }
  return { steps, out, error, cut }
}
// Which numbers are used as places in which lists: "nums[i]" gives ["nums", "i"].
const ends = new Set(['left', 'right', 'mid', 'read', 'write'])
export function pointers(code: string): [string, string][] {
  const found = new Map<string, [string, string]>()
  for (const m of code.matchAll(/([A-Za-z_]\w*)\[([A-Za-z_]\w*)(?: *[+-] *\d+)?\]/g))
    found.set(m[1] + m[2], [m[1], m[2]])
  // The ends of a range belong to the list, too, even if the code never looks at those places.
  const lists = new Set([...found.values()].filter((p) => ends.has(p[1])).map((p) => p[0]))
  if (lists.size === 1)
    for (const [list] of [[...lists]])
      for (const end of ends)
        if (new RegExp('\\b' + end + '\\b').test(code)) found.set(list + end, [list, end])
  return [...found.values()]
}
