import { dice } from './goal.ts'

// A game tree with numbers at the bottom. You want a high number, and the opponent a low one.
export type Rule = 'you' | 'them' | 'chance'
export type Look = { path: string; value: number; low: number; high: number }
export type Walked = {
  value: number
  best: number
  // Which ends were looked at, in order, and what every inner node came to
  seen: string[]
  values: Record<string, number>
  cuts: string[]
}
// `path` names a node: "" is the top, "0" its first move and "01" the second reply to that.
export function weigh(leaves: number[], wide: number, deep: number, second: Rule, cut: boolean): Walked {
  const seen: string[] = [],
    values: Record<string, number> = {},
    cuts: string[] = []
  const kind = (level: number): Rule => (level % 2 ? second : 'you')
  const leaf = (path: string) => leaves[[...path].reduce((n, d) => n * wide + +d, 0)]
  const visit = (path: string, low: number, high: number): number => {
    if (path.length === deep) {
      seen.push(path)
      return (values[path] = leaf(path))
    }
    const who = kind(path.length)
    let value = who === 'you' ? -Infinity : who === 'them' ? Infinity : 0
    for (let k = 0; k < wide; k++) {
      const v = visit(path + k, low, high)
      if (who === 'chance') value += v / wide
      else if (who === 'you') {
        value = Math.max(value, v)
        low = Math.max(low, value)
      } else {
        value = Math.min(value, v)
        high = Math.min(high, value)
      }
      if (cut && who !== 'chance' && low >= high && k < wide - 1) {
        for (let r = k + 1; r < wide; r++) cuts.push(path + r)
        break
      }
    }
    return (values[path] = Math.round(value * 10) / 10)
  }
  // Average nodes can't be cut this way, so there everything is looked at.
  const value = visit('', -Infinity, second === 'chance' ? Infinity : Infinity)
  const best = Array.from({ length: wide }, (_, k) => k).find((k) => values[k] === value) ?? 0
  return { value, best, seen, values, cuts }
}

// Four in a row. Cells count from the bottom left. 1 is you, 2 is the computer.
export const cols = 7
export const rows = 6
export type Board = number[]
export const blank = (): Board => Array(cols * rows).fill(0)
export const drop = (b: Board, c: number) => {
  for (let y = 0; y < rows; y++) if (!b[y * cols + c]) return y * cols + c
  return -1
}
export const put = (b: Board, c: number, who: number) => {
  const next = [...b]
  next[drop(b, c)] = who
  return next
}
const fours: number[][] = []
for (let y = 0; y < rows; y++)
  for (let x = 0; x < cols; x++)
    for (const [dx, dy] of [
      [1, 0],
      [0, 1],
      [1, 1],
      [1, -1],
    ]) {
      const ex = x + 3 * dx,
        ey = y + 3 * dy
      if (ex < cols && ey >= 0 && ey < rows)
        fours.push([0, 1, 2, 3].map((k) => (y + k * dy) * cols + x + k * dx))
    }
export const line = (b: Board) => fours.find((f) => b[f[0]] && f.every((i) => b[i] === b[f[0]]))
export const winner = (b: Board) => {
  const l = line(b)
  return l ? b[l[0]] : 0
}
export const open = (b: Board) => [3, 2, 4, 1, 5, 0, 6].filter((c) => !b[(rows - 1) * cols + c])
// Without seeing the end: three in a row with a gap is worth more than two.
export function judge(b: Board, me: number) {
  let s = 0
  for (const f of fours) {
    let mine = 0,
      theirs = 0
    for (const i of f) if (b[i]) b[i] === me ? mine++ : theirs++
    if (mine && theirs) continue
    s += [0, 1, 4, 16, 0][mine] - [0, 1, 4, 16, 0][theirs]
  }
  return s
}
export type Rated = { scores: (number | undefined)[]; looked: number; pick: number }
// Looks `deep` moves ahead. With `cut`, branches that can't matter are skipped.
export function ahead(b: Board, me: number, deep: number, cut = true): Rated {
  let looked = 0
  const go = (now: Board, who: number, left: number, low: number, high: number): number => {
    looked++
    const won = winner(now)
    // A quick win is better than a late one.
    if (won) return won === who ? 1000 + left : -1000 - left
    const ways = open(now)
    if (!ways.length) return 0
    if (!left) return judge(now, who)
    let best = -Infinity
    for (const c of ways) {
      const v = -go(put(now, c, who), 3 - who, left - 1, -high, -low)
      if (v > best) best = v
      if (v > low) low = v
      if (cut && low >= high) break
    }
    return best
  }
  const scores: (number | undefined)[] = Array(cols).fill(undefined)
  let low = -Infinity
  for (const c of open(b)) {
    const v = -go(put(b, c, me), 3 - me, deep - 1, -Infinity, cut ? -low + 1 : Infinity)
    scores[c] = v
    if (v > low) low = v
  }
  return { scores, looked, pick: choose(scores) }
}
const choose = (scores: (number | undefined)[]) =>
  [3, 2, 4, 1, 5, 0, 6].reduce((a, c) => ((scores[c] ?? -Infinity) > (scores[a] ?? -Infinity) ? c : a))
// Plays every column to the end many times, at random, and counts how often that wins.
export function rollouts(b: Board, me: number, plays: number, seed: number): Rated {
  const roll = dice(seed)
  let looked = 0
  const scores: (number | undefined)[] = Array(cols).fill(undefined)
  for (const c of open(b)) {
    let won = 0
    for (let k = 0; k < plays; k++) {
      let now = put(b, c, me),
        who = 3 - me,
        w = winner(now)
      for (; !w; who = 3 - who) {
        const ways = open(now)
        if (!ways.length) break
        now = put(now, ways[Math.floor(roll() * ways.length)], who)
        w = winner(now)
        looked++
      }
      won += w === me ? 1 : w ? 0 : 0.5
    }
    scores[c] = Math.round((100 * won) / plays)
  }
  return { scores, looked, pick: choose(scores) }
}
