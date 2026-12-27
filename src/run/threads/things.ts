import type { Code } from './steps.ts'

// What a value can be while a program runs. Whole numbers are plain numbers, and 2.0 is a Real.
export type Val = number | string | boolean | null | Thing
export type Real = { t: 'real'; n: number }
export type Env = { t: 'env'; vars: Map<string, Val>; up: Env | null }
export type Fn = { t: 'fn'; code: Code; env: Env | null; spare: Val[]; of?: Cls }
export type Cls = {
  t: 'class'
  name: string
  base: Cls | null
  parts: Map<string, Val>
  native?: boolean
}
export type Obj = {
  t: 'obj'
  cls: Cls
  parts: Map<string, Val>
  label?: string
  shared?: boolean
  // The way an error took through the functions, innermost first. Only kept for programs with a host.
  trail?: Stop[]
  // The function that caught it last
  last?: Frame
  half?: boolean
}
export type Stop = {
  file: string
  fn: string
  line: number
  cols?: [from: number, to: number, mid?: number, end?: number]
  op: string
  args: [string, string][]
}
export type Bound = { t: 'bound'; self: Val; fn: Val }
// A function of the machine itself. With an owner, it's a method: crown.acquire
export type Nat = { t: 'nat'; id: string; of?: Thing }
export type List = {
  // Named arguments that travel along with a pytest mark
  kept?: Map<string, Val>
  t: 'list' | 'tuple' | 'set' | 'deque'
  v: Val[]
  shared?: boolean
  label?: string
  max?: number
}
export type Dict = {
  t: 'dict'
  m: Map<string, [Val, Val]>
  shared?: boolean
  label?: string
  other?: Val
}
export type Span = { t: 'range'; from: number; to: number; by: number }
export type Slice = { t: 'slice'; v: Val[] }
export type Iter = { t: 'iter'; of: Val; i: number; keys?: Val[] }
// `own` is a module from a file of the project.
export type Module = { t: 'module'; name: string; own?: boolean }
// Things that threads wait for each other with
export type Lock = {
  t: 'lock'
  by: number | null
  again: boolean
  deep: number
  label?: string
  loop?: boolean
}
export type Sem = { t: 'sem'; n: number; most: number | null; label?: string; loop?: boolean }
export type Cond = { t: 'cond'; lock: Lock; line: number[]; label?: string; loop?: boolean }
export type Flag = { t: 'event'; on: boolean; label?: string; loop?: boolean }
export type Gate = {
  t: 'barrier'
  n: number
  here: number
  round: number
  act: Val
  label?: string
  loop?: boolean
}
export type Line = {
  t: 'queue'
  v: Val[]
  most: number
  kind: 'Queue' | 'LifoQueue' | 'PriorityQueue'
  open: number
  shut: boolean
  label?: string
  loop?: boolean
}
export type Own = { t: 'local'; by: Map<number, Map<string, Val>> }
export type Future = {
  t: 'future'
  done: boolean
  value: Val
  error: Obj | null
  label?: string
  last?: number
}
export type Pool = {
  t: 'pool'
  most: number
  jobs: { fn: Val; args: Val[]; to: Future }[]
  crew: number[]
  shut: boolean
  name: string
  label?: string
}
export type Group = {
  t: 'group'
  kids: Thread[]
  label?: string
  open?: boolean
  by?: number
  hit?: boolean
}
export type Todo = {
  t: 'todo'
  id: string
  of: Thing | null
  args: Val[]
  keys: Map<string, Val>
  seen?: Thing[]
}
export type Coro = { t: 'coro'; frame: Frame | null; name: string }
export type Limit = { t: 'limit'; until: number; hit?: boolean; label?: string }
export type Frame = {
  code: Code
  at: number
  env: Env
  pile: Val[]
  tries: { to: number; deep: number }[]
  // A new object that __init__ is filling
  made?: Obj
  // A function that runs as a single move
  whole?: boolean
  // What to do with the result
  then?: 'group' | 'job'
}
export type Hold = {
  why: 'sleep' | 'cue' | 'gate' | 'job' | 'wait'
  of?: Thing
  until?: number
  told?: boolean
  round?: number
  test?: Val
  // Where in line it stands. Not a part of the state that matters.
  _turn?: number
  // Sleeps without letting go: time.sleep in the middle of an async function
  hard?: boolean
}
export type Thread = {
  t: 'thread'
  id: number
  name: string
  todo: { fn: Val; args: Val[]; keys: [string, Val][] } | null
  frames: Frame[]
  state: 'new' | 'on' | 'done'
  hold: Hold | null
  // Tasks of an event loop take turns only where they wait.
  loop: boolean
  value: Val
  error: Obj | null
  heard?: boolean
  // When a wait with a time limit ends
  due?: number
  late?: boolean
  thrown?: Obj | null
  pool?: Pool
  job?: Future | null
  group?: Group
  limits?: Limit[]
  last?: number
  label?: string
  daemon?: boolean
  // How many functions were open when a single step started one of its own
  floor?: number
  // Writes that nobody else can see yet, and the helper that carries them to the table
  pad?: [string, Val][]
  flush?: { of: number; id?: string }
  _turn?: number
  _clock?: number[]
}
export type Thing =
  | Real
  | Env
  | Fn
  | Cls
  | Obj
  | Bound
  | Nat
  | List
  | Dict
  | Span
  | Slice
  | Iter
  | Module
  | Lock
  | Sem
  | Cond
  | Flag
  | Gate
  | Line
  | Own
  | Future
  | Pool
  | Group
  | Todo
  | Coro
  | Limit
  | Thread

export const real = (n: number): Real => ({ t: 'real', n })
export const isThing = (v: Val): v is Thing => typeof v === 'object' && v !== null
export const num = (v: Val): number | null =>
  typeof v === 'number' ? v : typeof v === 'boolean' ? +v : isThing(v) && v.t === 'real' ? v.n : null
export const list = (v: Val[], t: List['t'] = 'list'): List => ({ t, v })

// The built-in errors, with the family they belong to
export const errors = new Map<string, Cls>()
const family = (name: string, base: string | null) =>
  errors.set(name, {
    t: 'class',
    name,
    base: base ? errors.get(base)! : null,
    parts: new Map(),
    native: true,
  })
family('BaseException', null)
family('Exception', 'BaseException')
for (const n of 'ValueError TypeError LookupError RuntimeError ArithmeticError AttributeError NameError OSError AssertionError StopIteration'.split(
  ' ',
))
  family(n, 'Exception')
family('KeyError', 'LookupError')
family('IndexError', 'LookupError')
family('ZeroDivisionError', 'ArithmeticError')
family('TimeoutError', 'OSError')
family('NotImplementedError', 'RuntimeError')
family('BrokenBarrierError', 'RuntimeError')
family('Empty', 'Exception')
family('Full', 'Exception')
family('ShutDown', 'Exception')
family('ExceptionGroup', 'Exception')
family('CancelledError', 'BaseException')
family('SystemExit', 'BaseException')
family('ImportError', 'Exception')
family('ModuleNotFoundError', 'ImportError')
family('FileNotFoundError', 'OSError')
family('KeyboardInterrupt', 'BaseException')
export const isKind = (c: Cls | null, of: Cls): boolean => {
  for (; c; c = c.base) if (c === of || (c.native && c.name === of.name)) return true
  return false
}
export const oops = (kind: string, text: Val = ''): Obj => ({
  t: 'obj',
  cls: errors.get(kind)!,
  parts: new Map([['args', list(text === '' ? [] : [text], 'tuple')]]),
})
// An error of the program itself, on its way to whoever catches it
export class Raised extends Error {
  what: Obj
  constructor(what: Obj) {
    super(what.cls.name)
    this.what = what
  }
}
export const raise = (kind: string, text: Val = ''): never => {
  throw new Raised(oops(kind, text))
}

// How a value looks: repr(x) with quotes, str(x) without
export function fixed(n: number) {
  if (n === Infinity) return 'inf'
  if (n === -Infinity) return '-inf'
  if (n !== n) return 'nan'
  const a = Math.abs(n)
  if (a && (a < 1e-4 || a >= 1e16)) return n.toExponential().replace(/e([-+])(\d)$/, 'e$10$2')
  return Number.isInteger(n) ? n.toFixed(1) : String(n)
}
export function repr(v: Val): string {
  if (typeof v === 'string') {
    const q = v.includes("'") && !v.includes('"') ? '"' : "'"
    return (
      q +
      v
        .replaceAll('\\', '\\\\')
        .replaceAll('\n', '\\n')
        .replaceAll(q, '\\' + q) +
      q
    )
  }
  if (
    isThing(v) &&
    v.t === 'obj' &&
    isKind(v.cls, errors.get('BaseException')!) &&
    !v.cls.parts.has('__repr__')
  )
    return v.cls.name + '(' + (v.parts.get('args') as List).v.map(repr).join(', ') + ')'
  return str(v)
}
export function str(v: Val): string {
  if (v === null) return 'None'
  if (typeof v === 'boolean') return v ? 'True' : 'False'
  if (typeof v !== 'object') return String(v)
  switch (v.t) {
    case 'real':
      return fixed(v.n)
    case 'list':
      return '[' + v.v.map(repr).join(', ') + ']'
    case 'deque':
      return (
        'deque([' +
        v.v.map(repr).join(', ') +
        ']' +
        (v.max === undefined ? '' : `, maxlen=${v.max}`) +
        ')'
      )
    case 'tuple':
      return '(' + v.v.map(repr).join(', ') + (v.v.length === 1 ? ',)' : ')')
    case 'set':
      return v.v.length ? '{' + v.v.map(repr).join(', ') + '}' : 'set()'
    case 'dict':
      return '{' + [...v.m.values()].map(([k, x]) => repr(k) + ': ' + repr(x)).join(', ') + '}'
    case 'range':
      return `range(${v.from}, ${v.to}${v.by === 1 ? '' : ', ' + v.by})`
    case 'obj': {
      if (!isKind(v.cls, errors.get('BaseException')!)) return `<${v.cls.name}>`
      const { v: args } = v.parts.get('args') as List
      return args.length === 1
        ? v.cls.name === 'KeyError'
          ? repr(args[0])
          : str(args[0])
        : args.length
          ? str(list(args, 'tuple'))
          : ''
    }
    case 'class':
      return `<class '${v.name}'>`
    case 'fn':
      return `<function ${v.code.name}>`
    case 'thread':
      return `<Thread(${v.name})>`
    default:
      return `<${v.t}>`
  }
}
export const typeName = (v: Val): string =>
  v === null
    ? 'NoneType'
    : typeof v === 'number'
      ? 'int'
      : typeof v === 'string'
        ? 'str'
        : typeof v === 'boolean'
          ? 'bool'
          : v.t === 'real'
            ? 'float'
            : v.t === 'obj'
              ? v.cls.name
              : v.t === 'fn' || v.t === 'bound' || v.t === 'nat'
                ? 'function'
                : v.t === 'coro' || v.t === 'todo'
                  ? 'coroutine'
                  : v.t
export const truth = (v: Val): boolean => {
  if (!isThing(v)) return !!v
  if (v.t === 'real') return v.n !== 0
  if (v.t === 'list' || v.t === 'tuple' || v.t === 'set' || v.t === 'deque') return v.v.length > 0
  if (v.t === 'dict') return v.m.size > 0
  if (v.t === 'range') return spanSize(v) > 0
  return true
}
export const spanSize = (r: Span) => Math.max(0, Math.ceil((r.to - r.from) / r.by))
export function same(a: Val, b: Val): boolean {
  if (a === b) return true
  const x = num(a),
    y = num(b)
  if (x !== null && y !== null) return x === y
  if (!isThing(a) || !isThing(b)) return false
  if ('v' in a && 'v' in b && a.t === b.t && Array.isArray(a.v) && Array.isArray(b.v)) {
    const [p, q] = [a.v as Val[], b.v as Val[]]
    if (a.t === 'set') return p.length === q.length && p.every((i) => q.some((j) => same(i, j)))
    return p.length === q.length && p.every((i, n) => same(i, q[n]))
  }
  if (a.t === 'dict' && b.t === 'dict')
    return a.m.size === b.m.size && [...a.m].every(([k, [, v]]) => b.m.has(k) && same(v, b.m.get(k)![1]))
  return false
}
export function order(a: Val, b: Val): number {
  const x = num(a),
    y = num(b)
  if (x !== null && y !== null) return x - y
  if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0
  if (isThing(a) && isThing(b) && (a.t === 'tuple' || a.t === 'list') && a.t === b.t) {
    for (let i = 0; i < a.v.length && i < (b as List).v.length; i++) {
      const n = same(a.v[i], (b as List).v[i]) ? 0 : order(a.v[i], (b as List).v[i])
      if (n) return n
    }
    return a.v.length - (b as List).v.length
  }
  return raise(
    'TypeError',
    `'<' not supported between instances of '${typeName(a)}' and '${typeName(b)}'`,
  )
}
// The key of a value in a dictionary
export const keyOf = (v: Val): string => {
  const n = num(v)
  if (n !== null) return 'n' + n
  if (typeof v === 'string') return 's' + v
  if (v === null) return 'none'
  const x = v as Thing
  if (x.t === 'tuple') return 't' + x.v.map(keyOf).join('\u0001')
  if (x.t === 'thread') return 'th' + x.id
  if (x.t === 'list' || x.t === 'dict' || x.t === 'set')
    return raise('TypeError', `unhashable type: '${x.t}'`)
  if (!('mark' in x)) Object.defineProperty(x, 'mark', { value: 'o' + ++marks, enumerable: true })
  return (x as { mark?: string }).mark!
}
let marks = 0
// {n:.2f}, {name:>8}, {n:,} and their friends
export function format(v: Val, how: string): string {
  if (!how) return str(v)
  const m = how.match(/^(?:(.)?([<>^=]))?([-+ ])?(0)?(\d+)?([,_])?(?:\.(\d+))?([dfsge%])?$/)
  if (!m) return raise('ValueError', `Invalid format specifier '${how}'`)
  const [, fill, side, sign, zero, wide, comma, digits, kind] = m
  let s: string
  const n = num(v)
  if (n !== null && typeof v !== 'boolean') {
    if (kind === '%') s = (n * 100).toFixed(+(digits ?? 6)) + '%'
    else if (kind === 'f' || (digits !== undefined && kind !== 'g')) s = n.toFixed(+(digits ?? 6))
    else if (kind === 'e') s = n.toExponential(+(digits ?? 6)).replace(/e([-+])(\d)$/, 'e$10$2')
    else s = kind === 'g' ? String(+n.toPrecision(+(digits ?? 6))) : str(v)
    if (comma) s = s.replace(/^-?\d+/, (x) => x.replace(/\B(?=(\d{3})+$)/g, comma))
    if (sign === '+' && n >= 0) s = '+' + s
  } else s = digits !== undefined ? str(v).slice(0, +digits) : str(v)
  const gap = Math.max(0, +(wide ?? 0) - s.length)
  if (!gap) return s
  if (zero && !side) return s[0] === '-' ? '-' + '0'.repeat(gap) + s.slice(1) : '0'.repeat(gap) + s
  const f = fill ?? ' ',
    where = side ?? (n !== null ? '>' : '<')
  return where === '>'
    ? f.repeat(gap) + s
    : where === '^'
      ? f.repeat(gap >> 1) + s + f.repeat(gap - (gap >> 1))
      : s + f.repeat(gap)
}
