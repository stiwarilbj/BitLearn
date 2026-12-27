import { read, Wrong, type Arg, type Cols, type Ex, type Loop, type St } from './read.ts'

// Turns a program into small steps for the machine in machine.ts. A line such as `sold = sold + 1`
// becomes: get sold, push 1, add, put sold. Between any two of them, another thread can cut in.
export type Step = [op: string, a: unknown, line: number, cols?: Cols]
// A function never changes while a program runs, so copies of a running program share it.
export class Code {
  name: string
  args: Arg[]
  later: boolean
  line: number
  body: Step[] = []
  // Names that a function inside of this one uses, too
  lent = new Set<string>()
  // How many of its arguments have a value to fall back on
  spare: string[]
  // The file it comes from, if the program has several
  file: string
  constructor(name: string, args: Arg[], later: boolean, line: number, file = '') {
    this.file = file
    this.name = name
    this.args = args
    this.later = later
    this.line = line
    this.spare = args.filter((a) => a.or).map((a) => a.id)
  }
}
export type Program = {
  main: Code
  text: string
  // Global names and parts of objects that change after they were set for the first time
  shared: Set<string>
  // Global names that functions use. Whatever belongs to other names stays with the main thread.
  inside: Set<string>
  changing: Set<string>
  // Modules from files of the project
  own: Map<string, Code>
}
// A program can bring files along: import cable. `explain` names the files whose asserts are written down
// piece by piece, so that a failed one can say what it saw.
export type Extra = {
  files?: Map<string, { file: string; text: string }>
  explain?: (file: string) => boolean
  file?: string
}
type Scope = {
  code: Code
  names: Set<string> | null
  global: Set<string>
  outer: Set<string>
  up: Scope | null
  aka: Map<string, string>[]
}
type Undo = { kind: 'loop'; breaks: number[]; again: number } | { kind: 'try'; run: () => void }

const assigned = (body: St[], out = new Set<string>()): Set<string> => {
  const put = (x: Ex) => {
    if (x.e === 'name') out.add(x.id)
    else if (x.e === 'tuple' || x.e === 'list') x.items.forEach(put)
    else if (x.e === 'star') put(x.x)
  }
  // Names that are set in the middle of a line: while (dish := shelf.get())
  const seek = (x: unknown): void => {
    if (typeof x !== 'object' || x === null) return
    if (Array.isArray(x)) return x.forEach(seek)
    const { e, s, id } = x as { e?: string; s?: string; id?: string }
    if (s === 'def' || s === 'class' || e === 'lambda') return
    if (e === 'let') out.add(id!)
    Object.values(x).forEach(seek)
  }
  seek(body)
  for (const s of body) {
    if (s.s === 'set') s.to.forEach(put)
    else if (s.s === 'aug') put(s.to)
    else if (s.s === 'for') {
      put(s.to)
      assigned(s.body, out)
      assigned(s.no, out)
    } else if (s.s === 'if') {
      assigned(s.yes, out)
      assigned(s.no, out)
    } else if (s.s === 'while') {
      assigned(s.body, out)
      assigned(s.no, out)
    } else if (s.s === 'def' || s.s === 'class') out.add(s.id)
    else if (s.s === 'with') {
      s.items.forEach((i) => i.to && put(i.to))
      assigned(s.body, out)
    } else if (s.s === 'try') {
      for (const part of [s.body, s.no, s.end, ...s.not.map((n) => n.body)]) assigned(part, out)
      s.not.forEach((n) => n.id && out.add(n.id))
    } else if (s.s === 'import') {
      if (s.ids.length) s.ids.forEach(([, as]) => out.add(as))
      else
        [[s.of, s.as] as const, ...(s.more ?? [])].forEach(([of, as]) => out.add(as ?? of.split('.')[0]))
    }
  }
  return out
}

export function build(text: string, before = '', extra: Extra = {}): Program {
  // Hidden lines count backward from 0, so that line 1 is the first one the reader sees.
  const src = before ? before + '\n' + text : text,
    first = before ? 1 - before.split('\n').length : 1
  const tree = read(src, first)
  const main = new Code('main', [], false, 1, extra.file)
  const own = new Map<string, Code>()
  const shared = new Set<string>(),
    inside = new Set<string>(),
    changing = new Set<string>(),
    sets = new Map<string, number>()
  let made = 0

  const top: Scope = { code: main, names: null, global: new Set(), outer: new Set(), up: null, aka: [] }
  // Every module has names of its own. In the machine, `price` of cable.py is called cable::price.
  const module = (name: string) => {
    const found = extra.files?.get(name)
    if (!found || own.has(name)) return own.has(name)
    const { file, text } = found,
      code = new Code('<module>', [], false, 1, file)
    own.set(name, code)
    let tree: St[]
    try {
      tree = read(text)
    } catch (e) {
      if (e instanceof Wrong) e.file = file
      throw e
    }
    gen({ ...top, code, aka: [] }, null, name + '::').block(tree)
    code.body.push(['module', name, 0], ['return', null, 0])
    return true
  }
  function gen(scope: Scope, method: string | null, pre = '') {
    const { code } = scope,
      { body } = code
    let seen: St | null = null
    const undo: Undo[] = [],
      caught: string[] = []
    const put = (op: string, a: unknown, line: number, cols?: Cols) =>
      body.push(cols ? [op, a, line, cols] : [op, a, line]) - 1
    const here = () => body.length
    const land = (at: number) => (body[at][1] = body.length)
    const real = (id: string) => {
      for (let i = scope.aka.length - 1; i >= 0; i--)
        if (scope.aka[i].has(id)) return scope.aka[i].get(id)!
      return id
    }
    // Where a name lives: in this function, in one around it, or in the whole program
    const find = (id: string): [kind: 'own' | 'up' | 'all', hops: number] => {
      if (!scope.names || scope.global.has(id)) return ['all', 0]
      if (scope.names.has(id)) return ['own', 0]
      let s = scope.up,
        n = 1
      while (s && s.names) {
        if (s.names.has(id)) {
          s.code.lent.add(id)
          return ['up', n]
        }
        s = s.up
        n++
      }
      return ['all', 0]
    }
    const load = (name: string, line: number, cols?: Cols) => {
      const plain = real(name),
        [kind, n] = find(plain),
        id = kind === 'all' ? pre + plain : plain
      if (kind === 'all') {
        put('get', id, line, cols)
        if (scope.names) inside.add(id)
      } else put('own', [id, n], line, cols)
    }
    const store = (name: string, line: number) => {
      const plain = real(name),
        [kind, n] = find(plain),
        id = kind === 'all' ? pre + plain : plain
      if (kind === 'all') {
        put('put', id, line)
        if (scope.names) {
          shared.add(id)
          inside.add(id)
        } else sets.set(id, (sets.get(id) ?? 0) + (undo.some((u) => u.kind === 'loop') ? 2 : 1))
      } else {
        put('keep', [id, n], line)
        if (n) shared.add('^' + id)
      }
    }
    const temp = (what: string) => {
      const id = what + '#' + ++made
      scope.names?.add(id)
      return id
    }
    const place = (x: Ex) => {
      const { line } = x
      if (x.e === 'name') store(x.id, line)
      else if (x.e === 'tuple' || x.e === 'list') {
        const star = x.items.findIndex((i) => i.e === 'star')
        put('split', [x.items.length, star], line)
        x.items.forEach((i) => place(i.e === 'star' ? i.x : i))
      } else if (x.e === 'attr') {
        ex(x.of)
        put('setattr', x.id, line)
        if (method !== '__init__') changing.add(x.id)
      } else if (x.e === 'at') {
        ex(x.of)
        ex(x.key)
        put('setat', null, line)
      }
    }
    const each = (loops: Loop[], i: number, line: number, inside: () => void) => {
      if (i === loops.length) return inside()
      const l = loops[i]
      ex(l.from)
      put('iter', null, line)
      const names = assigned([{ s: 'set', line, to: [l.to], x: l.from }])
      scope.aka.push(new Map([...names].map((n) => [n, temp(n)])))
      const start = here(),
        out = put('next', 0, line)
      place(l.to)
      const skips = l.ifs.map((c) => {
        ex(c)
        return put('unless', 0, line)
      })
      each(loops, i + 1, line, inside)
      skips.forEach(land)
      put('jump', start, line)
      land(out)
      scope.aka.pop()
    }
    function ex(x: Ex): void {
      value(x)
      if (seen && x.e !== 'const' && x.e !== 'slice') put('peek', x, x.line)
    }
    function value(x: Ex): void {
      const { line, cols } = x
      switch (x.e) {
        case 'const':
          put('push', x.real ? { t: 'real', n: x.v } : x.v, line)
          break
        case 'name':
          load(x.id, line, cols)
          break
        case 'list':
        case 'tuple':
        case 'set': {
          const star = x.items.some((i) => i.e === 'star')
          x.items.forEach((i) => {
            ex(i.e === 'star' ? i.x : i)
          })
          put('make', [x.e, x.items.length, star ? x.items.map((i) => i.e === 'star') : null], line)
          break
        }
        case 'dict':
          x.items.forEach(([k, v]) => {
            ex(k)
            ex(v)
          })
          put('make', ['dict', x.items.length, null], line)
          break
        case 'bin':
          ex(x.a)
          ex(x.b)
          put('math', x.op, line, cols)
          break
        case 'un':
          ex(x.a)
          put('sign', x.op, line)
          break
        case 'cmp': {
          ex(x.a)
          const ends: number[] = []
          x.rest.forEach(([op, b], i) => {
            ex(b)
            if (i < x.rest.length - 1) {
              const t = temp('mid')
              store(t, line)
              load(t, line)
              put('test', op, line, cols)
              ends.push(put('and', 0, line))
              load(t, line)
            } else put('test', op, line, cols)
          })
          ends.forEach(land)
          break
        }
        case 'bool': {
          ex(x.a)
          const end = put(x.op, 0, line)
          ex(x.b)
          land(end)
          break
        }
        case 'if': {
          ex(x.test)
          const no = put('unless', 0, line)
          ex(x.yes)
          const end = put('jump', 0, line)
          land(no)
          ex(x.no)
          land(end)
          break
        }
        case 'call':
          ex(x.fn)
          x.args.forEach(ex)
          if (x.star) ex(x.star)
          x.keys.forEach(([, v]) => ex(v))
          put('call', [x.args.length, x.keys.map(([k]) => k), !!x.star], line, cols)
          break
        case 'at':
          ex(x.of)
          ex(x.key)
          put('at', null, line, cols)
          break
        case 'slice':
          for (const p of [x.from, x.to, x.by])
            if (p) ex(p)
            else put('push', null, line)
          put('make', ['slice', 3, null], line)
          break
        case 'attr':
          ex(x.of)
          put('attr', x.id, line, cols)
          break
        case 'lambda':
          fn('lambda', x.args, [{ s: 'return', line: x.body.line, x: x.body }], false, line)
          break
        case 'text':
          x.parts.forEach((p) => {
            if (typeof p === 'string') put('push', p, line)
            else {
              ex(p.x)
              put('format', [p.how, p.repr], line)
            }
          })
          put('join', x.parts.length, line)
          break
        case 'each': {
          const box = temp('all')
          put('make', [x.kind, 0, null], line)
          store(box, line)
          each(x.loops, 0, line, () => {
            load(box, line)
            ex(x.out)
            if (x.value) ex(x.value)
            put('add', x.kind, line)
          })
          load(box, line)
          break
        }
        case 'await':
          ex(x.x)
          put('await', null, line)
          break
        case 'let':
          ex(x.x)
          put('dup', null, line)
          store(x.id, line)
          break
        case 'star':
          throw new Wrong('A star can’t stand here.', line)
      }
    }
    function fn(
      id: string,
      args: Arg[],
      inner: St[],
      later: boolean,
      line: number,
      own: string | null = null,
    ) {
      const c = new Code(id, args, later, line, code.file),
        names = assigned(inner)
      args.forEach((a) => names.add(a.id))
      const globals = new Set<string>(),
        outer = new Set<string>()
      const seek = (list: St[]) => {
        for (const s of list) {
          if (s.s === 'global') s.ids.forEach((n) => globals.add(n))
          else if (s.s === 'nonlocal') s.ids.forEach((n) => outer.add(n))
          else if (s.s === 'if') [s.yes, s.no].forEach(seek)
          else if (s.s === 'for' || s.s === 'while' || s.s === 'with') seek(s.body)
          else if (s.s === 'try') [s.body, s.no, s.end, ...s.not.map((n) => n.body)].forEach(seek)
        }
      }
      seek(inner)
      globals.forEach((n) => names.delete(n))
      outer.forEach((n) => names.delete(n))
      args.forEach((a) => a.or && ex(a.or))
      const s: Scope = {
        code: c,
        names,
        global: globals,
        outer,
        up: scope,
        aka: scope.aka.map((m) => new Map([...m].filter(([k]) => !names.has(k)))),
      }
      // Names of a list in the making belong to the function around it.
      gen(s, own, pre).block(inner)
      c.body.push(['push', null, line], ['return', null, line])
      put('def', c, line)
    }
    // Leaves everything between here and a loop, or the whole function
    const leave = (stop: Undo | null) => {
      for (let i = undo.length - 1; i >= 0; i--) {
        const u = undo[i]
        if (u === stop) break
        if (u.kind === 'try') {
          const rest = undo.splice(i)
          u.run()
          undo.push(...rest)
        }
      }
    }
    const guarded = (inner: () => void, end: () => void, broken: () => void, line: number) => {
      const start = put('try', 0, line)
      undo.push({
        kind: 'try',
        run: () => {
          put('endtry', null, line)
          end()
        },
      })
      inner()
      undo.pop()
      put('endtry', null, line)
      end()
      const over = put('jump', 0, line)
      land(start)
      broken()
      land(over)
    }
    function st(s: St): void {
      const { line } = s
      switch (s.s) {
        case 'ex':
          ex(s.x)
          put('drop', 0, line)
          break
        case 'set':
          ex(s.x)
          s.to.forEach((t, i) => {
            if (i < s.to.length - 1) put('dup', null, line)
            place(t)
          })
          break
        case 'aug':
          if (s.to.e === 'name') {
            load(s.to.id, line)
            ex(s.x)
            put('math', s.op + '=', line)
            store(s.to.id, line)
          } else if (s.to.e === 'attr') {
            ex(s.to.of)
            put('dup', null, line)
            put('attr', s.to.id, line)
            ex(s.x)
            put('math', s.op + '=', line)
            put('swap', null, line)
            put('setattr', s.to.id, line)
            if (method !== '__init__') changing.add(s.to.id)
          } else if (s.to.e === 'at') {
            ex(s.to.of)
            ex(s.to.key)
            put('dup2', null, line)
            put('at', null, line)
            ex(s.x)
            put('math', s.op + '=', line)
            put('under', null, line)
            put('setat', null, line)
          }
          break
        case 'if': {
          ex(s.test)
          const no = put('unless', 0, line)
          block(s.yes)
          if (s.no.length) {
            const end = put('jump', 0, line)
            land(no)
            block(s.no)
            land(end)
          } else land(no)
          break
        }
        case 'while': {
          const start = here()
          ex(s.test)
          const out = put('unless', 0, line),
            loop: Undo = { kind: 'loop', breaks: [], again: start }
          undo.push(loop)
          block(s.body)
          undo.pop()
          put('jump', start, line)
          land(out)
          block(s.no)
          loop.breaks.forEach(land)
          break
        }
        case 'for': {
          ex(s.from)
          put('iter', null, line)
          const start = here(),
            out = put('next', 0, line),
            loop: Undo = { kind: 'loop', breaks: [], again: start }
          undo.push(loop)
          place(s.to)
          block(s.body)
          undo.pop()
          put('jump', start, line)
          land(out)
          block(s.no)
          const past = put('jump', 0, line)
          loop.breaks.forEach(land)
          if (loop.breaks.length) put('drop', 0, line)
          land(past)
          break
        }
        case 'break':
        case 'continue': {
          const loop = undo.findLast((u) => u.kind === 'loop') as (Undo & { kind: 'loop' }) | undefined
          if (!loop) throw new Wrong(`“${s.s}” only works inside of a loop.`, line)
          leave(loop)
          if (s.s === 'break') loop.breaks.push(put('jump', 0, line))
          else put('jump', loop.again, line)
          break
        }
        case 'def': {
          s.dec.forEach(ex)
          fn(s.id, s.args, s.body, s.later, line, method === 'class' ? s.id : null)
          s.dec.forEach(() => put('call', [1, [], false], line))
          store(s.id, line)
          break
        }
        case 'class': {
          s.dec.forEach(ex)
          if (s.base) ex(s.base)
          else put('push', null, line)
          let n = 0
          for (const b of s.body) {
            if (b.s === 'def') {
              b.dec.forEach(ex)
              fn(b.id, b.args, b.body, b.later, b.line, b.id)
              b.dec.forEach(() => put('call', [1, [], false], line))
              put('named', b.id, line)
              n++
            } else if (b.s === 'set' && b.to.length === 1 && b.to[0].e === 'name') {
              ex(b.x)
              put('named', b.to[0].id, line)
              n++
            } else if (b.s !== 'pass' && !(b.s === 'ex' && b.x.e === 'const'))
              throw new Wrong('In a class, only functions and plain values work here.', b.line)
          }
          put('class', [s.id, n], line)
          s.dec.forEach(() => put('call', [1, [], false], line))
          store(s.id, line)
          break
        }
        case 'return':
          if (!scope.names) throw new Wrong('“return” only works inside of a function.', line)
          if (s.x) ex(s.x)
          else put('push', null, line)
          leave(null)
          put('return', null, line)
          break
        case 'with': {
          const one = (i: number) => {
            if (i === s.items.length) return block(s.body)
            const it = s.items[i],
              held = temp('with')
            ex(it.x)
            put('dup', null, line)
            store(held, line)
            put('enter', null, line, it.x.cols)
            if (it.to) place(it.to)
            else put('drop', 0, line)
            guarded(
              () => one(i + 1),
              () => {
                load(held, line)
                put('exit', false, line, it.x.cols)
              },
              () => {
                load(held, line)
                put('exit', true, line, it.x.cols)
              },
              line,
            )
          }
          one(0)
          break
        }
        case 'try': {
          const whole = () => {
            if (!s.not.length) {
              block(s.body)
              return block(s.no)
            }
            const start = put('try', 0, line)
            undo.push({ kind: 'try', run: () => put('endtry', null, line) })
            block(s.body)
            undo.pop()
            put('endtry', null, line)
            block(s.no)
            const ends = [put('jump', 0, line)]
            land(start)
            for (const n of s.not) {
              let next = -1
              if (n.of) {
                put('dup', null, n.line)
                ex(n.of)
                put('fits', null, n.line)
                next = put('unless', 0, n.line)
              }
              const e = temp('error')
              store(e, n.line)
              if (n.id) {
                load(e, n.line)
                store(n.id, n.line)
              }
              caught.push(e)
              block(n.body)
              caught.pop()
              ends.push(put('jump', 0, line))
              if (next >= 0) land(next)
              else {
                ends.forEach(land)
                return
              }
            }
            put('raise', 'again', line)
            ends.forEach(land)
          }
          if (!s.end.length) whole()
          else
            guarded(
              whole,
              () => block(s.end),
              () => {
                block(s.end)
                put('raise', 'again', line)
              },
              line,
            )
          break
        }
        case 'raise':
          if (s.x) ex(s.x)
          else if (caught.length) load(caught[caught.length - 1], line)
          put('raise', s.x || caught.length ? 'new' : 'last', line)
          break
        case 'assert': {
          const tell = extra.explain?.(code.file)
          if (tell) {
            put('blame', s, line)
            seen = s
          }
          ex(s.x)
          seen = null
          const ok = put('if', 0, line)
          if (s.say) ex(s.say)
          else put('push', null, line)
          put('raise', 'assert', line)
          land(ok)
          break
        }
        case 'del':
          s.x.forEach((x) => {
            if (x.e === 'at') {
              ex(x.of)
              ex(x.key)
              put('delat', null, line)
            } else if (x.e === 'name') {
              put('push', null, line)
              store(x.id, line)
            } else throw new Wrong('“del” only works for a name or a place in a list here.', line)
          })
          break
        case 'import':
          if (s.ids.length) {
            const mine = module(s.of)
            for (const [id, as] of s.ids) {
              put('module', s.of, line)
              put(mine ? 'from' : 'attr', id, line)
              store(as, line)
            }
          } else {
            for (const [of, as] of [[s.of, s.as] as const, ...(s.more ?? [])]) {
              module(of)
              put('module', as ? of : of.split('.')[0], line)
              store(as ?? of.split('.')[0], line)
            }
          }
          break
      }
    }
    const block = (list: St[]) => list.forEach(st)
    return { block }
  }
  gen(top, null).block(tree)
  main.body.push(['push', null, 0], ['return', null, 0])
  // A name that’s set only once at the start never changes under anybody’s hands.
  for (const [id, n] of sets) if (n > 1 && inside.has(id)) shared.add(id)
  return { main, text, shared, inside, changing, own }
}
