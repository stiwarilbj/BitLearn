import { harbor, type Port } from '../harbor/index.ts'
import type { Dict, Yaml } from '../harbor/yaml.ts'
import type { Event, Flow, Job, Mark, Said, Stepped } from '../model.ts'
import { session, type Parcel, type Session } from '../shell.ts'
import { check, Invalid, type File } from './check.ts'
import { gitTool, type Repo } from './git.ts'
import { digest, hex, sha256 } from './hash.ts'
import { full } from './host.ts'
import {
  asIf,
  fill,
  parse,
  statusWords,
  text,
  truth,
  work,
  Wrong,
  type Data,
  type Helpers,
  type Names,
} from './say.ts'
import {
  chosen,
  clone,
  epoch,
  files as filesOf,
  fits,
  place,
  stage,
  starts,
  type Happening,
} from './scene.ts'
import { gear, machine, type Machine } from './tools.ts'

// Runs workflow files the way GitHub Actions does: events start runs, runs have jobs that wait for each
// other, and every job gets a fresh machine with a shell. All of it happens on a clock of its own, so a
// pipeline of ten minutes is over at once and still takes ten minutes.
type Result = 'success' | 'failure' | 'cancelled' | 'skipped'
type Stored = { name: string; files: Map<string, Parcel> }
type Life = {
  run: Run
  id: string
  def: Dict
  name: string
  matrix: Dict | null
  at: number
  of: number
  // Waiting for its turn, running, or over
  phase: 'new' | 'held' | 'line' | 'on' | 'over'
  result?: Result
  // Failed, but it was allowed to
  soft?: boolean
  outputs: Record<string, string>
  view: Job
  halt?: string
  // Ends the step that is running now
  cut?: () => void
  key?: string
}
type Group = { lives: Life[]; result?: Result; outputs: Record<string, string>; begun: boolean }
type Run = {
  no: number
  id: number
  again: number
  file: File
  name: string
  why: Happening
  at: number
  groups: Map<string, Group>
  phase: 'new' | 'on' | 'over'
  stopped?: boolean
  result?: Result
  view: Flow
  key?: string
  artifacts: Map<string, Stored>
  summary: string[]
}
type Lock = { on?: Run | Life; next: { who: Run | Life; go: () => void }[] }
const isMap = (v: Yaml | undefined): v is Dict =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
const list = (v: Yaml | undefined): string[] =>
  v === undefined || v === null ? [] : (Array.isArray(v) ? v : [v]).map(String)
const plural = (n: number, s: string) => `${n} ${s}${n === 1 ? '' : 's'}`
const marks: Record<Result, Mark> = { success: 'ok', failure: 'bad', cancelled: 'stop', skipped: 'skip' }
const home = '/home/runner',
  desk = `${home}/work/lift/lift`,
  orders = `${home}/work/_temp/_runner_file_commands`
const images: Record<string, [Machine['os'], string]> = {
  'ubuntu-latest': ['Linux', 'ubuntu-24.04'],
  'ubuntu-24.04': ['Linux', 'ubuntu-24.04'],
  'ubuntu-22.04': ['Linux', 'ubuntu-22.04'],
  'macos-latest': ['macOS', 'macos-15'],
  'macos-15': ['macOS', 'macos-15'],
  'windows-latest': ['Windows', 'windows-2025'],
  'windows-2025': ['Windows', 'windows-2025'],
}

// Every combination of the lists, then what `exclude` takes away and `include` adds
export function spread(m: Dict): Dict[] {
  const { include, exclude, ...lists } = m
  const keys = Object.keys(lists)
  let all: Dict[] = keys.length ? [{}] : []
  for (const k of keys)
    all = all.flatMap((c) => ((lists[k] ?? []) as Yaml[]).map((v) => ({ ...c, [k]: v })))
  const like = (a: Yaml, b: Yaml) => JSON.stringify(a) === JSON.stringify(b)
  for (const x of (exclude ?? []) as Dict[])
    all = all.filter((c) => !Object.keys(x).every((k) => like(c[k] ?? null, x[k])))
  // An entry that fits none of the combinations becomes a new one, and later entries don’t add to it.
  const made = all.map((c) => ({ own: c, all: { ...c } })),
    extra: Dict[] = []
  for (const x of (include ?? []) as Dict[]) {
    const fit = made.filter((c) => Object.keys(x).every((k) => !(k in c.own) || like(c.own[k], x[k])))
    if (fit.length) for (const c of fit) Object.assign(c.all, x)
    else extra.push({ ...x })
  }
  return [...made.map((c) => c.all), ...extra]
}
const spoken = (v: Yaml): string =>
  isMap(v)
    ? Object.values(v).map(spoken).join(', ')
    : Array.isArray(v)
      ? v.map(spoken).join(', ')
      : String(v)

export function flow(before: string, code: string): Event[] {
  const scene = stage(before, code),
    events: Event[] = []
  // Without any events, somebody has just pushed.
  if (!scene.list.length) scene.list.push(...stage(before + '\n@push main', code).list)
  // ---- the clock ----
  let now = 0,
    turn = 0
  const todo: { t: number; n: number; go: () => void }[] = []
  const at = (t: number, go: () => void) => {
    const x = { t, n: turn++, go }
    const i = todo.findIndex((y) => y.t > t)
    todo.splice(i < 0 ? todo.length : i, 0, x)
    return () => void (todo.includes(x) && todo.splice(todo.indexOf(x), 1))
  }
  const until = (t: number) => {
    for (let n = 0; todo.length && todo[0].t <= t; n++) {
      if (n > 20000) throw Error('This pipeline doesn’t come to an end.')
      const x = todo.shift()!
      now = Math.max(now, x.t)
      x.go()
    }
    if (t < Infinity) now = Math.max(now, t)
  }
  // ---- what all runs share ----
  const caches = new Map<string, { files: [string, Parcel][]; size: number; branch: string }>(),
    locks = new Map<string, Lock>(),
    line: Life[] = [],
    runs: Run[] = [],
    numbers = new Map<string, number>()
  let busy = 0,
    port: Port | undefined
  const sea = /^@(docker|kube)\b/m.test(before)
  const world = (): Session => {
    const h = harbor(port)
    port ??= { registry: h.registry, crew: h.crew, kube: h.kube }
    const files = [...filesOf(clone(scene.repo, scene.repo.branches.get('main')!))].map(
      ([k, v]) => k + '=' + v.replace(/\n$/, '').replaceAll('\n', '\\n'),
    )
    return session([...files, ...scene.world].join('\n'), h.plug)
  }
  const boss = sea ? world() : undefined
  // Settings of the repository, and on top of them those of the environment
  const settings = (room?: string) => {
    const all: Record<string, string> = {}
    for (const [k, v] of Object.entries(scene.vars)) if (!k.includes('/')) all[k] = v
    if (room)
      for (const [k, v] of Object.entries(scene.vars))
        if (k.startsWith(room + '/')) all[k.slice(room.length + 1)] = v
    return all
  }
  const secrets = (room?: string) => {
    const all: Record<string, string> = {}
    for (const [k, v] of scene.secrets) if (!k.includes('/')) all[k] = v
    if (room)
      for (const [k, v] of scene.secrets) if (k.startsWith(room + '/')) all[k.slice(room.length + 1)] = v
    return all
  }

  // ---- events ----
  const workflows = (sha: string) =>
    [...scene.repo.commits.get(sha)!.tree]
      .filter(([p]) => /^\.github\/workflows\/[^/]+\.ya?ml$/.test(p))
      .sort(([a], [b]) => (a < b ? -1 : 1))
  const cause = (h: Happening) =>
    h.kind === 'push'
      ? h.tag
        ? `tag ${h.name}`
        : `push to ${h.name}`
      : h.kind === 'pull_request'
        ? `pull request #${h.no}${h.fork ? ' from a fork' : ''}${h.closed ? ' closed' : ''}`
        : h.kind === 'schedule'
          ? 'the clock'
          : h.kind === 'merge_group'
            ? 'merge queue'
            : h.kind === 'workflow_run'
              ? 'another workflow'
              : 'started by hand'
  const blank = (h: Happening, name: string, file: string, why?: string): Flow => ({
    name,
    file,
    cause: cause(h),
    say: h.say,
    by: h.by,
    sha: h.sha.slice(0, 7),
    state: why ? 'skip' : 'wait',
    at: now,
    took: 0,
    jobs: [],
    why,
    show: scene.open,
  })
  const flows: { h: Happening; view: Flow }[] = []
  const show = (h: Happening, view: Flow) => flows.push({ h, view })
  function happen(h: Happening) {
    if (h.kind === 'rerun') return again(h)
    const all = workflows(h.sha)
    if (h.stuck) return void show(h, blank(h, 'No run', '', h.stuck))
    if (!all.length)
      return void show(
        h,
        blank(h, 'No run', '', 'No run starts. There is no file in .github/workflows.'),
      )
    const quiet: Flow[] = []
    let begun = 0
    for (const [path, source] of all) {
      const file = check(path, source),
        ok = starts(file.tree.on, h),
        name = String(file.tree.name ?? path)
      if (ok === true) {
        begun++
        begin(file, name, h)
      } else quiet.push(blank(h, name, path, ok))
    }
    if (!begun || all.length === 1) quiet.forEach((q) => show(h, q))
  }
  function begin(file: File, name: string, h: Happening, old?: Run) {
    const no = old?.no ?? (numbers.get(file.name) ?? 0) + 1
    numbers.set(file.name, Math.max(no, numbers.get(file.name) ?? 0))
    const run: Run = {
      no,
      id: old?.id ?? 20260000 + runs.length * 37 + 411,
      again: (old?.again ?? 0) + 1,
      file,
      name,
      why: h,
      at: now,
      groups: new Map(),
      phase: 'new',
      view: blank(h, name, file.name),
      artifacts: old ? new Map(old.artifacts) : new Map(),
      summary: [],
    }
    const jobs = file.tree.jobs as Dict
    for (const id of Object.keys(jobs)) {
      const had = old?.groups.get(id)
      if (old && h.only === 'failed' && had?.result === 'success') {
        // Jobs that went well keep their result.
        run.groups.set(id, {
          ...had,
          lives: had.lives.map((l) => ({
            ...l,
            view: { ...l.view, ready: 0, from: 0, to: 0, kept: true },
          })),
        })
      } else run.groups.set(id, { lives: [], outputs: {}, begun: false })
    }
    runs.push(run)
    Object.assign(run.view, { no, again: run.again > 1 ? run.again : undefined })
    show(h, run.view)
    const c = file.tree.concurrency
    const go = () => {
      if (run.phase === 'over') return
      run.phase = 'on'
      next(run)
    }
    if (c === undefined) return go()
    const names = { github: github(run), vars: settings(), inputs: h.inputs ?? {} }
    const [key, cut] = wish(c, names)
    run.key = 'run ' + key
    take(run.key, run, cut, go)
  }
  function again(h: Happening) {
    const old = runs.at(-1)
    if (!old) return
    begin(old.file, old.name, { ...old.why, only: h.only }, old)
  }
  const wish = (c: Yaml, names: Names): [string, boolean, boolean] =>
    isMap(c)
      ? [
          text(fill(String(c.group), names)),
          truth(fill(String(c['cancel-in-progress'] ?? false), names)) &&
            text(fill(String(c['cancel-in-progress'] ?? ''), names)) !== 'false',
          c.queue === 'max',
        ]
      : [text(fill(String(c), names)), false, false]
  // One at a time for each group. Whoever waits gives way to somebody newer.
  function take(key: string, who: Run | Life, cut: boolean, go: () => void) {
    const lock = locks.get(key) ?? { next: [] }
    locks.set(key, lock)
    if (!lock.on) {
      lock.on = who
      return go()
    }
    for (const w of lock.next.splice(0))
      stop(
        w.who,
        `Canceling since a higher priority waiting request for ${key.replace(/^\w+ /, '')} exists`,
      )
    lock.next.push({ who, go })
    if (cut)
      stop(
        lock.on,
        `Canceling since a higher priority waiting request for ${key.replace(/^\w+ /, '')} exists`,
      )
  }
  function release(key: string | undefined, who: Run | Life) {
    const lock = key ? locks.get(key) : undefined
    if (!lock) return
    if (lock.on === who) {
      lock.on = undefined
      const n = lock.next.shift()
      if (n) {
        lock.on = n.who
        n.go()
      }
    } else lock.next = lock.next.filter((w) => w.who !== who)
  }
  function stop(x: Run | Life, why: string) {
    if (x.phase === 'over') return
    if ('groups' in x) {
      x.stopped = true
      x.view.why = why
      if (x.phase === 'new') return close(x)
      for (const g of x.groups.values()) for (const l of g.lives) stop(l, why)
      return next(x)
    }
    x.halt = why
    if (x.phase === 'on') x.cut?.()
    else end(x, 'cancelled', why)
  }

  // ---- runs and their jobs ----
  const github = (run: Run, id = ''): Dict => {
    const h = run.why,
      pr = h.kind === 'pull_request'
    const event: Dict = {
      repository: { default_branch: 'main', full_name: place },
      ...(pr
        ? {
            action: h.closed ? 'closed' : 'opened',
            number: h.no!,
            pull_request: {
              number: h.no!,
              title: h.say,
              merged: false,
              user: { login: h.by },
              head: { ref: h.head!, sha: scene.repo.branches.get(h.head!)!, repo: { fork: !!h.fork } },
              base: { ref: h.base!, sha: scene.repo.commits.get(h.sha)!.parents[0] ?? '' },
            },
          }
        : {}),
      ...(h.kind === 'push'
        ? {
            before: scene.repo.commits.get(h.sha)!.parents[0] ?? '0'.repeat(40),
            after: h.sha,
            head_commit: { message: scene.repo.commits.get(h.sha)!.say, id: h.sha },
          }
        : {}),
      ...(h.inputs ? { inputs: h.inputs } : {}),
      ...(h.kind === 'schedule'
        ? { schedule: String(((run.file.tree.on as Dict).schedule as Dict[])?.[0]?.cron ?? '') }
        : {}),
    }
    return {
      actor: h.by,
      triggering_actor: h.by,
      event_name: h.kind,
      event,
      ref: h.ref,
      ref_name: h.name,
      ref_type: h.tag ? 'tag' : 'branch',
      head_ref: h.head ?? '',
      base_ref: pr ? h.base! : '',
      sha: h.sha,
      repository: place,
      repository_owner: place.split('/')[0],
      run_id: String(run.id),
      run_number: String(run.no),
      run_attempt: String(run.again),
      workflow: run.name,
      job: id,
      server_url: 'https://github.com',
      workspace: desk,
      token: 'ghs_4rv3nL1ftT0k3n',
    }
  }
  const above = (run: Run, id: string, seen = new Set<string>()): Set<string> => {
    for (const n of list(((run.file.tree.jobs as Dict)[id] as Dict).needs))
      if (!seen.has(n)) {
        seen.add(n)
        above(run, n, seen)
      }
    return seen
  }
  const needs = (run: Run, id: string): Dict =>
    Object.fromEntries(
      list(((run.file.tree.jobs as Dict)[id] as Dict).needs).map((n) => {
        const g = run.groups.get(n)!
        return [n, { result: g.result!, outputs: g.outputs }]
      }),
    )
  // Starts every job that nothing holds back any more
  function next(run: Run) {
    if (run.phase !== 'on') return
    const jobs = run.file.tree.jobs as Dict
    let moved = true
    while (moved) {
      moved = false
      for (const [id, g] of run.groups) {
        if (g.begun || g.result) continue
        const def = jobs[id] as Dict,
          before = list(def.needs)
        if (before.some((n) => !run.groups.get(n)!.result)) continue
        moved = true
        open(run, id, def, g)
      }
    }
    if ([...run.groups.values()].every((g) => g.result)) close(run)
  }
  function open(run: Run, id: string, def: Dict, g: Group) {
    g.begun = true
    const names: Names = {
      github: github(run, id),
      vars: settings(),
      inputs: run.why.inputs ?? {},
      needs: needs(run, id),
    }
    const near = list(def.needs).map((n) => run.groups.get(n)!.result!),
      far = [...above(run, id)].map((n) => run.groups.get(n)!.result!)
    const help: Helpers = {
      success: () => !run.stopped && near.every((r) => r === 'success'),
      failure: () => far.includes('failure'),
      cancelled: () => !!run.stopped,
    }
    const view = (name: string): Job => ({
      id,
      name,
      needs: list(def.needs),
      state: 'wait',
      ready: now - run.at,
      from: now - run.at,
      to: now - run.at,
      steps: [],
    })
    const plain = String(def.name ?? id)
    const over = (result: Result, why: string) => {
      const life: Life = {
        run,
        id,
        def,
        name: plain,
        matrix: null,
        at: 0,
        of: 1,
        phase: 'over',
        result,
        outputs: {},
        view: { ...view(plain.includes('${{') ? id : plain), state: marks[result], why },
      }
      g.lives = [life]
      g.result = result
    }
    let go: boolean
    try {
      go = yes(def.if, names, help)
    } catch (e) {
      if (!(e instanceof Wrong)) throw e
      return over('failure', e.message)
    }
    if (!go) {
      const bad = list(def.needs).filter((n) => run.groups.get(n)!.result !== 'success')
      return over(
        run.stopped ? 'cancelled' : 'skipped',
        run.stopped
          ? 'The run was canceled before this job began.'
          : bad.length && !statusWords.test(String(def.if ?? ''))
            ? `Skipped, because ${bad.join(' and ')} didn’t succeed.`
            : `Skipped, because \`if: ${asIf(String(def.if)).trim()}\` isn’t true.`,
      )
    }
    const s = def.strategy as Dict | undefined
    let all: (Dict | null)[] = [null]
    if (s?.matrix !== undefined) {
      const whole = deep(s.matrix, names) as Yaml
      if (!isMap(whole)) return over('failure', 'The matrix isn’t a list of names and values.')
      all = spread(whole)
      if (!all.length) return over('skipped', 'Skipped, because the matrix is empty.')
    }
    const most =
      s?.['max-parallel'] === undefined ? Infinity : Number(fill(String(s['max-parallel']), names))
    g.lives = all.map((m, i) => {
      const own: Names = {
        ...names,
        matrix: m,
        strategy: {
          'fail-fast': s?.['fail-fast'] ?? true,
          'job-index': i,
          'job-total': all.length,
          'max-parallel': most === Infinity ? all.length : most,
        },
      }
      const name = plain.includes('${{')
        ? text(fill(plain, own))
        : m
          ? `${plain} (${Object.values(m).map(spoken).join(', ')})`
          : plain
      return {
        run,
        id,
        def,
        name,
        matrix: m,
        at: i,
        of: all.length,
        phase: 'new',
        outputs: {},
        view: view(name),
      }
    })
    const room = () => {
      for (const l of g.lives) {
        if (g.lives.filter((x) => x.phase !== 'new' && x.phase !== 'over').length >= most) return
        if (l.phase === 'new') hold(l)
      }
    }
    Object.assign(g, { room })
    room()
  }
  // Values inside lists and maps can hold expressions, too.
  const deep = (v: Yaml, names: Names, help?: Helpers): Data =>
    typeof v === 'string'
      ? fill(v, names, help)
      : Array.isArray(v)
        ? v.map((x) => deep(x, names, help))
        : isMap(v)
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x, names, help)]))
          : v
  const yes = (v: Yaml | undefined, names: Names, help: Helpers) => {
    if (v === undefined || v === null || v === '') return help.success!()
    const s = asIf(String(v)),
      r = truth(work(parse(s, Object.keys(names)), names, help))
    return r && (statusWords.test(s) || help.success!())
  }
  const strategy = (l: Life): Dict => ({
    'job-index': l.at,
    'job-total': l.of,
    'fail-fast': ((l.def.strategy as Dict) ?? {})['fail-fast'] ?? true,
  })
  const known = (l: Life): Names => ({
    github: github(l.run, l.id),
    vars: settings(l.view.room),
    inputs: l.run.why.inputs ?? {},
    needs: needs(l.run, l.id),
    matrix: l.matrix ?? {},
    strategy: strategy(l),
  })
  // Doors that may keep a job waiting: an environment with rules, a group, and a free machine
  function hold(l: Life) {
    l.phase = 'held'
    const e = l.def.environment,
      name = e === undefined ? '' : text(fill(String(isMap(e) ? e.name : e), known(l))),
      room = scene.rooms.get(name)
    if (name) l.view.room = name
    const lineUp = () => {
      if (l.phase !== 'held') return
      const c = l.def.concurrency
      if (c === undefined) return queue(l)
      const [key, cut] = wish(c, known(l))
      l.key = 'job ' + key
      take(l.key, l, cut, () => queue(l))
    }
    if (!room) return lineUp()
    const h = l.run.why
    if (
      room.branches.length &&
      !(room.branches.some((b) => fits(b, h.name)) && h.kind !== 'pull_request')
    )
      return end(
        l,
        'failure',
        `${h.kind === 'pull_request' ? h.ref : h.name} isn’t allowed to deploy to ${name} due to environment protection rules.`,
      )
    if (room.reviewers.length) {
      const a = room.answers.shift(),
        who = room.reviewers.join(' or ')
      l.view.why = `Waiting for ${who} to approve ${name}.`
      if (!a) return
      at(now + a.after, () => {
        if (l.phase !== 'held') return
        if (!a.ok) return end(l, 'failure', `${a.by} rejected ${name}.`)
        l.view.why = `${a.by} approved ${name} after ${span(a.after)}.`
        at(now + room.wait, lineUp)
      })
    } else {
      if (room.wait) l.view.why = `${name} waits ${span(room.wait)} first.`
      at(now + room.wait, lineUp)
    }
  }
  function queue(l: Life) {
    if (l.phase === 'over') return
    l.phase = 'line'
    line.push(l)
    serve()
  }
  const labels = (l: Life) => list(deep(l.def['runs-on'], known(l)) as Yaml)
  function serve() {
    for (const l of [...line]) {
      const want = labels(l),
        there = want.every((w) => w in images || scene.labels.includes(w))
      if (!there) {
        l.view.why = `Waiting for a runner. None has the label ${want.filter((w) => !(w in images) && !scene.labels.includes(w)).join(', ')}.`
        continue
      }
      if (busy >= scene.runners) {
        l.view.why ??= `Waited for a free runner. There ${scene.runners === 1 ? 'is only one' : `are only ${scene.runners}`}.`
        continue
      }
      line.splice(line.indexOf(l), 1)
      busy++
      ride(l, want)
    }
  }
  function end(l: Life, result: Result, why?: string) {
    if (l.phase === 'over') return
    const was = l.phase
    l.phase = 'over'
    l.result = result
    if (line.includes(l)) line.splice(line.indexOf(l), 1)
    if (was === 'on') busy--
    l.soft =
      result === 'failure' &&
      truth(fill(String(l.def['continue-on-error'] ?? ''), known(l))) &&
      String(fill(String(l.def['continue-on-error'] ?? ''), known(l))) !== 'false'
    Object.assign(l.view, {
      state: l.soft ? 'soft' : marks[result],
      to: now - l.run.at,
      ...(was === 'on' ? {} : { from: now - l.run.at }),
    })
    if (why) l.view.why = why
    release(l.key, l)
    const g = l.run.groups.get(l.id)!,
      quick = fill(String(((l.def.strategy as Dict) ?? {})['fail-fast'] ?? true), known(l))
    if (result === 'failure' && !l.soft && String(quick) !== 'false' && g.lives.length > 1)
      for (const o of g.lives)
        if (o !== l) stop(o, `Canceled, because ${l.name} failed and fail-fast is on.`)
    if (g.lives.every((x) => x.phase === 'over')) {
      const all = g.lives.map((x) => (x.soft ? 'success' : x.result!))
      g.result = all.includes('failure')
        ? 'failure'
        : all.includes('cancelled')
          ? 'cancelled'
          : 'success'
      for (const x of g.lives)
        for (const [k, v] of Object.entries(x.outputs)) if (v !== '') g.outputs[k] = v
    } else (g as Group & { room: () => void }).room()
    serve()
    next(l.run)
  }
  function close(run: Run) {
    if (run.phase === 'over') return
    run.phase = 'over'
    const all = [...run.groups.values()].map((g) => g.result)
    run.result = run.stopped
      ? 'cancelled'
      : all.includes('failure')
        ? 'failure'
        : all.includes('cancelled')
          ? 'cancelled'
          : 'success'
    Object.assign(run.view, { state: marks[run.result], took: now - run.at })
    release(run.key, run)
    // Workflows that wait for this one
    for (const [path, source] of workflows(scene.repo.branches.get('main')!)) {
      const file = check(path, source),
        on = file.tree.on,
        w = isMap(on) ? on.workflow_run : undefined
      if (isMap(w) && list(w.workflows).includes(run.name))
        begin(file, String(file.tree.name ?? path), {
          ...run.why,
          kind: 'workflow_run',
          inputs: { conclusion: run.result },
        })
    }
  }
  const span = (s: number) =>
    s >= 3600
      ? `${+(s / 3600).toFixed(1)} h`
      : s >= 60
        ? `${Math.floor(s / 60)}m${s % 60 ? ` ${Math.round(s % 60)}s` : ''}`
        : `${Math.round(s)}s`

  // ---- one job on its machine ----
  function ride(l: Life, want: string[]) {
    const { run } = l,
      h = run.why
    l.phase = 'on'
    l.view.from = now - run.at
    if (/^Waiting for a runner/.test(l.view.why ?? '')) l.view.why = undefined
    const [os, image] = images[want.find((w) => w in images) ?? 'ubuntu-latest']
    const closed = h.kind === 'pull_request' && !!h.fork
    const asked = l.def.permissions ?? run.file.tree.permissions
    const rights: Record<string, string> = isMap(asked)
      ? (Object.fromEntries(Object.entries(asked).map(([k, v]) => [k, String(v)])) as Record<
          string,
          string
        >)
      : asked === 'write-all'
        ? Object.fromEntries(
            'actions checks contents deployments issues packages pages pull-requests security-events statuses'
              .split(' ')
              .map((k) => [k, 'write']),
          )
        : { contents: 'read', packages: 'read' }
    if (closed) for (const k in rights) if (rights[k] === 'write') rights[k] = 'read'
    const token = 'ghs_4rv3nL1ftT0k3n',
      hidden = new Set([token])
    const own = closed ? {} : secrets(l.view.room)
    for (const v of Object.values(own)) if (v) hidden.add(v)
    const mask = (s: string) => {
      for (const v of [...hidden].sort((a, b) => b.length - a.length)) s = s.split(v).join('***')
      return s
    }
    let sh: Session
    const m: Machine = machine({
      now: () => (sh ? (sh.clock() - epoch) / 1000 : now),
      seed: run.no * 101 + run.again * 7 + l.at * 13,
      os,
      rights,
      shell: undefined as unknown as Session,
    })
    const box = sea ? harbor(port) : undefined
    const plug = (t: () => number) => gear(scene, () => m, box?.plug(t))(t)
    const mail: Record<string, string> = {}
    sh = session(sea ? '@docker\n@kube' : '', plug, {
      user: 'runner',
      dir: desk,
      env: { HOME: home },
      host: 'runner',
    })
    m.shell = sh
    sh.put(orders + '/', { text: '', owner: 'runner' })
    sh.put(desk + '/', { text: '', owner: 'runner' })
    const names = known(l)
    const base: Record<string, string> = {
      HOME: home,
      USER: 'runner',
      PATH: '/usr/local/bin:/usr/bin:/bin',
      CI: 'true',
      GITHUB_ACTIONS: 'true',
      GITHUB_WORKSPACE: desk,
      RUNNER_OS: os,
      RUNNER_TEMP: home + '/work/_temp',
    }
    for (const [k, v] of Object.entries(github(run, l.id)))
      if (typeof v === 'string' && k !== 'token') base['GITHUB_' + k.toUpperCase()] = v
    names.secrets = { ...own, GITHUB_TOKEN: token }
    names.runner = {
      os,
      name: 'GitHub Actions 1',
      temp: base.RUNNER_TEMP,
      arch: os === 'macOS' ? 'ARM64' : 'X64',
    }
    const env: Record<string, string> = {}
    const past: Dict = {}
    names.steps = past
    let status: Result = 'success'
    const halted = () => l.halt !== undefined
    const help: Helpers = {
      success: () => status === 'success' && !halted(),
      failure: () => status === 'failure' && !halted(),
      cancelled: halted,
      hash: (patterns) => {
        const all = sh
          .dump()
          .filter(
            ([p]) =>
              p.startsWith(desk + '/') &&
              !p.includes('/.git/') &&
              chosen(patterns, p.slice(desk.length + 1)),
          )
        if (!all.length) return ''
        return hex(sha256(...all.sort(([a], [b]) => (a < b ? -1 : 1)).map(([, f]) => sha256(f.text))))
      },
    }
    const levels = (...all: (Yaml | undefined)[]) => {
      const out: Record<string, string> = {}
      for (const e of all)
        if (isMap(e))
          for (const [k, v] of Object.entries(e))
            out[k] = text(deep(v, { ...names, env: { ...env, ...out } }, help))
      return out
    }
    const catchup = () => sh.wait(Math.max(0, epoch + now * 1000 - sh.clock()))
    // Every step ends after its time, or when somebody ends it.
    const step = (
      name: string,
      go: (
        log: (s: string, tone?: Said['tone']) => void,
        times: number[],
      ) => { ms: number; ok: boolean; soft?: boolean },
      then: (ok: boolean) => void,
      limit?: number,
    ) => {
      catchup()
      const lines: { t: number; s: Said }[] = [],
        from = sh.clock()
      const log = (s: string, tone?: Said['tone']) => {
        for (const x of mask(s).split('\n'))
          lines.push({ t: (sh.clock() - from) / 1000, s: { text: x, ...(tone ? { tone } : {}) } })
      }
      const r = go(log, [])
      let took = Math.max(r.ms, sh.clock() - from) / 1000
      let ok = r.ok
      if (limit !== undefined && took > limit * 60) {
        took = limit * 60
        ok = false
        for (let i = lines.length - 1; i >= 0; i--) if (lines[i].t > took) lines.splice(i, 1)
        lines.push({
          t: took,
          s: {
            text: `Error: The action '${name}' has timed out after ${plural(limit, 'minute')}.`,
            tone: 'bad',
          },
        })
      }
      const seen: Stepped = { name, state: 'wait', from: now - run.at, to: now - run.at, log: [] }
      l.view.steps.push(seen)
      const began = now
      let over = false
      const finish = (cut: boolean) => {
        if (over) return
        over = true
        l.cut = undefined
        seen.to = now - run.at
        seen.state = cut ? 'stop' : ok ? 'ok' : r.soft ? 'soft' : 'bad'
        seen.log = lines.filter((x) => !cut || x.t <= now - began).map((x) => x.s)
        if (cut) seen.log.push({ text: 'Error: The operation was canceled.', tone: 'bad' })
        then(ok && !cut)
      }
      const drop = at(now + took, () => finish(false))
      l.cut = () => {
        drop()
        finish(true)
      }
    }
    const steps = (l.def.steps ?? []) as Dict[],
      after: { name: string; go: (log: (s: string, tone?: Said['tone']) => void) => number }[] = []
    const most = Number(fill(String(l.def['timeout-minutes'] ?? 360), names))
    const alarm = at(now + most * 60, () => {
      l.halt = `The job has exceeded the maximum execution time of ${most}m0s.`
      l.cut?.()
    })
    const finish = () => {
      alarm()
      if (halted()) status = 'cancelled'
      if (isMap(l.def.outputs))
        for (const [k, v] of Object.entries(l.def.outputs)) {
          const x = text(fill(String(v), { ...names, env }, help))
          // A value with a secret in it never leaves the machine.
          l.outputs[k] = x && mask(x) !== x ? '' : x
          if (x && mask(x) !== x)
            l.view.steps.at(-1)?.log.push({
              text: `Warning: Skip output '${k}' since it may contain secret.`,
              tone: 'warn',
            })
        }
      if (!m.deployed.length) void 0
      end(l, status, l.halt ?? l.view.why)
    }
    const tidyUp = (k: number) => {
      const p = after[after.length - 1 - k]
      if (!p) return finish()
      step(
        p.name,
        (log) => ({ ms: p.go(log), ok: true }),
        () => tidyUp(k + 1),
      )
    }
    const go = (i: number): void => {
      if (i >= steps.length) return status === 'success' && !halted() ? tidyUp(0) : finish()
      const s = steps[i],
        id = typeof s.id === 'string' ? s.id : '__' + i
      names.env = { ...env }
      names.job = { status: halted() ? 'cancelled' : status }
      const first = s.run !== undefined ? String(s.run).trim().split('\n')[0] : String(s.uses)
      let name = String(s.name ?? 'Run ' + first)
      const vars = () => ({ ...levels(run.file.tree.env, l.def.env), ...env, ...levels(s.env) })
      try {
        names.env = { ...levels(run.file.tree.env, l.def.env), ...env }
        name = text(fill(name, names, help))
        if (!yes(s.if, names, help)) {
          past[id] = { outputs: {}, outcome: 'skipped', conclusion: 'skipped' }
          l.view.steps.push({
            name,
            state: 'skip',
            from: now - run.at,
            to: now - run.at,
            log: [],
            why: s.if === undefined ? undefined : `if: ${asIf(String(s.if)).trim()}`,
          })
          return go(i + 1)
        }
      } catch (e) {
        if (!(e instanceof Wrong)) throw e
        status = 'failure'
        l.view.steps.push({
          name,
          state: 'bad',
          from: now - run.at,
          to: now - run.at,
          log: [{ text: 'Error: ' + e.message, tone: 'bad' }],
        })
        return go(i + 1)
      }
      const soft = String(fill(String(s['continue-on-error'] ?? false), names)) === 'true'
      const out: Record<string, string> = {}
      step(
        name,
        (log) => {
          const mine = vars()
          names.env = mine
          let r: { ms: number; ok: boolean }
          try {
            r = s.uses !== undefined ? action(s, log, mine, out) : script(s, i, log, mine, out)
          } catch (e) {
            if (!(e instanceof Wrong)) throw e
            log('Error: ' + e.message, 'bad')
            r = { ms: 100, ok: false }
          }
          return { ...r, soft }
        },
        (ok) => {
          past[id] = {
            outputs: out,
            outcome: ok ? 'success' : halted() ? 'cancelled' : 'failure',
            conclusion: ok || soft ? 'success' : halted() ? 'cancelled' : 'failure',
          }
          if (!ok && !soft && !halted()) status = 'failure'
          go(i + 1)
        },
        s['timeout-minutes'] === undefined
          ? undefined
          : Number(fill(String(s['timeout-minutes']), names)),
      )
    }
    step(
      'Set up job',
      (log) => {
        log(`Runner image: ${image}`)
        log(
          'GITHUB_TOKEN permissions: ' +
            (Object.entries(rights)
              .map(([k, v]) => `${k}: ${v}`)
              .join(', ') || 'none'),
        )
        if (l.view.room) log(`Environment: ${l.view.room}`)
        return { ms: os === 'Linux' ? 2000 : 6000, ok: true }
      },
      () => go(0),
    )

    // ---- steps with `run` ----
    function script(
      s: Dict,
      i: number,
      log: (s: string, tone?: Said['tone']) => void,
      mine: Record<string, string>,
      out: Record<string, string>,
    ) {
      const usual = {
          ...(((run.file.tree.defaults as Dict)?.run as Dict) ?? {}),
          ...(((l.def.defaults as Dict)?.run as Dict) ?? {}),
        },
        body = text(fill(String(s.run), names, help)),
        kind = text(fill(String(s.shell ?? usual.shell ?? ''), names)),
        dir = text(fill(String(s['working-directory'] ?? usual['working-directory'] ?? ''), names)),
        cwd = dir
          ? dir[0] === '/'
            ? dir
            : desk + '/' + dir.replace(/^\.\//, '').replace(/\/$/, '')
          : desk
      const paths = {
        GITHUB_OUTPUT: `${orders}/output_${i}`,
        GITHUB_ENV: `${orders}/env_${i}`,
        GITHUB_PATH: `${orders}/path_${i}`,
        GITHUB_STEP_SUMMARY: `${orders}/summary_${i}`,
      }
      for (const p of Object.values(paths)) sh.put(p, { text: '', owner: 'runner' })
      const lines = body.trim().split('\n')
      log(`Run ${lines[0]}${lines.length > 1 ? ' …' : ''}`, 'note')
      if (!sh.has(cwd)) {
        log(
          `Error: An error occurred trying to start process '/usr/bin/bash' with working directory '${cwd}'. No such file or directory`,
          'bad',
        )
        return { ms: 50, ok: false }
      }
      const file = `${base.RUNNER_TEMP}/${digest(body).slice(0, 8)}.sh`
      let code = 0,
        at = 0
      const speak = (s: string, bad?: boolean) => {
        for (const x of s.replace(/\n$/, '').split('\n')) {
          const c = x.match(
            /^::(error|warning|notice|group|endgroup|add-mask|debug)(?: ([^:]*))?::(.*)$/,
          )
          if (!c) {
            log(x, bad ? 'bad' : undefined)
            continue
          }
          const [, what, more = '', say] = c
          if (what === 'add-mask') hidden.add(say)
          else if (what === 'group') log('▾ ' + say, 'note')
          else if (what === 'error' || what === 'warning' || what === 'notice') {
            const o = Object.fromEntries(more.split(',').map((p) => p.split('=')))
            log(
              `${what[0].toUpperCase() + what.slice(1)}: ${o.file ? o.file + (o.line ? ':' + o.line : '') + ': ' : ''}${say}`,
              what === 'error' ? 'bad' : what === 'warning' ? 'warn' : undefined,
            )
          }
        }
      }
      if (/^python\d?/.test(kind)) {
        sh.put(file.replace('.sh', '.py'), { text: body + '\n', owner: 'runner' })
        code = sh.script(
          `python ${file.replace('.sh', '.py')}`,
          { cwd, vars: { ...base, ...mine, ...paths, ...mail }, opts: ['e'] },
          (r) => {
            if (r.out) speak(r.out)
            if (r.err) speak(r.err)
          },
        )
      } else {
        if (kind && !/^(bash|sh)\b/.test(kind)) {
          log(`Error: The practice pipeline has bash, sh and python, but not ${kind}.`, 'bad')
          return { ms: 50, ok: false }
        }
        sh.put(file, { text: body + '\n', owner: 'runner' })
        code = sh.script(
          body,
          {
            cwd,
            vars: { ...base, ...mine, ...paths, ...mail },
            opts: kind === 'bash' ? ['e', 'pipefail'] : ['e'],
          },
          (r, source) => {
            const found = body.indexOf(source, at)
            if (found >= 0) at = found
            const no = body.slice(0, Math.max(0, at)).split('\n').length
            if (r.out) speak(r.out)
            if (r.err)
              speak(
                r.err.replace(
                  /^(?:\S*?(?:ba)?sh: )?(\S+): command not found$/gm,
                  `${file}: line ${no}: $1: command not found`,
                ),
              )
            if (source) at += 1
          },
        )
      }
      let ok = code === 0
      if (code) log(`Error: Process completed with exit code ${code}.`, 'bad')
      const said = (name: keyof typeof paths, take: (k: string, v: string) => void) => {
        const rows = (sh.text(paths[name]) ?? '').split('\n')
        for (let k = 0; k < rows.length; k++) {
          const block = rows[k].match(/^([^=]+?)<<(\S+)$/)
          if (block) {
            const e = rows.indexOf(block[2], k + 1)
            if (e < 0) break
            take(block[1], rows.slice(k + 1, e).join('\n'))
            k = e
          } else if (rows[k].includes('='))
            take(rows[k].slice(0, rows[k].indexOf('=')), rows[k].slice(rows[k].indexOf('=') + 1))
          else if (rows[k]) {
            ok = false
            log(
              `Error: Unable to process file command '${name === 'GITHUB_ENV' ? 'env' : 'output'}' successfully.`,
              'bad',
            )
            log(`Error: Invalid format '${rows[k]}'`, 'bad')
            break
          }
        }
      }
      said('GITHUB_OUTPUT', (k, v) => (out[k] = v))
      said('GITHUB_ENV', (k, v) => (env[k] = v))
      const sum = sh.text(paths.GITHUB_STEP_SUMMARY)
      if (sum) run.summary.push(...mask(sum).trimEnd().split('\n'))
      return { ms: 250, ok }
    }

    // ---- steps with `uses` ----
    function action(
      s: Dict,
      log: (s: string, tone?: Said['tone']) => void,
      mine: Record<string, string>,
      out: Record<string, string>,
    ) {
      const uses = String(s.uses),
        [what, version = ''] = uses.split('@')
      const w: Record<string, string> = {}
      if (isMap(s.with))
        for (const [k, v] of Object.entries(s.with)) w[k.toLowerCase()] = text(deep(v, names, help))
      const no = (text: string) => {
        log('Error: ' + text, 'bad')
        return { ms: 200, ok: false }
      }
      const good = (ms: number) => ({ ms, ok: true })
      log(`Run ${uses}`, 'note')
      if (!version && !what.startsWith('./'))
        return no(`Expected format {org}/{repo}[/path]@ref. Actual '${uses}'`)
      const real = (p: string) =>
        (p[0] === '~'
          ? home + p.slice(1)
          : p[0] === '/'
            ? p
            : desk + '/' + p.replace(/^\.\//, '')
        ).replace(/\/$/, '')
      const under = (p: string) => sh.dump().filter(([f]) => f === p || f.startsWith(p + '/'))
      switch (what) {
        case 'actions/checkout': {
          const ref = w.ref || h.sha,
            repo = scene.repo
          const sha = repo.commits.has(ref)
            ? ref
            : (repo.branches.get(ref.replace('refs/heads/', '')) ??
              h.tags?.get(ref.replace('refs/tags/', '')) ??
              repo.tags.get(ref.replace('refs/tags/', ''))?.id)
          if (!sha) return no(`A branch or tag with the name '${ref}' could not be found`)
          const depth = Math.floor(+(w['fetch-depth'] || 1)),
            all = depth === 0,
            branch = repo.branches.has(ref)
              ? ref
              : !w.ref && h.kind === 'push' && !h.tag
                ? h.name
                : undefined
          const copy: Repo = clone(repo, sha, {
            deep: all,
            depth: depth > 0 ? depth : 1,
            branch,
            tags: w['fetch-tags'] === 'true' || h.tag,
          })
          const to = w.path ? real(w.path) : desk
          m.repos.set(to, copy)
          for (const [p, t] of filesOf(copy)) sh.put(`${to}/${p}`, { text: t, owner: 'runner' })
          log(`Syncing repository: ${place}`)
          log(`Fetched ${all ? 'all ' : ''}${plural(copy.commits.size, 'commit')}`)
          log(`HEAD is now at ${sha.slice(0, 7)} ${repo.commits.get(sha)!.say.split('\n')[0]}`)
          out.commit = sha
          out.ref = w.ref || h.ref
          return good(900 + (all ? repo.commits.size * 20 : 0))
        }
        case 'actions/setup-python': {
          const v =
            w['python-version'] ||
            sh.text(desk + '/' + (w['python-version-file'] || '.python-version'))?.trim() ||
            '3.13'
          const exact =
            /^3\.(1[0-4])$/.test(v) || /^3\.(1[0-4])\.\d+$/.test(v)
              ? v.split('.').slice(0, 2).join('.')
              : v === '3.x' || v === '3'
                ? '3.14'
                : ''
          if (!exact)
            return no(
              `The version '${v}' with architecture 'x64' was not found for this operating system.`,
            )
          m.version = exact
          out['python-version'] = full(exact)
          log(`Successfully set up CPython (${full(exact)})`)
          let ms = 900
          if (w.cache === 'pip') {
            const file = ['requirements.txt', 'pyproject.toml'].find((f) => sh.has(desk + '/' + f))
            if (!w['cache-dependency-path'] && !file)
              return no(
                `No file in ${desk} matched to [**/requirements.txt or **/pyproject.toml], make sure you have checked out the target repository`,
              )
            const key = `setup-python-${os}-x64-24.04-Ubuntu-python-${full(exact)}-pip-${help.hash!([w['cache-dependency-path'] || '**/' + file!])}`
            ms += fetch(
              key,
              [],
              ['~/.cache/pip'],
              log,
              out,
              (k) => log(`Cache restored from key: ${k}`),
              () => log('pip cache is not found'),
            )
            keep(name(s, uses), key, ['~/.cache/pip'], out['cache-hit'] === 'true')
          }
          return good(ms)
        }
        case 'actions/cache':
        case 'actions/cache/restore':
        case 'actions/cache/save': {
          const paths = (w.path ?? '')
            .split('\n')
            .map((p) => p.trim())
            .filter(Boolean)
          if (!w.key) return no('Input required and not supplied: key')
          if (!paths.length) return no('Input required and not supplied: path')
          let ms = 300
          if (what.endsWith('save')) return good(ms + save(w.key, paths, log))
          ms += fetch(
            w.key,
            (w['restore-keys'] ?? '')
              .split('\n')
              .map((k) => k.trim())
              .filter(Boolean),
            paths,
            log,
            out,
            (k) => log(`Cache restored from key: ${k}`),
            () =>
              log(
                `Cache not found for input keys: ${[
                  w.key,
                  ...(w['restore-keys'] ?? '')
                    .split('\n')
                    .map((k) => k.trim())
                    .filter(Boolean),
                ].join(', ')}`,
              ),
          )
          if (what === 'actions/cache') keep(name(s, uses), w.key, paths, out['cache-hit'] === 'true')
          return good(ms)
        }
        case 'actions/upload-artifact': {
          const label = w.name || 'artifact',
            asked = (w.path ?? '')
              .split('\n')
              .map((p) => p.trim())
              .filter(Boolean)
          if (!asked.length) return no('Input required and not supplied: path')
          const found = asked.flatMap((p) =>
            /[*?]/.test(p)
              ? sh
                  .dump()
                  .filter(
                    ([f]) =>
                      f.startsWith(desk + '/') && fits(p.replace(/^\.\//, ''), f.slice(desk.length + 1)),
                  )
              : under(real(p)),
          )
          if (!found.length) {
            const say = `No files were found with the provided path: ${asked.join(', ')}. No artifacts will be uploaded.`
            if (w['if-no-files-found'] === 'error') return no(say)
            log('Warning: ' + say, 'warn')
            return good(400)
          }
          if (run.artifacts.has(label) && w.overwrite !== 'true')
            return no(
              'Failed to CreateArtifact: Received non-retryable error: Failed request: (409) Conflict: an artifact with this name already exists on the workflow run',
            )
          // The folder that all files share isn’t part of the artifact.
          const dirs = found.map(([f]) => f.split('/').slice(0, -1))
          let n = 0
          while (dirs.every((d) => d[n] !== undefined && d[n] === dirs[0][n])) n++
          const cut =
            asked.length === 1 &&
            !/[*?]/.test(asked[0]) &&
            under(real(asked[0]))[0]?.[0] !== real(asked[0])
              ? real(asked[0]).split('/').length
              : n
          run.artifacts.set(label, {
            name: label,
            files: new Map(found.map(([f, x]) => [f.split('/').slice(cut).join('/'), x])),
          })
          const size = found.reduce((t, [, x]) => t + x.size, 0)
          log(`With the provided path, there will be ${plural(found.length, 'file')} uploaded`)
          log(`Artifact ${label} has been successfully uploaded! Final size is ${size} bytes.`)
          out['artifact-digest'] = digest(...found.map(([, x]) => x.raw))
          log(`SHA256 digest of uploaded artifact is ${out['artifact-digest']}`)
          return good(900 + size / 2e5)
        }
        case 'actions/download-artifact': {
          const to = w.path ? real(w.path) : desk
          const all = w.name
            ? [w.name]
            : [...run.artifacts.keys()].filter((k) => !w.pattern || fits(w.pattern, k))
          for (const k of all) {
            const a = run.artifacts.get(k)
            if (!a) return no(`Unable to download artifact(s): Artifact not found for name: ${k}`)
            const dir = w.name || w['merge-multiple'] === 'true' ? to : `${to}/${k}`
            for (const [f, t] of a.files) sh.put(`${dir}/${f}`, { ...t, owner: 'runner' })
            log(`Artifact ${k} was downloaded: ${plural(a.files.size, 'file')}`)
          }
          if (!w.name) log(`Total of ${all.length} artifact(s) downloaded`)
          out['download-path'] = to
          return good(800)
        }
        case 'arven/cloud-login': {
          if (w.key) {
            m.role = 'the holder of the key'
            log('Signed in with a key that never runs out')
            return good(700)
          }
          if (rights['id-token'] !== 'write')
            return no(
              'Could not get an ID token. Did you mean to set the `id-token` permission to write?',
            )
          const sub =
            `repo:${place}:` +
            (l.view.room
              ? `environment:${l.view.room}`
              : h.kind === 'pull_request'
                ? 'pull_request'
                : `ref:${h.ref}`)
          log(`Subject of the token: ${sub}`)
          const t = scene.trust.find((x) => x.role === w.role)
          if (!t || !fits(t.sub, sub))
            return no(`The cloud doesn’t trust this subject with the role ${w.role}.`)
          m.role = `${w.role} for 15 minutes`
          log(`Signed in as ${w.role} for 15 minutes`)
          return good(900)
        }
        default:
          return no(
            `${uses} isn’t part of this practice pipeline. It has checkout, setup-python, cache, upload-artifact and download-artifact.`,
          )
      }
      void mine
    }
    function name(s: Dict, uses: string) {
      return 'Post ' + String(s.name ?? 'Run ' + uses)
    }
    // Caches of the own branch and of main can be read, and nobody else’s.
    function fetch(
      key: string,
      more: string[],
      paths: string[],
      _: unknown,
      out: Record<string, string>,
      hit: (k: string) => void,
      miss: () => void,
    ): number {
      const mine = [...caches].filter(([, c]) => c.branch === (h.head ?? h.name) || c.branch === 'main'),
        exact = mine.find(([k]) => k === key),
        near = exact ?? more.map((p) => mine.findLast(([k]) => k.startsWith(p))).find(Boolean)
      out['cache-hit'] = String(!!exact)
      if (!near) {
        out['cache-hit'] = ''
        miss()
        return 200
      }
      for (const [p, f] of near[1].files) sh.put(p, { ...f, owner: 'runner' })
      hit(near[0])
      void paths
      return 300 + near[1].size / 1e5
    }
    function save(key: string, paths: string[], log: (s: string, tone?: Said['tone']) => void) {
      const all = paths.flatMap((p) => {
        const r = (p[0] === '~' ? home + p.slice(1) : p[0] === '/' ? p : desk + '/' + p).replace(
          /\/$/,
          '',
        )
        return sh.dump().filter(([f]) => f === r || f.startsWith(r + '/'))
      })
      if (!all.length) {
        log(
          `Warning: Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved.`,
          'warn',
        )
        return 100
      }
      if (caches.has(key)) {
        log(
          `Failed to save: Unable to reserve cache with key ${key}, another job may be creating this cache.`,
        )
        return 100
      }
      const size = all.reduce((n, [, f]) => n + f.size, 0)
      caches.set(key, { files: all, size, branch: h.head ?? h.name })
      log(`Cache saved with key: ${key}`)
      return 300 + size / 6e4
    }
    function keep(label: string, key: string, paths: string[], hit: boolean) {
      after.push({
        name: label,
        go: (log) => {
          if (!hit) return save(key, paths, log)
          log(`Cache hit occurred on the primary key ${key}, not saving cache.`)
          return 100
        },
      })
    }
  }

  // ---- the whole story ----
  try {
    for (const h of scene.list) {
      if (h.after === undefined) {
        until(Infinity)
        if (runs.length) now += 60
      } else until(now + h.after)
      happen(h)
    }
    until(Infinity)
  } catch (e) {
    if (!(e instanceof Invalid)) throw e
    return [
      {
        error: {
          text: e.message,
          line:
            e.message.includes(scene.file) || /^You have an error/.test(e.message) ? e.line : undefined,
        },
      },
    ]
  }
  for (const run of runs) {
    const v = run.view
    v.jobs = [...run.groups.values()].flatMap((g) => g.lives.map((l) => l.view))
    if (run.summary.length) v.summary = run.summary
    if (run.phase !== 'over') v.took = Math.max(0, ...v.jobs.map((j) => j.to))
  }
  if (scene.require.length)
    for (const h of scene.list.filter((x) => x.kind === 'pull_request' || x.kind === 'merge_group')) {
      const mine = flows.filter((f) => f.h === h || (f.h.sha === h.sha && f.h.kind === h.kind)),
        jobs = mine.flatMap((f) => f.view.jobs)
      const rows = scene.require.map((name) => {
        const j = jobs.findLast((x) => x.name === name)
        return !j
          ? { name, state: 'wait' as const, say: 'Expected: waiting for status to be reported' }
          : {
              name,
              state: j.state,
              say: {
                ok: 'Successful',
                skip: 'Skipped, which counts as passed',
                bad: 'Failing',
                soft: 'Failing',
                stop: 'Canceled',
                wait: 'Still waiting',
              }[j.state],
            }
      })
      if (mine.length)
        mine.at(-1)!.view.checks = {
          open: rows.every((r) => r.state === 'ok' || r.state === 'skip'),
          rows,
        }
    }
  events.push(...flows.map((f) => ({ flow: f.view })))
  if (scene.commands.length) {
    const end = boss ?? later(scene.repo)
    if (boss) boss.wait(Math.max(0, epoch + now * 1000 - boss.clock()))
    events.push(...end.run(scene.commands.join('\n'), 'all'))
  }
  return events
}
// A terminal for afterward, with a fresh copy of the repository
function later(repo: Repo): Session {
  const copy = clone(repo, repo.branches.get('main')!, { deep: true, branch: 'main' }),
    repos = new Map([['/home/ann/lift', copy]])
  const s = session('lift/\n@in lift', (now) => gitTool(now, repos))
  for (const [p, t] of filesOf(copy)) s.put('/home/ann/lift/' + p, { text: t, owner: 'ann' })
  return s
}
