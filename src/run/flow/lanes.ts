import type { Commit } from './repo.ts'

// The drawing on the left of `git log --graph`, line by line. It follows the rules of graph.c in Git: every
// line of history has a column, a merge opens one, and columns that wait for the same commit run together.
export function order(all: Commit[], parents: (c: Commit) => string[] = (c) => c.parents): Commit[] {
  const known = new Map(all.map((c) => [c.id, c])),
    wait = new Map<string, number>()
  for (const c of all) for (const p of parents(c)) if (known.has(p)) wait.set(p, (wait.get(p) ?? 0) + 1)
  const line = all.filter((c) => !wait.get(c.id)).reverse(),
    out: Commit[] = []
  while (line.length) {
    const c = line.pop()!
    out.push(c)
    for (const p of parents(c)) {
      if (!known.has(p)) continue
      wait.set(p, wait.get(p)! - 1)
      if (!wait.get(p)) line.push(known.get(p)!)
    }
  }
  return out
}
type State = 'rest' | 'merge' | 'join' | 'dot'
export function graph(
  all: Commit[],
  // What stands behind a commit. The first line follows the star.
  show: (c: Commit) => string[],
  parents: (c: Commit) => string[] = (c) => c.parents,
  // An empty line between two commits
  gap = false,
): string[] {
  const list = order(all, parents),
    known = new Set(list.map((c) => c.id)),
    out: string[] = []
  let columns: string[] = [],
    next: string[] = [],
    map: number[] = [],
    old: number[] = [],
    width = 0,
    at = 0,
    before = 0,
    layout = -1,
    edges = 0,
    edgesBefore = 0,
    state = 'rest' as State,
    last: State = 'rest'
  const right = () => map.every((t, i) => t < 0 || t === i >> 1)
  const is = (x: State) => state === x
  const turn = (to: State) => {
    last = state
    state = to
  }
  const pad = (s: string) => s.padEnd(width)
  for (const c of list) {
    const kids = parents(c).filter((p) => known.has(p)),
      n = kids.length
    before = at
    // Where every column goes from here
    columns = next
    next = []
    map = Array.from({ length: 2 * (columns.length + n) }, () => -1)
    width = 0
    edgesBefore = edges
    edges = 0
    let seen = false
    const enter = (id: string, idx: number) => {
      let i = next.indexOf(id),
        to
      if (i < 0) i = next.push(id) - 1
      if (n > 1 && idx > -1 && layout === -1) {
        const far = idx - i,
          shift = far > 1 ? 2 * far - 3 : 1
        layout = far > 0 ? 0 : 1
        edges = n + layout - 2
        to = width + (layout - 1) * shift
        width += 2 * layout
      } else if (edges > 0 && i === map[width - 2]) {
        to = width - 2
        edges = -1
      } else {
        to = width
        width += 2
      }
      map[to] = i
    }
    for (let i = 0; i <= columns.length; i++) {
      if (i === columns.length && seen) break
      const id = columns[i] ?? c.id
      if (id === c.id) {
        seen = true
        at = i
        layout = -1
        for (const p of kids) enter(p, i)
        if (!n) width += 2
      } else enter(id, -1)
    }
    while (map.length > 1 && map.at(-1)! < 0) map.pop()
    if (gap && out.length) {
      out.push(pad(columns.map(() => '| ').join('')))
      last = 'rest'
    }
    // The line with the star
    let row = '',
      past = false
    for (let i = 0; i <= columns.length; i++) {
      if (i === columns.length && past) break
      const id = columns[i] ?? c.id
      if (id === c.id) {
        past = true
        row += '*'
        if (n + layout > 3) row += '-'.repeat(2 * (n + layout - 3) - 1) + '.'
      } else if (past && edges > 1) row += '\\'
      else if (past && edges === 1)
        row += (last as State) === 'merge' && edgesBefore > 0 && before < i ? '\\' : '|'
      else if ((last as State) === 'join' && old[2 * i + 1] === i && map[2 * i] < i) row += '/'
      else row += '|'
      row += ' '
    }
    const [first, ...more] = show(c)
    out.push(pad(row) + first)
    turn(n > 1 ? 'merge' : right() ? 'rest' : 'join')
    const side = () => (more.length ? more.shift()! : '')
    if (is('merge')) {
      row = ''
      past = false
      let parent = false
      for (let i = 0; i <= columns.length; i++) {
        if (i === columns.length && past) break
        const id = columns[i] ?? c.id
        if (id === c.id) {
          past = true
          let k = layout
          kids.forEach((_, j) => {
            row += ['/', '|', '\\'][k]
            if (k === 2) row += edges > 0 || j < n - 1 ? ' ' : ''
            else k++
          })
          if (!edges) row += ' '
        } else if (past) row += (edges > 0 ? '\\' : '|') + ' '
        else {
          row += '|'
          if (layout || i !== at - 1) row += parent ? '_' : ' '
        }
        if (id === kids[0]) parent = true
      }
      out.push(pad(row) + side())
      turn(right() ? 'rest' : 'join')
    }
    while (is('join')) {
      ;[map, old] = [old, map]
      map = old.map(() => -1)
      let level = -1,
        goal = -1
      const flat = (i: number, target: number, from: number) => {
        if (level !== -1) return
        level = from
        goal = target
        for (let j = target * 2 + 3; j < i - 2; j += 2) map[j] = target
      }
      old.forEach((t, i) => {
        if (t < 0) return
        if (t * 2 === i) map[i] = t
        else if (map[i - 1] < 0) {
          map[i - 1] = t
          flat(i, t, i)
        } else if (map[i - 1] !== t) {
          map[i - 2] = t
          flat(i, t, i - 1)
        }
      })
      old = [...map]
      if (map.at(-1)! < 0) map.pop()
      let used = false
      row = ''
      for (let i = 0; i < map.length; i++) {
        const t = map[i]
        if (t < 0) row += ' '
        else if (t * 2 === i) row += '|'
        else if (t === goal && i !== level - 1) {
          if (i !== t * 2 + 3) map[i] = -1
          used = true
          row += '_'
        } else {
          if (used && i < level) map[i] = -1
          row += '/'
        }
      }
      out.push(pad(row) + side())
      if (right()) turn('rest')
    }
    // Whatever is left of the text stands next to the columns.
    for (const l of more) out.push(pad(next.map(() => '| ').join('')) + l)
  }
  return out
}
