import { hex, sha1 } from './hash.ts'

// What a small git knows: commits, branches and everything else in a repository, and how to compare and
// join texts. Commits get the same SHA-1 names as in real git, because their contents are written the same
// way, and tests/flow.test.mjs and tests/git.test.mjs compare what it prints with git 2.43.
export type Tree = Map<string, string>
export type Commit = {
  id: string
  parents: string[]
  tree: Tree
  say: string
  who: string
  mail: string
  at: number
  // Who put it here, if that was somebody else or at another time: after a rebase, an amend or a cherry-pick
  by?: { who: string; mail: string; at: number }
  // A stash has a message without an end of line.
  open?: boolean
}
type Bisect = { bad?: string; good: string[]; back: string; skipped: string[] }
// What is going on when a merge, a cherry-pick or a rebase has stopped and waits for a person
export type Halt = {
  id: string
  name: string
  conflicts: Set<string>
  say: string
  kind?: 'merge' | 'cherry-pick' | 'revert' | 'rebase' | 'stash'
  // Every file that both sides changed, in its three versions
  sides?: Map<string, [was: string | undefined, ours: string | undefined, theirs: string | undefined]>
  torn?: string[]
}
export type Move = { id: string; say: string; at: number }
export type Step = { do: string; id: string; say: string }
export type Repo = {
  commits: Map<string, Commit>
  branches: Map<string, string>
  tags: Map<
    string,
    {
      id: string
      note?: string
      at?: number
      own?: { id: string; text: string; who: string; mail: string }
    }
  >
  // `start` and `name` tell where a detached HEAD came from.
  head: { branch: string } | { id: string; start?: string; name?: string }
  stage: Tree
  before?: string
  merging?: Halt
  bisect?: Bisect
  // The repository that a pipeline cloned from. It is always up to date.
  remote?: Repo
  config: Map<string, string>
  // Where HEAD and every branch have been, the newest first
  logs: Map<string, Move[]>
  // ORIG_HEAD
  was?: string
  stash: { id: string; say: string }[]
  // A rebase, or a row of cherry-picks, on its way
  plan?: {
    kind: 'rebase' | 'cherry-pick' | 'revert'
    onto: string
    branch?: string
    from: string
    todo: Step[]
    done: Step[]
    options?: { sign?: boolean }
    // What the reflog calls it, such as `pull --rebase`
    as?: string
    // Stopped by `edit`
    edit?: string
  }
  // Other repositories by name, and what this one knows about their branches
  far: Map<string, { url: string; repo: Repo; seen: Map<string, string>; head?: string }>
  up: Map<string, { at: string; branch: string }>
  // Files that are too big to be written out, by the name of their content
  sizes: Map<string, number>
  // What a server says to a push: lines for the reader, and whether it goes through
  guard?: (push: {
    branch: string
    was?: string
    id?: string
    from: Repo
    who: string
    force: boolean
    tag: boolean
  }) => { say: string[]; no?: string }
  // Texts that `git add` has put away, whether or not they made it into a commit
  spare: Set<string>
  // Names of everything that `git gc` has packed together
  packed: Set<string>
  // What `git fetch` brought last, FETCH_HEAD
  fetched?: string
  // Pull requests by number, as `git fetch origin pull/7/head` finds them
  pulls?: Map<number, string>
  // The files behind the notes that git lfs keeps in the history
  lfs: Map<string, string>
}
const zero = '0000000'
// Everything gets its name from what it contains.
export const stamped = (kind: string, text: string) =>
  hex(sha1(`${kind} ${new TextEncoder().encode(text).length}\0`, text))
export const blob = (text: string) => stamped('blob', text)
export type Leaf = { mode: string; kind: 'blob' | 'tree'; id: string; name: string }
// What a tree says about its folder. Folders in it have trees of their own.
export function treeId(t: Tree, into?: (id: string, list: Leaf[]) => void): Uint8Array {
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
  const parts: (string | Uint8Array)[] = [],
    list: Leaf[] = []
  const put = (mode: string, kind: Leaf['kind'], name: string, id: Uint8Array) => {
    parts.push(`${mode} ${name}\0`, id)
    if (into) list.push({ mode, kind, name, id: hex(id) })
  }
  for (const [k, v] of [...kids].sort((a, b) => (key(a) < key(b) ? -1 : 1)))
    if (typeof v === 'string')
      put('100644', 'blob', k, sha1(`blob ${new TextEncoder().encode(v).length}\0`, v))
    else put('40000', 'tree', k, treeId(v, into))
  const size = parts.reduce(
    (n, p) => n + (typeof p === 'string' ? new TextEncoder().encode(p).length : p.length),
    0,
  )
  const id = sha1(`tree ${size}\0`, ...parts)
  into?.(hex(id), list)
  return id
}
// The text behind the name of a commit. `git cat-file -p` shows it.
export const letter = (c: Omit<Commit, 'id'>) => {
  const sign = (p: { who: string; mail: string; at: number }) => `${p.who} <${p.mail}> ${p.at} +0000`
  return [
    `tree ${hex(treeId(c.tree))}`,
    ...c.parents.map((p) => 'parent ' + p),
    'author ' + sign(c),
    'committer ' + sign(c.by ?? c),
    '',
    c.say + (c.open ? '' : '\n'),
  ].join('\n')
}
export function commit(r: Repo, c: Omit<Commit, 'id'>): Commit {
  const text = letter(c)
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
  config: new Map(),
  logs: new Map(),
  stash: [],
  far: new Map(),
  up: new Map(),
  sizes: new Map(),
  lfs: new Map(),
  spare: new Set(),
  packed: new Set(),
})
export const when = (c: Commit) => c.by?.at ?? c.at
export const headOf = (r: Repo) => ('id' in r.head ? r.head.id : r.branches.get(r.head.branch))
export const short = (id: string) => id.slice(0, 7)
export const lines = (s: string) => {
  const all = s.split('\n')
  if (all.at(-1) === '') all.pop()
  return all
}

// Which lines two texts have in common, as pairs of line numbers
export function pairs(a: string[], b: string[]): [number, number][] {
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
export type Change = { a0: number; a1: number; b0: number; b1: number }
export function changes(a: string[], b: string[]): Change[] {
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
// `git diff --word-diff`: the changed words stand inside their line.
export function wordly(rows: string[]): string[] {
  const out: string[] = []
  let gone: string[] = [],
    come: string[] = []
  const flush = () => {
    if (!gone.length && !come.length) return
    const cut = (l: string[]) => l.join('\n').split(/(\s+)/).filter(Boolean),
      a = cut(gone),
      b = cut(come),
      words = (x: string[]) => x.filter((w) => /\S/.test(w))
    const x = words(a),
      y = words(b),
      gap = (list: string[], n: number) => {
        // The space in front of the nth word
        let seen = -1,
          space = ''
        for (const w of list)
          if (/\S/.test(w)) {
            if (++seen === n) return space
            space = ''
          } else space = w
        return space
      }
    let text = '',
      i = 0,
      j = 0
    for (const c of [...changes(x, y), { a0: x.length, a1: x.length, b0: y.length, b1: y.length }]) {
      for (; i < c.a0; i++, j++) text += gap(b, j) + y[j]
      if (c.a1 > c.a0 || c.b1 > c.b0) {
        text += c.b1 > c.b0 ? gap(b, c.b0) : gap(a, c.a0)
        const part = (list: string[], all: string[], from: number, to: number) =>
          list
            .slice(from, to)
            .map((w, n) => (n ? gap(all, from + n) : '') + w)
            .join('')
        if (c.a1 > c.a0) text += `[-${part(x, a, c.a0, c.a1)}-]`.replaceAll('\n', '-]\n[-')
        if (c.b1 > c.b0) text += `{+${part(y, b, c.b0, c.b1)}+}`.replaceAll('\n', '+}\n{+')
        i = c.a1
        j = c.b1
      }
    }
    out.push(...text.split('\n'))
    gone = []
    come = []
  }
  for (const l of rows)
    if (/^(diff|index|---|\+\+\+|@@|new file|deleted)/.test(l)) {
      flush()
      out.push(l)
    } else if (l[0] === '-') gone.push(l.slice(1))
    else if (l[0] === '+') come.push(l.slice(1))
    else {
      flush()
      out.push(l.slice(1))
    }
  flush()
  return out
}
export const both = (a: Tree, b: Tree) => [...new Set([...a.keys(), ...b.keys()])].sort()
export const changed = (a: Tree, b: Tree) => both(a, b).filter((p) => a.get(p) !== b.get(p))
export const s = (n: number) => (n === 1 ? '' : 's')
// Files that only got another name, as new name and old name
export function moved(a: Tree, b: Tree): Map<string, string> {
  const out = new Map<string, string>(),
    gone = [...a.keys()].filter((p) => !b.has(p))
  for (const p of [...b.keys()].filter((p) => !a.has(p)).sort()) {
    const was = gone.find((q) => a.get(q) && a.get(q) === b.get(p) && ![...out.values()].includes(q))
    if (was) out.set(p, was)
  }
  return out
}
export function counts(a: Tree, b: Tree) {
  const pairs = moved(a, b),
    from = new Set(pairs.values())
  return changed(a, b)
    .filter((p) => !from.has(p))
    .map((p) => {
      const was = pairs.get(p),
        c = was ? [] : changes(lines(a.get(p) ?? ''), lines(b.get(p) ?? ''))
      return {
        p: was ? renamed(was, p) : p,
        plus: c.reduce((n, x) => n + x.b1 - x.b0, 0),
        minus: c.reduce((n, x) => n + x.a1 - x.a0, 0),
        made: !a.has(p) && !was,
        gone: !b.has(p),
        was,
      }
    })
}
// old/{a.txt => b.txt}
const renamed = (a: string, b: string) => {
  const x = a.split('/'),
    y = b.split('/')
  let n = 0
  while (n < x.length - 1 && n < y.length - 1 && x[n] === y[n]) n++
  return n
    ? `${x.slice(0, n).join('/')}/{${x.slice(n).join('/')} => ${y.slice(n).join('/')}}`
    : `${a} => ${b}`
}
export const sum = (all: ReturnType<typeof counts>) => {
  const plus = all.reduce((n, x) => n + x.plus, 0),
    minus = all.reduce((n, x) => n + x.minus, 0)
  return (
    ` ${all.length} file${s(all.length)} changed` +
    (plus || !minus ? `, ${plus} insertion${s(plus)}(+)` : '') +
    (minus || !plus ? `, ${minus} deletion${s(minus)}(-)` : '')
  )
}
export const modes = (all: ReturnType<typeof counts>) =>
  all.flatMap((x) =>
    x.made
      ? [` create mode 100644 ${x.p}`]
      : x.gone
        ? [` delete mode 100644 ${x.p}`]
        : x.was
          ? [` rename ${x.p} (100%)`]
          : [],
  )
export function stat(a: Tree, b: Tree): string[] {
  const all = counts(a, b)
  if (!all.length) return []
  const wide = Math.max(...all.map((x) => x.p.length)),
    most = Math.max(...all.map((x) => x.plus + x.minus)),
    digits = String(most).length,
    room = Math.min(40, 80 - wide - digits - 6)
  const scale = (n: number) => (most <= room ? n : n ? Math.max(1, Math.round((n * room) / most)) : 0)
  return [
    ...all.map((x) =>
      ` ${x.p.padEnd(wide)} | ${String(x.plus + x.minus).padStart(digits)} ${'+'.repeat(scale(x.plus))}${'-'.repeat(scale(x.minus))}`.trimEnd(),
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
export function walk(
  r: Repo,
  from: string | string[],
  without: Set<string> = new Set(),
  parents: (c: Commit) => string[] = (c) => c.parents,
): Commit[] {
  const out: Commit[] = [],
    seen = new Set([from].flat()),
    line = [...seen].map((id) => r.commits.get(id)!).sort((a, b) => when(b) - when(a))
  while (line.length) {
    const c = line.shift()!
    if (without.has(c.id)) continue
    out.push(c)
    for (const p of parents(c)) {
      if (seen.has(p) || !r.commits.has(p)) continue
      seen.add(p)
      const n = r.commits.get(p)!,
        i = line.findIndex((x) => when(x) < when(n))
      line.splice(i < 0 ? line.length : i, 0, n)
    }
  }
  return out
}
// Two changed versions of one text become one. Where both changed the same lines, a person has to decide.
// `style` shows the old lines as well, and `take` decides for one side.
export type Merging = { style?: string; take?: 'ours' | 'theirs'; old?: string }
type Piece = { left: string[]; right: string[]; was: string[]; torn: boolean; kept?: boolean }
export function blend(was: string, a: string, b: string, names: [string, string], o: Merging = {}) {
  const old = lines(was),
    x = lines(a),
    y = lines(b),
    ax = changes(old, x),
    by = changes(old, y),
    list: Piece[] = [],
    calm = (l: string[], kept = false) => list.push({ left: l, right: l, was: l, torn: false, kept })
  let at = 0,
    i = 0,
    j = 0,
    dx = 0,
    dy = 0
  while (i < ax.length || j < by.length) {
    const from = Math.min(ax[i]?.a0 ?? Infinity, by[j]?.a0 ?? Infinity)
    calm(old.slice(at, from), true)
    // Changes that touch each other belong together.
    let to = from,
      [i0, j0] = [i, j]
    for (;;) {
      if (i < ax.length && ax[i].a0 <= to) to = Math.max(to, ax[i++].a1)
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
    if (!theirs.length) calm(left)
    else if (!mine.length) calm(right)
    else if (left.join('\n') === right.join('\n') && left.length === right.length) calm(left)
    else if (o.take) calm(o.take === 'ours' ? left : right)
    else {
      const wasHere = old.slice(from, to)
      if (o.style === 'diff3') list.push({ left, right, was: wasHere, torn: true })
      else if (o.style) {
        // Lines that both sides have at the edges aren’t part of the argument.
        let p = 0,
          q = 0
        while (p < left.length && p < right.length && left[p] === right[p]) p++
        while (q < left.length - p && q < right.length - p && left.at(-1 - q) === right.at(-1 - q)) q++
        calm(left.slice(0, p))
        list.push({
          left: left.slice(p, left.length - q),
          right: right.slice(p, right.length - q),
          was: wasHere,
          torn: true,
        })
        calm(left.slice(left.length - q))
      } else {
        // Whatever the two sides have in common moves out of the conflict.
        let n = 0
        for (const c of changes(left, right)) {
          calm(left.slice(n, c.a0), true)
          list.push({
            left: left.slice(c.a0, c.a1),
            right: right.slice(c.b0, c.b1),
            was: [],
            torn: true,
          })
          n = c.a1
        }
        calm(left.slice(n), true)
      }
    }
    at = to
  }
  calm(old.slice(at), true)
  let all = list.filter((p) => p.torn || p.left.length)
  if (!o.style)
    // Up to three lines between two conflicts aren’t worth taking them apart.
    for (let n = 0; n + 2 < all.length;) {
      const [p, gap, q] = all.slice(n, n + 3)
      if (p.torn && gap.kept && gap.left.length < 4 && q.torn) {
        const both = (k: 'left' | 'right') => [...p[k], ...gap.left, ...q[k]]
        all = [
          ...all.slice(0, n),
          { left: both('left'), right: both('right'), was: [], torn: true },
          ...all.slice(n + 3),
        ]
      } else n++
    }
  const out = all.flatMap((p) =>
    p.torn
      ? [
          `<<<<<<< ${names[0]}`,
          ...p.left,
          ...(o.style ? [`||||||| ${o.old}`, ...p.was] : []),
          '=======',
          ...p.right,
          `>>>>>>> ${names[1]}`,
        ]
      : p.left,
  )
  return { text: out.length ? out.join('\n') + '\n' : '', clash: all.filter((p) => p.torn).length }
}
export const treeOf = (r: Repo, id?: string): Tree => (id ? r.commits.get(id)!.tree : new Map())
export function join(
  r: Repo,
  ours: string,
  theirs: string,
  name: string,
  from = base(r, ours, theirs),
  o: Merging = {},
) {
  return unite(treeOf(r, from), treeOf(r, ours), treeOf(r, theirs), ['HEAD', name], {
    old: from && short(from),
    ...o,
  })
}
export function unite(o: Tree, a: Tree, b: Tree, names: [string, string], how: Merging = {}) {
  const tree: Tree = new Map(),
    say: string[] = [],
    conflicts = new Set<string>(),
    sides: NonNullable<Halt['sides']> = new Map()
  for (const p of [...new Set([...both(a, b), ...o.keys()])].sort()) {
    const [was, x, y] = [o.get(p), a.get(p), b.get(p)]
    const now = x === y ? x : was === x ? y : was === y ? x : null
    if (now === undefined) continue
    if (now !== null) {
      tree.set(p, now)
      continue
    }
    if (x === undefined || y === undefined) {
      const [gone, kept] = x === undefined ? names : [names[1], names[0]]
      say.push(
        `CONFLICT (modify/delete): ${p} deleted in ${gone} and modified in ${kept}.  Version ${kept} of ${p} left in tree.`,
      )
      tree.set(p, (x ?? y)!)
      conflicts.add(p)
      sides.set(p, [was, x, y])
      continue
    }
    say.push(`Auto-merging ${p}`)
    const m = blend(was ?? '', x, y, names, how)
    tree.set(p, m.text)
    if (m.clash) {
      say.push(`CONFLICT (${was === undefined ? 'add/add' : 'content'}): Merge conflict in ${p}`)
      conflicts.add(p)
      sides.set(p, [was, x, y])
    }
  }
  return { tree, say, conflicts, sides }
}
const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
export const date = (at: number) => {
  const d = new Date(at * 1000),
    p = (n: number) => String(n).padStart(2, '0')
  return `${days[d.getUTCDay()]} ${months[d.getUTCMonth()]} ${d.getUTCDate()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())} ${d.getUTCFullYear()} +0000`
}
export class Stop extends Error {
  code: number
  constructor(text: string, code = 128) {
    super(text)
    this.code = code
  }
}
export const stop: (text: string, code?: number) => never = (text, code) => {
  throw new Stop(text, code)
}
// The commit behind a word: a branch, a tag, a short name, origin/main, HEAD~2, HEAD^2, HEAD@{1}, main@{u}
// or :/text for the newest commit that says so.
export function find(r: Repo, name: string): string | undefined {
  if (name.startsWith(':/')) {
    const tips = [headOf(r), ...r.branches.values()].filter((x): x is string => !!x && r.commits.has(x))
    return walk(r, tips).find((c) => new RegExp(name.slice(2)).test(c.say))?.id
  }
  const m = name.match(/^(.*?)((?:~\d*|\^\d*)*)$/)!,
    word = m[1] || 'HEAD'
  let id = named(r, word)
  for (const [step] of m[2].matchAll(/~\d*|\^\d*/g)) {
    const n = +(step.slice(1) || 1)
    if (step[0] === '^') id = n ? r.commits.get(id!)?.parents[n - 1] : id
    else for (let i = 0; i < n && id; i++) id = r.commits.get(id)?.parents[0]
    if (!id) return
  }
  return id
}
function named(r: Repo, word: string): string | undefined {
  const past = word.match(/^(.*)@\{(.+)\}$/)
  if (past) {
    const here = 'branch' in r.head ? r.head.branch : 'HEAD',
      who = past[1] || here
    if (past[2] === 'u' || past[2] === 'upstream' || past[2] === 'push') {
      const up = r.up.get(who === 'HEAD' ? here : who)
      return up && r.far.get(up.at)?.seen.get(up.branch)
    }
    if (who === 'stash') return r.stash[+past[2]]?.id
    if (past[2][0] === '-') return r.before && find(r, r.before)
    return r.logs.get(who)?.[+past[2]]?.id
  }
  if (word === 'HEAD' || word === '@') return headOf(r)
  if (word === 'MERGE_HEAD') return r.merging?.id
  if (word === 'ORIG_HEAD') return r.was
  const plain = word.replace(/^refs\/(heads|tags|remotes)\//, '')
  const far = plain.match(/^([^/]+)\/(.+)$/)
  return (
    r.branches.get(plain) ??
    r.tags.get(plain)?.id ??
    (far
      ? (r.far.get(far[1])?.seen.get(far[2] === 'HEAD' ? (r.far.get(far[1])!.head ?? '') : far[2]) ??
        (far[1] === 'origin' ? r.remote?.branches.get(far[2]) : undefined))
      : undefined) ??
    (plain === 'stash' ? r.stash[0]?.id : undefined) ??
    (/^[\da-f]{4,40}$/.test(plain) ? [...r.commits.keys()].find((k) => k.startsWith(plain)) : undefined)
  )
}
// The names in parentheses behind a commit
export const refs = (r: Repo, id: string) => {
  const out: string[] = [],
    on = 'branch' in r.head ? r.head.branch : '',
    down = ([a]: [string, unknown], [b]: [string, unknown]) => (a < b ? 1 : -1)
  if (headOf(r) === id) out.push(on ? `HEAD -> ${on}` : 'HEAD')
  for (const [k, v] of [...r.tags].sort(down)) if (v.id === id) out.push('tag: ' + k)
  if (r.stash[0]?.id === id) out.push('refs/stash')
  for (const [k, f] of [...r.far].sort(down)) {
    for (const [b, v] of [...f.seen].sort(down)) if (v === id) out.push(`${k}/${b}`)
    if (f.head && f.seen.get(f.head) === id) out.push(`${k}/HEAD`)
  }
  for (const [k, v] of [...r.branches].sort(down)) if (v === id && k !== on) out.push(k)
  return out.length ? ` (${out.join(', ')})` : ''
}
