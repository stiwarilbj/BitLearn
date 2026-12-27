import type { Hands, Result, Tools } from '../shell.ts'
import { hex, sha1 } from './hash.ts'

// A small git for the practice computer. Commits get the same SHA-1 names as in real git, because their
// contents are written the same way, and tests/flow.test.mjs compares what it prints with git 2.43.
export type Tree = Map<string, string>
export type Commit = {
  id: string
  parents: string[]
  tree: Tree
  say: string
  who: string
  mail: string
  at: number
}
type Bisect = { bad?: string; good: string[]; back: string; skipped: string[] }
export type Repo = {
  commits: Map<string, Commit>
  branches: Map<string, string>
  tags: Map<string, { id: string; note?: string }>
  head: { branch: string } | { id: string }
  stage: Tree
  before?: string
  merging?: { id: string; name: string; conflicts: Set<string>; say: string }
  bisect?: Bisect
  remote?: Repo
}
const zero = '0000000'
export const blob = (text: string) => hex(sha1(`blob ${new TextEncoder().encode(text).length}\0`, text))
function treeId(t: Tree): Uint8Array {
  const kids = new Map<string, Tree | string>()
  for (const [p, text] of t) {
    const i = p.indexOf('/')
    if (i < 0) kids.set(p, text)
    else {
      const dir = p.slice(0, i),
        own = (kids.get(dir) as Tree) ?? new Map()
      own.set(p.slice(i + 1), text)
      kids.set(dir, own)
    }
  }
  const key = ([k, v]: [string, Tree | string]) => (typeof v === 'string' ? k : k + '/')
  const parts: (string | Uint8Array)[] = []
  for (const [k, v] of [...kids].sort((a, b) => (key(a) < key(b) ? -1 : 1)))
    if (typeof v === 'string')
      parts.push(`100644 ${k}\0`, sha1(`blob ${new TextEncoder().encode(v).length}\0`, v))
    else parts.push(`40000 ${k}\0`, treeId(v))
  const size = parts.reduce(
    (n, p) => n + (typeof p === 'string' ? new TextEncoder().encode(p).length : p.length),
    0,
  )
  return sha1(`tree ${size}\0`, ...parts)
}
export function commit(r: Repo, c: Omit<Commit, 'id'>): Commit {
  const sign = `${c.who} <${c.mail}> ${c.at} +0000`
  const text = [
    `tree ${hex(treeId(c.tree))}`,
    ...c.parents.map((p) => 'parent ' + p),
    'author ' + sign,
    'committer ' + sign,
    '',
    c.say + '\n',
  ].join('\n')
  const made = { ...c, id: hex(sha1(`commit ${new TextEncoder().encode(text).length}\0`, text)) }
  r.commits.set(made.id, made)
  return made
}
export const fresh = (branch = 'main'): Repo => ({
  commits: new Map(),
  branches: new Map(),
  tags: new Map(),
  head: { branch },
  stage: new Map(),
})
export const headOf = (r: Repo) => ('id' in r.head ? r.head.id : r.branches.get(r.head.branch))
const short = (id: string) => id.slice(0, 7)
const lines = (s: string) => {
  const all = s.split('\n')
  if (all.at(-1) === '') all.pop()
  return all
}

// Which lines two texts have in common, as pairs of line numbers
function pairs(a: string[], b: string[]): [number, number][] {
  let from = 0
  while (from < a.length && from < b.length && a[from] === b[from]) from++
  let end = 0
  while (end < a.length - from && end < b.length - from && a.at(-1 - end) === b.at(-1 - end)) end++
  const x = a.slice(from, a.length - end),
    y = b.slice(from, b.length - end),
    best = Array.from({ length: x.length + 1 }, () => new Uint32Array(y.length + 1))
  for (let i = x.length - 1; i >= 0; i--)
    for (let j = y.length - 1; j >= 0; j--)
      best[i][j] = x[i] === y[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1])
  const out: [number, number][] = Array.from({ length: from }, (_, i) => [i, i])
  for (let i = 0, j = 0; i < x.length && j < y.length;)
    if (x[i] === y[j]) out.push([from + i++, from + j++])
    else if (best[i + 1][j] >= best[i][j + 1]) i++
    else j++
  for (let i = end; i > 0; i--) out.push([a.length - i, b.length - i])
  return out
}
type Change = { a0: number; a1: number; b0: number; b1: number }
function changes(a: string[], b: string[]): Change[] {
  const out: Change[] = []
  let i = 0,
    j = 0
  for (const [x, y] of [...pairs(a, b), [a.length, b.length]]) {
    if (x > i || y > j) out.push({ a0: i, a1: x, b0: j, b1: y })
    i = x + 1
    j = y + 1
  }
  return out
}
export function patch(path: string, was: string | undefined, now: string | undefined): string[] {
  if (was === now) return []
  const a = lines(was ?? ''),
    b = lines(now ?? '')
  const out = [`diff --git a/${path} b/${path}`]
  if (was === undefined) out.push('new file mode 100644')
  if (now === undefined) out.push('deleted file mode 100644')
  out.push(
    `index ${was === undefined ? zero : short(blob(was))}..${now === undefined ? zero : short(blob(now))}${was === undefined || now === undefined ? '' : ' 100644'}`,
  )
  const all = changes(a, b)
  if (!all.length) return out
  out.push(
    `--- ${was === undefined ? '/dev/null' : 'a/' + path}`,
    `+++ ${now === undefined ? '/dev/null' : 'b/' + path}`,
  )
  const groups: Change[][] = []
  for (const c of all) {
    const last = groups.at(-1)?.at(-1)
    if (last && c.a0 - last.a1 <= 6) groups.at(-1)!.push(c)
    else groups.push([c])
  }
  const range = (from: number, n: number) => (n === 1 ? `${from + 1}` : `${n ? from + 1 : from},${n}`)
  for (const g of groups) {
    const a0 = Math.max(0, g[0].a0 - 3),
      a1 = Math.min(a.length, g.at(-1)!.a1 + 3),
      b0 = g[0].b0 - (g[0].a0 - a0),
      b1 = g.at(-1)!.b1 + (a1 - g.at(-1)!.a1)
    const near = a.slice(0, a0).findLast((l) => /^[A-Za-z_$]/.test(l))
    out.push(`@@ -${range(a0, a1 - a0)} +${range(b0, b1 - b0)} @@${near ? ' ' + near : ''}`)
    let at = a0
    for (const c of g) {
      out.push(
        ...a.slice(at, c.a0).map((l) => ' ' + l),
        ...a.slice(c.a0, c.a1).map((l) => '-' + l),
        ...b.slice(c.b0, c.b1).map((l) => '+' + l),
      )
      at = c.a1
    }
    out.push(...a.slice(at, a1).map((l) => ' ' + l))
  }
  return out
}
const both = (a: Tree, b: Tree) => [...new Set([...a.keys(), ...b.keys()])].sort()
export const changed = (a: Tree, b: Tree) => both(a, b).filter((p) => a.get(p) !== b.get(p))
const s = (n: number) => (n === 1 ? '' : 's')
function counts(a: Tree, b: Tree) {
  return changed(a, b).map((p) => {
    const c = changes(lines(a.get(p) ?? ''), lines(b.get(p) ?? ''))
    return {
      p,
      plus: c.reduce((n, x) => n + x.b1 - x.b0, 0),
      minus: c.reduce((n, x) => n + x.a1 - x.a0, 0),
      made: !a.has(p),
      gone: !b.has(p),
    }
  })
}
const sum = (all: ReturnType<typeof counts>) => {
  const plus = all.reduce((n, x) => n + x.plus, 0),
    minus = all.reduce((n, x) => n + x.minus, 0)
  return (
    ` ${all.length} file${s(all.length)} changed` +
    (plus || !minus ? `, ${plus} insertion${s(plus)}(+)` : '') +
    (minus || !plus ? `, ${minus} deletion${s(minus)}(-)` : '')
  )
}
const modes = (all: ReturnType<typeof counts>) =>
  all.flatMap((x) =>
    x.made ? [` create mode 100644 ${x.p}`] : x.gone ? [` delete mode 100644 ${x.p}`] : [],
  )
function stat(a: Tree, b: Tree): string[] {
  const all = counts(a, b)
  if (!all.length) return []
  const wide = Math.max(...all.map((x) => x.p.length)),
    most = Math.max(...all.map((x) => x.plus + x.minus)),
    digits = String(most).length,
    room = Math.min(40, 80 - wide - digits - 6)
  const scale = (n: number) => (most <= room ? n : n ? Math.max(1, Math.round((n * room) / most)) : 0)
  return [
    ...all.map(
      (x) =>
        ` ${x.p.padEnd(wide)} | ${String(x.plus + x.minus).padStart(digits)} ${'+'.repeat(scale(x.plus))}${'-'.repeat(scale(x.minus))}`,
    ),
    sum(all),
  ]
}
export const ancestors = (r: Repo, id: string): Set<string> => {
  const seen = new Set<string>(),
    todo = [id]
  while (todo.length) {
    const x = todo.pop()!
    if (seen.has(x) || !r.commits.has(x)) continue
    seen.add(x)
    todo.push(...r.commits.get(x)!.parents)
  }
  return seen
}
// The youngest commit that both sides have in common
export function base(r: Repo, a: string, b: string) {
  const all = ancestors(r, a),
    shared = [...ancestors(r, b)].filter((x) => all.has(x))
  return shared.find((x) => !shared.some((y) => y !== x && ancestors(r, y).has(x)))
}
// Newest first. Commits of the same second come in the order in which they were found.
function walk(r: Repo, from: string | string[], without: Set<string> = new Set()): Commit[] {
  const out: Commit[] = [],
    seen = new Set([from].flat()),
    line = [...seen].map((id) => r.commits.get(id)!).sort((a, b) => b.at - a.at)
  while (line.length) {
    const c = line.shift()!
    if (without.has(c.id)) continue
    out.push(c)
    for (const p of c.parents) {
      if (seen.has(p) || !r.commits.has(p)) continue
      seen.add(p)
      const n = r.commits.get(p)!,
        i = line.findIndex((x) => x.at < n.at)
      line.splice(i < 0 ? line.length : i, 0, n)
    }
  }
  return out
}
// Two changed versions of one text become one. Where both changed the same lines, a person has to decide.
export function blend(was: string, a: string, b: string, names: [string, string]) {
  const o = lines(was),
    x = lines(a),
    y = lines(b),
    ax = changes(o, x),
    by = changes(o, y),
    out: string[] = []
  let at = 0,
    i = 0,
    j = 0,
    dx = 0,
    dy = 0,
    clash = 0
  while (i < ax.length || j < by.length) {
    const from = Math.min(ax[i]?.a0 ?? Infinity, by[j]?.a0 ?? Infinity)
    out.push(...o.slice(at, from))
    // Changes that touch each other belong together.
    let to = from,
      [i0, j0] = [i, j]
    for (;;) {
      if (i < ax.length && ax[i].a0 <= to && (i0 !== i || ax[i].a0 <= to)) to = Math.max(to, ax[i++].a1)
      else if (j < by.length && by[j].a0 <= to) to = Math.max(to, by[j++].a1)
      else break
    }
    const mine = ax.slice(i0, i),
      theirs = by.slice(j0, j),
      grow = (c: Change[]) => c.reduce((n, k) => n + (k.b1 - k.b0) - (k.a1 - k.a0), 0)
    const left = x.slice(from + dx, to + dx + grow(mine)),
      right = y.slice(from + dy, to + dy + grow(theirs))
    dx += grow(mine)
    dy += grow(theirs)
    if (!theirs.length) out.push(...left)
    else if (!mine.length) out.push(...right)
    else if (left.join('\n') === right.join('\n') && left.length === right.length) out.push(...left)
    else {
      clash++
      let p = 0
      while (p < left.length && p < right.length && left[p] === right[p]) p++
      let q = 0
      while (q < left.length - p && q < right.length - p && left.at(-1 - q) === right.at(-1 - q)) q++
      out.push(
        ...left.slice(0, p),
        `<<<<<<< ${names[0]}`,
        ...left.slice(p, left.length - q),
        '=======',
        ...right.slice(p, right.length - q),
        `>>>>>>> ${names[1]}`,
        ...left.slice(left.length - q),
      )
    }
    at = to
  }
  out.push(...o.slice(at))
  return { text: out.length ? out.join('\n') + '\n' : '', clash }
}
export function join(r: Repo, ours: string, theirs: string, name: string, from = base(r, ours, theirs)) {
  const o = from ? r.commits.get(from)!.tree : new Map<string, string>(),
    a = r.commits.get(ours)!.tree,
    b = r.commits.get(theirs)!.tree,
    tree: Tree = new Map(),
    say: string[] = [],
    conflicts = new Set<string>()
  for (const p of [...new Set([...both(a, b), ...o.keys()])].sort()) {
    const [was, x, y] = [o.get(p), a.get(p), b.get(p)]
    const now = x === y ? x : was === x ? y : was === y ? x : null
    if (now === undefined) continue
    if (now !== null) {
      tree.set(p, now)
      continue
    }
    if (x === undefined || y === undefined) {
      const [gone, kept] = x === undefined ? ['HEAD', name] : [name, 'HEAD']
      say.push(
        `CONFLICT (modify/delete): ${p} deleted in ${gone} and modified in ${kept}.  Version ${kept} of ${p} left in tree.`,
      )
      tree.set(p, (x ?? y)!)
      conflicts.add(p)
      continue
    }
    say.push(`Auto-merging ${p}`)
    const m = blend(was ?? '', x, y, ['HEAD', name])
    tree.set(p, m.text)
    if (m.clash) {
      say.push(`CONFLICT (${was === undefined ? 'add/add' : 'content'}): Merge conflict in ${p}`)
      conflicts.add(p)
    }
  }
  return { tree, say, conflicts }
}
const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const date = (at: number) => {
  const d = new Date(at * 1000),
    p = (n: number) => String(n).padStart(2, '0')
  return `${days[d.getUTCDay()]} ${months[d.getUTCMonth()]} ${d.getUTCDate()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())} ${d.getUTCFullYear()} +0000`
}
class Stop extends Error {
  code: number
  constructor(text: string, code = 128) {
    super(text)
    this.code = code
  }
}
const stop = (text: string, code?: number): never => {
  throw new Stop(text, code)
}
export function find(r: Repo, name: string): string | undefined {
  const m = name.match(/^(.*?)((?:~\d*|\^)*)$/)!,
    word = m[1] || 'HEAD'
  let id =
    word === 'HEAD' || word === '@'
      ? headOf(r)
      : word === 'MERGE_HEAD'
        ? r.merging?.id
        : (r.branches.get(word) ??
          r.tags.get(word)?.id ??
          (word.startsWith('origin/') ? r.remote?.branches.get(word.slice(7)) : undefined) ??
          (/^[\da-f]{4,40}$/.test(word)
            ? [...r.commits.keys()].find((k) => k.startsWith(word))
            : undefined))
  for (const [step] of m[2].matchAll(/~\d*|\^/g))
    for (let n = step[0] === '^' ? 1 : +(step.slice(1) || 1); n > 0 && id; n--)
      id = r.commits.get(id)?.parents[0]
  return id
}
const refs = (r: Repo, id: string) => {
  const out: string[] = [],
    on = 'branch' in r.head ? r.head.branch : ''
  if (headOf(r) === id) out.push(on ? `HEAD -> ${on}` : 'HEAD')
  for (const [k, v] of [...r.tags].sort(([a], [b]) => (a < b ? 1 : -1)))
    if (v.id === id) out.push('tag: ' + k)
  for (const [k, v] of r.branches) if (v === id && k !== on) out.push(k)
  return out.length ? ` (${out.join(', ')})` : ''
}
// The drawing on the left of `git log --graph`
function graph(all: Commit[], show: (c: Commit) => string): string[] {
  const known = new Map(all.map((c) => [c.id, c])),
    wait = new Map<string, number>()
  for (const c of all) for (const p of c.parents) wait.set(p, (wait.get(p) ?? 0) + 1)
  const line = [all[0]],
    out: string[] = []
  let tracks: string[] = [all[0].id]
  while (line.length) {
    const c = line.pop()!,
      at = tracks.indexOf(c.id),
      row = tracks.map((_, i) => (i === at ? '*' : '|'))
    const merge = c.parents.length > 1
    out.push(row.join(' ') + (merge ? '   ' : ' ') + show(c))
    const next = c.parents.filter((p) => known.has(p))
    if (merge) out.push(row.map((x, i) => (i === at ? '|\\' : x)).join(' ') + '  ')
    tracks.splice(at, 1, ...next)
    // Two tracks that wait for the same commit become one.
    for (let i = 1; i < tracks.length; i++)
      if (tracks.indexOf(tracks[i]) < i) {
        out.push(
          tracks
            .map((_, k) => (k === i ? '' : k === i - 1 ? '|/' : '|'))
            .filter(Boolean)
            .join(' ') + '  ',
        )
        tracks.splice(i, 1)
        i--
      }
    for (const p of next) {
      wait.set(p, wait.get(p)! - 1)
      if (!wait.get(p)) line.push(known.get(p)!)
    }
  }
  return out
}
// @commit in a setup and the pipeline use the same people.
export const people = (env: Record<string, string>) => {
  const who = env.GIT_AUTHOR_NAME ?? 'Jonna'
  return { who, mail: env.GIT_AUTHOR_EMAIL ?? who.toLowerCase().replace(/ .*/, '') + '@arven.example' }
}
export function gitTool(
  now: () => number,
  repos = new Map<string, Repo>(),
): Tools & { repos: Map<string, Repo> } {
  const rootOf = (cwd: string) => {
    for (let d = cwd; ; d = d.slice(0, d.lastIndexOf('/'))) {
      if (repos.has(d || '/')) return d || '/'
      if (!d) return
    }
  }
  function run(args: string[], h: Hands): Result {
    const say: string[] = [],
      err: string[] = []
    const env = h.env,
      quiet = args.includes('-q') || args.includes('--quiet')
    const done = (code = 0): Result => ({
      out: say.length ? say.join('\n') + '\n' : '',
      err: err.length ? err.join('\n') + '\n' : '',
      code,
    })
    const [what, ...rest] = args.filter((a) => a !== '--no-pager')
    if (!what || what === '--help') return { out: 'usage: git <command> [<args>]\n', err: '', code: 1 }
    if (what === '--version') return { out: 'git version 2.43.0\n', err: '', code: 0 }
    if (what === 'init') {
      const at = rest.indexOf('-b')
      const had = repos.has(h.cwd)
      if (!had) repos.set(h.cwd, fresh(at >= 0 ? rest[at + 1] : 'main'))
      h.write('.git/HEAD', `ref: refs/heads/${at >= 0 ? rest[at + 1] : 'main'}\n`)
      if (!quiet)
        say.push(
          `${had ? 'Reinitialized existing' : 'Initialized empty'} Git repository in ${h.cwd}/.git/`,
        )
      return done()
    }
    const root = rootOf(h.cwd)
    if (!root)
      return {
        out: '',
        err: 'fatal: not a git repository (or any of the parent directories): .git\n',
        code: 128,
      }
    const r = repos.get(root)!,
      flag = (...f: string[]) => rest.some((a) => f.includes(a)),
      value = (...f: string[]) => {
        const i = rest.findIndex((a) => f.includes(a))
        return i >= 0 ? rest[i + 1] : undefined
      },
      get = (id: string) => r.commits.get(id)!,
      tip = headOf(r),
      treeOf = (id?: string): Tree => (id ? get(id).tree : new Map()),
      need = (name: string, text = `fatal: bad revision '${name}'`) => find(r, name) ?? stop(text),
      // Commands that take commits and files can’t tell what an unknown word was meant to be.
      lost = (name: string) =>
        `fatal: ambiguous argument '${name}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`
    const inside = h.cwd === root ? '' : h.cwd.slice(root.length + (root === '/' ? 0 : 1)) + '/'
    const seen = (): Tree => {
      const all: Tree = new Map()
      for (const [p, f] of h.list(root)) if (!p.startsWith('.git/')) all.set(p, f.text)
      const rules = lines(all.get('.gitignore') ?? '').filter((l) => l && l[0] !== '#')
      if (rules.length)
        for (const p of [...all.keys()])
          if (!r.stage.has(p) && rules.some((g) => ignored(g, p))) all.delete(p)
      return all
    }
    const lay = (tree: Tree) => {
      // Files nobody has asked git to look after stay where they are.
      for (const p of r.stage.keys()) if (!tree.has(p)) h.remove(root + '/' + p)
      const had = seen()
      for (const [p, text] of tree) if (had.get(p) !== text) h.write(root + '/' + p, text)
      r.stage = new Map(tree)
    }
    const move = (id: string) => {
      if ('branch' in r.head) r.branches.set(r.head.branch, id)
      else r.head = { id }
    }
    const make = (text: string, parents: string[], tree: Tree, by?: Commit) => {
      const own = people(env)
      const c = commit(r, {
        parents,
        tree: new Map(tree),
        say: text,
        who: by?.who ?? own.who,
        mail: by?.mail ?? own.mail,
        at: Number(env.GIT_AUTHOR_DATE?.split(' ')[0]) || Math.floor(now() / 1000),
      })
      move(c.id)
      return c
    }
    const where = () => ('branch' in r.head ? r.head.branch : 'detached HEAD')
    const report = (c: Commit, dated = false) => {
      const all = counts(treeOf(c.parents[0]), c.tree)
      if (quiet) return
      say.push(
        `[${where()}${c.parents.length ? '' : ' (root-commit)'} ${short(c.id)}] ${c.say.split('\n')[0]}`,
      )
      if (dated) say.push(' Date: ' + date(c.at))
      if (c.parents.length > 1) return
      if (all.length) say.push(sum(all), ...modes(all))
    }
    const loose = (work: Tree) => {
      const all = [...work.keys()].filter((p) => !r.stage.has(p)),
        out: string[] = []
      for (const p of all) {
        const parts = p.split('/')
        let name = p
        for (let i = 1; i < parts.length; i++) {
          const dir = parts.slice(0, i).join('/') + '/'
          if (![...r.stage.keys()].some((k) => k.startsWith(dir))) {
            name = dir
            break
          }
        }
        if (!out.includes(name)) out.push(name)
      }
      return out.sort()
    }
    const status = (failed = false) => {
      const work = seen(),
        old = treeOf(tip),
        fresh = loose(work),
        torn = r.merging?.conflicts ?? new Set<string>()
      const ready = changed(old, r.stage).filter((p) => !torn.has(p)),
        open = [...r.stage.keys()].filter((p) => !torn.has(p) && work.get(p) !== r.stage.get(p)).sort()
      if (flag('-s', '--short', '--porcelain')) {
        const names = [...new Set([...ready, ...open, ...torn])].sort()
        for (const p of names)
          say.push(
            torn.has(p)
              ? `UU ${p}`
              : `${ready.includes(p) ? (!old.has(p) ? 'A' : !r.stage.has(p) ? 'D' : 'M') : ' '}${open.includes(p) ? (work.has(p) ? 'M' : 'D') : ' '} ${p}`,
          )
        say.push(...fresh.map((p) => '?? ' + p))
        return
      }
      say.push(
        'branch' in r.head ? `On branch ${r.head.branch}` : `HEAD detached at ${short(r.head.id)}`,
      )
      if (r.merging)
        if (torn.size)
          say.push(
            'You have unmerged paths.',
            '  (fix conflicts and run "git commit")',
            '  (use "git merge --abort" to abort the merge)',
            '',
          )
        else
          say.push(
            'All conflicts fixed but you are still merging.',
            '  (use "git commit" to conclude merge)',
            '',
          )
      if (r.bisect)
        say.push(
          `You are currently bisecting, started from branch '${r.bisect.back}'.`,
          '  (use "git bisect reset" to get back to the original branch)',
          '',
        )
      if (!tip) say.push('', failed ? 'Initial commit' : 'No commits yet', '')
      const word = (p: string, a: Tree, b: Tree) =>
        !a.has(p) ? 'new file:   ' : !b.has(p) ? 'deleted:    ' : 'modified:   '
      if (ready.length) {
        say.push('Changes to be committed:')
        if (!r.merging)
          say.push(
            tip
              ? '  (use "git restore --staged <file>..." to unstage)'
              : '  (use "git rm --cached <file>..." to unstage)',
          )
        say.push(...ready.map((p) => `\t${word(p, old, r.stage)}${p}`), '')
      }
      if (torn.size)
        say.push(
          'Unmerged paths:',
          '  (use "git add <file>..." to mark resolution)',
          ...[...torn].map((p) => `\tboth modified:   ${p}`),
          '',
        )
      if (open.length) {
        const gone = open.some((p) => !work.has(p))
        say.push(
          'Changes not staged for commit:',
          `  (use "git add${gone ? '/rm' : ''} <file>..." to update what will be committed)`,
          '  (use "git restore <file>..." to discard changes in working directory)',
          ...open.map((p) => `\t${word(p, r.stage, work)}${p}`),
          '',
        )
      }
      if (fresh.length)
        say.push(
          'Untracked files:',
          '  (use "git add <file>..." to include in what will be committed)',
          ...fresh.map((p) => '\t' + p),
          '',
        )
      if (!ready.length)
        if (open.length || torn.size)
          say.push('no changes added to commit (use "git add" and/or "git commit -a")')
        else if (fresh.length)
          say.push('nothing added to commit but untracked files present (use "git add" to track)')
        else if (!r.merging)
          say.push(
            tip
              ? 'nothing to commit, working tree clean'
              : 'nothing to commit (create/copy files and use "git add" to track)',
          )
    }
    const dirty = (to: Tree) => {
      const work = seen(),
        old = treeOf(headOf(r))
      return changed(old, to).filter((p) => (work.has(p) || old.has(p)) && work.get(p) !== old.get(p))
    }
    const go = (id: string, head: Repo['head'], onto: string) => {
      const to = treeOf(id),
        lost = dirty(to)
      if (lost.length)
        stop(
          `error: Your local changes to the following files would be overwritten by checkout:\n${lost.map((p) => '\t' + p).join('\n')}\nPlease commit your changes or stash them before you switch branches.\nAborting`,
          1,
        )
      const kept = seen(),
        old = treeOf(headOf(r))
      if ('id' in r.head && r.head.id !== id && !quiet)
        err.push(`Previous HEAD position was ${short(r.head.id)} ${get(r.head.id).say.split('\n')[0]}`)
      r.before = 'branch' in r.head ? r.head.branch : r.head.id
      const mine = [...kept].filter(([p, t]) => old.has(p) && old.get(p) !== t)
      lay(to)
      for (const [p, t] of mine) h.write(root + '/' + p, t)
      r.head = head
      if (onto && !quiet) err.push(onto)
    }
    const log = (c: Commit) => {
      if (flag('--oneline'))
        return say.push(
          `${short(c.id)}${flag('--decorate') ? refs(r, c.id) : ''} ${c.say.split('\n')[0]}`,
        )
      if (say.length) say.push('')
      full(c)
    }
    const full = (c: Commit) => {
      say.push('commit ' + c.id + (flag('--decorate') ? refs(r, c.id) : ''))
      if (c.parents.length > 1) say.push('Merge: ' + c.parents.map(short).join(' '))
      say.push(
        `Author: ${c.who} <${c.mail}>`,
        `Date:   ${date(c.at)}`,
        '',
        ...c.say.split('\n').map((l) => '    ' + l),
      )
    }
    const plain = (skip: string[] = []) =>
      rest.filter((a, i) => a[0] !== '-' && !skip.includes(rest[i - 1]))
    const range = (name: string): { from?: string; to: string } => {
      const m = name.match(/^(.*?)(\.{2,3})(.*)$/)
      if (!m) return { to: need(name, lost(name)) }
      const a = need(m[1] || 'HEAD', lost(name)),
        b = need(m[3] || 'HEAD', lost(name))
      return { from: m[2] === '...' ? base(r, a, b) : a, to: b }
    }
    const search = () => {
      const { good, bad, skipped } = r.bisect!
      if (!bad)
        return void say.push(
          good.length
            ? 'status: waiting for bad commit, 1 good commit known'
            : 'status: waiting for both good and bad commits',
        )
      if (!good.length) return void say.push('status: waiting for good commit(s), bad commit known')
      const known = new Set(good.flatMap((g) => [...ancestors(r, g)])),
        left = walk(r, bad, known)
      if (left.length === 1) {
        say.push(`${bad} is the first bad commit`)
        full(get(bad))
        say.push('', ...stat(treeOf(get(bad).parents[0]), get(bad).tree))
        return true
      }
      // The commit that cuts the rest in half
      const inner = left
          .map((c) => ({ c, n: left.filter((x) => ancestors(r, c.id).has(x.id)).length }))
          .filter((x) => !skipped.includes(x.c.id))
          .reverse(),
        worth = (n: number) => Math.min(n, left.length - n),
        best =
          inner.find((x) => x.n > 1 && Math.abs(2 * x.n - left.length) < 2) ??
          inner.reduce((a, b) => (worth(b.n) > worth(a.n) ? b : a))
      const rest = left.length - best.n - 1,
        log2 = Math.floor(Math.log2(left.length)),
        steps = left.length < 3 ? 0 : 2 ** log2 < 3 * (left.length - 2 ** log2) ? log2 : log2 - 1
      say.push(
        `Bisecting: ${rest} revision${s(rest)} left to test after this (roughly ${steps} step${s(steps)})`,
      )
      const q = err.length
      go(best.c.id, { id: best.c.id }, '')
      err.length = q
      say.push(`[${best.c.id}] ${best.c.say.split('\n')[0]}`)
      return false
    }
    switch (what) {
      case 'config':
        return done()
      case 'status':
        status()
        return done()
      case 'add': {
        const work = seen(),
          all = flag('-A', '--all') || rest.includes('.')
        for (const a of all ? [''] : plain()) {
          const p = inside + a.replace(/^\.\//, '').replace(/\/$/, '')
          const hit = [...new Set([...work.keys(), ...r.stage.keys()])].filter(
            (k) => !a || k === p || k.startsWith(p + '/'),
          )
          if (!hit.length && a) stop(`fatal: pathspec '${a}' did not match any files`)
          for (const k of hit) {
            if (work.has(k)) r.stage.set(k, work.get(k)!)
            else r.stage.delete(k)
            r.merging?.conflicts.delete(k)
          }
        }
        return done()
      }
      case 'commit': {
        const m = rest.findIndex((a) => /^-[a-z]*m$/.test(a) || a === '--message'),
          words = rest.filter((_, i) => i !== m + 1 || m < 0)
        if (words.some((a) => /^-[a-z]*a[a-z]*$/.test(a) || a === '--all')) {
          const work = seen()
          for (const p of [...r.stage.keys()])
            if (work.has(p)) r.stage.set(p, work.get(p)!)
            else r.stage.delete(p)
          if (r.merging) r.merging.conflicts.clear()
        }
        const hush = words.some((a) => /^-[a-z]*q/.test(a))
        if (r.merging?.conflicts.size)
          stop(
            `error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.`,
          )
        const text = m >= 0 ? rest[m + 1] : r.merging?.say
        const amend = flag('--amend')
        if (!r.merging && !amend && !changed(treeOf(tip), r.stage).length && !flag('--allow-empty')) {
          status(true)
          return done(1)
        }
        if (text === undefined && !amend)
          stop('error: This practice git has no editor. Write the message behind -m.', 1)
        const last = amend ? get(tip!) : undefined
        const c = make(
          text ?? last!.say,
          last ? last.parents : [...(tip ? [tip] : []), ...(r.merging ? [r.merging.id] : [])],
          r.stage,
        )
        r.merging = undefined
        if (!hush) report(c, amend)
        return done()
      }
      case 'log': {
        if (!tip) stop(`fatal: your current branch '${where()}' does not have any commits yet`)
        const n = +(
            value('-n', '--max-count') ??
            rest.map((a) => a.match(/^-(?:n|-max-count=)?(\d+)$/)?.[1]).find(Boolean) ??
            Infinity
          ),
          { from, to } = range(plain(['-n', '--max-count', '-S'])[0] ?? 'HEAD')
        const all = walk(
          r,
          flag('--all') ? [to, ...r.branches.values(), ...[...r.tags.values()].map((t) => t.id)] : to,
          from ? ancestors(r, from) : new Set(),
        )
        if (flag('--graph') && all.length) {
          const one = (c: Commit) =>
            `${short(c.id)}${flag('--decorate') ? refs(r, c.id) : ''} ${c.say.split('\n')[0]}`
          say.push(...graph(all, one))
        } else {
          // With -S, only the commits that changed how often a text occurs
          const word = rest
              .map((a, i) => (a === '-S' ? rest[i + 1] : a.startsWith('-S') ? a.slice(2) : ''))
              .find(Boolean),
            often = (t: Tree, p: string) => (t.get(p) ?? '').split(word!).length
          const some = !word
            ? all
            : all.filter((c) => {
                const a = treeOf(c.parents[0])
                return (
                  c.parents.length < 2 &&
                  changed(a, c.tree).some((p) => often(a, p) !== often(c.tree, p))
                )
              })
          for (const c of some.slice(0, n)) {
            log(c)
            if (flag('-p', '--patch') && c.parents.length < 2) {
              const a = treeOf(c.parents[0])
              if (!flag('--oneline')) say.push('')
              say.push(...changed(a, c.tree).flatMap((p) => patch(p, a.get(p), c.tree.get(p))))
            }
          }
        }
        return done()
      }
      case 'grep': {
        const [word, name] = plain(),
          tree = name ? treeOf(need(name, lost(name))) : seen(),
          found = [...tree].flatMap(([p, t]) =>
            lines(t).flatMap((l, i) =>
              l.includes(word)
                ? [(name ? name + ':' : '') + p + ':' + (flag('-n') ? i + 1 + ':' : '') + l]
                : [],
            ),
          )
        say.push(...found.sort((a, b) => (a.split(':')[0] < b.split(':')[0] ? -1 : 0)))
        return done(found.length ? 0 : 1)
      }
      case 'show': {
        // One file as it was at some point: git show HEAD~1:prices.py
        const [, at, file] = plain()[0]?.match(/^([^:]*):(.+)$/) ?? []
        if (file) {
          const tree = treeOf(need(at || 'HEAD', `fatal: invalid object name '${at}'.`))
          say.push(
            ...lines(
              tree.get(file) ??
                stop(
                  seen().has(file)
                    ? `fatal: path '${file}' exists on disk, but not in '${at}'`
                    : `fatal: path '${file}' does not exist in '${at}'`,
                ),
            ),
          )
          return done()
        }
        const c = get(need(plain()[0] ?? 'HEAD', lost(plain()[0]))),
          a = treeOf(c.parents[0])
        full(c)
        if (flag('--stat')) say.push('', ...stat(a, c.tree))
        else if (c.parents.length < 2)
          say.push('', ...changed(a, c.tree).flatMap((p) => patch(p, a.get(p), c.tree.get(p))))
        return done()
      }
      case 'diff': {
        const cut = rest.indexOf('--'),
          names = (cut < 0 ? rest : rest.slice(0, cut)).filter((x) => x[0] !== '-'),
          known = names.filter((x) => x.includes('..') || find(r, x)),
          only = [...names.filter((x) => !known.includes(x)), ...(cut < 0 ? [] : rest.slice(cut + 1))]
        for (const x of cut < 0 ? names : [])
          if (
            !known.includes(x) &&
            ![...seen().keys(), ...r.stage.keys()].some(
              (f) => f === x || f.startsWith(x.replace(/\/$/, '') + '/'),
            )
          )
            stop(lost(x))
        let a: Tree, b: Tree
        if (known.length === 2) [a, b] = known.map((x) => treeOf(need(x))) as [Tree, Tree]
        else if (known[0]?.includes('..')) {
          const { from, to } = range(known[0])
          ;[a, b] = [treeOf(from), treeOf(to)]
        } else {
          const work = seen()
          a = known.length
            ? treeOf(need(known[0]))
            : flag('--staged', '--cached')
              ? treeOf(tip)
              : r.stage
          b = flag('--staged', '--cached')
            ? r.stage
            : new Map([...work].filter(([p]) => r.stage.has(p) || a.has(p)))
        }
        const list = changed(a, b).filter(
          (p) => !only.length || only.some((o) => p === o || p.startsWith(o.replace(/\/$/, '') + '/')),
        )
        const pick = (t: Tree) => new Map([...t].filter(([p]) => list.includes(p)))
        if (flag('--quiet', '--exit-code') && !flag('--name-only', '--stat'))
          return done(list.length ? 1 : 0)
        if (flag('--name-only')) say.push(...list)
        else if (flag('--stat')) say.push(...stat(pick(a), pick(b)))
        else say.push(...list.flatMap((p) => patch(p, a.get(p), b.get(p))))
        return done()
      }
      case 'branch': {
        if (flag('-d', '-D')) {
          for (const b of plain()) {
            const id = r.branches.get(b) ?? stop(`error: branch '${b}' not found.`, 1)
            if (b === where()) stop(`error: Cannot delete branch '${b}' checked out at '${root}'`, 1)
            r.branches.delete(b)
            say.push(`Deleted branch ${b} (was ${short(id)}).`)
          }
          return done()
        }
        if (flag('--show-current')) {
          if ('branch' in r.head) say.push(r.head.branch)
          return done()
        }
        const [name, at = 'HEAD'] = plain()
        if (name) {
          if (r.branches.has(name)) stop(`fatal: a branch named '${name}' already exists`)
          r.branches.set(name, need(at, `fatal: not a valid object name: '${at}'`))
          return done()
        }
        const wide = Math.max(...[...r.branches.keys()].map((b) => b.length))
        for (const [b, id] of [...r.branches].sort(([a], [c]) => (a < c ? -1 : 1)))
          say.push(
            `${b === where() ? '*' : ' '} ${flag('-v') ? `${b.padEnd(wide)} ${short(id)} ${get(id).say.split('\n')[0]}` : b}`,
          )
        return done()
      }
      case 'switch':
      case 'checkout': {
        const fresh = rest.findIndex((a) => /^-q?[cb]$/.test(a) || a === '--create'),
          hush = rest.some((a) => /^-q/.test(a))
        if (what === 'checkout' && rest.includes('--')) {
          for (const p of rest.slice(rest.indexOf('--') + 1))
            h.write(
              root + '/' + inside + p,
              r.stage.get(inside + p) ??
                stop(`error: pathspec '${p}' did not match any file(s) known to git`, 1),
            )
          return done()
        }
        if (fresh >= 0) {
          const name = rest[fresh + 1]
          if (r.branches.has(name)) stop(`fatal: a branch named '${name}' already exists`)
          const id = rest[fresh + 2]
            ? need(rest[fresh + 2], `fatal: invalid reference: ${rest[fresh + 2]}`)
            : tip
          if (id && id !== tip) go(id, { branch: name }, '')
          r.before = where()
          r.head = { branch: name }
          if (id) r.branches.set(name, id)
          if (!hush) err.push(`Switched to a new branch '${name}'`)
          return done()
        }
        let name =
          plain()[0] ??
          (rest.includes('-') ? (r.before ?? 'HEAD') : stop('fatal: missing branch or commit argument'))
        if (r.branches.has(name)) {
          if (name === where()) {
            if (!hush) err.push(`Already on '${name}'`)
            return done()
          }
          go(r.branches.get(name)!, { branch: name }, hush ? '' : `Switched to branch '${name}'`)
          return done()
        }
        const id = find(r, name)
        if (!id)
          return stop(
            what === 'switch'
              ? `fatal: invalid reference: ${name}`
              : `error: pathspec '${name}' did not match any file(s) known to git`,
            what === 'switch' ? 128 : 1,
          )
        if (what === 'switch' && !flag('--detach'))
          stop(
            `fatal: a branch is expected, got commit '${name}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.`,
          )
        go(id, { id }, '')
        if (!hush) {
          if (what === 'checkout') err.push(...detached(name))
          err.push(`HEAD is now at ${short(id)} ${get(id).say.split('\n')[0]}`)
        }
        return done()
      }
      case 'merge': {
        if (flag('--abort')) {
          if (!r.merging) stop('fatal: There is no merge to abort (MERGE_HEAD missing).')
          r.merging = undefined
          lay(treeOf(tip))
          return done()
        }
        const name = plain(['-m'])[0],
          id = find(r, name)
        if (!id) return stop(`merge: ${name} - not something we can merge`, 1)
        if (ancestors(r, tip!).has(id)) {
          say.push('Already up to date.')
          return done()
        }
        const lost = dirty(treeOf(id))
        if (lost.length)
          stop(
            `error: Your local changes to the following files would be overwritten by merge:\n${lost.map((p) => '\t' + p).join('\n')}\nPlease commit your changes or stash them before you merge.\nAborting`,
            1,
          )
        const old = treeOf(tip)
        if (flag('--squash')) {
          const m = join(r, tip!, id, name)
          lay(m.tree)
          say.push(...m.say, 'Squash commit -- not updating HEAD')
          if (!m.conflicts.size)
            say.push('Automatic merge went well; stopped before committing as requested')
          return done(m.conflicts.size ? 1 : 0)
        }
        if (ancestors(r, id).has(tip!) && !flag('--no-ff')) {
          if (!quiet)
            say.push(
              `Updating ${short(tip!)}..${short(id)}`,
              'Fast-forward',
              ...stat(old, treeOf(id)),
              ...modes(counts(old, treeOf(id))),
            )
          lay(treeOf(id))
          move(id)
          return done()
        }
        const m = join(r, tip!, id, name),
          text = value('-m') ?? `Merge branch '${name}'${where() === 'main' ? '' : ` into ${where()}`}`
        if (m.conflicts.size) {
          const own = r.stage
          lay(m.tree)
          for (const p of m.conflicts) r.stage.set(p, own.get(p) ?? '')
          r.merging = { id, name, conflicts: m.conflicts, say: text }
          say.push(...m.say, 'Automatic merge failed; fix conflicts and then commit the result.')
          return done(1)
        }
        lay(m.tree)
        const c = make(text, [tip!, id], m.tree)
        if (!quiet)
          say.push(
            ...m.say,
            "Merge made by the 'ort' strategy.",
            ...stat(old, c.tree),
            ...modes(counts(old, c.tree)),
          )
        return done()
      }
      case 'revert':
      case 'cherry-pick': {
        const name = plain(['-m'])[0],
          id = need(name),
          c = get(id),
          parent = c.parents[0]
        if (c.parents.length > 1 && !value('-m'))
          stop(`error: commit ${id} is a merge but no -m option was given.\nfatal: ${what} failed`)
        // The first commit has nothing before it. For Git, that’s an empty folder.
        if (!parent) r.commits.set('-', { ...c, id: '-', parents: [], tree: new Map() })
        const m =
          what === 'revert'
            ? join(r, tip!, parent ?? '-', `parent of ${short(id)} (${c.say.split('\n')[0]})`, id)
            : join(r, tip!, id, `${short(id)} (${c.say.split('\n')[0]})`, parent ?? '-')
        r.commits.delete('-')
        const text =
          what === 'revert' ? `Revert "${c.say.split('\n')[0]}"\n\nThis reverts commit ${id}.` : c.say
        lay(m.tree)
        if (m.conflicts.size) {
          r.merging = { id, name, conflicts: m.conflicts, say: text }
          say.push(...m.say)
          err.push(
            `error: could not ${what === 'revert' ? 'revert' : 'apply'} ${short(id)}... ${c.say.split('\n')[0]}`,
          )
          return done(1)
        }
        say.push(...m.say)
        report(make(text, [tip!], m.tree, what === 'revert' ? undefined : c), true)
        return done()
      }
      case 'tag': {
        if (flag('-d')) {
          for (const t of plain()) {
            const had = r.tags.get(t) ?? stop(`error: tag '${t}' not found.`, 1)
            r.tags.delete(t)
            say.push(`Deleted tag '${t}' (was ${short(had.id)})`)
          }
          return done()
        }
        const [name, at = 'HEAD'] = plain(['-m'])
        if (!name) {
          say.push(...[...r.tags.keys()].sort())
          return done()
        }
        if (r.tags.has(name) && !flag('-f')) stop(`fatal: tag '${name}' already exists`)
        const was = r.tags.get(name)?.id
        r.tags.set(name, { id: need(at), note: value('-m') })
        if (was && was !== need(at)) say.push(`Updated tag '${name}' (was ${short(was)})`)
        return done()
      }
      case 'describe': {
        const all = ancestors(r, need(plain()[0] ?? 'HEAD', lost(plain()[0]))),
          any = flag('--tags')
        const marks = [...r.tags].filter(([, t]) => all.has(t.id) && (any || t.note !== undefined))
        if (!marks.length)
          stop(`fatal: No ${any ? 'names' : 'annotated tags'} found, cannot describe anything.`)
        const far = marks.map(([k, t]) => ({ k, note: !!t.note, n: all.size - ancestors(r, t.id).size }))
        far.sort((a, b) => a.n - b.n || +b.note - +a.note)
        const { k, n } = far[0]
        say.push(n && !flag('--abbrev=0') ? `${k}-${n}-g${short(find(r, plain()[0] ?? 'HEAD')!)}` : k)
        return done()
      }
      case 'rev-parse': {
        for (const a of plain()) say.push(flag('--short') ? short(need(a)) : need(a))
        if (flag('--abbrev-ref')) say.splice(0, say.length, where())
        return done()
      }
      case 'restore': {
        if (flag('--staged'))
          for (const p of plain())
            treeOf(tip).has(inside + p)
              ? r.stage.set(inside + p, treeOf(tip).get(inside + p)!)
              : r.stage.delete(inside + p)
        else
          for (const p of plain()) {
            const hit = [...r.stage].filter(
              ([k]) =>
                p === '.' || k === inside + p || k.startsWith(inside + p.replace(/\/$/, '') + '/'),
            )
            if (!hit.length) stop(`error: pathspec '${p}' did not match any file(s) known to git`, 1)
            for (const [k, text] of hit) h.write(root + '/' + k, text)
          }
        return done()
      }
      case 'rm': {
        for (const p of plain()) {
          if (!r.stage.delete(inside + p)) stop(`fatal: pathspec '${p}' did not match any files`)
          if (!flag('--cached')) h.remove(root + '/' + inside + p)
          say.push(`rm '${inside + p}'`)
        }
        return done()
      }
      case 'reset': {
        const id = need(plain()[0] ?? 'HEAD', lost(plain()[0]))
        r.merging = undefined
        if (flag('--hard')) {
          lay(treeOf(id))
          if (!quiet) say.push(`HEAD is now at ${short(id)} ${get(id).say.split('\n')[0]}`)
        } else if (!flag('--soft')) r.stage = new Map(treeOf(id))
        move(id)
        return done()
      }
      case 'bisect': {
        const [sub, ...more] = rest
        if (sub === 'start') {
          r.bisect = { good: [], back: where(), skipped: [] }
          // As in real Git, whatever follows an unknown option counts as a path
          const cut = more.findIndex((x) => x[0] === '-'),
            [bad, ...good] = (cut < 0 ? more : more.slice(0, cut)).map((x) => need(x))
          if (bad && good.includes(bad)) {
            r.bisect = undefined
            return { out: '', err: `${bad} was both good and bad\n`, code: 1 }
          }
          if (good.some((g) => !ancestors(r, bad).has(g))) {
            r.bisect = undefined
            return stop(
              'Some good revs are not ancestors of the bad rev.\ngit bisect cannot work properly in this case.\nMaybe you mistook good and bad revs?',
              1,
            )
          }
          r.bisect.bad = bad
          r.bisect.good = good
          search()
          return done()
        }
        if (sub === 'reset') {
          if (more[0]?.[0] === '-') return stop(`error: '${more[0]}' is not a valid commit`, 1)
          if (!r.bisect) return { out: 'We are not bisecting.\n', err: '', code: 0 }
          const { back } = r.bisect
          r.bisect = undefined
          go(r.branches.get(back)!, { branch: back }, `Switched to branch '${back}'`)
          return done()
        }
        if (!r.bisect) stop('You need to start by "git bisect start"', 1)
        if (sub === 'good' || sub === 'bad' || sub === 'skip') {
          const id = more[0] ? need(more[0]) : tip!
          if (sub === 'good') r.bisect!.good.push(id)
          else if (sub === 'bad') r.bisect!.bad = id
          else r.bisect!.skipped.push(id)
          search()
          return done()
        }
        if (sub === 'run') {
          for (let n = 0; n < 40; n++) {
            say.push('running ' + more.map((x) => `'${x}'`).join(' '))
            const q = h.shell(more.map((x) => (/^[\w./=-]+$/.test(x) ? x : `'${x}'`)).join(' '))
            if (q.out) say.push(q.out.replace(/\n$/, ''))
            if (q.err) say.push(q.err.replace(/\n$/, ''))
            if (q.code > 127)
              stop(
                `error: bisect run failed: exit code ${q.code} from ${more.map((x) => `'${x}'`).join(' ')} is < 0 or >= 128`,
                1,
              )
            const at = headOf(r)!
            if (q.code === 125) r.bisect!.skipped.push(at)
            else if (q.code) r.bisect!.bad = at
            else r.bisect!.good.push(at)
            if (search()) {
              say.push('bisect found first bad commit')
              break
            }
          }
          return done()
        }
        return stop('usage: git bisect [start|good|bad|skip|run|reset]', 1)
      }
      case 'fetch':
      case 'push':
      case 'pull': {
        if (!r.remote)
          return stop(
            what === 'push'
              ? 'fatal: No configured push destination.'
              : 'fatal: No remote repository specified.',
          )
        const there = r.remote,
          name = plain()[1] ?? where()
        if (what !== 'push') {
          for (const [k, c] of there.commits) r.commits.set(k, c)
          for (const [k, t] of there.tags) if (!r.tags.has(k)) r.tags.set(k, t)
          if (what === 'fetch') return done()
          return run(['merge', 'origin/' + name], h)
        }
        const tags = flag('--tags') ? [...r.tags.keys()] : r.tags.has(name) ? [name] : []
        for (const [k, c] of r.commits) there.commits.set(k, c)
        err.push('To https://git.arven.example/lift.git')
        for (const t of tags) {
          there.tags.set(t, r.tags.get(t)!)
          err.push(` * [new tag]         ${t} -> ${t}`)
        }
        if (r.branches.has(name)) {
          const was = there.branches.get(name)
          if (
            was &&
            was !== tip &&
            !ancestors(r, r.branches.get(name)!).has(was) &&
            !flag('--force', '-f')
          ) {
            err.push(
              ` ! [rejected]        ${name} -> ${name} (fetch first)`,
              `error: failed to push some refs to 'https://git.arven.example/lift.git'`,
            )
            return done(1)
          }
          const id = r.branches.get(name)!
          if (was === id) return { out: '', err: 'Everything up-to-date\n', code: 0 }
          there.branches.set(name, id)
          err.push(
            was
              ? `   ${short(was)}..${short(id)}  ${name} -> ${name}`
              : ` * [new branch]      ${name} -> ${name}`,
          )
        }
        return done()
      }
      default:
        return { out: '', err: `git: '${what}' is not a git command. See 'git --help'.\n`, code: 1 }
    }
  }
  return {
    repos,
    names: ['git'],
    run(_, args, h) {
      try {
        return run(args, h)
      } catch (e) {
        if (!(e instanceof Stop)) throw e
        return { out: '', err: e.message + '\n', code: e.code }
      }
    },
  }
}
const ignored = (rule: string, path: string) => {
  const dir = rule.endsWith('/'),
    name = rule.replace(/^\/|\/$/g, ''),
    like = new RegExp('^' + name.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*') + '$'),
    parts = path.split('/')
  return parts.some(
    (p, i) =>
      (like.test(p) || like.test(parts.slice(0, i + 1).join('/'))) && (!dir || i < parts.length - 1),
  )
}
const detached = (name: string) => [
  `Note: switching to '${name}'.`,
  '',
  "You are in 'detached HEAD' state. You can look around, make experimental",
  'changes and commit them, and you can discard any commits you make in this',
  'state without impacting any branches by switching back to a branch.',
  '',
  'If you want to create a new branch to retain commits you create, you may',
  'do so (now or later) by using -c with the switch command. Example:',
  '',
  '  git switch -c <new-branch-name>',
  '',
  'Or undo this operation with:',
  '',
  '  git switch -',
  '',
  'Turn off this advice by setting config variable advice.detachedHead to false',
  '',
]
