import { apart, merge, refuse, type Command, type Git, type Kit } from './git.ts'
import { rebase } from './again.ts'
import { stock } from './deep.ts'
import {
  ancestors,
  changed,
  commit,
  find,
  fresh,
  headOf,
  s,
  short,
  stop,
  treeId,
  type Repo,
  type Tree,
} from './repo.ts'
import { hex } from './hash.ts'

// Other repositories: clone, fetch, pull and push. A server is a repository that nobody works in.

export const absolute = (p: string, cwd: string) => {
  const out: string[] = []
  for (const x of (p[0] === '/' ? p : cwd + '/' + p).split('/'))
    if (x === '..') out.pop()
    else if (x && x !== '.') out.push(x)
  return '/' + out.join('/')
}
// Every way to write the same address leads to one name.
export const place = (url: string, cwd = '/') => {
  const m = url.match(/^(?:https?:\/\/|git@|ssh:\/\/git@)([\w.-]+)[:/](.+?)(?:\.git)?\/?$/)
  return m ? `${m[1]}/${m[2]}` : absolute(url, cwd)
}
export function reach(git: Git, url: string, cwd: string): Repo | undefined {
  const at = place(url, cwd)
  return git.servers.get(at) ?? git.servers.get(at + '.git') ?? git.repos.get(at)
}
// The way git writes an address in what it prints
const plainly = (url: string) => url.replace(/^(?:ssh:\/\/)?git@([\w.-]+)[:/]/, '$1:')
const from = (url: string) => plainly(url).replace(/\.git\/?$/, '')
const missing = (url: string) =>
  /^https/.test(url)
    ? `remote: Repository not found.\nfatal: repository '${url.replace(/\/?$/, '/')}' not found`
    : /^(git@|ssh:)/.test(url)
      ? 'ERROR: Repository not found.\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.'
      : `fatal: '${url}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.`
// Takes over everything that a commit is built on
export function carry(a: Repo, b: Repo, id: string) {
  for (const x of ancestors(a, id)) b.commits.set(x, a.commits.get(x)!)
  for (const [k, n] of a.sizes) b.sizes.set(k, n)
  for (const [k, n] of a.lfs) b.lfs.set(k, n)
}
const row = (mark: string, what: string, a: string, b: string, wide: number, why = '') =>
  ` ${mark} ${what.padEnd(17)} ${wide ? a.padEnd(wide) : a} -> ${b}${why}`

export function fetchFrom(k: Kit, name: string, only?: string[], as = 'fetch'): Map<string, string> {
  const { r, err } = k,
    known = r.far.get(name),
    url = known?.url ?? name,
    there = known?.repo ?? reach(k.git, url, k.h.cwd)
  if (!there) return stop(missing(url))
  const got = new Map<string, string>(),
    rows: string[] = [],
    names = only?.length
      ? only.map((x) =>
          x
            .replace(/^\+/, '')
            .split(':')[0]
            .replace(/^refs\/heads\//, ''),
        )
      : [...there.branches.keys()].sort(),
    wide = Math.max(
      10,
      ...names.map((n) => n.length),
      ...(only?.length ? [] : [...there.tags.keys()].map((n) => n.length)),
    )
  if (known && k.flag('--prune', '-p') && !only?.length)
    for (const b of [...known.seen.keys()].sort())
      if (!there.branches.has(b)) {
        known.seen.delete(b)
        r.logs.delete(`${name}/${b}`)
        rows.push(row('-', '[deleted]', '(none)', `${name}/${b}`, wide))
      }
  for (const b of names) {
    const id =
      there.branches.get(b) ??
      there.tags.get(b.replace(/^refs\/tags\//, ''))?.id ??
      (b.startsWith('pull/') ? there.pulls?.get(+b.split('/')[1]) : undefined)
    if (!id) return stop(`fatal: couldn't find remote ref ${b}`)
    carry(there, r, id)
    got.set(b, id)
    if (only?.length) {
      rows.push(row('*', there.tags.has(b) ? 'tag' : 'branch', b, 'FETCH_HEAD', wide))
      // A name behind the colon gives the branch a place here.
      const to = only.find((x) => x.includes(':'))?.split(':')[1]
      if (to) {
        rows.pop()
        rows.push(row('*', '[new ref]', b, to, wide))
        r.branches.set(to, id)
        k.note(to, id, `fetch ${name} ${only[0]}: storing head`)
      }
    }
    const was = known?.seen.get(b)
    if (!known || was === id || !there.branches.has(b)) continue
    known.seen.set(b, id)
    const ref = `${name}/${b}`
    if (!was) {
      rows.push(row('*', '[new branch]', b, ref, wide))
      k.note(ref, id, `${as}: storing head`)
    } else if (ancestors(r, id).has(was)) {
      rows.push(row(' ', `${short(was)}..${short(id)}`, b, ref, wide))
      k.note(ref, id, `${as}: fast-forward`)
    } else {
      rows.push(row('+', `${short(was)}...${short(id)}`, b, ref, wide, '  (forced update)'))
      k.note(ref, id, `${as}: forced-update`)
    }
  }
  if (known && !only?.length)
    for (const [t, x] of [...there.tags].sort(([a], [b]) => (a < b ? -1 : 1)))
      if (!r.tags.has(t) && (r.commits.has(x.id) || k.flag('--tags'))) {
        carry(there, r, x.id)
        r.tags.set(t, x)
        rows.push(row('*', '[new tag]', t, t, wide))
      }
  if (rows.length && !k.quiet) err.push('From ' + from(url), ...rows)
  r.fetched = [...got.values()][0]
  return got
}
const usual = (k: Kit) =>
  ('branch' in k.r.head ? k.r.up.get(k.r.head.branch)?.at : undefined) ??
  (k.r.far.has('origin') || k.r.far.size !== 1 ? 'origin' : [...k.r.far.keys()][0])

const fetch: Command = (k) => {
  if (k.r.remote) return old(k)
  const [name = usual(k), ...only] = k.plain()
  if (k.flag('--all')) {
    for (const n of [...k.r.far.keys()].sort()) fetchFrom(k, n)
    return
  }
  if (!k.r.far.size && !k.plain().length) return
  fetchFrom(k, name, only)
}
const pull: Command = (k) => {
  if (k.r.remote) return old(k)
  const { r } = k,
    here = 'branch' in r.head ? r.head.branch : undefined,
    up = here ? r.up.get(here) : undefined,
    [name = up?.at ?? usual(k), wish] = k.plain(['-X']),
    way = k.flag('--rebase', '-r')
      ? true
      : k.flag('--no-rebase')
        ? false
        : k.flag('--ff-only')
          ? undefined
          : k.cfg('pull.rebase') === undefined
            ? undefined
            : k.cfg('pull.rebase') !== 'false',
    only = k.flag('--ff-only') || (k.cfg('pull.ff') === 'only' && !k.flag('--rebase', '--no-rebase'))
  if (r.merging?.conflicts.size)
    stop(
      [
        'error: Pulling is not possible because you have unmerged files.',
        "hint: Fix them up in the work tree, and then use 'git add/rm <file>'",
        'hint: as appropriate to mark resolution and make a commit.',
        'fatal: Exiting because of an unresolved conflict.',
      ].join('\n'),
    )
  if (r.merging)
    stop(
      'error: You have not concluded your merge (MERGE_HEAD exists).\nhint: Please, commit your changes before merging.\nfatal: Exiting because of unfinished merge.',
    )
  const work = k.seen(),
    open = [...r.stage].some(([p, t]) => work.get(p) !== t),
    ready = changed(k.treeOf(k.tip), r.stage).length > 0
  if (way && (open || ready) && !k.flag('--autostash') && k.cfg('rebase.autostash') !== 'true')
    stop(
      open
        ? 'error: cannot pull with rebase: You have unstaged changes.\nerror: Please commit or stash them.'
        : 'error: cannot pull with rebase: Your index contains uncommitted changes.\nerror: Please commit or stash them.',
    )
  const doing = ['pull', ...k.rest.filter((a) => a !== '-q' && a !== '--quiet')].join(' '),
    // FETCH_HEAD lines are only shown when a branch was asked for by name.
    got = fetchFrom(k, name, wish ? [wish] : undefined, doing)
  if (!wish && !up)
    stop(
      [
        'There is no tracking information for the current branch.',
        'Please specify which branch you want to merge with.',
        'See git-pull(1) for details.',
        '',
        '    git pull <remote> <branch>',
        '',
        'If you wish to set tracking information for this branch you can do so with:',
        '',
        `    git branch --set-upstream-to=${name}/<branch> ${here ?? 'HEAD'}`,
        '',
      ].join('\n'),
      1,
    )
  const branch = wish ?? up!.branch,
    id =
      got.get(branch) ??
      stop(
        `Your configuration specifies to merge with the ref 'refs/heads/${branch}'\nfrom the remote, but no such ref was fetched.`,
        1,
      ),
    tip = headOf(r)
  if (tip && ancestors(r, tip).has(id) && (!way || tip === id)) {
    if (!k.quiet) k.say.push('Already up to date.')
    return
  }
  const straight = !tip || ancestors(r, id).has(tip)
  if (!straight && only) return refuse(k)
  if (!straight && way === undefined && k.cfg('pull.ff') !== 'false' && !k.flag('--no-ff', '--ff')) {
    k.err.push(
      'hint: You have divergent branches and need to specify how to reconcile them.',
      'hint: You can do so by running one of the following commands sometime before',
      'hint: your next pull:',
      'hint: ',
      'hint:   git config pull.rebase false  # merge',
      'hint:   git config pull.rebase true   # rebase',
      'hint:   git config pull.ff only       # fast-forward only',
      'hint: ',
      'hint: You can replace "git config" with "git config --global" to set a default',
      'hint: preference for all repositories. You can also pass --rebase, --no-rebase,',
      'hint: or --ff-only on the command line to override the configured default per',
      'hint: invocation.',
    )
    return stop('fatal: Need to specify how to reconcile divergent branches.')
  }
  const flags = k.rest.filter((a) => /^(-q|--quiet|--autostash|--no-ff|--squash|--no-commit)$/.test(a))
  if (way && !straight) {
    k.rest.splice(0, k.rest.length, ...flags, id)
    k.doing = doing
    return rebase(k)
  }
  const x = k.value('-X')
  k.rest.splice(0, k.rest.length, ...flags, ...(x ? ['-X', x] : []), id)
  const url = r.far.get(name)?.url ?? name,
    into = !here || ['main', 'master'].includes(here) ? '' : ` into ${here}`
  return merge(k, doing, `Merge branch '${branch}' of ${from(url)}${into}`)
}
type Ref = { from?: string; id?: string; to: string; tag: boolean; force: boolean; show: string }
const push: Command = (k) => {
  if (k.r.remote) return old(k)
  const { r, err, flag, git } = k,
    here = 'branch' in r.head ? r.head.branch : undefined,
    words = k.plain(['-o', '--push-option']),
    name = words[0] ?? (here && r.up.get(here)?.at) ?? usual(k),
    far = r.far.get(name),
    url = far?.url ?? name
  if (!far && !words[0])
    stop(
      'fatal: No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>\n',
    )
  const there = far?.repo ?? reach(git, url, k.h.cwd)
  if (!there) return stop(missing(url))
  const asked = words.slice(1),
    list: Ref[] = []
  let track = flag('-u', '--set-upstream')
  if (flag('--all')) asked.push(...r.branches.keys())
  if (!asked.length && !flag('--tags', '--delete', '-d')) {
    if (!here)
      stop(
        `fatal: You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push ${name} HEAD:<name-of-remote-branch>\n`,
      )
    const up = r.up.get(here!)
    if (!up && k.cfg('push.autosetupremote') === 'true') track = true
    else if (!up && !words[0] && !track)
      stop(
        `fatal: The current branch ${here} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream ${name} ${here}\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.\n`,
      )
    else if (up && up.at === name && up.branch !== here)
      stop(
        `fatal: The upstream branch of your current branch does not match\nthe name of your current branch.  To push to the upstream branch\non the remote, use\n\n    git push ${name} HEAD:${up.branch}\n\nTo push to the branch of the same name on the remote, use\n\n    git push ${name} HEAD\n`,
      )
    asked.push(here!)
  }
  const bad: string[] = [],
    lease = flag('--force-with-lease'),
    force = flag('-f', '--force')
  for (const w of asked) {
    const x = w.replace(/^\+/, ''),
      [a, b] = x.includes(':') ? x.split(':') : [x, x],
      to = (b === 'HEAD' ? here! : b).replace(/^refs\/(heads|tags)\//, ''),
      hard = force || w[0] === '+'
    if (flag('--delete', '-d') || !a) {
      const tag = !there.branches.has(to)
      if (tag && !there.tags.has(to))
        bad.push(`error: unable to delete '${to}': remote ref does not exist`)
      else list.push({ to, tag, force: true, show: '' })
      continue
    }
    const tag = !r.branches.has(a) && r.tags.has(a),
      id = tag ? r.tags.get(a)!.id : find(r, a)
    if (!id) bad.push(`error: src refspec ${a} does not match any`)
    else list.push({ from: a, id, to, tag, force: hard, show: a })
  }
  if (flag('--tags'))
    for (const [t, x] of r.tags)
      if (there.tags.get(t)?.id !== x.id)
        list.push({ from: t, id: x.id, to: t, tag: true, force, show: t })
  const no = `error: failed to push some refs to '${plainly(url)}'`
  if (bad.length) {
    err.push(...bad)
    return stop(no, 1)
  }
  const rows: string[] = [],
    said: string[] = [],
    hint = new Set<'first' | 'behind' | 'other' | 'tag'>()
  let denied = false
  for (const x of list) {
    const was = x.tag ? there.tags.get(x.to)?.id : there.branches.get(x.to)
    if (!x.id) {
      const answer = there.guard?.({
        branch: x.to,
        was,
        from: r,
        who: k.me().who,
        force: true,
        tag: x.tag,
      })
      said.push(...(answer?.say ?? []))
      if (answer?.no) {
        rows.push(` ! ${'[remote rejected]'.padEnd(17)} ${x.to} (${answer.no})`)
        denied = true
        continue
      }
      if (x.tag) there.tags.delete(x.to)
      else {
        there.branches.delete(x.to)
        far?.seen.delete(x.to)
        r.logs.delete(`${name}/${x.to}`)
      }
      rows.push(` - ${'[deleted]'.padEnd(17)} ${x.to}`)
      continue
    }
    if (was === x.id) {
      if (track && !x.tag) far?.seen.set(x.to, x.id)
      continue
    }
    const known = was && r.commits.has(was),
      ahead = !was || (known && ancestors(r, x.id).has(was)),
      stale = lease && !x.force && was !== far?.seen.get(x.to),
      reason = x.tag
        ? was && !x.force && 'already exists'
        : stale
          ? 'stale info'
          : !ahead && !x.force && !lease && (known ? 'non-fast-forward' : 'fetch first')
    if (reason) {
      rows.push(row('!', '[rejected]', x.show, x.to, 0, ` (${reason})`))
      denied = true
      if (reason === 'already exists') hint.add('tag')
      else if (reason === 'fetch first') hint.add('first')
      else if (reason !== 'stale info') hint.add(x.to === here ? 'behind' : 'other')
      continue
    }
    const answer = there.guard?.({
      branch: x.to,
      was,
      id: x.id,
      from: r,
      who: k.me().who,
      force: !ahead,
      tag: x.tag,
    })
    said.push(...(answer?.say ?? []))
    if (answer?.no) {
      rows.push(row('!', '[remote rejected]', x.show, x.to, 0, ` (${answer.no})`))
      denied = true
      continue
    }
    if (
      !x.tag &&
      'branch' in there.head &&
      there.head.branch === x.to &&
      [...git.repos.values()].includes(there)
    ) {
      rows.push(row('!', '[remote rejected]', x.show, x.to, 0, ' (branch is currently checked out)'))
      denied = true
      continue
    }
    if (flag('--dry-run', '-n')) {
      rows.push(
        row(was ? ' ' : '*', was ? `${short(was)}..${short(x.id)}` : '[new branch]', x.show, x.to, 0),
      )
      continue
    }
    carry(r, there, x.id)
    if (x.tag) {
      there.tags.set(x.to, r.tags.get(x.from!)!)
      rows.push(
        was
          ? row('+', `${short(was)}...${short(x.id)}`, x.show, x.to, 0, ' (forced update)')
          : row('*', '[new tag]', x.show, x.to, 0),
      )
      continue
    }
    there.branches.set(x.to, x.id)
    if (far) {
      far.seen.set(x.to, x.id)
      k.note(`${name}/${x.to}`, x.id, 'update by push')
    }
    rows.push(
      !was
        ? row('*', '[new branch]', x.show, x.to, 0)
        : ahead
          ? row(' ', `${short(was)}..${short(x.id)}`, x.show, x.to, 0)
          : row('+', `${short(was)}...${short(x.id)}`, x.show, x.to, 0, ' (forced update)'),
    )
  }
  if (track && !denied)
    for (const x of list)
      if (x.id && !x.tag) {
        const own = x.from === 'HEAD' ? here! : x.from!
        r.up.set(own, { at: name, branch: x.to })
        if (!k.quiet) k.say.push(`branch '${own}' set up to track '${name}/${x.to}'.`)
      }
  if (!rows.length) {
    if (!k.quiet) err.push('Everything up-to-date')
    return
  }
  if (!k.quiet || denied) err.push(...said.map((l) => 'remote: ' + l), 'To ' + plainly(url), ...rows)
  if (!denied) return
  const note = "hint: See the 'Note about fast-forwards' in 'git push --help' for details."
  err.push(no)
  if (hint.has('first'))
    err.push(
      'hint: Updates were rejected because the remote contains work that you do not',
      'hint: have locally. This is usually caused by another repository pushing to',
      'hint: the same ref. If you want to integrate the remote changes, use',
      "hint: 'git pull' before pushing again.",
      note,
    )
  else if (hint.has('behind'))
    err.push(
      'hint: Updates were rejected because the tip of your current branch is behind',
      'hint: its remote counterpart. If you want to integrate the remote changes,',
      "hint: use 'git pull' before pushing again.",
      note,
    )
  else if (hint.has('other'))
    err.push(
      'hint: Updates were rejected because a pushed branch tip is behind its remote',
      'hint: counterpart. If you want to integrate the remote changes, use',
      "hint: 'git pull' before pushing again.",
      note,
    )
  if (hint.has('tag'))
    err.push('hint: Updates were rejected because the tag already exists in the remote.')
  return 1
}
export function cloneTo(
  git: Git,
  url: string,
  there: Repo,
  note: (r: Repo) => void,
  name = 'origin',
  branch?: string,
): Repo {
  const r = fresh(branch ?? ('branch' in there.head ? there.head.branch : 'main')),
    first = 'branch' in there.head ? there.head.branch : 'main',
    seen = new Map(there.branches)
  for (const id of [...there.branches.values(), ...[...there.tags.values()].map((t) => t.id)])
    carry(there, r, id)
  for (const [t, x] of there.tags) r.tags.set(t, x)
  r.far.set(name, { url, repo: there, seen, head: seen.has(first) ? first : undefined })
  const at = 'branch' in r.head ? r.head.branch : '',
    tip = seen.get(at)
  if (tip) {
    r.branches.set(at, tip)
    r.up.set(at, { at: name, branch: at })
    note(r)
  } else r.up.set(at, { at: name, branch: at })
  void git
  return r
}
const clone: Command = (k) => {
  const { err, git, h } = k
  if (k.flag('--depth', '--filter', '--mirror', '--single-branch'))
    stop('error: This practice git always copies the whole repository.', 1)
  const [url, dir] = k.plain(['-b', '--branch', '-o', '--origin', '-c']),
    name =
      dir ??
      url
        .replace(/\/$/, '')
        .split(/[/:]/)
        .at(-1)!
        .replace(/\.git$/, ''),
    root = absolute(name, h.cwd),
    there = reach(git, url, h.cwd)
  if (git.repos.has(root) || h.list(root).length)
    stop(`fatal: destination path '${name}' already exists and is not an empty directory.`)
  if (k.flag('--bare')) {
    if (!k.quiet) err.push(`Cloning into bare repository '${name}'...`)
    if (!there) return stop(missing(url))
    const r = fresh()
    r.head = { ...there.head }
    for (const [b, id] of there.branches) {
      carry(there, r, id)
      r.branches.set(b, id)
    }
    git.servers.set(root, r)
    if (!k.quiet) err.push('done.')
    return
  }
  if (!k.quiet) err.push(`Cloning into '${name}'...`)
  if (!there)
    return stop(
      /^[./]|^\w+$/.test(url) && !url.includes('://')
        ? `fatal: repository '${url}' does not exist`
        : missing(url),
    )
  const branch = k.value('-b', '--branch')
  if (branch && !there.branches.has(branch))
    stop(`fatal: Remote branch ${branch} not found in upstream origin`)
  const r = cloneTo(
      git,
      url[0] === '/' || /^[\w.-]+@|:\/\//.test(url) ? url : absolute(url, h.cwd),
      there,
      (r) => {
        const id = headOf(r)!
        r.logs.set('HEAD', [{ id, say: `clone: from ${url}`, at: k.stamp('committer') }])
        r.logs.set((r.head as { branch: string }).branch, [
          { id, say: `clone: from ${url}`, at: k.stamp('committer') },
        ])
      },
      k.value('-o', '--origin'),
      branch,
    ),
    tip = headOf(r)
  git.repos.set(root, r)
  h.write(root + '/.git/HEAD', `ref: refs/heads/${(r.head as { branch: string }).branch}\n`)
  if (!tip) err.push('warning: You appear to have cloned an empty repository.')
  else {
    const tree = r.commits.get(tip)!.tree
    for (const [p, text] of tree) k.put(r, `${root}/${p}`, text)
    r.stage = new Map(tree)
  }
  if (!k.quiet) err.push('done.')
}
const remote: Command = (k) => {
  const { r, say } = k,
    [sub, name, url] = k.plain(),
    sorted = [...r.far].sort(([a], [b]) => (a < b ? -1 : 1)),
    gone = () => stop(`error: No such remote '${name}'`, 2)
  if (!sub || (sub === 'show' && !name)) {
    for (const [n, f] of sorted)
      if (k.flag('-v')) say.push(`${n}\t${f.url} (fetch)`, `${n}\t${f.url} (push)`)
      else say.push(n)
    return
  }
  if (sub === 'add') {
    if (r.far.has(name)) stop(`error: remote ${name} already exists.`, 3)
    const repo = reach(k.git, url, k.root)
    r.far.set(name, { url, repo: repo ?? fresh(), seen: new Map() })
    if (!repo) r.far.get(name)!.repo = undefined as unknown as Repo
    if (k.flag('-f')) fetchFrom(k, name)
    return
  }
  if (!r.far.has(name)) return gone()
  if (sub === 'remove' || sub === 'rm') {
    r.far.delete(name)
    for (const [b, u] of [...r.up]) if (u.at === name) r.up.delete(b)
    return
  }
  if (sub === 'rename') {
    r.far.set(url, r.far.get(name)!)
    r.far.delete(name)
    for (const [b, u] of [...r.up]) if (u.at === name) r.up.set(b, { ...u, at: url })
    return
  }
  if (sub === 'get-url') return void say.push(r.far.get(name)!.url)
  if (sub === 'set-url') {
    const repo = reach(k.git, url, k.root)
    r.far.set(name, { ...r.far.get(name)!, url, repo: repo as Repo })
    return
  }
  if (sub === 'prune') {
    const f = r.far.get(name)!,
      lost = [...f.seen.keys()].filter((b) => !f.repo.branches.has(b)).sort()
    if (lost.length) say.push(`Pruning ${name}`, `URL: ${f.url}`)
    for (const b of lost) {
      f.seen.delete(b)
      say.push(` * [pruned] ${name}/${b}`)
    }
    return
  }
  return stop(`error: unknown subcommand: \`${sub}'`, 129)
}
// The course on CI/CD has one server behind every repository, which knows about every push at once.
function old(k: Kit): number | void {
  const { r, err, tip, flag } = k,
    there = r.remote!,
    what = k.what,
    name = k.plain()[1] ?? k.where()
  if (what !== 'push') {
    for (const [id, c] of there.commits) r.commits.set(id, c)
    for (const [t, x] of there.tags) if (!r.tags.has(t)) r.tags.set(t, x)
    if (what === 'fetch') return
    k.rest.splice(0, k.rest.length, 'origin/' + name)
    return merge(k)
  }
  const tags = flag('--tags') ? [...r.tags.keys()] : r.tags.has(name) ? [name] : []
  for (const [id, c] of r.commits) there.commits.set(id, c)
  const said = ['To https://git.arven.example/lift.git']
  for (const t of tags) {
    there.tags.set(t, r.tags.get(t)!)
    said.push(` * [new tag]         ${t} -> ${t}`)
  }
  if (r.branches.has(name)) {
    const was = there.branches.get(name),
      id = r.branches.get(name)!
    if (was && was !== tip && !ancestors(r, id).has(was) && !flag('--force', '-f')) {
      err.push(
        ...said,
        ` ! [rejected]        ${name} -> ${name} (fetch first)`,
        `error: failed to push some refs to 'https://git.arven.example/lift.git'`,
      )
      return 1
    }
    if (was === id) return void err.push('Everything up-to-date')
    there.branches.set(name, id)
    said.push(
      was
        ? `   ${short(was)}..${short(id)}  ${name} -> ${name}`
        : ` * [new branch]      ${name} -> ${name}`,
    )
  }
  err.push(...said)
}

// ---- big files, and history written anew ----

// `git lfs track` puts a note with the name and size of a file into the history. The file itself goes elsewhere.
const lfs: Command = (k) => {
  const { r, say } = k,
    [sub, ...more] = k.plain(),
    path = k.root + '/.gitattributes'
  if (sub === 'install') return void say.push('Updated Git hooks.', 'Git LFS initialized.')
  if (sub === 'track') {
    const had = k.h.text(path) ?? ''
    if (!more.length) {
      say.push('Listing tracked patterns')
      for (const l of had.split('\n'))
        if (l.includes('filter=lfs')) say.push(`    ${l.split(' ')[0]} (.gitattributes)`)
      return
    }
    k.h.write(path, had + more.map((p) => `${p} filter=lfs diff=lfs merge=lfs -text\n`).join(''))
    say.push(...more.map((p) => `Tracking "${p}"`))
    return
  }
  if (sub === 'ls-files') {
    for (const [p, t] of [...k.treeOf(k.tip)].sort(([a], [b]) => (a < b ? -1 : 1)))
      if (r.lfs.has(t)) say.push(`${t.match(/sha256:(.{10})/)![1]} * ${p}`)
    return
  }
  return stop(`Error: unknown command "${sub}" for "git-lfs"`, 127)
}
// git filter-repo --invert-paths --path big.wav. It isn’t part of git, but it’s what git’s own manual recommends.
const filterRepo: Command = (k) => {
  const { r, rest, say } = k,
    paths = rest.flatMap((a, i) =>
      a === '--path' ? [rest[i + 1]] : a.startsWith('--path=') ? [a.slice(7)] : [],
    ),
    limit = k.value('--strip-blobs-bigger-than'),
    bytes = limit
      ? parseFloat(limit) * { K: 1024, M: 1024 ** 2, G: 1024 ** 3 }[limit.at(-1)!.toUpperCase()]!
      : 0,
    words = k.value('--replace-text')
  if (!k.flag('--force') && (r.logs.get('HEAD')?.length ?? 0) > 1)
    stop(
      'Aborting: Refusing to destructively overwrite repo history since\nthis does not look like a fresh clone.\n  (expected at most one entry in the reflog for HEAD)\nNote: when cloning local repositories, you need to pass\n      --no-local to git clone to avoid this issue.\nPlease operate on a fresh clone instead.  If you want to proceed\nanyway, use --force.',
      1,
    )
  const rules = words
      ? (k.h.text(words) ?? '')
          .split('\n')
          .filter(Boolean)
          .map((l) => l.split('==>') as [string, string?])
      : [],
    all = [...r.commits.values()].filter((c) => c.id !== '-'),
    map = new Map<string, string>(),
    under = (f: string, p: string) => f === p || f.startsWith(p.replace(/\/$/, '') + '/')
  const clean = (t: Tree) =>
    new Map(
      [...t].flatMap(([p, text]): [string, string][] => {
        if (paths.length && paths.some((x) => under(p, x)) === k.flag('--invert-paths')) return []
        if (bytes && (r.sizes.get(text) ?? text.length) > bytes) return []
        for (const [a, b] of rules) text = text.replaceAll(a, b ?? '***REMOVED***')
        return [[p, text]]
      }),
    )
  // A commit can only get its name once its parents have theirs.
  const go = (id: string): string => {
    if (map.has(id)) return map.get(id)!
    const c = r.commits.get(id)!,
      parents = c.parents.map(go).filter((x, i, l) => x && l.indexOf(x) === i),
      tree = clean(c.tree),
      hold = hex(treeId(tree)),
      // Commits that have nothing left to say disappear.
      idle =
        c.parents.length === 1 &&
        hold === (parents[0] ? hex(treeId(r.commits.get(parents[0])!.tree)) : hex(treeId(new Map()))) &&
        hold !== hex(treeId(c.tree))
    const now = idle ? (parents[0] ?? '') : commit(r, { ...c, tree, parents }).id
    map.set(id, now)
    return now
  }
  for (const [b, id] of r.branches) r.branches.set(b, go(id))
  for (const [t, x] of r.tags) r.tags.set(t, { ...x, id: go(x.id) })
  for (const id of all.map((c) => c.id)) if (![...map.values()].includes(id)) r.commits.delete(id)
  r.logs.clear()
  const tip = headOf(r)!
  k.lay(k.treeOf(tip))
  k.note('HEAD', tip, 'filter-repo: rewrite')
  say.push(`Parsed ${all.length} commit${s(all.length)}`)
  if (r.far.has('origin')) {
    k.err.push(
      "NOTICE: Removing 'origin' remote; see 'Why is my origin removed?'",
      '        in the manual if you want to push back there.',
      `        (was ${r.far.get('origin')!.url})`,
    )
    r.far.delete('origin')
    r.up.clear()
  }
  // It cleans up behind itself, so what is gone doesn’t take up space anymore.
  r.spare.clear()
  for (const id of stock(r).keys()) r.packed.add(id)
  say.push(
    'New history written in 0.03 seconds; now repacking/cleaning...',
    'Repacking your repo and cleaning out old unneeded objects',
    `HEAD is now at ${short(tip)} ${k.get(tip).say.split('\n')[0]}`,
    'Completely finished after 0.11 seconds.',
  )
}
export const afar: Record<string, Command> = {
  clone,
  fetch,
  pull,
  push,
  remote,
  lfs,
  'filter-repo': filterRepo,
  'ls-remote'(k) {
    const name = k.plain()[0] ?? 'origin',
      far = k.r.far.get(name),
      there = far?.repo ?? reach(k.git, name, k.h.cwd)
    if (!there) return stop(missing(name))
    if (!k.plain()[0]) k.err.push('From ' + plainly(far!.url))
    const tip = headOf(there)
    if (tip) k.say.push(`${tip}\tHEAD`)
    for (const [b, id] of [...there.branches].sort(([a], [b]) => (a < b ? -1 : 1)))
      k.say.push(`${id}\trefs/heads/${b}`)
    for (const [t, x] of [...there.tags].sort(([a], [b]) => (a < b ? -1 : 1)))
      k.say.push(`${x.own?.id ?? x.id}\trefs/tags/${t}`)
  },
  'show-ref'(k) {
    const all = [
      ...[...k.r.branches].map(([b, id]) => ['refs/heads/' + b, id]),
      ...[...k.r.far].flatMap(([n, f]) => [
        ...(f.head ? [[`refs/remotes/${n}/HEAD`, f.seen.get(f.head)!]] : []),
        ...[...f.seen].map(([b, id]) => [`refs/remotes/${n}/${b}`, id]),
      ]),
      ...[...k.r.tags].map(([t, x]) => ['refs/tags/' + t, x.own?.id ?? x.id]),
      ...(k.r.stash[0] ? [['refs/stash', k.r.stash[0].id]] : []),
    ].sort(([a], [b]) => (a < b ? -1 : 1))
    k.say.push(...all.map(([n, id]) => `${id} ${n}`))
  },
  cherry(k) {
    const [up = '@{u}', at = 'HEAD'] = k.plain(),
      a = k.need(up),
      b = k.need(at)
    void apart
    k.say.push(...pickable(k, a, b))
  },
}
// git cherry: + if the other side doesn’t have this change yet, - if it has the same one under another name
function pickable(k: Kit, up: string, at: string): string[] {
  const q = k.run(['log', '--reverse', '--format=%H %s', '--no-merges', `${up}..${at}`]),
    deeds = (range: string) =>
      new Map(
        k
          .run(['log', '--format=%H', '--no-merges', range])
          .out.split('\n')
          .filter(Boolean)
          .map((id) => [
            id,
            k
              .run(['show', '--format=', id])
              .out.split('\n')
              .filter((l) => !/^(@@|index )/.test(l))
              .join('\n'),
          ]),
      )
  const theirs = new Set(deeds(`${at}..${up}`).values()),
    own = deeds(`${up}..${at}`)
  return q.out
    .split('\n')
    .filter(Boolean)
    .map((l) => {
      const id = l.slice(0, 40)
      return `${theirs.has(own.get(id)!) ? '-' : '+'} ${id}${k.flag('-v') ? l.slice(40) : ''}`
    })
}
