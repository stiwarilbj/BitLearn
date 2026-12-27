import { read, Wrong, type Ex, type St } from '../threads/read.ts'
import { natives } from '../threads/natives.ts'
import { errors } from '../threads/things.ts'
import type { Place } from './host.ts'
import type { Out } from './snake.ts'

// `ruff check` for the practice pipeline: it reads the code without running it. It knows four rules of the
// real tool, and its messages are the short ones of `output-format = "concise"`.
type Found = { line: number; col: number; code: string; text: string; fix?: boolean }
type Name = {
  line: number
  col: number
  used: boolean
  kind: 'import' | 'local' | 'other'
  full: string
}
type Room = { names: Map<string, Name>; up: Room | null; fn: boolean }

export function lint(text: string): Found[] {
  const lines = text.split('\n'),
    out: Found[] = []
  let tree: St[]
  try {
    tree = read(text)
  } catch (e) {
    if (!(e instanceof Wrong)) throw e
    const line = (lines[e.line - 1] ?? '').trimEnd(),
      colon = /^\s*(def|class|if|elif|else|for|while|with|try|except|finally)\b.*[^:]$/.test(line)
    return [
      {
        line: e.line,
        col: colon ? line.length + 1 : line.length - line.trimStart().length + 1,
        code: 'invalid-syntax',
        text: colon ? 'Expected `:`, found newline' : e.message,
      },
    ]
  }
  const after = (line: number, word: string, from = 0) => {
    const m = new RegExp(`\\b${word}\\b`).exec((lines[line - 1] ?? '').slice(from))
    return from + (m?.index ?? 0) + 1
  }
  const later: (() => void)[] = []
  const add = (
    r: Room,
    id: string,
    line: number,
    kind: Name['kind'],
    col = after(line, id),
    full = id,
  ) => {
    if (!r.names.has(id)) r.names.set(id, { line, col, used: false, kind, full })
  }
  const use = (r: Room, id: string, x: Ex) => {
    for (let at: Room | null = r; at; at = at.up) {
      const n = at.names.get(id)
      if (n) return void (n.used = true)
    }
    if ((natives[id] && !id.startsWith('__')) || errors.has(id) || /^__\w+__$/.test(id) || id === 'open')
      return
    out.push({
      line: x.line,
      col: (x.cols?.[0] ?? after(x.line, id) - 1) + 1,
      code: 'F821',
      text: `Undefined name \`${id}\``,
    })
  }
  const place = (r: Room, x: Ex, kind: Name['kind']) => {
    if (x.e === 'name') add(r, x.id, x.line, kind, (x.cols?.[0] ?? 0) + 1)
    else if (x.e === 'tuple' || x.e === 'list')
      x.items.forEach((i) => place(r, i.e === 'star' ? i.x : i, 'other'))
    else ex(r, x)
  }
  function ex(r: Room, x: Ex | undefined): void {
    if (!x) return
    if (x.e === 'name') return use(r, x.id, x)
    if (x.e === 'each') {
      const own: Room = { names: new Map(), up: r, fn: false }
      for (const l of x.loops) {
        ex(own, l.from)
        place(own, l.to, 'other')
        l.ifs.forEach((i) => ex(own, i))
      }
      ex(own, x.out)
      return ex(own, x.value)
    }
    if (x.e === 'lambda') {
      const own: Room = { names: new Map(), up: r, fn: true }
      x.args.forEach((a) => add(own, a.id, x.line, 'other', 1))
      return ex(own, x.body)
    }
    if (x.e === 'let') {
      add(r, x.id, x.line, 'other')
      return ex(r, x.x)
    }
    for (const [k, v] of Object.entries(x)) {
      if (k === 'cols') continue
      const deep = (y: unknown): void => {
        if (Array.isArray(y)) y.forEach(deep)
        else if (typeof y === 'object' && y !== null) {
          if ('e' in y) ex(r, y as Ex)
          else if ('x' in y) ex(r, (y as { x: Ex }).x)
        }
      }
      deep(v)
    }
  }
  const block = (r: Room, all: St[]) => all.forEach((s) => st(r, s))
  function st(r: Room, s: St): void {
    switch (s.s) {
      case 'import': {
        const all: [string, string][] = s.ids.length
          ? s.ids.map(([id, as]) => [as, `${s.of}.${id}`])
          : [[s.of, s.as] as const, ...(s.more ?? [])].map(([of, as]) => [as ?? of.split('.')[0], of])
        for (const [as, full] of all)
          add(
            r,
            as,
            s.line,
            'import',
            after(s.line, as, s.ids.length ? lines[s.line - 1].indexOf('import') : 0),
            full,
          )
        return
      }
      case 'set':
        ex(r, s.x)
        return s.to.forEach((t) => place(r, t, r.fn && t.e === 'name' ? 'local' : 'other'))
      case 'aug':
        ex(r, s.x)
        if (s.to.e === 'name' && r.names.has(s.to.id)) {
          r.names.get(s.to.id)!.used = true
          return
        }
        return ex(r, s.to)
      case 'def': {
        s.dec.forEach((d) => ex(r, d))
        s.args.forEach((a) => ex(r, a.or))
        add(r, s.id, s.line, 'other')
        // Functions run later, when all other names are there.
        later.push(() => {
          const own: Room = { names: new Map(), up: r, fn: true }
          s.args.forEach((a) => add(own, a.id, s.line, 'other'))
          block(own, s.body)
          close(own)
        })
        return
      }
      case 'class': {
        s.dec.forEach((d) => ex(r, d))
        ex(r, s.base)
        add(r, s.id, s.line, 'other')
        return block({ names: new Map(), up: r, fn: false }, s.body)
      }
      case 'global':
      case 'nonlocal':
        return s.ids.forEach((id) => {
          add(r, id, s.line, 'other')
          for (let at = r.up; at; at = at.up) at.names.get(id) && (at.names.get(id)!.used = true)
        })
      case 'for':
        ex(r, s.from)
        place(r, s.to, 'other')
        block(r, s.body)
        return block(r, s.no)
      case 'with':
        s.items.forEach((i) => {
          ex(r, i.x)
          if (i.to) place(r, i.to, r.fn ? 'local' : 'other')
        })
        return block(r, s.body)
      case 'try':
        block(r, s.body)
        s.not.forEach((n) => {
          ex(r, n.of)
          if (n.id) {
            r.names.delete(n.id)
            add(r, n.id, n.line, 'local', after(n.line, n.id, lines[n.line - 1].lastIndexOf(' as ')))
          }
          block(r, n.body)
        })
        block(r, s.no)
        return block(r, s.end)
      default:
        for (const v of Object.values(s))
          if (Array.isArray(v))
            v.forEach((y) =>
              typeof y === 'object' && 's' in y
                ? st(r, y)
                : typeof y === 'object' && 'e' in y && ex(r, y),
            )
          else if (typeof v === 'object' && v !== null && 'e' in v) ex(r, v)
    }
  }
  const close = (r: Room) => {
    for (const [id, n] of r.names)
      if (!n.used && n.kind !== 'other')
        out.push(
          n.kind === 'import'
            ? { ...n, code: 'F401', text: `\`${n.full}\` imported but unused`, fix: true }
            : {
                ...n,
                code: 'F841',
                text: `Local variable \`${id}\` is assigned to but never used`,
                fix: / as /.test(lines[n.line - 1]) && /^\s*except/.test(lines[n.line - 1]),
              },
        )
  }
  const top: Room = { names: new Map(), up: null, fn: false }
  block(top, tree)
  while (later.length) later.shift()!()
  close(top)
  return out.sort((a, b) => a.line - b.line || a.col - b.col)
}
export function ruff(p: Place, args: string[]): Out {
  const done = (out: string, code: number, err = ''): Out => ({ out, err, code, ms: 40 })
  if (args[0] === '--version') return done('ruff 0.16.9\n', 0)
  if (args[0] !== 'check') return done('', 2, `This practice ruff only knows “ruff check”.\n`)
  const wanted = args.slice(1).filter((a) => a[0] !== '-' && a !== '.'),
    files = p
      .list()
      .filter(
        (f) =>
          f.endsWith('.py') &&
          (!wanted.length || wanted.some((w) => f === w || f.startsWith(w.replace(/\/$/, '') + '/'))),
      )
      .sort()
  const all = files.flatMap((f) => lint(p.read(f)!).map((x) => ({ f, ...x })))
  if (!all.length) return done('All checks passed!\n', 0)
  const fix = all.filter((x) => x.fix).length
  return done(
    [
      ...all.map(
        (x) =>
          `${x.f}:${x.line}:${x.col}: ${x.code}${x.code === 'invalid-syntax' ? ':' : ''}${x.fix ? ' [*]' : ''} ${x.text}`,
      ),
      `Found ${all.length} error${all.length === 1 ? '' : 's'}.`,
      ...(fix ? [`[*] ${fix} fixable with the \`--fix\` option.`] : []),
      '',
    ].join('\n'),
    1,
  )
}
