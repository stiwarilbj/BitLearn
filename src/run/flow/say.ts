// The small language between ${{ and }}: names, comparisons and a dozen functions. The rules are those
// of GitHub Actions, and tests/flow.test.mjs compares the answers with GitHub's own evaluator.
export type Data = string | number | boolean | null | Data[] | { [key: string]: Data }
export type Names = Record<string, Data>
type Bag = { [key: string]: Data }
export class Wrong extends Error {}

type Token = { k: 'num' | 'str' | 'name' | 'op' | 'end'; s: string; at: number }
type Node =
  | { n: 'lit'; v: Data }
  | { n: 'name'; id: string; at: number }
  | { n: 'at'; of: Node; key: Node }
  | { n: 'all'; of: Node }
  | { n: 'call'; id: string; args: Node[] }
  | { n: 'not'; x: Node }
  | { n: 'op'; op: string; a: Node; b: Node }

const literals: Record<string, Data> = { true: true, false: false, null: null, NaN: NaN, Infinity }
function tokens(text: string): Token[] {
  const out: Token[] = [],
    rule =
      /\s+|('(?:[^']|'')*')|([-+]?(?:0x[\da-f]+|0o[0-7]+|\d+(?:\.\d+)?(?:e[-+]?\d+)?|\.\d+)(?![\w]))|([a-z_][\w-]*)|(&&|\|\||==|!=|<=|>=|[<>!().,[\]*])/iy
  let at = 0
  while (at < text.length) {
    rule.lastIndex = at
    const m = rule.exec(text)
    if (!m) {
      const odd = text.slice(at).match(/^("[^"]*"|'.*|[^\s]+)/)![0]
      throw new Wrong(
        `Unexpected symbol: '${odd}'. Located at position ${at + 1} within expression: ${text}`,
      )
    }
    if (m[1]) out.push({ k: 'str', s: m[1].slice(1, -1).replaceAll("''", "'"), at })
    else if (m[2]) out.push({ k: 'num', s: m[2], at })
    else if (m[3]) out.push({ k: 'name', s: m[3], at })
    else if (m[4]) out.push({ k: 'op', s: m[4], at })
    at += m[0].length
  }
  out.push({ k: 'end', s: '', at })
  return out
}
// How many arguments each function takes. The last five only make sense in an `if`.
const functions: Record<string, [least: number, most: number]> = {
  contains: [2, 2],
  startswith: [2, 2],
  endswith: [2, 2],
  format: [1, 255],
  join: [1, 2],
  tojson: [1, 1],
  fromjson: [1, 1],
  case: [3, 255],
  hashfiles: [1, 255],
  success: [0, 0],
  failure: [0, 0],
  always: [0, 0],
  cancelled: [0, 0],
}
export const statusWords = /\b(success|failure|always|cancelled)\s*\(/i

export function parse(source: string, names: readonly string[]): Node {
  const text = source.trim()
  const all = tokens(text)
  let i = 0
  const is = (s: string) => all[i].k === 'op' && all[i].s === s,
    take = (s: string) => is(s) && !!++i
  const lost = (t: Token): never => {
    throw new Wrong(
      t.k === 'end'
        ? `Unexpected end of expression: '${text.split(/\s+/).at(-1) ?? ''}'`
        : `Unexpected symbol: '${t.s}'`,
    )
  }
  const need = (s: string) => void (take(s) || lost(all[i]))
  const level = (ops: string[], next: () => Node) => (): Node => {
    let a = next()
    while (all[i].k === 'op' && ops.includes(all[i].s)) {
      const op = all[i++].s
      a = { n: 'op', op, a, b: next() }
    }
    return a
  }
  function atom(): Node {
    const t = all[i++]
    if (t.k === 'str') return { n: 'lit', v: t.s }
    if (t.k === 'num') return { n: 'lit', v: Number(t.s) }
    if (t.k === 'op' && t.s === '(') {
      const x = either()
      need(')')
      return x
    }
    if (t.k !== 'name') return lost(t)
    if (Object.hasOwn(literals, t.s)) return { n: 'lit', v: literals[t.s] }
    if (take('(')) {
      const id = t.s.toLowerCase(),
        range = functions[id]
      if (!range) throw new Wrong(`Unrecognized function: '${t.s}'`)
      const args: Node[] = []
      if (!is(')'))
        do args.push(either())
        while (take(','))
      need(')')
      if (args.length < range[0]) throw new Wrong(`Too few parameters supplied: '${t.s}'`)
      if (args.length > range[1]) throw new Wrong(`Too many parameters supplied: '${t.s}'`)
      return { n: 'call', id, args }
    }
    if (!names.includes(t.s.toLowerCase())) throw new Wrong(`Unrecognized named-value: '${t.s}'`)
    return { n: 'name', id: t.s.toLowerCase(), at: t.at }
  }
  function chain(): Node {
    let x = atom()
    for (;;) {
      if (take('.')) {
        if (take('*')) x = { n: 'all', of: x }
        else {
          const t = all[i++]
          if (t.k !== 'name') return lost(t)
          x = { n: 'at', of: x, key: { n: 'lit', v: t.s } }
        }
      } else if (take('[')) {
        if (take('*')) x = { n: 'all', of: x }
        else x = { n: 'at', of: x, key: either() }
        need(']')
      } else return x
    }
  }
  const not = (): Node => (take('!') ? { n: 'not', x: not() } : chain())
  const order = level(['<', '<=', '>', '>='], not),
    equal = level(['==', '!='], order),
    both = level(['&&'], equal),
    either = level(['||'], both)
  const x = either()
  if (all[i].k !== 'end') lost(all[i])
  return x
}

const isBag = (v: Data | undefined): v is Bag => typeof v === 'object' && v !== null && !Array.isArray(v)
export const truth = (v: Data) =>
  !(v === false || v === null || v === '' || v === 0 || (typeof v === 'number' && isNaN(v)))
const number = (v: Data): number => {
  if (v === null) return 0
  if (typeof v === 'boolean') return v ? 1 : 0
  if (typeof v === 'number') return v
  if (typeof v !== 'string') return NaN
  return v.trim() ? Number(v) : 0
}
// How a value looks in the middle of a text
export const text = (v: Data | undefined): string =>
  v === null || v === undefined
    ? ''
    : Array.isArray(v)
      ? 'Array'
      : typeof v === 'object'
        ? 'Object'
        : typeof v === 'number'
          ? Object.is(v, -0)
            ? '0'
            : String(Number.isInteger(v) ? v : +v.toPrecision(15))
          : String(v)
// Texts are equal no matter how they're written: 'Main' == 'main'. Different kinds become numbers first.
export function same(a: Data, b: Data): boolean {
  if (typeof a === 'string' && typeof b === 'string') return a.toUpperCase() === b.toUpperCase()
  const [x, y] = [a, b].map((v) => (typeof v === 'object' && v !== null ? 'thing' : typeof v))
  if (x === 'thing' || y === 'thing') return a === b
  if (x === y) return a === b
  return number(a) === number(b)
}
const less = (a: Data, b: Data): number => {
  if (typeof a === 'string' && typeof b === 'string') {
    const [x, y] = [a.toUpperCase(), b.toUpperCase()]
    return x < y ? -1 : x > y ? 1 : 0
  }
  if (a === b) return 0
  const [x, y] = [number(a), number(b)]
  return x < y ? -1 : x > y ? 1 : x === y ? 0 : NaN
}
const get = (v: Data | undefined, key: Data): Data => {
  if (Array.isArray(v)) return v[Math.trunc(number(key))] ?? null
  if (!isBag(v)) return null
  const want = text(key).toLowerCase(),
    found = Object.keys(v).find((k) => k.toLowerCase() === want)
  return found === undefined ? null : v[found]
}

export type Helpers = {
  success?: () => boolean
  failure?: () => boolean
  cancelled?: () => boolean
  hash?: (patterns: string[]) => string
}
export function work(x: Node, names: Names, help: Helpers = {}): Data {
  const go = (y: Node): Data => work(y, names, help)
  switch (x.n) {
    case 'lit':
      return x.v
    case 'name':
      return names[x.id] ?? null
    case 'not':
      return !truth(go(x.x))
    case 'all': {
      const v = go(x.of)
      return Array.isArray(v) ? v : isBag(v) ? Object.values(v) : []
    }
    case 'at': {
      const v = go(x.of),
        key = go(x.key)
      // After a star, the next name is taken from everything in the list.
      if (x.of.n === 'all' || (x.of.n === 'at' && star(x.of)))
        return Array.isArray(v) ? v.map((y) => get(y, key)).filter((y) => y !== null) : []
      return get(v, key)
    }
    case 'op': {
      const a = go(x.a)
      if (x.op === '&&') return truth(a) ? go(x.b) : a
      if (x.op === '||') return truth(a) ? a : go(x.b)
      const b = go(x.b)
      if (x.op === '==') return same(a, b)
      if (x.op === '!=') return !same(a, b)
      const d = less(a, b)
      return x.op === '<' ? d < 0 : x.op === '<=' ? d <= 0 : x.op === '>' ? d > 0 : d >= 0
    }
    case 'call':
      return call(x.id, x.args, go, help)
  }
}
const star = (x: Node): boolean => x.n === 'all' || (x.n === 'at' && star(x.of))
function call(id: string, args: Node[], go: (x: Node) => Data, help: Helpers): Data {
  if (id === 'case') {
    for (let i = 0; i + 1 < args.length; i += 2) if (go(args[i]) === true) return go(args[i + 1])
    return args.length % 2 ? go(args.at(-1)!) : null
  }
  const v = args.map(go),
    low = (d: Data) => text(d).toLowerCase()
  switch (id) {
    case 'contains':
      return Array.isArray(v[0])
        ? v[0].some((y) => same(y, v[1]))
        : !isBag(v[0]) && low(v[0]).includes(low(v[1]))
    case 'startswith':
      return low(v[0]).startsWith(low(v[1]))
    case 'endswith':
      return low(v[0]).endsWith(low(v[1]))
    case 'join':
      return Array.isArray(v[0])
        ? v[0].map(text).join(v.length > 1 ? text(v[1]) : ',')
        : isBag(v[0])
          ? ''
          : text(v[0])
    case 'format':
      return text(v[0]).replace(/\{\{|\}\}|\{(\d+)\}/g, (s, n?: string) => {
        if (n === undefined) return s[0]
        if (+n + 1 >= v.length)
          throw new Wrong(
            `The following format string references more arguments than were supplied: ${text(v[0])}`,
          )
        return text(v[+n + 1])
      })
    case 'tojson':
      return JSON.stringify(v[0], null, 2)
    case 'fromjson':
      try {
        return JSON.parse(text(v[0])) as Data
      } catch {
        throw new Wrong(`Error parsing JSON: ${text(v[0]).slice(0, 60)}`)
      }
    case 'hashfiles':
      return help.hash?.(v.map(text)) ?? ''
    case 'success':
      return help.success?.() ?? true
    case 'failure':
      return help.failure?.() ?? false
    case 'cancelled':
      return help.cancelled?.() ?? false
    default:
      return true
  }
}

// Two closing braces inside quotes don't end an expression.
const gap = /\$\{\{((?:'[^']*'|[^'])*?)\}\}/g
export const gaps = (s: string) => [...s.matchAll(gap)].map((m) => ({ x: m[1], at: m.index }))
// Fills the gaps in a text. If the whole text is one expression, its value keeps its kind.
export function fill(s: string, names: Names, help?: Helpers): Data {
  const known = Object.keys(names),
    whole = s.match(/^\s*\$\{\{((?:'[^']*'|[^'])*?)\}\}\s*$/)
  if (whole) return work(parse(whole[1], known), names, help)
  return s.replace(gap, (_, x: string) => text(work(parse(x, known), names, help)))
}
// An `if` may leave out the braces.
export const asIf = (s: string) => {
  const m = s.match(/^\s*\$\{\{((?:'[^']*'|[^'])*?)\}\}\s*$/)
  return m ? m[1] : s
}
