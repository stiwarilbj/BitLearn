import type { Command, Kit } from './git.ts'
import { looseOf, unmerged } from './git.ts'
import {
  ancestors,
  base,
  changed,
  commit,
  find,
  headOf,
  patch,
  s,
  short,
  stat,
  stop,
  unite,
  walk,
  type Commit,
  type Repo,
  type Step,
  type Tree,
} from './repo.ts'

// Commands that do work a second time, somewhere else: rebase, cherry-pick, revert and stash. Bisect lives
// here as well, because it walks through old versions.
const title = (c: Commit) => c.say.split('\n')[0]

// Lets the editor from the settings change a text. The practice computer has none that a person can type in.
function edited(k: Kit, how: string | undefined, file: string, text: string): string | undefined {
  if (!how) return
  const path = `${k.root}/.git/${file}`
  k.h.write(path, text)
  const q = k.h.shell(`${how} ${path}`)
  if (q.err) k.err.push(q.err.replace(/\n$/, ''))
  if (q.code) stop(`error: there was a problem with the editor '${how}'`, 1)
  const now = k.h.text(path) ?? ''
  k.h.remove(path)
  return now
}
const hints = (what: string) => [
  'hint: After resolving the conflicts, mark them with',
  'hint: "git add/rm <pathspec>", then run',
  `hint: "git ${what} --continue".`,
  `hint: You can instead skip this commit with "git ${what} --skip".`,
  `hint: To abort and get back to the state before "git ${what}",`,
  `hint: run "git ${what} --abort".`,
]
// Brings the change of one commit to where we are now, or takes it back
function carry(k: Kit, c: Commit, back = false) {
  const was = k.treeOf(c.parents[+(k.value('-m') ?? 1) - 1]),
    from = back ? c.tree : was,
    to = back ? was : c.tree,
    name = back ? `parent of ${short(c.id)} (${title(c)})` : `${short(c.id)} (${title(c)})`
  const old = back ? short(c.id) : `parent of ${name}`
  k.mind(unite(from, k.treeOf(headOf(k.r)), to, ['HEAD', name]).tree, 'merge')
  return unite(from, k.treeOf(headOf(k.r)), to, ['HEAD', name], { ...k.how(), old })
}

// ---- cherry-pick and revert ----

const again2 = (what: 'cherry-pick' | 'revert'): Command =>
  function pick(k) {
    const { r, say, err, flag } = k,
      back = what === 'revert'
    const words = (c: Commit) => {
      const said = title(c).match(/^Revert "(.*)"$/)?.[1]
      if (back)
        return `${said === undefined || said.startsWith('Revert "') ? `Revert "${title(c)}"` : `Reapply "${said}"`}\n\nThis reverts commit ${c.id}.`
      return c.say + (r.plan?.options?.sign ? `\n\n(cherry picked from commit ${c.id})` : '')
    }
    // The change is already here.
    const idle = () => {
      k.status()
      err.push(
        `The previous ${what} is now empty, possibly due to conflict resolution.`,
        'If you wish to commit it anyway, use:',
        '',
        '    git commit --allow-empty',
        '',
        `Otherwise, please use 'git ${what} --skip'`,
      )
      return 1
    }
    const next = (): number | void => {
      const plan = r.plan!
      while (plan.todo.length) {
        const step = plan.todo.shift()!,
          c = k.get(step.id),
          m = carry(k, c, back),
          text = words(c),
          tip = headOf(r)!
        plan.done.push(step)
        if (m.conflicts.size) {
          k.halt(
            { ...m, id: c.id, name: step.id, kind: what, say: text, torn: [...m.conflicts] },
            m.tree,
          )
          say.push(...m.say)
          err.push(`error: could not ${back ? 'revert' : 'apply'} ${short(c.id)}... ${title(c)}`)
          if (flag('-n', '--no-commit'))
            err.push(
              'hint: after resolving the conflicts, mark the corrected paths',
              "hint: with 'git add <paths>' or 'git rm <paths>'",
            )
          else if (k.cfg('advice.mergeconflict') !== 'false') err.push(...hints(what))
          return 1
        }
        say.push(...m.say)
        if (flag('-n', '--no-commit')) {
          k.lay(m.tree)
          r.stage = new Map(m.tree)
          if (back) r.merging = { id: c.id, name: '', kind: what, say: text, conflicts: new Set() }
          continue
        }
        if (!changed(k.treeOf(tip), m.tree).length) {
          r.merging = { id: c.id, name: '', kind: what, say: text, conflicts: new Set() }
          return idle()
        }
        k.lay(m.tree)
        k.report(
          k.make({
            say: text,
            parents: [tip],
            tree: m.tree,
            like: back ? undefined : c,
            why: what,
          }),
          true,
        )
      }
      r.plan = flag('-n', '--no-commit') && back ? plan : undefined
    }
    if (flag('--abort', '--continue', '--skip', '--quit')) {
      if (r.merging?.kind !== what && r.plan?.kind !== what)
        stop(`error: no cherry-pick or revert in progress\nfatal: ${what} failed`)
      const plan = r.plan!
      if (flag('--quit')) {
        r.plan = r.merging = undefined
        return
      }
      if (flag('--abort')) {
        const at = plan.from
        r.merging = r.plan = undefined
        r.was = headOf(r)
        k.lay(k.treeOf(at))
        k.move(at, `reset: moving to ${at}`)
        return
      }
      if (flag('--skip')) {
        const had = r.merging
        r.merging = undefined
        k.lay(k.treeOf(headOf(r)))
        if (had) k.move(headOf(r)!, `reset: moving to HEAD`)
        return next()
      }
      if (r.merging?.conflicts.size) {
        say.push(...[...r.merging.conflicts].map((p) => 'U\t' + p))
        stop(
          ['error: Committing is not possible because you have unmerged files.', ...unmerged].join('\n'),
        )
      }
      if (r.merging && !changed(k.treeOf(headOf(r)), r.stage).length) return idle()
      if (r.merging) {
        const m = r.merging,
          c = back ? undefined : k.get(m.id)
        r.merging = undefined
        const made = k.make({
          say: m.say,
          parents: [headOf(r)!],
          tree: r.stage,
          like: c,
          why: `commit${back ? '' : ' (cherry-pick)'}`,
        })
        k.report(made, true)
      }
      return next()
    }
    if (r.merging?.conflicts.size)
      stop(
        [
          `error: ${back ? 'Reverting' : 'Cherry-picking'} is not possible because you have unmerged files.`,
          "hint: Fix them up in the work tree, and then use 'git add/rm <file>'",
          'hint: as appropriate to mark resolution and make a commit.',
          `fatal: ${what} failed`,
        ].join('\n'),
      )
    const names = k.plain(['-m'])
    if (!names.length) stop(`usage: git ${what} <commit>...`, 129)
    const list = names.flatMap((n) => {
      const cut = n.match(/^(.*?)\.\.(.*)$/)
      if (!cut) return [k.get(k.need(n))]
      const known = ancestors(r, k.need(cut[1] || 'HEAD'))
      const all = walk(r, k.need(cut[2] || 'HEAD'), known)
      return back ? all : all.reverse()
    })
    if (!list.length) stop(`error: empty commit set passed\nfatal: ${what} failed`)
    for (const c of list)
      if (c.parents.length > 1 && !k.value('-m'))
        stop(`error: commit ${c.id} is a merge but no -m option was given.\nfatal: ${what} failed`)
    const own = k.dirty(
      new Map(list.flatMap((c) => changed(k.treeOf(c.parents[0]), c.tree).map((p) => [p, '\0']))),
    )
    if (own.length)
      stop(
        `error: your local changes would be overwritten by ${what}.\nhint: commit your changes or stash them to proceed.\nfatal: ${what} failed`,
      )
    r.plan = {
      kind: what,
      onto: k.tip!,
      from: k.tip!,
      todo: list.map((c) => ({ do: 'pick', id: c.id, say: title(c) })),
      done: [],
      options: { sign: flag('-x') },
    }
    return next()
  }

// ---- rebase ----

const words = ['pick', 'reword', 'edit', 'squash', 'fixup', 'exec', 'drop', 'break']
const short1: Record<string, string> = Object.fromEntries([
  ...words.map((w) => [w[0], w]),
  ['x', 'exec'],
  ['b', 'break'],
  ['p', 'pick'],
])
const where = (r: Repo) => {
  const b = r.plan!.branch
  return b ? `refs/heads/${b}` : r.plan!.onto
}
// What a change does, no matter where: two commits with the same one don’t have to be told apart.
const deed = (k: Kit, c: Commit) =>
  changed(k.treeOf(c.parents[0]), c.tree)
    .flatMap((p) => patch(p, k.treeOf(c.parents[0]).get(p), c.tree.get(p)))
    .filter((l) => !/^(@@|index )/.test(l))
    .join('\n')

function steps(k: Kit): number | void {
  const { r, err, say } = k,
    plan = r.plan!,
    at = () => headOf(r)!
  // The message of a commit that takes in others
  const both = (a: Commit, b: string) => `${a.say}\n\n${b}`
  while (plan.todo.length) {
    const step = plan.todo.shift()!,
      c = step.id ? k.get(step.id) : undefined
    plan.done.push(step)
    if (step.do === 'drop') continue
    if (step.do === 'break') return
    if (step.do === 'exec') {
      err.push('Executing: ' + step.say)
      const q = k.h.shell(step.say)
      if (q.out) say.push(q.out.replace(/\n$/, ''))
      if (q.err) err.push(q.err.replace(/\n$/, ''))
      if (!q.code) continue
      err.push(
        `warning: execution failed: ${step.say}`,
        'You can fix the problem, and then run',
        '',
        '  git rebase --continue',
        '',
      )
      return 1
    }
    const melt = step.do === 'fixup' || step.do === 'squash'
    if (!melt && c!.parents[0] === at() && c!.parents.length === 1) {
      // Nothing has changed below it, so the commit can stay what it is.
      k.lay(c!.tree)
      r.head = { id: c!.id }
      k.note('HEAD', c!.id, `${plan.as ?? 'rebase'} (${step.do}): ${title(c!)}`)
    } else {
      const m = carry(k, c!)
      say.push(...m.say.filter(() => m.conflicts.size))
      if (m.conflicts.size) {
        k.halt(
          { ...m, id: c!.id, name: step.do, kind: 'rebase', say: c!.say, torn: [...m.conflicts] },
          m.tree,
        )
        err.push(
          `error: could not apply ${short(c!.id)}... ${title(c!)}`,
          'hint: Resolve all conflicts manually, mark them as resolved with',
          'hint: "git add/rm <conflicted_files>", then run "git rebase --continue".',
          'hint: You can instead skip this commit: run "git rebase --skip".',
          'hint: To abort and get back to the state before "git rebase", run "git rebase --abort".',
          `Could not apply ${short(c!.id)}... ${step.say}`,
        )
        return 1
      }
      const tip = k.get(at())
      if (
        !melt &&
        !changed(tip.tree, m.tree).length &&
        changed(k.treeOf(c!.parents[0]), c!.tree).length
      ) {
        err.push(`dropping ${c!.id} ${title(c!)} -- patch contents already upstream`)
        continue
      }
      k.lay(m.tree)
      if (melt) {
        const made = k.make({
          say: step.do === 'squash' ? both(tip, c!.say) : tip.say,
          parents: tip.parents,
          tree: m.tree,
          like: tip,
          why: `${plan.as ?? 'rebase'} (${step.do})`,
        })
        const over = !['squash', 'fixup'].includes(plan.todo[0]?.do)
        if (over && plan.done.some((x) => x.do === 'squash')) k.report(made, true)
      } else
        k.make({
          say: c!.say,
          parents: [tip.id],
          tree: m.tree,
          like: c,
          why: `${plan.as ?? 'rebase'} (${step.do})`,
        })
    }
    if (step.do === 'reword') {
      const tip = k.get(at()),
        text = edited(k, k.h.env.GIT_EDITOR ?? k.cfg('core.editor'), 'COMMIT_EDITMSG', tip.say + '\n')
      if (text === undefined)
        stop(
          'error: This practice git has no editor for messages. Use a line like: exec git commit --amend -m "New words"',
          1,
        )
      k.report(
        k.make({
          say: text!.replace(/^#.*\n?/gm, '').trim(),
          parents: tip.parents,
          tree: tip.tree,
          like: tip,
          why: 'rebase (reword)',
        }),
        true,
      )
    }
    if (step.do === 'edit') {
      plan.edit = at()
      err.push(
        `Stopped at ${short(c!.id)}...  ${step.say}`,
        'You can amend the commit now, with',
        '',
        '  git commit --amend ',
        '',
        'Once you are satisfied with your changes, run',
        '',
        '  git rebase --continue',
      )
      return
    }
  }
  const id = at()
  k.note('HEAD', id, `${plan.as ?? 'rebase'} (finish): returning to ${where(r)}`)
  if (plan.branch) {
    r.branches.set(plan.branch, id)
    r.head = { branch: plan.branch }
    k.note(
      plan.branch,
      id,
      `${plan.as ?? 'rebase'} (finish): refs/heads/${plan.branch} onto ${plan.onto}`,
    )
  }
  r.plan = undefined
  if (!k.quiet)
    err.push(`Successfully rebased and updated ${plan.branch ? where2(plan.branch) : 'detached HEAD'}.`)
  const kept = r.stash[0]
  if (kept?.say === 'autostash') {
    stash(k, ['pop'], true)
    err.push('Applied autostash.')
  }
}
const where2 = (b: string) => 'refs/heads/' + b
export const rebase: Command = (k) => {
  const { r, err, say, flag } = k
  if (flag('--continue', '--abort', '--skip', '--quit', '--edit-todo', '--show-current-patch')) {
    const plan = r.plan
    if (plan?.kind !== 'rebase') return stop('fatal: No rebase in progress?')
    if (flag('--quit')) {
      r.plan = r.merging = undefined
      return
    }
    if (flag('--abort')) {
      r.merging = undefined
      k.lay(k.treeOf(plan.from))
      r.head = plan.branch ? { branch: plan.branch } : { id: plan.from }
      k.note('HEAD', plan.from, `rebase (abort): returning to ${where(r)}`)
      r.plan = undefined
      return
    }
    if (flag('--skip')) {
      r.merging = undefined
      k.lay(k.treeOf(headOf(r)))
      return steps(k)
    }
    const m = r.merging
    if (m?.conflicts.size) {
      say.push(
        ...[...m.conflicts].sort().map((p) => `${p}: needs merge`),
        'You must edit all merge conflicts and then',
        'mark them as resolved using git add',
      )
      return 1
    }
    const tip = k.get(headOf(r)!)
    if (m) {
      const c = k.get(m.id)
      r.merging = undefined
      if (changed(tip.tree, r.stage).length) {
        const melt = m.name === 'fixup' || m.name === 'squash'
        k.report(
          k.make({
            say: !melt ? c.say : m.name === 'squash' ? `${tip.say}\n\n${c.say}` : tip.say,
            parents: melt ? tip.parents : [tip.id],
            tree: r.stage,
            like: melt ? tip : c,
            why: 'rebase (continue)',
          }),
        )
      }
    } else if (changed(tip.tree, r.stage).length)
      k.make({ say: tip.say, parents: tip.parents, tree: r.stage, like: tip, why: 'rebase (continue)' })
    plan.edit = undefined
    return steps(k)
  }
  if (r.plan?.kind === 'rebase')
    stop(
      [
        'fatal: It seems that there is already a rebase-merge directory, and',
        'I wonder if you are in the middle of another rebase.  If that is the',
        'case, please try',
        '\tgit rebase (--continue | --abort | --skip)',
        'If that is not the case, please',
        '\trm -fr ".git/rebase-merge"',
        'and run me again.  I am stopping in case you still have something',
        'valuable there.',
        '',
      ].join('\n'),
    )
  const skip = ['--onto', '-X', '-x', '--exec'],
    [first, second] = k.plain(skip),
    live = flag('-i', '--interactive'),
    here = 'branch' in r.head ? r.head.branch : undefined,
    name = second ?? here,
    up = flag('--root')
      ? undefined
      : (first ??
        (here && r.up.has(here)
          ? '@{u}'
          : stop(
              "There is no tracking information for the current branch.\nPlease specify which branch you want to rebase against.\nSee git-rebase(1) for details.\n\n    git rebase '<branch>'\n",
              1,
            ))),
    old = up && (find(r, up) ?? stop(`fatal: invalid upstream '${up}'`)),
    ontoName = k.value('--onto') ?? up!,
    from = second ? (find(r, second) ?? stop(`fatal: no such branch/commit '${second}'`)) : k.tip!
  const cross = base(r, old ?? '', from),
    onto = k.value('--onto')
      ? k.need(k.value('--onto')!)
      : (old ?? walk(r, from).at(-1)!.parents[0] ?? walk(r, from).at(-1)!.id)
  const work = k.seen()
  let kept = false
  const open = [...r.stage].some(([p, t]) => work.get(p) !== t),
    ready = changed(k.treeOf(k.tip), r.stage).length > 0
  if (open || ready) {
    if (flag('--autostash') || k.cfg('rebase.autostash') === 'true') {
      stash(k, ['push', '-m', 'autostash'], true)
      r.stash[0].say = 'autostash'
      err.push(`Created autostash: ${short(r.stash[0].id)}`)
      kept = true
    } else
      stop(
        open
          ? `error: cannot rebase: You have unstaged changes.${ready ? '\nerror: additionally, your index contains uncommitted changes.' : ''}\nerror: Please commit or stash them.`
          : 'error: cannot rebase: Your index contains uncommitted changes.\nerror: Please commit or stash them.',
        1,
      )
  }
  void kept
  const line = walk(r, from, old ? ancestors(r, old) : new Set()),
    theirs = old
      ? new Set(
          walk(r, old, ancestors(r, from))
            .filter((c) => c.parents.length < 2)
            .map((c) => deed(k, c)),
        )
      : new Set<string>(),
    list: Commit[] = []
  for (const c of [...line].reverse()) {
    if (c.parents.length > 1) continue
    if (theirs.has(deed(k, c)) && changed(k.treeOf(c.parents[0]), c.tree).length) {
      err.push(`warning: skipped previously applied commit ${short(c.id)}`)
      continue
    }
    list.push(c)
  }
  if (err.at(-1)?.startsWith('warning: skipped'))
    err.push(
      'hint: use --reapply-cherry-picks to include skipped commits',
      'hint: Disable this message with "git config advice.skippedCherryPicks false"',
    )
  const straight =
    cross === onto && !line.some((c) => c.parents.length > 1) && list.length === line.length
  if (straight && !live && !flag('-f', '--force-rebase', '--no-ff', '-x', '--exec')) {
    say.push(`Current branch ${name ?? 'HEAD'} is up to date.`)
    return
  }
  let todo: Step[] = list.map((c) => ({ do: 'pick', id: c.id, say: title(c) }))
  if (flag('--autosquash') || (live && k.cfg('rebase.autosquash') === 'true'))
    // fixup! and squash! know where they belong.
    for (const x of [...todo]) {
      const m = x.say.match(/^(fixup|squash)! (.*)$/)
      if (!m) continue
      const goal = m[2].replace(/^((fixup|squash)! )+/, ''),
        to = todo.findIndex((y) => y !== x && (y.say === goal || y.id.startsWith(goal)))
      if (to < 0) continue
      todo.splice(todo.indexOf(x), 1)
      let i = todo.findIndex((y) => y.say === goal || y.id.startsWith(goal)) + 1
      while (/^(fixup|squash)$/.test(todo[i]?.do)) i++
      todo.splice(i, 0, { ...x, do: m[1] })
    }
  const exec = k.value('-x', '--exec')
  if (exec) todo = todo.flatMap((t) => [t, { do: 'exec', id: '', say: exec }])
  let wrong = ''
  if (live) {
    const text = [
      ...todo.map((t) => (t.do === 'exec' ? `exec ${t.say}` : `${t.do} ${short(t.id)} ${t.say}`)),
      '',
      `# Rebase ${old ? short(old) : ''}..${short(from)} onto ${short(onto)} (${todo.length} command${s(todo.length)})`,
      '',
    ].join('\n')
    const how = k.h.env.GIT_SEQUENCE_EDITOR ?? k.cfg('sequence.editor') ?? k.h.env.GIT_EDITOR,
      now = edited(k, how, 'rebase-merge/git-rebase-todo', text)
    if (now === undefined)
      stop('error: This practice git has no editor. Say with GIT_SEQUENCE_EDITOR what should happen.', 1)
    todo = []
    const rows = now!.split('\n')
    rows.forEach((l, i) => {
      if (!l.trim() || l.trim()[0] === '#' || wrong) return
      const [, word, rest = ''] = l.trim().match(/^(\S+)\s*(.*)$/)!,
        what = words.includes(word) ? word : short1[word]
      const bad = (text: string) => (wrong = `${text}error: invalid line ${i + 1}: ${l}\n`)
      if (!what) return bad(`error: invalid command '${word}'\n`)
      if (what === 'exec') return todo.push({ do: what, id: '', say: rest })
      if (what === 'break') return todo.push({ do: what, id: '', say: '' })
      const [, id, more = ''] = rest.match(/^(\S*)\s*(?:# )?(.*)$/)!,
        hit = find(r, id)
      if (!id || !hit) return bad(`error: could not parse '${id}'\n`)
      if (/^(fixup|squash)$/.test(what) && !todo.some((t) => t.do !== 'drop' && t.id)) {
        wrong = `error: cannot '${what}' without a previous commit\n`
        return
      }
      todo.push({ do: what, id: hit, say: more })
    })
    if (!todo.length && !wrong) stop('error: nothing to do', 1)
  }
  r.was = from
  r.plan = { kind: 'rebase', onto, branch: name, from, todo, done: [], as: k.doing }
  if (second && here !== second) r.head = { id: from }
  // The first picks may already lie where they belong.
  let start = onto
  while (!wrong && todo[0]?.do === 'pick' && k.get(todo[0].id).parents[0] === start && todo.length) {
    start = todo[0].id
    r.plan.done.push(todo.shift()!)
  }
  k.mind(k.treeOf(start), 'checkout')
  k.lay(k.treeOf(start))
  r.head = { id: start }
  k.note('HEAD', start, `${k.doing ?? 'rebase'} (start): checkout ${ontoName ?? short(onto)}`)
  if (wrong)
    stop(
      `${wrong}You can fix this with 'git rebase --edit-todo' and then run 'git rebase --continue'.\nOr you can abort the rebase with 'git rebase --abort'.`,
      1,
    )
  return steps(k)
}

// ---- stash ----

const labelOf = (k: Kit) => {
  const c = k.get(k.tip!)
  return `${k.where() === 'detached HEAD' ? '(no branch)' : k.where()}: ${short(c.id)} ${title(c)}`
}
function stash(k: Kit, rest: string[], hush = false): number | void {
  const { r, say } = k,
    sub = rest[0] && rest[0][0] !== '-' ? rest[0] : 'push',
    more = rest[0] && rest[0][0] !== '-' ? rest.slice(1) : rest,
    has = (...f: string[]) => more.some((x) => f.includes(x)),
    out = hush ? [] : say
  const entry = (word = more.find((x) => x[0] !== '-')) => {
    const n = word === undefined ? 0 : +(word.match(/^(?:stash@\{)?(\d+)\}?$/)?.[1] ?? -1)
    if (!r.stash.length) stop('No stash entries found.', 1)
    return r.stash[n] ? n : stop(`error: stash@{${n}} is not a valid reference`, 1)
  }
  if (sub === 'list') {
    r.stash.forEach((x, i) => say.push(`stash@{${i}}: ${x.say}`))
    return
  }
  if (sub === 'clear') {
    r.stash = []
    return
  }
  if (sub === 'drop' || sub === 'pop' || sub === 'apply' || sub === 'branch') {
    const name = sub === 'branch' ? more.shift() : undefined,
      n = entry(),
      c = k.get(r.stash[n].id),
      was = k.treeOf(c.parents[0]),
      extra = c.parents[2] ? k.treeOf(c.parents[2]) : (new Map() as Tree)
    if (name) k.go(c.parents[0], { branch: name }, name, `Switched to a new branch '${name}'`)
    if (name) r.branches.set(name, c.parents[0])
    let torn = false
    if (sub !== 'drop') {
      const now = r.stage,
        lost = changed(was, c.tree).filter((p) => k.seen(true).get(p) !== now.get(p))
      if (lost.length)
        stop(
          `error: Your local changes to the following files would be overwritten by merge:\n${lost.map((p) => '\t' + p).join('\n')}\nPlease commit your changes or stash them before you merge.\nAborting${sub === 'pop' ? '\nThe stash entry is kept in case you need it again.' : ''}`,
          1,
        )
      const m = unite(was, now, c.tree, ['Updated upstream', 'Stashed changes'], {
          ...k.how(),
          old: 'Stash base',
        }),
        staged = new Map(now),
        same = !changed(now, m.tree).length
      torn = m.conflicts.size > 0
      const mine = [...k.seen()].filter(([p, t]) => now.has(p) && now.get(p) !== t)
      if (torn)
        k.halt(
          { ...m, id: c.id, name: 'stash', kind: 'stash', say: '', torn: [...m.conflicts] },
          m.tree,
          staged,
        )
      else {
        k.lay(m.tree)
        // New files stay marked for the next commit, everything else is only on the desk.
        r.stage = new Map([...staged, ...[...m.tree].filter(([p]) => !was.has(p) && !staged.has(p))])
      }
      for (const [p, t] of mine) k.put(r, `${k.root}/${p}`, t)
      for (const [p, t] of extra) k.put(r, `${k.root}/${p}`, t)
      if (has('--index')) {
        const index = k.treeOf(c.parents[1])
        for (const p of changed(was, index))
          if (index.has(p)) r.stage.set(p, index.get(p)!)
          else r.stage.delete(p)
      }
      if (!hush && !k.quiet) {
        out.push(...m.say)
        if (same) out.push('Already up to date.')
        k.status()
      }
    }
    if (torn) {
      out.push('The stash entry is kept in case you need it again.')
      return 1
    }
    if (sub !== 'apply') {
      r.stash.splice(n, 1)
      if (!k.quiet) out.push(`Dropped refs/stash@{${n}} (${c.id})`)
    }
    return
  }
  if (sub === 'show') {
    const c = k.get(r.stash[entry()].id),
      was = k.treeOf(c.parents[0])
    if (has('-p', '--patch'))
      say.push(...changed(was, c.tree).flatMap((p) => patch(p, was.get(p), c.tree.get(p))))
    else say.push(...stat(was, c.tree))
    return
  }
  if (sub !== 'push' && sub !== 'save')
    stop(
      `error: subcommand wasn't specified; 'push' can't be assumed due to unexpected token '${sub}'`,
      1,
    )
  const at = more.findIndex((x) => x === '-m' || x === '--message'),
    text = at >= 0 ? more[at + 1] : sub === 'save' ? more.find((x) => x[0] !== '-') : undefined,
    files = more.filter((x, i) => x[0] !== '-' && (at < 0 || i !== at + 1) && x !== text),
    all = has('-u', '--include-untracked', '-a', '--all'),
    tip = k.tip ?? stop('You do not have the initial commit yet', 1),
    old = k.treeOf(tip),
    work = k.seen(),
    mine = (p: string) => !files.length || files.includes(p)
  const desk: Tree = new Map()
  for (const p of new Set([...old.keys(), ...r.stage.keys()])) {
    const text = mine(p) ? work.get(p) : old.get(p)
    if (text !== undefined) desk.set(p, text)
  }
  const loose = all ? [...work].filter(([p]) => !r.stage.has(p)) : []
  if (!changed(old, desk).length && !changed(old, r.stage).filter(mine).length && !loose.length) {
    out.push('No local changes to save')
    return
  }
  const me = { ...k.me(), at: k.stamp() },
    add = (say: string, parents: string[], tree: Tree, open = false) =>
      commit(r, { ...me, say, parents, tree, ...(open ? { open } : {}) }).id,
    label = labelOf(k),
    index = add(`index on ${label}`, [tip], new Map(r.stage)),
    more2 = loose.length ? [add(`untracked files on ${label}`, [], new Map(loose))] : [],
    say2 = text ? `On ${label.split(':')[0]}: ${text}` : `WIP on ${label}`
  r.stash.unshift({ id: add(say2, [tip, index, ...more2], desk, true), say: say2 })
  for (const [p] of loose) k.h.remove(`${k.root}/${p}`)
  if (files.length) {
    for (const p of files) {
      if (old.has(p)) k.put(r, `${k.root}/${p}`, old.get(p)!)
      else k.h.remove(`${k.root}/${p}`)
      if (old.has(p)) r.stage.set(p, old.get(p)!)
      else r.stage.delete(p)
    }
  } else if (has('-k', '--keep-index')) k.lay(new Map(r.stage))
  else k.lay(old)
  if (!k.quiet) out.push(`Saved working directory and index state ${say2}`)
  void looseOf
}

// ---- bisect ----

function search(k: Kit) {
  const { r, say, err } = k,
    { good, bad, skipped } = r.bisect!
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
    k.full(k.get(bad))
    say.push('', ...stat(k.treeOf(k.get(bad).parents[0]), k.get(bad).tree))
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
    count = left.length < 3 ? 0 : 2 ** log2 < 3 * (left.length - 2 ** log2) ? log2 : log2 - 1
  say.push(
    `Bisecting: ${rest} revision${s(rest)} left to test after this (roughly ${count} step${s(count)})`,
  )
  const q = err.length
  k.go(best.c.id, { id: best.c.id }, best.c.id)
  err.length = q
  say.push(`[${best.c.id}] ${title(best.c)}`)
  return false
}
const bisect: Command = (k) => {
  const { r, say } = k,
    [sub, ...more] = k.rest
  if (sub === 'start') {
    r.bisect = { good: [], back: k.where(), skipped: [] }
    // As in real Git, whatever follows an unknown option counts as a path
    const cut = more.findIndex((x) => x[0] === '-'),
      [bad, ...good] = (cut < 0 ? more : more.slice(0, cut)).map((x) => k.need(x))
    if (bad && good.includes(bad)) {
      r.bisect = undefined
      return stop(`${bad} was both good and bad`, 1)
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
    search(k)
    return
  }
  if (sub === 'reset') {
    if (more[0]?.[0] === '-') return stop(`error: '${more[0]}' is not a valid commit`, 1)
    if (!r.bisect) return void say.push('We are not bisecting.')
    const { back } = r.bisect
    r.bisect = undefined
    k.go(r.branches.get(back)!, { branch: back }, back, `Switched to branch '${back}'`)
    return
  }
  if (!r.bisect) stop('You need to start by "git bisect start"', 1)
  if (sub === 'good' || sub === 'bad' || sub === 'skip') {
    const id = more[0] ? k.need(more[0]) : k.tip!
    if (sub === 'good') r.bisect!.good.push(id)
    else if (sub === 'bad') r.bisect!.bad = id
    else r.bisect!.skipped.push(id)
    search(k)
    return
  }
  if (sub === 'run') {
    const names = more.map((x) => `'${x}'`).join(' ')
    for (let n = 0; n < 40; n++) {
      say.push('running ' + names)
      const q = k.h.shell(more.map((x) => (/^[\w./=-]+$/.test(x) ? x : `'${x}'`)).join(' '))
      if (q.out) say.push(q.out.replace(/\n$/, ''))
      if (q.err) say.push(q.err.replace(/\n$/, ''))
      if (q.code > 127)
        stop(`error: bisect run failed: exit code ${q.code} from ${names} is < 0 or >= 128`, 1)
      const at = headOf(r)!
      if (q.code === 125) r.bisect!.skipped.push(at)
      else if (q.code) r.bisect!.bad = at
      else r.bisect!.good.push(at)
      if (search(k)) {
        say.push('bisect found first bad commit')
        break
      }
    }
    return
  }
  return stop('usage: git bisect [start|good|bad|skip|run|reset]', 1)
}
export const again: Record<string, Command> = {
  rebase,
  bisect,
  stash: (k) => stash(k, k.rest),
  'cherry-pick': again2('cherry-pick'),
  revert: again2('revert'),
}
