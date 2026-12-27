import type { Box, Knot } from '../read/plan.ts'
import { apart } from '../run/minnow/check.ts'
import { play, trouble, work, written, type Did } from '../run/minnow/draft.ts'
import { compile } from '../run/minnow/index.ts'
import { parse, type Expr, type Stmt } from '../run/minnow/tree.ts'
import { book, cut, forest, knotOf, lean, value, type Rules } from './sentences.ts'

// ——— From everything that was read to what matters
export const fullRules = book(`sum → sum + part | sum - part | part
part → part * piece | piece
piece → number | ( sum )`) as Rules
export type Cuts = { brackets: boolean; single: boolean; signs: boolean }
export const count = (k: Knot): number => k.kids.reduce((n, x) => n + count(x), 1)
export function slim(k: Knot, c: Cuts): Knot {
  let kids = k.kids
  if (c.brackets) kids = kids.filter((x) => x.kids.length || !/^[()]$/.test(x.name))
  kids = kids.map((x) => slim(x, c))
  if (c.single && kids.length === 1) return kids[0]
  if (c.signs && kids.length === 3 && !kids[1].kids.length && /^[-+*]$/.test(kids[1].name))
    return { name: kids[1].name, kids: [kids[0], kids[2]], kind: 'op' }
  return { ...k, kids }
}
export function readFull(text: string): Knot | undefined {
  const t = forest(fullRules, cut(text), 2)[0]
  return t && knotOf(t, fullRules)
}
export const shape = (k: Knot): string =>
  k.kids.length ? `(${k.name} ${k.kids.map(shape).join(' ')})` : k.name

// ——— Three walks, and a few cups
export function numbered(text: string): Knot | undefined {
  const t = forest(fullRules, cut(text), 2)[0]
  if (!t) return
  let id = 0
  const mark = (k: Knot): Knot => {
    const mine = id++
    return { ...k, id: mine, kids: k.kids.map(mark) }
  }
  return mark(lean(t))
}
export type Order = 'first' | 'middle' | 'last'
export function tour(k: Knot, how: Order): Knot[] {
  if (!k.kids.length) return [k]
  const [a, b] = k.kids.map((x) => tour(x, how))
  return how === 'first' ? [k, ...a, ...b] : how === 'middle' ? [...a, k, ...b] : [...a, ...b, k]
}
export const whole = (k: Knot): Knot[] => [k, ...k.kids.flatMap(whole)]
// Which values are in a cup right now, and what is the most there ever was?
export function cups(tree: Knot, taps: number[]) {
  const all = new Map(whole(tree).map((k) => [k.id!, k])),
    held = new Map<number, number>()
  let most = 0
  for (const id of taps) {
    const k = all.get(id)!
    if (k.kids.length) {
      const [a, b] = k.kids.map((x) => held.get(x.id!)!)
      k.kids.forEach((x) => held.delete(x.id!))
      held.set(id, k.name === '+' ? a + b : k.name === '-' ? a - b : a * b)
    } else held.set(id, +k.name)
    most = Math.max(most, held.size)
  }
  return { held, most, done: held.has(tree.id!) }
}
export const ready = (k: Knot, held: Map<number, number>, taps: number[]) =>
  !taps.includes(k.id!) && k.kids.every((x) => held.has(x.id!))
// The order that needs the fewest cups: always the side first that needs more of them.
export const need = (k: Knot): number => {
  if (!k.kids.length) return 1
  const [a, b] = k.kids.map(need)
  return a === b ? a + 1 : Math.max(a, b)
}
export const thrifty = (k: Knot): number[] => {
  if (!k.kids.length) return [k.id!]
  const [a, b] = k.kids
  return [...(need(b) > need(a) ? [b, a] : [a, b]).flatMap(thrifty), k.id!]
}
export const worth = value

// ——— Which one is meant? Three rules for names inside a function
export type Rule = 'written' | 'caller' | 'handed'
export const rules: { key: Rule; name: string; say: string }[] = [
  { key: 'written', name: 'Where it’s written', say: 'JavaScript, Python, C and most others' },
  { key: 'caller', name: 'Who called', say: 'the shell, and Lisp in its early days' },
  { key: 'handed', name: 'Only what’s handed over', say: 'Minnow' },
]
type Slot = { v: number | string | number[]; line: number }
type Room = { names: Map<string, Slot>; up?: Room }
class Halt extends Error {}
class Out {
  v?: Slot['v']
  constructor(v?: Slot['v']) {
    this.v = v
  }
}
export type Use = { id: number; name: string; line: number; to: number[] }
export function wander(code: string, rule: Rule, most = 4000) {
  const tree = parse(code),
    did: Did[] = [],
    uses = new Map<number, Use>()
  if (tree.troubles.length)
    return { did: [{ error: tree.troubles[0].say }] as Did[], uses: [], bad: true }
  let steps = 0
  const top: Room = { names: new Map() }
  const look = (e: { id: number; line: number }, name: string, r: Room): Slot => {
    const u = uses.get(e.id) ?? { id: e.id, name, line: e.line, to: [] }
    uses.set(e.id, u)
    for (let at: Room | undefined = r; at; at = at.up)
      if (at.names.has(name)) {
        const s = at.names.get(name)!
        if (!u.to.includes(s.line)) u.to.push(s.line)
        return s
      }
    throw new Halt(`Nothing here is called ${name}`)
  }
  const val = (e: Expr, r: Room, deep: number): Slot['v'] => {
    if (++steps > most) throw new Halt(trouble.long)
    const v = (x: Expr) => val(x, r, deep),
      n = (x: Expr) => v(x) as number
    switch (e.is) {
      case 'number':
      case 'text':
        return e.value
      case 'bool':
        return +e.value
      case 'name':
        return look(e, e.name, r).v
      case 'list':
        return e.items.map(n)
      case 'pick':
        return (v(e.list) as number[])[n(e.index)] ?? 0
      case 'single':
        return e.op === '-' ? -n(e.inner) : +!n(e.inner)
      case 'pair':
        return e.op === '&&'
          ? n(e.left) && n(e.right)
          : e.op === '||'
            ? n(e.left) || n(e.right)
            : work(e.op, n(e.left), n(e.right))
      case 'call': {
        const f = tree.body.find((s) => s.is === 'fn' && s.name === e.name)
        const args = e.args.map(v)
        if (f?.is !== 'fn') {
          if (e.name === 'flash') did.push({ flash: args[0] as number })
          else if (e.name === 'dark') did.push({ dark: args[0] as number })
          else if (e.name === 'show') did.push({ show: written(args[0], undefined) })
          else throw new Halt(`There’s no function called ${e.name}`)
          return 0
        }
        if (deep > 40) throw new Halt(trouble.deep)
        if (args.length !== f.params.length)
          throw new Halt(`${e.name} wants ${f.params.length} values, and it got ${args.length}`)
        const room: Room = {
          names: new Map(f.params.map((p, i) => [p.name, { v: args[i] ?? 0, line: f.line }])),
          up: rule === 'written' ? top : rule === 'caller' ? r : undefined,
        }
        return walk(f.body, room, deep + 1)?.v ?? 0
      }
    }
  }
  const walk = (list: Stmt[], r: Room, deep: number): Out | undefined => {
    for (const s of list) {
      if (++steps > most) throw new Halt(trouble.long)
      const v = (x: Expr) => val(x, r, deep),
        inner = (l: Stmt[]) => walk(l, { names: new Map(), up: r }, deep)
      switch (s.is) {
        case 'fn':
          break
        case 'let':
          r.names.set(s.name, { v: v(s.value), line: s.line })
          break
        case 'set':
          look(s, s.name, r).v = v(s.value)
          break
        case 'do':
          v(s.value)
          break
        case 'if': {
          const b = v(s.test) ? inner(s.then) : s.other && inner(s.other)
          if (b) return b
          break
        }
        case 'while':
          while (v(s.test)) {
            const b = inner(s.body)
            if (b) return b
          }
          break
        case 'repeat':
          for (let i = v(s.times) as number; i > 0; i--) {
            const b = inner(s.body)
            if (b) return b
          }
          break
        case 'return':
          return new Out(s.value && v(s.value))
      }
    }
  }
  try {
    walk(tree.body, top, 0)
  } catch (e) {
    if (!(e instanceof Halt)) throw e
    did.push({ error: e.message })
  }
  return { did, uses: [...uses.values()], bad: false }
}
export const threeRules = `let fog = 2
fn signal() {
  flash(fog)
  dark(1)
}
repeat 2 {
  let fog = 5
  signal()
}`

// ——— A pile of drawers
export type Drawer = { name: string; things: string[] }
export type Move = {
  line: number
  say: string
  pile: Drawer[]
  // Where the look-up ended: the number of drawers that were opened, and which one had it
  opened: number
  found?: number
  name?: string
  wrong?: boolean
}
export function drawers(code: string): Move[] | string {
  const tree = parse(code)
  if (tree.troubles.length) return `Line ${tree.troubles[0].line}: ${tree.troubles[0].say}.`
  const out: Move[] = []
  let pile: Drawer[] = [{ name: 'outside', things: [] }]
  const note = (line: number, say: string, more: Partial<Move> = {}) =>
    out.push({ line, say, pile: pile.map((d) => ({ ...d, things: [...d.things] })), opened: 0, ...more })
  const find = (line: number, name: string) => {
    let opened = 0
    for (let i = pile.length - 1; i >= 0; i--) {
      opened++
      if (pile[i].things.includes(name))
        return note(line, `Look for ${name}: it’s in drawer “${pile[i].name}”.`, {
          opened,
          found: i,
          name,
        })
    }
    note(line, `Look for ${name}: it’s in none of them.`, { opened, name, wrong: true })
  }
  const put = (line: number, name: string) => {
    const twice = pile.at(-1)!.things.includes(name)
    if (!twice) pile.at(-1)!.things.push(name)
    note(
      line,
      twice ? `There already is a ${name} in the top drawer.` : `Put ${name} into the top drawer.`,
      {
        name,
        wrong: twice,
        found: pile.length - 1,
      },
    )
  }
  const expr = (e: Expr) => {
    switch (e.is) {
      case 'name':
        find(e.line, e.name)
        break
      case 'list':
        e.items.forEach(expr)
        break
      case 'pick':
        expr(e.list)
        expr(e.index)
        break
      case 'single':
        expr(e.inner)
        break
      case 'pair':
        expr(e.left)
        expr(e.right)
        break
      case 'call':
        e.args.forEach(expr)
    }
  }
  const lastLine = (list: Stmt[], from: number): number =>
    list.reduce((n, s) => {
      const inner = s.is === 'if' ? [...s.then, ...(s.other ?? [])] : 'body' in s ? s.body : []
      return Math.max(n, s.line, inner.length ? lastLine(inner, n) + 1 : 0)
    }, from)
  const block = (list: Stmt[], name: string, line: number) => {
    pile.push({ name, things: [] })
    note(line, 'A block begins: put an empty drawer on top.')
    list.forEach(stmt)
    pile.pop()
    note(lastLine(list, line) + 1, 'The block ends: throw the top drawer away, with everything in it.')
  }
  const stmt = (s: Stmt) => {
    switch (s.is) {
      case 'let':
        expr(s.value)
        put(s.line, s.name)
        break
      case 'set':
        if (s.index) expr(s.index)
        expr(s.value)
        find(s.line, s.name)
        break
      case 'if':
        expr(s.test)
        block(s.then, `if, line ${s.line}`, s.line)
        if (s.other) block(s.other, `else, line ${s.line}`, lastLine(s.then, s.line) + 1)
        break
      case 'while':
        expr(s.test)
        block(s.body, `while, line ${s.line}`, s.line)
        break
      case 'repeat':
        expr(s.times)
        block(s.body, `repeat, line ${s.line}`, s.line)
        break
      case 'fn': {
        const outside = pile
        pile = [{ name: `fn ${s.name}`, things: s.params.map((p) => p.name) }]
        note(s.line, 'A function begins, with its own drawer. The others stay outside.')
        s.body.forEach(stmt)
        pile = outside
        note(lastLine(s.body, s.line) + 1, 'The function ends. The old drawers are back.')
        break
      }
      case 'return':
        if (s.value) expr(s.value)
        break
      case 'do':
        expr(s.value)
    }
  }
  tree.body.forEach(stmt)
  return out
}
export const drawerText = `let fog = 3
repeat 2 {
  let gap = 1
  if fog > gap {
    let extra = fog
    flash(fog + extra)
  }
  dark(gap)
}`

// ——— Used before it was written
export type Fn = { name: string; calls: string[] }
export const crew: Record<string, string[]> = {
  night: ['ping', 'signal'],
  ping: ['pong', 'signal'],
  pong: ['ping'],
  signal: ['beam'],
  beam: [],
}
export type Call = {
  from: string
  to: string
  ok: boolean
  why: 'above' | 'noted' | 'passes' | 'unknown'
}
export function calls(order: string[], noted: string[], passes: 1 | 2): Call[] {
  return order.flatMap((from, i) =>
    crew[from].map((to) => {
      const why =
        passes === 2
          ? 'passes'
          : order.indexOf(to) <= i
            ? 'above'
            : noted.includes(to)
              ? 'noted'
              : 'unknown'
      return { from, to, ok: why !== 'unknown', why } as const
    }),
  )
}

// ——— Names that travel along
export type Pack = { one: boolean; what: 'variable' | 'value' }
export type Hold = { round: number; copy?: number; from: string }
// `rounds` rounds of a loop that makes one function each. Every function returns i when it’s called.
export function pack(p: Pack, rounds: number, later: number, of = 3) {
  const vars: { name: string; v: number }[] = p.one ? [{ name: 'i', v: 0 }] : [],
    made: Hold[] = []
  for (let i = 0; i < rounds; i++) {
    if (!p.one) vars.push({ name: `i, round ${i + 1}`, v: i })
    const mine = vars[p.one ? 0 : i]
    made.push({ round: i, from: mine.name, copy: p.what === 'value' ? mine.v : undefined })
    if (p.one) vars[0].v++
  }
  for (const v of vars) v.v += later
  const says = made.map((h) => h.copy ?? vars.find((v) => v.name === h.from)!.v)
  return { vars, made, says, over: rounds >= of }
}
export const packBoxes = (x: ReturnType<typeof pack>): Box[] => [
  ...x.made.map((h) => ({
    name: `lamp ${h.round + 1}`,
    lines: h.copy === undefined ? ['() => i'] : ['() => i', `own i = ${h.copy}`],
    to: h.copy === undefined ? [{ to: h.from }] : [],
  })),
  ...x.vars.map((v) => ({ name: v.name, lines: [`= ${v.v}`], to: [] })),
]
export const alikeIn = (p: Pack) =>
  p.one
    ? p.what === 'variable'
      ? 'Python, and var in JavaScript'
      : 'C++ with [=], which copies'
    : p.what === 'variable'
      ? 'let in JavaScript, and Go since version 1.22'
      : 'Java, which copies values that never change'

// ——— Did you mean …?
export const known = ['fog', 'gap', 'turns', 'flash', 'dark', 'pause', 'total', 'brightness']
export const typed: { text: string; want?: string }[] = [
  { text: 'flsh', want: 'flash' },
  { text: 'Gap', want: 'gap' },
  { text: 'totla', want: 'total' },
  { text: 'tunrs', want: 'turns' },
  { text: 'brigthnes', want: 'brightness' },
  { text: 'go' },
  { text: 'dash' },
  { text: 'sound' },
]
export type Near = { limit: number; swaps: boolean; long: boolean }
export function between(a: string, b: string, swaps: boolean) {
  if (!swaps) return apart(a, b)
  const [x, y] = [a.toLowerCase(), b.toLowerCase()],
    d = Array.from({ length: x.length + 1 }, (_, i) =>
      Array.from({ length: y.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)),
    )
  for (let i = 1; i <= x.length; i++)
    for (let j = 1; j <= y.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + +(x[i - 1] !== y[j - 1]))
      if (i > 1 && j > 1 && x[i - 1] === y[j - 2] && x[i - 2] === y[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  return d[x.length][y.length]
}
export const room = (word: string, n: Near) =>
  n.long ? Math.max(1, Math.floor(word.length / n.limit)) : n.limit
export function suggest(word: string, n: Near, list = known) {
  const best = list
    .map((name) => ({ name, far: between(word, name, n.swaps) }))
    .sort((a, b) => a.far - b.far)[0]
  return { ...best, may: room(word, n), take: best.far <= room(word, n) }
}
export const marks = (n: Near) =>
  typed.map((t) => {
    const s = suggest(t.text, n)
    return { ...t, ...s, ok: s.take ? s.name === t.want : !t.want }
  })

// ——— Rename it everywhere
export const oldText = `// fog says how long we shine
let fog = 3
let foggy = fog + 2
fn warn(fog) {
  flash(fog)
  show("fog!")
}
repeat 2 {
  let gap = 1
  dark(gap)
  flash(fog)
}
warn(foggy)`
export type Spot = { at: number; line: number; kind: 'same' | 'other' | 'part' | 'text' | 'comment' }
export const spots = (text = oldText, name = 'fog'): Spot[] => {
  const made = compile(text),
    mine = made.info!.things.find((t) => t.name === name)!,
    all: Spot[] = []
  for (let at = text.indexOf(name); at >= 0; at = text.indexOf(name, at + 1)) {
    const line = text.slice(0, at).split('\n').length,
      row = text.split('\n')[line - 1],
      token = made.tree.tokens.find((t) => t.at <= at && at < t.at + t.text.length)
    all.push({
      at,
      line,
      kind: row.startsWith('//')
        ? 'comment'
        : token?.kind === 'text'
          ? 'text'
          : token?.text !== name
            ? 'part'
            : mine.at === at || mine.uses.includes(at)
              ? 'same'
              : 'other',
    })
  }
  return all
}
export function renamed(chosen: number[], next: string, text = oldText, name = 'fog') {
  let out = '',
    from = 0
  for (const at of [...chosen].sort((a, b) => a - b)) {
    out += text.slice(from, at) + next
    from = at + name.length
  }
  return out + text.slice(from)
}
const filmOf = (text: string) => {
  const made = compile(text)
  return made.troubles.length || !made.draft
    ? { say: `Line ${made.troubles[0].line}: ${made.troubles[0].say}.`, did: [] as Did[] }
    : { did: play(made.draft).did }
}
const before = filmOf(oldText)
export function checkName(chosen: number[], next: string) {
  const all = spots(),
    want = all.filter((s) => s.kind === 'same').map((s) => s.at),
    text = renamed(chosen, next),
    now = filmOf(text),
    exact = want.length === chosen.length && want.every((a) => chosen.includes(a)),
    same = !now.say && JSON.stringify(now.did) === JSON.stringify(before.did)
  return {
    text,
    did: now.did,
    say: now.say,
    exact,
    same,
    // Everything was renamed as it should be, it compiles, and still it’s a different program.
    caught: exact && !now.say && !same,
    missed: want.filter((a) => !chosen.includes(a)).length,
    extra: chosen.filter((a) => !want.includes(a)).length,
  }
}
