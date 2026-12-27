import { lex, reserved, type Token, type Trouble } from './words.ts'

// From words to a tree. Every node knows the part of the program that it comes from.
export type Type = 'int' | 'bool' | 'text' | 'list' | 'none' | '?'
type Base = { id: number; at: number; till: number; line: number }
export type Expr = Base &
  (
    | { is: 'number'; value: number }
    | { is: 'bool'; value: boolean }
    | { is: 'text'; value: string }
    | { is: 'name'; name: string }
    | { is: 'pair'; op: string; left: Expr; right: Expr }
    | { is: 'single'; op: string; inner: Expr }
    | { is: 'call'; name: string; args: Expr[] }
    | { is: 'pick'; list: Expr; index: Expr }
    | { is: 'list'; items: Expr[] }
  )
export type Param = { name: string; type?: Type; at: number; till: number }
export type Stmt = Base &
  (
    | { is: 'let'; name: string; type?: Type; value: Expr; spot: number }
    | { is: 'set'; name: string; index?: Expr; value: Expr }
    | { is: 'if'; test: Expr; then: Stmt[]; other?: Stmt[] }
    | { is: 'while'; test: Expr; body: Stmt[] }
    | { is: 'repeat'; times: Expr; body: Stmt[] }
    | { is: 'fn'; name: string; params: Param[]; back?: Type; body: Stmt[]; spot: number }
    | { is: 'return'; value?: Expr }
    | { is: 'do'; value: Expr }
  )
export type Tree = { body: Stmt[]; tokens: Token[]; troubles: Trouble[] }

// How strongly a sign pulls at the words next to it. A higher number wins.
export const pull: Record<string, number> = {
  '||': 1,
  '&&': 2,
  '==': 3,
  '!=': 3,
  '<': 4,
  '<=': 4,
  '>': 4,
  '>=': 4,
  '+': 5,
  '-': 5,
  '*': 6,
  '/': 6,
  '%': 6,
}
class Stuck extends Error {}

export function parse(code: string): Tree {
  const { tokens, troubles } = lex(code)
  let i = 0,
    id = 0
  const now = () => tokens[i],
    last = () => tokens[Math.max(0, i - 1)],
    is = (text: string) => now().text === text && now().kind !== 'text',
    node = (from: number, line: number) => ({
      id: id++,
      at: from,
      till: last().at + last().text.length,
      line,
    })
  const name = (t: Token) => (t.kind === 'end' ? 'the end of the program' : t.text)
  const stop = (say: string, hint?: string, t = now()): never => {
    // After a mistake, everything up to the next line is skipped. Only the first problem is reported.
    troubles.push({
      say,
      at: t.at,
      till: t.at + Math.max(1, t.text.length),
      line: t.line,
      hint,
    })
    throw new Stuck()
  }
  const eat = (text: string, why: string) => {
    if (!is(text)) stop(`Expected ${text} ${why}, but found ${name(now())}`)
    return tokens[i++]
  }
  const word = (why: string) => {
    const t = now()
    if (t.kind !== 'name')
      stop(
        `Expected a name ${why}, but found ${name(t)}`,
        reserved.includes(t.text) ? `${t.text} already means something in Minnow.` : undefined,
      )
    i++
    return t
  }
  const type = (): Type => {
    if (is('[')) {
      i++
      const t = word('for the kind of value')
      if (t.text !== 'int') stop('Lists can only hold int', undefined, t)
      eat(']', 'after the type of a list')
      return 'list'
    }
    const t = word('of a type')
    if (!['int', 'bool', 'text'].includes(t.text))
      stop(`Minnow has no type called ${t.text}`, 'It knows int, bool, text and [int].', t)
    return t.text as Type
  }
  const list = (end: string, what: string) => {
    const out: Expr[] = []
    while (!is(end)) {
      out.push(expr())
      if (!is(end)) eat(',', `or ${end} ${what}`)
    }
    i++
    return out
  }
  const atom = (): Expr => {
    const t = now()
    if (t.kind === 'number') {
      i++
      return { ...node(t.at, t.line), is: 'number', value: parseInt(t.text) | 0 }
    }
    if (t.kind === 'text') {
      i++
      return { ...node(t.at, t.line), is: 'text', value: t.text.replace(/^"|"$/g, '') }
    }
    if (is('true') || is('false')) {
      i++
      return { ...node(t.at, t.line), is: 'bool', value: t.text === 'true' }
    }
    if (is('-') || is('!')) {
      i++
      const inner = post(atom())
      return { ...node(t.at, t.line), is: 'single', op: t.text, inner }
    }
    if (is('(')) {
      i++
      const inner = expr()
      eat(')', 'to close the bracket')
      return { ...inner, at: t.at, till: last().at + 1 }
    }
    if (is('[')) {
      i++
      const items = list(']', 'in a list')
      return { ...node(t.at, t.line), is: 'list', items }
    }
    if (t.kind === 'name') {
      i++
      if (is('(')) {
        i++
        const args = list(')', 'after a value')
        return { ...node(t.at, t.line), is: 'call', name: t.text, args }
      }
      return { ...node(t.at, t.line), is: 'name', name: t.text }
    }
    return stop(`Expected a value, but found ${name(t)}`)
  }
  const post = (e: Expr): Expr => {
    while (is('[') && !now().fresh) {
      i++
      const index = expr()
      eat(']', 'after the place in a list')
      e = { ...node(e.at, e.line), is: 'pick', list: e, index }
    }
    return e
  }
  const expr = (least = 0): Expr => {
    let left = post(atom())
    for (;;) {
      const t = now(),
        p = t.kind === 'sign' && !t.fresh ? pull[t.text] : undefined
      if (p === undefined || p <= least) return left
      i++
      const right = expr(p)
      left = { ...node(left.at, left.line), is: 'pair', op: t.text, left, right }
    }
  }
  const block = (why: string): Stmt[] => {
    eat('{', why)
    const out = many('}')
    eat('}', 'to close the block')
    return out
  }
  const many = (end: string) => {
    const out: Stmt[] = []
    while (now().kind !== 'end' && !(end && is(end))) {
      while (is(';')) i++
      if (now().kind === 'end' || (end && is(end))) break
      const from = i
      try {
        out.push(stmt())
        if (!now().fresh && !is(';') && !is('}') && now().kind !== 'end')
          stop(`Expected a new line, but found ${name(now())}`)
      } catch (e) {
        if (!(e instanceof Stuck)) throw e
        // Panic mode: throw words away until something looks like a new beginning.
        if (i === from) i++
        while (now().kind !== 'end' && !now().fresh && !is('}')) i++
        if (!end && is('}')) i++
      }
    }
    return out
  }
  const stmt = (): Stmt => {
    const t = now()
    const from = () => node(t.at, t.line)
    if (is('let')) {
      i++
      const n = word('after let')
      let kind: Type | undefined
      if (is(':')) {
        i++
        kind = type()
      }
      eat('=', 'after the name')
      const value = expr()
      return { ...from(), is: 'let', name: n.text, type: kind, value, spot: n.at }
    }
    if (is('if')) {
      i++
      const test = expr(),
        then = block('after the condition')
      let other: Stmt[] | undefined
      if (is('else')) {
        i++
        other = is('if') ? [stmt()] : block('after else')
      }
      return { ...from(), is: 'if', test, then, other }
    }
    if (is('while')) {
      i++
      const test = expr(),
        body = block('after the condition')
      return { ...from(), is: 'while', test, body }
    }
    if (is('repeat')) {
      i++
      const times = expr(),
        body = block('after the number of rounds')
      return { ...from(), is: 'repeat', times, body }
    }
    if (is('fn')) {
      i++
      const n = word('after fn'),
        params: Param[] = []
      eat('(', 'after the name of a function')
      while (!is(')')) {
        const p = word('of a parameter')
        let kind: Type | undefined
        if (is(':')) {
          i++
          kind = type()
        }
        params.push({ name: p.text, type: kind, at: p.at, till: p.at + p.text.length })
        if (!is(')')) eat(',', 'or ) after a parameter')
      }
      i++
      let back: Type | undefined
      if (is('->')) {
        i++
        back = type()
      }
      const body = block('before the body of a function')
      return { ...from(), is: 'fn', name: n.text, params, back, body, spot: n.at }
    }
    if (is('return')) {
      i++
      const value = now().fresh || is('}') || is(';') ? undefined : expr()
      return { ...from(), is: 'return', value }
    }
    if (is('else')) stop('There’s an else without an if in front of it')
    const left = expr()
    if (is('=')) {
      if (left.is !== 'name' && left.is !== 'pick')
        stop('Only a name can stand on the left of =', 'To compare two values, use ==.')
      i++
      const value = expr()
      if (left.is === 'name') return { ...from(), is: 'set', name: left.name, value }
      if (left.is === 'pick' && left.list.is === 'name')
        return { ...from(), is: 'set', name: left.list.name, index: left.index, value }
      stop('Only a name can stand on the left of =')
    }
    if (left.is !== 'call')
      stop('This value is calculated and then forgotten', 'Give it a name with let, or show it.', {
        ...t,
        text: code.slice(left.at, left.till),
      })
    return { ...from(), is: 'do', value: left }
  }
  const body = many('')
  return { body, tokens, troubles }
}

// ——— The tree as something to draw or to read
export type Twig = { name: string; kids: Twig[]; id?: number; kind?: string; sub?: string }
export function twig(x: Expr | Stmt): Twig {
  const t = (name: string, kids: Twig[] = [], kind = ''): Twig => ({ name, kids, id: x.id, kind }),
    all = (list: Stmt[]) => list.map(twig)
  switch (x.is) {
    case 'number':
      return t(String(x.value), [], 'leaf')
    case 'bool':
      return t(String(x.value), [], 'leaf')
    case 'text':
      return t(`"${x.value}"`, [], 'leaf')
    case 'name':
      return t(x.name, [], 'name')
    case 'pair':
      return t(x.op, [twig(x.left), twig(x.right)], 'op')
    case 'single':
      return t(x.op, [twig(x.inner)], 'op')
    case 'call':
      return t(x.name + '()', x.args.map(twig), 'call')
    case 'pick':
      return t('[ ]', [twig(x.list), twig(x.index)], 'op')
    case 'list':
      return t('list', x.items.map(twig), 'op')
    case 'let':
      return t('let ' + x.name, [twig(x.value)], 'stmt')
    case 'set':
      return x.index
        ? t(x.name + '[ ] =', [twig(x.index), twig(x.value)], 'stmt')
        : t(x.name + ' =', [twig(x.value)], 'stmt')
    case 'if':
      return t(
        'if',
        [
          twig(x.test),
          { name: 'then', kids: all(x.then), kind: 'part' },
          ...(x.other ? [{ name: 'else', kids: all(x.other), kind: 'part' }] : []),
        ],
        'stmt',
      )
    case 'while':
      return t('while', [twig(x.test), { name: 'do', kids: all(x.body), kind: 'part' }], 'stmt')
    case 'repeat':
      return t('repeat', [twig(x.times), { name: 'do', kids: all(x.body), kind: 'part' }], 'stmt')
    case 'fn':
      return t(`fn ${x.name}(${x.params.map((p) => p.name).join(', ')})`, all(x.body), 'stmt')
    case 'return':
      return t('return', x.value ? [twig(x.value)] : [], 'stmt')
    case 'do':
      return twig(x.value)
  }
}
export const whole = (tree: Tree): Twig =>
  tree.body.length === 1
    ? twig(tree.body[0])
    : { name: 'program', kids: tree.body.map(twig), kind: 'part' }
// "(+ 2 (* 3 4))"
export const lisp = (t: Twig): string =>
  t.kids.length ? `(${[t.name, ...t.kids.map(lisp)].join(' ')})` : t.name
export const size = (t: Twig): number => 1 + t.kids.reduce((n, k) => n + size(k), 0)
// Every node, from the top down
export function* every(list: (Stmt | Expr | undefined)[]): Generator<Stmt | Expr> {
  for (const x of list) {
    if (!x) continue
    yield x
    switch (x.is) {
      case 'pair':
        yield* every([x.left, x.right])
        break
      case 'single':
        yield* every([x.inner])
        break
      case 'call':
        yield* every(x.args)
        break
      case 'pick':
        yield* every([x.list, x.index])
        break
      case 'list':
        yield* every(x.items)
        break
      case 'let':
      case 'do':
      case 'return':
        yield* every([x.value])
        break
      case 'set':
        yield* every([x.index, x.value])
        break
      case 'if':
        yield* every([x.test, ...x.then, ...(x.other ?? [])])
        break
      case 'while':
        yield* every([x.test, ...x.body])
        break
      case 'repeat':
        yield* every([x.times, ...x.body])
        break
      case 'fn':
        yield* every(x.body)
        break
    }
  }
}
