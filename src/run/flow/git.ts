import type { Hands, Result, Tools } from '../shell.ts'
import { absolute, afar } from './afar.ts'
import { again } from './again.ts'
import { combined, deep } from './deep.ts'
import { graph } from './lanes.ts'
import { digest, hex } from './hash.ts'
import {
  ancestors,
  blob,
  base,
  blend,
  changed,
  commit,
  counts,
  date,
  find,
  fresh,
  headOf,
  join,
  lines,
  modes,
  moved,
  stamped,
  patch,
  refs,
  s,
  short,
  stat,
  stop,
  Stop,
  sum,
  treeId,
  walk,
  wordly,
  type Commit,
  type Halt,
  type Merging,
  type Repo,
  type Tree,
} from './repo.ts'

export * from './repo.ts'

// A small git for the practice computer. This file has the everyday commands. Rebase, stash and cherry-pick
// are in again.ts, other repositories in afar.ts, and the view under the hood in deep.ts.

// @commit in a setup and the pipeline use the same people.
export const people = (env: Record<string, string>, set: (key: string) => string | undefined) => {
  const who = env.GIT_AUTHOR_NAME ?? set('user.name') ?? 'Jonna'
  return {
    who,
    mail:
      env.GIT_AUTHOR_EMAIL ??
      set('user.email') ??
      who.toLowerCase().replace(/ .*/, '') + '@arven.example',
  }
}
// Everything a command needs to know and may do
export type Kit = {
  git: Git
  r: Repo
  h: Hands
  root: string
  rest: string[]
  say: string[]
  err: string[]
  quiet: boolean
  tip?: string
  flag: (...f: string[]) => boolean
  value: (...f: string[]) => string | undefined
  // The words without a dash. `skip` names options whose value is a word of its own.
  plain: (skip?: string[]) => string[]
  cfg: (key: string) => string | undefined
  get: (id: string) => Commit
  treeOf: (id?: string) => Tree
  need: (name: string, text?: string) => string
  lost: (name: string) => string
  inside: string
  where: () => string
  stamp: (kind?: 'author' | 'committer') => number
  me: () => { who: string; mail: string }
  note: (ref: string, id: string, say: string) => void
  // The files on the desk that git looks after or could look after
  seen: (all?: boolean) => Tree
  lay: (tree: Tree) => void
  move: (id: string, say: string) => void
  make: (o: { say: string; parents: string[]; tree: Tree; like?: Commit; why?: string }) => Commit
  report: (c: Commit, dated?: boolean) => void
  dirty: (to: Tree) => string[]
  // Refuses if a change on the desk would get lost
  mind: (to: Tree, what: 'checkout' | 'merge') => void
  go: (id: string, head: Repo['head'], why: string, onto?: string) => void
  halt: (m: Halt, tree: Tree, staged?: Tree) => void
  status: (failed?: boolean) => void
  full: (c: Commit) => void
  how: () => Merging
  run: (args: string[], h?: Hands) => Result
  // The command itself, and what the reflog should call it
  what: string
  doing?: string
  // Writes a file with its real size, and what git lfs has put aside
  put: (r: Repo, path: string, text: string) => void
}
export type Git = Tools & {
  repos: Map<string, Repo>
  // Repositories behind an address
  servers: Map<string, Repo>
  config: Map<string, string>
  names: string[]
}
export type Command = (k: Kit) => number | void

const title = (c: Commit) => c.say.split('\n')[0]
// How far a branch and the one it follows have moved apart
export const apart = (r: Repo, branch: string) => {
  const up = r.up.get(branch)
  if (!up) return
  const name = `${up.at}/${up.branch}`,
    id = r.far.get(up.at)?.seen.get(up.branch),
    own = r.branches.get(branch)
  if (!id || !own) return { name, gone: !id, ahead: 0, behind: 0 }
  const a = ancestors(r, own),
    b = ancestors(r, id)
  return {
    name,
    gone: false,
    ahead: [...a].filter((x) => !b.has(x)).length,
    behind: [...b].filter((x) => !a.has(x)).length,
  }
}
export function tracking(r: Repo, branch: string): string[] {
  const x = apart(r, branch)
  if (!x) return []
  if (x.gone)
    return [
      `Your branch is based on '${x.name}', but the upstream is gone.`,
      '  (use "git branch --unset-upstream" to fixup)',
    ]
  if (x.ahead && x.behind)
    return [
      `Your branch and '${x.name}' have diverged,`,
      `and have ${x.ahead} and ${x.behind} different commits each, respectively.`,
      '  (use "git pull" if you want to integrate the remote branch with yours)',
    ]
  if (x.ahead)
    return [
      `Your branch is ahead of '${x.name}' by ${x.ahead} commit${s(x.ahead)}.`,
      '  (use "git push" to publish your local commits)',
    ]
  if (x.behind)
    return [
      `Your branch is behind '${x.name}' by ${x.behind} commit${s(x.behind)}, and can be fast-forwarded.`,
      '  (use "git pull" to update your local branch)',
    ]
  return [`Your branch is up to date with '${x.name}'.`]
}
export const unmerged = [
  "hint: Fix them up in the work tree, and then use 'git add/rm <file>'",
  'hint: as appropriate to mark resolution and make a commit.',
  'fatal: Exiting because of an unresolved conflict.',
]
export function gitTool(
  now: () => number,
  repos = new Map<string, Repo>(),
  // `time` gives commits another clock than the shell has. With `files`, .git holds real files.
  o: { time?: () => number; files?: boolean } = {},
): Git {
  const servers = new Map<string, Repo>(),
    config = new Map<string, string>()
  const rootOf = (cwd: string) => {
    for (let d = cwd; ; d = d.slice(0, d.lastIndexOf('/'))) {
      if (repos.has(d || '/')) return d || '/'
      if (!d) return
    }
  }
  function run(args: string[], h: Hands): Result {
    const say: string[] = [],
      err: string[] = []
    const done = (code = 0): Result => ({
      out: say.length ? say.join('\n') + '\n' : '',
      err: err.length ? err.join('\n') + '\n' : '',
      code,
    })
    args = args.filter((a) => a !== '--no-pager')
    const once = new Map<string, string>()
    for (;;) {
      if (args[0] === '-C') {
        const to = args[1][0] === '/' ? args[1] : h.cwd + '/' + args[1],
          path: string[] = []
        for (const p of to.split('/'))
          if (p === '..') path.pop()
          else if (p && p !== '.') path.push(p)
        h = { ...h, cwd: '/' + path.join('/') }
        args = args.slice(2)
      } else if (args[0] === '-c') {
        const [key, ...v] = args[1].split('=')
        once.set(key.toLowerCase(), v.join('='))
        args = args.slice(2)
      } else break
    }
    const [what, ...rest] = args,
      env = h.env,
      quiet = rest.some((a) => a === '--quiet' || /^-[a-zA-Z]*q[a-zA-Z]*$/.test(a))
    if (!what || what === '--help') return { out: 'usage: git <command> [<args>]\n', err: '', code: 1 }
    if (what === '--version') return { out: 'git version 2.43.0\n', err: '', code: 0 }
    if (what === 'init') {
      if (rest.includes('--bare')) {
        const at = absolute(rest.find((a) => a[0] !== '-') ?? '.', h.cwd)
        servers.set(at, fresh(config.get('init.defaultbranch') ?? 'main'))
        h.write(at + '/HEAD', 'ref: refs/heads/main\n')
        if (!quiet) say.push(`Initialized empty Git repository in ${at}/`)
        return done()
      }
      const at = rest.indexOf('-b'),
        branch = at >= 0 ? rest[at + 1] : (config.get('init.defaultbranch') ?? 'main'),
        dir = rest.find((a, i) => a[0] !== '-' && rest[i - 1] !== '-b'),
        root = dir ? h.cwd + '/' + dir : h.cwd
      const had = repos.has(root)
      if (!had) repos.set(root, fresh(branch))
      h.write(root + '/.git/HEAD', `ref: refs/heads/${branch}\n`)
      if (!quiet)
        say.push(
          `${had ? 'Reinitialized existing' : 'Initialized empty'} Git repository in ${root}/.git/`,
        )
      return done()
    }
    const root = rootOf(h.cwd),
      set = (key: string) =>
        once.get(key.toLowerCase()) ??
        (root ? repos.get(root)!.config.get(key.toLowerCase()) : undefined) ??
        config.get(key.toLowerCase())
    if (!root && what !== 'clone' && !(what === 'config' && rest.includes('--global')))
      return {
        out: '',
        err: 'fatal: not a git repository (or any of the parent directories): .git\n',
        code: 128,
      }
    const r = root ? repos.get(root)! : fresh()
    const flag = (...f: string[]) => rest.some((a) => f.includes(a) || f.includes(a.split('=')[0])),
      get = (id: string) => r.commits.get(id)!,
      treeOf = (id?: string): Tree => (id ? get(id).tree : new Map()),
      inside = !root || h.cwd === root ? '' : h.cwd.slice(root.length + (root === '/' ? 0 : 1)) + '/'
    const stamp: Kit['stamp'] = (kind = 'author') => {
      const own = env.GIT_AUTHOR_DATE,
        set = kind === 'author' ? own : (env.GIT_COMMITTER_DATE ?? own)
      return Number(set?.split(' ')[0]) || (o.time?.() ?? Math.floor(now() / 1000))
    }
    const put = (from: Repo, path: string, text: string) => {
      const real = from.lfs.get(text) ?? text,
        big = from.sizes.get(real)
      h.write(path, big ? real.replace(/\0\d+$/, '') : real, big)
    }
    const note = (ref: string, id: string, text: string) => {
      if (!r.logs.has(ref)) r.logs.set(ref, [])
      r.logs.get(ref)!.unshift({ id, say: text, at: stamp('committer') })
    }
    const k: Kit = {
      git,
      what,
      put,
      r,
      h,
      root: root ?? h.cwd,
      rest,
      say,
      err,
      quiet,
      tip: headOf(r),
      flag,
      value: (...f) => {
        const i = rest.findIndex((a) => f.includes(a))
        if (i >= 0) return rest[i + 1]
        return rest
          .find((a) => f.some((x) => x.startsWith('--') && a.startsWith(x + '=')))
          ?.replace(/^[^=]*=/, '')
      },
      plain: (skip = []) =>
        rest.filter((a, i) => (a[0] !== '-' || a === '-') && !skip.includes(rest[i - 1])),
      cfg: set,
      get,
      treeOf,
      need: (name, text = `fatal: bad revision '${name}'`) => find(r, name) ?? stop(text),
      // Commands that take commits and files can’t tell what an unknown word was meant to be.
      lost: (name) => {
        const past = name.match(/^(.*)@\{(\d+)\}$/),
          log = past ? r.logs.get(past[1] || k.where()) : undefined
        return log?.length
          ? `fatal: log for '${past![1] || k.where()}' only has ${log.length} entries`
          : `fatal: ambiguous argument '${name}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`
      },
      inside,
      where: () => ('branch' in r.head ? r.head.branch : 'detached HEAD'),
      stamp,
      me: () => people(env, set),
      note,
      seen(everything = false) {
        const all: Tree = new Map()
        for (const [p, f] of h.list(k.root))
          if (!p.startsWith('.git/') && !p.includes('/.git/')) {
            const text = f.size > f.text.length * 4 + 9 ? `${f.text}\0${f.size}` : f.text
            if (text !== f.text) r.sizes.set(text, f.size)
            all.set(p, text)
          }
        const large = lines(all.get('.gitattributes') ?? '')
          .filter((l) => l.includes('filter=lfs'))
          .map((l) => l.split(' ')[0])
        if (large.length)
          for (const [p, text] of all)
            if (ignored(large, p) && !text.startsWith('version https://git-lfs')) {
              const note = `version https://git-lfs.github.com/spec/v1\noid sha256:${digest(text)}\nsize ${r.sizes.get(text) ?? new TextEncoder().encode(text).length}\n`
              r.lfs.set(note, text)
              all.set(p, note)
            }
        if (everything) return all
        const rules = lines(all.get('.gitignore') ?? '')
        if (rules.length)
          for (const p of [...all.keys()]) if (!r.stage.has(p) && ignored(rules, p)) all.delete(p)
        return all
      },
      lay(tree) {
        // Files nobody has asked git to look after stay where they are.
        for (const p of r.stage.keys()) if (!tree.has(p)) h.remove(k.root + '/' + p)
        const had = k.seen(true)
        for (const [p, text] of tree) if (had.get(p) !== text) put(r, k.root + '/' + p, text)
        r.stage = new Map(tree)
      },
      move(id, text) {
        if ('branch' in r.head) {
          // Going to where you are only counts for HEAD.
          if (r.branches.get(r.head.branch) !== id) note(r.head.branch, id, text)
          r.branches.set(r.head.branch, id)
        } else r.head = { ...r.head, id }
        note('HEAD', id, text)
      },
      make({ say: text, parents, tree, like, why }) {
        const own = k.me(),
          by = { ...own, at: stamp('committer') },
          who = like ? { who: like.who, mail: like.mail, at: like.at } : { ...own, at: stamp() },
          same = who.who === by.who && who.mail === by.mail && who.at === by.at
        const c = commit(r, {
          parents,
          tree: new Map(tree),
          say: text,
          ...who,
          ...(same ? {} : { by }),
        })
        k.move(c.id, `${why ?? (parents.length ? 'commit' : 'commit (initial)')}: ${title(c)}`)
        return c
      },
      report(c, dated = false) {
        const all = counts(treeOf(c.parents[0]), c.tree)
        if (quiet) return
        say.push(`[${k.where()}${c.parents.length ? '' : ' (root-commit)'} ${short(c.id)}] ${title(c)}`)
        const by = k.me()
        if (c.who !== by.who) say.push(` Author: ${c.who} <${c.mail}>`)
        if (dated) say.push(' Date: ' + date(c.at))
        if (c.parents.length > 1) return
        if (all.length) say.push(sum(all), ...modes(all))
      },
      dirty(to) {
        const work = k.seen(),
          old = treeOf(headOf(r))
        return changed(old, to).filter(
          (p) =>
            old.has(p) &&
            (work.get(p) !== old.get(p) ||
              (r.stage.get(p) !== old.get(p) && r.stage.get(p) !== to.get(p))) &&
            !(work.get(p) === to.get(p) && r.stage.get(p) === to.get(p)),
        )
      },
      mind(to, what) {
        const lost = k.dirty(to),
          before = what === 'merge' ? 'merge' : 'switch branches'
        if (lost.length)
          stop(
            `error: Your local changes to the following files would be overwritten by ${what}:\n${lost.map((p) => '\t' + p).join('\n')}\nPlease commit your changes or stash them before you ${before}.\nAborting`,
            1,
          )
        const work = k.seen(true),
          old = treeOf(headOf(r)),
          loose = [...to.keys()].filter(
            (p) => !old.has(p) && !r.stage.has(p) && work.has(p) && work.get(p) !== to.get(p),
          )
        if (loose.length)
          stop(
            `error: The following untracked working tree files would be overwritten by ${what}:\n${loose.map((p) => '\t' + p).join('\n')}\nPlease move or remove them before you ${before}.\nAborting`,
            1,
          )
      },
      go(id, head, why, onto = '') {
        const to = treeOf(id)
        k.mind(to, 'checkout')
        const kept = k.seen(),
          old = treeOf(headOf(r)),
          staged = changed(old, r.stage)
            .filter((p) => old.get(p) === to.get(p))
            .map((p) => [p, r.stage.get(p)] as const)
        const last = r.head
        const name = 'branch' in last ? last.branch : last.id
        const mine = [...kept].filter(([p, t]) => old.has(p) && old.get(p) !== t)
        k.lay(to)
        for (const [p, t] of mine) put(r, k.root + '/' + p, t)
        for (const [p, t] of staged)
          if (t === undefined) r.stage.delete(p)
          else {
            r.stage.set(p, t)
            put(r, k.root + '/' + p, kept.get(p) ?? t)
          }
        r.head = head
        if ('id' in last && last.id !== id && !quiet) {
          const safe = new Set(
              [
                id,
                ...r.branches.values(),
                ...[...r.tags.values()].map((t) => t.id),
                ...[...r.far.values()].flatMap((f) => [...f.seen.values()]),
              ].flatMap((x) => [...ancestors(r, x)]),
            ),
            left = walk(r, last.id, safe)
          if (left.length && r.logs.size)
            err.push(
              `Warning: you are leaving ${left.length} commit${s(left.length)} behind, not connected to`,
              'any of your branches:',
              '',
              ...left.slice(0, 4).map((c) => `  ${short(c.id)} ${title(c)}`),
              ...(left.length > 4 ? [` ... and ${left.length - 4} more.`] : []),
              '',
              `If you want to keep ${left.length > 1 ? 'them' : 'it'} by creating a new branch, this may be a good time`,
              'to do so with:',
              '',
              ` git branch <new-branch-name> ${short(last.id)}`,
              '',
            )
          else err.push(`Previous HEAD position was ${short(last.id)} ${title(get(last.id))}`)
        }
        r.before = name
        note('HEAD', id, `checkout: moving from ${name} to ${why}`)
        if (onto && !quiet) err.push(onto)
      },
      halt(m, tree, staged = tree) {
        const own = new Map(r.stage)
        k.lay(tree)
        r.stage = new Map(staged)
        for (const p of m.conflicts) {
          const ours = m.sides?.get(p)?.[1] ?? own.get(p)
          if (ours === undefined) r.stage.delete(p)
          else r.stage.set(p, ours)
        }
        r.merging = m
      },
      status: (failed) => status(k, failed),
      full(c) {
        say.push('commit ' + c.id + (decorated(k) ? refs(r, c.id) : ''))
        if (c.parents.length > 1) say.push('Merge: ' + c.parents.map(short).join(' '))
        say.push(
          `Author: ${c.who} <${c.mail}>`,
          `Date:   ${date(c.at)}`,
          '',
          ...c.say.split('\n').map((l) => '    ' + wide(l)),
        )
      },
      how() {
        const style = set('merge.conflictstyle')
        const take = k.value('-X', '--strategy-option')
        return {
          style: style && style !== 'merge' ? style : undefined,
          take: take === 'ours' || take === 'theirs' ? take : undefined,
        }
      },
      run: (args, other = h) => run(args, other),
    }
    const alias = set('alias.' + what)
    const command = core[what] ?? again[what] ?? afar[what] ?? deep[what]
    if (!command) {
      if (alias) return run([...alias.split(' ').map((w) => w.replace(/^"|"$/g, '')), ...rest], h)
      return { out: '', err: `git: '${what}' is not a git command. See 'git --help'.\n`, code: 1 }
    }
    if (o.files && root) heed(root, r, h)
    let code: number
    try {
      code = command(k) ?? 0
    } catch (e) {
      if (!(e instanceof Stop)) throw e
      err.push(e.message)
      code = e.code
    }
    if (o.files) for (const [at, x] of repos) keep(at, x, h)
    return done(code)
  }
  const git: Git = { repos, servers, config, names: ['git'], run: (_, args, h) => run(args, h) }
  return git
}

// Git shows a tab in a message as spaces up to the next eighth column.
const wide = (l: string) => {
  let out = ''
  for (const x of l) out += x === '\t' ? ' '.repeat(8 - (out.length % 8)) : x
  return out
}
// .git as files: HEAD is one line, and a branch is a file with the name of a commit in it. Whoever writes
// into them moves the branch.
const hand = new WeakMap<Repo, Map<string, string>>()
const written = (r: Repo) => {
  const all = new Map<string, string>()
  all.set('HEAD', 'branch' in r.head ? `ref: refs/heads/${r.head.branch}\n` : r.head.id + '\n')
  for (const [b, id] of r.branches) all.set('refs/heads/' + b, id + '\n')
  for (const [t, x] of r.tags) all.set('refs/tags/' + t, x.id + '\n')
  for (const [k, f] of r.far) for (const [b, id] of f.seen) all.set(`refs/remotes/${k}/${b}`, id + '\n')
  return all
}
function keep(root: string, r: Repo, h: Hands) {
  const had = hand.get(r) ?? new Map<string, string>(),
    all = written(r),
    heavy = new Map<string, number>()
  // Huge files stay in .git as long as any version has them, so it gets as heavy as the real one.
  const huge = [...r.sizes].filter(([, n]) => n > 1024 ** 2)
  if (huge.length) {
    const kept = new Set([...r.commits.values()].flatMap((c) => [...c.tree.values()]))
    for (const t of r.stage.values()) kept.add(t)
    for (const [text, n] of huge)
      if (kept.has(text)) {
        const id = blob(text),
          p = `objects/${id.slice(0, 2)}/${id.slice(2)}`
        all.set(p, '')
        heavy.set(p, n)
      }
  }
  for (const p of had.keys()) if (!all.has(p)) h.remove(`${root}/.git/${p}`)
  for (const [p, text] of all) if (had.get(p) !== text) h.write(`${root}/.git/${p}`, text, heavy.get(p))
  hand.set(r, all)
}
function heed(root: string, r: Repo, h: Hands) {
  const had = hand.get(r)
  if (!had) return
  for (const [p, f] of h.list(root + '/.git')) {
    if (had.get(p) === f.text) continue
    const b = p.match(/^refs\/heads\/(.+)$/)?.[1],
      id = f.text.trim()
    if (b && r.commits.has(id)) r.branches.set(b, id)
    else if (p === 'HEAD' && id.startsWith('ref: refs/heads/')) r.head = { branch: id.slice(16) }
  }
}
export const decorated = (k: Kit) =>
  !k.flag('--no-decorate') && (k.flag('--decorate') || (k.cfg('log.decorate') ?? 'no') !== 'no')

// ---- status ----

const labels: Record<string, [code: string, text: string]> = {
  both: ['UU', 'both modified:   '],
  added: ['AA', 'both added:      '],
  us: ['DU', 'deleted by us:   '],
  them: ['UD', 'deleted by them: '],
}
const torn = (m: Halt, p: string) => {
  const [was, a, b] = m.sides?.get(p) ?? ['', '', '']
  return a === undefined ? 'us' : b === undefined ? 'them' : was === undefined ? 'added' : 'both'
}
export const looseOf = (r: Repo, work: Tree) => {
  const out: string[] = []
  for (const p of [...work.keys()].filter((p) => !r.stage.has(p) && !r.merging?.conflicts.has(p))) {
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
function status(k: Kit, failed = false) {
  const { r, say, tip } = k,
    work = k.seen(),
    old = k.treeOf(headOf(r)),
    fresh = looseOf(r, work),
    m = r.merging,
    bad = [...(m?.conflicts ?? [])].sort()
  const ready = changed(old, r.stage).filter((p) => !bad.includes(p)),
    open = [...r.stage.keys()].filter((p) => !bad.includes(p) && work.get(p) !== r.stage.get(p)).sort(),
    pairs = moved(old, r.stage),
    from = new Set(pairs.values())
  if (k.flag('-s', '--short', '--porcelain', '-sb', '-bs')) {
    if (k.flag('-sb', '-bs', '-b', '--branch')) {
      const x = 'branch' in r.head ? apart(r, r.head.branch) : undefined
      const far = x && [x.ahead && `ahead ${x.ahead}`, x.behind && `behind ${x.behind}`].filter(Boolean)
      say.push(
        `## ${'branch' in r.head ? r.head.branch : 'HEAD (no branch)'}${x ? `...${x.name}${x.gone ? ' [gone]' : far!.length ? ` [${far!.join(', ')}]` : ''}` : ''}`,
      )
    }
    const names = [...new Set([...ready.filter((p) => !from.has(p)), ...open, ...bad])].sort()
    for (const p of names) {
      if (bad.includes(p)) say.push(`${labels[torn(m!, p)][0]} ${p}`)
      else if (pairs.has(p)) say.push(`R${open.includes(p) ? 'M' : ' '} ${pairs.get(p)} -> ${p}`)
      else {
        const one = !ready.includes(p) ? ' ' : !old.has(p) ? 'A' : !r.stage.has(p) ? 'D' : 'M'
        say.push(`${one}${open.includes(p) ? (work.has(p) ? 'M' : 'D') : ' '} ${p}`)
      }
    }
    say.push(...fresh.map((p) => '?? ' + p))
    return
  }
  const plan = r.plan?.kind === 'rebase' ? r.plan : undefined
  if (plan) say.push(`interactive rebase in progress; onto ${short(plan.onto)}`)
  else if ('branch' in r.head) say.push(`On branch ${r.head.branch}`)
  else {
    const { id, name } = r.head
    const at = r.head.start ?? id
    const own =
      name && (r.tags.has(name) || /^[^/]+\/./.test(name))
        ? name
        : name && r.branches.has(name)
          ? 'refs/heads/' + name
          : short(at)
    say.push(`HEAD detached ${at === id ? 'at' : 'from'} ${own}`)
  }
  const near = 'branch' in r.head && !plan ? tracking(r, r.head.branch) : []
  if (near.length) say.push(...near, '')
  if (plan) {
    const { done, todo } = plan
    const row = (x: { do: string; id: string; say: string }) =>
      `   ${x.do} ${x.do === 'exec' ? x.say : `${short(x.id)} ${x.say}`}`
    say.push(
      `Last command${s(done.length)} done (${done.length} command${s(done.length)} done):`,
      ...done.slice(-2).map(row),
      ...(done.length > 2 ? ['  (see more in file .git/rebase-merge/done)'] : []),
    )
    if (todo.length)
      say.push(
        `Next command${s(todo.length)} to do (${todo.length} remaining command${s(todo.length)}):`,
        ...todo.slice(0, 2).map(row),
        '  (use "git rebase --edit-todo" to view and edit)',
      )
    else say.push('No commands remaining.')
    const at = `branch '${plan.branch}' on '${short(plan.onto)}'.`
    if (bad.length)
      say.push(
        `You are currently rebasing ${at}`,
        '  (fix conflicts and then run "git rebase --continue")',
        '  (use "git rebase --skip" to skip this patch)',
        '  (use "git rebase --abort" to check out the original branch)',
        '',
      )
    else if (m)
      say.push(
        `You are currently rebasing ${at}`,
        '  (all conflicts fixed: run "git rebase --continue")',
        '',
      )
    else
      say.push(
        `You are currently editing a commit while rebasing ${at}`,
        '  (use "git commit --amend" to amend the current commit)',
        '  (use "git rebase --continue" once you are satisfied with your changes)',
        '',
      )
  } else if (m?.kind === 'cherry-pick' || m?.kind === 'revert') {
    const [doing, name] =
      m.kind === 'revert'
        ? ['reverting', 'revert operation']
        : ['cherry-picking', 'cherry-pick operation']
    say.push(
      `You are currently ${doing} commit ${short(m.id)}.`,
      bad.length
        ? `  (fix conflicts and run "git ${m.kind} --continue")`
        : `  (all conflicts fixed: run "git ${m.kind} --continue")`,
      `  (use "git ${m.kind} --skip" to skip this patch)`,
      `  (use "git ${m.kind} --abort" to cancel the ${name})`,
      '',
    )
  } else if (m && m.kind !== 'stash')
    if (bad.length)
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
  // Git leaves this line out when the next commit comes from somewhere else.
  const plain = !m || plan || m.kind === 'revert' || m.kind === 'stash',
    unstage = '  (use "git restore --staged <file>..." to unstage)'
  const word = (p: string, a: Tree, b: Tree) =>
    !a.has(p) ? 'new file:   ' : !b.has(p) ? 'deleted:    ' : 'modified:   '
  if (ready.length) {
    say.push('Changes to be committed:')
    if (plain) say.push(tip ? unstage : '  (use "git rm --cached <file>..." to unstage)')
    say.push(
      ...ready
        .filter((p) => !from.has(p))
        .map((p) =>
          pairs.has(p) ? `\trenamed:    ${pairs.get(p)} -> ${p}` : `\t${word(p, old, r.stage)}${p}`,
        ),
      '',
    )
  }
  if (bad.length) {
    const gone = bad.some((p) => ['us', 'them'].includes(torn(m!, p)))
    say.push(
      'Unmerged paths:',
      ...(plain ? [unstage] : []),
      gone
        ? '  (use "git add/rm <file>..." as appropriate to mark resolution)'
        : '  (use "git add <file>..." to mark resolution)',
      ...bad.map((p) => `\t${labels[torn(m!, p)][1]}${p}`),
      '',
    )
  }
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
  if (k.flag('--ignored')) {
    const all = [...k.seen(true).keys()].filter((p) => !work.has(p)).sort()
    if (all.length)
      say.push(
        'Ignored files:',
        '  (use "git add -f <file>..." to include in what will be committed)',
        ...all.map((p) => '\t' + p),
        '',
      )
  }
  if (!ready.length)
    if (open.length || bad.length)
      say.push('no changes added to commit (use "git add" and/or "git commit -a")')
    else if (fresh.length)
      say.push('nothing added to commit but untracked files present (use "git add" to track)')
    else if (!m || m.kind !== 'merge')
      say.push(
        tip
          ? 'nothing to commit, working tree clean'
          : 'nothing to commit (create/copy files and use "git add" to track)',
      )
}

// ---- the everyday commands ----

// Commits first, files behind them. `--` separates the two if somebody wrote it.
export function sorted(k: Kit, skip: string[] = []): { revs: string[]; files: string[] } {
  const cut = k.rest.indexOf('--'),
    words = k.plain(skip).filter((x) => cut < 0 || k.rest.indexOf(x) < cut),
    files = cut < 0 ? [] : k.rest.slice(cut + 1),
    known = (x: string) => /\.\./.test(x) || !!find(k.r, x.replace(/^\^/, '')),
    revs = words.filter(known),
    rest = words.filter((x) => !known(x)),
    all = [...k.seen().keys(), ...k.r.stage.keys()]
  for (const x of rest) if (cut >= 0 || !all.some((f) => under(f, k.inside + x))) stop(k.lost(x))
  return { revs, files: [...rest, ...files].map((f) => k.inside + f) }
}
export const under = (file: string, p: string) => {
  const dir = p.replace(/^\.\//, '').replace(/\/$/, '')
  return dir === '.' || dir === '' || file === dir || file.startsWith(dir + '/')
}
const range = (k: Kit, name: string): { from?: string; to: string; both?: string[] } => {
  const m = name.match(/^(.*?)(\.{2,3})(.*)$/)
  if (!m) return { to: k.need(name, k.lost(name)) }
  const a = k.need(m[1] || 'HEAD', k.lost(name)),
    b = k.need(m[3] || 'HEAD', k.lost(name))
  return m[2] === '...' ? { from: base(k.r, a, b), to: b, both: [a, b] } : { from: a, to: b }
}
// What the words behind `git log` select
function chosen(k: Kit): Commit[] {
  const { r, flag, tip } = k,
    { revs, files } = sorted(k, ['-n', '--max-count', '-S', '-L', '--author', '--grep']),
    from: string[] = [],
    without = new Set<string>()
  for (const x of revs) {
    if (x[0] === '^') ancestors(r, k.need(x.slice(1), k.lost(x))).forEach((i) => without.add(i))
    else {
      const c = range(k, x)
      if (c.both) {
        from.push(...c.both)
        if (c.from) ancestors(r, c.from).forEach((i) => without.add(i))
      } else {
        from.push(c.to)
        if (c.from) ancestors(r, c.from).forEach((i) => without.add(i))
      }
    }
  }
  if (!revs.length && tip) from.push(tip)
  if (flag('--all'))
    from.push(
      ...r.branches.values(),
      ...[...r.far.values()].flatMap((f) => [...f.seen.values()]),
      ...[...r.tags.values()].map((t) => t.id),
      ...(r.stash[0] ? [r.stash[0].id] : []),
    )
  const first = flag('--first-parent')
  // With files, a merge that took them from one side leads to that side only.
  const touch = (c: Commit, p?: string) => {
    const a = k.treeOf(p)
    return files.length
      ? changed(a, c.tree).filter((f) => files.some((x) => under(f, x)))
      : changed(a, c.tree)
  }
  const parents = (c: Commit) => {
    if (first) return c.parents.slice(0, 1)
    if (!files.length || c.parents.length < 2) return c.parents
    const same = c.parents.find((p) => !touch(c, p).length)
    return same ? [same] : c.parents
  }
  let all = walk(r, from, without, parents)
  if (files.length && flag('--follow')) {
    // The file may have had another name before.
    let name = files[0]
    all = all.filter((c) => {
      const a = k.treeOf(c.parents[0]),
        was = moved(a, c.tree).get(name),
        hit = a.get(name) !== c.tree.get(name)
      if (was) name = was
      return hit
    })
  } else if (files.length)
    all = all.filter((c) =>
      c.parents.length ? c.parents.every((p) => touch(c, p).length) : touch(c).length > 0,
    )
  if (flag('--merges')) all = all.filter((c) => c.parents.length > 1)
  if (flag('--no-merges')) all = all.filter((c) => c.parents.length < 2)
  const like = (word: string | undefined, text: (c: Commit) => string) => {
    if (!word) return
    const re = new RegExp(word, flag('-i', '--regexp-ignore-case') ? 'i' : '')
    all = all.filter((c) => re.test(text(c)))
  }
  like(k.value('--author'), (c) => `${c.who} <${c.mail}>`)
  like(k.value('--grep'), (c) => c.say)
  // With -S, only the commits that changed how often a text occurs
  const word = k.rest
      .map((a, i) => (a === '-S' ? k.rest[i + 1] : a.startsWith('-S') ? a.slice(2) : ''))
      .find(Boolean),
    often = (t: Tree, p: string) => (t.get(p) ?? '').split(word!).length
  if (word)
    all = all.filter((c) => {
      const a = k.treeOf(c.parents[0])
      return c.parents.length < 2 && changed(a, c.tree).some((p) => often(a, p) !== often(c.tree, p))
    })
  const kind = k.value('--diff-filter')
  if (kind)
    all = all.filter((c) => {
      const hit = touch(c, c.parents[0]),
        pick = (t: Tree) => new Map([...t].filter(([p]) => hit.includes(p))),
        [a, b] = [pick(k.treeOf(c.parents[0])), pick(c.tree)],
        pairs = moved(a, b),
        from = new Set(pairs.values())
      return hit.some((p) => !from.has(p) && kind.includes(pairs.has(p) ? 'R' : letterOf(a, b, p)))
    })
  const n = +(
    k.value('-n', '--max-count') ??
    k.rest.map((a) => a.match(/^-(?:n|-max-count=)?(\d+)$/)?.[1]).find(Boolean) ??
    Infinity
  )
  all = all.slice(0, n)
  return flag('--reverse') ? all.reverse() : all
}
const letterOf = (a: Tree, b: Tree, p: string) => (!a.has(p) ? 'A' : !b.has(p) ? 'D' : 'M')
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
export const stampOf = (at: number, style?: string) => {
  const d = new Date(at * 1000).toISOString()
  if (style === 'short') return d.slice(0, 10)
  if (style === 'iso') return `${d.slice(0, 10)} ${d.slice(11, 19)} +0000`
  if (style?.startsWith('format:'))
    return style
      .slice(7)
      .replaceAll('%H', d.slice(11, 13))
      .replaceAll('%M', d.slice(14, 16))
      .replaceAll('%d', d.slice(8, 10))
      .replaceAll('%b', months[+d.slice(5, 7) - 1])
      .replaceAll('%a', date(at).slice(0, 3))
  return date(at)
}
const ago = (seconds: number) => {
  for (const [n, name] of [
    [86400 * 7, 'week'],
    [86400, 'day'],
    [3600, 'hour'],
    [60, 'minute'],
  ] as const)
    if (seconds >= n * 1.5) return `${Math.round(seconds / n)} ${name}s ago`
  return `${seconds} second${s(seconds)} ago`
}
function shaped(k: Kit, c: Commit, form: string) {
  const by = c.by ?? c,
    style = k.value('--date'),
    [head, ...body] = c.say.split('\n\n')
  const parts: Record<string, () => string> = {
    H: () => c.id,
    h: () => short(c.id),
    P: () => c.parents.join(' '),
    p: () => c.parents.map(short).join(' '),
    an: () => c.who,
    ae: () => c.mail,
    ad: () => stampOf(c.at, style),
    ar: () => ago(k.stamp() - c.at),
    cn: () => by.who,
    ce: () => by.mail,
    cd: () => stampOf(by.at, style),
    cr: () => ago(k.stamp() - by.at),
    s: () => head.replaceAll('\n', ' '),
    b: () => (body.length ? body.join('\n\n') + '\n' : ''),
    B: () => c.say + '\n',
    d: () => refs(k.r, c.id),
    D: () => refs(k.r, c.id).slice(2, -1),
    n: () => '\n',
    '%': () => '%',
  }
  return form
    .replace(/%C(?:\([^)]*\)|red|green|blue|reset|yellow)/g, '')
    .replace(/%(a[nedr]|c[nedr]|[HhPpsbBdDn%])/g, (_, x) => parts[x]())
}
// The changes of a commit in the form that was asked for
function details(k: Kit, c: Commit, only: string[] = []): string[] {
  const { flag } = k,
    a = k.treeOf(c.parents[0]),
    all = changed(a, c.tree).filter((p) => !only.length || only.some((x) => under(p, x))),
    pick = (t: Tree) => new Map([...t].filter(([p]) => all.includes(p))),
    pairs = moved(a, c.tree),
    from = new Set(pairs.values())
  if (flag('--stat')) return stat(pick(a), pick(c.tree))
  if (flag('--shortstat')) return [sum(counts(pick(a), pick(c.tree)))]
  if (flag('--name-only')) return all.filter((p) => !from.has(p))
  if (flag('--name-status'))
    return all
      .filter((p) => !from.has(p))
      .map((p) => (pairs.has(p) ? `R100\t${pairs.get(p)}\t${p}` : `${letterOf(a, c.tree, p)}\t${p}`))
  const rows = all.flatMap((p) => patch(p, a.get(p), c.tree.get(p)))
  return flag('--word-diff') ? wordly(rows) : rows
}
const asked = (k: Kit) =>
  k.flag('-p', '--patch', '--stat', '--shortstat', '--name-only', '--name-status', '--word-diff')

function log(k: Kit) {
  const { r, say, flag } = k
  if (!k.tip) stop(`fatal: your current branch '${k.where()}' does not have any commits yet`)
  const form = k.value('--format', '--pretty'),
    one = flag('--oneline') || form === 'oneline',
    custom = form && !['oneline', 'short', 'medium', 'full'].includes(form)
  const line = (c: Commit) =>
    custom
      ? shaped(k, c, form.replace(/^t?format:/, ''))
      : `${short(c.id)}${decorated(k) ? refs(r, c.id) : ''} ${title(c)}`
  if (flag('-g', '--walk-reflogs')) {
    const n = +(k.rest.map((a) => a.match(/^-n?(\d+)$/)?.[1]).find(Boolean) ?? Infinity)
    ;(r.logs.get('HEAD') ?? [])
      .slice(0, n)
      .forEach((m, i) =>
        say.push(`${short(m.id)}${decorated(k) ? refs(r, m.id) : ''} HEAD@{${i}}: ${m.say}`),
      )
    return
  }
  const all = chosen(k),
    { files } = sorted(k, ['-n', '--max-count', '-S', '-L', '--author', '--grep']),
    more = (c: Commit) => (asked(k) && c.parents.length < 2 ? details(k, c, files) : [])
  if (flag('--graph') && all.length) {
    const text = (c: Commit) => {
      if (one || custom) return [...line(c).split('\n'), ...more(c)]
      const at = say.length
      k.full(c)
      const own = say.splice(at)
      return [...own, ...(more(c).length ? ['', ...more(c)] : [])]
    }
    const parents = flag('--first-parent') ? (c: Commit) => c.parents.slice(0, 1) : undefined
    say.push(...graph(all, text, parents, !one && !custom))
    return
  }
  all.forEach((c, i) => {
    if (one || custom) {
      const own = more(c)
      if (custom && form.startsWith('format:') && i) say.push(say.pop()!)
      say.push(...line(c).split('\n'))
      if (custom && own.length) say.push('')
      say.push(...own)
      return
    }
    if (i) say.push('')
    k.full(c)
    const own = more(c)
    if (own.length) say.push('', ...own)
  })
}
function diff(k: Kit) {
  const { r, say, flag, tip } = k,
    { revs, files } = sorted(k),
    staged = flag('--staged', '--cached')
  let a: Tree, b: Tree
  if (revs.length === 2) [a, b] = revs.map((x) => k.treeOf(k.need(x))) as [Tree, Tree]
  else if (revs[0]?.includes('..')) {
    const { from, to } = range(k, revs[0])
    ;[a, b] = [k.treeOf(from), k.treeOf(to)]
  } else {
    a = revs.length ? k.treeOf(k.need(revs[0])) : staged ? k.treeOf(tip) : r.stage
    b = staged ? r.stage : new Map([...k.seen()].filter(([p]) => r.stage.has(p) || a.has(p)))
  }
  const bad = r.merging && !revs.length && !staged ? r.merging.conflicts : new Set<string>(),
    only = (p: string) => !files.length || files.some((x) => under(p, x)),
    kind = k.value('--diff-filter')
  let list = [...new Set([...changed(a, b), ...bad])].filter(only).sort()
  if (kind) list = list.filter((p) => kind.includes(bad.has(p) ? 'U' : letterOf(a, b, p)))
  const pick = (t: Tree) => new Map([...t].filter(([p]) => list.includes(p)))
  if (flag('--quiet', '--exit-code') && !flag('--name-only', '--stat')) return list.length ? 1 : 0
  const pairs = moved(pick(a), pick(b)),
    from = new Set(pairs.values())
  if (flag('--name-only')) say.push(...list.flatMap((p) => (bad.has(p) && !kind ? [p, p] : [p])))
  else if (flag('--name-status')) say.push(...list.map((p) => `${letterOf(a, b, p)}\t${p}`))
  else if (flag('--stat')) say.push(...stat(pick(a), pick(b)))
  else if (flag('--shortstat')) say.push(sum(counts(pick(a), pick(b))))
  else {
    const rows = list.flatMap((p) => {
      if (from.has(p)) return []
      const was = pairs.get(p)
      if (was)
        return [
          `diff --git a/${was} b/${p}`,
          'similarity index 100%',
          `rename from ${was}`,
          `rename to ${p}`,
        ]
      const three = bad.has(p) && r.merging!.sides?.get(p)
      return three
        ? combined(p, b.get(p) ?? '', three[1] ?? '', three[2] ?? '')
        : patch(p, a.get(p), b.get(p))
    })
    say.push(...(flag('--word-diff') ? wordly(rows) : rows))
  }
}
function show(k: Kit) {
  const { r, say } = k,
    { revs, files } = (() => {
      const words = k.plain(['--format', '--date'])
      return words[0]?.includes(':') && !words[0].startsWith(':/')
        ? { revs: words, files: [] }
        : sorted(k)
    })()
  // One file as it was at some point: git show HEAD~1:prices.py
  const [, at, file] = revs[0]?.match(/^([^:]*):(.+)$/) ?? []
  if (file && !revs[0].startsWith(':/')) {
    const tree = at ? k.treeOf(k.need(at, `fatal: invalid object name '${at}'.`)) : r.stage
    const text =
      tree.get(file) ??
      stop(
        k.seen().has(file)
          ? `fatal: path '${file}' exists on disk, but not in '${at}'`
          : `fatal: path '${file}' does not exist in '${at}'`,
      )
    say.push(...lines(text))
    return
  }
  for (const name of revs.length ? revs : ['HEAD']) {
    const c = k.get(k.need(name, k.lost(name))),
      form = k.value('--format', '--pretty'),
      tag = r.tags.get(name),
      one = k.flag('--oneline')
    if (tag?.note !== undefined) {
      say.push('tag ' + name)
      if (!one)
        say.push(
          `Tagger: ${tag.own?.who ?? c.who} <${tag.own?.mail ?? c.mail}>`,
          `Date:   ${date(tag.at ?? c.at)}`,
        )
      say.push('', tag.note, ...(one ? [] : ['']))
    }
    if (form) say.push(...shaped(k, c, form.replace(/^t?format:/, '')).split('\n'))
    else if (one) say.push(`${short(c.id)}${decorated(k) ? refs(r, c.id) : ''} ${title(c)}`)
    else k.full(c)
    if (k.flag('-s', '--no-patch')) continue
    const own =
      c.parents.length < 2 || k.flag('--stat', '--name-only', '--name-status')
        ? details(k, c, files)
        : changed(k.treeOf(c.parents[0]), c.tree)
            .filter((p) => k.treeOf(c.parents[1]).get(p) !== c.tree.get(p))
            .flatMap((p) =>
              combined(
                p,
                c.tree.get(p) ?? '',
                k.treeOf(c.parents[0]).get(p) ?? '',
                k.treeOf(c.parents[1]).get(p) ?? '',
                true,
              ),
            )
    if (own.length || (c.parents.length > 1 && !one)) say.push(...(one && !form ? [] : ['']), ...own)
  }
}
function commitAll(k: Kit) {
  const { r, rest, say, flag } = k,
    said: string[] = [],
    words: string[] = []
  let by: string | undefined, fix: string | undefined, squash: string | undefined
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i]
    if (/^-[a-zA-Z]*m$/.test(a) || a === '--message') {
      said.push(rest[++i] ?? stop("error: switch `m' requires a value", 129))
      if (a !== '-m' && a !== '--message') words.push(a.slice(0, -1))
    } else if (a.startsWith('--message=')) said.push(a.slice(10))
    else if (a === '--author') by = rest[++i]
    else if (a.startsWith('--author=')) by = a.slice(9)
    else if (a === '--fixup') fix = rest[++i]
    else if (a.startsWith('--fixup=')) fix = a.slice(8)
    else if (a === '--squash') squash = rest[++i]
    else if (a === '-F') {
      const f = rest[++i]
      said.push((f === '-' ? k.h.stdin : (k.h.text(f) ?? '')).replace(/\n+$/, ''))
    } else words.push(a)
  }
  if (words.some((a) => /^-[a-z]*a[a-z]*$/.test(a) || a === '--all')) {
    const work = k.seen()
    for (const p of new Set([...r.stage.keys(), ...(r.merging?.conflicts ?? [])]))
      if (work.has(p)) r.stage.set(p, work.get(p)!)
      else r.stage.delete(p)
    r.merging?.conflicts.clear()
  }
  const m = r.merging
  if (m?.conflicts.size) {
    say.push(...[...m.conflicts].map((p) => 'U\t' + p))
    stop(['error: Committing is not possible because you have unmerged files.', ...unmerged].join('\n'))
  }
  const amend = flag('--amend'),
    tip = headOf(r),
    last = amend ? k.get(tip ?? stop('fatal: You have nothing to amend.')) : undefined,
    merging = m && m.kind !== 'stash' ? m : undefined
  if (!merging && !changed(k.treeOf(amend ? last!.parents[0] : tip), r.stage).length)
    if (!flag('--allow-empty') && !(amend && last!.parents.length !== 1)) {
      if (amend) {
        k.err.push(
          'You asked to amend the most recent commit, but doing so would make',
          'it empty. You can repeat your command with --allow-empty, or you can',
          'remove the commit entirely with "git reset HEAD^".',
        )
        say.push(k.where() === 'detached HEAD' ? '' : `On branch ${k.where()}`, 'No changes')
      } else status(k, true)
      return 1
    }
  let text = said.length ? said.join('\n\n') : undefined
  if (fix) text = 'fixup! ' + title(k.get(k.need(fix, `fatal: could not lookup commit ${fix}`)))
  if (squash) text = 'squash! ' + title(k.get(k.need(squash)))
  if (text === undefined && merging)
    text =
      merging.say +
      (merging.torn?.length && flag('--no-edit')
        ? `\n\n# Conflicts:\n${merging.torn.map((p) => '#\t' + p).join('\n')}`
        : '')
  if (text === undefined && !amend)
    stop('error: This practice git has no editor. Write the message behind -m.', 1)
  if (text !== undefined && !text.trim()) {
    k.err.push('Aborting commit due to empty commit message.')
    return 1
  }
  const own = by?.match(/^(.*?) *<(.*)>$/),
    like = last ?? (merging?.kind === 'cherry-pick' ? k.r.commits.get(merging.id) : undefined)
  const c = k.make({
    say: text ?? last!.say,
    parents: last
      ? last.parents
      : [
          ...(tip ? [tip] : []),
          ...(merging && (merging.kind ?? 'merge') === 'merge' ? [merging.id] : []),
        ],
    tree: r.stage,
    like: own
      ? ({ ...(like ?? {}), who: own[1], mail: own[2], at: like?.at ?? k.stamp() } as Commit)
      : like,
    why: amend
      ? 'commit (amend)'
      : merging && merging.kind !== 'revert' && merging.kind !== 'rebase'
        ? `commit (${merging.kind ?? 'merge'})`
        : undefined,
  })
  const picked = merging?.kind === 'cherry-pick'
  r.merging = undefined
  if (r.plan && r.plan.kind !== 'rebase') r.plan = undefined
  k.report(c, amend || picked)
}
export function merge(k: Kit, as = 'merge', text?: string): number | void {
  const { r, say, err, flag, tip } = k
  if (flag('--abort')) {
    if (!r.merging || (r.merging.kind ?? 'merge') !== 'merge')
      stop('fatal: There is no merge to abort (MERGE_HEAD missing).')
    k.lay(new Map([...r.stage, ...k.treeOf(tip)]))
    k.lay(k.treeOf(tip))
    r.merging = undefined
    r.was = tip
    k.note('HEAD', tip!, 'reset: moving to HEAD')
    return
  }
  if (flag('--continue')) {
    if (!r.merging || (r.merging.kind ?? 'merge') !== 'merge')
      stop('fatal: There is no merge in progress (MERGE_HEAD missing).')
    k.rest.splice(0, k.rest.length)
    return commitAll(k)
  }
  if (r.merging?.conflicts.size)
    stop(['error: Merging is not possible because you have unmerged files.', ...unmerged].join('\n'))
  if (r.merging)
    stop(
      'fatal: You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.',
    )
  const name =
      k.plain(['-m', '-X', '--strategy-option', '-s'])[0] ??
      ('branch' in r.head && r.up.has(r.head.branch)
        ? '@{u}'
        : stop('fatal: No remote for the current branch.')),
    id = find(r, name)
  if (!id) return stop(`merge: ${name} - not something we can merge`, 1)
  if (!tip) {
    k.lay(k.treeOf(id))
    k.move(id, `${as}: Fast-forward`)
    return
  }
  if (ancestors(r, tip).has(id)) {
    if (!k.quiet) say.push('Already up to date.')
    return
  }
  const direct = ancestors(r, id).has(tip),
    ff = k.cfg('merge.ff')
  if (!direct && (flag('--ff-only') || ff === 'only')) return refuse(k)
  const old = k.treeOf(tip),
    why = as === 'merge' ? `merge ${name}` : as
  if (flag('--squash')) {
    k.mind(k.treeOf(id), 'merge')
    const m = join(r, tip, id, name, undefined, k.how())
    if (direct) {
      say.push(`Updating ${short(tip)}..${short(id)}`, 'Fast-forward')
      say.push('Squash commit -- not updating HEAD', ...stat(old, m.tree), ...modes(counts(old, m.tree)))
      k.lay(m.tree)
      return
    }
    if (m.conflicts.size)
      k.halt({ ...m, id, name, kind: 'stash', say: '', torn: [...m.conflicts] }, m.tree)
    else k.lay(m.tree)
    say.push(...m.say, 'Squash commit -- not updating HEAD')
    say.push(
      m.conflicts.size
        ? 'Automatic merge failed; fix conflicts and then commit the result.'
        : 'Automatic merge went well; stopped before committing as requested',
    )
    return m.conflicts.size ? 1 : 0
  }
  if (direct && !flag('--no-ff') && ff !== 'false') {
    if (!k.quiet) say.push(`Updating ${short(tip)}..${short(id)}`)
    k.mind(k.treeOf(id), 'merge')
    if (!k.quiet)
      say.push('Fast-forward', ...stat(old, k.treeOf(id)), ...modes(counts(old, k.treeOf(id))))
    const staged = [...r.stage].filter(([p, t]) => old.get(p) !== t),
      work = k.seen(),
      mine = [...work].filter(([p, t]) => old.has(p) && old.get(p) !== t)
    k.lay(k.treeOf(id))
    for (const [p, t] of mine) k.put(r, k.root + '/' + p, t)
    for (const [p, t] of staged) r.stage.set(p, t)
    r.was = tip
    k.move(id, `${why}: Fast-forward`)
    return
  }
  k.mind(k.treeOf(id), 'merge')
  const m = join(r, tip, id, name, undefined, k.how()),
    into = ['main', 'master'].includes(k.where()) ? '' : ` into ${k.where()}`,
    kind = r.branches.has(name)
      ? `branch '${name}'`
      : r.tags.has(name)
        ? `tag '${name}'`
        : /^[^/]+\/./.test(name)
          ? `remote-tracking branch '${name}'`
          : `commit '${name}'`,
    said = k.value('-m') ?? text ?? `Merge ${kind}${into}`
  const mine = [...k.seen()].filter(([p, t]) => old.has(p) && old.get(p) !== t)
  if (m.conflicts.size) {
    k.halt({ ...m, id, name, kind: 'merge', say: said, torn: [...m.conflicts] }, m.tree)
    for (const [p, t] of mine) k.put(r, k.root + '/' + p, t)
    say.push(...m.say, 'Automatic merge failed; fix conflicts and then commit the result.')
    return 1
  }
  r.was = tip
  k.lay(m.tree)
  for (const [p, t] of mine) k.put(r, k.root + '/' + p, t)
  if (flag('--no-commit')) {
    r.merging = { id, name, kind: 'merge', say: said, conflicts: new Set() }
    say.push(...m.say, 'Automatic merge went well; stopped before committing as requested')
    return
  }
  // The reflog says how the merge was made and not what it says.
  const c = k.make({ say: said, parents: [tip, id], tree: m.tree, why })
  for (const ref of ['HEAD', 'branch' in r.head ? r.head.branch : 'HEAD'])
    r.logs.get(ref)![0].say = `${why}: Merge made by the 'ort' strategy.`
  if (!k.quiet)
    say.push(
      ...m.say,
      "Merge made by the 'ort' strategy.",
      ...stat(old, c.tree),
      ...modes(counts(old, c.tree)),
    )
  void err
}
export const refuse = (k: Kit) => {
  k.err.push(
    "hint: Diverging branches can't be fast-forwarded, you need to either:",
    'hint: ',
    'hint: \tgit merge --no-ff',
    'hint: ',
    'hint: or:',
    'hint: ',
    'hint: \tgit rebase',
    'hint: ',
    'hint: Disable this message with "git config advice.diverging false"',
  )
  return stop('fatal: Not possible to fast-forward, aborting.')
}
// Takes files from one side of a conflict, or from another commit
function sides(k: Kit, files: string[], which: 'ours' | 'theirs') {
  const m = k.r.merging
  for (const f of files)
    k.h.write(
      `${k.root}/${k.inside}${f}`,
      m?.sides?.get(k.inside + f)?.[which === 'ours' ? 1 : 2] ??
        stop(`error: path '${f}' does not have ${which === 'ours' ? 'our' : 'their'} version`, 1),
    )
  return files.length
}
function take(k: Kit, files: string[], from: Tree, o: { stage: boolean; desk: boolean }) {
  let n = 0
  for (const p of files) {
    const hit = [...new Set([...from.keys(), ...k.r.stage.keys()])].filter((f) => under(f, k.inside + p))
    if (!hit.length) stop(`error: pathspec '${p}' did not match any file(s) known to git`, 1)
    const work = k.seen(true)
    for (const f of hit) {
      const text = from.get(f)
      if (o.desk && work.get(f) !== text) {
        n++
        if (text === undefined) k.h.remove(`${k.root}/${f}`)
        else k.put(k.r, `${k.root}/${f}`, text)
      }
      if (o.stage)
        if (text === undefined) k.r.stage.delete(f)
        else k.r.stage.set(f, text)
    }
  }
  return n
}
function turn(k: Kit, what: 'switch' | 'checkout') {
  const { r, rest, err, say, tip } = k,
    hush = k.quiet,
    at = rest.findIndex((a) => /^-q?[cbCB]$/.test(a) || a === '--create' || a === '--force-create')
  if (what === 'checkout') {
    const cut = rest.indexOf('--'),
      words = (cut < 0 ? k.plain() : rest.slice(0, cut).filter((a) => a[0] !== '-')).filter(Boolean)
    if (k.flag('--ours', '--theirs')) {
      const n = sides(k, cut < 0 ? words : rest.slice(cut + 1), k.flag('--ours') ? 'ours' : 'theirs')
      if (!hush) err.push(`Updated ${n} path${s(n)} from the index`)
      return
    }
    if (k.flag('--merge', '-m', '--conflict')) {
      const files = cut < 0 ? words : rest.slice(cut + 1),
        style = k.value('--conflict') ?? k.how().style
      for (const f of files) {
        const [was, a, b] =
          r.merging?.sides?.get(k.inside + f) ?? stop(`error: path '${f}' is not unmerged`, 1)
        const m = blend(was ?? '', a ?? '', b ?? '', ['ours', 'theirs'], {
          style: style === 'merge' ? undefined : style,
          old: 'base',
        })
        k.put(r, `${k.root}/${k.inside}${f}`, m.text)
        r.merging!.conflicts.add(k.inside + f)
      }
      err.push(`Recreated ${files.length} merge conflict${s(files.length)}`)
      return
    }
    const rev = words[0] && find(r, words[0]) ? words[0] : undefined,
      files = cut >= 0 ? rest.slice(cut + 1) : rev ? words.slice(1) : words
    if (at < 0 && files.length && (cut >= 0 || rev || files.every((f) => r.stage.has(k.inside + f)))) {
      const tree = rev ? k.treeOf(find(r, rev)) : r.stage,
        n = take(k, files, tree, { stage: !!rev, desk: true })
      if (cut < 0 && !hush)
        err.push(`Updated ${n} path${s(n)} from ${rev ? short(hex(treeId(tree))) : 'the index'}`)
      return
    }
  }
  if (k.flag('--orphan')) {
    const name = k.value('--orphan')!,
      last = r.head
    if ('id' in last && !hush)
      err.push(`Previous HEAD position was ${short(last.id)} ${title(k.get(last.id))}`)
    if (what === 'switch') k.lay(new Map())
    r.head = { branch: name }
    if (!hush) err.push(`Switched to a new branch '${name}'`)
    return
  }
  if (at >= 0) {
    const name = rest[at + 1],
      force = /[CB]$/.test(rest[at]) || rest[at] === '--force-create',
      had = r.branches.has(name),
      from = rest.slice(at + 2).find((a) => a[0] !== '-')
    if (had && !force) stop(`fatal: a branch named '${name}' already exists`)
    const id = from ? k.need(from, `fatal: invalid reference: ${from}`) : tip
    const last = k.where() === 'detached HEAD' ? tip! : k.where()
    if (id && id !== tip) {
      const q = err.length
      k.go(id, { branch: name }, name)
      err.length = q
      r.logs.get('HEAD')!.shift()
    }
    r.before = last
    r.head = { branch: name }
    if (id) {
      r.branches.set(name, id)
      k.note('HEAD', id, `checkout: moving from ${last} to ${name}`)
      k.note(
        name,
        id,
        had ? `branch: Reset to ${from ?? 'HEAD'}` : `branch: Created from ${from ?? 'HEAD'}`,
      )
    }
    follow(k, name, from)
    if (!hush)
      err.push(had ? `Switched to and reset branch '${name}'` : `Switched to a new branch '${name}'`)
    return
  }
  const name =
    k.plain()[0] === '-' || k.plain()[0] === '@{-1}'
      ? (r.before ?? stop('fatal: invalid reference: @{-1}'))
      : (k.plain()[0] ??
        (k.flag('--detach', '-d') ? 'HEAD' : stop('fatal: missing branch or commit argument')))
  const loose = k.flag('--detach', '-d')
  if (r.plan?.kind === 'rebase' && !loose)
    stop(
      'fatal: cannot switch branch while rebasing\nConsider "git rebase --quit" or "git worktree add".',
    )
  if (r.merging?.conflicts.size) {
    for (const p of r.merging.conflicts) say.push(`${p}: needs merge`)
    stop('error: you need to resolve your current index first', 1)
  }
  if (r.branches.has(name) && !loose) {
    if (name === k.where()) {
      r.before = name
      k.note('HEAD', k.tip!, `checkout: moving from ${name} to ${name}`)
      if (!hush) err.push(`Already on '${name}'`)
    } else k.go(r.branches.get(name)!, { branch: name }, name, `Switched to branch '${name}'`)
    if (!hush) say.push(...tracking(r, name))
    return
  }
  const id = find(r, name),
    far = [...r.far].filter(([, f]) => f.seen.has(name))
  if (!id && far.length === 1 && !loose) {
    // A branch that only the server has gets one of its own here.
    const [[from, f]] = far
    k.go(f.seen.get(name)!, { branch: name }, name)
    r.branches.set(name, f.seen.get(name)!)
    k.note(name, f.seen.get(name)!, `branch: Created from refs/remotes/${from}/${name}`)
    r.up.set(name, { at: from, branch: name })
    say.push(`branch '${name}' set up to track '${from}/${name}'.`)
    if (!hush) err.push(`Switched to a new branch '${name}'`)
    return
  }
  if (!id)
    return stop(
      what === 'switch'
        ? `fatal: invalid reference: ${name}`
        : `error: pathspec '${name}' did not match any file(s) known to git`,
      what === 'switch' ? 128 : 1,
    )
  if (what === 'switch' && !loose)
    stop(
      `fatal: a branch is expected, got ${r.tags.has(name) ? 'tag' : /^[^/]+\/./.test(name) ? 'remote branch' : 'commit'} '${name}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.`,
    )
  k.go(id, { id, start: id, name: name === 'HEAD' ? undefined : name }, name === '@' ? 'HEAD' : name)
  if (!hush) {
    if (what === 'checkout' && !loose) err.push(...detached(name))
    err.push(`HEAD is now at ${short(id)} ${title(k.get(id))}`)
  }
}
// A branch that starts at origin/main follows it from then on.
function follow(k: Kit, name: string, from?: string) {
  const m = from?.match(/^([^/]+)\/(.+)$/)
  if (!m || !k.r.far.get(m[1])?.seen.has(m[2]) || k.flag('--no-track')) return
  k.r.up.set(name, { at: m[1], branch: m[2] })
  if (!k.quiet) k.say.push(`branch '${name}' set up to track '${from}'.`)
}
function branch(k: Kit) {
  const { r, say, flag } = k
  if (flag('-d', '-D', '--delete')) {
    for (const b of k.plain()) {
      if (flag('-r')) {
        const [at, ...n] = b.split('/')
        r.far.get(at)?.seen.delete(n.join('/')) ||
          stop(`error: remote-tracking branch '${b}' not found.`, 1)
        say.push(`Deleted remote-tracking branch ${b}.`)
        continue
      }
      const id = r.branches.get(b) ?? stop(`error: branch '${b}' not found.`, 1)
      if (b === k.where()) stop(`error: Cannot delete branch '${b}' checked out at '${k.root}'`, 1)
      const up = r.up.get(b),
        safe = (up && r.far.get(up.at)?.seen.get(up.branch)) ?? k.tip!
      if (!flag('-D', '--force') && !ancestors(r, safe).has(id))
        stop(
          `error: the branch '${b}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${b}'`,
          1,
        )
      r.branches.delete(b)
      r.logs.delete(b)
      r.up.delete(b)
      if (!k.quiet) say.push(`Deleted branch ${b} (was ${short(id)}).`)
    }
    return
  }
  if (flag('--show-current')) {
    if ('branch' in r.head) say.push(r.head.branch)
    return
  }
  if (flag('-m', '-M', '--move')) {
    const all = k.plain(),
      [from, to] = all.length > 1 ? all : [k.where(), all[0]],
      id = r.branches.get(from) ?? stop(`fatal: no branch named '${from}'`)
    if (r.branches.has(to) && !flag('-M')) stop(`fatal: a branch named '${to}' already exists`)
    r.branches.delete(from)
    r.branches.set(to, id)
    r.logs.set(to, r.logs.get(from) ?? [])
    r.logs.delete(from)
    k.note(to, id, `Branch: renamed refs/heads/${from} to refs/heads/${to}`)
    if (r.up.has(from)) r.up.set(to, r.up.get(from)!)
    r.up.delete(from)
    if ('branch' in r.head && r.head.branch === from) r.head = { branch: to }
    return
  }
  if (flag('-u', '--set-upstream-to')) {
    const up = k.value('-u', '--set-upstream-to')!,
      [at, ...n] = up.split('/'),
      name = k.plain(['-u', '--set-upstream-to'])[0] ?? k.where()
    if (!r.far.get(at)?.seen.has(n.join('/')))
      stop(`fatal: the requested upstream branch '${up}' does not exist`)
    r.up.set(name, { at, branch: n.join('/') })
    say.push(`branch '${name}' set up to track '${up}'.`)
    return
  }
  if (flag('--unset-upstream')) return void r.up.delete(k.plain()[0] ?? k.where())
  const listing = flag('--merged', '--no-merged', '--contains', '-l', '--list'),
    [name, at = 'HEAD'] = k.plain()
  if (name && !listing) {
    const force = flag('-f', '--force')
    if (r.branches.has(name) && !force) stop(`fatal: a branch named '${name}' already exists`)
    if (force && name === k.where())
      stop(`fatal: cannot force update the branch '${name}' used by worktree at '${k.root}'`)
    const id = k.need(at, `fatal: not a valid object name: '${at}'`),
      had = r.branches.has(name)
    r.branches.set(name, id)
    k.note(name, id, had ? `branch: Reset to ${at}` : `branch: Created from ${at}`)
    follow(k, name, at)
    return
  }
  const here = 'branch' in r.head ? r.head.branch : '',
    rows: { mark: string; name: string; id?: string; own?: string; to?: string }[] = []
  if (r.plan?.kind === 'rebase')
    rows.push({ mark: '*', name: `(no branch, rebasing ${r.plan.branch})`, id: k.tip })
  else if ('id' in r.head) {
    const { id, name } = r.head,
      start = r.head.start ?? id
    rows.push({
      mark: '*',
      name: `(HEAD detached ${id === start ? 'at' : 'from'} ${name && r.tags.has(name) ? name : short(start)})`,
      id,
    })
  }
  const byName = ([a]: [string, unknown], [b]: [string, unknown]) => (a < b ? -1 : 1)
  if (!flag('-r', '--remotes'))
    for (const [b, id] of [...r.branches].sort(byName))
      rows.push({ mark: b === here && r.plan?.kind !== 'rebase' ? '*' : ' ', name: b, id, own: b })
  if (flag('-a', '--all', '-r', '--remotes', '-av', '-avv')) {
    const pre = flag('-r', '--remotes') ? '' : 'remotes/'
    for (const [n, f] of [...r.far].sort(byName)) {
      if (f.head) rows.push({ mark: ' ', name: `${pre}${n}/HEAD`, to: `${n}/${f.head}` })
      for (const [b, id] of [...f.seen].sort(byName))
        rows.push({ mark: ' ', name: `${pre}${n}/${b}`, id })
    }
  }
  const against = k.value('--merged', '--no-merged', '--contains'),
    point =
      listing && !flag('-l', '--list')
        ? k.need(against ?? 'HEAD', `error: malformed object name ${against}`)
        : ''
  const some = rows.filter((x) => {
    if (!point) return !name || new RegExp('^' + name.replaceAll('*', '.*') + '$').test(x.name)
    if (!x.id) return false
    if (flag('--contains')) return ancestors(r, x.id).has(point)
    return ancestors(r, point).has(x.id) === flag('--merged')
  })
  const wide = Math.max(...some.map((x) => x.name.length)),
    v = flag('-v', '-vv', '-av', '-avv')
  for (const x of some) {
    const way = x.own && flag('-vv', '-avv') ? apart(r, x.own) : undefined,
      gap =
        way && [way.ahead && `ahead ${way.ahead}`, way.behind && `behind ${way.behind}`].filter(Boolean),
      up = way ? ` [${way.name}${way.gone ? ': gone' : gap!.length ? ': ' + gap!.join(', ') : ''}]` : ''
    say.push(
      `${x.mark} ${x.to ? `${v ? x.name.padEnd(wide) : x.name} -> ${x.to}` : v ? `${x.name.padEnd(wide)} ${short(x.id!)}${up} ${title(k.get(x.id!))}` : x.name}`,
    )
  }
}
function reset(k: Kit) {
  const { r, say, flag } = k,
    cut = k.rest.indexOf('--'),
    words = k.plain(),
    rev = words[0] && find(r, words[0]) ? words[0] : undefined,
    files = cut >= 0 ? k.rest.slice(cut + 1) : rev ? words.slice(1) : words
  const note = () => {
    if (k.quiet) return
    const work = k.seen(),
      open = [...r.stage.keys()].filter((p) => work.get(p) !== r.stage.get(p)).sort()
    if (open.length)
      say.push('Unstaged changes after reset:', ...open.map((p) => `${work.has(p) ? 'M' : 'D'}\t${p}`))
  }
  if (files.length) {
    const all = [...k.seen().keys(), ...r.stage.keys()]
    for (const f of files) if (!all.some((x) => under(x, k.inside + f))) stop(k.lost(f))
    take(k, files, k.treeOf(rev ? find(r, rev) : k.tip), { stage: true, desk: false })
    note()
    return
  }
  const id = rev ? find(r, rev)! : words[0] ? stop(k.lost(words[0])) : (k.tip ?? stop(k.lost('HEAD')))
  if (flag('--keep')) {
    const [torn] = k.dirty(k.treeOf(id))
    if (torn)
      stop(
        `error: Entry '${torn}' not uptodate. Cannot merge.\nfatal: Could not reset index file to revision '${words[0] ?? 'HEAD'}'.`,
      )
    k.mind(k.treeOf(id), 'checkout')
  }
  r.merging = undefined
  if (r.plan && r.plan.kind !== 'rebase') r.plan = undefined
  const mine = flag('--keep')
    ? [...k.seen()].filter(([p, t]) => k.treeOf(k.tip).has(p) && k.treeOf(k.tip).get(p) !== t)
    : []
  if (flag('--hard', '--keep')) k.lay(k.treeOf(id))
  for (const [p, t] of mine) k.put(r, k.root + '/' + p, t)
  if (flag('--hard')) {
    if (!k.quiet) say.push(`HEAD is now at ${short(id)} ${title(k.get(id))}`)
  } else if (!flag('--soft', '--keep')) {
    r.stage = new Map(k.treeOf(id))
    note()
  }
  r.was = k.tip
  k.move(id, `reset: moving to ${words[0] ?? 'HEAD'}`)
}
const core: Record<string, Command> = {
  config(k) {
    const map = k.flag('--global') ? k.git.config : k.r.config,
      words = k.plain(['--type']),
      key = words[0]?.toLowerCase()
    if (k.flag('--list', '-l')) {
      for (const [n, v] of [...k.git.config, ...k.r.config]) k.say.push(`${n}=${v}`)
      return
    }
    if (k.flag('--unset')) return void map.delete(key)
    if (key === 'get' || key === 'set') words.shift()
    const name = words[0]?.toLowerCase()
    if (!name) return
    if (words.length > 1) return void map.set(name, words[1])
    const v = k.cfg(name)
    if (v === undefined) return 1
    k.say.push(v)
  },
  status: (k) => status(k),
  add(k) {
    const { r, flag } = k,
      force = flag('-f', '--force'),
      work = k.seen(force),
      all = flag('-A', '--all', '-u') || k.plain().includes('.'),
      known = new Set([...work.keys(), ...r.stage.keys(), ...(r.merging?.conflicts ?? [])])
    if (!all && !k.plain().length) {
      k.err.push('Nothing specified, nothing added.', "hint: Maybe you wanted to say 'git add .'?")
      return
    }
    const no: string[] = []
    for (const a of all ? [''] : k.plain()) {
      const p = k.inside + a.replace(/^\.\//, '').replace(/\/$/, '')
      const hit = [...known].filter((f) => !a || under(f, p) || like(p, f))
      if (!hit.length && a) {
        if ([...k.seen(true).keys()].some((f) => under(f, p))) no.push(a)
        else stop(`fatal: pathspec '${a}' did not match any files`)
      }
      for (const f of hit) {
        if (flag('-u') && !r.stage.has(f)) continue
        if (work.has(f)) {
          r.stage.set(f, work.get(f)!)
          r.spare.add(work.get(f)!)
        } else r.stage.delete(f)
        r.merging?.conflicts.delete(f)
      }
    }
    if (!no.length) return
    k.err.push(
      'The following paths are ignored by one of your .gitignore files:',
      ...no,
      'hint: Use -f if you really want to add them.',
      'hint: Turn this message off by running',
      'hint: "git config advice.addIgnoredFile false"',
    )
    return 1
  },
  commit: commitAll,
  log,
  diff,
  show,
  branch,
  reset,
  merge: (k) => merge(k),
  switch: (k) => turn(k, 'switch'),
  checkout: (k) => turn(k, 'checkout'),
  grep(k) {
    const words = k.plain(['-e']),
      word = k.value('-e') ?? words.shift()!,
      name = words[0] && find(k.r, words[0]) ? words[0] : undefined,
      tree = name ? k.treeOf(find(k.r, name)) : k.seen(),
      re = k.flag('-i') ? new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : undefined
    if (words[0] && !name && ![...tree.keys()].some((f) => under(f, words[0]))) stop(k.lost(words[0]))
    const only = name ? words.slice(1) : words
    const found = [...tree]
      .filter(([p]) => !only.length || only.some((x) => under(p, x)))
      .flatMap(([p, t]) =>
        lines(t).flatMap((l, i) =>
          (re ? re.test(l) : l.includes(word))
            ? [(name ? name + ':' : '') + p + ':' + (k.flag('-n') ? i + 1 + ':' : '') + l]
            : [],
        ),
      )
    k.say.push(...found.sort((a, b) => (a.split(':')[0] < b.split(':')[0] ? -1 : 0)))
    return found.length ? 0 : 1
  },
  tag(k) {
    const { r, say, flag } = k
    if (flag('-d', '--delete')) {
      for (const t of k.plain()) {
        const had = r.tags.get(t) ?? stop(`error: tag '${t}' not found.`, 1)
        r.tags.delete(t)
        say.push(`Deleted tag '${t}' (was ${short(had.id)})`)
      }
      return
    }
    const [name, at = 'HEAD'] = k.plain(['-m', '--message'])
    if (!name || flag('-l', '--list', '-n')) {
      const like = name && new RegExp('^' + name.replaceAll('.', '\\.').replaceAll('*', '.*') + '$')
      for (const t of [...r.tags.keys()].sort())
        if (!like || like.test(t))
          say.push(
            flag('-n')
              ? t.padEnd(15) + ' ' + (r.tags.get(t)!.note ?? title(k.get(r.tags.get(t)!.id)))
              : t,
          )
      return
    }
    if (r.tags.has(name) && !flag('-f', '--force')) stop(`fatal: tag '${name}' already exists`)
    const was = r.tags.get(name)?.id
    const note = k.value('-m', '--message')
    if (flag('-a', '--annotate') && note === undefined)
      stop('error: This practice git has no editor. Write the message behind -m.', 1)
    const id = k.need(at),
      me = k.me(),
      // A tag with a message is an object of its own.
      text = `object ${id}\ntype commit\ntag ${name}\ntagger ${me.who} <${me.mail}> ${k.stamp('committer')} +0000\n\n${note}\n`
    r.tags.set(name, {
      id,
      note,
      at: k.stamp('committer'),
      own:
        note === undefined ? undefined : { id: stamped('tag', text), text, who: me.who, mail: me.mail },
    })
    if (was && was !== k.need(at)) say.push(`Updated tag '${name}' (was ${short(was)})`)
  },
  describe(k) {
    const { r, say, flag } = k,
      at = k.plain()[0] ?? 'HEAD',
      all = ancestors(r, k.need(at, k.lost(at))),
      any = flag('--tags')
    const marks = [...r.tags].filter(([, t]) => all.has(t.id) && (any || t.note !== undefined))
    if (!marks.length)
      stop(`fatal: No ${any ? 'names' : 'annotated tags'} found, cannot describe anything.`)
    const far = marks.map(([name, t]) => ({
      name,
      note: !!t.note,
      n: all.size - ancestors(r, t.id).size,
    }))
    far.sort((a, b) => a.n - b.n || +b.note - +a.note)
    const { name, n } = far[0]
    say.push(n && !flag('--abbrev=0') ? `${name}-${n}-g${short(find(r, at)!)}` : name)
  },
  restore(k) {
    const { r, flag } = k,
      from = k.value('-s', '--source'),
      staged = flag('-S', '--staged', '-SW', '-WS'),
      desk = flag('-W', '--worktree', '-SW', '-WS') || !staged,
      files = k.plain(['-s', '--source'])
    if (!files.length) stop('fatal: you must specify path(s) to restore')
    if (flag('--ours', '--theirs')) return void sides(k, files, flag('--ours') ? 'ours' : 'theirs')
    const tree = from
      ? k.treeOf(k.need(from, `fatal: could not resolve ${from}`))
      : staged
        ? k.treeOf(k.tip)
        : r.stage
    if (!staged)
      for (const p of files)
        if (![...tree.keys()].some((f) => under(f, k.inside + p)))
          stop(`error: pathspec '${p}' did not match any file(s) known to git`, 1)
    take(k, files, tree, { stage: staged, desk })
  },
  rm(k) {
    const { r, say } = k
    for (const p of k.plain()) {
      const hit = [...new Set([...r.stage.keys(), ...(r.merging?.conflicts ?? [])])].filter((f) =>
        under(f, k.inside + p),
      )
      if (!hit.length) stop(`fatal: pathspec '${p}' did not match any files`)
      const work = k.seen()
      const bad = hit.filter(
        (f) => work.has(f) && work.get(f) !== r.stage.get(f) && !r.merging?.conflicts.has(f),
      )
      if (bad.length && !k.flag('--cached', '-f', '-rf', '--force'))
        stop(
          `error: the following file${bad.length > 1 ? 's have' : ' has'} local modifications:\n${bad.map((f) => '    ' + f).join('\n')}\n(use --cached to keep the file, or -f to force removal)`,
          1,
        )
      for (const f of hit) {
        r.stage.delete(f)
        r.merging?.conflicts.delete(f)
        if (!k.flag('--cached')) k.h.remove(k.root + '/' + f)
        if (!k.quiet) say.push(`rm '${f}'`)
      }
    }
  },
}
const like = (pattern: string, file: string) =>
  /[*?]/.test(pattern) &&
  new RegExp(
    '^' +
      pattern
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replaceAll('*', '.*')
        .replaceAll('?', '.') +
      '$',
  ).test(file)

// The rules of .gitignore. The last one that fits decides, and ! takes something back.
export const ruling = (rules: string[], path: string) => {
  const parts = path.split('/')
  let at = -1
  rules.forEach((line, i) => {
    const l = line.trimEnd()
    if (!l || l[0] === '#') return
    const back = l[0] === '!',
      raw = back ? l.slice(1) : l,
      dir = raw.endsWith('/'),
      fixed = raw.replace(/\/$/, '').includes('/'),
      name = raw.replace(/^\/|\/$/g, ''),
      re = new RegExp(
        '^' +
          name
            .replace(/[.+^${}()|[\]\\]/g, '\\$&')
            .replaceAll('**/', '\u0001')
            .replaceAll('**', '\u0002')
            .replaceAll('*', '[^/]*')
            .replaceAll('?', '[^/]')
            .replaceAll('\u0001', '(?:.*/)?')
            .replaceAll('\u0002', '.*') +
          '$',
      )
    const hit = parts.some(
      (p, n) =>
        (re.test(parts.slice(0, n + 1).join('/')) || (!fixed && re.test(p))) &&
        (!dir || n < parts.length - 1),
    )
    if (hit) at = back ? -1 : i
  })
  return at
}
export const ignored = (rules: string[], path: string) => ruling(rules, path) >= 0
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
