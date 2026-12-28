import { ancestors, blob, headOf, type Commit, type Repo, type Tree } from './repo.ts'

// The history as a picture: one row per commit, the newest at the top. The editor shows one picture for
// every command that changed something.
export type Tip = { kind: 'head' | 'branch' | 'far' | 'tag' | 'stash'; name: string }
export type Row = {
  id: string
  say: string
  who: string
  lane: number
  tips: Tip[]
  // Nobody points here anymore. Only the reflog still knows the way.
  ghost?: boolean
  // It wasn’t there in the picture before.
  new?: boolean
}
// From a commit down to one that it’s built on. `join` is the second parent of a merge.
export type Edge = { from: number; to: number; join?: boolean; ghost?: boolean }
export type Slip = { file: string; desk: string; stage: string; last: string }
export type Request = {
  no: number
  title: string
  from: string
  to: string
  state: 'open' | 'merged' | 'closed'
  notes: { say: string; ok?: boolean }[]
}
export type Place = {
  name: string
  server?: boolean
  rows: Row[]
  edges: Edge[]
  lanes: number
  // How many older commits aren’t drawn
  more: number
  // What is going on, such as a merge that waits
  note?: string
  slips?: Slip[]
  pulls?: Request[]
}
export type Frame = { say: string; places: Place[] }
export type Film = { frames: Frame[]; kind: 'history' | 'places' }

const title = (c: Commit) => c.say.split('\n')[0]
// The newest first, and nothing before what is built on it
function dated(list: Commit[], up: (c: Commit) => string[]) {
  const when = (c: Commit) => c.by?.at ?? c.at,
    kids = new Map(list.map((c) => [c.id, 0])),
    out: Commit[] = []
  for (const c of list) for (const p of up(c)) if (kids.has(p)) kids.set(p, kids.get(p)! + 1)
  const wait = [...list]
  while (wait.length) {
    let best = -1
    wait.forEach((c, i) => {
      if (!kids.get(c.id) && (best < 0 || when(c) > when(wait[best]))) best = i
    })
    const [c] = wait.splice(best, 1)
    out.push(c)
    for (const p of up(c)) if (kids.has(p)) kids.set(p, kids.get(p)! - 1)
  }
  return out
}
export function sketch(r: Repo, name: string, o: { server?: boolean; most?: number } = {}): Place {
  const roots = [
      headOf(r),
      ...r.branches.values(),
      ...[...r.tags.values()].map((t) => t.id),
      ...[...r.far.values()].flatMap((f) => [...f.seen.values()]),
    ].filter((x): x is string => !!x && r.commits.has(x)),
    live = new Set(roots.flatMap((x) => [...ancestors(r, x)])),
    kept = r.stash.map((x) => x.id),
    // Commits of the reflog that no branch leads to
    past = o.server ? [] : [...new Set((r.logs.get('HEAD') ?? []).map((m) => m.id))],
    lost = new Set(
      past
        .filter((x) => r.commits.has(x))
        .flatMap((x) => [...ancestors(r, x)])
        .filter((x) => !live.has(x)),
    ),
    list = [...live, ...lost, ...kept].map((x) => r.commits.get(x)!),
    // A stash hangs on the commit it was made on. Its other parents only confuse.
    up = (c: Commit) => (kept.includes(c.id) ? c.parents.slice(0, 1) : c.parents),
    all = dated(list, up),
    most = o.most ?? 12,
    seen = all.slice(0, most),
    at = new Map(seen.map((c, i) => [c.id, i]))
  // The main line keeps the first lane in every picture.
  const line = (x = '') => {
    const out = new Set<string>()
    for (; x; x = r.commits.get(x)?.parents[0] ?? '') out.add(x)
    return out
  }
  const own = r.branches.get('main'),
    // What the server has on top of it belongs to the same line.
    news = [...r.far.values()]
      .map((f) => f.seen.get('main'))
      .filter((x) => !!x && (!own || line(x).has(own))),
    trunk = line(news[0] ?? own ?? [...r.branches.values()][0])
  const wait: (string | undefined)[] = [],
    edges: Edge[] = [],
    rows: Row[] = []
  const free = () => {
    let l = 1
    while (wait[l]) l++
    return l
  }
  seen.forEach((c, i) => {
    const held = wait.indexOf(c.id, 1),
      lane = trunk.has(c.id) ? 0 : held > 0 ? held : free(),
      ghost = lost.has(c.id)
    wait.forEach((x, l) => {
      if (x === c.id) wait[l] = undefined
    })
    up(c).forEach((p, n) => {
      if (at.has(p))
        edges.push({ from: i, to: at.get(p)!, join: n > 0 || undefined, ghost: ghost || undefined })
      if (n === 0 && lane) wait[lane] = p
      else if (n && !trunk.has(p) && !wait.includes(p)) wait[free()] = p
    })
    const tips: Tip[] = []
    if (headOf(r) === c.id && !o.server) tips.push({ kind: 'head', name: 'HEAD' })
    const here = 'branch' in r.head ? r.head.branch : ''
    for (const [b, x] of [...r.branches].sort(([a], [b]) => +(b === here) - +(a === here)))
      if (x === c.id) tips.push({ kind: 'branch', name: b })
    for (const [f, k] of r.far)
      for (const [b, x] of k.seen) if (x === c.id) tips.push({ kind: 'far', name: `${f}/${b}` })
    for (const [t, x] of r.tags) if (x.id === c.id) tips.push({ kind: 'tag', name: t })
    const n = kept.indexOf(c.id)
    if (n >= 0) tips.push({ kind: 'stash', name: `stash@{${n}}` })
    rows.push({
      id: c.id.slice(0, 7),
      say: title(c),
      who: c.who,
      lane,
      tips,
      ...(ghost ? { ghost } : {}),
    })
  })
  return {
    name,
    ...(o.server ? { server: true } : {}),
    rows,
    edges,
    lanes: Math.max(1, ...rows.map((x) => x.lane + 1)),
    more: all.length - seen.length,
    ...(note(r) ? { note: note(r) } : {}),
  }
}
const note = (r: Repo): string | undefined => {
  const m = r.merging,
    bad = m ? [...m.conflicts] : []
  const wait = bad.length ? `waits for ${bad.join(' and ')}` : m ? 'waits for a commit' : 'is waiting'
  if (r.plan?.kind === 'rebase') return `A rebase ${m ? wait.replace('a commit', '--continue') : wait}`
  if (!m) return
  if (m.kind === 'stash') return bad.length ? `The stash ${wait}` : undefined
  return `A ${m.kind ?? 'merge'} ${wait}`
}
// The three places of every file. The same fingerprint means the same text.
export function slips(r: Repo, desk: Tree): Slip[] {
  const last = r.commits.get(headOf(r) ?? '')?.tree ?? new Map<string, string>(),
    print = (t: string | undefined) => (t === undefined ? '' : blob(t).slice(0, 7))
  return [...new Set([...last.keys(), ...r.stage.keys(), ...desk.keys()])].sort().map((file) => ({
    file,
    desk: print(desk.get(file)),
    stage: print(r.stage.get(file)),
    last: print(last.get(file)),
  }))
}
// What changed since the picture before
export function mark(now: Frame, was?: Frame): Frame {
  if (!was) return now
  return {
    ...now,
    places: now.places.map((p) => {
      const old = was.places.find((q) => q.name === p.name)
      if (!old) return p
      const known = new Set(old.rows.map((x) => x.id))
      return { ...p, rows: p.rows.map((x) => (known.has(x.id) ? x : { ...x, new: true })) }
    }),
  }
}
