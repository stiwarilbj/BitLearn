// The programs inside the containers. They're written in a small part of JavaScript, together with a few
// helpers from `./kit`: page, listen, sleep, read, append, connect, get and use. Programs really run, line by
// line, and they wait when they sleep, so changing a file changes what a container does.
export type Outside = {
  env: Record<string, string>
  host: string
  read: (path: string) => string | undefined
  write: (path: string, text: string, more: boolean) => boolean
  // What a request to another machine brings back. Undefined means that nobody has this name.
  fetch: (url: string) => { status: number; body: string } | undefined
  reach: (host: string, port: number) => 'ok' | 'closed' | 'unknown'
}
export type Said = { at: number; text: string; bad?: boolean }
export type Proc = {
  tick: (now: number) => void
  log: Said[]
  ports: Set<number>
  over?: { code: number; at: number; oom?: boolean }
  ask: (path: string) => { status: number; body: string; ms: number }
  stop: (now: number) => void
  // Megabytes in use, and milliseconds of computing for each request
  memory: number
  cost: number
}
type Node =
  | { k: 'value'; v: unknown }
  | { k: 'name'; name: string }
  | { k: 'text'; parts: (string | Node)[] }
  | { k: 'dot'; of: Node; key: Node }
  | { k: 'call'; f: Node; args: Node[] }
  | { k: 'op'; op: string; a: Node; b: Node }
  | { k: 'not'; op: string; a: Node }
  | { k: 'if'; test: Node; yes: Node; no?: Node }
  | { k: 'fn'; args: string[]; body: Node }
  | { k: 'list'; items: Node[] }
  | { k: 'map'; items: [string, Node][] }
  | { k: 'let'; name: string; to: Node }
  | { k: 'set'; to: Node; op: string; v: Node }
  | { k: 'block'; body: Node[] }
  | { k: 'throw' | 'return'; v: Node }
  | { k: 'while'; test: Node; body: Node }
  | { k: 'try'; body: Node; name: string; no: Node }
type Token = { t: 'num' | 'str' | 'name' | 'op' | 'text' | 'end'; s: string; line: number }

export class ProgramError extends Error {
  line: number
  constructor(line: number, text: string) {
    super(text)
    this.line = line
  }
}
function tokens(code: string): Token[] {
  const out: Token[] = []
  const rule =
    /(\s+|\/\/.*|\/\*[^]*?\*\/)|(\d[\d_]*(?:\.\d+)?)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|(`(?:\\.|[^`\\])*`)|([A-Za-z_$][\w$]*)|(=>|===|!==|==|!=|<=|>=|&&|\|\||\?\?|\?\.|\+=|-=|\+\+|[-+*/%<>=!?:;,.(){}[\]])/gy
  let line = 1
  while (rule.lastIndex < code.length) {
    const from = rule.lastIndex,
      m = rule.exec(code)
    if (!m) throw new ProgramError(line, 'Invalid or unexpected token ' + code[from])
    const s = m[0]
    if (m[2]) out.push({ t: 'num', s, line })
    else if (m[3])
      out.push({ t: 'str', s: s.slice(1, -1).replace(/\\n/g, '\n').replace(/\\(.)/g, '$1'), line })
    else if (m[4]) out.push({ t: 'text', s: s.slice(1, -1), line })
    else if (m[5]) out.push({ t: 'name', s, line })
    else if (m[6]) out.push({ t: 'op', s, line })
    line += s.split('\n').length - 1
  }
  out.push({ t: 'end', s: '', line })
  return out
}
const power: Record<string, number> = {
  '??': 1,
  '||': 2,
  '&&': 3,
  '===': 4,
  '!==': 4,
  '==': 4,
  '!=': 4,
  '<': 5,
  '>': 5,
  '<=': 5,
  '>=': 5,
  '+': 6,
  '-': 6,
  '*': 7,
  '/': 7,
  '%': 7,
}
export function parse(code: string): Node {
  const list = tokens(code)
  let i = 0
  const is = (s: string) => list[i].t !== 'str' && list[i].t !== 'text' && list[i].s === s
  const eat = (s: string) => is(s) && !!++i
  const need = (s: string) => {
    i = Math.min(i, list.length - 1)
    if (!eat(s))
      throw new ProgramError(
        list[i].line,
        `Unexpected ${list[i].s ? `token '${list[i].s}'` : 'end of input'}`,
      )
  }
  const name = () => {
    if (list[i].t !== 'name') need('a name')
    return list[i++].s
  }
  const body = (): Node => (is('{') ? block() : expr())
  const block = (): Node => {
    need('{')
    const body: Node[] = []
    while (!is('}')) body.push(line())
    need('}')
    return { k: 'block', body }
  }
  // (a, b) => …
  const arrow = () => {
    let j = i,
      depth = 0
    if (list[j].t === 'name') return list[j + 1].s === '=>'
    if (list[j].s !== '(') return false
    do {
      if (list[j].s === '(') depth++
      if (list[j].s === ')') depth--
      j++
    } while (depth && j < list.length)
    return list[j]?.s === '=>'
  }
  const first = (): Node => {
    const t = list[i]
    if (eat('async') || eat('await')) return first()
    if (arrow()) {
      const args: string[] = []
      if (eat('(')) {
        while (!eat(')')) {
          args.push(name())
          eat(',')
        }
      } else args.push(name())
      need('=>')
      return { k: 'fn', args, body: body() }
    }
    if (eat('!') || eat('-')) return { k: 'not', op: t.s, a: first() }
    let at: Node
    if (t.t === 'num') at = { k: 'value', v: Number(t.s.replaceAll('_', '')) }
    else if (t.t === 'str') at = { k: 'value', v: t.s }
    else if (t.t === 'text') {
      const parts: (string | Node)[] = t.s
        .split(/(\$\{[^}]*\})/)
        .map((p) => (p.startsWith('${') ? parse(p.slice(2, -1)) : p.replace(/\\n/g, '\n')))
      at = { k: 'text', parts }
    } else if (t.s === '(') {
      i++
      at = expr()
      need(')')
      i--
    } else if (t.s === '[') {
      const items: Node[] = []
      for (i++; !is(']'); eat(',')) items.push(expr())
      at = { k: 'list', items }
    } else if (t.s === '{') {
      const items: [string, Node][] = []
      for (i++; !is('}'); eat(',')) {
        if (!/name|str|num/.test(list[i].t)) need('}')
        const key = list[i++].s
        items.push([key, eat(':') ? expr() : { k: 'name', name: key }])
      }
      at = { k: 'map', items }
    } else if (t.t === 'name') {
      const known: Record<string, unknown> = { true: true, false: false, null: null, undefined }
      at = t.s in known ? { k: 'value', v: known[t.s] } : { k: 'name', name: t.s }
      if (t.s === 'new') {
        i++
        return first()
      }
    } else throw new ProgramError(t.line, `Unexpected ${t.s ? `token '${t.s}'` : 'end of input'}`)
    i++
    for (;;) {
      if (eat('.') || eat('?.')) at = { k: 'dot', of: at, key: { k: 'value', v: name() } }
      else if (eat('[')) {
        at = { k: 'dot', of: at, key: expr() }
        need(']')
      } else if (is('(')) {
        const args: Node[] = []
        for (i++; !is(')'); eat(',')) args.push(expr())
        i++
        at = { k: 'call', f: at, args }
      } else return at
    }
  }
  const expr = (low = 0): Node => {
    let a = first()
    for (let p; list[i].t === 'op' && (p = power[list[i].s]) && p > low;) {
      const op = list[i++].s
      a = { k: 'op', op, a, b: expr(p) }
    }
    if (!low && eat('?')) {
      const yes = expr()
      need(':')
      return { k: 'if', test: a, yes, no: expr() }
    }
    return a
  }
  const line = (): Node => {
    while (eat(';'));
    if (is('{')) return block()
    if (eat('const') || eat('let') || eat('var')) {
      // const { page, listen } = require('./kit')
      if (is('{')) {
        while (!eat('}')) if (list[i++].t === 'end') need('}')
        need('=')
        const from = expr()
        eat(';')
        return from.k === 'call' && from.f.k === 'name' && from.f.name === 'require'
          ? { k: 'value', v: 0 }
          : from
      }
      const to = name()
      need('=')
      const v = expr()
      eat(';')
      return { k: 'let', name: to, to: v }
    }
    if (eat('if')) {
      need('(')
      const test = expr()
      need(')')
      const yes = line()
      return { k: 'if', test, yes, no: eat('else') ? line() : undefined }
    }
    if (eat('while')) {
      need('(')
      const test = expr()
      need(')')
      return { k: 'while', test, body: line() }
    }
    if (eat('try')) {
      const body = block()
      need('catch')
      let e = ''
      if (eat('(')) {
        e = name()
        need(')')
      }
      return { k: 'try', body, name: e, no: block() }
    }
    if (is('throw') || is('return')) {
      const k = list[i++].s as 'throw' | 'return'
      const v: Node = is('}') || is(';') ? { k: 'value', v: undefined } : expr()
      eat(';')
      return { k, v }
    }
    const a = expr()
    if (is('=') || is('+=') || is('-=') || is('++')) {
      const op = list[i++].s
      const v: Node = op === '++' ? { k: 'value', v: 1 } : expr()
      eat(';')
      return { k: 'set', to: a, op: op === '++' ? '+=' : op, v }
    }
    eat(';')
    return a
  }
  const all: Node[] = []
  while (list[i].t !== 'end') all.push(line())
  return { k: 'block', body: all }
}

class Thrown extends Error {}
class Back {
  v: unknown
  constructor(v: unknown) {
    this.v = v
  }
}
class Exit {
  code: number
  constructor(code: number) {
    this.code = code
  }
}
type Scope = { vars: Map<string, unknown>; up?: Scope }
type Wait = { ms: number }
type Flow = Generator<Wait, unknown, void>
type Fn = (...args: unknown[]) => unknown | Flow
const isFlow = (v: unknown): v is Flow => !!v && typeof (v as Flow).next === 'function'

export function program(name: string, code: string, out: Outside, from: number, limit = Infinity): Proc {
  let work = 0,
    now = from,
    wake = from,
    memory = 40,
    cost = 5
  const log: Said[] = [],
    ports = new Set<number>(),
    pages = new Map<string, Fn>(),
    beats: { every: number; next: number; f: Fn }[] = []
  const say = (text: unknown, bad = false) =>
    String(text)
      .split('\n')
      .forEach((t) => log.push({ at: now, text: t, bad }))
  const get = (s: Scope | undefined, k: string): Scope | undefined =>
    !s || s.vars.has(k) ? s : get(s.up, k)
  const fail = (text: string) => new Thrown(text)

  function* run(n: Node, s: Scope): Flow {
    if (++work > 40000) throw fail('This program never stops to rest')
    switch (n.k) {
      case 'value':
        return n.v
      case 'text': {
        let t = ''
        for (const p of n.parts)
          t += typeof p === 'string' ? p : String(yield* run((p as { body: Node[] }).body[0], s))
        return t
      }
      case 'name': {
        const at = get(s, n.name)
        if (!at) throw fail(`${n.name} is not defined`)
        return at.vars.get(n.name)
      }
      case 'list': {
        const items: unknown[] = []
        for (const x of n.items) items.push(yield* run(x, s))
        return items
      }
      case 'map': {
        const map: Record<string, unknown> = {}
        for (const [k, x] of n.items) map[k] = yield* run(x, s)
        return map
      }
      case 'dot': {
        const of = (yield* run(n.of, s)) as Record<string, unknown> | undefined,
          key = String(yield* run(n.key, s))
        if (of === undefined || of === null)
          throw fail(`Cannot read properties of ${of} (reading '${key}')`)
        const v = of[key]
        return typeof v === 'function' ? (v as Fn).bind(of) : v
      }
      case 'call': {
        const f = (yield* run(n.f, s)) as Fn
        if (typeof f !== 'function')
          throw fail(`${n.f.k === 'name' ? n.f.name : 'this'} is not a function`)
        const args: unknown[] = []
        for (const x of n.args) args.push(yield* run(x, s))
        const r = f(...args)
        return isFlow(r) ? yield* r : r
      }
      case 'fn':
        return function* (...args: unknown[]): Flow {
          const inner: Scope = { vars: new Map(n.args.map((a, i) => [a, args[i]])), up: s }
          try {
            const v = yield* run(n.body, inner)
            return n.body.k === 'block' ? undefined : v
          } catch (e) {
            if (e instanceof Back) return e.v
            throw e
          }
        }
      case 'not': {
        const a = yield* run(n.a, s)
        return n.op === '!' ? !a : -(a as number)
      }
      case 'op': {
        const a = (yield* run(n.a, s)) as number
        if (n.op === '&&') return a && (yield* run(n.b, s))
        if (n.op === '||') return a || (yield* run(n.b, s))
        if (n.op === '??') return a ?? (yield* run(n.b, s))
        const b = (yield* run(n.b, s)) as number
        if (n.op === '+') return a + b
        if (n.op === '-') return a - b
        if (n.op === '*') return a * b
        if (n.op === '/') return a / b
        if (n.op === '%') return a % b
        if (n.op === '<') return a < b
        if (n.op === '>') return a > b
        if (n.op === '<=') return a <= b
        if (n.op === '>=') return a >= b
        const same = n.op.length === 3 ? a === b : String(a) === String(b)
        return n.op[0] === '!' ? !same : same
      }
      case 'if':
        return (yield* run(n.test, s)) ? yield* run(n.yes, s) : n.no && (yield* run(n.no, s))
      case 'let':
        s.vars.set(n.name, yield* run(n.to, s))
        return
      case 'set': {
        const v = (yield* run(n.v, s)) as number
        const mix = (was: number) => (n.op === '+=' ? was + v : n.op === '-=' ? was - v : v)
        if (n.to.k === 'name') {
          const at = get(s, n.to.name)
          if (!at) throw fail(`${n.to.name} is not defined`)
          at.vars.set(n.to.name, mix(at.vars.get(n.to.name) as number))
        } else if (n.to.k === 'dot') {
          const of = (yield* run(n.to.of, s)) as Record<string, unknown>,
            key = String(yield* run(n.to.key, s))
          of[key] = mix(of[key] as number)
        }
        return
      }
      case 'block': {
        const inner: Scope = { vars: new Map(), up: s }
        for (const x of n.body) yield* run(x, inner)
        return
      }
      case 'throw': {
        const v = yield* run(n.v, s)
        throw v instanceof Thrown ? v : fail(String(v))
      }
      case 'return':
        throw new Back(yield* run(n.v, s))
      case 'while':
        while (yield* run(n.test, s)) yield* run(n.body, s)
        return
      case 'try':
        try {
          yield* run(n.body, s)
        } catch (e) {
          if (!(e instanceof Thrown)) throw e
          yield* run(n.no, { vars: new Map([[n.name, { message: e.message }]]), up: s })
        }
    }
  }
  const store = (path: unknown, text: unknown, more: boolean) => {
    if (!out.write(String(path), String(text) + (more ? '\n' : ''), more))
      throw fail(`EACCES: permission denied, open '${path}'`)
  }
  const top: Scope = {
    vars: new Map<string, unknown>([
      ['env', out.env],
      [
        'process',
        {
          env: out.env,
          exit: (code = 0) => {
            throw new Exit(Number(code))
          },
        },
      ],
      ['host', out.host],
      ['require', () => ({})],
      ['Math', Math],
      ['JSON', JSON],
      ['Number', Number],
      ['String', String],
      ['Error', (m: unknown) => fail(String(m))],
      ['now', () => Math.round((now - from) / 1000)],
      [
        'console',
        {
          log: (...a: unknown[]) => say(a.join(' ')),
          error: (...a: unknown[]) => say(a.join(' '), true),
        },
      ],
      ['page', (path: string, f: Fn) => void pages.set(path, typeof f === 'function' ? f : () => f)],
      ['listen', (port: number) => void ports.add(Number(port))],
      ['every', (s: number, f: Fn) => void beats.push({ every: s * 1000, next: now + s * 1000, f })],
      ['use', (mb: number) => void (memory += mb)],
      ['work', (ms: number) => void (cost = ms)],
      [
        'sleep',
        function* (s: number): Flow {
          return void (yield { ms: s * 1000 })
        },
      ],
      [
        'read',
        (path: string) => {
          const t = out.read(path)
          if (t === undefined) throw fail(`ENOENT: no such file or directory, open '${path}'`)
          return t.trim()
        },
      ],
      ['has', (path: string) => out.read(path) !== undefined],
      ['write', (path: string, t: unknown) => store(path, t, false)],
      ['append', (path: string, t: unknown) => store(path, t, true)],
      [
        'connect',
        (host: string, port: number) => {
          const r = out.reach(String(host), Number(port))
          if (r === 'unknown') throw fail(`getaddrinfo ENOTFOUND ${host}`)
          if (r === 'closed') throw fail(`connect ECONNREFUSED ${host}:${port}`)
        },
      ],
      [
        'get',
        (url: string) => {
          const r = out.fetch(String(url)),
            host = String(url)
              .replace(/^https?:\/\//, '')
              .split('/')[0]
          if (!r) throw fail(`getaddrinfo ENOTFOUND ${host.split(':')[0]}`)
          if (!r.status) throw fail(`connect ECONNREFUSED ${host}`)
          if (r.status >= 500) throw fail(`${url} answered ${r.status}`)
          return r.body.trim()
        },
      ],
    ]),
  }
  let main: Flow | undefined
  const proc: Proc = {
    log,
    ports,
    get memory() {
      return memory
    },
    get cost() {
      return cost
    },
    tick(to) {
      if (proc.over) return
      try {
        while (main && wake <= to) {
          now = Math.max(now, wake)
          work = 0
          const r = main.next()
          if (r.done) main = undefined
          else wake = now + r.value.ms
        }
        for (const b of beats)
          while (b.next <= to) {
            now = b.next
            b.next += b.every
            work = 0
            const r = b.f()
            if (isFlow(r)) for (let x = r.next(); !x.done; x = r.next());
            if (memory > limit) break
          }
      } catch (e) {
        end(e)
      }
      now = Math.max(now, to)
      if (memory > limit && !proc.over) {
        ports.clear()
        proc.over = { code: 137, at: now, oom: true }
      }
      // Without a server or a clock, there's nothing left to wait for.
      if (!main && !ports.size && !beats.length && !proc.over) proc.over = { code: 0, at: now }
    },
    ask(path) {
      const clean = path.split('?')[0] || '/',
        f = pages.get(clean)
      if (proc.over || !ports.size) return { status: 0, body: '', ms: 0 }
      if (!f) return { status: 404, body: 'Not found', ms: 2 }
      let ms = cost
      work = 0
      try {
        const r = f()
        if (!isFlow(r)) return { status: 200, body: String(r), ms }
        let x = r.next()
        for (; !x.done; x = r.next()) ms += x.value.ms
        return { status: 200, body: String(x.value), ms }
      } catch (e) {
        if (e instanceof Exit) {
          end(e)
          return { status: 0, body: '', ms }
        }
        say('Error: ' + (e as Error).message, true)
        return { status: 500, body: 'Something broke', ms }
      }
    },
    stop(at) {
      if (!proc.over) proc.over = { code: 0, at }
      ports.clear()
    },
  }
  const end = (e: unknown) => {
    ports.clear()
    main = undefined
    if (e instanceof Exit) return void (proc.over = { code: e.code, at: now })
    if (!(e instanceof Error)) throw e
    const kind = e instanceof ProgramError ? `${name}:${e.line}\nSyntaxError` : 'Error'
    say(`${kind}: ${e.message}`, true)
    proc.over = { code: 1, at: now }
  }
  try {
    main = run(parse(code), top)
  } catch (e) {
    end(e)
  }
  proc.tick(from)
  return proc
}
