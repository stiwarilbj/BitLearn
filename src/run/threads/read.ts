// Reads the everyday part of Python: functions, classes, loops, with, try, async and f-strings.
// Whatever it doesn’t know gets a clear message with a line number.
export class Wrong extends Error {
  line: number
  file?: string
  constructor(text: string, line: number) {
    super(text)
    this.line = line
  }
}
// Where something stands in its line: from, to, and the part in the middle that Python underlines with ^
export type Cols = [from: number, to: number, mid?: number, end?: number]
export type Ex = { line: number; cols?: Cols } & (
  | { e: 'const'; v: number | string | boolean | null; real?: boolean }
  | { e: 'name'; id: string }
  | { e: 'list' | 'tuple' | 'set'; items: Ex[] }
  | { e: 'dict'; items: [Ex, Ex][] }
  | { e: 'bin'; op: string; a: Ex; b: Ex }
  | { e: 'un'; op: string; a: Ex }
  | { e: 'cmp'; a: Ex; rest: [string, Ex][] }
  | { e: 'bool'; op: 'and' | 'or'; a: Ex; b: Ex }
  | { e: 'if'; test: Ex; yes: Ex; no: Ex }
  | { e: 'call'; fn: Ex; args: Ex[]; keys: [string, Ex][]; star?: Ex }
  | { e: 'at'; of: Ex; key: Ex }
  | { e: 'slice'; from?: Ex; to?: Ex; by?: Ex }
  | { e: 'attr'; of: Ex; id: string }
  | { e: 'lambda'; args: Arg[]; body: Ex }
  | { e: 'text'; parts: (string | { x: Ex; how: string; repr: boolean })[] }
  | { e: 'each'; kind: 'list' | 'set' | 'dict'; out: Ex; value?: Ex; loops: Loop[] }
  | { e: 'await'; x: Ex }
  | { e: 'star'; x: Ex }
  | { e: 'let'; id: string; x: Ex }
)
export type Loop = { to: Ex; from: Ex; ifs: Ex[] }
export type Arg = { id: string; or?: Ex; star?: boolean }
export type St = { line: number } & (
  | { s: 'ex'; x: Ex }
  | { s: 'set'; to: Ex[]; x: Ex }
  | { s: 'aug'; to: Ex; op: string; x: Ex }
  | { s: 'if'; test: Ex; yes: St[]; no: St[] }
  | { s: 'while'; test: Ex; body: St[]; no: St[] }
  | { s: 'for'; to: Ex; from: Ex; body: St[]; no: St[]; later?: boolean }
  | { s: 'def'; id: string; args: Arg[]; body: St[]; later: boolean; dec: Ex[] }
  | { s: 'class'; id: string; base?: Ex; body: St[]; dec: Ex[] }
  | { s: 'return'; x?: Ex }
  | { s: 'break' | 'continue' | 'pass' }
  | { s: 'global' | 'nonlocal'; ids: string[] }
  | { s: 'with'; items: { x: Ex; to?: Ex }[]; body: St[]; later: boolean }
  | {
      s: 'try'
      body: St[]
      not: { of?: Ex; id?: string; body: St[]; line: number }[]
      no: St[]
      end: St[]
    }
  | { s: 'raise'; x?: Ex }
  | { s: 'assert'; x: Ex; say?: Ex }
  | { s: 'del'; x: Ex[] }
  | {
      s: 'import'
      of: string
      ids: [string, string][]
      as?: string
      more?: [string, string | undefined][]
    }
)
type Token = {
  k: 'name' | 'num' | 'str' | 'op' | 'new' | 'in' | 'out' | 'end'
  s: string
  line: number
  f?: boolean
  // The columns of the first letter and of the one behind the last
  col?: number
  end?: number
}

const keywords = new Set(
  'and as assert async await break class continue def del elif else except finally for from global if import in is lambda None nonlocal not or pass raise return True False try while with yield'.split(
    ' ',
  ),
)
const escapes: Record<string, string> = { n: '\n', t: '\t', '\\': '\\', "'": "'", '"': '"', '\n': '' }
const plain = (s: string) => s.replace(/\\(n|t|\\|'|"|\n)/g, (_, c: string) => escapes[c])

export function tokens(text: string, first = 1): Token[] {
  const out: Token[] = [],
    pads = [0]
  let at = 0,
    line = first,
    start = 0,
    deep = 0,
    fresh = true
  const rule =
    /[ \t]+|\\\n|(#[^\n]*)|(\n)|([fFrR]{0,2})("""[^]*?"""|'''[^]*?'''|"(?:\\[^]|[^"\\\n])*"|'(?:\\[^]|[^'\\\n])*')|(\d[\d_]*(?:\.\d+)?(?:[eE][-+]?\d+)?|\.\d+)|([^\W\d]\w*)|(\*\*=?|\/\/=?|<<=?|>>=?|[-+*/%&|^]=|->|:=|[<>=!]=|[-+*/%<>=()[\]{},:.@&|^~;])/uy
  while (at < text.length) {
    if (fresh && !deep) {
      const [pad] = text.slice(at).match(/^[ \t]*/)!,
        rest = text[at + pad.length]
      if (rest !== undefined && rest !== '\n' && rest !== '#') {
        const n = pad.replace(/\t/g, '    ').length
        if (n > pads.at(-1)!) {
          pads.push(n)
          out.push({ k: 'in', s: '', line })
        }
        while (n < pads.at(-1)!) {
          pads.pop()
          out.push({ k: 'out', s: '', line })
        }
        if (n !== pads.at(-1)) throw new Wrong('This line isn’t indented like the ones around it.', line)
      }
      at += pad.length
      fresh = false
      if (at >= text.length) break
    }
    rule.lastIndex = at
    const m = rule.exec(text)
    if (!m) {
      const c = text[at]
      throw new Wrong(
        c === '"' || c === "'"
          ? 'A text starts here, but it doesn’t end.'
          : `“${c}” doesn’t belong here.`,
        line,
      )
    }
    const place = { col: at - start, end: at - start + m[0].length }
    at += m[0].length
    if (m[2]) {
      start = at
      if (!deep && out.length && out.at(-1)!.k !== 'new') out.push({ k: 'new', s: '\n', line })
      line++
      fresh = true
      continue
    }
    if (m[4] !== undefined) {
      const long = /^("""|''')/.test(m[4]),
        body = m[4].slice(long ? 3 : 1, long ? -3 : -1),
        how = m[3].toLowerCase()
      out.push({
        k: 'str',
        s: how.includes('r') ? body : how.includes('f') ? body : plain(body),
        line,
        f: how.includes('f'),
        ...place,
      })
      line += m[0].split('\n').length - 1
      if (m[0].includes('\n')) start = at - m[0].length + m[0].lastIndexOf('\n') + 1
      continue
    }
    if (m[5]) out.push({ k: 'num', s: m[5].replaceAll('_', ''), line, ...place })
    else if (m[6]) out.push({ k: 'name', s: m[6], line, ...place })
    else if (m[7]) {
      if ('([{'.includes(m[7])) deep++
      if (')]}'.includes(m[7])) deep--
      out.push({ k: 'op', s: m[7], line, ...place })
    } else if (m[0] === '\\\n') {
      line++
      start = at
    }
  }
  if (deep > 0) throw new Wrong('A bracket was opened, but it’s never closed.', line)
  if (out.length && out.at(-1)!.k !== 'new') out.push({ k: 'new', s: '\n', line })
  while (pads.length > 1) {
    pads.pop()
    out.push({ k: 'out', s: '', line })
  }
  out.push({ k: 'end', s: '', line })
  return out
}

const levels: string[][] = [['|'], ['^'], ['&'], ['<<', '>>'], ['+', '-'], ['*', '/', '//', '%']]
export function read(text: string, first = 1): St[] {
  return new Reader(tokens(text, first)).all()
}
class Reader {
  list: Token[]
  at = 0
  constructor(list: Token[]) {
    this.list = list
  }
  get now() {
    return this.list[this.at]
  }
  kind = () => this.now.k
  // Notes where a value stands, if it fits in one line
  spot(x: Ex, from: Token, mid?: Token, end?: Token): Ex {
    const last = this.list[this.at - 1]
    if (from.col !== undefined && last.end !== undefined && from.line === last.line)
      x.cols = mid ? [from.col, last.end, mid.col, (end ?? mid).end] : [from.col, last.end]
    return x
  }
  is(s: string) {
    const t = this.now
    return (t.k === 'op' || t.k === 'name') && t.s === s
  }
  take(s: string) {
    if (!this.is(s)) return false
    this.at++
    return true
  }
  need(s: string) {
    if (!this.take(s)) this.fail(`There should be a “${s}” here`)
  }
  fail(say: string): never {
    const t = this.now,
      what =
        t.k === 'new' || t.k === 'end'
          ? 'the end of the line'
          : t.k === 'in'
            ? 'an indented line'
            : `“${t.s}”`
    throw new Wrong(
      `${say}, but here comes ${what}.`,
      t.k === 'out' || t.k === 'end' ? Math.max(1, t.line - 1) : t.line,
    )
  }
  name() {
    const t = this.now
    if (t.k !== 'name' || keywords.has(t.s)) this.fail('There should be a name here')
    this.at++
    return t.s
  }
  all() {
    const out: St[] = []
    while (this.now.k !== 'end') {
      if (this.now.k === 'in')
        throw new Wrong('This line is indented, but nothing above it asks for that.', this.now.line)
      out.push(...this.line())
    }
    return out
  }
  block(): St[] {
    this.need(':')
    if (this.kind() !== 'new') return this.simple()
    this.at++
    if (this.kind() !== 'in') this.fail('The next line should be indented')
    this.at++
    const out: St[] = []
    while (this.now.k !== 'out' && this.now.k !== 'end') out.push(...this.line())
    this.at++
    return out
  }
  // Several short statements can share a line: a = 1; b = 2
  simple(): St[] {
    const out = [this.one()]
    while (this.take(';')) if (this.now.k !== 'new') out.push(this.one())
    if (this.now.k !== 'new') this.fail('The line should end here')
    this.at++
    return out
  }
  line(): St[] {
    const { line } = this.now
    const dec: Ex[] = []
    while (this.take('@')) {
      dec.push(this.ex())
      if (this.now.k === 'new') this.at++
    }
    let later = false
    if (this.is('async')) {
      this.at++
      later = true
    }
    if (this.take('def')) {
      const id = this.name()
      this.need('(')
      const args = this.args(')')
      this.need(')')
      if (this.take('->')) this.ex()
      return [{ s: 'def', line, id, args, body: this.block(), later, dec }]
    }
    if (this.take('class')) {
      const id = this.name()
      let base: Ex | undefined
      if (this.take('(')) {
        if (!this.is(')')) base = this.ex()
        this.need(')')
      }
      return [{ s: 'class', line, id, base, body: this.block(), dec }]
    }
    if (this.take('if')) return [this.choice(line)]
    if (this.take('while')) {
      const test = this.ex(),
        body = this.block()
      return [{ s: 'while', line, test, body, no: this.take('else') ? this.block() : [] }]
    }
    if (this.take('for')) {
      const to = this.targets()
      this.need('in')
      const from = this.many(),
        body = this.block()
      return [{ s: 'for', line, to, from, body, no: this.take('else') ? this.block() : [], later }]
    }
    if (this.take('with')) {
      const items: { x: Ex; to?: Ex }[] = []
      do {
        const x = this.ex()
        items.push({ x, to: this.take('as') ? this.unit() : undefined })
      } while (this.take(','))
      return [{ s: 'with', line, items, body: this.block(), later }]
    }
    if (this.take('try')) {
      const body = this.block(),
        not: { of?: Ex; id?: string; body: St[]; line: number }[] = []
      let no: St[] = [],
        end: St[] = []
      while (this.is('except')) {
        const { line } = this.now
        this.at++
        const of = this.is(':') ? undefined : this.ex()
        not.push({ of, id: this.take('as') ? this.name() : undefined, body: this.block(), line })
      }
      if (this.take('else')) no = this.block()
      if (this.take('finally')) end = this.block()
      return [{ s: 'try', line, body, not, no, end }]
    }
    return this.simple()
  }
  choice(line: number): St {
    const test = this.ex(),
      yes = this.block(),
      next = this.now.line
    const no = this.take('elif') ? [this.choice(next)] : this.take('else') ? this.block() : []
    return { s: 'if', line, test, yes, no }
  }
  args(end: string): Arg[] {
    const out: Arg[] = []
    while (!this.is(end)) {
      const star = this.take('*'),
        id = this.name()
      if (end === ')' && this.take(':')) this.ex()
      out.push({ id, star, or: this.take('=') ? this.ex() : undefined })
      if (!this.take(',')) break
    }
    return out
  }
  one(): St {
    const { line } = this.now
    if (this.take('pass')) return { s: 'pass', line }
    if (this.take('break')) return { s: 'break', line }
    if (this.take('continue')) return { s: 'continue', line }
    if (this.take('return'))
      return { s: 'return', line, x: this.now.k === 'new' ? undefined : this.many() }
    if (this.is('global') || this.is('nonlocal')) {
      const s = this.now.s as 'global' | 'nonlocal',
        ids: string[] = []
      this.at++
      do ids.push(this.name())
      while (this.take(','))
      return { s, line, ids }
    }
    if (this.take('raise')) return { s: 'raise', line, x: this.now.k === 'new' ? undefined : this.ex() }
    if (this.take('assert')) {
      const x = this.ex()
      return { s: 'assert', line, x, say: this.take(',') ? this.ex() : undefined }
    }
    if (this.take('del')) {
      const x = [this.unit()]
      while (this.take(',')) x.push(this.unit())
      return { s: 'del', line, x }
    }
    if (this.take('import')) {
      const all: [string, string | undefined][] = []
      do {
        const of = this.path()
        all.push([of, this.take('as') ? this.name() : undefined])
      } while (this.take(','))
      const [[of, as], ...more] = all
      return { s: 'import', line, of, ids: [], as, more: more.length ? more : undefined }
    }
    if (this.take('from')) {
      const of = this.path(),
        ids: [string, string][] = []
      this.need('import')
      const open = this.take('(')
      do {
        const id = this.name()
        ids.push([id, this.take('as') ? this.name() : id])
      } while (this.take(','))
      if (open) this.need(')')
      return { s: 'import', line, of, ids }
    }
    if (this.is('yield')) throw new Wrong('This small Python doesn’t know “yield”.', line)
    const x = this.many()
    if (this.now.k === 'op') {
      const m = this.now.s.match(/^(\*\*|\/\/|<<|>>|[-+*/%&|^])=$/)
      if (m) {
        this.at++
        this.place(x)
        return { s: 'aug', line, to: x, op: m[1], x: this.many() }
      }
      if (this.take(':')) {
        // A note about the type, which changes nothing
        this.ex()
        if (!this.is('=')) return { s: 'pass', line }
      }
      if (this.is('=')) {
        const all = [x]
        while (this.take('=')) all.push(this.many())
        const value = all.pop()!
        all.forEach((t) => this.place(t))
        return { s: 'set', line, to: all, x: value }
      }
    }
    return { s: 'ex', line, x }
  }
  path() {
    let s = this.name()
    while (this.take('.')) s += '.' + this.name()
    return s
  }
  place(x: Ex) {
    if (x.e === 'tuple' || x.e === 'list') x.items.forEach((i) => this.place(i))
    else if (x.e !== 'name' && x.e !== 'at' && x.e !== 'attr' && x.e !== 'star')
      throw new Wrong(
        'Only a name, a place in a list or a part of an object can stand left of “=”.',
        x.line,
      )
  }
  targets(): Ex {
    const { line } = this.now,
      items = [this.unit()]
    if (!this.is(',')) return items[0]
    while (this.take(',')) if (!this.is('in')) items.push(this.unit())
    return { e: 'tuple', line, items }
  }
  many(): Ex {
    const { line } = this.now,
      one = this.starred()
    if (!this.is(',')) return one
    const items = [one]
    while (this.take(',')) {
      if (this.now.k === 'new' || ['=', ':', ')', ']', ';'].some((c) => this.is(c))) break
      items.push(this.starred())
    }
    return { e: 'tuple', line, items }
  }
  starred(): Ex {
    const { line } = this.now
    return this.take('*') ? { e: 'star', line, x: this.unit() } : this.ex()
  }
  ex(): Ex {
    const { line } = this.now
    if (this.take('lambda')) {
      const args = this.args(':')
      this.need(':')
      return { e: 'lambda', line, args, body: this.ex() }
    }
    if (this.now.k === 'name' && this.list[this.at + 1].s === ':=') {
      const id = this.name()
      this.at++
      return { e: 'let', line, id, x: this.ex() }
    }
    const x = this.or()
    if (this.take('if')) {
      const test = this.or()
      this.need('else')
      return { e: 'if', line, test, yes: x, no: this.ex() }
    }
    return x
  }
  or(): Ex {
    let a = this.and()
    while (this.is('or')) {
      const { line } = this.now
      this.at++
      a = { e: 'bool', op: 'or', line, a, b: this.and() }
    }
    return a
  }
  and(): Ex {
    let a = this.not()
    while (this.is('and')) {
      const { line } = this.now
      this.at++
      a = { e: 'bool', op: 'and', line, a, b: this.not() }
    }
    return a
  }
  not(): Ex {
    const { line } = this.now
    return this.take('not') ? { e: 'un', op: 'not', line, a: this.not() } : this.compare()
  }
  compare(): Ex {
    const from = this.now,
      { line } = from,
      a = this.math(0),
      rest: [string, Ex][] = []
    for (;;) {
      const t = this.now
      let op = ''
      if (t.k === 'op' && /^([<>]=?|[=!]=)$/.test(t.s)) op = t.s
      else if (this.is('in')) op = 'in'
      else if (this.is('is')) op = 'is'
      else if (this.is('not') && this.list[this.at + 1].s === 'in') {
        this.at++
        op = 'not in'
      } else break
      this.at++
      if (op === 'is' && this.take('not')) op = 'is not'
      rest.push([op, this.math(0)])
    }
    return rest.length ? this.spot({ e: 'cmp', line, a, rest }, from) : a
  }
  math(n: number): Ex {
    if (n === levels.length) return this.sign()
    const from = this.now
    let a = this.math(n + 1)
    while (this.now.k === 'op' && levels[n].includes(this.now.s)) {
      const sign = this.now,
        { line, s } = sign
      this.at++
      a = this.spot({ e: 'bin', op: s, line, a, b: this.math(n + 1) }, from, sign)
    }
    return a
  }
  sign(): Ex {
    const { line, s, k } = this.now
    if (k === 'op' && (s === '-' || s === '+' || s === '~')) {
      this.at++
      return { e: 'un', op: s, line, a: this.sign() }
    }
    const a = this.take('await') ? ({ e: 'await', line, x: this.unit() } as Ex) : this.unit()
    return this.take('**') ? { e: 'bin', op: '**', line, a, b: this.sign() } : a
  }
  // A name or a value with everything that hangs on it: shelf.items[0].take(2)
  unit(): Ex {
    const from = this.now
    let x = this.atom()
    for (;;) {
      const mid = this.now,
        { line } = mid
      if (this.take('.')) x = this.spot({ e: 'attr', line, of: x, id: this.name() }, from)
      else if (this.take('(')) {
        const args: Ex[] = [],
          keys: [string, Ex][] = []
        let star: Ex | undefined
        while (!this.is(')')) {
          if (this.take('*')) star = this.ex()
          else if (
            this.now.k === 'name' &&
            this.list[this.at + 1].s === '=' &&
            this.list[this.at + 1].k === 'op'
          ) {
            const id = this.name()
            this.at++
            keys.push([id, this.ex()])
          } else {
            const a = this.ex()
            args.push(this.is('for') ? this.each('list', a) : a)
          }
          if (!this.take(',')) break
        }
        this.need(')')
        x = this.spot({ e: 'call', line, fn: x, args, keys, star }, from, mid, this.list[this.at - 1])
      } else if (this.take('[')) {
        const part = () => (this.is(':') || this.is(']') ? undefined : this.ex())
        const key = this.is(':') ? undefined : this.many()
        if (this.take(':')) {
          const to = part()
          x = {
            e: 'at',
            line,
            of: x,
            key: { e: 'slice', line, from: key, to, by: this.take(':') ? part() : undefined },
          }
        } else x = { e: 'at', line, of: x, key: key! }
        this.need(']')
        this.spot(x, from, mid, this.list[this.at - 1])
      } else return x
    }
  }
  each(kind: 'list' | 'set' | 'dict', out: Ex, value?: Ex): Ex {
    const { line } = this.now,
      loops: Loop[] = []
    while (this.take('for')) {
      const to = this.targets()
      this.need('in')
      const from = this.or(),
        ifs: Ex[] = []
      while (this.take('if')) ifs.push(this.or())
      loops.push({ to, from, ifs })
    }
    return { e: 'each', line, kind, out, value, loops }
  }
  atom(): Ex {
    const t = this.now,
      { line } = t
    if (t.k === 'num') {
      this.at++
      return { e: 'const', line, v: +t.s, real: /[.eE]/.test(t.s) }
    }
    if (t.k === 'str') {
      const parts: (string | { x: Ex; how: string; repr: boolean })[] = []
      while (this.now.k === 'str') {
        const { s, f, line } = this.now
        this.at++
        if (f) parts.push(...filled(s, line))
        else parts.push(s)
      }
      return parts.every((p) => typeof p === 'string')
        ? { e: 'const', line, v: parts.join('') }
        : { e: 'text', line, parts }
    }
    if (t.k === 'name') {
      if (t.s === 'True' || t.s === 'False' || t.s === 'None') {
        this.at++
        return { e: 'const', line, v: t.s === 'None' ? null : t.s === 'True' }
      }
      return this.spot({ e: 'name', line, id: this.name() }, t)
    }
    if (this.take('(')) {
      if (this.take(')')) return { e: 'tuple', line, items: [] }
      let x = this.many()
      if (this.is('for')) x = this.each('list', x)
      this.need(')')
      return x
    }
    if (this.take('[')) {
      const items: Ex[] = []
      while (!this.is(']')) {
        items.push(this.starred())
        if (this.is('for')) {
          const x = this.each('list', items[0])
          this.need(']')
          return x
        }
        if (!this.take(',')) break
      }
      this.need(']')
      return { e: 'list', line, items }
    }
    if (this.take('{')) {
      const pairs: [Ex, Ex][] = [],
        items: Ex[] = []
      while (!this.is('}')) {
        const k = this.ex()
        if (this.take(':')) {
          const v = this.ex()
          if (this.is('for')) {
            const x = this.each('dict', k, v)
            this.need('}')
            return x
          }
          pairs.push([k, v])
        } else {
          if (this.is('for')) {
            const x = this.each('set', k)
            this.need('}')
            return x
          }
          items.push(k)
        }
        if (!this.take(',')) break
      }
      this.need('}')
      return items.length ? { e: 'set', line, items } : { e: 'dict', line, items: pairs }
    }
    this.fail('There should be a value here')
  }
}
// The pieces of an f-string: text, and values in curly brackets
function filled(s: string, line: number) {
  const out: (string | { x: Ex; how: string; repr: boolean })[] = []
  let text = '',
    i = 0
  while (i < s.length) {
    if ((s[i] === '{' || s[i] === '}') && s[i + 1] === s[i]) {
      text += s[i]
      i += 2
    } else if (s[i] === '{') {
      let deep = 0,
        j = i + 1,
        quote = ''
      for (; j < s.length; j++) {
        const c = s[j]
        if (quote) quote = c === quote ? '' : quote
        else if (c === '"' || c === "'") quote = c
        else if ('([{'.includes(c)) deep++
        else if (c === '}' && !deep) break
        else if (')]}'.includes(c)) deep--
        else if (c === ':' && !deep) break
      }
      const end = s.indexOf('}', j)
      if (end < 0) throw new Wrong('A curly bracket in this text is never closed.', line)
      let what = s.slice(i + 1, j),
        repr = false
      if (what.endsWith('!r')) {
        what = what.slice(0, -2)
        repr = true
      }
      if (what.endsWith('=') && !/[=!<>]=$/.test(what)) {
        text += what
        what = what.slice(0, -1)
        repr = true
      }
      if (text) out.push(plain(text))
      text = ''
      // Columns would count from the start of the bracket, so they're left out.
      const inside = tokens(what.trim(), line).map((t) => ({ ...t, col: undefined }))
      const r = new Reader(inside)
      out.push({ x: r.many(), how: s[j] === ':' ? s.slice(j + 1, end) : '', repr })
      i = end + 1
    } else text += s[i++]
  }
  if (text) out.push(plain(text))
  return out
}
