import type { Expr, Param, Stmt, Tree, Type } from './tree.ts'
import type { Trouble } from './words.ts'

// Which name means which thing, and do the types fit?
export type Thing = {
  key: string
  name: string
  type: Type
  at: number
  line: number
  depth: number
  what: 'let' | 'param' | 'fn'
  uses: number[]
  // Written to again after its first value
  changed: number
}
export type Fn = { name: string; params: Param[]; takes: Type[]; back: Type }
export type Checked = {
  troubles: Trouble[]
  // For every use of a name or a call: which thing is meant
  means: Map<number, Thing>
  types: Map<number, Type>
  things: Thing[]
  fns: Map<string, Fn>
}
export const builtins: Record<string, Fn> = {
  flash: { name: 'flash', params: [], takes: ['int'], back: 'none' },
  dark: { name: 'dark', params: [], takes: ['int'], back: 'none' },
  show: { name: 'show', params: [], takes: ['?'], back: 'none' },
  size: { name: 'size', params: [], takes: ['list'], back: 'int' },
}
const an = (t: Type) => (t === 'int' ? 'an int' : t === 'none' ? 'nothing' : 'a ' + t)

// How many letters have to be added, removed or changed to get from one word to the other
export function apart(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(
        row[j] + 1,
        next[j - 1] + 1,
        row[j - 1] + (a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? 0 : 1),
      )
    row = next
  }
  return row[b.length]
}
export function nearest(word: string, list: string[], most = Math.max(1, Math.floor(word.length / 3))) {
  const best = list
    .map((w) => ({ w, d: apart(word, w) }))
    .filter((x) => x.d <= most)
    .sort((a, b) => a.d - b.d)[0]
  return best?.w
}

export function check(tree: Tree): Checked {
  const troubles: Trouble[] = [],
    means = new Map<number, Thing>(),
    types = new Map<number, Type>(),
    things: Thing[] = [],
    fns = new Map<string, Fn>()
  const scopes: Map<string, Thing>[] = [new Map()]
  let here: Fn | undefined,
    count = 0
  const wrong = (x: { at: number; till: number; line: number }, say: string, hint?: string) =>
    troubles.push({ say, at: x.at, till: x.till, line: x.line, hint })
  const find = (name: string) => {
    for (let i = scopes.length - 1; i >= 0; i--) if (scopes[i].has(name)) return scopes[i].get(name)
  }
  const add = (name: string, type: Type, what: Thing['what'], at: number, line: number) => {
    const twice = [...things].some((t) => t.key === name)
    const thing: Thing = {
      key: twice ? `${name}_${++count}` : name,
      name,
      type,
      at,
      line,
      depth: scopes.length - 1,
      what,
      uses: [],
      changed: 0,
    }
    scopes.at(-1)!.set(name, thing)
    things.push(thing)
    return thing
  }
  // Functions may be used before the line where they’re written.
  for (const s of tree.body)
    if (s.is === 'fn') {
      if (fns.has(s.name) || builtins[s.name]) wrong(s, `There already is a function called ${s.name}`)
      const takes = s.params.map((p) => p.type ?? 'int')
      fns.set(s.name, {
        name: s.name,
        params: s.params,
        takes,
        back: s.back ?? (gives(s.body) ? 'int' : 'none'),
      })
    }
  const known = () => [...new Set(scopes.flatMap((s) => [...s.keys()]))]
  const callable = () => [...fns.keys(), ...Object.keys(builtins)]
  const note = (e: Expr, t: Type) => {
    types.set(e.id, t)
    return t
  }
  const want = (e: Expr, t: Type, why: string) => {
    const got = expr(e)
    if (got !== t && got !== '?') wrong(e, `${why} needs ${an(t)}, but this is ${an(got)}`)
    return got
  }
  const expr = (e: Expr): Type => {
    switch (e.is) {
      case 'number':
        return note(e, 'int')
      case 'bool':
        return note(e, 'bool')
      case 'text':
        return note(e, 'text')
      case 'name': {
        const t = find(e.name)
        if (!t) {
          const near = nearest(e.name, known())
          wrong(
            e,
            `Nothing here is called ${e.name}`,
            fns.has(e.name)
              ? `${e.name} is a function. Call it with ${e.name}(…).`
              : near && `Did you mean ${near}?`,
          )
          return note(e, '?')
        }
        t.uses.push(e.at)
        means.set(e.id, t)
        return note(e, t.type)
      }
      case 'list':
        for (const x of e.items) want(x, 'int', 'A list')
        return note(e, 'list')
      case 'pick':
        want(e.list, 'list', 'The bracket')
        want(e.index, 'int', 'A place in a list')
        return note(e, 'int')
      case 'single':
        want(e.inner, e.op === '!' ? 'bool' : 'int', e.op)
        return note(e, e.op === '!' ? 'bool' : 'int')
      case 'pair': {
        if (e.op === '&&' || e.op === '||') {
          want(e.left, 'bool', e.op)
          want(e.right, 'bool', e.op)
          return note(e, 'bool')
        }
        if (e.op === '==' || e.op === '!=') {
          const [a, b] = [expr(e.left), expr(e.right)]
          if (a !== b && a !== '?' && b !== '?')
            wrong(e, `${an(a)} and ${an(b)} are never the same`.replace(/^a/, 'A'))
          return note(e, 'bool')
        }
        want(e.left, 'int', e.op)
        want(e.right, 'int', e.op)
        return note(e, /[<>]/.test(e.op) ? 'bool' : 'int')
      }
      case 'call': {
        const f = fns.get(e.name) ?? builtins[e.name]
        if (!f) {
          const near = nearest(e.name, callable())
          wrong(
            { ...e, till: e.at + e.name.length },
            `There’s no function called ${e.name}`,
            near && `Did you mean ${near}?`,
          )
          e.args.forEach(expr)
          return note(e, '?')
        }
        if (e.args.length !== f.takes.length)
          wrong(
            e,
            `${e.name} takes ${f.takes.length === 1 ? 'one value' : f.takes.length + ' values'}, not ${e.args.length}`,
          )
        e.args.forEach((a, i) => {
          const t = f.takes[i]
          if (!t || t === '?') {
            if (expr(a) === 'none') wrong(a, 'This call gives nothing back, so there’s nothing to show')
          } else want(a, t, e.name)
        })
        return note(e, f.back)
      }
    }
  }
  const block = (list: Stmt[], open = true) => {
    if (open) scopes.push(new Map())
    list.forEach(stmt)
    if (open) scopes.pop()
  }
  const stmt = (s: Stmt) => {
    switch (s.is) {
      case 'let': {
        const got = s.type ? want(s.value, s.type, s.name) : expr(s.value)
        if (got === 'none') wrong(s.value, 'This call gives nothing back, so there’s nothing to keep')
        if (scopes.at(-1)!.has(s.name))
          wrong(
            { at: s.spot, till: s.spot + s.name.length, line: s.line },
            `There already is a ${s.name} in this block`,
            'To change it, leave out let.',
          )
        means.set(s.id, add(s.name, s.type ?? got, 'let', s.spot, s.line))
        break
      }
      case 'set': {
        const t = find(s.name)
        if (!t) {
          const near = nearest(s.name, known())
          wrong(
            { ...s, till: s.at + s.name.length },
            `Nothing here is called ${s.name}`,
            near ? `Did you mean ${near}?` : `Use let ${s.name} = … the first time.`,
          )
          expr(s.value)
          if (s.index) expr(s.index)
          break
        }
        t.changed++
        means.set(s.id, t)
        if (s.index) {
          if (t.type !== 'list' && t.type !== '?')
            wrong(s, `${s.name} is ${an(t.type)}, so it has no places to write to`)
          want(s.index, 'int', 'A place in a list')
          want(s.value, 'int', 'A list')
        } else if (t.type === '?') expr(s.value)
        else want(s.value, t.type, s.name)
        break
      }
      case 'if':
        want(s.test, 'bool', 'if')
        block(s.then)
        if (s.other) block(s.other)
        break
      case 'while':
        want(s.test, 'bool', 'while')
        block(s.body)
        break
      case 'repeat':
        want(s.times, 'int', 'repeat')
        block(s.body)
        break
      case 'fn': {
        const f = fns.get(s.name)!
        if (scopes.length > 1) {
          wrong(s, 'A function can’t live inside a block', 'Move it to the left edge.')
          break
        }
        // A function sees its own names and nothing from outside.
        const outside = scopes.splice(0, scopes.length, new Map())
        here = f
        s.params.forEach((p, i) => add(p.name, f.takes[i], 'param', p.at, s.line))
        block(s.body, false)
        if (f.back !== 'none' && !ends(s.body))
          wrong(
            { at: s.spot, till: s.spot + s.name.length, line: s.line },
            `${s.name} promises ${an(f.back)}, but it can reach its end without a return`,
          )
        here = undefined
        scopes.splice(0, scopes.length, ...outside)
        break
      }
      case 'return':
        if (!here) {
          wrong(s, 'There’s nobody to return to outside a function')
          if (s.value) expr(s.value)
        } else if (s.value) {
          if (here.back === 'none') {
            expr(s.value)
            wrong(s, `${here.name} gives nothing back`)
          } else want(s.value, here.back, 'return')
        } else if (here.back !== 'none') wrong(s, `${here.name} has to return ${an(here.back)}`)
        break
      case 'do':
        expr(s.value)
        break
    }
  }
  block(tree.body, false)
  return { troubles, means, types, things, fns }
}
const gives = (list: Stmt[]): boolean =>
  list.some(
    (s) =>
      (s.is === 'return' && !!s.value) ||
      (s.is === 'if' && (gives(s.then) || gives(s.other ?? []))) ||
      ((s.is === 'while' || s.is === 'repeat') && gives(s.body)),
  )
// Does every way through these lines end with a return?
export const ends = (list: Stmt[]): boolean =>
  list.some((s) => s.is === 'return' || (s.is === 'if' && !!s.other && ends(s.then) && ends(s.other)))
