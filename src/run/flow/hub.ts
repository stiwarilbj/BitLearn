import type { Hands, Result } from '../shell.ts'
import { carry, cloneTo, place } from './afar.ts'
import { people, ruling, type Git } from './git.ts'
import {
  ancestors,
  base,
  blob,
  changed,
  commit,
  counts,
  fresh,
  headOf,
  join,
  lines,
  patch,
  s,
  short,
  treeOf,
  unite,
  walk,
  type Commit,
  type Repo,
  type Tree,
} from './repo.ts'

// A practice GitHub: repositories behind an address, pull requests with reviews and checks, rules for a
// branch, owners of files, forks, and a look at every push for keys and huge files. `gh` talks to it with
// the words of the real GitHub CLI.
export type Rules = {
  // Nobody may push here directly.
  pull?: boolean
  reviews?: number
  owners?: boolean
  checks?: boolean
  linear?: boolean
  // The branch has to contain the newest version of the one it goes into.
  strict?: boolean
  // A new commit makes approvals count no longer.
  stale?: boolean
}
export type Review = { who: string; how: 'ok' | 'no' | 'talk'; say: string; at: string }
export type Pull = {
  no: number
  title: string
  body: string
  by: string
  from: string
  to: string
  fork?: string
  // The newest commit of the branch. It stays when the branch is gone.
  head: string
  base: string
  state: 'open' | 'merged' | 'closed'
  how?: 'merge' | 'squash' | 'rebase'
  reviews: Review[]
}
export type Hub = {
  name: string
  repo: Repo
  rules: Map<string, Rules>
  pulls: Pull[]
  // Who may push. Everybody else can read and fork.
  crew: Set<string>
  checks: { name: string; run: string }[]
  parent?: Hub
}
const title = (c: Commit) => c.say.split('\n')[0]
const kinds: [RegExp, string][] = [
  [/\bband_live_[A-Za-z0-9]{12,}\b/, 'Bandpay Live Key'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'Private Key'],
]
export type Store = ReturnType<typeof hub>
export function hub(git: Git, time: () => number) {
  const all = new Map<string, Hub>()
  function open(name: string, crew: string[] = [], repo: Repo = fresh()): Hub {
    const x: Hub = { name, repo, rules: new Map(), pulls: [], crew: new Set(crew), checks: [] }
    all.set(name, x)
    git.servers.set('github.com/' + name, repo)
    repo.guard = (push) => gate(x, push)
    repo.pulls = new Map()
    return x
  }
  const url = (x: Hub) => `https://github.com/${x.name}`
  // Every branch that a pull request comes from moves the request along.
  const follow = (x: Hub, branch: string, id: string | undefined) => {
    for (const y of all.values())
      for (const p of y.pulls)
        if (p.state === 'open' && p.from === branch && (p.fork ?? y.name) === x.name && id) {
          if (p.head !== id && y.rules.get(p.to)?.stale)
            p.reviews = p.reviews.filter((r) => r.how !== 'ok')
          if (p.fork) carry(x.repo, y.repo, id)
          p.head = id
          y.repo.pulls!.set(p.no, id)
        }
  }
  function gate(
    x: Hub,
    push: Parameters<NonNullable<Repo['guard']>>[0],
  ): { say: string[]; no?: string } {
    const who = push.who.toLowerCase().split(' ')[0],
      { branch, id, was, from } = push,
      say: string[] = []
    if (!x.crew.has(who))
      return { say: [`Permission to ${x.name}.git denied to ${who}.`], no: 'permission denied' }
    if (push.tag) return { say }
    const rules = x.rules.get(branch),
      broken = `error: GH013: Repository rule violations found for refs/heads/${branch}.`,
      declined = 'push declined due to repository rule violations'
    if (rules) {
      const no = !id
        ? 'Cannot delete this branch'
        : push.force
          ? 'Cannot force-push to this branch'
          : rules.pull && was
            ? 'Changes must be made through a pull request.'
            : ''
      if (no)
        return {
          say: [
            broken,
            `Review all repository rules at ${url(x)}/rules?ref=refs%2Fheads%2F${branch}`,
            '',
            '- ' + no,
            '',
          ],
          no: declined,
        }
    }
    if (!id) return { say }
    const known = new Set([...x.repo.branches.values()].flatMap((b) => [...ancestors(x.repo, b)])),
      fresh = walk(from, id, known)
    // Every new commit is looked at, not only the last one.
    for (const c of fresh)
      for (const p of changed(treeOf(from, c.parents[0]), c.tree)) {
        const text = c.tree.get(p),
          size = text === undefined ? 0 : (from.sizes.get(text) ?? text.length)
        if (size > 100 * 1024 ** 2)
          return {
            say: [
              'error: See https://gh.io/lfs for more information.',
              `error: File ${p} is ${(size / 1024 ** 2).toFixed(2)} MB; this exceeds GitHub's file size limit of 100.00 MB`,
              'error: GH001: Large files detected. You may want to try Git Large File Storage - https://git-lfs.github.com.',
            ],
            no: 'pre-receive hook declined',
          }
        const old = new Set(lines(treeOf(from, c.parents[0]).get(p) ?? '')),
          at = lines(text ?? '').findIndex((l) => !old.has(l) && kinds.some(([k]) => k.test(l)))
        if (at >= 0) {
          const kind = kinds.find(([k]) => k.test(lines(text!)[at]))![1]
          return {
            say: [
              broken,
              '',
              '- GITHUB PUSH PROTECTION',
              '    Resolve the following violations before pushing again',
              '',
              '    - Push cannot contain secrets',
              '',
              `      —— ${kind} ${'—'.repeat(Math.max(4, 40 - kind.length))}`,
              '       locations:',
              `         - commit: ${c.id}`,
              `           path: ${p}:${at + 1}`,
              '',
            ],
            no: declined,
          }
        }
      }
    if (!was && x.repo.branches.size)
      say.push(
        '',
        `Create a pull request for '${branch}' on GitHub by visiting:`,
        `     ${url(x)}/pull/new/${branch}`,
        '',
      )
    carry(from, x.repo, id)
    follow(x, branch, id)
    return { say }
  }
  // ---- what stands in the way of a merge ----
  const owners = (x: Hub, p: Pull) => {
    const tree = treeOf(x.repo, x.repo.branches.get(p.to)),
      text = ['.github/CODEOWNERS', 'CODEOWNERS', 'docs/CODEOWNERS']
        .map((f) => tree.get(f))
        .find(Boolean)
    if (!text) return []
    const rows = lines(text).map((l) =>
      l
        .replace(/\s*#.*/, '')
        .trim()
        .split(/\s+/),
    )
    // The last line that fits a file decides.
    return files(x, p).map((f) => {
      const at = ruling(
        rows.map((r) => r[0] ?? ''),
        f,
      )
      return { file: f, who: at < 0 ? [] : rows[at].slice(1).map((w) => w.replace('@', '')) }
    })
  }
  const files = (x: Hub, p: Pull) =>
    changed(treeOf(x.repo, base(x.repo, p.base, p.head)), treeOf(x.repo, p.head))
  const target = (x: Hub, p: Pull) =>
    p.state === 'open' ? (x.repo.branches.get(p.to) ?? p.base) : p.base
  const joined = (x: Hub, p: Pull) => join(x.repo, target(x, p), p.head, p.from)
  const cached = new Map<string, { name: string; ok: boolean; out: string }[]>()
  function checks(x: Hub, p: Pull, h: Hands) {
    if (!x.checks.length) return []
    const m = joined(x, p),
      key = x.checks.map((c) => c.run).join('\n') + [...m.tree].map(([f, t]) => f + blob(t)).join()
    if (m.conflicts.size) return []
    if (!cached.has(key))
      cached.set(
        key,
        x.checks.map((c) => {
          for (const [f, t] of m.tree) h.write('/tmp/checks/' + f, t)
          const q = h.shell(`cd /tmp/checks && ${c.run}`)
          for (const [f] of h.list('/tmp/checks')) h.remove('/tmp/checks/' + f)
          return { name: c.name, ok: !q.code, out: (q.out + q.err).trim() }
        }),
      )
    return cached.get(key)!
  }
  // The newest word of everybody who has reviewed counts.
  const verdicts = (x: Hub, p: Pull) => {
    const last = new Map<string, Review>()
    for (const r of p.reviews) if (r.how !== 'talk' || !last.has(r.who)) last.set(r.who, r)
    void x
    return last
  }
  function blocks(x: Hub, p: Pull, h: Hands): string[] {
    const rules = x.rules.get(p.to),
      out: string[] = [],
      said = [...verdicts(x, p).values()],
      yes = said.filter((r) => r.how === 'ok' && x.crew.has(r.who))
    if (!rules) return out
    if (said.some((r) => r.how === 'no' && x.crew.has(r.who))) out.push('changes were requested')
    const lack = (rules.reviews ?? 0) - yes.length
    if (lack > 0) out.push(`${lack} more approval${s(lack)} needed`)
    if (rules.owners)
      for (const o of owners(x, p))
        if (o.who.length && !yes.some((r) => o.who.includes(r.who)) && !o.who.every((w) => w === p.by))
          out.push(`${o.file} waits for ${o.who.join(' or ')}`)
    if (rules.checks) for (const c of checks(x, p, h)) if (!c.ok) out.push(`${c.name} fails`)
    if (rules.strict && !ancestors(x.repo, p.head).has(target(x, p)))
      out.push(`the branch is behind ${p.to}`)
    return [...new Set(out)]
  }
  function merge(
    x: Hub,
    p: Pull,
    how: 'merge' | 'squash' | 'rebase',
    me: { who: string; mail: string },
  ) {
    const r = x.repo,
      to = target(x, p),
      at = time(),
      robot = { who: 'GitHub', mail: 'noreply@github.com', at },
      own = walk(r, p.head, ancestors(r, to))
        .filter((c) => c.parents.length < 2)
        .reverse()
    let id = to
    if (how === 'merge')
      id = commit(r, {
        ...me,
        at,
        by: robot,
        parents: [to, p.head],
        tree: joined(x, p).tree,
        say: `Merge pull request #${p.no} from ${(p.fork ?? x.name).split('/')[0]}/${p.from}\n\n${p.title}`,
      }).id
    else if (how === 'squash') {
      const one = own[0],
        say =
          own.length === 1
            ? one.say.replace(title(one), `${title(one)} (#${p.no})`)
            : `${p.title} (#${p.no})\n\n${own.map((c) => '* ' + c.say).join('\n\n')}`
      id = commit(r, {
        who: own[0].who,
        mail: own[0].mail,
        at,
        by: robot,
        parents: [to],
        tree: joined(x, p).tree,
        say,
      }).id
    } else
      for (const c of own) {
        const m = unite(treeOf(r, c.parents[0]), treeOf(r, id), c.tree, ['HEAD', short(c.id)])
        id = commit(r, { ...c, by: { ...me, at }, parents: [id], tree: m.tree }).id
      }
    p.base = to
    p.state = 'merged'
    p.how = how
    r.branches.set(p.to, id)
  }
  // ---- gh ----
  function run(args: string[], h: Hands): Result {
    const say: string[] = [],
      err: string[] = [],
      done = (code = 0): Result => ({
        out: say.length ? say.join('\n') + '\n' : '',
        err: err.length ? err.join('\n') + '\n' : '',
        code,
      }),
      no = (text: string, code = 1): Result => ({ out: '', err: text + '\n', code })
    const [area, what, ...rest] = args,
      valued = /^(-[tbBHRm]|--(title|body|base|head|repo|limit|subject|remote-name|name|body-file))$/,
      words = rest.filter((a, i) => a[0] !== '-' && !valued.test(rest[i - 1] ?? '')),
      flag = (...f: string[]) => rest.some((a) => f.includes(a)),
      value = (...f: string[]) => {
        const i = rest.findIndex((a) => f.includes(a))
        return i >= 0
          ? rest[i + 1]
          : rest.find((a) => f.some((y) => a.startsWith(y + '=')))?.replace(/^[^=]*=/, '')
      }
    const root = [...git.repos.keys()]
        .filter((d) => h.cwd === d || h.cwd.startsWith(d + '/'))
        .sort()
        .at(-1),
      r = root ? git.repos.get(root)! : undefined,
      me = people(h.env, (k) => r?.config.get(k) ?? git.config.get(k)),
      login = me.who.toLowerCase().split(' ')[0]
    const near = (remote: string) => {
      const f = r?.far.get(remote)
      return f && all.get(place(f.url).replace(/^github\.com\//, ''))
    }
    const g = (...a: string[]) => {
      const q = git.run('git', a, h)!
      if (q.out) say.push(q.out.replace(/\n$/, ''))
      if (q.err) err.push(q.err.replace(/\n$/, ''))
      return q
    }
    if (area === 'repo') {
      if (what === 'clone')
        return git.run('git', ['clone', `https://github.com/${words[0]}.git`, ...words.slice(1)], h)!
      if (what === 'fork') {
        const from = words[0] ? all.get(words[0]) : near('origin')
        if (!from)
          return no(
            'GraphQL: Could not resolve to a Repository with the name ' + `'${words[0]}'. (repository)`,
          )
        const name = `${login}/${from.name.split('/')[1]}`
        if (from.crew.has(login) && from.name === name)
          return no(
            `failed to fork: ${name} cannot be forked. A single user account cannot own both a parent and fork.`,
          )
        const had = all.get(name)
        if (!had) {
          const x = open(name, [login])
          x.parent = from
          for (const id of from.repo.branches.values()) carry(from.repo, x.repo, id)
          x.repo.branches = new Map(from.repo.branches)
          x.repo.tags = new Map(from.repo.tags)
        }
        err.push(had ? `! ${name} already exists` : `✓ Created fork ${name}`)
        if (flag('--clone', '--clone=true')) {
          const dir = `${h.cwd}/${name.split('/')[1]}`,
            x = all.get(name)!
          if (git.repos.has(dir))
            return no(
              `fatal: destination path '${name.split('/')[1]}' already exists and is not an empty directory.`,
            )
          const mine = cloneTo(git, url(x) + '.git', x.repo, (q) => {
            q.logs.set('HEAD', [{ id: headOf(q)!, say: `clone: from ${url(x)}.git`, at: time() }])
          })
          mine.far.set('upstream', {
            url: url(from) + '.git',
            repo: from.repo,
            seen: new Map(from.repo.branches),
          })
          git.repos.set(dir, mine)
          for (const [f, t] of treeOf(mine, headOf(mine))) h.write(`${dir}/${f}`, t)
          mine.stage = new Map(treeOf(mine, headOf(mine)))
          err.push('✓ Cloned fork')
        }
        return done()
      }
      if (what === 'sync') {
        const x = words[0] ? all.get(words[0]) : near('origin')
        if (!x?.parent) return no('can only sync a fork with its parent repository')
        const b = value('-b', '--branch') ?? 'main',
          id = x.parent.repo.branches.get(b)!
        const mine = x.repo.branches.get(b)
        if (mine && !ancestors(x.parent.repo, id).has(mine) && !flag('--force'))
          return no(
            "can't sync because there are diverging changes; use `--force` to overwrite the destination branch",
          )
        carry(x.parent.repo, x.repo, id)
        x.repo.branches.set(b, id)
        say.push(`✓ Synced the "${x.name}:${b}" branch from "${x.parent.name.split('/')[0]}:${b}"`)
        return done()
      }
      return no(`unknown command "${what ?? ''}" for "gh repo"`)
    }
    if (area === 'auth' && what === 'status') {
      say.push('github.com', `  ✓ Logged in to github.com account ${login}`)
      return done()
    }
    if (area !== 'pr') return no(`unknown command "${area ?? ''}" for "gh"`)
    // A fork asks the repository it came from.
    const mine = near('origin'),
      named = value('-R', '--repo'),
      x = named ? all.get(named) : (near('upstream') ?? mine?.parent ?? mine)
    if (!x) return no('no git remotes found')
    const here = r && 'branch' in r.head ? r.head.branch : undefined
    if (what === 'create') {
      const from = (value('--head', '-H') ?? here ?? '').replace(/^.*:/, ''),
        to = value('--base', '-B') ?? 'main',
        source = mine ?? x,
        head = source.repo.branches.get(from)
      if (!from) return no('could not determine the current branch: not on any branch')
      if (!head)
        return no('aborted: you must first push the current branch to a remote, or use the --head flag')
      const had = x.pulls.find(
        (p) =>
          p.state === 'open' && p.from === from && p.to === to && (p.fork ?? x.name) === source.name,
      )
      if (had)
        return no(
          `a pull request for branch "${from}" into branch "${to}" already exists:\n${url(x)}/pull/${had.no}`,
        )
      carry(source.repo, x.repo, head)
      const base1 = x.repo.branches.get(to)
      if (!base1)
        return no(`pull request create failed: GraphQL: Base ref must be a branch (createPullRequest)`)
      const own = walk(x.repo, head, ancestors(x.repo, base1))
      if (!own.length)
        return no(
          `pull request create failed: GraphQL: No commits between ${to} and ${from} (createPullRequest)`,
        )
      const fill = flag('--fill', '-f', '--fill-first'),
        name = value('--title', '-t') ?? (fill ? title(own.at(-1)!) : undefined)
      if (!name)
        return no(
          'must provide `--title` and `--body` (or `--fill` or `fill-first` or `--fillverbose`) when not running interactively',
        )
      const away = source !== x
      if (!flag('--dry-run'))
        x.pulls.push({
          no:
            Math.max(
              0,
              ...[...all.values()].filter((y) => y === x).flatMap((y) => y.pulls.map((p) => p.no)),
            ) + 1,
          title: name,
          body:
            value('--body', '-b') ?? (fill ? own.at(-1)!.say.split('\n\n').slice(1).join('\n\n') : ''),
          by: login,
          from,
          to,
          ...(away ? { fork: source.name } : {}),
          head,
          base: base1,
          state: 'open',
          reviews: [],
        })
      const p = x.pulls.at(-1)!
      x.repo.pulls!.set(p.no, head)
      say.push(
        `\nCreating pull request for ${away ? login + ':' : ''}${from} into ${to} in ${x.name}\n`,
        `${url(x)}/pull/${p.no}`,
      )
      return done()
    }
    if (what === 'list') {
      const state = value('--state', '-s') ?? 'open',
        list = x.pulls.filter((p) => state === 'all' || p.state === state).reverse()
      if (!list.length) {
        err.push(`no ${state === 'all' ? '' : state + ' '}pull requests in ${x.name}`)
        return done()
      }
      const rows = [
          ['ID', 'TITLE', 'BRANCH'],
          ...list.map((p) => ['#' + p.no, p.title, (p.fork ? p.by + ':' : '') + p.from]),
        ],
        wide = [0, 1].map((i) => Math.max(...rows.map((q) => q[i].length)))
      say.push(
        '',
        `Showing ${list.length} of ${list.length} ${state === 'all' ? '' : state + ' '}pull request${s(list.length)} in ${x.name}`,
        '',
        ...rows.map((q) => `${q[0].padEnd(wide[0])}  ${q[1].padEnd(wide[1])}  ${q[2]}`),
      )
      return done()
    }
    const number = words[0]?.replace(/^#|^.*\/pull\//, ''),
      p = /^\d+$/.test(number ?? '')
        ? x.pulls.find((q) => q.no === +number)
        : x.pulls.filter((q) => q.from === (number ?? here)).at(-1)
    if (!p)
      return no(
        /^\d+$/.test(number ?? '')
          ? `GraphQL: Could not resolve to a PullRequest with the number of ${number}. (repository.pullRequest)`
          : `no pull requests found for branch "${number ?? here}"`,
      )
    const label = `${x.name}#${p.no}`,
      tree: [Tree, Tree] = [treeOf(x.repo, base(x.repo, p.base, p.head)), treeOf(x.repo, p.head)]
    switch (what) {
      case 'view': {
        const own = walk(x.repo, p.head, ancestors(x.repo, p.base)).length,
          sum = counts(...tree),
          tests = checks(x, p, h),
          bad = tests.filter((t) => !t.ok).length,
          said = [...verdicts(x, p).values()]
        say.push(
          `${p.title} ${label}`,
          `${{ open: 'Open', merged: 'Merged', closed: 'Closed' }[p.state]} • ${p.by} wants to merge ${own} commit${s(own)} into ${p.to} from ${p.fork ? p.by + ':' : ''}${p.from}`,
          `+${sum.reduce((n, f) => n + f.plus, 0)} -${sum.reduce((n, f) => n + f.minus, 0)} • ${!tests.length ? 'No checks' : bad ? `× ${bad}/${tests.length} checks failing` : '✓ Checks passing'}`,
          ...(said.length
            ? [
                'Reviewers: ' +
                  said
                    .map(
                      (q) =>
                        `${q.who} (${{ ok: 'Approved', no: 'Changes requested', talk: 'Commented' }[q.how]})`,
                    )
                    .join(', '),
              ]
            : []),
          '',
          '  ' + (p.body || 'No description provided'),
          '',
        )
        if (flag('--comments', '-c'))
          for (const q of p.reviews)
            if (q.say)
              say.push(
                `${q.who} ${{ ok: 'approved', no: 'requested changes', talk: 'commented' }[q.how]}`,
                '',
                '  ' + q.say,
                '',
              )
        if (p.state === 'open') {
          // The website shows this in the box above the button. The real gh only says that merging is blocked.
          const why = joined(x, p).conflicts.size
            ? ['this branch has conflicts that must be resolved']
            : blocks(x, p, h)
          say.push(
            why.length
              ? `Merging is blocked: ${why.join(', ')}`
              : 'Nothing stands in the way of a merge.',
            '',
          )
        }
        say.push(`View this pull request on GitHub: ${url(x)}/pull/${p.no}`)
        return done()
      }
      case 'diff':
        if (flag('--name-only')) say.push(...changed(...tree))
        else say.push(...changed(...tree).flatMap((f) => patch(f, tree[0].get(f), tree[1].get(f))))
        return done()
      case 'checks': {
        const tests = checks(x, p, h)
        if (!tests.length) return no(`no checks reported on the '${p.from}' branch`)
        const bad = tests.filter((t) => !t.ok)
        say.push(
          bad.length ? 'Some checks were not successful' : 'All checks were successful',
          `0 cancelled, ${bad.length} failing, ${tests.length - bad.length} successful, 0 skipped, and 0 pending checks`,
          '',
          ...tests.map(
            (t) => `${t.ok ? '✓' : 'X'}  ${t.name}${t.ok ? '' : '  ' + t.out.split('\n').at(-1)}`,
          ),
        )
        return done(bad.length ? 1 : 0)
      }
      case 'checkout': {
        const near = [...r!.far].find(([, f]) => f.repo === x.repo)![0]
        if (p.fork) {
          g('fetch', near, `pull/${p.no}/head:${p.from}`)
          g('switch', p.from)
        } else {
          g('fetch', '-q', near)
          g('switch', p.from)
        }
        return done()
      }
      case 'review': {
        const how = flag('--approve', '-a')
            ? 'ok'
            : flag('--request-changes', '-r')
              ? 'no'
              : flag('--comment', '-c')
                ? 'talk'
                : undefined,
          text = value('--body', '-b') ?? ''
        if (!how)
          return no('--approve, --request-changes, or --comment required when not running interactively')
        if (how !== 'ok' && !text)
          return no(`body cannot be blank for ${how === 'no' ? 'request-changes' : 'comment'} review`)
        if (p.by === login && how !== 'talk')
          return no(
            `failed to create review: GraphQL: Review Can not ${how === 'ok' ? 'approve' : 'request changes on'} your own pull request (addPullRequestReview)`,
          )
        p.reviews.push({ who: login, how, say: text, at: p.head })
        err.push(
          {
            ok: `✓ Approved pull request ${label}`,
            no: `+ Requested changes to pull request ${label}`,
            talk: `- Reviewed pull request ${label}`,
          }[how],
        )
        return done()
      }
      case 'comment':
        p.reviews.push({ who: login, how: 'talk', say: value('--body', '-b') ?? '', at: p.head })
        say.push(`${url(x)}/pull/${p.no}#issuecomment-${1000 + p.reviews.length}`)
        return done()
      case 'close':
        p.state = 'closed'
        err.push(`✓ Closed pull request ${label} (${p.title})`)
        return done()
      case 'merge': {
        const how = flag('--squash', '-s')
          ? 'squash'
          : flag('--rebase', '-r')
            ? 'rebase'
            : flag('--merge', '-m')
              ? 'merge'
              : undefined
        if (p.state === 'merged') return no(`! Pull request ${label} was already merged`, 0)
        if (!x.crew.has(login))
          return no(
            `GraphQL: ${login} does not have the correct permissions to execute \`MergePullRequest\` (mergePullRequest)`,
          )
        if (!how) return no('--merge, --rebase, or --squash required when not running interactively')
        const m = joined(x, p)
        if (m.conflicts.size)
          return no(
            `X Pull request ${label} is not mergeable: the merge commit cannot be cleanly created.\nTo have the pull request merged after all the requirements have been met, add the \`--auto\` flag.\nRun the following to resolve the merge conflicts locally:\n  gh pr checkout ${p.no} && git fetch origin ${p.to} && git merge origin/${p.to}`,
          )
        const why = blocks(x, p, h)
        if (x.rules.get(p.to)?.linear && how === 'merge')
          return no('GraphQL: Merge commits are not allowed on this repository. (mergePullRequest)')
        if (why.length && !flag('--admin'))
          return no(
            `X Pull request ${label} is not mergeable: the base branch policy prohibits the merge.\nTo have the pull request merged after all the requirements have been met, add the \`--auto\` flag.\nTo use administrator privileges to immediately merge the pull request, add the \`--admin\` flag.`,
          )
        merge(x, p, how, me)
        err.push(
          `✓ ${{ merge: 'Merged', squash: 'Squashed and merged', rebase: 'Rebased and merged' }[how]} pull request ${label} (${p.title})`,
        )
        if (flag('--delete-branch', '-d')) {
          const at = [...(r?.far ?? [])].find(([, f]) => f.repo === x.repo)?.[0]
          if (r?.branches.has(p.from)) {
            const moved = here === p.from
            if (moved) git.run('git', ['switch', '-q', p.to], h)
            if (at) git.run('git', ['pull', '-q', '--ff-only', at, p.to], h)
            git.run('git', ['branch', '-qD', p.from], h)
            err.push(`✓ Deleted local branch ${p.from}${moved ? ` and switched to branch ${p.to}` : ''}`)
          }
          if (!p.fork) {
            x.repo.branches.delete(p.from)
            if (at) {
              r!.far.get(at)!.seen.delete(p.from)
              r!.logs.delete(`${at}/${p.from}`)
            }
            err.push(`✓ Deleted remote branch ${p.from}`)
          }
        }
        return done()
      }
    }
    return no(`unknown command "${what ?? ''}" for "gh pr"`)
  }
  return { all, open, url, blocks, checks, owners, verdicts, run }
}
