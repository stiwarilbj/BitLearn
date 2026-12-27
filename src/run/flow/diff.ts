// The comparison that pytest prints below a failed assert, done like Python's own difflib. Lines with a
// question mark point at the letters that differ.
type Op = [
  tag: 'replace' | 'delete' | 'insert' | 'equal',
  a0: number,
  a1: number,
  b0: number,
  b1: number,
]
// Spaces never start a match between two lines. They can only make one longer.
const space = (x: unknown) => x === ' ' || x === '\t'
function blocks<X>(a: X[], b: X[], letters = false) {
  const at = new Map<X, number[]>()
  b.forEach((x, j) => (letters && space(x)) || at.set(x, [...(at.get(x) ?? []), j]))
  const longest = (a0: number, a1: number, b0: number, b1: number) => {
    let best = [a0, b0, 0],
      runs = new Map<number, number>()
    for (let i = a0; i < a1; i++) {
      const next = new Map<number, number>()
      for (const j of at.get(a[i]) ?? []) {
        if (j < b0) continue
        if (j >= b1) break
        const k = (runs.get(j - 1) ?? 0) + 1
        next.set(j, k)
        if (k > best[2]) best = [i - k + 1, j - k + 1, k]
      }
      runs = next
    }
    let [i, j, n] = best
    for (const junk of letters ? [false, true] : [false]) {
      while (i > a0 && j > b0 && (letters && space(b[j - 1])) === junk && a[i - 1] === b[j - 1]) {
        i--
        j--
        n++
      }
      while (i + n < a1 && j + n < b1 && (letters && space(b[j + n])) === junk && a[i + n] === b[j + n])
        n++
    }
    return [i, j, n]
  }
  const out: number[][] = [],
    go = (a0: number, a1: number, b0: number, b1: number) => {
      const [i, j, k] = longest(a0, a1, b0, b1)
      if (!k) return
      go(a0, i, b0, j)
      out.push([i, j, k])
      go(i + k, a1, j + k, b1)
    }
  go(0, a.length, 0, b.length)
  return out
}
function steps<X>(a: X[], b: X[], letters = false): Op[] {
  const out: Op[] = []
  let i = 0,
    j = 0
  for (const [x, y, n] of [...blocks(a, b, letters), [a.length, b.length, 0]]) {
    if (i < x || j < y) out.push([i < x && j < y ? 'replace' : i < x ? 'delete' : 'insert', i, x, j, y])
    if (n) out.push(['equal', x, x + n, y, y + n])
    i = x + n
    j = y + n
  }
  // Neighbors of the same kind belong together.
  return out.reduce<Op[]>((all, o) => {
    const l = all.at(-1)
    if (l && l[0] === 'equal' && o[0] === 'equal' && l[2] === o[1] && l[4] === o[3]) {
      l[2] = o[2]
      l[4] = o[4]
    } else all.push(o)
    return all
  }, [])
}
const alike = (a: string, b: string) => {
  const total = a.length + b.length
  return total ? (2 * blocks([...a], [...b], true).reduce((n, [, , k]) => n + k, 0)) / total : 1
}
export function compare(a: string[], b: string[]): string[] {
  const out: string[] = []
  const all = (sign: string, x: string[], from: number, to: number) => {
    for (let i = from; i < to; i++) out.push(sign + ' ' + x[i])
  }
  const either = (a0: number, a1: number, b0: number, b1: number) => {
    if (a0 < a1 && b0 < b1) similar(a0, a1, b0, b1)
    else {
      all('-', a, a0, a1)
      all('+', b, b0, b1)
    }
  }
  function similar(a0: number, a1: number, b0: number, b1: number) {
    let best = 0.74,
      pair: [number, number] | undefined,
      equal: [number, number] | undefined
    for (let j = b0; j < b1; j++)
      for (let i = a0; i < a1; i++) {
        if (a[i] === b[j]) {
          equal ??= [i, j]
          continue
        }
        const n = alike(a[i], b[j])
        if (n > best) {
          best = n
          pair = [i, j]
        }
      }
    if (best < 0.75) {
      if (!equal) {
        const minus = () => all('-', a, a0, a1),
          plus = () => all('+', b, b0, b1)
        if (b1 - b0 < a1 - a0) {
          plus()
          minus()
        } else {
          minus()
          plus()
        }
        return
      }
      pair = equal
    } else equal = undefined
    const [i, j] = pair!
    either(a0, i, b0, j)
    if (equal) out.push('  ' + a[i])
    else {
      let x = '',
        y = ''
      for (const [tag, p, q, r, s] of steps([...a[i]], [...b[j]], true)) {
        x += (tag === 'replace' ? '^' : tag === 'delete' ? '-' : ' ').repeat(q - p)
        y += (tag === 'replace' ? '^' : tag === 'insert' ? '+' : ' ').repeat(s - r)
      }
      out.push('- ' + a[i])
      if (x.trim()) out.push('? ' + x.trimEnd())
      out.push('+ ' + b[j])
      if (y.trim()) out.push('? ' + y.trimEnd())
    }
    either(i + 1, a1, j + 1, b1)
  }
  for (const [tag, p, q, r, s] of steps(a, b))
    if (tag === 'equal') all(' ', a, p, q)
    else if (tag === 'replace') similar(p, q, r, s)
    else {
      all('-', a, p, q)
      all('+', b, r, s)
    }
  return out
}
