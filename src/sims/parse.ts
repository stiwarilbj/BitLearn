// Reads a practical part of Python into a tree. `python.ts` runs it.
export type Expr =
  | { e: 'num'; v: number; float: boolean }
  | { e: 'str'; v: string }
  | { e: 'fstr'; parts: (string | { x: Expr; spec: string; quote: boolean })[] }
  | { e: 'const'; v: boolean | null }
  | { e: 'name'; id: string }
  | { e: 'list' | 'tuple' | 'set'; items: Expr[] }
  | { e: 'dict'; pairs: [Expr, Expr][] }
  | { e: 'comp'; kind: 'list' | 'set' | 'dict'; out: Expr; val?: Expr; loops: Loop[] }
  | { e: 'un'; op: string; x: Expr }
  | { e: 'bin'; op: string; a: Expr; b: Expr }
  | { e: 'logic'; op: 'and' | 'or'; a: Expr; b: Expr }
  | { e: 'cmp'; first: Expr; rest: [string, Expr][] }
  | { e: 'if'; test: Expr; a: Expr; b: Expr }
  | { e: 'call'; f: Expr; args: Expr[]; named: [string, Expr][] }
  | { e: 'attr'; x: Expr; name: string }
  | { e: 'at'; x: Expr; i: Expr }
  | { e: 'slice'; x: Expr; from?: Expr; to?: Expr; by?: Expr }
  | { e: 'fn'; params: Param[]; out: Expr }
export type Loop = { into: Expr; over: Expr; tests: Expr[] }
export type Param = { name: string; value?: Expr }
export type Stmt = { line: number } & (
  | { s: 'expr'; x: Expr }
  | { s: 'set'; to: Expr[]; x: Expr }
  | { s: 'change'; to: Expr; op: string; x: Expr }
  | { s: 'if'; test: Expr; body: Stmt[]; other: Stmt[] }
  | { s: 'while'; test: Expr; body: Stmt[]; other: Stmt[] }
  | { s: 'for'; into: Expr; over: Expr; body: Stmt[]; other: Stmt[] }
  | { s: 'def'; name: string; params: Param[]; body: Stmt[] }
  | { s: 'class'; name: string; base?: string; body: Stmt[] }
  | { s: 'return'; x?: Expr }
  | { s: 'raise'; x?: Expr }
  | { s: 'try'; body: Stmt[]; kind?: string; as?: string; caught: Stmt[]; last: Stmt[] }
  | { s: 'del'; x: Expr }
  | { s: 'assert'; test: Expr; say?: Expr }
  | { s: 'outer'; kind: 'global' | 'nonlocal'; names: string[] }
  | { s: 'break' | 'continue' | 'pass' }
)
type Token = {
  t: 'num' | 'str' | 'fstr' | 'name' | 'op' | 'line' | 'in' | 'out' | 'end'
  v: string
  line: number
}
export class Fault extends Error {
  kind: string
  line: number
  constructor(kind: string, text: string, line = 0) {
    super(text)
    this.kind = kind
    this.line = line
  }
}
const words = new Set(
  'and or not in is if else elif while for def class return raise try except finally del assert global nonlocal break continue pass lambda True False None import from as'.split(
    ' ',
  ),
)
const ops =
  '**= //= >>= <<= -> ** // >> << <= >= == != += -= *= /= %= &= |= ^= := + - * / % & | ^ ~ < > ( ) [ ] { } , : . ; = @'.split(
    ' ',
  )
function tokens(code: string): Token[] {
  const out: Token[] = [],
    depth = [0]
  let open = 0
  code
    .replace(/\t/g, '    ')
    .split('\n')
    .forEach((raw, n) => {
      const line = n + 1
      let i = raw.search(/\S/)
      if (!open) {
        if (i < 0 || raw[i] === '#') return
        if (i > depth.at(-1)!) {
          depth.push(i)
          out.push({ t: 'in', v: '', line })
        }
        while (i < depth.at(-1)!) {
          depth.pop()
          out.push({ t: 'out', v: '', line })
        }
        if (i !== depth.at(-1)) throw new Fault('IndentationError', 'this line doesn’t line up', line)
      }
      if (i < 0) return
      while (i < raw.length) {
        const c = raw[i]
        if (c === ' ') i++
        else if (c === '#') break
        else if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(raw[i + 1] ?? ''))) {
          const m = raw.slice(i).match(/^(0b[01_]+|0x[\da-fA-F_]+|[\d_]*\.?\d*(e[+-]?\d+)?)/i)!
          out.push({ t: 'num', v: m[0].replaceAll('_', ''), line })
          i += m[0].length
        } else if (/["']/.test(c) || (/[fr]/.test(c) && /["']/.test(raw[i + 1] ?? ''))) {
          const f = c === 'f',
            q = /["']/.test(c) ? c : raw[++i]
          let s = '',
            j = i + 1
          while (j < raw.length && raw[j] !== q) {
            if (raw[j] === '\\') {
              s += ({ n: '\n', t: '\t' } as Record<string, string>)[raw[j + 1]] ?? raw[j + 1]
              j += 2
            } else s += raw[j++]
          }
          if (j >= raw.length) throw new Fault('SyntaxError', 'this text never ends', line)
          out.push({ t: f ? 'fstr' : 'str', v: s, line })
          i = j + 1
        } else if (/[\p{L}_]/u.test(c)) {
          const m = raw.slice(i).match(/^[\p{L}_][\p{L}\d_]*/u)!
          out.push({ t: 'name', v: m[0], line })
          i += m[0].length
        } else {
          const op = ops.find((o) => raw.startsWith(o, i)) ?? (raw.startsWith('!', i) ? '!' : '')
          if (!op || op === '!') throw new Fault('SyntaxError', 'can’t read “' + c + '” here', line)
          if ('([{'.includes(op)) open++
          if (')]}'.includes(op)) open--
          out.push({ t: 'op', v: op, line })
          i += op.length
        }
      }
      if (!open) out.push({ t: 'line', v: '', line })
    })
  const line = code.split('\n').length
  while (depth.length > 1) {
    depth.pop()
    out.push({ t: 'out', v: '', line })
  }
  out.push({ t: 'end', v: '', line })
  return out
}
const ranks: [string[], number][] = [
  [['|'], 1],
  [['^'], 2],
  [['&'], 3],
  [['<<', '>>'], 4],
  [['+', '-'], 5],
  [['*', '/', '//', '%'], 6],
]
const rank = (op: string) => ranks.find((r) => r[0].includes(op))?.[1] ?? 0
export function parse(code: string): Stmt[] {
  const all = tokens(code)
  let at = 0
  const now = () => all[at]
  const is = (v: string) => (now().t === 'op' || (now().t === 'name' && words.has(v))) && now().v === v
  const eat = (v: string) => is(v) && !!++at
  const fail = (text: string): never => {
    throw new Fault('SyntaxError', text, now().line)
  }
  const need = (v: string) => eat(v) || fail('expected “' + v + '”')
  const word = () => {
    if (now().t !== 'name' || words.has(now().v)) fail('expected a name')
    return all[at++].v
  }
  function params(end: string) {
    const list: Param[] = []
    while (!is(end)) {
      const name = word()
      if (end === ')' && eat(':')) test()
      list.push({ name, value: eat('=') ? test() : undefined })
      if (!eat(',')) break
    }
    return list
  }
  function test(): Expr {
    if (eat('lambda')) {
      const p = params(':')
      need(':')
      return { e: 'fn', params: p, out: test() }
    }
    const a = or()
    if (!eat('if')) return a
    const cond = or()
    need('else')
    return { e: 'if', test: cond, a, b: test() }
  }
  function or(): Expr {
    let a = and()
    while (eat('or')) a = { e: 'logic', op: 'or', a, b: and() }
    return a
  }
  function and(): Expr {
    let a = not()
    while (eat('and')) a = { e: 'logic', op: 'and', a, b: not() }
    return a
  }
  const not = (): Expr => (eat('not') ? { e: 'un', op: 'not', x: not() } : compare())
  function compare(): Expr {
    const first = math(1),
      rest: [string, Expr][] = []
    for (;;) {
      const op = ['<', '>', '<=', '>=', '==', '!='].find(is)
      if (op) at++
      else if (eat('in')) {
        rest.push(['in', math(1)])
        continue
      } else if (is('not') && all[at + 1].v === 'in') {
        at += 2
        rest.push(['not in', math(1)])
        continue
      } else if (eat('is')) {
        rest.push([eat('not') ? 'is not' : 'is', math(1)])
        continue
      } else break
      rest.push([op, math(1)])
    }
    return rest.length ? { e: 'cmp', first, rest } : first
  }
  function math(low: number): Expr {
    if (low > 6) return unary()
    let a = math(low + 1)
    while (now().t === 'op' && rank(now().v) === low) {
      const op = all[at++].v
      a = { e: 'bin', op, a, b: math(low + 1) }
    }
    return a
  }
  function unary(): Expr {
    for (const op of ['-', '+', '~']) if (eat(op)) return { e: 'un', op, x: unary() }
    const a = tail(atom())
    return eat('**') ? { e: 'bin', op: '**', a, b: unary() } : a
  }
  function tail(x: Expr): Expr {
    for (;;) {
      if (eat('(')) {
        const args: Expr[] = [],
          named: [string, Expr][] = []
        while (!is(')')) {
          if (now().t === 'name' && all[at + 1].v === '=' && all[at + 1].t === 'op') {
            const name = word()
            at++
            named.push([name, test()])
          } else {
            const a = test()
            args.push(is('for') ? { e: 'comp', kind: 'list', out: a, loops: loops() } : a)
          }
          if (!eat(',')) break
        }
        need(')')
        x = { e: 'call', f: x, args, named }
      } else if (eat('.')) x = { e: 'attr', x, name: all[at++].v }
      else if (eat('[')) {
        const from = is(':') ? undefined : tests()
        if (eat(':')) {
          const to = is(':') || is(']') ? undefined : test()
          const by = eat(':') && !is(']') ? test() : undefined
          x = { e: 'slice', x, from, to, by }
        } else x = { e: 'at', x, i: from! }
        need(']')
      } else return x
    }
  }
  function loops(): Loop[] {
    const list: Loop[] = []
    while (eat('for')) {
      const into = targets()
      need('in')
      const over = or(),
        when: Expr[] = []
      while (eat('if')) when.push(or())
      list.push({ into, over, tests: when })
    }
    return list
  }
  function atom(): Expr {
    const k = now()
    if (k.t === 'num') {
      at++
      return { e: 'num', v: Number(k.v), float: /[.e]/i.test(k.v) && !/^0x/i.test(k.v) }
    }
    if (k.t === 'str' || k.t === 'fstr') {
      at++
      let v = k.v
      if (k.t === 'fstr') return pieces(v, k.line)
      while (now().t === 'str') v += all[at++].v
      return { e: 'str', v }
    }
    if (eat('True')) return { e: 'const', v: true }
    if (eat('False')) return { e: 'const', v: false }
    if (eat('None')) return { e: 'const', v: null }
    if (eat('(')) {
      if (eat(')')) return { e: 'tuple', items: [] }
      let x = test()
      if (is('for')) x = { e: 'comp', kind: 'list', out: x, loops: loops() }
      else if (is(',')) {
        const items = [x]
        while (eat(',')) if (!is(')')) items.push(test())
        x = { e: 'tuple', items }
      }
      need(')')
      return x
    }
    if (eat('[')) {
      const items: Expr[] = []
      while (!is(']')) {
        items.push(test())
        if (is('for')) {
          const l = loops()
          need(']')
          return { e: 'comp', kind: 'list', out: items[0], loops: l }
        }
        if (!eat(',')) break
      }
      need(']')
      return { e: 'list', items }
    }
    if (eat('{')) {
      const items: Expr[] = [],
        pairs: [Expr, Expr][] = []
      while (!is('}')) {
        const key = test()
        if (eat(':')) {
          pairs.push([key, test()])
          if (is('for')) {
            const l = loops()
            need('}')
            return { e: 'comp', kind: 'dict', out: key, val: pairs[0][1], loops: l }
          }
        } else {
          items.push(key)
          if (is('for')) {
            const l = loops()
            need('}')
            return { e: 'comp', kind: 'set', out: key, loops: l }
          }
        }
        if (!eat(',')) break
      }
      need('}')
      return items.length ? { e: 'set', items } : { e: 'dict', pairs }
    }
    if (k.t !== 'name') fail(k.t === 'line' ? 'this line ends too early' : 'can’t read this line')
    return { e: 'name', id: word() }
  }
  function pieces(v: string, line: number): Expr {
    const parts: (string | { x: Expr; spec: string; quote: boolean })[] = []
    v.split(/(\{[^{}]*\})/).forEach((p) => {
      if (p[0] !== '{') return p && parts.push(p)
      const m = p.slice(1, -1).match(/^(.*?)(?:!([rs]))?(?::([^:\]]*))?$/)!
      const s = parse(m[1].trim())[0]
      if (s?.s !== 'expr') throw new Fault('SyntaxError', 'can’t read ' + p, line)
      parts.push({ x: s.x, spec: m[3] ?? '', quote: m[2] === 'r' })
    })
    return { e: 'fstr', parts }
  }
  // "a, b" without brackets makes a tuple.
  function tests(): Expr {
    const x = test()
    if (!is(',')) return x
    const items = [x]
    while (eat(',')) {
      if (now().t === 'line' || is('=') || is(']')) break
      items.push(test())
    }
    return { e: 'tuple', items }
  }
  function targets(): Expr {
    const one = () => tail(atom())
    const x = one()
    if (!is(',')) return x
    const items = [x]
    while (eat(',')) items.push(one())
    return { e: 'tuple', items }
  }
  function block(): Stmt[] {
    need(':')
    if (now().t !== 'line') return simple()
    at++
    if (now().t !== 'in') fail('expected an indented line')
    at++
    const list: Stmt[] = []
    while (now().t !== 'out' && now().t !== 'end') list.push(...statement())
    if (now().t === 'out') at++
    return list
  }
  function simple(): Stmt[] {
    const list = [small()]
    while (eat(';')) if (now().t !== 'line') list.push(small())
    if (now().t !== 'line' && now().t !== 'end') fail('can’t read this line')
    if (now().t === 'line') at++
    return list
  }
  function small(): Stmt {
    const line = now().line
    if (eat('return')) return { line, s: 'return', x: now().t === 'line' ? undefined : tests() }
    if (eat('raise')) return { line, s: 'raise', x: now().t === 'line' ? undefined : test() }
    for (const s of ['break', 'continue', 'pass'] as const) if (eat(s)) return { line, s }
    for (const kind of ['global', 'nonlocal'] as const)
      if (eat(kind)) {
        const names = [word()]
        while (eat(',')) names.push(word())
        return { line, s: 'outer', kind, names }
      }
    if (eat('del')) return { line, s: 'del', x: tail(atom()) }
    if (eat('assert')) {
      const t = test()
      return { line, s: 'assert', test: t, say: eat(',') ? test() : undefined }
    }
    // The modules people import in interviews are always there.
    if (is('import') || is('from')) {
      while (now().t !== 'line') at++
      return { line, s: 'pass' }
    }
    const x = tests()
    const op = ops.slice(0, 17).find((o) => o.endsWith('=') && !'<= >= == !='.includes(o) && is(o))
    if (op) {
      at++
      return { line, s: 'change', to: x, op: op.slice(0, -1), x: tests() }
    }
    if (is(':') && x.e === 'name') {
      at++
      test()
    }
    if (!is('=')) return { line, s: 'expr', x }
    const list = [x]
    while (eat('=')) list.push(tests())
    return { line, s: 'set', to: list.slice(0, -1), x: list.at(-1)! }
  }
  function statement(): Stmt[] {
    const line = now().line
    if (now().t === 'in') throw new Fault('IndentationError', 'this line is indented too far', line)
    if (eat('if')) {
      const rest = (): Stmt => {
        const l = all[at - 1].line,
          t = test(),
          body = block()
        const other = eat('elif') ? [rest()] : eat('else') ? block() : []
        return { line: l, s: 'if', test: t, body, other }
      }
      return [rest()]
    }
    if (eat('while')) {
      const t = test(),
        body = block()
      return [{ line, s: 'while', test: t, body, other: eat('else') ? block() : [] }]
    }
    if (eat('for')) {
      const into = targets()
      need('in')
      const over = tests(),
        body = block()
      return [{ line, s: 'for', into, over, body, other: eat('else') ? block() : [] }]
    }
    if (eat('def')) {
      const name = word()
      need('(')
      const p = params(')')
      need(')')
      if (eat('->')) test()
      return [{ line, s: 'def', name, params: p, body: block() }]
    }
    if (eat('class')) {
      const name = word()
      let base: string | undefined
      if (eat('(')) {
        if (!is(')')) base = word()
        need(')')
      }
      return [{ line, s: 'class', name, base, body: block() }]
    }
    if (eat('try')) {
      const body = block()
      let kind: string | undefined,
        as: string | undefined,
        caught: Stmt[] = []
      if (eat('except')) {
        if (!is(':')) kind = word()
        if (eat('as')) as = word()
        caught = block()
      }
      return [{ line, s: 'try', body, kind, as, caught, last: eat('finally') ? block() : [] }]
    }
    return simple()
  }
  const list: Stmt[] = []
  while (now().t !== 'end') list.push(...statement())
  return list
}
