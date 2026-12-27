// A small C compiler. It turns a program into JavaScript that works on real bytes: numbers wrap
// around, pointers are addresses and structs have padding. The tests compare it with gcc.
type Type =
  | { k: 'int'; size: 1 | 2 | 4 | 8; signed: boolean }
  | { k: 'float'; size: 4 | 8 }
  | { k: 'ptr'; to: Type; size: 8 }
  | { k: 'array'; of: Type; n: number; size: number }
  | {
      k: 'struct'
      name: string
      fields: { name: string; t: Type; at: number }[]
      size: number
      align: number
    }
  | { k: 'fn'; ret: Type; args: Type[]; open?: boolean; size: 0 }
  | { k: 'void'; size: 0 }
// `v` is the value, and `a` the address, if it has one.
type Val = { t: Type; v: string; a?: string }
class Wrong extends Error {
  line: number
  constructor(text: string, line: number) {
    super(text)
    this.line = line
  }
}
const num = (size: 1 | 2 | 4 | 8, signed = true): Type => ({ k: 'int', size, signed })
const int = num(4),
  char = num(1),
  long = num(8),
  size_t = num(8, false),
  double: Type = { k: 'float', size: 8 },
  none: Type = { k: 'void', size: 0 }
const ptr = (to: Type): Type => ({ k: 'ptr', to, size: 8 })
const array = (of: Type, n: number): Type => ({ k: 'array', of, n, size: of.size * n })
const align = (t: Type): number =>
  t.k === 'array' ? align(t.of) : t.k === 'struct' ? t.align : t.size || 1
const round = (n: number, by: number) => Math.ceil(n / by) * by
const wide = (t: Type) => t.k === 'int' && t.size === 8
const text = ptr(char)
const fn = (ret: Type, ...args: Type[]): Type => ({ k: 'fn', ret, args, size: 0 })
const library: Record<string, Type> = {
  printf: { ...(fn(int, text) as object), open: true } as Type,
  sprintf: { ...(fn(int, text, text) as object), open: true } as Type,
  puts: fn(int, text),
  putchar: fn(int, int),
  malloc: fn(ptr(none), size_t),
  calloc: fn(ptr(none), size_t, size_t),
  realloc: fn(ptr(none), ptr(none), size_t),
  free: fn(none, ptr(none)),
  strlen: fn(size_t, text),
  strcpy: fn(text, text, text),
  strncpy: fn(text, text, text, size_t),
  strcat: fn(text, text, text),
  strcmp: fn(int, text, text),
  memcpy: fn(ptr(none), ptr(none), ptr(none), size_t),
  memset: fn(ptr(none), ptr(none), int, size_t),
  abs: fn(int, int),
  sqrt: fn(double, double),
  pow: fn(double, double, double),
  exit: fn(none, int),
}
const suffix = (t: Type) =>
  t.k === 'int' ? (t.signed ? 'i' : 'u') + t.size : t.k === 'float' ? 'f' + t.size : 'p8'

type Token = { s: string; k: 'id' | 'num' | 'str' | 'chr' | 'op' | 'end'; line: number }
let standard = new Map<string, Token[]>()
function scan(src: string, first = 1): Token[] {
  const out: Token[] = [],
    macros = new Map(standard)
  let line = first,
    i = 0
  const rule =
    /(\s+|\/\/[^\n]*|\/\*[^]*?\*\/)|(#[^\n]*)|([A-Za-z_]\w*)|(0[xX][\da-fA-F]+[uUlL]*|\d+\.?\d*(?:[eE][-+]?\d+)?[uUlLfF]*|\.\d+[fF]?)|("(?:\\.|[^"\\\n])*")|('(?:\\.|[^'\\\n])')|(->|\+\+|--|<<=|>>=|<<|>>|<=|>=|==|!=|&&|\|\||[-+*/%&|^]=|[-+*/%&|^~!<>=?:;,.()[\]{}])/y
  while (i < src.length) {
    rule.lastIndex = i
    const m = rule.exec(src)
    if (!m) throw new Wrong(`unexpected character “${src[i]}”`, line)
    const s = m[0]
    if (m[2]) {
      const d = s.replace(/\/\/.*|\/\*.*?\*\//g, '').match(/^#\s*define\s+(\w+)\s+(.+?)\s*$/)
      if (d) macros.set(d[1], scan(d[2]).slice(0, -1))
      else if (!/^#\s*include/.test(s))
        throw new Wrong('only #include and simple #define work here', line)
    } else if (m[3] && macros.has(s)) out.push(...macros.get(s)!.map((t) => ({ ...t, line })))
    else if (!m[1])
      out.push({ s, line, k: m[3] ? 'id' : m[4] ? 'num' : m[5] ? 'str' : m[6] ? 'chr' : 'op' })
    line += s.split('\n').length - 1
    i += s.length
  }
  return [...out, { s: 'the end of the program', k: 'end', line }]
}
// The borders of the number types, as in limits.h
standard = new Map(
  Object.entries({
    INT_MAX: '2147483647',
    INT_MIN: '(-2147483647 - 1)',
    UINT_MAX: '4294967295u',
    CHAR_MAX: '127',
    CHAR_MIN: '-128',
    UCHAR_MAX: '255',
  }).map(([name, value]) => [name, scan(value).slice(0, -1)]),
)
const escapes: Record<string, string> = { n: '\n', t: '\t', '0': '\0', r: '\r', a: '\x07' }
// Text is stored as UTF-8 bytes, one character of the string for each byte.
const plain = (s: string) =>
  String.fromCharCode(...new TextEncoder().encode(s.slice(1, -1))).replace(
    /\\(x[\da-fA-F]{1,2}|.)/g,
    (_, c: string) =>
      c[0] === 'x' && c.length > 1 ? String.fromCharCode(parseInt(c.slice(1), 16)) : (escapes[c] ?? c),
  )
const words = new Set(
  'void char short int long float double signed unsigned struct enum const static bool size_t'.split(
    ' ',
  ),
)
const fixed: Record<string, Type> = {
  uint8_t: num(1, false),
  uint16_t: num(2, false),
  uint32_t: num(4, false),
  uint64_t: num(8, false),
  int8_t: num(1),
  int16_t: num(2),
  int32_t: int,
  int64_t: long,
}

// `before` holds code that the reader doesn’t have to look at. Its lines count backward from 0.
export function compile(text: string, before = ''): string {
  const src = before ? before + '\n' + text : text
  const list = scan(src, before ? -(before.split('\n').length - 1) : 1)
  let at = 0,
    frame = 0,
    data = 4096,
    ret: Type = none
  const scopes: Map<string, { t: Type; a: string; fixed?: number }>[] = [new Map()]
  const types = new Map<string, Type>(Object.entries(fixed)),
    structs = new Map<string, Type>(),
    start: string[] = [],
    code: string[] = []
  const peek = () => list[at].s,
    is = (s: string) => list[at].s === s && list[at].k !== 'str'
  const wrong = (m: string): never => {
    throw new Wrong(m, list[Math.min(at, list.length - 1)].line)
  }
  const next = () => list[at++]
  const take = (s: string) => (is(s) ? !!next() : false)
  const need = (s: string) => {
    // A missing semicolon belongs to the line before.
    if (!is(s))
      throw new Wrong(`expected “${s}” before “${peek()}”`, list[s === ';' && at ? at - 1 : at].line)
    at++
  }
  const name = () => (list[at].k === 'id' ? next().s : wrong(`expected a name before “${peek()}”`))
  const find = (s: string) => scopes.findLast((m) => m.has(s))?.get(s)
  const string = (s: string) => {
    const a = data
    data += s.length + 1
    start.push(`put(${a},${JSON.stringify(s)})`)
    return a
  }

  // Conversions between types
  const to = (x: Val, t: Type): string => {
    const f = x.t
    if (f.k === 'array') return to({ t: ptr(f.of), v: x.a! }, t)
    if (t.k === 'struct')
      return f.k === 'struct' && f.name === t.name ? x.a! : wrong('these types don’t match')
    if (f.k === 'struct' || f.k === 'void') return wrong('this value can’t be used here')
    if (t.k === 'ptr')
      return f.k === 'ptr' ? x.v : f.k === 'int' ? `Number(${x.v})` : wrong('not a pointer')
    if (t.k === 'float') {
      const v = wide(f) ? `Number(${x.v})` : x.v
      return t.size === 4 && !(f.k === 'float' && f.size === 4) ? `Math.fround(${v})` : v
    }
    if (t.k !== 'int') return x.v
    if (f.k === 'ptr' && t.size < 8) return wrong('an address doesn’t fit into this type')
    if (f.k === 'int' && f.size === t.size && f.signed === t.signed) return x.v
    if (t.size === 8) {
      const v = wide(f) ? x.v : f.k === 'float' ? `BigInt(Math.trunc(${x.v}))` : `BigInt(${x.v})`
      return t.signed ? `BigInt.asIntN(64,${v})` : `BigInt.asUintN(64,${v})`
    }
    const v = wide(f) ? `Number(BigInt.asIntN(32,${x.v}))` : f.k === 'float' ? `Math.trunc(${x.v})` : x.v
    if (f.k === 'int' && f.size < t.size && (t.signed || !f.signed)) return v
    return t.size === 4
      ? `(${v}${t.signed ? '|0' : '>>>0'})`
      : t.signed
        ? `(${v}<<${32 - 8 * t.size}>>${32 - 8 * t.size})`
        : `(${v}&${t.size === 1 ? 255 : 65535})`
  }
  const load = (t: Type, a: string): Val =>
    t.k === 'array' || t.k === 'struct' ? { t, v: a, a } : { t, v: `ld.${suffix(t)}(${a})`, a }
  const store = (t: Type, a: string, x: Val) =>
    t.k === 'struct' ? `copy(${a},${to(x, t)},${t.size})` : `st.${suffix(t)}(${a},${to(x, t)})`
  const flat = (x: Val): Val => (x.t.k === 'array' ? { t: ptr(x.t.of), v: x.a! } : x)
  const truth = (x: Val) => {
    const f = flat(x)
    if (f.t.k === 'struct' || f.t.k === 'void') wrong('this can’t be true or false')
    return `!!(${f.v})`
  }
  const common = (a: Type, b: Type): Type => {
    if (a.k === 'float' || b.k === 'float')
      return a.k === 'float' && b.k === 'float' && a.size === 4 && b.size === 4
        ? a
        : a.k === 'float' && a.size === 4 && b.k === 'int'
          ? a
          : b.k === 'float' && b.size === 4 && a.k === 'int'
            ? b
            : double
    if (a.k !== 'int' || b.k !== 'int') return wrong('these types don’t go together')
    if (a.size < 4) a = int
    if (b.size < 4) b = int
    if (a.k !== 'int' || b.k !== 'int') return int
    const size = Math.max(a.size, b.size) as 4 | 8
    return num(size, !((a.size === size && !a.signed) || (b.size === size && !b.signed)))
  }
  const math = (op: string, l: Val, r: Val): Val => {
    const a = flat(l),
      b = flat(r)
    if (/^(==|!=|<|>|<=|>=)$/.test(op)) {
      const t = a.t.k === 'ptr' || b.t.k === 'ptr' ? ptr(none) : common(a.t, b.t)
      return { t: int, v: `(+(${to(a, t)}${op}${to(b, t)}))` }
    }
    if (a.t.k === 'ptr' || b.t.k === 'ptr') {
      if (op === '-' && a.t.k === 'ptr' && b.t.k === 'ptr')
        return { t: long, v: `BigInt((${a.v}-${b.v})/${a.t.to.size})` }
      const [p, n] = a.t.k === 'ptr' ? [a, b] : [b, a]
      if (p.t.k !== 'ptr' || n.t.k !== 'int' || !/^[+-]$/.test(op))
        return wrong('pointers can’t do that')
      return { t: p.t, v: `(${p.v}${op}Number(${n.v})*${p.t.to.size || 1})` }
    }
    const shift = op === '<<' || op === '>>'
    const t = shift ? common(a.t, int) : common(a.t, b.t)
    const x = to(a, t)
    if (t.k === 'float') {
      if (/[%&|^<>]/.test(op)) wrong(`“${op}” needs whole numbers`)
      const v = `(${x}${op}${to(b, t)})`
      return { t, v: t.size === 4 ? `Math.fround${v}` : v }
    }
    if (t.k !== 'int') return wrong('these types don’t go together')
    const y = shift ? (wide(t) ? `BigInt(${b.v})` : `Number(${b.v})`) : to(b, t)
    if (wide(t)) {
      const v = op === '/' || op === '%' ? `(${x}${op}safe(${y}))` : `(${x}${op}${y})`
      return { t, v: `BigInt.as${t.signed ? 'Int' : 'Uint'}N(64,${v})` }
    }
    const v =
      op === '*'
        ? `Math.imul(${x},${y})`
        : op === '/' || op === '%'
          ? `(${x}${op}safe(${y}))`
          : op === '>>' && !t.signed
            ? `(${x}>>>${y})`
            : `(${x}${op}${y})`
    return { t, v: `(${v}${t.signed ? '|0' : '>>>0'})` }
  }

  // Types and declarations
  const typed = () => list[at].k === 'id' && (words.has(peek()) || types.has(peek()))
  function base(): Type {
    const seen: string[] = []
    let t: Type | undefined
    while (typed()) {
      const s = peek()
      if (types.has(s) && (t || seen.length)) break
      at++
      if (s === 'const' || s === 'static') continue
      if (s === 'enum') {
        if (list[at].k === 'id' && !is('{')) types.set(next().s, int)
        t = int
        continue
      }
      if (s === 'struct') {
        const tag = list[at].k === 'id' ? next().s : 'struct ' + at
        t = is('{') ? struct(tag) : (structs.get(tag) ?? forward(tag))
      } else if (types.has(s)) t = types.get(s)
      else seen.push(s)
    }
    if (t) return t
    const has = (s: string) => seen.includes(s)
    if (has('void')) return none
    if (has('size_t')) return size_t
    if (has('double')) return double
    if (has('float')) return { k: 'float', size: 4 }
    const size = has('char') || has('bool') ? 1 : has('short') ? 2 : has('long') ? 8 : 4
    if (!seen.length) wrong(`expected a type before “${peek()}”`)
    return num(size, !has('unsigned') && !has('bool'))
  }
  // A struct may point to itself before it is complete.
  function forward(tag: string): Type {
    const t: Type = { k: 'struct', name: tag, fields: [], size: 0, align: 1 }
    structs.set(tag, t)
    return t
  }
  function struct(tag: string): Type {
    const t = (structs.get(tag) ?? forward(tag)) as Extract<Type, { k: 'struct' }>
    need('{')
    while (!take('}')) {
      const b = base()
      do {
        const [n, f] = declare(b)
        t.align = Math.max(t.align, align(f))
        const a = round(t.size, align(f))
        t.fields.push({ name: n, t: f, at: a })
        t.size = a + f.size
      } while (take(','))
      need(';')
    }
    t.size = round(t.size, t.align)
    return t
  }
  function declare(b: Type): [string, Type] {
    let t = b
    while (take('*')) {
      t = ptr(t)
      take('const')
    }
    const n = name()
    return [n, sized(t)]
  }
  function sized(t: Type): Type {
    if (!take('[')) return t
    const n = is(']') ? 0 : constant()
    need(']')
    return array(sized(t), n)
  }
  const constant = () => {
    const x = binary(0)
    // Only plain arithmetic is worked out here, before the program runs.
    const other = x.v.replace(/\b(BigInt|asIntN|asUintN|Number|Math|trunc|imul|safe|\d\w*)\b/g, '')
    if (/[^\s\d()+\-*/%<>=!&|^~?:.,]/.test(other)) wrong('expected a fixed number here')
    const n = Number(new Function('BigInt', 'safe', 'return ' + x.v)(BigInt, (y: number) => y))
    return Number.isInteger(n) ? n : wrong('expected a whole number')
  }
  const cast = (): Type => {
    let t = base()
    while (take('*')) t = ptr(t)
    return t
  }

  // Expressions
  const levels = ['||', '&&', '|', '^', '&', '== !=', '< > <= >=', '<< >>', '+ -', '* / %'].map((l) =>
    l.split(' '),
  )
  function binary(level: number): Val {
    if (level === levels.length) return unary()
    let l = binary(level + 1)
    while (list[at].k === 'op' && levels[level].includes(peek())) {
      const op = next().s,
        r = binary(level + 1)
      l = level < 2 ? { t: int, v: `(+(${truth(l)}${op}${truth(r)}))` } : math(op, l, r)
    }
    return l
  }
  function expression(): Val {
    const l = binary(0)
    if (take('?')) {
      const a = flat(expression())
      need(':')
      const b = flat(expression())
      const t = a.t.k === 'ptr' ? a.t : b.t.k === 'ptr' ? b.t : common(a.t, b.t)
      return { t, v: `(${truth(l)}?${to(a, t)}:${to(b, t)})` }
    }
    if (list[at].k !== 'op') return l
    if (take('=')) {
      const r = expression()
      if (!l.a || l.t.k === 'array') return wrong('nothing can be stored on the left side of “=”')
      return { t: l.t, v: store(l.t, l.a, r), a: l.t.k === 'struct' ? l.a : undefined }
    }
    const op = peek().match(/^([-+*/%&|^]|<<|>>)=$/)
    if (!op) return l
    at++
    const r = expression()
    if (!l.a) return wrong('nothing can be stored here')
    const now = load(l.t, 'P')
    return { t: l.t, v: `(P=>${store(l.t, 'P', math(op[1], now, r))})(${l.a})` }
  }
  const step = (x: Val, op: string, after: boolean): Val => {
    if (!x.a) return wrong('nothing can be stored here')
    const now: Val = { t: x.t, v: 'X' }
    const more = math(op, now, { t: int, v: '1' })
    return {
      t: x.t,
      v: `(P=>{const X=${load(x.t, 'P').v},Y=${store(x.t, 'P', more)};return ${after ? 'X' : 'Y'}})(${x.a})`,
    }
  }
  function unary(): Val {
    if (list[at].k === 'op') {
      if (take('++')) return step(unary(), '+', false)
      if (take('--')) return step(unary(), '-', false)
      if (take('!')) return { t: int, v: `(+!(${flat(unary()).v}))` }
      if (take('+')) return unary()
      if (take('-')) {
        const x = unary()
        if (x.t.k === 'float') return { t: x.t, v: `(-${x.v})` }
        return math('-', { t: int, v: '0' }, x)
      }
      if (take('~')) return math('^', unary(), { t: int, v: '-1' })
      if (take('&')) {
        const x = unary()
        return x.a ? { t: ptr(x.t), v: x.a } : wrong('this has no address')
      }
      if (take('*')) {
        const x = flat(unary())
        if (x.t.k !== 'ptr') return wrong('this is not a pointer')
        return load(x.t.to, x.v)
      }
      if (
        is('(') &&
        list[at + 1].k === 'id' &&
        (words.has(list[at + 1].s) || types.has(list[at + 1].s))
      ) {
        at++
        const t = cast()
        need(')')
        const x = unary()
        return { t, v: t.k === 'void' ? x.v : to(x, t) }
      }
    }
    if (is('sizeof')) {
      at++
      let size: number
      if (is('(') && (words.has(list[at + 1].s) || types.has(list[at + 1].s))) {
        at++
        let t = cast()
        if (is('[')) t = sized(t)
        need(')')
        size = t.size
      } else size = unary().t.size
      return { t: size_t, v: size + 'n' }
    }
    return postfix()
  }
  function postfix(): Val {
    let x = primary()
    for (;;) {
      if (list[at].k !== 'op') return x
      if (take('[')) {
        const i = expression()
        need(']')
        const p = math('+', x, i)
        if (p.t.k !== 'ptr') return wrong('this can’t be indexed')
        x = load(p.t.to, p.v)
      } else if (is('.') || is('->')) {
        const arrow = next().s === '->'
        const f = arrow ? flat(x) : x
        const t = arrow && f.t.k === 'ptr' ? f.t.to : f.t
        if (t.k !== 'struct' || (!arrow && !f.a)) return wrong('this is not a struct')
        const n = name(),
          field = t.fields.find((y) => y.name === n)
        if (!field) return wrong(`struct ${t.name} has no “${n}”`)
        x = load(field.t, `(${arrow ? f.v : f.a}+${field.at})`)
      } else if (take('++')) x = step(x, '+', true)
      else if (take('--')) x = step(x, '-', true)
      else return x
    }
  }
  function primary(): Val {
    const t = next()
    if (t.k === 'num') {
      const s = t.s.toLowerCase()
      if (!s.startsWith('0x') && /[.e]|f$/.test(s))
        return s.endsWith('f')
          ? { t: { k: 'float', size: 4 }, v: `Math.fround(${parseFloat(s)})` }
          : { t: double, v: String(parseFloat(s)) }
      const n = BigInt(s.replace(/[ul]+$/, '')),
        u = /u/.test(s.replace(/^0x[\da-f]+/, '')),
        big = /l/.test(s) || n > (u || s.startsWith('0x') ? 0xffffffffn : 0x7fffffffn)
      return big ? { t: num(8, !u), v: n + 'n' } : { t: num(4, !(u || n > 0x7fffffffn)), v: String(n) }
    }
    if (t.k === 'chr') return { t: int, v: String((plain(t.s).charCodeAt(0) << 24) >> 24) }
    if (t.k === 'str') {
      let s = plain(t.s)
      while (list[at].k === 'str') s += plain(next().s)
      const a = String(string(s))
      return { t: array(char, s.length + 1), v: a, a }
    }
    if (t.k === 'op' && t.s === '(') {
      const x = expression()
      need(')')
      return x
    }
    if (t.k === 'id') {
      if (t.s === 'NULL') return { t: ptr(none), v: '0' }
      if (t.s === 'true' || t.s === 'false') return { t: int, v: t.s === 'true' ? '1' : '0' }
      if (is('(')) return call(t.s)
      const x = find(t.s)
      if (x?.fixed !== undefined) return { t: int, v: `(${x.fixed})` }
      if (x) return load(x.t, x.a)
      at--
      return wrong(`“${t.s}” was never declared`)
    }
    at--
    return wrong(`didn’t expect “${t.s}” here`)
  }
  function call(f: string): Val {
    const line = list[at].line
    at++
    const given: Val[] = []
    while (!is(')')) {
      given.push(flat(expression()))
      if (!take(',')) break
    }
    need(')')
    const t = find(f)?.t ?? library[f]
    if (!t || t.k !== 'fn') throw new Wrong(`the function “${f}” was never declared`, line)
    if (given.length < t.args.length || (given.length > t.args.length && !t.open))
      throw new Wrong(`“${f}” needs ${t.args.length} argument${t.args.length === 1 ? '' : 's'}`, line)
    const args = given.map((x, i) => {
      if (i < t.args.length) return to(x, t.args[i])
      return x.t.k === 'float' ? x.v : x.t.k === 'int' && x.t.size < 4 ? to(x, int) : x.v
    })
    const v = `${find(f) ? 'f_' : 'lib.'}${f}(${args.join(',')})`
    return { t: t.ret, v, a: t.ret.k === 'struct' ? v : undefined }
  }

  // Statements
  const local = (t: Type) => {
    frame = round(frame + t.size, align(t))
    return `(B-${frame})`
  }
  function initial(t: Type, a: string): string {
    if (t.k === 'array' && list[at].k === 'str' && t.of.size === 1)
      return `put(${a},${JSON.stringify(plain(next().s))})`
    if (is('{') && (t.k === 'array' || t.k === 'struct')) {
      at++
      const out = [`zero(${a},${t.size})`]
      let i = 0
      while (!is('}')) {
        const [f, off] = t.k === 'array' ? [t.of, i * t.of.size] : [t.fields[i]?.t, t.fields[i]?.at]
        if (!f || (t.k === 'array' && i >= t.n)) return wrong('too many values')
        out.push(initial(f, `(${a}+${off})`))
        i++
        if (!take(',')) break
      }
      need('}')
      return out.join(';')
    }
    return store(t, a, expression())
  }
  // The size of an array may come from its first value.
  const measure = (t: Type): Type => {
    if (t.k !== 'array' || t.n) return t
    if (list[at].k === 'str') return array(t.of, plain(list[at].s).length + 1)
    let depth = 0,
      n = 1
    for (let i = at; ; i++) {
      const s = list[i].k === 'str' ? '' : list[i].s
      if (list[i].k === 'end') return wrong('expected “}”')
      if (s === '{' || s === '(') depth++
      if (s === '}' || s === ')')
        if (!--depth) return array(t.of, list[i - 1].s === '{' ? 0 : list[i - 1].s === ',' ? n - 1 : n)
      if (s === ',' && depth === 1) n++
    }
  }
  const line = () => `L=${list[at].line};`
  // A static variable lives with the global ones and gets its first value only once.
  const kept = (t: Type) => {
    data = round(data, align(t))
    data += t.size
    return String(data - t.size)
  }
  function variables(): string {
    const lasts = is('static') || (is('const') && list[at + 1].s === 'static')
    const b = base(),
      out: string[] = []
    if (is(';')) {
      at++
      return ''
    }
    do {
      let [n, t] = declare(b)
      if (scopes.at(-1)!.has(n)) wrong(`“${n}” exists already`)
      const set = take('=')
      if (set) t = measure(t)
      const a = lasts ? kept(t) : local(t)
      scopes.at(-1)!.set(n, { t, a })
      if (set) (lasts ? start : out).push(initial(t, a))
    } while (take(','))
    need(';')
    return out.join(';') + ';'
  }
  // Labels stand between the statements of a function. If it has any, its body becomes one big switch.
  let marks = new Map<string, { n: number; line: number; here?: boolean }>()
  const mark = (s: string) => {
    if (!marks.has(s)) marks.set(s, { n: marks.size + 1, line: list[at].line })
    return marks.get(s)!
  }
  function block(whole = false): string {
    scopes.push(new Map())
    let out = ''
    while (!take('}')) {
      if (list[at].k === 'end') wrong('a “}” is missing')
      if (list[at].k === 'id' && list[at + 1].s === ':') {
        if (!whole) wrong('labels inside of other blocks don’t work here')
        const m = mark(name())
        if (m.here) wrong('this label exists already')
        m.here = true
        need(':')
        out += `case ${m.n}:\n`
      } else out += statement() + '\n'
    }
    scopes.pop()
    if (!whole || !marks.size) return `{${out}}`
    for (const [s, m] of marks) if (!m.here) throw new Wrong(`there’s no label “${s}”`, m.line)
    return `{let G=0;J:for(;;){switch(G){case 0:\n${out}}break}}`
  }
  const test = () => {
    need('(')
    const x = truth(expression())
    need(')')
    return x
  }
  function statement(): string {
    const here = line()
    if (take('{')) return block()
    if (take(';')) return ''
    if (typed()) return here + variables()
    if (take('if')) {
      const x = test()
      const yes = statement()
      return `${here}if(${x}){${yes}}` + (take('else') ? `else{${statement()}}` : '')
    }
    if (take('while')) return `${here}while(${test()}){${statement()}}`
    if (take('do')) {
      const body = statement()
      need('while')
      const x = test()
      need(';')
      return `do{${body}}while(${x});`
    }
    if (take('for')) {
      scopes.push(new Map())
      need('(')
      const first = is(';') ? (next(), '') : typed() ? variables() : series(';') + ';'
      const go = is(';') ? 'true' : truth(expression())
      need(';')
      const after = is(')') ? (next(), '') : series(')')
      const body = statement()
      scopes.pop()
      return `${here}${first}for(;${go};${after}){${body}}`
    }
    if (take('switch')) {
      need('(')
      const x = expression()
      need(')')
      need('{')
      let out = `${here}switch(Number(${x.v})){`
      scopes.push(new Map())
      while (!take('}')) {
        if (take('case')) {
          out += `case ${constant()}:`
          need(':')
        } else if (take('default')) {
          need(':')
          out += 'default:'
        } else out += statement()
      }
      scopes.pop()
      return out + '}'
    }
    if (take('goto')) {
      const { n } = mark(name())
      need(';')
      return `${here}{G=${n};continue J}`
    }
    if (is('break') || is('continue')) {
      const s = next().s
      need(';')
      return s + ';'
    }
    if (take('return')) {
      if (take(';')) return 'return;'
      const v = to(expression(), ret)
      need(';')
      return `${here}return ${v};`
    }
    return here + series(';') + ';'
  }
  const series = (end: string) => {
    const out = [expression().v]
    while (take(',')) out.push(expression().v)
    need(end)
    return out.join(',')
  }
  function top() {
    if (take('typedef')) {
      const b = base()
      const [n, t] = declare(b)
      types.set(n, t)
      return need(';')
    }
    if (is('enum') && (list[at + 1].s === '{' || list[at + 2].s === '{')) {
      at++
      if (list[at].k === 'id') types.set(next().s, int)
      need('{')
      let n = 0
      while (!is('}')) {
        const s = name()
        if (take('=')) n = constant()
        scopes[0].set(s, { t: int, a: '0', fixed: n++ })
        if (!take(',')) break
      }
      need('}')
      return need(';')
    }
    const b = base()
    if (take(';')) return
    for (;;) {
      let [n, t] = declare(b)
      if (take('(')) {
        const args: [string, Type][] = []
        while (!is(')')) {
          if (is('void') && list[at + 1].s === ')') {
            at++
            break
          }
          const p = base()
          let q = p
          while (take('*')) q = ptr(q)
          const s = list[at].k === 'id' ? next().s : ''
          const u = sized(q)
          args.push([s, u.k === 'array' ? ptr(u.of) : u])
          if (!take(',')) break
        }
        need(')')
        scopes[0].set(n, { t: { k: 'fn', ret: t, args: args.map((x) => x[1]), size: 0 }, a: '0' })
        if (take(';')) return
        need('{')
        frame = 0
        ret = t
        scopes.push(new Map())
        const put = args.map(([s, u], i) => {
          const a = local(u)
          scopes.at(-1)!.set(s, { t: u, a })
          return u.k === 'struct' ? `copy(${a},A${i},${u.size});` : `st.${suffix(u)}(${a},A${i});`
        })
        marks = new Map()
        const body = block(true)
        scopes.pop()
        const space = round(frame, 16) + 16
        code.push(
          `function f_${n}(${args.map((_, i) => 'A' + i)}){const B=S,C=L;S-=${space};deep();try{${put.join('')}${body}${n === 'main' ? 'return 0' : ''}}finally{S=B;L=C}}`,
        )
        return
      }
      const set = take('=')
      if (set) t = measure(t)
      const a = kept(t)
      scopes[0].set(n, { t, a })
      if (set) start.push(initial(t, a))
      if (!take(',')) break
    }
    need(';')
  }
  try {
    while (list[at].k !== 'end') top()
    if (!scopes[0].has('main')) wrong('the program needs a main() function')
  } catch (e) {
    if (e instanceof RangeError) throw new Wrong('this program is too deep', 1)
    throw e
  }
  return `${runtime}\n${code.join('\n')}\nlet H=${round(data, 16)};${start.join(';')};
try{const X=f_main(${(find('main')!.t as { args: Type[] }).args.length ? '0,0' : ''});flush();if(X)say('main() returned '+X,'note')}catch(e){flush();
if(e&&e.exit!==undefined){if(e.exit)say('The program ended with code '+e.exit,'note')}
else if(e instanceof RangeError&&/stack/.test(e.message))throw Object.assign(Error('Segmentation fault: the stack is full'),{line:L})
else throw e}`
}
// Memory is one row of bytes. Addresses below 4096 are never valid, so NULL is caught.
const runtime = `const Z=1<<21,M=new DataView(new ArrayBuffer(Z));let S=Z-64,L=0,O='';
const die=(t)=>{throw Object.assign(Error(t),{line:L})};
const ck=(p,n)=>{if(!(p>=4096&&p+n<=Z))die('Segmentation fault: address '+(p?'0x'+Math.trunc(p).toString(16):'NULL')+' isn’t yours');return p};
const deep=()=>{if(S<Z-(1<<19))die('Segmentation fault: the stack is full')};
const safe=(n)=>n?n:die('Floating point exception: division by zero');
const ld={i1:p=>M.getInt8(ck(p,1)),u1:p=>M.getUint8(ck(p,1)),i2:p=>M.getInt16(ck(p,2),true),u2:p=>M.getUint16(ck(p,2),true),i4:p=>M.getInt32(ck(p,4),true),u4:p=>M.getUint32(ck(p,4),true),i8:p=>M.getBigInt64(ck(p,8),true),u8:p=>M.getBigUint64(ck(p,8),true),f4:p=>M.getFloat32(ck(p,4),true),f8:p=>M.getFloat64(ck(p,8),true),p8:p=>Number(M.getBigUint64(ck(p,8),true))};
const st={i1:(p,v)=>(M.setInt8(ck(p,1),v),v),u1:(p,v)=>(M.setUint8(ck(p,1),v),v),i2:(p,v)=>(M.setInt16(ck(p,2),v,true),v),u2:(p,v)=>(M.setUint16(ck(p,2),v,true),v),i4:(p,v)=>(M.setInt32(ck(p,4),v,true),v),u4:(p,v)=>(M.setUint32(ck(p,4),v,true),v),i8:(p,v)=>(M.setBigInt64(ck(p,8),v,true),v),u8:(p,v)=>(M.setBigUint64(ck(p,8),v,true),v),f4:(p,v)=>(M.setFloat32(ck(p,4),v,true),v),f8:(p,v)=>(M.setFloat64(ck(p,8),v,true),v),p8:(p,v)=>(M.setBigUint64(ck(p,8),BigInt.asUintN(64,BigInt(Math.trunc(v))),true),v)};
const copy=(a,b,n)=>{ck(a,n);ck(b,n);new Uint8Array(M.buffer).copyWithin(a,b,b+n);return a};
const zero=(a,n)=>{if(n)new Uint8Array(M.buffer,ck(a,n),n).fill(0)};
const put=(a,s)=>{for(let i=0;i<=s.length;i++)st.u1(a+i,i<s.length?s.charCodeAt(i):0)};
const str=(p)=>{let s='';for(let c;(c=ld.u1(p));p++)s+=String.fromCharCode(c);return s};
const utf=(s)=>new TextDecoder().decode(Uint8Array.from(s,(c)=>c.charCodeAt(0)));
const print=(s)=>{O+=s;const i=O.lastIndexOf('\\n');if(i>=0){say(utf(O.slice(0,i)));O=O.slice(i+1)}};
const flush=()=>{if(O)say(utf(O));O=''};
const blocks=new Map(),spare=[];
const format=(f,a)=>{let k=0;return str(f).replace(/%([-0+ #]*)(\\d*)(?:\\.(\\d+))?(?:hh|h|ll|l|z)?([diuxXofeEgcsp%])/g,(_,flag,width,dot,kind)=>{if(kind==='%')return'%';if(k>=a.length)die('printf has more % signs than values');let x=a[k++],t;
if(kind==='s')t=x?str(x).slice(0,dot===undefined?undefined:+dot):'(null)';else if(kind==='c')t=String.fromCharCode(Number(x)&255);else if(kind==='p')t='0x'+x.toString(16);
else if(/[feEg]/.test(kind)){if(typeof x!=='number')die('%'+kind+' needs a decimal number');t=!Number.isFinite(x)?(Number.isNaN(x)?(Object.is(Math.sign(x),-0)?'-nan':'nan'):x<0?'-inf':'inf'):kind==='f'?x.toFixed(dot??6):kind==='g'?String(+x.toPrecision(+(dot??6)||1)):x.toExponential(dot??6).replace(/e([-+])(\\d)$/,'e$10$2')}
else{if(typeof x==='number')x=/[di]/.test(kind)?Math.trunc(x)|0:x>>>0;t=kind==='x'?x.toString(16):kind==='X'?x.toString(16).toUpperCase():kind==='o'?x.toString(8):String(x);if(flag.includes('+')&&/[di]/.test(kind)&&x>=0)t='+'+t}
const w=+width||0;return flag.includes('-')?t.padEnd(w):flag.includes('0')&&!/[sc]/.test(kind)?(t[0]==='-'?'-'+t.slice(1).padStart(w-1,'0'):t.padStart(w,'0')):t.padStart(w)});}
const lib={printf(f,...a){const s=format(f,a);print(s);return s.length},sprintf(to,f,...a){const s=format(f,a);put(to,s);return s.length},
puts(p){print(str(p)+'\\n');return 0},putchar(c){print(String.fromCharCode(c&255));return c},
malloc(n){n=Math.max(16,Math.ceil(Number(n)/16)*16);const i=spare.findIndex(b=>b[1]===n);const a=i<0?H:spare.splice(i,1)[0][0];if(i<0){H+=n+16;if(H>Z-(1<<19))return H-=n+16,0}blocks.set(a,n);return a},
calloc(a,b){const n=Number(a)*Number(b),p=lib.malloc(n);if(p)zero(p,n);return p},
realloc(p,n){const q=lib.malloc(n);if(p&&q){copy(q,p,Math.min(blocks.get(p)??0,Number(n)));lib.free(p)}return q},
free(p){if(!p)return;if(!blocks.has(p))die(spare.some(b=>b[0]===p)?'free(): double free detected':'free(): invalid pointer');spare.push([p,blocks.get(p)]);blocks.delete(p)},
strlen:p=>BigInt(str(p).length),strcpy(a,b){put(a,str(b));return a},strncpy(a,b,n){const s=str(b);for(let i=0;i<Number(n);i++)st.u1(a+i,i<s.length?s.charCodeAt(i):0);return a},
strcat(a,b){put(a+str(a).length,str(b));return a},strcmp(a,b){const x=str(a),y=str(b);return x<y?-1:+(x>y)},
memcpy:(a,b,n)=>copy(a,b,Number(n)),memset(a,c,n){new Uint8Array(M.buffer,ck(a,Number(n)),Number(n)).fill(c);return a},
abs:n=>Math.abs(n)|0,sqrt:Math.sqrt,pow:Math.pow,exit(n){throw{exit:n}}};`
