import { hex } from './hash.ts'
import { ignored, sorted, stampOf, type Command, type Kit } from './git.ts'
import { ruling } from './git.ts'
import {
  ancestors,
  base,
  blob,
  changes,
  find,
  headOf,
  letter,
  lines,
  pairs,
  refs,
  s,
  short,
  stop,
  treeId,
  walk,
  type Commit,
  type Leaf,
  type Repo,
} from './repo.ts'
import { decorated } from './git.ts'

// The view under the hood: what Git stores and under which name, who wrote which line, and where HEAD has been.
type Thing = { kind: 'commit' | 'tree' | 'blob' | 'tag'; id: string; text: string; size: number }
const size = (t: string) => new TextEncoder().encode(t).length
const row = (l: Leaf) => `${l.mode.padStart(6, '0')} ${l.kind} ${l.id}\t${l.name}`
// Everything a repository holds, by name
export function stock(r: Repo): Map<string, Thing> {
  const all = new Map<string, Thing>()
  const text = (t: string) => {
    const id = blob(t)
    if (!all.has(id)) all.set(id, { kind: 'blob', id, text: t, size: r.sizes.get(t) ?? size(t) })
  }
  for (const c of r.commits.values()) {
    if (c.id === '-') continue
    const own = letter(c)
    all.set(c.id, { kind: 'commit', id: c.id, text: own, size: size(own) })
    treeId(c.tree, (id, list) =>
      all.set(id, {
        kind: 'tree',
        id,
        text: list.map(row).join('\n') + (list.length ? '\n' : ''),
        size: list.reduce((n, l) => n + l.mode.length + size(l.name) + 22, 0),
      }),
    )
    for (const t of c.tree.values()) text(t)
  }
  for (const t of [...r.stage.values(), ...r.spare]) text(t)
  for (const { own } of r.tags.values())
    if (own) all.set(own.id, { kind: 'tag', id: own.id, text: own.text, size: size(own.text) })
  return all
}
// HEAD, HEAD^{tree}, HEAD:song.txt or the beginning of a name
function thing(k: Kit, name: string): Thing | undefined {
  const all = stock(k.r),
    tree = name.match(/^(.+)\^\{tree\}$/),
    file = name.match(/^([^:]*):(.*)$/)
  if (tree) {
    const c = find(k.r, tree[1])
    return c ? all.get(hex(treeId(k.treeOf(c)))) : undefined
  }
  if (file) {
    const c = file[1] ? find(k.r, file[1]) : undefined,
      from = file[1] ? c && k.treeOf(c) : k.r.stage
    if (!from) return
    const p = file[2].replace(/\/$/, '')
    if (from.has(p)) return all.get(blob(from.get(p)!))
    const kids = new Map(
      [...from].flatMap(([f, t]) => (f.startsWith(p + '/') ? [[f.slice(p.length + 1), t]] : [])),
    )
    return kids.size ? all.get(hex(treeId(p ? kids : from))) : undefined
  }
  const tag = k.r.tags.get(name)?.own
  if (tag) return all.get(tag.id)
  const id = find(k.r, name)
  if (id) return all.get(id)
  if (!/^[\da-f]{4,40}$/.test(name)) return
  return [...all.values()].find((t) => t.id.startsWith(name))
}
function catFile(k: Kit) {
  const name = k.plain()[0],
    t = thing(k, name) ?? stop(`fatal: Not a valid object name ${name}`)
  if (k.flag('-t')) k.say.push(t.kind)
  else if (k.flag('-s')) k.say.push(String(t.size))
  else if (k.flag('-e')) return
  else k.say.push(...lines(t.text))
}
// Who last touched each line, told by following it back through the history
export function blame(
  r: Repo,
  path: string,
  from: string,
): { c: Commit; text: string; first: boolean }[] {
  const text = lines(r.commits.get(from)!.tree.get(path) ?? ''),
    out: ({ c: Commit; text: string; first: boolean } | undefined)[] = text.map(() => undefined)
  let open: Map<string, number[]> = new Map([[from, text.map((_, i) => i)]])
  // For every commit that still has open lines: where each of them stands in its version
  while (open.size) {
    const id = walk(r, [...open.keys()])[0].id,
      at = open.get(id)!,
      c = r.commits.get(id)!,
      now = lines(c.tree.get(path) ?? '')
    open.delete(id)
    const left = new Map(at.flatMap((n, i) => (n >= 0 ? [[i, n] as const] : [])))
    for (const p of c.parents) {
      const old = r.commits.get(p)?.tree.get(path)
      if (old === undefined) continue
      const same = new Map(pairs(lines(old), now).map(([a, b]) => [b, a])),
        up = open.get(p) ?? text.map(() => -1)
      for (const [i, n] of left)
        if (same.has(n)) {
          up[i] = same.get(n)!
          left.delete(i)
        }
      if (up.some((n) => n >= 0)) open.set(p, up)
    }
    for (const i of left.keys()) out[i] = { c, text: text[i], first: !c.parents.length }
    open = new Map([...open].filter(([, x]) => x.some((n) => n >= 0)))
  }
  return out as { c: Commit; text: string; first: boolean }[]
}
// Two versions in one: the first two columns say on which side a line is new.
export function combined(path: string, now: string, a: string, b: string, done = false): string[] {
  const r = lines(now),
    x = lines(a),
    y = lines(b),
    // Between the markers of a conflict, each side only finds itself in its own half.
    half = r.map(() => '')
  let part = ''
  r.forEach((l, i) => {
    if (l.startsWith('<<<<<<< ')) part = 'a'
    half[i] = /^(<<<<<<< |\|\|\|\|\|\|\| |>>>>>>> )|^=======$/.test(l) ? '-' : part
    if (l.startsWith('||||||| ')) part = '-'
    if (l === '=======' && part) part = 'b'
    if (l.startsWith('>>>>>>> ')) part = ''
  })
  const way = (old: string[], who: string) => {
      const own = r.flatMap((_, i) => (!half[i] || half[i] === who ? [i] : [])),
        at = new Map(
          pairs(
            old,
            own.map((i) => r[i]),
          ).map(([a, b]) => [own[b], a]),
        ),
        plus = new Set(r.flatMap((_, i) => (at.has(i) ? [] : [i]))),
        gone = new Map<number, string[]>()
      let n = 0
      for (let i = 0; i <= r.length; i++) {
        const to = i === r.length ? old.length : at.get(i)
        if (to === undefined) continue
        // What’s missing stood in front of the first line that is new here.
        let first = i
        while (first > 0 && plus.has(first - 1)) first--
        if (to > n) gone.set(first, old.slice(n, to))
        n = to + 1
      }
      return { plus, gone }
    },
    p = way(x, 'a'),
    q = way(y, 'b')
  type Row = { text: string; at: [number, number, number]; hot: boolean }
  const rows: Row[] = []
  let i = 0,
    j = 0
  for (let n = 0; n <= r.length; n++) {
    // What each side had here before. Lines that both had are shown once.
    const g = p.gone.get(n) ?? [],
      h = q.gone.get(n) ?? []
    let u = 0,
      v = 0
    for (const [c, d] of [...pairs(g, h), [g.length, h.length]]) {
      for (; u < c; u++) rows.push({ text: '- ' + g[u], at: [i++, j, n], hot: true })
      for (; v < d; v++) rows.push({ text: ' -' + h[v], at: [i, j++, n], hot: true })
      if (c < g.length) rows.push({ text: '--' + g[u++], at: [i++, j++, n], hot: true })
      v = Math.min(d + 1, h.length)
    }
    if (n === r.length) break
    const [m, o] = [p.plus.has(n), q.plus.has(n)]
    rows.push({ text: (m ? '+' : ' ') + (o ? '+' : ' ') + r[n], at: [i, j, n], hot: m || o })
    if (!m) i++
    if (!o) j++
  }
  // A place where only one side has changed something isn’t worth a word.
  for (let n = 0; n < rows.length; n++) {
    if (!rows[n].hot) continue
    let end = n
    for (let m = n + 1; m < rows.length && m - end <= 3; m++) if (rows[m].hot) end = m
    const part = rows.slice(n, end + 1).filter((z) => z.hot),
      who = (z: Row) => [0, 1].map((i) => +(z.text[i] !== ' ')).join('')
    if (who(part[0]) !== '11' && part.every((z) => who(z) === who(part[0])))
      for (const z of part) z.hot = false
    n = end
  }
  const near = rows.map((_, n) => rows.slice(Math.max(0, n - 3), n + 4).some((z) => z.hot)),
    out = [
      `diff --cc ${path}`,
      `index ${short(blob(a))},${short(blob(b))}..${done ? short(blob(now)) : '0000000'}`,
      `--- a/${path}`,
      `+++ b/${path}`,
    ]
  let last = 0
  for (let n = 0; n < rows.length; n++) {
    if (!near[n]) continue
    let end = n
    while (end < rows.length && near[end]) end++
    const part = rows.slice(n, end),
      count = (f: (t: string) => boolean) => part.filter((z) => f(z.text)).length,
      size = [
        count((t) => t[0] !== '+' && !(t[0] === ' ' && t[1] === '-')),
        count((t) => t[1] !== '+' && !(t[1] === ' ' && t[0] === '-')),
        count((t) => !t.slice(0, 2).includes('-')),
      ]
    const span = (from: number, many: number) => `${many ? from + 1 : from},${many}`
    // Real git names the last line before it that starts with a letter, without its last letter.
    const above = rows
      .slice(last, n)
      .filter((z) => /^[ +]{2}[a-z_$]/i.test(z.text))
      .at(-1)
      ?.text.slice(2)
      .slice(0, 40)
      .trimEnd()
      .slice(0, -1)
    last = end
    out.push(
      `@@@ -${span(part[0].at[0], size[0])} -${span(part[0].at[1], size[1])} +${span(part[0].at[2], size[2])} @@@${above ? ' ' + above : ''}`,
      ...part.map((z) => z.text),
    )
    n = end
  }
  return done && out.length === 4 ? [] : out
}
export const deep: Record<string, Command> = {
  'cat-file': catFile,
  'hash-object'(k) {
    const texts = k.flag('--stdin')
      ? [k.h.stdin]
      : k
          .plain()
          .map(
            (f) =>
              k.h.text(f) ?? stop(`fatal: could not open '${f}' for reading: No such file or directory`),
          )
    k.say.push(...texts.map(blob))
  },
  'ls-tree'(k) {
    const [name, dir] = k.plain(),
      root = k.treeOf(k.need(name, `fatal: Not a valid object name ${name}`)),
      only = k.flag('--name-only')
    if (k.flag('-r')) {
      for (const [p, t] of [...root].sort(([a], [b]) => (a < b ? -1 : 1)))
        k.say.push(only ? p : `100644 blob ${blob(t)}\t${p}`)
      return
    }
    let list: Leaf[] = []
    treeId(root, (_, l) => (list = l))
    for (const l of list) if (!dir || l.name === dir) k.say.push(only ? l.name : row(l))
  },
  'ls-files'(k) {
    for (const [p, t] of [...k.r.stage].sort(([a], [b]) => (a < b ? -1 : 1)))
      k.say.push(k.flag('-s', '--stage') ? `100644 ${blob(t)} 0\t${p}` : p)
  },
  'rev-parse'(k) {
    const say = k.say
    if (k.flag('--show-toplevel')) return void say.push(k.root)
    if (k.flag('--abbrev-ref')) return void say.push('branch' in k.r.head ? k.r.head.branch : 'HEAD')
    for (const a of k.plain()) {
      const id =
        k.r.tags.get(a)?.own?.id ?? (/[:{]/.test(a) && !/@\{/.test(a) ? thing(k, a)?.id : find(k.r, a))
      if (!id) {
        if (k.flag('--verify')) return stop('fatal: Needed a single revision')
        if (!k.flag('--short')) say.push(a)
        return stop(k.lost(a))
      }
      say.push(k.flag('--short') ? short(id) : id)
    }
  },
  'rev-list'(k) {
    const { revs } = sorted(k, ['-n']),
      from: string[] = [],
      without = new Set<string>()
    for (const x of revs) {
      const [a, b] = x.split('..')
      if (b === undefined) from.push(k.need(a))
      else {
        from.push(k.need(b || 'HEAD'))
        ancestors(k.r, k.need(a || 'HEAD')).forEach((i) => without.add(i))
      }
    }
    if (k.flag('--all')) from.push(...k.r.branches.values())
    const all = walk(k.r, from, without)
    k.say.push(...(k.flag('--count') ? [String(all.length)] : all.map((c) => c.id)))
  },
  'merge-base'(k) {
    const [a, b] = k.plain().map((x) => k.need(x, `fatal: Not a valid object name ${x}`))
    if (k.flag('--is-ancestor')) return ancestors(k.r, b).has(a) ? 0 : 1
    const id = base(k.r, a, b)
    if (!id) return 1
    k.say.push(id)
  },
  shortlog(k) {
    const by = new Map<string, Commit[]>()
    for (const c of walk(k.r, k.need(k.plain()[0] ?? 'HEAD')))
      by.set(c.who, [c, ...(by.get(c.who) ?? [])])
    const list = [...by].sort(([a, x], [b, y]) =>
      k.flag('-n', '-sn', '-ns') ? y.length - x.length || (a < b ? -1 : 1) : a < b ? -1 : 1,
    )
    for (const [who, all] of list)
      if (k.flag('-s', '-sn', '-ns')) k.say.push(`${String(all.length).padStart(6)}\t${who}`)
      else k.say.push(`${who} (${all.length}):`, ...all.map((c) => '      ' + c.say.split('\n')[0]), '')
  },
  blame(k) {
    const { revs, files } = (() => {
        const w = k.plain(['-L'])
        return w.length > 1 ? { revs: w.slice(0, -1), files: w.slice(-1) } : { revs: [], files: w }
      })(),
      file = k.inside + files[0],
      from = revs[0] ? k.need(revs[0], k.lost(revs[0])) : (k.tip ?? stop('fatal: no commits yet')),
      old = k.treeOf(from).get(file)
    if (old === undefined) stop(`fatal: no such path '${file}' in ${revs[0] ?? 'HEAD'}`)
    const at = (k.value('-L') ?? k.rest.find((a) => /^-L./.test(a))?.slice(2))?.split(','),
      all = blame(k.r, file, from)
    // Lines that nobody has committed yet
    const now = lines(revs[0] ? old! : (k.seen().get(file) ?? old!)),
      known = new Map(pairs(lines(old!), now).map(([a, b]) => [b, all[a]])),
      from1 = at ? +at[0] : 1,
      to = at ? (at[1]?.[0] === '+' ? from1 + +at[1].slice(1) - 1 : +(at[1] ?? now.length)) : now.length
    const rows = now.map((text, i) => ({ text, i, x: known.get(i) })).slice(from1 - 1, to)
    const wide = Math.max(...rows.map((l) => (l.x ? l.x.c.who : 'Not Committed Yet').length)),
      digits = String(to).length
    for (const { text, i, x } of rows)
      k.say.push(
        `${x ? (x.first ? '^' + x.c.id.slice(0, 7) : x.c.id.slice(0, 8)) : '00000000'} (${(x ? x.c.who : 'Not Committed Yet').padEnd(wide)} ${stampOf(x ? x.c.at : k.stamp(), 'iso')} ${String(i + 1).padStart(digits)}) ${text}`,
      )
  },
  reflog(k) {
    const words = k.plain(['-n']),
      sub = ['show', 'expire', 'delete', 'exists'].includes(words[0]) ? words.shift() : 'show'
    if (sub === 'expire') {
      if (k.flag('--expire', '--expire-unreachable') && k.rest.some((a) => a.endsWith('=now')))
        for (const [name, log] of k.r.logs) k.r.logs.set(name, log.slice(0, 0))
      return
    }
    const name = words[0] ?? 'HEAD',
      long = name.includes('/') && k.r.far.has(name.split('/')[0]) ? 'refs/remotes/' + name : name,
      n = +(k.value('-n') ?? k.rest.map((a) => a.match(/^-(\d+)$/)?.[1]).find(Boolean) ?? Infinity),
      log = k.r.logs.get(name) ?? (find(k.r, name) ? [] : stop(k.lost(name)))
    log
      .slice(0, n)
      .forEach((m, i) =>
        k.say.push(`${short(m.id)}${decorated(k) ? refs(k.r, m.id) : ''} ${long}@{${i}}: ${m.say}`),
      )
  },
  mv(k) {
    const [from, to] = k.plain().map((p) => k.inside + p.replace(/\/$/, '')),
      { r } = k,
      list = [...r.stage].filter(([p]) => p === from || p.startsWith(from + '/'))
    if (!list.length) stop(`fatal: bad source, source=${from}, destination=${to}`)
    const dir = [...r.stage.keys()].some((p) => p.startsWith(to + '/')),
      work = k.seen(true)
    for (const [p, t] of list) {
      const q = p === from ? (dir ? `${to}/${p.split('/').at(-1)}` : to) : to + p.slice(from.length)
      if (r.stage.has(q) && !k.flag('-f'))
        stop(`fatal: destination exists, source=${p}, destination=${q}`)
      r.stage.delete(p)
      r.stage.set(q, t)
      k.put(r, `${k.root}/${q}`, work.get(p) ?? t)
      k.h.remove(`${k.root}/${p}`)
    }
  },
  clean(k) {
    if (!k.rest.some((a) => /^-[a-z]*[nf]/.test(a)))
      stop(
        'fatal: clean.requireForce defaults to true and neither -i, -n, nor -f given; refusing to clean',
      )
    const all = k.rest.some((a) => /^-[a-z]*x/.test(a)),
      dirs = k.rest.some((a) => /^-[a-z]*d/.test(a)),
      dry = k.rest.some((a) => /^-[a-z]*n/.test(a)),
      gone = new Set<string>()
    for (const p of [...k.seen(all).keys()].filter((p) => !k.r.stage.has(p)).sort()) {
      const top = p.split('/')[0],
        inner = p.includes('/') && ![...k.r.stage.keys()].some((q) => q.startsWith(top + '/'))
      if (inner && !dirs) continue
      gone.add(inner ? top + '/' : p)
      if (!dry) k.h.remove(`${k.root}/${p}`)
    }
    k.say.push(...[...gone].map((p) => `${dry ? 'Would remove' : 'Removing'} ${p}`))
  },
  'check-ignore'(k) {
    const rules = lines(k.seen(true).get('.gitignore') ?? '')
    let hit = false
    for (const p of k.plain()) {
      const at = ruling(rules, k.inside + p)
      if (at < 0) continue
      hit = true
      k.say.push(k.flag('-v') ? `.gitignore:${at + 1}:${rules[at]}\t${p}` : p)
    }
    void ignored
    return hit ? 0 : 1
  },
  'count-objects'(k) {
    const all = [...stock(k.r).values()],
      loose = all.filter((t) => !k.r.packed.has(t.id)),
      packed = all.filter((t) => k.r.packed.has(t.id)),
      // On a disk, even the smallest file takes up 4 kilobytes. In a pack, it only needs what it holds.
      kb = loose.reduce((n, t) => n + 4 * Math.ceil(t.size / 4096), 0),
      pack = Math.ceil(packed.reduce((n, t) => n + t.size, 0) / 1024),
      flags = k.rest.filter((a) => a[0] === '-').join(''),
      human = /H/.test(flags) || flags.includes('--human-readable'),
      size = (n: number) =>
        !human
          ? `${n}`
          : !n
            ? '0 bytes'
            : n >= 1024 ** 2
              ? `${(n / 1024 ** 2).toFixed(2)} GiB`
              : n >= 1024
                ? `${(n / 1024).toFixed(2)} MiB`
                : `${n.toFixed(2)} KiB`
    if (!/v/.test(flags))
      return void k.say.push(
        `${loose.length} object${s(loose.length)}, ${human ? size(kb) : `${kb} kilobyte${s(kb)}`}`,
      )
    k.say.push(
      `count: ${loose.length}`,
      `size: ${size(kb)}`,
      `in-pack: ${packed.length}`,
      `packs: ${packed.length ? 1 : 0}`,
      `size-pack: ${size(pack)}`,
      'prune-packable: 0',
      'garbage: 0',
      `size-garbage: ${size(0)}`,
    )
  },
  // Throws away what no branch, no tag and no reflog can reach anymore
  gc(k) {
    const { r } = k
    for (const id of stock(r).keys()) r.packed.add(id)
    // Without --prune, everything stays for another two weeks.
    if (!k.flag('--prune')) return
    r.spare.clear()
    const keep = new Set<string>(),
      tips = [
        headOf(r),
        ...r.branches.values(),
        ...[...r.tags.values()].map((t) => t.id),
        ...[...r.far.values()].flatMap((f) => [...f.seen.values()]),
        ...r.stash.map((x) => x.id),
        ...[...r.logs.values()].flatMap((l) => l.map((m) => m.id)),
      ]
    for (const id of tips) if (id) ancestors(r, id).forEach((x) => keep.add(x))
    for (const id of [...r.commits.keys()]) if (!keep.has(id)) r.commits.delete(id)
    if (r.was && !r.commits.has(r.was)) r.was = undefined
  },
  fsck(k) {
    const { r } = k,
      keep = new Set<string>()
    for (const id of [
      headOf(r),
      ...r.branches.values(),
      ...[...r.tags.values()].map((t) => t.id),
      ...[...r.far.values()].flatMap((f) => [...f.seen.values()]),
      ...(k.flag('--no-reflogs', '--lost-found')
        ? []
        : [...r.logs.values()].flatMap((l) => l.map((m) => m.id))),
      ...r.stash.map((x) => x.id),
    ])
      if (id) ancestors(r, id).forEach((x) => keep.add(x))
    const lost = [...r.commits.values()].filter((c) => !keep.has(c.id)),
      inner = new Set(lost.flatMap((c) => c.parents))
    for (const c of lost)
      if (k.flag('--unreachable') || !inner.has(c.id))
        k.say.push(`${k.flag('--unreachable') ? 'unreachable' : 'dangling'} commit ${c.id}`)
    const used = new Set([...r.commits.values()].flatMap((c) => [...c.tree.values()]))
    for (const t of r.stage.values()) used.add(t)
    for (const t of r.spare) if (!used.has(t)) k.say.push(`dangling blob ${blob(t)}`)
  },
  prune(k) {
    k.rest.push('--prune')
    return deep.gc(k)
  },
}
