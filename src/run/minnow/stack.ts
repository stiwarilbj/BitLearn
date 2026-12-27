import type { Checked } from './check.ts'
import { Trap, trouble, work, written, type Did } from './draft.ts'
import type { Expr, Stmt, Tree, Type } from './tree.ts'

// A machine that doesn’t exist: it has a pile of values instead of registers.
export type Code = { w: string; n?: number; name?: string; text?: string; kind?: Type; line: number }
export type Book = { name: string; params: string[]; code: Code[] }
export const spellCode = (c: Code) =>
  [c.w, c.text !== undefined ? `"${c.text}"` : (c.name ?? c.n)].filter((x) => x !== undefined).join(' ')
const words: Record<string, string> = {
  '+': 'add',
  '-': 'sub',
  '*': 'mul',
  '/': 'div',
  '%': 'rest',
  '<': 'less',
  '<=': 'most',
  '>': 'more',
  '>=': 'least',
  '==': 'same',
  '!=': 'differ',
}
export const signOf = (w: string) => Object.keys(words).find((k) => words[k] === w)
export function bytecode(tree: Tree, info: Checked): Book[] {
  const build = (name: string, params: string[], body: Stmt[]): Book => {
    const code: Code[] = []
    let line = 1,
      hidden = 0
    const put = (w: string, more: Partial<Code> = {}) => code.push({ w, line, ...more }) - 1
    const land = (i: number) => (code[i].n = code.length)
    const value = (e: Expr): void => {
      switch (e.is) {
        case 'number':
          return void put('push', { n: e.value })
        case 'bool':
          return void put('push', { n: +e.value })
        case 'text':
          return void put('text', { text: e.value })
        case 'name':
          return void put('get', { name: info.means.get(e.id)!.key })
        case 'list':
          e.items.forEach(value)
          return void put('list', { n: e.items.length })
        case 'pick':
          value(e.list)
          value(e.index)
          return void put('pick')
        case 'single':
          if (e.op === '-') {
            put('push', { n: 0 })
            value(e.inner)
            return void put('sub')
          }
          value(e.inner)
          put('push', { n: 0 })
          return void put('same')
        case 'pair': {
          value(e.left)
          if (e.op === '&&' || e.op === '||') {
            put('twice')
            const skip = put(e.op === '&&' ? 'ifnot' : 'if')
            put('drop')
            value(e.right)
            land(skip)
            return
          }
          value(e.right)
          return void put(words[e.op])
        }
        case 'call': {
          e.args.forEach(value)
          const kind = e.name === 'show' ? info.types.get(e.args[0].id) : undefined
          if (info.fns.has(e.name)) put('call', { name: e.name, n: e.args.length })
          else put(e.name, { kind })
        }
      }
    }
    const walk = (list: Stmt[]) => {
      for (const s of list) {
        line = s.line
        switch (s.is) {
          case 'let':
            value(s.value)
            put('put', { name: info.means.get(s.id)!.key })
            break
          case 'set':
            if (s.index) {
              put('get', { name: info.means.get(s.id)!.key })
              value(s.index)
              value(s.value)
              put('fill')
            } else {
              value(s.value)
              put('put', { name: info.means.get(s.id)!.key })
            }
            break
          case 'do': {
            value(s.value)
            const f = info.fns.get((s.value as { name: string }).name)
            if ((f && f.back !== 'none') || (s.value as { name: string }).name === 'size') put('drop')
            break
          }
          case 'if': {
            value(s.test)
            const no = put('ifnot')
            walk(s.then)
            if (s.other) {
              const end = put('jump')
              land(no)
              walk(s.other)
              land(end)
            } else land(no)
            break
          }
          case 'while': {
            const top = code.length
            value(s.test)
            const out = put('ifnot')
            walk(s.body)
            put('jump', { n: top })
            land(out)
            break
          }
          case 'repeat': {
            const name = 'left' + (hidden++ || '') + '’'
            value(s.times)
            put('put', { name })
            const top = code.length
            put('get', { name })
            put('push', { n: 0 })
            put('more')
            const out = put('ifnot')
            walk(s.body)
            put('get', { name })
            put('push', { n: 1 })
            put('sub')
            put('put', { name })
            put('jump', { n: top })
            land(out)
            break
          }
          case 'return':
            if (s.value) value(s.value)
            put('back', { n: +!!s.value })
            break
        }
      }
    }
    walk(body)
    put(name === 'main' ? 'stop' : 'back', name === 'main' ? {} : { n: 0 })
    return { name, params, code }
  }
  return [
    build(
      'main',
      [],
      tree.body.filter((s) => s.is !== 'fn'),
    ),
    ...tree.body.flatMap((s) =>
      s.is === 'fn'
        ? [
            build(
              s.name,
              s.params.map((p) => info.things.find((t) => t.at === p.at)!.key),
              s.body,
            ),
          ]
        : [],
    ),
  ]
}
export type Cell = number | string | number[]
export type Frame = { book: Book; at: number; vars: Map<string, Cell>; floor: number }
export type Vm = { frames: Frame[]; pile: Cell[]; did: Did[]; steps: number; over: boolean }
export const wake = (books: Book[]): Vm => ({
  frames: [{ book: books[0], at: 0, vars: new Map(), floor: 0 }],
  pile: [],
  did: [],
  steps: 0,
  over: false,
})
export function tick(v: Vm, books: Book[]) {
  const f = v.frames.at(-1)!,
    c = f.book.code[f.at++],
    pop = () => v.pile.pop()!,
    num = () => pop() as number
  v.steps++
  try {
    switch (c.w) {
      case 'push':
        v.pile.push(c.n!)
        break
      case 'text':
        v.pile.push(c.text!)
        break
      case 'get':
        v.pile.push(f.vars.get(c.name!)!)
        break
      case 'put':
        f.vars.set(c.name!, pop())
        break
      case 'twice':
        v.pile.push(v.pile.at(-1)!)
        break
      case 'drop':
        pop()
        break
      case 'jump':
        f.at = c.n!
        break
      case 'if':
        if (num()) f.at = c.n!
        break
      case 'ifnot':
        if (!num()) f.at = c.n!
        break
      case 'list':
        v.pile.push(v.pile.splice(v.pile.length - c.n!, c.n!) as number[])
        break
      case 'pick': {
        const i = num(),
          l = pop() as number[]
        if (i < 0 || i >= l.length) throw new Trap(trouble.place(i, l.length))
        v.pile.push(l[i])
        break
      }
      case 'fill': {
        const x = num(),
          i = num(),
          l = pop() as number[]
        if (i < 0 || i >= l.length) throw new Trap(trouble.place(i, l.length))
        l[i] = x
        break
      }
      case 'call': {
        const book = books.find((b) => b.name === c.name)!,
          args = v.pile.splice(v.pile.length - c.n!, c.n!)
        if (v.frames.length > 60) throw new Trap(trouble.deep)
        v.frames.push({
          book,
          at: 0,
          vars: new Map(book.params.map((p, i) => [p, args[i]])),
          floor: v.pile.length,
        })
        break
      }
      case 'back': {
        const x = c.n ? pop() : undefined
        v.pile.length = f.floor
        v.frames.pop()
        if (x !== undefined) v.pile.push(x)
        break
      }
      case 'flash':
        v.did.push({ flash: num() })
        break
      case 'dark':
        v.did.push({ dark: num() })
        break
      case 'show':
        v.did.push({ show: written(pop(), c.kind) })
        break
      case 'size':
        v.pile.push((pop() as number[]).length)
        break
      case 'stop':
        v.over = true
        break
      default: {
        const b = pop(),
          a = pop()
        v.pile.push(
          typeof a === 'number' && typeof b === 'number'
            ? work(signOf(c.w)!, a, b)
            : +((a === b) === (c.w === 'same')),
        )
      }
    }
  } catch (e) {
    if (!(e instanceof Trap)) throw e
    v.did.push({ error: e.message })
    v.over = true
  }
}
export function runPile(books: Book[], most = 400_000) {
  const v = wake(books)
  while (!v.over) {
    tick(v, books)
    if (v.steps > most) {
      v.did.push({ error: trouble.long })
      v.over = true
    }
  }
  return v
}

// ——— No translation at all: walk over the tree and do what it says.
class Back {
  value?: Cell
  constructor(v?: Cell) {
    this.value = v
  }
}
export function stroll(tree: Tree, info: Checked, most = 400_000, visit?: (id: number) => void) {
  const did: Did[] = []
  let steps = 0
  const see = (x: { id: number }) => {
    visit?.(x.id)
    if (++steps > most) throw new Trap(trouble.long)
  }
  const value = (e: Expr, env: Map<string, Cell>, deep: number): Cell => {
    see(e)
    const v = (x: Expr) => value(x, env, deep),
      n = (x: Expr) => v(x) as number
    switch (e.is) {
      case 'number':
        return e.value
      case 'bool':
        return +e.value
      case 'text':
        return e.value
      case 'name':
        return env.get(info.means.get(e.id)!.key)!
      case 'list':
        return e.items.map(n)
      case 'pick': {
        const l = v(e.list) as number[],
          i = n(e.index)
        if (i < 0 || i >= l.length) throw new Trap(trouble.place(i, l.length))
        return l[i]
      }
      case 'single':
        return e.op === '-' ? -n(e.inner) | 0 : +!n(e.inner)
      case 'pair': {
        const a = v(e.left)
        if (e.op === '&&') return a ? v(e.right) : a
        if (e.op === '||') return a ? a : v(e.right)
        const b = v(e.right)
        return typeof a === 'number' && typeof b === 'number'
          ? work(e.op, a, b)
          : +((a === b) === (e.op === '=='))
      }
      case 'call': {
        const args = e.args.map(v)
        const f = tree.body.find((s) => s.is === 'fn' && s.name === e.name)
        if (f?.is !== 'fn') {
          if (e.name === 'flash') did.push({ flash: args[0] as number })
          else if (e.name === 'dark') did.push({ dark: args[0] as number })
          else if (e.name === 'show') did.push({ show: written(args[0], info.types.get(e.args[0].id)) })
          else return (args[0] as number[]).length
          return 0
        }
        if (deep > 60) throw new Trap(trouble.deep)
        const own = new Map<string, Cell>(
          f.params.map((p, i) => [info.things.find((t) => t.at === p.at)!.key, args[i]]),
        )
        return walk(f.body, own, deep + 1)?.value ?? 0
      }
    }
  }
  const walk = (list: Stmt[], env: Map<string, Cell>, deep: number): Back | undefined => {
    for (const s of list) {
      if (s.is === 'fn') continue
      if (s.is !== 'do') see(s)
      const v = (x: Expr) => value(x, env, deep)
      switch (s.is) {
        case 'let':
          env.set(info.means.get(s.id)!.key, v(s.value))
          break
        case 'set': {
          const key = info.means.get(s.id)!.key
          if (!s.index) env.set(key, v(s.value))
          else {
            const l = env.get(key) as number[],
              i = v(s.index) as number,
              x = v(s.value) as number
            if (i < 0 || i >= l.length) throw new Trap(trouble.place(i, l.length))
            l[i] = x
          }
          break
        }
        case 'do':
          v(s.value)
          break
        case 'if': {
          const r = v(s.test) ? walk(s.then, env, deep) : s.other && walk(s.other, env, deep)
          if (r) return r
          break
        }
        case 'while':
          while (v(s.test)) {
            const r = walk(s.body, env, deep)
            if (r) return r
          }
          break
        case 'repeat':
          for (let i = v(s.times) as number; i > 0; i--) {
            const r = walk(s.body, env, deep)
            if (r) return r
          }
          break
        case 'return':
          return new Back(s.value && v(s.value))
      }
    }
  }
  try {
    walk(tree.body, new Map(), 0)
  } catch (e) {
    if (!(e instanceof Trap)) throw e
    did.push({ error: e.message })
  }
  return { did, steps }
}
