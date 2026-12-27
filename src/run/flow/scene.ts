import type { Dict, Yaml } from '../harbor/yaml.ts'
import { ancestors, base, changed, commit, fresh, headOf, join, type Commit, type Repo } from './git.ts'

// What has happened before a workflow starts: a repository with its commits and branches, the events in
// their order, and the settings around it. The setup of a program describes it, one line per thing:
//
//   cable.py=MAX = 60\n          a file of the first commit
//   @on fares by=Emre say=New prices     the next files belong to a new commit on this branch
//   @save cable.py               here goes the file from the editor
//   @push main   @pull fares   @fork fares   @merge fares   @tag v1.2.0   @cron   @start size=2
//   @queue fares tickets   @rerun failed          +20s sets the time after the event before
//   @secret KEY=abc   @secret production/KEY=xyz   @var PLACE=valley
//   @environment production reviewers=Wim wait=5m branches=main   @approve production after=2m by=Wim
//   @runners 2   @require test, lint   @package fares 2.0 from=2d mb=40   @trust deploy repo:*
export type Kind =
  'push' | 'pull_request' | 'schedule' | 'workflow_dispatch' | 'merge_group' | 'workflow_run' | 'rerun'
export type Happening = {
  kind: Kind
  // Seconds after the event before. Without it, everything else is over first.
  after?: number
  sha: string
  ref: string
  name: string
  tag?: boolean
  head?: string
  base?: string
  no?: number
  fork?: boolean
  closed?: boolean
  by: string
  say: string
  changed: string[]
  inputs?: Record<string, string>
  // Where the tags pointed at that moment. Somebody can move them later.
  tags?: Map<string, string>
  // Why nothing can start at all
  stuck?: string
  only?: string
}
export type Room = {
  name: string
  reviewers: string[]
  wait: number
  branches: string[]
  answers: { ok: boolean; after: number; by: string }[]
}
export type Pack = {
  name: string
  version: string
  // Seconds after the first event at which it appeared
  from: number
  mb: number
  needs: string[]
  code?: string
}
export type Scene = {
  repo: Repo
  file: string
  list: Happening[]
  secrets: Map<string, string>
  vars: Record<string, string>
  rooms: Map<string, Room>
  runners: number
  labels: string[]
  require: string[]
  packs: Pack[]
  trust: { role: string; sub: string }[]
  open?: { job: string; step?: string }
  // Lines for the practice Docker and Kubernetes, and what to run at the end
  world: string[]
  commands: string[]
}
// 90, 90s, 5m, 2h or 3d in seconds
export const seconds = (s: string) => {
  const m = s.match(/^\+?([\d.]+)([smhd]?)$/)
  return m ? +m[1] * { '': 1, s: 1, m: 60, h: 3600, d: 86400 }[m[2]]! : 0
}
// Options look like by=Emre. `say` takes everything that's left.
function options(rest: string[]) {
  const o: Record<string, string> = {},
    plain: string[] = []
  let after: number | undefined
  for (let i = 0; i < rest.length; i++) {
    const m = rest[i].match(/^([a-z]+)=(.*)$/)
    if (m?.[1] === 'say') {
      o.say = [m[2], ...rest.slice(i + 1)].join(' ')
      break
    }
    if (/^\+[\d.]+[smhd]?$/.test(rest[i])) after = seconds(rest[i])
    else if (m) o[m[1]] = m[2]
    else if (rest[i]) plain.push(rest[i])
  }
  return { o, plain, after }
}
export const epoch = Date.UTC(2026, 11, 24, 8, 54, 0)
export const place = 'arven/lift'

export function stage(before: string, code: string, fallback = '.github/workflows/ci.yml'): Scene {
  const r = fresh(),
    lines = before.split('\n')
  const scene: Scene = {
    repo: r,
    file:
      lines
        .find((l) => l.startsWith('@save '))
        ?.slice(6)
        .trim() ?? fallback,
    list: [],
    secrets: new Map(),
    vars: {},
    rooms: new Map(),
    runners: Infinity,
    labels: [],
    require: [],
    packs: [],
    trust: [],
    world: [],
    commands: [],
  }
  let clock = epoch / 1000 - 3600,
    number = 11
  const pulls = new Map<string, number>(),
    pushed = new Map<string, string>()
  // The commit that is being put together
  let now: { branch: string; by: string; say: string; tree: Map<string, string>; mail?: string } | null =
    {
      branch: 'main',
      by: 'Jonna',
      say: 'First version',
      tree: new Map(),
    }
  if (scene.file && !lines.some((l) => l.startsWith('@save '))) now.tree.set(scene.file, code + '\n')
  const seal = () => {
    if (!now) return
    const tip = r.branches.get(now.branch)
    const made = commit(r, {
      parents: tip ? [tip] : [],
      tree: now.tree,
      say: now.say,
      who: now.by,
      mail: now.by.toLowerCase() + '@arven.example',
      at: (clock += 300),
    })
    r.branches.set(now.branch, made.id)
    now = null
  }
  const get = (id: string): Commit => r.commits.get(id)!
  const tipOf = (b: string) => {
    const id = r.branches.get(b)
    if (!id) throw Error(`There is no branch ${b} in this scene`)
    return id
  }
  const merged = (into: string, from: string[], text: (b: string) => string, by: string) => {
    let id = tipOf(into)
    for (const b of from) {
      const m = join(r, id, tipOf(b), b)
      if (m.conflicts.size) return { id, torn: [...m.conflicts] }
      id = commit(r, {
        parents: [id, tipOf(b)],
        tree: m.tree,
        say: text(b),
        who: by,
        mail: by.toLowerCase() + '@arven.example',
        at: (clock += 60),
      }).id
    }
    return { id, torn: [] }
  }
  const add = (h: Omit<Happening, 'say' | 'by' | 'changed'> & Partial<Happening>) => {
    const c = get(h.sha)
    scene.list.push({
      say: c.say.split('\n')[0],
      by: c.who,
      changed: [],
      tags: new Map([...r.tags].map(([k, t]) => [k, t.id])),
      ...h,
    })
  }
  const fromBefore = (branch: string, id: string) => {
    const was = pushed.get(branch) ?? get(id).parents[0]
    pushed.set(branch, id)
    return changed(was ? get(was).tree : new Map(), get(id).tree)
  }
  for (const l of lines) {
    if (!l.trim()) continue
    if (l[0] !== '@' && l[0] !== '$' && l[0] !== '>' && l[0] !== '-') {
      const i = l.indexOf('=')
      if (!now) throw Error(`${l.slice(0, i)} belongs to no commit. Put @on in front of it.`)
      now.tree.set(
        l.slice(0, i),
        l
          .slice(i + 1)
          .replaceAll('\\n', '\n')
          .replace(/\n?$/, '\n'),
      )
      continue
    }
    if (l[0] === '-') {
      now?.tree.delete(l.slice(1))
      continue
    }
    if (l[0] === '>') {
      scene.commands.push(l.slice(2))
      continue
    }
    if (l[0] === '$') {
      scene.world.push(l)
      continue
    }
    const [what, ...rest] = l.split(' '),
      { o, plain, after } = options(rest)
    const text = rest.join(' ')
    const pair = (): [string, string] => [
      text.slice(0, text.indexOf('=')),
      text.slice(text.indexOf('=') + 1),
    ]
    switch (what) {
      case '@save':
        if (!now) throw Error('@save belongs to no commit')
        now.tree.set(scene.file, code + '\n')
        break
      case '@on': {
        seal()
        const branch = plain[0] ?? 'main',
          from = r.branches.get(branch) ?? tipOf('main')
        if (branch === 'main' && !pushed.has('main')) pushed.set('main', from)
        if (!r.branches.has(branch)) r.branches.set(branch, from)
        now = {
          branch,
          by: o.by ?? 'Jonna',
          say: o.say ?? 'More changes',
          tree: new Map(get(from).tree),
        }
        break
      }
      case '@push': {
        seal()
        const b = plain[0] ?? 'main',
          sha = tipOf(b)
        add({ kind: 'push', after, sha, ref: 'refs/heads/' + b, name: b, changed: fromBefore(b, sha) })
        break
      }
      case '@pull':
      case '@fork':
      case '@close': {
        seal()
        const b = plain[0],
          tip = tipOf(b)
        if (!pulls.has(b)) pulls.set(b, ++number)
        const no = pulls.get(b)!,
          m = merged('main', [b], () => `Merge ${tip} into ${tipOf('main')}`, 'GitHub')
        const root = base(r, tipOf('main'), tip)!
        add({
          kind: 'pull_request',
          after,
          sha: m.id,
          ref: `refs/pull/${no}/merge`,
          name: `${no}/merge`,
          head: b,
          base: 'main',
          no,
          fork: what === '@fork',
          closed: what === '@close',
          by: get(tip).who,
          say: get(tip).say.split('\n')[0],
          changed: changed(get(root).tree, get(tip).tree),
          stuck: m.torn.length
            ? `This branch has conflicts that must be resolved, in ${m.torn.join(' and ')}. No run starts until then.`
            : undefined,
        })
        break
      }
      case '@merge': {
        seal()
        const b = plain[0],
          no = pulls.get(b),
          by = o.by ?? get(tipOf(b)).who
        const m = merged(
          'main',
          [b],
          () => (no ? `Merge pull request #${no} from ${b}` : `Merge branch '${b}'`),
          by,
        )
        if (m.torn.length) throw Error(`${b} can’t be merged: ${m.torn.join(', ')}`)
        const was = tipOf('main')
        r.branches.set('main', m.id)
        pushed.set('main', m.id)
        add({
          kind: 'push',
          after,
          sha: m.id,
          ref: 'refs/heads/main',
          name: 'main',
          changed: changed(get(was).tree, get(m.id).tree),
        })
        break
      }
      case '@queue': {
        seal()
        const m = merged(
            'main',
            plain,
            (b) => `Merge pull request #${pulls.get(b) ?? ++number} from ${b}`,
            'GitHub',
          ),
          last = plain.at(-1)!,
          name = `gh-readonly-queue/main/pr-${pulls.get(last) ?? number}-${tipOf('main').slice(0, 7)}`
        add({
          kind: 'merge_group',
          after,
          sha: m.id,
          ref: 'refs/heads/' + name,
          name,
          base: 'main',
          by: get(tipOf(last)).who,
          say: plain.join(' + '),
          stuck: m.torn.length
            ? `${plain.join(' and ')} can’t be merged: both changed ${m.torn[0]}.`
            : undefined,
        })
        break
      }
      case '@tag': {
        seal()
        const sha = tipOf(o.at ?? 'main')
        r.tags.set(plain[0], { id: sha })
        // `@tag v1 before` was there long before this story begins
        if (plain[1] !== 'before')
          add({ kind: 'push', after, sha, ref: 'refs/tags/' + plain[0], name: plain[0], tag: true })
        break
      }
      case '@cron':
      case '@start': {
        seal()
        const inputs: Record<string, string> = {}
        for (const x of rest)
          if (/^[\w-]+=/.test(x) && !x.startsWith('by='))
            inputs[x.split('=')[0]] = x.slice(x.indexOf('=') + 1)
        add({
          kind: what === '@cron' ? 'schedule' : 'workflow_dispatch',
          after,
          sha: tipOf('main'),
          ref: 'refs/heads/main',
          name: 'main',
          by: o.by ?? 'Jonna',
          inputs,
        })
        break
      }
      case '@rerun':
        seal()
        add({ kind: 'rerun', after, sha: tipOf('main'), ref: '', name: '', only: plain[0] ?? 'all' })
        break
      case '@secret':
        scene.secrets.set(...pair())
        break
      case '@var':
        scene.vars[pair()[0]] = pair()[1]
        break
      case '@environment':
        scene.rooms.set(plain[0], {
          name: plain[0],
          reviewers: o.reviewers?.split(',') ?? [],
          wait: seconds(o.wait ?? '0'),
          branches: o.branches?.split(',') ?? [],
          answers: [],
        })
        break
      case '@approve':
      case '@reject':
        scene.rooms
          .get(plain[0])!
          .answers.push({ ok: what === '@approve', after: seconds(o.after ?? '60'), by: o.by ?? 'Wim' })
        break
      case '@runners':
        scene.runners = +plain[0]
        break
      case '@label':
        scene.labels.push(...plain)
        break
      case '@require':
        scene.require.push(...text.split(',').map((x) => x.trim()))
        break
      case '@package': {
        const at = text.indexOf(' := ')
        const p = options((at < 0 ? text : text.slice(0, at)).split(' '))
        scene.packs.push({
          name: p.plain[0],
          version: p.plain[1],
          from: seconds(p.o.from ?? '0'),
          mb: +(p.o.mb ?? 0.2),
          needs: p.o.needs?.split(',') ?? [],
          code: at < 0 ? undefined : text.slice(at + 4).replaceAll('\\n', '\n'),
        })
        break
      }
      case '@trust':
        scene.trust.push({ role: plain[0], sub: plain[1] })
        break
      case '@open':
        {
          // A job of a matrix has its value in parentheses: @open start (summit)
          const [, job, step] = text.match(/^(\S+(?: \(.*?\))?)(?: (.+))?$/)!
          scene.open = { job, step }
        }
        break
      default:
        scene.world.push(l)
    }
  }
  seal()
  return scene
}

// A copy for one machine. By default only the newest commit comes along, so there is no history to look at.
export function clone(
  from: Repo,
  sha: string,
  o: { deep?: boolean; depth?: number; branch?: string; tags?: boolean } = {},
): Repo {
  const r = fresh()
  const c = from.commits.get(sha)!
  if (o.deep) for (const id of ancestors(from, sha)) r.commits.set(id, from.commits.get(id)!)
  else {
    // The last few commits. The oldest of them don’t know their parents anymore.
    let edge = [sha]
    for (let n = o.depth ?? 1; n > 0; n--) {
      const before = edge.flatMap((id) => from.commits.get(id)!.parents)
      for (const id of edge) {
        const x = from.commits.get(id)!
        if (!r.commits.has(id)) r.commits.set(id, n > 1 ? x : { ...x, parents: [] })
      }
      edge = before
    }
  }
  if (o.deep) {
    for (const [k, id] of from.branches)
      for (const x of ancestors(from, id)) (r.commits.set(x, from.commits.get(x)!), void k)
    for (const [k, t] of from.tags) r.tags.set(k, t)
  } else if (o.tags) for (const [k, t] of from.tags) if (t.id === sha) r.tags.set(k, t)
  if (o.branch) {
    r.head = { branch: o.branch }
    r.branches.set(o.branch, sha)
  } else r.head = { id: sha }
  r.stage = new Map(c.tree)
  r.remote = from
  return r
}
export const files = (r: Repo) => r.commits.get(headOf(r)!)!.tree

// ---- what starts a workflow ----

// The patterns of branches, tags and paths: * stops at a slash and ** doesn’t.
export function fits(pattern: string, s: string) {
  let x = ''
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i]
    if (pattern.startsWith('**/', i)) {
      x += '(?:.*/)?'
      i += 2
    } else if (pattern.startsWith('**', i)) {
      x += '.*'
      i++
    } else if (c === '*') x += '[^/]*'
    else if ('?+[]'.includes(c)) x += c
    else if (c === '\\') x += '\\' + (pattern[++i] ?? '\\')
    else x += c.replace(/[.^${}()|]/g, '\\$&')
  }
  return new RegExp(`^${x}$`).test(s)
}
// Patterns are read from top to bottom, and one with ! takes something out again.
export const chosen = (patterns: string[], s: string) =>
  patterns.reduce((yes, p) => (p[0] === '!' ? yes && !fits(p.slice(1), s) : yes || fits(p, s)), false)
const list = (v: Yaml | undefined): string[] | undefined =>
  v === undefined || v === null ? undefined : (Array.isArray(v) ? v : [v]).map(String)
const isMap = (v: Yaml | undefined): v is Dict =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
const names = (s: string[]) =>
  s.length > 2 ? `${s.slice(0, 2).join(', ')} and ${s.length - 2} more` : s.join(' and ')

// True if the event starts the workflow, or the reason why it doesn’t
export function starts(on: Yaml, h: Happening): true | string {
  const all: Dict = isMap(on) ? on : Object.fromEntries((list(on) ?? []).map((k) => [k, null]))
  const called =
    { push: h.tag ? 'a pushed tag' : 'a push', pull_request: 'a pull request' }[h.kind as string] ??
    h.kind
  if (!(h.kind in all))
    return `No run starts. This workflow waits for ${names(Object.keys(all))}, and this was ${called}.`
  const o = all[h.kind]
  if (!isMap(o))
    return h.kind === 'pull_request' && h.closed
      ? 'No run starts. Closing a pull request isn’t one of the usual types.'
      : true
  if (h.kind === 'pull_request') {
    const types = list(o.types) ?? ['opened', 'synchronize', 'reopened'],
      type = h.closed ? 'closed' : 'opened'
    if (!types.includes(type))
      return `No run starts. The pull request was ${type}, and \`types\` lists ${names(types)}.`
  }
  const no = (key: string, what: string, them: string[]) =>
    `No run starts. \`${key}\` lists ${names(them)}, and ${what}.`
  if (h.kind === 'push' && h.tag) {
    const [yes, not] = [list(o.tags), list(o['tags-ignore'])]
    if (yes && !chosen(yes, h.name)) return no('tags', `the tag is ${h.name}`, yes)
    if (not && chosen(not, h.name)) return no('tags-ignore', `the tag is ${h.name}`, not)
    return yes || not || !(o.branches || o['branches-ignore'])
      ? true
      : 'No run starts. With `branches` alone, pushed tags don’t count.'
  }
  if (h.kind === 'push' || h.kind === 'pull_request' || h.kind === 'merge_group') {
    const b = h.kind === 'push' ? h.name : h.base!,
      [yes, not] = [list(o.branches), list(o['branches-ignore'])],
      what = h.kind === 'push' ? `the push went to ${b}` : `the pull request wants to go into ${b}`
    if (yes && !chosen(yes, b)) return no('branches', what, yes)
    if (not && chosen(not, b)) return no('branches-ignore', what, not)
    if (h.kind === 'push' && !yes && !not && (o.tags || o['tags-ignore']))
      return 'No run starts. With `tags` alone, pushes to a branch don’t count.'
    const [path, skip] = [list(o.paths), list(o['paths-ignore'])]
    if (path && !h.changed.some((f) => chosen(path, f)))
      return no('paths', `only ${names(h.changed)} changed`, path)
    if (skip && h.changed.every((f) => chosen(skip, f)))
      return no('paths-ignore', `only ${names(h.changed)} changed`, skip)
  }
  return true
}
