import type { Event } from './model.ts'

// A small Linux shell with files in memory. Pipes, redirects, links and permissions follow the real
// rules, and the tests compare its output with bash.
type Node = {
  id: number
  kind: 'file' | 'dir' | 'link'
  mode: number
  links: number
  text: string
  kids: Map<string, Node>
}
type Result = { out: string; err: string; code: number }
type Env = {
  cwd: string
  vars: Map<string, string>
  exported: Set<string>
  code: number
  over?: boolean
}
type Word = { s: string; q: boolean }[]
type Cmd =
  | { k: 'run'; words: Word[]; into: { op: string; to: Word }[] }
  | { k: 'for'; name: string; words: Word[]; body: Step[] }
  | { k: 'if'; test: Step[]; yes: Step[]; no: Step[] }
  | { k: 'group'; body: Step[]; into: { op: string; to: Word }[] }
type Step = { pipe: Cmd[]; when: '' | '&&' | '||'; source: string }

const home = '/home/ann'
class Stop extends Error {}

export function terminal(before: string, code: string): Event[] {
  let count = 1000,
    work = 0
  const node = (kind: Node['kind'], mode: number): Node => ({
    id: ++count,
    kind,
    mode,
    links: kind === 'dir' ? 2 : 1,
    text: '',
    kids: new Map(),
  })
  const root = node('dir', 0o755)

  // Paths
  const absolute = (p: string, cwd: string) => {
    const out: string[] = []
    for (const s of (p[0] === '/' ? p : cwd + '/' + p).split('/'))
      if (s === '..') out.pop()
      else if (s && s !== '.') out.push(s)
    return '/' + out.join('/')
  }
  const split = (p: string) => {
    const i = p.lastIndexOf('/')
    return [p.slice(0, i) || '/', p.slice(i + 1)]
  }
  function look(p: string, follow = true, hops = 0): Node | undefined {
    let at: Node | undefined = root,
      here = ''
    const parts = p.split('/').filter(Boolean)
    for (const [i, s] of parts.entries()) {
      at = at?.kids.get(s)
      if (!at) return
      if (at.kind === 'link' && (follow || i < parts.length - 1)) {
        if (hops > 8) return
        at = look(absolute(at.text, here || '/'), true, hops + 1)
      }
      here += '/' + s
    }
    return at
  }
  const sys = (text: string) => Object.assign(Error(text), { sys: true })
  const missing = () => sys('No such file or directory'),
    denied = () => sys('Permission denied')
  const may = (n: Node, bit: number) => !!(n.mode & (bit << 6))
  const read = (p: string, cwd: string) => {
    const n = look(absolute(p, cwd))
    if (!n) throw missing()
    if (n.kind === 'dir') throw sys('Is a directory')
    if (!may(n, 4)) throw denied()
    return n.text
  }
  const folder = (p: string) => {
    const [dir] = split(p),
      d = look(dir)
    if (!d) throw missing()
    if (d.kind !== 'dir') throw sys('Not a directory')
    return d
  }
  const add = (p: string, n: Node) => {
    const d = folder(p)
    if (!may(d, 2)) throw denied()
    d.kids.set(split(p)[1], n)
    if (n.kind === 'dir') d.links++
  }
  const write = (p: string, cwd: string, text: string, more = false) => {
    const path = absolute(p, cwd)
    let n = look(path)
    if (n?.kind === 'dir') throw sys('Is a directory')
    if (n && !may(n, 2)) throw denied()
    if (!n) add(path, (n = node('file', 0o644)))
    n.text = more ? n.text + text : text
    if (n.text.length > 1e6) throw sys('No space left on device')
  }
  const drop = (p: string) => {
    const d = folder(p),
      s = split(p)[1],
      n = d.kids.get(s)
    if (!n) throw missing()
    if (!may(d, 2)) throw denied()
    d.kids.delete(s)
    n.links--
    if (n.kind === 'dir') d.links--
  }

  // Reading the script
  const src = code
  function parse(text: string): Step[] {
    let i = 0
    const space = () => {
      for (;;) {
        if (/[ \t]/.test(text[i] ?? '')) i++
        else if (text.startsWith('\\\n', i)) i += 2
        else if (text[i] === '#') while (i < text.length && text[i] !== '\n') i++
        else return
      }
    }
    const blank = () => {
      for (space(); /[\n;]/.test(text[i] ?? ''); space()) i++
    }
    const word = (): Word | undefined => {
      space()
      const out: Word = []
      let s = '',
        any = false
      const push = (q: boolean) => {
        if (s || q) out.push({ s, q })
        s = ''
      }
      while (i < text.length && !/[\s;|&<>()]/.test(text[i])) {
        any = true
        const c = text[i++]
        if (c === "'") {
          push(false)
          const end = text.indexOf("'", i)
          if (end < 0) throw new Stop('a closing quote is missing')
          // Nothing is replaced inside single quotes.
          out.push({ s: text.slice(i, end).replaceAll('$', '\0'), q: true })
          i = end + 1
        } else if (c === '"') {
          push(false)
          while (text[i] !== '"') {
            if (i >= text.length) throw new Stop('a closing quote is missing')
            if (text[i] === '\\' && /["\\$]/.test(text[i + 1])) {
              s += text[i + 1] === '$' ? '\0' : text[i + 1]
              i += 2
            } else if (text.startsWith('$(', i)) s += inner()
            else s += text[i++]
          }
          i++
          push(true)
        } else if (c === '\\') {
          push(false)
          out.push({ s: text[i++] ?? '', q: true })
        } else if (c === '$' && text[i] === '(') {
          i--
          s += inner()
        } else s += c
      }
      push(false)
      return any ? out : undefined
    }
    const inner = () => {
      const from = i
      let depth = 0
      do {
        if (text[i] === '(') depth++
        if (text[i] === ')') depth--
        if (i++ >= text.length) throw new Stop('a closing “)” is missing')
      } while (depth || text[i - 1] !== ')')
      return text.slice(from, i)
    }
    const ahead = () => {
      blank()
      return text.slice(i).match(/^\w+/)?.[0] ?? ''
    }
    const expect = (s: string) => {
      if (ahead() !== s) throw new Stop(`expected “${s}”`)
      i += s.length
    }
    const until = (...ends: string[]) => {
      const out: Step[] = []
      while (!ends.includes(ahead())) {
        if (i >= text.length) throw new Stop(`expected “${ends[0]}”`)
        out.push(...line())
      }
      return out
    }
    const redirect = (into: { op: string; to: Word }[]) => {
      space()
      const m = text.slice(i).match(/^(2>&1|1>&2|>&2|&>|2>>|2>|>>|>|<)/)
      if (!m) return false
      i += m[0].length
      into.push({ op: m[0], to: /&[12]/.test(m[0]) ? [] : (word() ?? [{ s: '', q: true }]) })
      return true
    }
    const command = (): Cmd => {
      space()
      if (text[i] === '(') {
        const s = inner(),
          into: { op: string; to: Word }[] = []
        while (redirect(into));
        return { k: 'group', body: parse(s.slice(1, -1)), into }
      }
      const first = text.slice(i).match(/^(for|if)\s/)?.[1]
      if (first === 'for') {
        i += 3
        const name = word()![0].s
        expect('in')
        const words: Word[] = []
        for (let w; (w = word());) words.push(w)
        expect('do')
        const body = until('done')
        expect('done')
        return { k: 'for', name, words, body }
      }
      if (first === 'if') {
        i += 2
        const test = until('then')
        expect('then')
        const yes = until('else', 'fi')
        let no: Step[] = []
        if (ahead() === 'else') {
          expect('else')
          no = until('fi')
        }
        expect('fi')
        return { k: 'if', test, yes, no }
      }
      const words: Word[] = [],
        into: { op: string; to: Word }[] = []
      for (;;) {
        if (redirect(into)) continue
        const w = word()
        if (!w) break
        words.push(w)
      }
      if (!words.length && !into.length) throw new Stop(`didn’t expect “${text[i] ?? 'the end'}”`)
      return { k: 'run', words, into }
    }
    const line = (): Step[] => {
      const out: Step[] = []
      let when: Step['when'] = ''
      for (;;) {
        space()
        const from = i,
          pipe = [command()]
        for (space(); text[i] === '|' && text[i + 1] !== '|'; space()) {
          i++
          blank()
          pipe.push(command())
        }
        out.push({ pipe, when, source: text.slice(from, i).trim() })
        const m = text.slice(i).match(/^(&&|\|\|)/)
        if (!m) break
        when = m[0] as '&&' | '||'
        i += 2
        while (/\s/.test(text[i] ?? '')) i++
      }
      space()
      if (text[i] === '&') throw new Stop('programs in the background don’t work here')
      if (i < text.length && !/[\n;]/.test(text[i])) throw new Stop(`didn’t expect “${text[i]}”`)
      return out
    }
    const all: Step[] = []
    for (blank(); i < text.length; blank()) all.push(...line())
    return all
  }

  // Filling in variables, commands and patterns
  const fill = (s: string, env: Env) =>
    s
      .replace(/\$\(\(([^]*?)\)\)/g, (_, c: string) => String(sum(c, env)))
      .replace(/\$\(([^]*?)\)(?!\))/g, (_, c: string) => {
        const r = list(parse(c), copy(env), '')
        return r.out.replace(/\n+$/, '')
      })
      .replace(/\$(\?|\w+|\{\w+\})/g, (_, v: string) => {
        const k = v.replace(/[{}]/g, '')
        return k === '?' ? String(env.code) : (env.vars.get(k) ?? '')
      })
      .replaceAll('\0', '$')
  // Whole-number math, as in $((count + 1))
  const sum = (text: string, env: Env): number => {
    const parts = text.replace(/\$/g, '').match(/\d+|\w+|[-+*/%()]/g) ?? []
    let i = 0
    const one = (): number => {
      const s = parts[i++] ?? '0'
      if (s === '-') return -one()
      if (s === '(') {
        const v = add()
        i++
        return v
      }
      return +(/^\d/.test(s) ? s : (env.vars.get(s) ?? 0)) || 0
    }
    const times = () => {
      let v = one()
      while (/^[*/%]$/.test(parts[i] ?? '')) {
        const op = parts[i++],
          b = one()
        if (op !== '*' && !b) throw new Stop('division by 0')
        v = op === '*' ? v * b : op === '/' ? Math.trunc(v / b) : v % b
      }
      return v
    }
    const add = () => {
      let v = times()
      while (/^[-+]$/.test(parts[i] ?? '')) v += parts[i++] === '+' ? times() : -times()
      return v
    }
    return add()
  }
  const copy = (e: Env): Env => ({
    ...e,
    over: false,
    vars: new Map(e.vars),
    exported: new Set(e.exported),
  })
  const glob = (s: string) =>
    new RegExp(
      '^' +
        s
          .replace(/[.+^${}()|\\]/g, '\\$&')
          .replace(/\*/g, '[^/]*')
          .replace(/\?/g, '[^/]') +
        '$',
    )
  function expand(w: Word, env: Env): string[] {
    const whole = w.map((p) => (p.q || !p.s.includes('$') ? fill(p.s, env) : fill(p.s, env))).join('')
    const loose = w.some((p) => !p.q && p.s.includes('$'))
    const words = loose && w.every((p) => !p.q) ? whole.split(/\s+/).filter(Boolean) : [whole]
    if (w[0] && !w[0].q && words[0]?.[0] === '~') words[0] = home + words[0].slice(1)
    if (!w.some((p) => !p.q && /[*?]/.test(p.s))) return words
    return words.flatMap((x) => {
      const cut = x.lastIndexOf('/') + 1,
        dir = look(absolute(x.slice(0, cut) || '.', env.cwd)),
        rule = glob(x.slice(cut))
      const found = [...(dir?.kids.keys() ?? [])]
        .filter((k) => rule.test(k) && (k[0] !== '.' || x[cut] === '.'))
        .sort()
      return found.length ? found.map((k) => x.slice(0, cut) + k) : [x]
    })
  }

  // Running
  function list(steps: Step[], env: Env, stdin: string, each?: (s: Step, r: Result) => void): Result {
    let out = '',
      err = ''
    for (const s of steps) {
      if (env.over) break
      if (s.when === '&&' && env.code) continue
      if (s.when === '||' && !env.code) continue
      if (++work > 3000) throw new Stop('this script runs for too long')
      const r = pipeline(s.pipe, env, stdin)
      env.code = r.code
      each?.(s, r)
      out += r.out
      err += r.err
    }
    return { out, err, code: env.code }
  }
  function pipeline(pipe: Cmd[], env: Env, stdin: string): Result {
    let data = stdin,
      err = '',
      last: Result = { out: '', err: '', code: 0 }
    pipe.forEach((c) => {
      last = command(c, pipe.length > 1 ? copy(env) : env, data)
      data = last.out
      err += last.err
    })
    return { out: last.out, err, code: last.code }
  }
  function command(c: Cmd, env: Env, stdin: string): Result {
    if (c.k === 'group') return redirected(c.into, env, stdin, (data) => list(c.body, copy(env), data))
    if (c.k === 'for') {
      let out = '',
        err = ''
      for (const v of c.words.flatMap((w) => expand(w, env))) {
        env.vars.set(c.name, v)
        const r = list(c.body, env, stdin)
        out += r.out
        err += r.err
        if (env.over) break
      }
      return { out, err, code: env.code }
    }
    if (c.k === 'if') {
      const t = list(c.test, env, stdin)
      const r = list(t.code ? c.no : c.yes, env, stdin)
      return { out: t.out + r.out, err: t.err + r.err, code: t.code && !c.no.length ? 0 : r.code }
    }
    const words = c.words.flatMap((w) => expand(w, env))
    return redirected(c.into, env, stdin, (data) => {
      // Assignments in front of a command only count for that command.
      const own: [string, string][] = []
      while (words.length && !c.words[own.length]?.[0]?.q && /^[A-Za-z_]\w*=/.test(words[0])) {
        const w = words.shift()!,
          i = w.indexOf('=')
        own.push([w.slice(0, i), w.slice(i + 1)])
      }
      if (!words.length) {
        own.forEach(([k, v]) => env.vars.set(k, v))
        return { out: '', err: '', code: 0 }
      }
      const mine = own.length ? copy(env) : env
      own.forEach(([k, v]) => {
        mine.vars.set(k, v)
        mine.exported.add(k)
      })
      return program(words, mine, data)
    })
  }
  function redirected(
    into: { op: string; to: Word }[],
    env: Env,
    stdin: string,
    go: (stdin: string) => Result,
  ): Result {
    for (const f of into) {
      if (/&[12]/.test(f.op)) continue
      const to = expand(f.to, env)[0] ?? ''
      try {
        if (f.op === '<') stdin = read(to, env.cwd)
        else if (to !== '/dev/null') write(to, env.cwd, '', f.op.endsWith('>>'))
      } catch (e) {
        return { out: '', err: `${to}: ${(e as Error).message}\n`, code: 1 }
      }
    }
    const r = go(stdin)
    // Redirects apply from left to right.
    let one = '1',
      two = '2'
    for (const f of into) {
      const to = /&[12]|</.test(f.op) ? '' : expand(f.to, env)[0]
      if (f.op === '2>&1') two = one
      else if (f.op === '1>&2' || f.op === '>&2') one = two
      else if (f.op === '&>') one = two = 'file:' + to
      else if (f.op[0] === '2') two = 'file:' + to
      else if (f.op[0] === '>') one = 'file:' + to
    }
    const parts = { out: '', err: '' }
    const send = (where: string, s: string) => {
      if (!s) return
      if (where === '1') parts.out += s
      else if (where === '2') parts.err += s
      else if (where !== 'file:/dev/null') write(where.slice(5), env.cwd, s, true)
    }
    send(two, r.err)
    send(one, r.out)
    return { ...parts, code: r.code }
  }
  function program([name, ...args]: string[], env: Env, stdin: string): Result {
    const flags = new Set<string>(),
      rest: string[] = [],
      value: Record<string, string> = {}
    const takes: Record<string, string> = {
      head: 'n',
      tail: 'n',
      cut: 'df',
      sort: 'kt',
      stat: 'c',
      xargs: 'nI',
    }
    if (!/^(exec|echo|find|test|\[|sh|bash|seq|printf|chmod)$/.test(name) && !name.includes('/'))
      for (let i = 0; i < args.length; i++) {
        const a = args[i]
        if (a === '--') {
          rest.push(...args.slice(i + 1))
          break
        }
        if (!/^-./.test(a)) rest.push(a)
        else if (/^-\d+$/.test(a)) value.n = a.slice(1)
        else
          for (let j = 1; j < a.length; j++) {
            if (takes[name]?.includes(a[j])) {
              value[a[j]] = a.slice(j + 1) || args[++i] || ''
              break
            }
            flags.add(a[j])
          }
      }
    else rest.push(...args)
    const has = (f: string) => flags.has(f)
    let out = '',
      err = '',
      code = 0
    const bad = (s: string, n = 1) => {
      err += `${name}: ${s}\n`
      code = n
    }
    const path = (p: string) => absolute(p, env.cwd)
    const every = (list: string[], f: (p: string) => void, say = (p: string) => p) =>
      list.forEach((p) => {
        try {
          f(p)
        } catch (e) {
          if (!(e as { sys?: boolean }).sys) throw e
          bad(`${say(p)}: ${(e as Error).message}`)
        }
      })
    const input = (list = rest) => {
      if (!list.length) return stdin
      let all = ''
      every(list, (p) => (all += p === '-' ? stdin : read(p, env.cwd)))
      return all
    }
    const rows = (s: string) => (s ? s.replace(/\n$/, '').split('\n') : [])
    const lines = (l: string[]) => (out += l.map((x) => x + '\n').join(''))
    const letters = (n: Node) =>
      ({ file: '-', dir: 'd', link: 'l' })[n.kind] +
      [6, 3, 0]
        .flatMap((s) => ['r', 'w', 'x'].map((c, i) => ((n.mode >> s) & (4 >> i) ? c : '-')))
        .join('')
    const size = (n: Node) => (n.kind === 'dir' ? 4096 : new TextEncoder().encode(n.text).length)
    const regex = (s: string, f = '') =>
      new RegExp(
        has('E') || has('F')
          ? has('F')
            ? s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            : s
          : s.replace(/([+?(){}|])/g, '\\$1').replace(/\\\\([+?(){}|])/g, '$1'),
        f,
      )
    const remove = (p: string) => {
      const n = look(path(p), false)
      if (!n) {
        if (has('f')) return
        throw missing()
      }
      if (n.kind === 'dir' && !has('r')) throw sys('Is a directory')
      drop(path(p))
    }
    const target = (p: string, from: string) =>
      look(path(p))?.kind === 'dir' ? path(p) + '/' + split(path(from))[1] : path(p)
    const clone = (n: Node): Node => {
      const m = node(n.kind, n.mode)
      m.text = n.text
      n.kids.forEach((k, s) => m.kids.set(s, clone(k)))
      m.links = n.kind === 'dir' ? 2 + [...m.kids.values()].filter((k) => k.kind === 'dir').length : 1
      return m
    }
    const set = (s: string) =>
      s.replace(/\\n/g, '\n').replace(/(.)-(.)/g, (_, a: string, b: string) => {
        let t = ''
        for (let c = a.charCodeAt(0); c <= b.charCodeAt(0); c++) t += String.fromCharCode(c)
        return t
      })
    switch (name) {
      case 'echo': {
        const n = rest[0] === '-n'
        out = (n ? rest.slice(1) : rest).join(' ') + (n ? '' : '\n')
        break
      }
      case 'printf': {
        const [f = '', ...values] = rest
        do {
          out += f
            .replace(/%[sd%]/g, (m) => (m === '%%' ? '%' : (values.shift() ?? (m === '%d' ? '0' : ''))))
            .replace(/\\n/g, '\n')
            .replace(/\\t/g, '\t')
        } while (values.length && /%[sd]/.test(f))
        break
      }
      case 'cat':
        out = input()
        if (has('n'))
          out = rows(out)
            .map((l, i) => String(i + 1).padStart(6) + '\t' + l + '\n')
            .join('')
        break
      case 'pwd':
        out = env.cwd + '\n'
        break
      case 'cd': {
        const p = path(rest[0] ?? home),
          n = look(p)
        if (!n) bad(`${rest[0]}: No such file or directory`)
        else if (n.kind !== 'dir') bad(`${rest[0]}: Not a directory`)
        else if (!may(n, 1)) bad(`${rest[0]}: Permission denied`)
        else env.cwd = p
        break
      }
      case 'ls': {
        const row = (n: Node, s: string) =>
          (has('i') ? n.id + ' ' : '') +
          (has('l')
            ? `${letters(n)} ${n.links} ann ann ${String(size(n)).padStart(4)} Dec 23 09:00 ${s}${n.kind === 'link' ? ' -> ' + n.text : ''}`
            : s)
        const all = rest.length ? rest : ['.']
        const files: string[] = [],
          dirs: string[] = []
        every(
          all,
          (p) => {
            const n = look(path(p), !has('l') && !has('d'))
            if (!n) throw missing()
            if (n.kind === 'dir' && !has('d')) dirs.push(p)
            else files.push(row(n, p))
          },
          (p) => `cannot access '${p}'`,
        )
        if (code) code = 2
        lines(files)
        dirs.sort().forEach((p, i) => {
          const d = look(path(p))!
          if (!may(d, 4)) return bad(`cannot open directory '${p}': Permission denied`, 2)
          if (all.length > 1) out += `${i || files.length ? '\n' : ''}${p}:\n`
          const kids = [...d.kids]
            .filter(([s]) => s[0] !== '.' || has('a') || has('A'))
            .sort(([a], [b]) => (a < b ? -1 : 1))
          if (has('a')) kids.unshift(['.', d], ['..', look(split(path(p))[0])!])
          if (has('l'))
            out += 'total ' + kids.filter(([, n]) => n.kind !== 'link' && size(n)).length * 4 + '\n'
          lines(kids.map(([s, n]) => row(n, s)))
        })
        break
      }
      case 'mkdir':
        every(
          rest,
          (p) => {
            if (!has('p')) {
              if (look(path(p), false)) throw sys('File exists')
              return add(path(p), node('dir', 0o755))
            }
            let at = ''
            for (const s of path(p).split('/').filter(Boolean)) {
              at += '/' + s
              if (!look(at)) add(at, node('dir', 0o755))
            }
          },
          (p) => `cannot create directory '${p}'`,
        )
        break
      case 'rmdir':
        every(
          rest,
          (p) => {
            const n = look(path(p), false)
            if (!n) throw missing()
            if (n.kind !== 'dir') throw sys('Not a directory')
            if (n.kids.size) throw sys('Directory not empty')
            drop(path(p))
          },
          (p) => `failed to remove '${p}'`,
        )
        break
      case 'rm':
        every(rest, remove, (p) => `cannot remove '${p}'`)
        break
      case 'touch':
        every(
          rest,
          (p) => look(path(p)) ?? write(p, env.cwd, ''),
          (p) => `cannot touch '${p}'`,
        )
        break
      case 'cp':
      case 'mv': {
        const to = rest.pop() ?? ''
        every(
          rest,
          (p) => {
            const n = look(path(p), name === 'cp')
            if (!n) throw missing()
            const goal = target(to, p)
            if (name === 'mv') {
              if (goal === path(p)) return
              const old = look(goal, false)
              if (old) drop(goal)
              n.links++
              add(goal, n)
              drop(path(p))
              if (n.kind === 'dir')
                n.links = 2 + [...n.kids.values()].filter((k) => k.kind === 'dir').length
              return
            }
            if (n.kind === 'dir') {
              if (!has('r')) throw sys(' ')
              return add(goal, clone(n))
            }
            write(goal, '/', read(p, env.cwd))
          },
          (p) => `cannot stat '${p}'`,
        )
        err = err
          .replace(/cannot stat '(.*)':  \n/, "-r not specified; omitting directory '$1'\n")
          .replace(/cannot stat ('.*': Permission)/, 'cannot open $1')
        break
      }
      case 'ln': {
        const [from = '', to = split(from)[1]] = rest,
          goal = look(path(to))?.kind === 'dir' ? target(to, from) : path(to)
        try {
          if (look(goal, false)) {
            if (!has('f')) throw sys('File exists')
            drop(goal)
          }
          if (has('s')) {
            const n = node('link', 0o777)
            n.text = from
            add(goal, n)
          } else {
            const n = look(path(from), false)
            if (!n) {
              bad(`failed to access '${from}': No such file or directory`)
              break
            }
            if (n.kind === 'dir') {
              bad(`${from}: hard link not allowed for directory`)
              break
            }
            add(goal, n)
            n.links++
          }
        } catch (e) {
          bad(`failed to create ${has('s') ? 'symbolic' : 'hard'} link '${to}': ${(e as Error).message}`)
        }
        break
      }
      case 'readlink': {
        const n = look(path(rest[0]), false)
        if (n?.kind === 'link') out = n.text + '\n'
        else code = 1
        break
      }
      case 'chmod': {
        const [how = '', ...files] = rest
        every(
          files,
          (p) => {
            const n = look(path(p))
            if (!n) throw missing()
            if (/^[0-7]{3,4}$/.test(how)) return void (n.mode = parseInt(how, 8))
            for (const part of how.split(',')) {
              const m = part.match(/^([ugoa]*)([-+=])([rwx]*)$/)
              if (!m) throw new Stop(`chmod: invalid mode: ‘${how}’`)
              const bits = [...m[3]].reduce((s, c) => s | { r: 4, w: 2, x: 1 }[c]!, 0)
              for (const [who, s] of [
                ['u', 6],
                ['g', 3],
                ['o', 0],
              ] as [string, number][])
                if (!m[1] || m[1].includes('a') || m[1].includes(who)) {
                  if (m[2] === '=') n.mode &= ~(7 << s)
                  n.mode = m[2] === '-' ? n.mode & ~(bits << s) : n.mode | (bits << s)
                }
            }
          },
          (p) => `cannot access '${p}'`,
        )
        break
      }
      case 'stat':
        every(
          rest,
          (p) => {
            const n = look(path(p), false)
            if (!n) throw missing()
            out +=
              (value.c ?? '%n: %s bytes, mode %a, %h links, inode %i').replace(
                /%([nsahiA])/g,
                (_, k: string) =>
                  String(
                    { n: p, s: size(n), a: n.mode.toString(8), h: n.links, i: n.id, A: letters(n) }[k],
                  ),
              ) + '\n'
          },
          (p) => `cannot statx '${p}'`,
        )
        break
      case 'grep': {
        const [what = '', ...files] = rest,
          rule = regex(what, has('i') ? 'i' : '')
        const names = has('r')
          ? (files.length ? files : ['.']).flatMap((f) =>
              tree(f)
                .filter(([, n]) => n.kind === 'file')
                .map((x) => x[0]),
            )
          : files
        let any = false
        const go = (text: string, label: string) => {
          const hits = rows(text).flatMap((l, i) =>
            rule.test(l) !== has('v') ? [[i + 1, l] as const] : [],
          )
          any ||= hits.length > 0
          const pre = label && !has('h') ? label + ':' : ''
          if (has('q')) return
          if (has('l')) hits.length && lines([label])
          else if (has('c')) lines([pre + hits.length])
          else if (has('o'))
            lines(
              hits.flatMap(([, l]) =>
                (l.match(new RegExp(rule.source, 'g' + rule.flags)) ?? []).map((x) => pre + x),
              ),
            )
          else lines(hits.map(([i, l]) => pre + (has('n') ? i + ':' : '') + l))
        }
        if (names.length)
          every(names, (f) => go(read(f, env.cwd), names.length > 1 || has('r') || has('l') ? f : ''))
        else go(stdin, '')
        code = code ? 2 : any ? 0 : 1
        break
      }
      case 'sort': {
        const k = parseInt(value.k ?? '0'),
          n = has('n') || /n/.test(value.k ?? ''),
          back = has('r') || /r/.test(value.k ?? '') ? -1 : 1
        const key = (l: string) =>
          k ? (value.t ? l.split(value.t) : l.trim().split(/\s+/)).slice(k - 1).join(' ') : l
        const by = (a: string, b: string) => (a < b ? -1 : +(a > b))
        let all = rows(input()).sort((a, b) => {
          const d = n ? (parseFloat(key(a)) || 0) - (parseFloat(key(b)) || 0) : by(key(a), key(b))
          return back * (d || (has('u') ? 0 : by(a, b)))
        })
        if (has('u'))
          all = all.filter(
            (l, i) => !i || (n ? parseFloat(key(l)) !== parseFloat(key(all[i - 1])) : l !== all[i - 1]),
          )
        lines(all)
        break
      }
      case 'uniq': {
        const groups: [string, number][] = []
        rows(input()).forEach((l) =>
          groups.at(-1)?.[0] === l ? groups.at(-1)![1]++ : groups.push([l, 1]),
        )
        lines(
          groups
            .filter((g) => (has('d') ? g[1] > 1 : has('u') ? g[1] === 1 : true))
            .map(([l, n]) => (has('c') ? String(n).padStart(7) + ' ' + l : l)),
        )
        break
      }
      case 'wc': {
        const counts = (s: string) => {
          const all = [
            (s.match(/\n/g) ?? []).length,
            s.split(/\s+/).filter(Boolean).length,
            new TextEncoder().encode(s).length,
          ]
          return ['l', 'w', 'c'].flatMap((f, i) => (has(f) || !flags.size ? [all[i]] : []))
        }
        const found: [number[], string][] = []
        if (rest.length) every(rest, (p) => found.push([counts(read(p, env.cwd)), p]))
        else found.push([counts(stdin), ''])
        if (rest.length > 1)
          found.push([found[0][0].map((_, i) => found.reduce((s, f) => s + f[0][i], 0)), 'total'])
        const w =
          found[0]?.[0].length > 1 || rest.length > 1
            ? Math.max(rest.length ? 1 : 7, ...found.flatMap((f) => f[0]).map((n) => String(n).length))
            : 1
        lines(found.map(([n, p]) => n.map((x) => String(x).padStart(w)).join(' ') + (p ? ' ' + p : '')))
        break
      }
      case 'head':
      case 'tail': {
        const v = value.n ?? '10',
          n = Math.abs(parseInt(v)),
          all = rows(input())
        lines(
          name === 'head'
            ? all.slice(0, v[0] === '-' ? -n : n)
            : v[0] === '+'
              ? all.slice(n - 1)
              : n
                ? all.slice(-n)
                : [],
        )
        break
      }
      case 'cut': {
        const d = value.d ?? '\t',
          pick = (value.f ?? '1').split(',').flatMap((s) => {
            const [a, b = a] = s.split('-')
            return Array.from({ length: (b === '' ? 50 : +b) - +a + 1 }, (_, i) => +a + i)
          })
        lines(
          rows(input()).map((l) =>
            l.includes(d)
              ? pick
                  .map((i) => l.split(d)[i - 1])
                  .filter((x) => x !== undefined)
                  .join(d)
              : l,
          ),
        )
        break
      }
      case 'tr': {
        const from = set(rest[0] ?? ''),
          to = set(rest[1] ?? '')
        const squeeze = (s: string, list: string) =>
          s.replace(/(.|\n)\1+/g, (m) => (list.includes(m[0]) ? m[0] : m))
        if (has('d')) out = [...stdin].filter((c) => !from.includes(c)).join('')
        else {
          out = to
            ? [...stdin].map((c) => (from.includes(c) ? (to[from.indexOf(c)] ?? to.at(-1)) : c)).join('')
            : stdin
          if (has('s')) out = squeeze(out, to || from)
        }
        break
      }
      case 'sed': {
        const [how = '', ...files] = rest,
          all = rows(input(files))
        const m = how.match(/^s(.)(.*?[^\\]|)\1(.*?)\1([gi]*)$/),
          p = how.match(/^(?:(\d+)(?:,(\d+|\$))?|\/(.+)\/)([dp])$/)
        if (m) {
          const rule = regex(m[2], m[4])
          lines(
            all.map((l) =>
              l.replace(
                rule,
                m[3]
                  .replace(/\$/g, '$$$$')
                  .replace(/&/g, '$$&')
                  .replace(/\\(\d)/g, '$$$1'),
              ),
            ),
          )
        } else if (p) {
          const hit = (l: string, i: number) =>
            p[3]
              ? regex(p[3]).test(l)
              : i + 1 >= +p[1] && i + 1 <= (p[2] === '$' ? 1e9 : +(p[2] ?? p[1]))
          lines(
            p[4] === 'd'
              ? all.filter((l, i) => !hit(l, i))
              : has('n')
                ? all.filter(hit)
                : all.flatMap((l, i) => (hit(l, i) ? [l, l] : [l])),
          )
        } else bad(`this small sed doesn’t know “${how}”. Try 's/old/new/'`)
        if (has('i') && !code) {
          write(files[0], env.cwd, out)
          out = ''
        }
        break
      }
      case 'tee':
        out = stdin
        every(rest, (p) => write(p, env.cwd, stdin, has('a')))
        break
      case 'find': {
        const start = rest[0]?.[0] === '-' || !rest.length ? '.' : rest.shift()!
        let found = tree(start)
        if (!found.length) bad(`'${start}': No such file or directory`)
        while (rest.length) {
          const f = rest.shift(),
            v = rest.shift() ?? ''
          if (f === '-name') found = found.filter(([p]) => glob(v).test(split('/' + p)[1]))
          else if (f === '-type') found = found.filter(([, n]) => n.kind[0] === v)
          else if (f === '-links') found = found.filter(([, n]) => n.links === +v)
          else if (f === '-empty') {
            found = found.filter(([, n]) => (n.kind === 'dir' ? !n.kids.size : !n.text))
            if (v) rest.unshift(v)
          } else bad(`this small find doesn’t know ${f}`)
        }
        lines(found.map((x) => x[0]))
        break
      }
      case 'seq': {
        const [a, b] = rest.length > 1 ? [+rest[0], +rest.at(-1)!] : [1, +rest[0]],
          by = rest.length > 2 ? +rest[1] : 1
        for (let i = a, n = 0; (by > 0 ? i <= b : i >= b) && n < 5000; i += by, n++) out += i + '\n'
        break
      }
      case 'xargs': {
        const all = stdin.split(/\s+/).filter(Boolean),
          n = value.I ? 1 : +(value.n ?? 0) || Math.max(1, all.length)
        for (let i = 0; i < all.length; i += n) {
          const some = all.slice(i, i + n)
          const r = program(
            value.I
              ? rest.map((x) => x.replaceAll(value.I, some[0]))
              : [...(rest.length ? rest : ['echo']), ...some],
            env,
            '',
          )
          out += r.out
          err += r.err
          code ||= r.code ? 123 : 0
        }
        break
      }
      case 'basename':
        out =
          split('/' + rest[0])[1].replace(
            rest[1] ? new RegExp(rest[1].replace(/\./g, '\\.') + '$') : '',
            '',
          ) + '\n'
        break
      case 'dirname':
        out = (rest[0].includes('/') ? split(rest[0])[0] : '.') + '\n'
        break
      case 'rev':
        lines(rows(input()).map((l) => [...l].reverse().join('')))
        break
      case 'tac':
        lines(rows(input()).reverse())
        break
      case 'whoami':
        out = 'ann\n'
        break
      case 'export':
        rest.forEach((a) => {
          const [k, ...v] = a.split('=')
          env.exported.add(k)
          if (v.length) env.vars.set(k, v.join('='))
        })
        break
      case 'unset':
        rest.forEach((k) => env.vars.delete(k))
        break
      case 'exit':
        code = +(rest[0] ?? env.code)
        env.over = true
        break
      // The new program takes the place of the shell, so nothing comes after it.
      case 'exec': {
        const r = args.length ? program(args, env, stdin) : { out, err, code }
        env.over = args.length > 0
        return r
      }
      case 'true':
      case ':':
        break
      case 'false':
        code = 1
        break
      case '[':
      case 'test': {
        if (name === '[' && rest.pop() !== ']') return { out, err: '[: missing `]’\n', code: 2 }
        const not = rest[0] === '!' && !!rest.shift(),
          [a = '', op, b = ''] = rest
        const n = rest.length === 2 ? look(path(op)) : undefined
        const yes =
          rest.length === 2
            ? {
                '-f': n?.kind === 'file',
                '-d': n?.kind === 'dir',
                '-e': !!n,
                '-s': !!n && size(n) > 0,
                '-x': !!n && may(n, 1),
                '-r': !!n && may(n, 4),
                '-w': !!n && may(n, 2),
                '-z': !op,
                '-n': !!op,
              }[a]
            : rest.length === 3
              ? {
                  '=': a === b,
                  '!=': a !== b,
                  '-eq': +a === +b,
                  '-ne': +a !== +b,
                  '-gt': +a > +b,
                  '-lt': +a < +b,
                  '-ge': +a >= +b,
                  '-le': +a <= +b,
                }[op]
              : !!a
        code = +(!!yes === not)
        break
      }
      case 'sh':
      case 'bash':
        return child(
          rest[0] === '-c'
            ? rest[1]
            : (() => {
                try {
                  return read(rest[0], env.cwd)
                } catch (e) {
                  return `echo "${name}: ${rest[0]}: ${(e as Error).message}" >&2; exit 127`
                }
              })(),
          env,
          stdin,
          rest.slice(rest[0] === '-c' ? 2 : 1),
        )
      default: {
        if (name.includes('/')) {
          const n = look(path(name))
          if (!n) return { out, err: `${name}: No such file or directory\n`, code: 127 }
          if (n.kind === 'dir') return { out, err: `${name}: Is a directory\n`, code: 126 }
          if (!may(n, 1)) return { out, err: `${name}: Permission denied\n`, code: 126 }
          return child(n.text, env, stdin, args)
        }
        return { out, err: `${name}: command not found\n`, code: 127 }
      }
    }
    return { out, err, code }

    function tree(p: string): [string, Node][] {
      const n = look(path(p), false)
      if (!n) return []
      return [[p, n], ...[...n.kids.keys()].sort().flatMap((k) => tree(p.replace(/\/$/, '') + '/' + k))]
    }
  }
  // A child process only gets the exported variables, and it can't change its parent.
  let depth = 0
  function child(text: string, env: Env, stdin: string, args: string[]): Result {
    if (++depth > 12) throw new Stop('too many programs started each other')
    const vars = new Map([...env.vars].filter(([k]) => env.exported.has(k)))
    args.forEach((a, i) => vars.set(String(i + 1), a))
    vars.set('#', String(args.length))
    const r = list(
      parse(text.replace(/^#!.*\n?/, '')),
      { ...env, over: false, vars, exported: new Set(env.exported) },
      stdin,
    )
    depth--
    return r
  }

  const env: Env = {
    cwd: home,
    vars: new Map([
      ['HOME', home],
      ['USER', 'ann'],
    ]),
    exported: new Set(['HOME', 'USER']),
    code: 0,
  }
  const events: Event[] = []
  try {
    program(['mkdir', '-p', home, '/tmp'], env, '')
    for (const l of before.split('\n').filter(Boolean)) {
      if (l.startsWith('$ ')) list(parse(l.slice(2)), copy(env), '')
      else if (l.endsWith('/')) program(['mkdir', '-p', l], env, '')
      else {
        const i = l.indexOf('='),
          p = l.slice(0, i)
        if (p.includes('/')) program(['mkdir', '-p', split(absolute(p, home))[0]], env, '')
        write(p, home, l.slice(i + 1).replaceAll('\\n', '\n') + (l.length > i + 1 ? '\n' : ''))
      }
    }
    const steps = parse(src),
      several = steps.length > 1
    list(steps, env, '', (s, r) => {
      // Show each command above its output, without comments and only the first line of a block.
      const [top, ...more] = s.source.split('\n')
      const shown = '$ ' + top.replace(/\s+#.*/, '') + (more.length ? ' …' : '')
      if (several) events.push({ out: shown, tone: 'note' })
      if (r.out) events.push({ out: r.out.replace(/\n$/, '').slice(0, 6000) })
      if (r.err) events.push({ out: r.err.replace(/\n$/, ''), tone: 'bad' })
    })
  } catch (e) {
    if (!(e instanceof Stop) && !(e as { sys?: boolean }).sys) throw e
    events.push({ error: { text: 'Shell: ' + (e as Error).message } })
  }
  return events
}
