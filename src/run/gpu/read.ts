// Reads the part of CUDA C that the lessons use, and turns it into a tree. The machine next door runs it.
export class Wrong extends Error {
  line: number
  constructor(text: string, line: number) {
    super(text)
    this.line = line
  }
}
export type Field = { name: string; t: Type; at: number }
export type Type =
  | { k: 'num'; name: Num; size: number }
  | { k: 'ptr'; to: Type; size: 8 }
  | { k: 'array'; of: Type; n: number; size: number }
  | { k: 'struct'; name: string; fields: Field[]; size: number; align: number }
  | { k: 'void'; size: 0 }
  // Streams and events only exist in the program of the office.
  | { k: 'thing'; name: 'stream' | 'event'; size: 8 }
export type Num = 'bool' | 'char' | 'uchar' | 'int' | 'uint' | 'long' | 'float' | 'double'
const sizes: Record<Num, number> = {
  bool: 1,
  char: 1,
  uchar: 1,
  int: 4,
  uint: 4,
  long: 8,
  float: 4,
  double: 8,
}
export const num = (name: Num): Type => ({ k: 'num', name, size: sizes[name] })
export const ptr = (to: Type): Type => ({ k: 'ptr', to, size: 8 })
export const none: Type = { k: 'void', size: 0 }
export const align = (t: Type): number =>
  t.k === 'array' ? align(t.of) : t.k === 'struct' ? t.align : t.size || 1
export const spell = (t: Type): string =>
  t.k === 'num'
    ? ({ uchar: 'unsigned char', uint: 'unsigned', long: 'long long' }[t.name as string] ?? t.name)
    : t.k === 'ptr'
      ? spell(t.to) + '*'
      : t.k === 'array'
        ? `${spell(t.of)}[${t.n}]`
        : t.k === 'struct' || t.k === 'thing'
          ? t.name
          : 'void'

export type Ex = { line: number } & (
  | { e: 'num'; v: number; t: Type }
  | { e: 'text'; v: string }
  | { e: 'name'; name: string }
  | { e: 'size'; x: Ex }
  | { e: 'two'; op: string; a: Ex; b: Ex }
  | { e: 'one'; op: string; a: Ex }
  | { e: 'set'; op: string; a: Ex; b: Ex }
  | { e: 'step'; op: string; a: Ex; post: boolean }
  | { e: 'if'; c: Ex; a: Ex; b: Ex }
  | { e: 'call'; name: string; args: Ex[] }
  | { e: 'launch'; name: string; how: Ex[]; args: Ex[] }
  | { e: 'at'; a: Ex; i: Ex }
  | { e: 'dot'; a: Ex; name: string; arrow: boolean }
  | { e: 'cast'; t: Type; a: Ex }
  | { e: 'list'; items: Ex[] }
  | { e: 'new'; t: Type; n: Ex }
)
export type Place = 'auto' | 'shared' | 'device' | 'const'
export type Var = { name: string; t: Type; start?: Ex; line: number; place: Place }
export type St = { line: number } & (
  | { s: 'var'; vars: Var[] }
  | { s: 'do'; x: Ex }
  | { s: 'if'; c: Ex; a: St; b?: St }
  | { s: 'loop'; init?: St; c?: Ex; next?: Ex; body: St; late: boolean }
  | { s: 'block'; list: St[] }
  | { s: 'break' | 'continue' }
  | { s: 'return'; x?: Ex }
)
export type Fn = {
  name: string
  ret: Type
  args: { name: string; t: Type }[]
  body: St
  kind: 'kernel' | 'device' | 'host' | 'both'
  line: number
}
// `asks` is set if the program looks at whether a function of CUDA has worked.
export type Program = { fns: Map<string, Fn>; globals: Var[]; asks: boolean }

type Token = { s: string; k: 'id' | 'num' | 'str' | 'chr' | 'op' | 'end'; line: number }
const rule =
  /(\s+|\/\/[^\n]*|\/\*[^]*?\*\/)|(#[^\n]*)|([A-Za-z_]\w*(?:::\w+)*)|(0[xX][\da-fA-F]+[uUlL]*|\d+\.?\d*(?:[eE][-+]?\d+)?[uUlLfF]*|\.\d+[fF]?)|("(?:\\.|[^"\\\n])*")|('(?:\\.|[^'\\\n])')|(<<<|>>>|->|\+\+|--|<<=|>>=|<<|>>|<=|>=|==|!=|&&|\|\||[-+*/%&|^]=|[-+*/%&|^~!<>=?:;,.()[\]{}])/y
function scan(src: string, first: number, macros = new Map<string, Token[]>()): Token[] {
  const out: Token[] = []
  let line = first,
    i = 0
  while (i < src.length) {
    rule.lastIndex = i
    const m = rule.exec(src)
    if (!m) throw new Wrong(`Unexpected character “${src[i]}”`, line)
    const s = m[0]
    if (m[2]) {
      const d = s.replace(/\/\/.*|\/\*.*?\*\//g, '').match(/^#\s*define\s+(\w+)\s+(.+?)\s*$/)
      if (d) macros.set(d[1], scan(d[2], line, macros).slice(0, -1))
      else if (!/^#\s*(include|pragma)/.test(s))
        throw new Wrong('Only #include and simple #define work here', line)
    } else if (m[3] && macros.has(s)) out.push(...macros.get(s)!.map((t) => ({ ...t, line })))
    else if (!m[1])
      out.push({ s, line, k: m[3] ? 'id' : m[4] ? 'num' : m[5] ? 'str' : m[6] ? 'chr' : 'op' })
    line += s.split('\n').length - 1
    i += s.length
  }
  return [...out, { s: 'the end of the program', k: 'end', line }]
}
const escapes: Record<string, string> = { n: '\n', t: '\t', '0': '\0' }
const plain = (s: string) => s.slice(1, -1).replace(/\\(.)/g, (_, c: string) => escapes[c] ?? c)
const numbers = new Set(
  'void char short int long float double signed unsigned bool size_t auto'.split(' '),
)
const marks = new Set(
  '__global__ __device__ __host__ __shared__ __constant__ const static constexpr inline extern __restrict__ volatile'.split(
    ' ',
  ),
)
export const dim3: Type = {
  k: 'struct',
  name: 'dim3',
  fields: ['x', 'y', 'z'].map((name, i) => ({ name, t: num('int'), at: 4 * i })),
  size: 12,
  align: 4,
}
const things: Record<string, Type> = {
  cudaStream_t: { k: 'thing', name: 'stream', size: 8 },
  cudaEvent_t: { k: 'thing', name: 'event', size: 8 },
  dim3,
}
const strength: Record<string, number> = {
  '||': 1,
  '&&': 2,
  '|': 3,
  '^': 4,
  '&': 5,
  '==': 6,
  '!=': 6,
  '<': 7,
  '>': 7,
  '<=': 7,
  '>=': 7,
  '<<': 8,
  '>>': 8,
  '+': 9,
  '-': 9,
  '*': 10,
  '/': 10,
  '%': 10,
}

// `before` holds the rest of the program. Its lines count backward from 0, so that line 1 is the first
// one the reader sees.
export function read(text: string, before = ''): Program {
  const src = before ? before + '\n' + text : text,
    list = scan(src, before ? 1 - before.split('\n').length : 1),
    structs = new Map<string, Type>(),
    consts = new Map<string, number>(),
    fns = new Map<string, Fn>(),
    globals: Var[] = []
  let at = 0,
    asks = false
  const now = () => list[at],
    is = (s: string) => list[at].s === s && list[at].k !== 'str' && list[at].k !== 'chr',
    fail = (say: string, line = now().line): never => {
      throw new Wrong(say, line)
    }
  const take = (s: string) => {
    if (!is(s)) return false
    at++
    return true
  }
  const need = (s: string) => {
    // A missing semicolon belongs to the line before.
    if (!take(s))
      fail(
        `Expected “${s}” ${now().k === 'end' ? 'before' : 'but found'} “${now().s}”`.replace(
          '“the end of the program”',
          'the end of the program',
        ),
        s === ';' && at ? list[at - 1].line : now().line,
      )
  }
  const name = () => {
    if (now().k !== 'id') fail(`Expected a name but found “${now().s}”`)
    return list[at++].s
  }
  const isType = (i = at) =>
    list[i].k === 'id' &&
    (numbers.has(list[i].s) ||
      marks.has(list[i].s) ||
      list[i].s === 'struct' ||
      structs.has(list[i].s) ||
      list[i].s in things)
  // Reads "const unsigned int" together with the marks in front of it.
  function kind(): { t: Type; marks: Set<string>; auto: boolean } {
    const seen = new Set<string>(),
      parts: string[] = []
    let t: Type | undefined
    for (;;) {
      const s = now().s
      if (now().k !== 'id') break
      if (marks.has(s)) seen.add(s)
      else if (numbers.has(s) && !t) parts.push(s)
      else if (s === 'struct') {
        at++
        const n = now().s
        t = structs.get(n) ?? fail(`There’s no struct “${n}”`)
      } else if (!parts.length && !t && (structs.has(s) || s in things)) t = structs.get(s) ?? things[s]
      else break
      at++
    }
    const has = (w: string) => parts.includes(w),
      auto = has('auto')
    if (!t) {
      if (!parts.length) fail(`Expected a type but found “${now().s}”`)
      if (has('short')) fail('short isn’t part of the practice GPU. Use int.')
      t = has('void')
        ? none
        : num(
            has('double')
              ? 'double'
              : has('float')
                ? 'float'
                : has('bool')
                  ? 'bool'
                  : has('char')
                    ? has('unsigned')
                      ? 'uchar'
                      : 'char'
                    : has('long') || has('size_t')
                      ? 'long'
                      : has('unsigned')
                        ? 'uint'
                        : 'int',
          )
    }
    return { t, marks: seen, auto }
  }
  const stars = (t: Type) => {
    for (;;)
      if (take('*')) t = ptr(t)
      else if (is('const') || is('__restrict__')) at++
      else return t
  }
  // The size of an array has to be known before the program runs.
  function fixed(x: Ex): number {
    const v = x.e === 'num' ? x.v : x.e === 'name' ? consts.get(x.name) : undefined
    if (v !== undefined) return v
    if (x.e === 'two') {
      const a = fixed(x.a),
        b = fixed(x.b)
      if (x.op === '+') return a + b
      if (x.op === '-') return a - b
      if (x.op === '*') return a * b
      if (x.op === '/') return Math.trunc(a / b)
      if (x.op === '<<') return a << b
    }
    return fail('The size of an array has to be a fixed number here', x.line)
  }
  const sizesOf = (t: Type): Type => {
    if (!take('[')) return t
    const open = is(']'),
      n = open ? 0 : fixed(expr())
    need(']')
    const of = sizesOf(t)
    if (of.k === 'array' && of.n === 0) fail('Only the first size can be left out')
    return { k: 'array', of, n, size: n * of.size }
  }
  function struct() {
    const n = name(),
      fields: Field[] = []
    need('{')
    let end = 0,
      most = 1
    while (!take('}')) {
      const base = kind().t
      do {
        const inner = stars(base),
          f = name(),
          t = sizesOf(inner),
          by = align(t)
        end = Math.ceil(end / by) * by
        fields.push({ name: f, t, at: end })
        end += t.size
        most = Math.max(most, by)
      } while (take(','))
      need(';')
    }
    need(';')
    structs.set(n, { k: 'struct', name: n, fields, size: Math.ceil(end / most) * most, align: most })
  }
  function value(): Ex {
    if (!is('{')) return pick()
    const line = now().line,
      items: Ex[] = []
    need('{')
    while (!take('}')) {
      items.push(value())
      if (!is('}')) need(',')
    }
    return { e: 'list', items, line }
  }
  function vars(inside: boolean): Var[] {
    const { t: base, marks: seen, auto } = kind(),
      out: Var[] = []
    const place: Place = seen.has('__shared__')
      ? 'shared'
      : seen.has('__device__') || seen.has('__constant__')
        ? 'device'
        : 'auto'
    if (place === 'shared' && !inside) fail('A __shared__ variable belongs inside a kernel')
    do {
      const line = now().line,
        inner = stars(base),
        n = name()
      let t = sizesOf(inner),
        start: Ex | undefined
      if (take('=')) {
        if (place === 'shared') fail('A __shared__ variable can’t have a start value', line)
        start = value()
      } else if (is('(') && t === dim3) {
        // dim3 grid(4, 2);
        need('(')
        const args = inputs()
        start = { e: 'call', name: 'dim3', args, line }
      }
      if (t.k === 'array' && !t.n) {
        if (start?.e !== 'list') fail(`How long is ${n}?`, line)
        t = {
          ...t,
          n: (start as { items: Ex[] }).items.length,
          size: (start as { items: Ex[] }).items.length * t.of.size,
        }
      }
      if (auto && start) t = { k: 'void', size: 0 }
      if ((seen.has('const') || seen.has('constexpr')) && start && t.k === 'num')
        try {
          consts.set(n, fixed(start))
        } catch {
          // Not a fixed number, so it's an ordinary variable.
        }
      out.push({ name: n, t, start, line, place })
    } while (take(','))
    need(';')
    return out
  }
  const inputs = (): Ex[] => {
    const args: Ex[] = []
    while (!take(')')) {
      args.push(pick())
      if (!is(')')) need(',')
    }
    return args
  }
  function atom(): Ex {
    const { s, k, line } = now()
    if (k === 'num') {
      at++
      const hex = /^0x/i.test(s),
        float = !hex && /[.eE]|f$/i.test(s)
      const v = hex ? parseInt(s, 16) : parseFloat(s)
      return {
        e: 'num',
        v: float && /f$/i.test(s) ? Math.fround(v) : v,
        t: num(
          float
            ? /f$/i.test(s)
              ? 'float'
              : 'double'
            : /l/i.test(s)
              ? 'long'
              : /u/i.test(s) || v > 2147483647
                ? 'uint'
                : 'int',
        ),
        line,
      }
    }
    if (k === 'chr') {
      at++
      return { e: 'num', v: plain(s).charCodeAt(0), t: num('char'), line }
    }
    if (k === 'str') {
      at++
      let v = plain(s)
      while (now().k === 'str') v += plain(list[at++].s)
      return { e: 'text', v, line }
    }
    if (take('(')) {
      if (isType()) {
        const t = stars(kind().t)
        need(')')
        return { e: 'cast', t, a: one(), line }
      }
      const x = expr()
      need(')')
      return x
    }
    if (s === 'true' || s === 'false') {
      at++
      return { e: 'num', v: +(s === 'true'), t: num('bool'), line }
    }
    if (s === 'cudaSuccess' || s === 'cudaErrorMemoryAllocation') {
      at++
      asks = true
      return { e: 'num', v: s === 'cudaSuccess' ? 0 : 2, t: num('int'), line }
    }
    if (s === 'nullptr' || s === 'NULL') {
      at++
      return { e: 'num', v: 0, t: ptr(none), line }
    }
    if (s === 'sizeof') {
      at++
      need('(')
      if (!isType()) {
        const x = expr()
        need(')')
        return { e: 'size', x, line }
      }
      const t = stars(kind().t)
      need(')')
      return { e: 'num', v: t.size, t: num('long'), line }
    }
    if (s === 'new') {
      at++
      const t = stars(kind().t)
      need('[')
      const n = expr()
      need(']')
      return { e: 'new', t, n, line }
    }
    // float(x) and dim3(4, 4)
    if (k === 'id' && isType() && list[at + 1].s === '(') {
      const t = kind().t
      need('(')
      const args = inputs()
      if (t === dim3) return { e: 'call', name: 'dim3', args, line }
      if (args.length !== 1) fail(`${spell(t)}(…) takes one value`, line)
      return { e: 'cast', t, a: args[0], line }
    }
    if (k !== 'id') return fail(k === 'end' ? 'The program ends too early' : `Unexpected “${s}”`)
    at++
    if (take('(')) return { e: 'call', name: s.replace(/^std::/, ''), args: inputs(), line }
    if (is('<<<')) {
      at++
      const how: Ex[] = []
      do how.push(pick())
      while (take(','))
      need('>>>')
      need('(')
      return { e: 'launch', name: s, how, args: inputs(), line }
    }
    return { e: 'name', name: s, line }
  }
  function post(): Ex {
    let x = atom()
    for (;;) {
      const line = now().line
      if (take('[')) {
        const i = expr()
        need(']')
        x = { e: 'at', a: x, i, line }
      } else if (is('.') || is('->')) {
        const arrow = list[at++].s === '->'
        x = { e: 'dot', a: x, name: name(), arrow, line }
      } else if (is('++') || is('--')) x = { e: 'step', op: list[at++].s, a: x, post: true, line }
      else return x
    }
  }
  function one(): Ex {
    const { s, line, k } = now()
    if (k === 'op') {
      if (s === '++' || s === '--') {
        at++
        return { e: 'step', op: s, a: one(), post: false, line }
      }
      if ('-!~*&+'.includes(s) && s.length === 1) {
        at++
        const a = one()
        if (s === '+') return a
        if (s === '-' && a.e === 'num') return { ...a, v: -a.v }
        return { e: 'one', op: s, a, line }
      }
    }
    return post()
  }
  function two(least: number): Ex {
    let a = one()
    for (;;) {
      const { s, line, k } = now(),
        p = k === 'op' ? strength[s] : undefined
      if (!p || p < least) return a
      at++
      a = { e: 'two', op: s, a, b: two(p + 1), line }
    }
  }
  // One value, without a comma
  function pick(): Ex {
    const c = two(1),
      { s, line, k } = now()
    if (take('?')) {
      const a = pick()
      need(':')
      return { e: 'if', c, a, b: pick(), line }
    }
    if (k === 'op' && /^([-+*/%&|^]|<<|>>)?=$/.test(s)) {
      at++
      return { e: 'set', op: s.slice(0, -1), a: c, b: pick(), line }
    }
    return c
  }
  function expr(): Ex {
    let x = pick()
    while (is(',')) {
      const line = list[at++].line
      x = { e: 'two', op: ',', a: x, b: pick(), line }
    }
    return x
  }
  const body = (): St => {
    const line = now().line
    if (take('{')) {
      const all: St[] = []
      while (!take('}')) {
        if (now().k === 'end') fail('A “}” is missing')
        all.push(body())
      }
      return { s: 'block', list: all, line }
    }
    if (take(';')) return { s: 'block', list: [], line }
    if (is('struct') && list[at + 2].s === '{') {
      at++
      struct()
      return { s: 'block', list: [], line }
    }
    if (isType() && list[at + 1].s !== '(') return { s: 'var', vars: vars(true), line }
    if (take('if')) {
      need('(')
      const c = expr()
      need(')')
      const a = body(),
        b = take('else') ? body() : undefined
      return { s: 'if', c, a, b, line }
    }
    if (take('while')) {
      need('(')
      const c = expr()
      need(')')
      return { s: 'loop', c, body: body(), late: false, line }
    }
    if (take('do')) {
      const b = body()
      if (!take('while')) fail('Expected “while” after do { … }')
      need('(')
      const c = expr()
      need(')')
      need(';')
      return { s: 'loop', c, body: b, late: true, line }
    }
    if (take('for')) {
      need('(')
      let init: St | undefined
      if (!take(';')) {
        if (isType()) init = { s: 'var', vars: vars(true), line }
        else {
          init = { s: 'do', x: expr(), line }
          need(';')
        }
      }
      const c = is(';') ? undefined : expr()
      need(';')
      const next = is(')') ? undefined : expr()
      need(')')
      return { s: 'loop', init, c, next, body: body(), late: false, line }
    }
    if (is('break') || is('continue')) {
      const s = list[at++].s as 'break'
      need(';')
      return { s, line }
    }
    if (take('return')) {
      const x = is(';') ? undefined : expr()
      need(';')
      return { s: 'return', x, line }
    }
    if (is('switch') || is('goto')) fail(`${now().s} isn’t part of the practice GPU. Use if.`)
    const x = expr()
    need(';')
    return { s: 'do', x, line }
  }
  while (now().k !== 'end') {
    if (take(';')) continue
    if (is('struct') && list[at + 2].s === '{') {
      at++
      struct()
      continue
    }
    if (take('using')) {
      while (!take(';')) at++
      continue
    }
    if (now().k === 'id' && take('typedef')) {
      // typedef unsigned char stone_t;
      const t = stars(kind().t)
      structs.set(name(), t)
      need(';')
      continue
    }
    // A function has a "(" after its name. dim3 grid(…) can’t stand outside of one.
    const from = at,
      { t, marks: seen } = kind(),
      ret = stars(t),
      line = now().line,
      n = name()
    if (!take('(')) {
      at = from
      const all = vars(false)
      if (seen.has('const') || seen.has('constexpr'))
        for (const v of all) if (v.place === 'auto') v.place = 'const'
      globals.push(...all)
      continue
    }
    const args: Fn['args'] = []
    while (!take(')')) {
      if (is('void') && list[at + 1].s === ')') {
        at++
        continue
      }
      const base = stars(kind().t),
        a = name(),
        whole = sizesOf(base)
      args.push({ name: a, t: whole.k === 'array' ? ptr(whole.of) : whole })
      if (!is(')')) need(',')
    }
    if (take(';')) continue
    if (!is('{')) fail(`Expected “{” but found “${now().s}”`)
    if (fns.has(n)) fail(`There are two functions called ${n}`, line)
    if (seen.has('__global__') && ret.k !== 'void')
      fail('A kernel can’t return anything. It has to be void.', line)
    fns.set(n, {
      name: n,
      ret,
      args,
      line,
      kind: seen.has('__global__')
        ? 'kernel'
        : seen.has('__device__')
          ? seen.has('__host__')
            ? 'both'
            : 'device'
          : 'host',
      body: body(),
    })
  }
  return { fns, globals, asks }
}
