import { advance, boot, each, over, ready, step, type Host, type World } from '../threads/machine.ts'
import { natives } from '../threads/natives.ts'
import { read as parse, Wrong, type Ex, type St } from '../threads/read.ts'
import { build, type Extra } from '../threads/steps.ts'
import * as T from '../threads/things.ts'
import type { Dict, Fn, List, Obj, Stop, Val } from '../threads/things.ts'
import { compare } from './diff.ts'
import { computer, full, library, newest, type Place } from './host.ts'

// `python` and `pytest` for the practice pipeline. The programs run in the practice Python of the
// Concurrency course, and what's printed around them follows the real tools. tests/flow.test.mjs
// compares it with pytest 9.1.1 and Python 3.13.
export type Out = { out: string; err: string; code: number; ms: number }
export const pytestVersion = '9.1.1'
const wide = 64

const dirOf = (p: string) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '')
const nameOf = (p: string) => p.slice(p.lastIndexOf('/') + 1).replace(/\.py$/, '')
// All modules that can be imported: from the folder of the script, and from Python itself
function modules(p: Place, dirs: string[]) {
  const all = new Map<string, { file: string; text: string }>()
  for (const [k, text] of Object.entries(library)) all.set(k, { file: '<' + k + '>', text })
  const files = p.list().filter((f) => f.endsWith('.py'))
  for (const f of files) {
    const name = f.replace(/\.py$/, '').replaceAll('/', '.')
    if (name.includes('.')) all.set(name, { file: f, text: p.read(f)! })
  }
  for (const d of dirs)
    for (const f of files) if (dirOf(f) === d) all.set(nameOf(f), { file: f, text: p.read(f)! })
  return all
}
const enough = 400000
function go(text: string, extra: Extra, host: Host, seed: number): World {
  const w = boot(build(text, '', extra), { seed, host })
  let n = 0
  while (!over(w)) {
    if (++n > enough) throw new Wrong('This program doesn’t come to an end.', 0)
    const t = w.threads.find((x) => ready(w, x))
    if (t) step(w, t)
    else if (!advance(w)) break
  }
  return w
}
const lineOf = (text: string, n: number) => text.split('\n')[n - 1] ?? ''
// The marks that Python puts below a line: ~~~~^^^^
function marks(line: string, s: Stop, simple = false) {
  if (!s.cols) return ''
  const [a, b, c, d] = s.cols,
    pad = line.length - line.trimStart().length,
    sharp =
      !simple &&
      c !== undefined &&
      d !== undefined &&
      (s.op === 'call' || s.op === 'math' || s.op === 'at')
  if (!sharp && b - a >= line.trim().length) return ''
  return (
    ' '.repeat(a - pad) +
    (sharp ? '~'.repeat(c - a) + '^'.repeat(d - c) + '~'.repeat(b - d) : '^'.repeat(b - a))
  )
}
export const saying = (e: Obj) => {
  const s = T.str(e)
  return e.cls.name + (s ? ': ' + s : '')
}
const hidden = (s: Stop) => s.file.startsWith('<')
// A mistake in the text itself. Python only says what's wrong and where.
const odd = (file: string, text: string, e: Wrong) => {
  const line = lineOf(text, e.line),
    pad = line.trimStart(),
    colon = /^(def|class|if|elif|else|for|while|with|try|except|finally)\b.*[^:]$/.test(pad.trimEnd())
  return colon
    ? [
        `  File "${file}", line ${e.line}`,
        `    ${pad.trimEnd()}`,
        `    ${' '.repeat(pad.trimEnd().length)}^`,
        "SyntaxError: expected ':'",
      ]
    : [
        `  File "${file}", line ${e.line}`,
        `    ${pad.trimEnd()}`,
        /indent/.test(e.message)
          ? 'IndentationError: unexpected indent'
          : `SyntaxError: invalid syntax (${e.message})`,
      ]
}
function track(e: Obj, p: Place, texts: Map<string, string>) {
  const out = ['Traceback (most recent call last):']
  for (const s of [...(e.trail ?? [])].reverse()) {
    if (hidden(s)) continue
    const line = lineOf(texts.get(s.file) ?? '', s.line),
      m = marks(line, s)
    out.push(`  File "${p.cwd}/${s.file}", line ${s.line}, in ${s.fn === 'main' ? '<module>' : s.fn}`)
    out.push('    ' + line.trim())
    if (m) out.push('    ' + m)
  }
  return [...out, saying(e)]
}
export function python(p: Place, args: string[], stdin = ''): Out {
  const done = (out: string, err = '', code = 0, ms = 0): Out => ({ out, err, code, ms: 60 + ms })
  if (args[0] === '--version' || args[0] === '-V') return done(`Python ${full(p.version ?? newest)}\n`)
  if (args[0] === '-m') {
    if (args[1] === 'pytest') return pytest(p, args.slice(2))
    return done('', `/usr/bin/python3: No module named ${args[1]}\n`, 1)
  }
  let file = args[0],
    text: string | undefined
  if (file === '-c') {
    text = args[1] ?? ''
    file = '-c'
  } else if (!file || file === '-') {
    text = stdin
    file = '-'
  } else text = p.read(file)
  if (text === undefined)
    return done(
      '',
      `python: can't open file '${p.cwd}/${file}': [Errno 2] No such file or directory\n`,
      2,
    )
  const shown = file[0] === '-' ? (file === '-c' ? '<string>' : '<stdin>') : file
  const files = modules(p, [file[0] === '-' ? '' : dirOf(file)])
  const texts = new Map([...files.values()].map((f) => [f.file, f.text]))
  texts.set(shown, text)
  const host = computer(p, [file, ...args.slice(file === '-c' ? 2 : 1)])
  let w: World
  try {
    w = go(text, { files, file: shown }, host, p.seed)
  } catch (e) {
    if (!(e instanceof Wrong)) throw e
    const f = e.file ?? shown
    return done('', odd(f[0] === '<' ? f : `${p.cwd}/${f}`, texts.get(f) ?? '', e).join('\n') + '\n', 1)
  }
  const { error } = w.threads[0],
    ms = w.now * 1000
  if (!error) return done(w.text, '', 0, ms)
  if (error.cls.name === 'SystemExit') {
    const v = (error.parts.get('args') as List).v[0] ?? null
    if (typeof v === 'string') return done(w.text, v + '\n', 1, ms)
    return done(w.text, '', v === null || v === false ? 0 : Number(v), ms)
  }
  return done(w.text, track(error, p, texts).join('\n') + '\n', 1, ms)
}

// ---- pytest ----

type Mark = { name: string; args: Val[]; keys: Map<string, Val> }
type Case = {
  file: string
  name: string
  id: string
  fn: Fn
  // Every argument is a value or a fixture that has to be called first.
  slots: [boolean, Val][]
  marks: Mark[]
}
type Note = {
  c: Case
  error: Obj | null
  says: string[] | null
  text: string
  tries: number
  took: number
}
type Desk = {
  marks: WeakMap<object, Mark[]>
  fixtures: Set<object>
  files: string[]
  lost: { file: string; error: Obj }[]
  cases: Case[]
  notes: Note[]
  again: number
  most: number
  // Named on the command line, and chosen by -k or -m
  ask: (c: Case) => boolean
  pick: (c: Case) => boolean
  // What's left of them for one of several machines
  share: (all: Case[]) => Case[]
  from: number
  began: number
  found: number
  stopped: boolean
}
const desk = (w: World) => w.host!.desk as Desk
natives.__lost = {
  quiet: true,
  run: (x) => {
    desk(x.w).lost.push({ file: x.args[0] as string, error: x.args[1] as Obj })
  },
}
const pull = (v: Val): Val[] =>
  T.isThing(v) && (v.t === 'list' || v.t === 'tuple')
    ? v.v
    : T.isThing(v) && v.t === 'range'
      ? each(v)
      : [v]
// The name of one case in a list of examples: test_fares[3-0]
const tag = (v: Val, name: string, i: number) =>
  typeof v === 'string' ? v : v === null || typeof v !== 'object' || v.t === 'real' ? T.str(v) : name + i
natives.__cases = {
  quiet: true,
  run: (x) => {
    const d = desk(x.w),
      all: Case[] = []
    if (d.lost.length) return T.list([])
    for (const file of d.files) {
      const pre = nameOf(file) + '::'
      const add = (fn: Fn, name: string, self: Val[]) => {
        const own = d.marks.get(fn) ?? []
        // One round for every list of examples. The one next to the function moves first.
        let rows: { id: string[]; set: Map<string, Val> }[] = [{ id: [], set: new Map() }]
        for (const m of own.filter((m) => m.name === 'parametrize')) {
          const names =
              typeof m.args[0] === 'string'
                ? m.args[0].split(',').map((s) => s.trim())
                : pull(m.args[0]).map(T.str),
            ids = m.keys.get('ids')
          rows = pull(m.args[1]).flatMap((row, i) =>
            rows.map((r) => {
              const v = names.length > 1 ? pull(row) : [row]
              return {
                id: [
                  ...r.id,
                  ids ? T.str(pull(ids)[i]) : v.map((y, k) => tag(y, names[k], i)).join('-'),
                ],
                set: new Map([...r.set, ...names.map((n, k) => [n, v[k]] as const)]),
              }
            }),
          )
        }
        for (const r of rows)
          all.push({
            file,
            name: name + (r.id.length ? `[${r.id.join('-')}]` : ''),
            id: '',
            fn,
            marks: own,
            slots: [
              ...self.map((s) => [false, s] as [boolean, Val]),
              ...fn.code.args.slice(self.length).map((a): [boolean, Val] => {
                const f = x.w.vars.get(pre + a.id) ?? x.w.vars.get('conftest::' + a.id)
                return r.set.has(a.id)
                  ? [false, r.set.get(a.id)!]
                  : f && d.fixtures.has(f as object)
                    ? [true, f]
                    : [false, null]
              }),
            ],
          })
      }
      for (const [k, v] of x.w.vars) {
        if (!k.startsWith(pre) || !T.isThing(v)) continue
        const name = k.slice(pre.length)
        if (v.t === 'fn' && /^test/.test(name)) add(v, name, [])
        else if (v.t === 'class' && /^Test/.test(name))
          for (const [m, f] of v.parts)
            if (/^test/.test(m) && T.isThing(f) && f.t === 'fn')
              add(f, `${name}::${m}`, [{ t: 'obj', cls: v, parts: new Map() }])
      }
    }
    for (const c of all) c.id = `${c.file}::${c.name}`
    const asked = all.filter(d.ask)
    d.found = asked.length
    d.cases = d.share(asked.filter(d.pick))
    return T.list(d.cases.map((_, i) => i))
  },
}
natives.__open = {
  quiet: true,
  run: (x) => {
    const d = desk(x.w),
      c = d.cases[x.args[0] as number]
    d.from = x.w.text.length
    d.began = x.w.now
    const skip = c.marks.find((m) => m.name === 'skip')
    if (skip) {
      const e = T.oops('BaseException', skip.keys.get('reason') ?? 'unconditional skip')
      e.cls = { ...e.cls, name: 'Skipped', base: e.cls }
      throw new T.Raised(e)
    }
    return T.list([c.fn, T.list(c.slots.map(([f, v]) => T.list([f, v], 'tuple')))], 'tuple')
  },
}
natives.__shut = {
  quiet: true,
  run: (x) => {
    const d = desk(x.w),
      c = d.cases[x.args[0] as number],
      error = x.args[1] as Obj | null,
      last = d.notes.at(-1),
      { blame, seen } = x.w.host!
    const note: Note = {
      c,
      error,
      says:
        error?.cls.name === 'AssertionError' &&
        blame?.s === 'assert' &&
        error.trail?.[0]?.line === blame.line
          ? explain(blame, seen.get(blame)!, error, c)
          : null,
      text: x.w.text.slice(d.from),
      tries: last?.c === c ? last.tries + 1 : 0,
      took: x.w.now - d.began,
    }
    if (last?.c === c) d.notes[d.notes.length - 1] = note
    else d.notes.push(note)
    if (error && !skipped(note) && note.tries < d.again) return true
    if (d.notes.filter((n) => n.error && !skipped(n)).length >= d.most) d.stopped = true
    return false
  },
}
natives.__stop = { quiet: true, run: (x) => desk(x.w).stopped }
natives.__fits = {
  quiet: true,
  run: (x) => pull(x.args[1]).some((k) => T.isKind((x.args[0] as Obj).cls, k as T.Cls)),
}
natives.__found = {
  quiet: true,
  run: (x) => new RegExp(x.args[0] as string).test(x.args[1] as string),
}
const put = (w: World, f: Val, m: Mark) => {
  const { marks } = desk(w)
  marks.set(f as object, [...(marks.get(f as object) ?? []), m])
  return f
}
natives['pytest.mark'] = {
  quiet: true,
  run: (x) => {
    const [name] = (x.self as List).v,
      f = x.args[0]
    if (x.args.length === 1 && !x.keys.size && T.isThing(f) && (f.t === 'fn' || f.t === 'class'))
      return put(x.w, f, { name: name as string, args: [], keys: new Map() })
    const kept = T.list([name, T.list(x.args)])
    kept.kept = x.keys
    return { t: 'nat', id: 'pytest.marked', of: kept }
  },
}
natives['pytest.marked'] = {
  quiet: true,
  run: (x) => {
    const of = x.self as List
    return put(x.w, x.args[0], { name: of.v[0] as string, args: (of.v[1] as List).v, keys: of.kept! })
  },
}
natives['pytest.fixture'] = {
  quiet: true,
  run: (x) => {
    if (!x.args.length) return { t: 'nat', id: 'pytest.fixture' }
    desk(x.w).fixtures.add(x.args[0] as object)
    return x.args[0]
  },
}
const helper = `class Failed(BaseException):
    pass
class Skipped(BaseException):
    pass
def fail(reason=""):
    raise Failed(reason)
def skip(reason=""):
    raise Skipped(reason)
class raises:
    def __init__(self, kind, match=None):
        self.kind = kind
        self.match = match
        self.value = None
    def __enter__(self):
        return self
    def __exit__(self, kind, value, trace):
        if kind is None:
            raise Failed("DID NOT RAISE " + self.kind.__name__)
        if not __fits(value, self.kind):
            return False
        self.value = value
        if self.match and not __found(self.match, str(value)):
            raise AssertionError("Regex pattern did not match.\\n  Expected regex: " + repr(self.match) + "\\n  Actual message: " + repr(str(value)))
        return True
`

// How a failed assert explains itself. This follows pytest's own rules, step by step: names become their
// values, and calls say what they returned.
const cut = (s: string, n: number) => {
  if (s.length <= n) return s
  const i = Math.max(0, Math.floor((n - 3) / 2))
  return s.slice(0, i) + '...' + s.slice(s.length - Math.max(0, n - 3 - i))
}
const spread = (v: Val, deep = 0): string[] => {
  const pad = '    '.repeat(deep + 1),
    end = '    '.repeat(deep)
  if (!T.isThing(v) || !['list', 'tuple', 'set', 'dict'].includes(v.t)) return [T.repr(v)]
  const [a, b] = v.t === 'list' ? '[]' : v.t === 'tuple' ? '()' : '{}',
    parts =
      v.t === 'dict'
        ? [...v.m.values()].map(([k, x]) => [T.repr(k) + ': ', x] as const)
        : (v as List).v.map((x) => ['', x] as const)
  if (!parts.length) return [T.repr(v)]
  if (v.t === 'set') parts.sort((x, y) => T.order(x[1], y[1]))
  return [
    a,
    ...parts.flatMap(([k, x]) => {
      const [first, ...rest] = spread(x, deep + 1)
      const lines = [pad + k + first, ...rest]
      lines[lines.length - 1] += ','
      return lines
    }),
    end + b,
  ]
}
let onCi = true
function detail(op: string, a: Val, b: Val): string[] {
  const kind = (v: Val) => (typeof v === 'string' ? 'text' : T.isThing(v) ? v.t : '')
  if (op === 'not in' && kind(a) === 'text' && kind(b) === 'text') {
    const [x, y] = [a as string, b as string],
      at = y.indexOf(x),
      rest = compare([y], [y.slice(0, at) + y.slice(at + x.length)]).filter(
        (l) => l[0] !== '-' && l[0] !== '?',
      )
    return [
      `${T.repr(cut(x, 42))} is contained here:`,
      ...rest.map((l) => (l[0] === '+' ? '  ' + y : l)),
      '? ' + ' '.repeat(at) + '+'.repeat(x.length),
    ]
  }
  if (op !== '==') return []
  const out: string[] = []
  if (kind(a) === 'text' && kind(b) === 'text')
    return compare((b as string).split('\n'), (a as string).split('\n'))
  if (['list', 'tuple'].includes(kind(a)) && kind(a) === kind(b)) {
    const [x, y] = [(a as List).v, (b as List).v],
      i = x.findIndex((v, k) => k < y.length && !T.same(v, y[k]))
    if (i >= 0) out.push(`At index ${i} diff: ${T.repr(x[i])} != ${T.repr(y[i])}`)
    const n = x.length - y.length
    if (n) {
      const who = n > 0 ? 'Left' : 'Right',
        first = cut(T.repr(n > 0 ? x[y.length] : y[x.length]), 240)
      out.push(
        Math.abs(n) === 1
          ? `${who} contains one more item: ${first}`
          : `${who} contains ${Math.abs(n)} more items, first extra item: ${first}`,
      )
    }
  } else if (kind(a) === 'set' && kind(b) === 'set') {
    const less = (x: List, y: List) => x.v.filter((v) => !y.v.some((z) => T.same(v, z)))
    for (const [side, items] of [
      ['left', less(a as List, b as List)],
      ['right', less(b as List, a as List)],
    ] as const)
      if (items.length) out.push(`Extra items in the ${side} set:`, ...items.map(T.repr))
  } else if (kind(a) === 'dict' && kind(b) === 'dict') {
    const [x, y] = [(a as Dict).m, (b as Dict).m],
      both = [...x.keys()].filter((k) => y.has(k)),
      same = both.filter((k) => T.same(x.get(k)![1], y.get(k)![1])),
      one = (m: Dict['m'], k: string) => `{${T.repr(m.get(k)![0])}: ${T.repr(m.get(k)![1])}}`
    if (same.length) out.push(`Omitting ${same.length} identical items, use -vv to show`)
    const other = both.filter((k) => !same.includes(k))
    if (other.length) out.push('Differing items:', ...other.map((k) => `${one(x, k)} != ${one(y, k)}`))
    for (const [side, m, n] of [
      ['Left', x, y],
      ['Right', y, x],
    ] as const) {
      const more = [...m.keys()].filter((k) => !n.has(k))
      const all = more.map((k) => one(m, k).slice(1, -1)),
        fits = all.join(', ').length < 78
      if (more.length)
        out.push(
          `${side} contains ${more.length} more item${more.length === 1 ? '' : 's'}:`,
          `{${all.join(fits ? ', ' : ',\n ')}}`,
        )
    }
  } else return []
  if (kind(a) !== 'text')
    if (onCi) out.push('', 'Full diff:', ...compare(spread(b), spread(a)).map((l) => l.trimEnd()))
    else out.push('Use -v to get more diff')
  return out.flatMap((l) => l.split('\n'))
}
// The names of functions and modules stay as they are. Everything else turns into its value.
const callable = (v: Val | undefined) =>
  T.isThing(v ?? null) && ['fn', 'nat', 'class', 'bound', 'module'].includes((v as T.Thing).t)
function piece(x: Ex, seen: Map<Ex, { v: Val; say: string }>, local: Set<string>): string {
  const go = (y: Ex) => piece(y, seen, local),
    got = seen.get(x),
    value = cut(got?.say ?? '', 240)
  switch (x.e) {
    case 'const':
      return T.repr(x.real ? T.real(x.v as number) : x.v)
    case 'name':
      return callable(got?.v) && !local.has(x.id) ? x.id : value
    case 'call': {
      const args = [...x.args.map(go), ...x.keys.map(([k, v]) => `${k}=${go(v)}`)]
      if (x.star) args.push('*' + go(x.star))
      return `${value}\n{${value} = ${go(x.fn)}(${args.join(', ')})\n}`
    }
    case 'attr': {
      const v = got!.v,
        of = seen.get(x.of)?.v ?? null,
        say =
          T.isThing(v) && v.t === 'nat' && v.of?.t !== 'module'
            ? `<built-in method ${x.id} of ${T.typeName(of)} object at 0x7f1c2a90>`
            : T.isThing(v) && v.t === 'bound'
              ? `<bound method ${T.typeName(of)}.${x.id} of ${T.repr(of)}>`
              : value
      return `${say}\n{${say} = ${go(x.of)}.${x.id}\n}`
    }
    case 'bin':
      return `(${go(x.a)} ${x.op} ${go(x.b)})`
    case 'un':
      return (x.op === 'not' ? 'not ' : x.op) + go(x.a)
    case 'bool': {
      const parts: string[] = [],
        walk = (y: Ex) => {
          if (y.e === 'bool' && y.op === x.op) {
            walk(y.a)
            walk(y.b)
          } else if (seen.has(y) || y.e === 'const') parts.push(go(y))
        }
      walk(x)
      return `(${parts.join(` ${x.op} `)})`
    }
    case 'cmp': {
      const all = [x.a, ...x.rest.map(([, b]) => b)],
        val = (y: Ex): Val =>
          y.e === 'const' ? (y.real ? T.real(y.v as number) : y.v) : (seen.get(y)?.v ?? null)
      const says = all.map((y) =>
        y.e === 'cmp' || y.e === 'bool' ? `(${go(y)})`.replace(/^\(\((.*)\)\)$/s, '($1)') : go(y),
      )
      let i = x.rest.findIndex(
        (_, k) => k + 1 === x.rest.length || (!seen.has(all[k + 2]) && all[k + 2]?.e !== 'const'),
      )
      if (i < 0) i = x.rest.length - 1
      const op = x.rest[i][0],
        a = val(all[i]),
        b = val(all[i + 1])
      if (got && T.truth(got.v)) return `${says[i]} ${op} ${says[i + 1]}`
      const more = detail(op, a, b)
      if (!more.length) return `${says[i]} ${op} ${says[i + 1]}`
      const most = Math.floor((80 - 15 - op.length - 2) / 2)
      let lines = [
        `${cut(T.repr(a), most)} ${op} ${cut(T.repr(b), most)}`,
        ...(more[0] === '' ? [] : ['']),
        ...more,
      ]
      if (!onCi && lines.length > 10)
        lines = [
          ...lines.slice(0, 7),
          lines[7] + '...',
          '',
          `...Full output truncated (${lines.length - 8} line${lines.length === 9 ? '' : 's'} hidden), use '-vv' to show`,
        ]
      return lines.join('\n~')
    }
    default:
      return value
  }
}
// Turns the pieces into lines: +  where 24 = price(5)
function lay(s: string): string {
  const lines: string[] = []
  for (const l of s.split('\n'))
    if (!lines.length || '{}~>'.includes(l[0] ?? '-')) lines.push(l)
    else lines[lines.length - 1] += '\\n' + l
  const out = lines.slice(0, 1),
    stack = [0],
    count = [0]
  for (const l of lines.slice(1))
    if (l[0] === '{') {
      const s = count.at(-1) ? 'and   ' : 'where '
      stack.push(out.length)
      count[count.length - 1]++
      count.push(0)
      out.push(' +' + '  '.repeat(stack.length - 1) + s + l.slice(1))
    } else if (l[0] === '}') {
      stack.pop()
      count.pop()
      out[stack.at(-1)!] += l.slice(1)
    } else {
      stack[stack.length - 1]++
      out.push('  '.repeat(l[0] === '~' ? stack.length : stack.length - 1) + l.slice(1))
    }
  return out.join('\n')
}
function explain(s: St & { s: 'assert' }, seen: Map<Ex, { v: Val; say: string }>, e: Obj, c: Case) {
  const local = new Set(c.fn.code.args.map((a) => a.id)),
    say = piece(s.x, seen, local),
    own = T.str(e)
  const whole = lay(s.say ? `${own.replaceAll('\n', '\n~')}\n>assert ${say}` : `assert ${say}`)
  // Without quotes in it, the line starts with “assert” right away.
  const bare = whole.startsWith('assert ') && (!whole.includes("'") || whole.includes('"'))
  return ((bare ? '' : 'AssertionError: ') + whole).split('\n')
}

const skipped = (n: Note) => n.error?.cls.name === 'Skipped'
const middle = (sign: string, s = '') => {
  if (!s) return sign.repeat(wide)
  const n = Math.max(1, Math.floor((wide - s.length - 2) / 2)),
    line = `${sign.repeat(n)} ${s} ${sign.repeat(n)}`
  return line.length + 1 <= wide ? line + sign : line
}
const times = (s: number) => {
  const n = s.toFixed(2) + 's'
  if (s < 60) return n
  const p = (x: number) => String(Math.floor(x)).padStart(2, '0')
  return `${n} (${Math.floor(s / 3600)}:${p((s / 60) % 60)}:${p(s % 60)})`
}
// The text of a function from its first line on, without the space in front of it
function source(text: string, s: Stop, first: number) {
  const all = text.split('\n')
  while (first > 1 && all[first - 2].trimStart()[0] === '@') first--
  const pad = all[first - 1].length - all[first - 1].trimStart().length
  return all.slice(first - 1, s.line).map((l) => l.slice(pad))
}
function report(
  n: Note,
  texts: Map<string, string>,
  starts: Map<string, number>,
  style: string,
): string[] {
  const e = n.error!,
    way = [...(e.trail ?? [])].reverse().filter((s) => !hidden(s))
  const out: string[] = [],
    says = n.says ?? saying(e).split('\n')
  way.forEach((s, i) => {
    const last = i === way.length - 1,
      line = lineOf(texts.get(s.file) ?? '', s.line),
      short = style === 'short' || (way.length > 2 && i > 0 && !last),
      m = n.says && last ? '' : marks(line, s, true),
      brief = (k: number) => style === 'short' || (way.length > 2 && k > 0 && k < way.length - 1)
    if (i && !(brief(i - 1) && short)) out.push('_ '.repeat(wide / 2))
    if (!short) out.push('')
    if (short) {
      out.push(`${s.file}:${s.line}: in ${s.fn}`, '    ' + line.trim())
      if (m) out.push('    ' + m)
      if (last) out.push(...says.map((l) => 'E   ' + l))
      return
    }
    const code = source(texts.get(s.file)!, s, starts.get(`${s.file}:${s.fn}`) ?? s.line),
      pad = 4 + (code.at(-1)!.length - code.at(-1)!.trimStart().length)
    if (s.args.length) out.push(s.args.map(([k, v]) => `${k} = ${v}`).join(', '), '')
    out.push(...code.slice(0, -1).map((l) => (l ? '    ' + l : '')), '>   ' + code.at(-1))
    if (m) out.push(' '.repeat(pad) + m)
    if (last) out.push(...says.map((l) => 'E' + ' '.repeat(pad - 1) + l))
    out.push('', `${s.file}:${s.line}: ${last ? e.cls.name : ''}`)
  })
  return out
}
// Lines that can run, for the share that was reached
const lineSet = (all: St[], out = new Set<number>()) => {
  for (const [i, s] of all.entries()) {
    if (s.s === 'ex' && s.x.e === 'const' && !i) continue
    if (s.s === 'global' || s.s === 'nonlocal') continue
    out.add(s.line)
    for (const k of ['yes', 'no', 'body', 'end'] as const)
      if (k in s) lineSet((s as unknown as Record<string, St[]>)[k] ?? [], out)
    if (s.s === 'try') s.not.forEach((n) => lineSet(n.body, out.add(n.line)))
  }
  return out
}
const ranges = (all: number[], known: number[]) => {
  const out: string[] = []
  let from = -1
  known.forEach((n, i) => {
    if (all.includes(n) && from < 0) from = n
    if (from >= 0 && !all.includes(known[i + 1])) {
      out.push(from === n ? String(n) : `${from}-${n}`)
      from = -1
    }
  })
  return out.join(', ')
}
// The plugin pytest-split gives every machine its share, either in the order of the files or by filling the
// emptiest one with the longest test that's left.
function divide(ids: string[], n: number, group: number, file?: string, how = 'duration_based_chunks') {
  const known: Record<string, number> = file ? JSON.parse(file) : {},
    times = ids.map((i) => known[i]).filter((x) => x !== undefined),
    usual = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 1,
    took = ids.map((i) => known[i] ?? usual),
    each = took.reduce((a, b) => a + b, 0) / n,
    full = Array.from({ length: n }, () => 0),
    home: number[] = []
  if (how === 'least_duration') {
    const by = ids.map((_, i) => i).sort((a, b) => took[b] - took[a] || (ids[a] < ids[b] ? -1 : 1))
    for (const i of by) {
      home[i] = full.indexOf(Math.min(...full))
      full[home[i]] += took[i]
    }
  } else {
    let k = 0
    ids.forEach((_, i) => {
      if (full[k] >= each) k++
      home[i] = k
      full[k] += took[i]
    })
  }
  const P = '[pytest-split] '
  return {
    mine: new Set(home.flatMap((k, i) => (k === group - 1 ? [i] : []))),
    first: file
      ? []
      : [
          '',
          P +
            'No test durations found. Pytest-split will split tests evenly when no durations are found. ',
          P +
            'You can expect better results in consequent runs, when test timings have been documented.',
          '',
        ],
    say: [
      '',
      '',
      `${P}Splitting tests with algorithm: ${how}`,
      `${P}Running group ${group}/${n} (estimated duration: ${full[group - 1].toFixed(2)}s)`,
      '',
    ],
  }
}
const flags: Record<string, string> = { '-x': '--maxfail=1', '--exitfirst': '--maxfail=1' }
export function pytest(p: Place, all: string[]): Out {
  onCi = !!p.env.CI
  const o: Record<string, string> = {},
    paths: string[] = [],
    ini = (p.read('pytest.ini') ?? '').match(/^addopts\s*=\s*(.*)$/m)?.[1]
  const args = [...(ini ? ini.split(/\s+/) : []), ...all].map((a) => flags[a] ?? a)
  let loud = 0
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (/^-v+$/.test(a)) loud += a.length - 1
    else if (/^-q+$/.test(a)) loud -= a.length - 1
    else if (
      [
        '-k',
        '-m',
        '--reruns',
        '--splits',
        '--group',
        '--maxfail',
        '--splitting-algorithm',
        '--durations-path',
      ].includes(a)
    )
      o[a.replace(/^-+/, '')] = args[++i] ?? ''
    else if (a.startsWith('--')) {
      const [, k, v = 'yes'] = a.match(/^--([^=]+)(?:=(.*))?$/)!
      o[k] = k === 'cov' && o.cov ? o.cov + ',' + v : v
    } else if (a[0] !== '-') paths.push(a)
  }
  const split: string[] = []
  const out: string[] = [],
    ms = 350,
    end = (code: number, more = 0, err = ''): Out => ({
      out: out.join('\n') + (out.length ? '\n' : ''),
      err,
      code,
      ms: ms + more * 1000,
    })
  const known = p.list().filter((f) => f.endsWith('.py')),
    isTest = (f: string) => /(^|\/)(test_[^/]*|[^/]*_test)\.py$/.test(f)
  const head = (n: string) => {
    if (loud < 0) return void out.push(...split)
    out.push(middle('=', 'test session starts'))
    out.push(
      `platform ${p.os === 'macOS' ? 'darwin' : p.os === 'Windows' ? 'win32' : 'linux'} -- Python ${full(p.version ?? newest)}, pytest-${pytestVersion}, pluggy-1.6.0${loud > 0 ? ' -- /usr/bin/python3' : ''}`,
    )
    if (loud > 0) out.push('cachedir: .pytest_cache')
    out.push(`rootdir: ${p.cwd}`)
    if (p.read('pytest.ini') !== undefined) out.push('configfile: pytest.ini')
    if (split.length) out.push(...(loud > 0 ? ['collecting ... ', ...split.slice(1)] : split), n, '')
    else out.push((loud > 0 ? 'collecting ... ' : '') + n, '')
  }
  const wanted = paths.map((a) => a.split('::')),
    files: string[] = []
  for (const [i, [f]] of wanted.entries()) {
    const dir = f.replace(/\/$/, '').replace(/^\.$/, ''),
      inside = known.filter((k) => isTest(k) && (!dir || k.startsWith(dir + '/')))
    if (known.includes(f)) files.push(f)
    else if (inside.length || !dir) files.push(...inside)
    else {
      head('collected 0 items')
      if (loud < 0) out.push('')
      out.push(middle('=', 'no tests ran in 0.01s'))
      return end(4, 0, `ERROR: file or directory not found: ${paths[i]}\n\n`)
    }
  }
  if (!paths.length) files.push(...known.filter(isTest))
  const chosen = [...new Set(files)].sort()
  const mine = modules(p, [...new Set(['', ...chosen.map(dirOf)])])
  mine.set('_helper', { file: '<pytest>', text: helper })
  const texts = new Map([...mine.values()].map((f) => [f.file, f.text]))
  const lost: { file: string; lines: string[] }[] = []
  const d: Desk = {
    marks: new WeakMap(),
    fixtures: new Set(),
    files: chosen,
    lost: [],
    cases: [],
    notes: [],
    again: +(o.reruns ?? 0),
    most: +(o.maxfail ?? Infinity),
    from: 0,
    began: 0,
    found: 0,
    stopped: false,
    ask: (c) =>
      !paths.length ||
      wanted.some(([f, ...n]) => {
        const name = n.join('::')
        return known.includes(f)
          ? c.file === f &&
              (!name ||
                c.name === name ||
                c.name.startsWith(name + '[') ||
                c.name.startsWith(name + '::'))
          : c.file.startsWith(f.replace(/\/$/, '') + '/') || f === '.'
      }),
    pick(c) {
      const says = (rule: string, has: (w: string) => boolean): boolean =>
        rule
          .split(/\s+or\s+/)
          .some((part) =>
            part
              .split(/\s+and\s+/)
              .every((w) =>
                w.trim().startsWith('not ') ? !has(w.trim().slice(4).trim()) : has(w.trim()),
              ),
          )
      if (o.k && !says(o.k, (w) => c.id.toLowerCase().includes(w.toLowerCase()))) return false
      return !o.m || says(o.m, (w) => c.marks.some((m) => m.name === w))
    },
    share(all) {
      if (!o.splits) return all
      const r = divide(
        all.map((c) => c.id),
        +o.splits,
        +o.group,
        p.read(o['durations-path'] ?? '.test_durations'),
        o['splitting-algorithm'],
      )
      split.push(...r.say)
      out.push(...r.first)
      return all.filter((_, i) => r.mine.has(i))
    },
  }
  if (o.splits && !o.group) return end(4, 0, 'ERROR: argument `--group` is required\n\n')
  if (o.group && !o.splits) return end(4, 0, 'ERROR: argument `--splits` is required\n\n')
  const reached = o.cov ? new Map<string, Set<number>>() : undefined
  const host = computer(p, ['pytest', ...all], {
    modules: new Set(['pytest']),
    desk: d,
    lines: reached,
    member(w, of, id) {
      if (of === 'pytest' && id === 'mark') return { t: 'module', name: 'pytest.mark' }
      if (of === 'pytest.mark') return { t: 'nat', id: 'pytest.mark', of: T.list([id]) }
      if (of === 'pytest') return w.vars.get('_helper::' + id)
    },
  })
  let w: World
  for (;;) {
    const good = chosen.filter((f) => !lost.some((l) => l.file === f))
    d.files = good
    const text = [
      'import _helper',
      ...(mine.has('conftest') ? ['import conftest'] : []),
      ...good.map(
        (f) =>
          `try:\n    import ${nameOf(f)}\nexcept BaseException as error:\n    __lost("${f}", error)`,
      ),
      `for case in ${lost.length ? '[]' : '__cases()'}:
    while True:
        problem = None
        try:
            test, slots = __open(case)
            test(*[value() if made else value for made, value in slots])
        except BaseException as error:
            problem = error
        if not __shut(case, problem):
            break
    if __stop():
        break`,
    ].join('\n')
    try {
      w = go(text, { files: mine, file: '<pytest>', explain: (f) => isTest(f) }, host, p.seed)
      break
    } catch (e) {
      if (!(e instanceof Wrong) || !e.file || lost.some((l) => l.file === e.file)) throw e
      const f = e.file
      const at = isTest(f)
        ? f
        : (good.find((g) => new RegExp(`\\b${nameOf(f)}\\b`).test(p.read(g) ?? '')) ?? f)
      lost.push({ file: at, lines: odd(`${p.cwd}/${f}`, texts.get(f)!, e).map((l) => 'E   ' + l) })
      if (!isTest(at)) break
    }
  }
  w ??= { now: 0 } as World
  for (const l of d.lost)
    lost.push({
      file: l.file,
      lines: [
        ...(T.isKind(l.error.cls, T.errors.get('ImportError')!)
          ? [
              `ImportError while importing test module '${p.cwd}/${l.file}'.`,
              'Hint: make sure your test modules/packages have valid Python names.',
              'Traceback:',
            ]
          : []),
        ...[...(l.error.trail ?? [])]
          .reverse()
          .filter((s) => !hidden(s))
          .flatMap((s) => {
            const line = lineOf(texts.get(s.file) ?? '', s.line),
              m = marks(line, s, true)
            return [`${s.file}:${s.line}: in ${s.fn}`, '    ' + line.trim(), ...(m ? ['    ' + m] : [])]
          }),
        'E   ' + saying(l.error),
      ],
    })
  const spent = 0.01 + w.now
  const s = (n: number) => (n === 1 ? '' : 's')
  if (lost.length) {
    lost.sort((a, b) => (a.file < b.file ? -1 : 1))
    head(`collected 0 items / ${lost.length} error${s(lost.length)}`)
    if (loud < 0) out.push('')
    out.push(middle('=', 'ERRORS'))
    for (const l of lost) out.push(middle('_', `ERROR collecting ${l.file}`), ...l.lines)
    out.push(middle('=', 'short test summary info'), ...lost.map((l) => 'ERROR ' + l.file))
    out.push(middle('!', `Interrupted: ${lost.length} error${s(lost.length)} during collection`))
    const line = `${lost.length} error${s(lost.length)} in ${times(spent)}`
    out.push(loud < 0 ? line : middle('=', line))
    return end(2, w.now)
  }
  const { notes, cases } = d,
    bad = notes.filter((n) => n.error && !skipped(n)),
    off = d.found - cases.length,
    letter = (n: Note) => 'R'.repeat(n.tries) + (skipped(n) ? 's' : n.error ? 'F' : '.')
  head(
    `collected ${d.found} item${s(d.found)}${off ? ` / ${off} deselected / ${cases.length} selected` : ''}`,
  )
  const percent = (i: number) => `[${String(Math.floor((i / cases.length) * 100)).padStart(3)}%]`
  if (loud > 0)
    notes.forEach((n, i) => {
      for (let k = 0; k <= n.tries; k++) {
        const word =
          k < n.tries
            ? 'RERUN'
            : skipped(n)
              ? `SKIPPED (${T.str(n.error!)})`
              : n.error
                ? 'FAILED'
                : 'PASSED'
        out.push(`${n.c.id} ${word}`.padEnd(wide - 7) + percent(i + 1))
      }
    })
  else if (notes.length) {
    const lines: string[] = []
    let line = '',
      seen = 0,
      file = ''
    const room = wide - 7
    for (const n of notes) {
      if (loud >= 0 && n.c.file !== file) {
        if (line) lines.push(line.padEnd(room) + percent(seen))
        file = n.c.file
        line = file + ' '
      }
      line += letter(n)
      seen++
      if (line.length >= room - 1) {
        lines.push(line.padEnd(room) + percent(seen))
        line = ''
      }
    }
    if (line) lines.push(d.stopped ? line : line.padEnd(room) + percent(seen))
    out.push(...lines)
  }
  if (loud >= 0 && notes.length) out.push('')
  const starts = new Map<string, number>(),
    note = (c: { file: string; name: string; line: number }) => starts.set(`${c.file}:${c.name}`, c.line)
  if (bad.length && o.tb !== 'no') {
    for (const [, m] of w.vars)
      if (T.isThing(m) && m.t === 'fn') note(m.code)
      else if (T.isThing(m) && m.t === 'class')
        for (const f of m.parts.values()) if (T.isThing(f) && f.t === 'fn') note(f.code)
    out.push(middle('=', 'FAILURES'))
    for (const n of bad) {
      if (o.tb === 'line') {
        const at = [...n.error!.trail!].find((x) => !hidden(x))!
        out.push(`${p.cwd}/${at.file}:${at.line}: ${(n.says ?? [saying(n.error!)])[0]}`)
        continue
      }
      out.push(middle('_', n.c.name.replaceAll('::', '.')))
      out.push(...report(n, texts, starts, o.tb ?? 'long'))
      if (n.text) out.push(middle('-', 'Captured stdout call'), n.text.replace(/\n$/, ''))
    }
  }
  let short = false
  if (reached) {
    const names =
      o.cov === 'yes'
        ? known.filter((f) => !isTest(f)).map((f) => f.replace(/\.py$/, ''))
        : o.cov.split(',')
    const rows = known
      .filter((f) =>
        names.some((n) => n === '.' || f.replace(/\.py$/, '') === n || f.startsWith(n + '/')),
      )
      .filter((f) => !isTest(f) || names.includes('.'))
      .map((f) => {
        const lines = [...lineSet(parse(p.read(f)!))].sort((a, b) => a - b),
          miss = lines.filter((n) => !reached.get(f)?.has(n))
        return { f, all: lines.length, miss: miss.length, at: ranges(miss, lines) }
      })
    const sum = {
        f: 'TOTAL',
        all: rows.reduce((n, r) => n + r.all, 0),
        miss: rows.reduce((n, r) => n + r.miss, 0),
        at: '',
      },
      cover = (r: { all: number; miss: number }) => (r.all ? ((r.all - r.miss) / r.all) * 100 : 100),
      share = (r: { all: number; miss: number }) => {
        const n = Math.round(cover(r))
        return (n === 100 && r.miss ? 99 : n === 0 && r.miss < r.all ? 1 : n) + '%'
      }
    const long = Math.max(5, ...rows.map((r) => r.f.length)),
      why = o['cov-report'] === 'term-missing',
      width = long + 8 + 7 + 7 + (why ? 10 : 0),
      show = (r: typeof sum) =>
        (
          r.f.padEnd(long) +
          String(r.all).padStart(8) +
          String(r.miss).padStart(7) +
          share(r).padStart(7) +
          (why && r.at ? '   ' + r.at : '')
        ).trimEnd()
    out.push(middle('=', 'tests coverage'))
    out.push(middle('_', `coverage: platform linux, python ${full(p.version ?? newest)}-final-0`), '')
    out.push(
      'Name'.padEnd(long) + '   Stmts   Miss  Cover' + (why ? '   Missing' : ''),
      '-'.repeat(width),
    )
    out.push(...rows.map(show), '-'.repeat(width), show(sum))
    const least = +(o['cov-fail-under'] ?? 0)
    if (least && cover(sum) < least) {
      short = true
      out.push(
        `FAIL Required test coverage of ${o['cov-fail-under']}% not reached. Total coverage: ${cover(sum).toFixed(2)}%`,
      )
    } else if (least)
      out.push(
        `Required test coverage of ${o['cov-fail-under']}% reached. Total coverage: ${cover(sum).toFixed(2)}%`,
      )
    if (loud >= 0) out.push('')
  }
  if (bad.length) {
    out.push(middle('=', 'short test summary info'))
    for (const n of bad) {
      const line = `FAILED ${n.c.id}`,
        says = n.says ?? [saying(n.error!)]
      if (onCi) out.push(...`${line} - ${says.join('\n')}`.split('\n'))
      else {
        const left = wide - line.length,
          one = ' - ' + says[0]
        out.push(line + (one.length <= left ? one : left > 6 ? one.slice(0, left - 3) + '...' : ''))
      }
    }
  }
  if (d.stopped) out.push(middle('!', `stopping after ${bad.length} failures`))
  const passed = notes.filter((n) => !n.error).length,
    skips = notes.filter(skipped).length,
    again = notes.reduce((n, x) => n + x.tries, 0)
  const total = [
    bad.length ? `${bad.length} failed` : '',
    passed ? `${passed} passed` : '',
    skips ? `${skips} skipped` : '',
    off ? `${off} deselected` : '',
    again ? `${again} rerun` : '',
  ].filter(Boolean)
  const line = `${total.length ? total.join(', ') : 'no tests ran'} in ${times(spent)}`
  out.push(loud < 0 ? line : middle('=', line))
  return end(bad.length ? 1 : short ? 1 : notes.length ? 0 : 5, w.now)
}
