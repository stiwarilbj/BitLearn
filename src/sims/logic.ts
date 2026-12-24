import { dice } from './goal.ts'

// Sentences with and, or, not and ->. Names are single words.
export type Said =
  | { op: 'name'; name: string }
  | { op: 'not'; a: Said }
  | { op: 'and' | 'or' | 'if' | 'same'; a: Said; b: Said }
export function read(text: string): Said {
  const words = text.match(/<->|->|[()]|[A-Za-z_]\w*|\S/g) ?? []
  let at = 0
  const need = (w: string) => {
    if (words[at] !== w)
      throw Error(words[at] ? `“${words[at]}” doesn’t fit there` : `Something is missing`)
    at++
  }
  const one = (): Said => {
    const w = words[at]
    if (!w) throw Error('The sentence stops too early')
    if (w.toLowerCase() === 'not') return (at++, { op: 'not', a: one() })
    if (w === '(') {
      at++
      const inside = whole()
      need(')')
      return inside
    }
    if (!/^[A-Za-z_]\w*$/.test(w) || /^(and|or)$/i.test(w)) throw Error(`“${w}” doesn’t fit there`)
    at++
    return { op: 'name', name: w }
  }
  const chain = (word: 'and' | 'or', next: () => Said) => () => {
    let a = next()
    while (words[at]?.toLowerCase() === word) {
      at++
      a = { op: word, a, b: next() }
    }
    return a
  }
  const either = chain('or', chain('and', one))
  const whole = (): Said => {
    const a = either()
    if (words[at] === '->') return (at++, { op: 'if', a, b: whole() })
    if (words[at] === '<->') return (at++, { op: 'same', a, b: whole() })
    return a
  }
  const s = whole()
  if (at < words.length) throw Error(`“${words[at]}” doesn’t fit there`)
  return s
}
export type World = Record<string, boolean>
export const holds = (s: Said, w: World): boolean =>
  s.op === 'name'
    ? w[s.name]
    : s.op === 'not'
      ? !holds(s.a, w)
      : s.op === 'and'
        ? holds(s.a, w) && holds(s.b, w)
        : s.op === 'or'
          ? holds(s.a, w) || holds(s.b, w)
          : s.op === 'if'
            ? !holds(s.a, w) || holds(s.b, w)
            : holds(s.a, w) === holds(s.b, w)
export const names = (s: Said): string[] =>
  s.op === 'name' ? [s.name] : s.op === 'not' ? names(s.a) : [...names(s.a), ...names(s.b)]
// Every world, and the first sentence that rules it out
export function worlds(known: Said[], asked?: Said) {
  const all = [...new Set([...known, ...(asked ? [asked] : [])].flatMap(names))]
  const rows = Array.from({ length: 2 ** all.length }, (_, k) => {
    const w: World = Object.fromEntries(all.map((n, i) => [n, !((k >> (all.length - 1 - i)) & 1)]))
    return { w, out: known.findIndex((s) => !holds(s, w)), asked: asked ? holds(asked, w) : undefined }
  })
  const left = rows.filter((r) => r.out < 0)
  const verdict = !left.length
    ? 'clash'
    : !asked
      ? 'open'
      : left.every((r) => r.asked)
        ? 'yes'
        : left.some((r) => r.asked)
          ? 'open'
          : 'no'
  return { all, rows, left: left.length, verdict } as const
}

// Rules of the form "a and b -> c"
export type Law = { ifs: string[]; then: string }
export const laws = (text: string): Law[] =>
  text.split('\n').flatMap((l) => {
    const [a, b] = l.split('->').map((x) => x.trim())
    return a && b ? [{ ifs: a.split(/\s+and\s+/).map((x) => x.trim()), then: b }] : []
  })
export const kits = {
  bike: {
    title: 'A bike that won’t go',
    text: `pedals turn and wheel stands still -> chain is off
chain is off and chain is worn -> new chain
chain is off and chain is fine -> put it back on
wheel is flat and valve is wet -> new tube
wheel is flat and valve is dry -> pump it up
new tube -> go to the shop
new chain -> go to the shop`,
  },
  animal: {
    title: 'Which animal is it?',
    text: `has feathers -> is a bird
flies and lays eggs -> is a bird
gives milk -> is a mammal
is a mammal and eats meat -> is a hunter
is a hunter and has stripes -> tiger
is a hunter and has spots -> leopard
is a bird and swims -> penguin`,
  },
  benefit: {
    title: 'Help with the rent',
    text: `works and income is low -> income fits
is a student and income is low -> income fits
income fits and pays rent -> gets support
gets support and has children -> gets a bonus
owns a house -> refused`,
  },
}
export type Kit = keyof typeof kits
export const asks = (l: Law[]) => {
  const made = new Set(l.map((x) => x.then))
  return [...new Set(l.flatMap((x) => x.ifs))].filter((f) => !made.has(f))
}
// One round: the first rule that has everything it needs and says something new
export const fires = (l: Law[], known: string[]) =>
  l.findIndex((x) => !known.includes(x.then) && x.ifs.every((f) => known.includes(f)))
// Works back from a question. Stops at the first fact it has to ask for.
export function wonder(
  l: Law[],
  goal: string,
  told: Record<string, boolean>,
): { answer?: boolean; ask?: string; why: string[] } {
  const base = asks(l)
  const prove = (g: string, why: string[]): { answer?: boolean; ask?: string; why: string[] } => {
    if (g in told) return { answer: told[g], why }
    if (base.includes(g)) return { ask: g, why }
    for (const rule of l.filter((x) => x.then === g)) {
      const line = [...why, `${rule.ifs.join(' and ')} → ${rule.then}`]
      const proof: string[] = []
      let ok = true
      for (const f of rule.ifs) {
        const r = prove(f, line)
        if (r.ask) return r
        if (!r.answer) {
          ok = false
          break
        }
        if (!base.includes(f)) proof.push(...r.why)
      }
      // The reasons in the order they were found, the last one being the answer itself
      if (ok) return { answer: true, why: [...proof, line.at(-1)!] }
    }
    return { answer: false, why }
  }
  return prove(goal, [])
}

// Mines: numbers count the mines next to a square.
export const patch = { side: 6, mines: 6 }
const size = patch.side ** 2
export const around = Array.from({ length: size }, (_, i) => {
  const [x, y] = [i % patch.side, Math.floor(i / patch.side)]
  return Array.from({ length: size }, (_, k) => k).filter(
    (k) =>
      k !== i && Math.abs((k % patch.side) - x) <= 1 && Math.abs(Math.floor(k / patch.side) - y) <= 1,
  )
})
export function lay(seed: number, first: number) {
  const roll = dice(seed),
    out = new Set<number>()
  while (out.size < patch.mines) {
    const i = Math.floor(roll() * size)
    if (i !== first && !around[first].includes(i)) out.add(i)
  }
  return [...out]
}
export const count = (mines: number[], i: number) => around[i].filter((k) => mines.includes(k)).length
// Opening a zero opens everything next to it.
export function reveal(mines: number[], shown: number[], i: number) {
  const out = new Set(shown),
    line = [i]
  for (const k of line) {
    if (out.has(k) && k !== i) continue
    out.add(k)
    if (!mines.includes(k) && !count(mines, k)) line.push(...around[k].filter((n) => !out.has(n)))
  }
  return [...out]
}
const choose = (n: number, k: number) => {
  if (k < 0 || k > n) return 0
  let r = 1
  for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1)
  return r
}
// The chance of a mine on every closed square, from every way the mines could lie
export function odds(mines: number[], shown: number[]) {
  const safe = shown.filter((i) => !mines.includes(i))
  const edge = [...new Set(safe.flatMap((i) => around[i]))].filter((i) => !shown.includes(i))
  const far = Array.from({ length: size }, (_, i) => i).filter(
    (i) => !shown.includes(i) && !edge.includes(i),
  )
  const sums = safe.filter((i) => around[i].some((k) => edge.includes(k)))
  // Squares next to each other in this order share numbers, so dead ends show up early.
  const hits = Array(edge.length).fill(0) as number[]
  let total = 0,
    farMines = 0
  const mine = Array(size).fill(false) as boolean[],
    set = Array(size).fill(false) as boolean[]
  const fits = (i: number) =>
    around[i].every((n) => {
      if (!sums.includes(n)) return true
      const near = around[n].filter((k) => edge.includes(k))
      const now = near.filter((k) => mine[k]).length,
        open = near.filter((k) => !set[k]).length,
        want = count(mines, n)
      return now <= want && now + open >= want
    })
  const go = (k: number, used: number) => {
    if (used > patch.mines) return
    if (k === edge.length) {
      const ways = choose(far.length, patch.mines - used)
      if (!ways) return
      total += ways
      farMines += ways * (patch.mines - used)
      edge.forEach((i, n) => mine[i] && (hits[n] += ways))
      return
    }
    const i = edge[k]
    set[i] = true
    for (const m of [false, true]) {
      mine[i] = m
      if (fits(i)) go(k + 1, used + +m)
    }
    mine[i] = set[i] = false
  }
  go(0, 0)
  const out: (number | undefined)[] = Array(size).fill(undefined)
  edge.forEach((i, n) => (out[i] = hits[n] / total))
  far.forEach((i) => (out[i] = farMines / total / far.length))
  return out
}

// Blocks on a table with a few places. A state is what stands on each place, from the bottom up.
export type Piles = string[]
export const puzzles = {
  swap: { from: ['AB', '', ''], to: ['BA', '', ''] },
  // C stands on A, and both goals are easy on their own.
  trap: { from: ['AC', 'B', ''], to: ['CBA', '', ''] },
  tower: { from: ['ABCD', '', ''], to: ['DCBA', '', ''] },
  sort: { from: ['CA', 'DB', ''], to: ['ABCD', '', ''] },
}
export type Puzzle = keyof typeof puzzles
export const lift = (p: Piles, a: number, b: number): Piles =>
  p.map((s, i) => (i === a ? s.slice(0, -1) : i === b ? s + p[a].at(-1)! : s))
// Places are interchangeable, so only the towers count.
export const same = (a: Piles, b: Piles) => [...a].sort().join() === [...b].sort().join()
// Blocks that stand on something wrong, or above such a block. Each one has to move at least once.
export const misplaced = (p: Piles, goal: Piles) =>
  p.reduce((n, s) => {
    let ok = 0
    while (ok < s.length && goal.some((g) => g.slice(0, ok + 1) === s.slice(0, ok + 1))) ok++
    return n + s.length - ok
  }, 0)
export function arrange(from: Piles, to: Piles, hint: boolean) {
  const key = (p: Piles) => [...p].sort().join()
  const seen = new Map<string, { p: Piles; g: number; from?: string; move?: [number, number] }>()
  const lines: { p: Piles; g: number; from?: string; move?: [number, number] }[][] = []
  const push = (x: (typeof lines)[0][0]) => (lines[x.g + (hint ? misplaced(x.p, to) : 0)] ??= []).push(x)
  push({ p: from, g: 0 })
  for (let f = 0; f < 40; f++)
    for (let i = 0; i < (lines[f]?.length ?? 0); i++) {
      const now = lines[f][i],
        k = key(now.p)
      if (seen.has(k)) continue
      seen.set(k, now)
      if (same(now.p, to)) {
        const way: { p: Piles; move?: [number, number] }[] = []
        for (let x: typeof now | undefined = now; x; x = x.from ? seen.get(x.from) : undefined)
          way.unshift(x)
        return { way, opened: seen.size }
      }
      for (let a = 0; a < now.p.length; a++)
        for (let b = 0; b < now.p.length; b++)
          if (a !== b && now.p[a]) push({ p: lift(now.p, a, b), g: now.g + 1, from: k, move: [a, b] })
    }
  return { way: [], opened: seen.size }
}
