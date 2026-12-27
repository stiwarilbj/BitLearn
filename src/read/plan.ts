// Where the parts of a tree, a map of states or a map of blocks go in a drawing
export type Knot = { name: string; kids: Knot[]; kind?: string; id?: number; sub?: string }
export type Dot = {
  name: string
  x: number
  y: number
  w: number
  kind: string
  id?: number
  up: number
  sub?: string
  knot: Knot
}
const letters = (s: string) => Math.max(...s.split('\n').map((l) => [...l].length))
export const roomy = (s: string, k = 8) => Math.max(26, letters(s) * k + 14)
const gap = 12
// A tree with every parent centered above its children
export function layTree(t: Knot, level = 46): { dots: Dot[]; w: number; h: number } {
  const dots: Dot[] = []
  const put = (k: Knot, from: number, y: number, up: number): [mid: number, till: number] => {
    const w = Math.max(roomy(k.name), k.sub ? roomy(k.sub, 6.6) : 0),
      i = dots.length
    dots.push({ name: k.name, x: 0, y, w, kind: k.kind ?? '', id: k.id, up, sub: k.sub, knot: k })
    let x = from
    const mids = k.kids.map((c) => {
      const [m, end] = put(c, x, y + level, i)
      x = end + gap
      return m
    })
    let mid = mids.length ? (mids[0] + mids.at(-1)!) / 2 : from + w / 2
    if (mid - w / 2 < from) {
      const shift = from - (mid - w / 2)
      for (let j = i + 1; j < dots.length; j++) dots[j].x += shift
      mid += shift
    }
    dots[i].x = mid
    const till = Math.max(mid + w / 2, ...dots.slice(i + 1).map((d) => d.x + d.w / 2))
    return [mid, till]
  }
  const [, till] = put(t, 6, 20, -1)
  return {
    dots,
    w: till + 6,
    h: Math.max(...dots.map((d) => d.y)) + (dots.some((d) => d.sub) ? 28 : 20),
  }
}

// ——— Circles and arrows
export type State = { name: string; x: number; y: number; end: boolean; say?: string }
export type Path = { from: string; to: string; say: string }
// Spreads the states from left to right, by how many steps they are away from the first one.
export function spread(names: string[], ends: string[], paths: Path[]): State[] {
  const far = new Map([[names[0], 0]]),
    todo = [names[0]]
  while (todo.length) {
    const n = todo.shift()!
    for (const p of paths)
      if (p.from === n && !far.has(p.to)) {
        far.set(p.to, far.get(n)! + 1)
        todo.push(p.to)
      }
  }
  const lost = Math.max(...far.values()) + 1
  const by = new Map<number, string[]>()
  for (const n of names) {
    const d = far.get(n) ?? lost
    by.set(d, [...(by.get(d) ?? []), n])
  }
  const most = Math.max(...[...by.values()].map((l) => l.length))
  return names.map((n) => {
    const d = far.get(n) ?? lost,
      row = by.get(d)!
    // Neighbors in the same row would hide each other’s arrows, so every other column moves a little.
    return {
      name: n,
      x: d,
      y: row.indexOf(n) + (most - row.length) / 2,
      end: ends.includes(n),
    }
  })
}

// ——— Blocks of code, from top to bottom
export type Box = { name: string; lines: string[]; to: { to: string; say?: string }[] }
export type Laid = Box & { x: number; y: number; w: number; h: number; rank: number }
export type Road = {
  from: number
  to: number
  say?: string
  back: boolean
  d: string
  at: [number, number]
  turn: number
  // Where its word stands, if that isn’t next to the arrow
  tag?: [number, number]
}
export function layBoxes(
  boxes: Box[],
  per = 14,
): { boxes: Laid[]; roads: Road[]; w: number; h: number } {
  const at = new Map(boxes.map((b, i) => [b.name, i])),
    seen = new Map<number, 'open' | 'done'>(),
    back = new Set<string>(),
    order: number[] = []
  const visit = (i: number) => {
    seen.set(i, 'open')
    for (const { to } of boxes[i].to) {
      const j = at.get(to)!
      if (seen.get(j) === 'open') back.add(i + '>' + j)
      else if (!seen.has(j)) visit(j)
    }
    seen.set(i, 'done')
    order.unshift(i)
  }
  boxes.forEach((_, i) => !seen.has(i) && visit(i))
  const rank = boxes.map(() => 0)
  for (const i of order)
    for (const { to } of boxes[i].to) {
      const j = at.get(to)!
      if (!back.has(i + '>' + j)) rank[j] = Math.max(rank[j], rank[i] + 1)
    }
  const rows: number[][] = []
  boxes.forEach((_, i) => (rows[rank[i]] ??= []).push(i))
  const size = boxes.map((b) => ({
    w: Math.max(54, letters([b.name, ...b.lines].join('\n')) * 7 + 18),
    h: 20 + b.lines.length * per + (b.lines.length ? 5 : 2),
  }))
  const space = 26,
    wide = Math.max(...rows.map((r) => r.reduce((n, i) => n + size[i].w + space, -space))),
    side = back.size ? 34 : 8
  // Roads that skip a row go around it, on the right.
  const skips = boxes.some((b, i) =>
    b.to.some(({ to }) => rank[at.get(to)!] > rank[i] + 1 && !back.has(i + '>' + at.get(to)!)),
  )
  const laid: Laid[] = boxes.map((b, i) => ({ ...b, ...size[i], x: 0, y: 0, rank: rank[i] }))
  let y = 8
  for (const r of rows) {
    const w = r.reduce((n, i) => n + size[i].w + space, -space)
    let x = side + (wide - w) / 2
    const tall = Math.max(...r.map((i) => size[i].h))
    for (const i of r) {
      laid[i].x = x
      laid[i].y = y
      x += size[i].w + space
    }
    y += tall + 34
  }
  const w = side + wide + (skips ? 34 : 8),
    roads: Road[] = []
  laid.forEach((a, i) =>
    a.to.forEach(({ to, say }, k) => {
      const j = at.get(to)!,
        b = laid[j],
        n = a.to.length,
        x1 = a.x + (a.w * (k + 1)) / (n + 1),
        y1 = a.y + a.h
      if (back.has(i + '>' + j)) {
        const left =
            Math.min(...laid.filter((l) => l.rank >= b.rank && l.rank <= a.rank).map((l) => l.x)) - 14,
          y0 = a.y + a.h / 2,
          y2 = b.y + Math.min(16, b.h / 2)
        roads.push({
          from: i,
          to: j,
          say,
          back: true,
          d: `M${a.x} ${y0}C${left} ${y0} ${left} ${y0} ${left} ${y0 - 14}V${y2 + 14}C${left} ${y2} ${left} ${y2} ${b.x} ${y2}`,
          at: [b.x, y2],
          turn: 0,
        })
        return
      }
      const into = laid.flatMap((l, m) =>
          l.to.filter((t) => t.to === b.name && !back.has(m + '>' + j)).map(() => m),
        ),
        x2 = b.x + (b.w * (into.indexOf(i) + 1)) / (into.length + 1),
        y2 = b.y
      if (b.rank > a.rank + 1) {
        const right =
          Math.max(...laid.filter((l) => l.rank > a.rank && l.rank < b.rank).map((l) => l.x + l.w)) + 16
        roads.push({
          from: i,
          to: j,
          say,
          back: false,
          d: `M${x1} ${y1}C${x1} ${y1 + 22} ${right} ${y1 + 6} ${right} ${y1 + 34}V${y2 - 34}C${right} ${y2 - 6} ${x2} ${y2 - 22} ${x2} ${y2}`,
          at: [x2, y2],
          turn: 90,
          tag: [x1 + 11, y1 + 13],
        })
        return
      }
      roads.push({
        from: i,
        to: j,
        say,
        back: false,
        d: `M${x1} ${y1}C${x1} ${y1 + 18} ${x2} ${y2 - 18} ${x2} ${y2}`,
        at: [x2, y2],
        turn: 90,
      })
    }),
  )
  return { boxes: laid, roads, w, h: y - 34 + 8 }
}
