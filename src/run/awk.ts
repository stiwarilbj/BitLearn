// The part of awk that people type at a prompt: patterns, print, sums, counts and END.
type Value = string | number
type Rule = { when: string[]; body: string[]; kind: 'line' | 'begin' | 'end' }

const pieces = (s: string) =>
  s.match(
    /"(?:\\.|[^"\\])*"|\/(?:\\.|[^/\\\n])+\/(?=\s*(?:[){&|;]|$))|[A-Za-z_]\w*|\d+(?:\.\d+)?|\+\+|--|\+=|-=|[<>=!]=|&&|\|\||!~|[-+*/%<>!=~(){}[\],;$?:]|\n/g,
  ) ?? []
const num = (v: Value | undefined) => (typeof v === 'number' ? v : parseFloat(v ?? '') || 0)
// Whole numbers are printed as they are, all others with six digits, as awk does.
const show = (v: Value | undefined) =>
  typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(+v.toPrecision(6))) : (v ?? '')
const looks = (s: string) => /^\s*-?\d+(\.\d+)?\s*$/.test(s)

export function awk(program: string, text: string, sep: string, given: Record<string, string>) {
  const all = pieces(program),
    rules: Rule[] = []
  for (let i = 0; i < all.length;) {
    if (/^[\n;]$/.test(all[i])) {
      i++
      continue
    }
    const when: string[] = []
    while (i < all.length && all[i] !== '{') when.push(all[i++])
    const body: string[] = []
    if (all[i] === '{') {
      let deep = 0
      do {
        if (all[i] === '{') deep++
        if (all[i] === '}') deep--
        body.push(all[i++])
        if (i > all.length) throw Error('a closing } is missing')
      } while (deep)
    } else body.push('{', 'print', '}')
    const kind = when[0] === 'BEGIN' ? 'begin' : when[0] === 'END' ? 'end' : 'line'
    rules.push({ when, body, kind })
  }
  const vars = new Map<string, Value>(Object.entries(given)),
    lists = new Map<string, Map<string, Value>>()
  let out = '',
    row = '',
    fields: string[] = [],
    nr = 0,
    work = 0
  const get = (name: string): Value =>
    name === 'NR' ? nr : name === 'NF' ? fields.length : (vars.get(name) ?? (name === 'OFS' ? ' ' : ''))
  const cell = (n: number) => (n ? (fields[n - 1] ?? '') : row)
  const list = (name: string) => lists.get(name) ?? lists.set(name, new Map()).get(name)!

  // Runs a piece of the program from left to right.
  function machine(code: string[]) {
    let i = 0
    const take = (s: string) => {
      if (code[i] !== s) throw Error(`expected ${s} before ${code[i] ?? 'the end'}`)
      i++
    }
    const either = (): Value => {
      let v = both()
      while (code[i] === '||') {
        i++
        const b = both()
        v = +(yes(v) || yes(b))
      }
      if (code[i] !== '?') return v
      i++
      const a = either()
      take(':')
      const b = either()
      return yes(v) ? a : b
    }
    const both = (): Value => {
      let v = compare()
      while (code[i] === '&&') {
        i++
        const b = compare()
        v = +(yes(v) && yes(b))
      }
      return v
    }
    const compare = (): Value => {
      const a = join(),
        op = code[i]
      if (op === '~' || op === '!~') {
        const rule = new RegExp(code[++i].slice(1, -1))
        i++
        return +(rule.test(show(a)) === (op === '~'))
      }
      if (!/^([<>]=?|[=!]=)$/.test(op ?? '')) return a
      i++
      const b = join()
      const numbers = [a, b].every((v) => typeof v === 'number' || looks(v))
      const [x, y] = numbers ? [num(a), num(b)] : [show(a), show(b)]
      return +{ '<': x < y, '>': x > y, '<=': x <= y, '>=': x >= y, '==': x === y, '!=': x !== y }[op]!
    }
    // Two values next to each other are written together.
    const join = (): Value => {
      let v = plus()
      while (code[i] !== undefined && /^("|\$|\w|\()/.test(code[i]) && code[i] !== 'in')
        v = show(v) + show(plus())
      return v
    }
    const plus = (): Value => {
      let v = times()
      while (code[i] === '+' || code[i] === '-') {
        const op = code[i++],
          b = num(times())
        v = op === '+' ? num(v) + b : num(v) - b
      }
      return v
    }
    const times = (): Value => {
      let v = one()
      while (/^[*/%]$/.test(code[i] ?? '')) {
        const op = code[i++],
          b = num(one())
        if (op !== '*' && !b) throw Error('division by zero')
        v = op === '*' ? num(v) * b : op === '/' ? num(v) / b : num(v) % b
      }
      return v
    }
    const one = (): Value => {
      const t = code[i++] ?? ''
      if (t === '(') {
        const v = either()
        take(')')
        return v
      }
      if (t === '-') return -num(one())
      if (t === '!') return +!yes(one())
      if (t === '$') return cell(num(one()))
      if (t[0] === '"') return t.slice(1, -1).replace(/\\n/g, '\n').replace(/\\t/g, '\t')
      if (t[0] === '/' && t.length > 1) return +new RegExp(t.slice(1, -1)).test(row)
      if (/^\d/.test(t)) return +t
      if (/^(int|length|toupper|tolower)$/.test(t)) {
        let v: Value = row
        if (code[i] === '(') {
          i++
          if (code[i] !== ')') v = either()
          take(')')
        }
        return t === 'int'
          ? Math.trunc(num(v))
          : t === 'length'
            ? show(v).length
            : t === 'toupper'
              ? show(v).toUpperCase()
              : show(v).toLowerCase()
      }
      if (!/^[A-Za-z_]/.test(t)) throw Error(`this small awk doesn’t know ${t || 'what comes next'}`)
      // A name on its own, or one place in a list such as count[$1]
      let key: string | undefined
      if (code[i] === '[') {
        i++
        key = show(either())
        take(']')
      }
      const old = key === undefined ? get(t) : (list(t).get(key) ?? '')
      const set = (v: Value) => (key === undefined ? vars.set(t, v) : list(t).set(key, v))
      const op = code[i]
      if (op === '++' || op === '--') {
        i++
        set(num(old) + (op === '++' ? 1 : -1))
        return num(old)
      }
      if (op === '=' || op === '+=' || op === '-=') {
        i++
        const v = either()
        const next = op === '=' ? v : num(old) + (op === '+=' ? num(v) : -num(v))
        set(next)
        return next
      }
      return old
    }
    const end = () => {
      while (/^[;\n]$/.test(code[i] ?? '')) i++
    }
    // Steps over a statement that isn't wanted
    const skip = () => {
      let deep = 0
      while (i < code.length) {
        const t = code[i]
        if (!deep && /^[;}\n]$/.test(t)) break
        if (/^[({]$/.test(t)) deep++
        if (/^[)}]$/.test(t)) deep--
        i++
        if (!deep && t === '}') break
      }
    }
    const statement = () => {
      if (++work > 200000) throw Error('this program runs for too long')
      end()
      if (code[i] === '{') {
        i++
        for (end(); code[i] !== '}'; end()) statement()
        i++
      } else if (code[i] === 'print') {
        i++
        const parts: string[] = []
        while (code[i] !== undefined && !/^[;}\n]$/.test(code[i])) {
          parts.push(show(either()))
          if (code[i] !== ',') break
          i++
        }
        out += (parts.length ? parts.join(show(get('OFS'))) : row) + '\n'
      } else if (code[i] === 'if') {
        i++
        take('(')
        const ok = yes(either())
        take(')')
        if (ok) statement()
        else skip()
        const from = i
        end()
        if (code[i] === 'else') {
          i++
          if (ok) skip()
          else statement()
        } else i = from
      } else if (code[i] === 'for') {
        i++
        take('(')
        const name = code[i++]
        take('in')
        const from = list(code[i++])
        take(')')
        const at = i
        if (!from.size) skip()
        for (const k of [...from.keys()]) {
          i = at
          vars.set(name, k)
          statement()
        }
      } else either()
    }
    return { value: either, statement }
  }
  const yes = (v: Value) => (typeof v === 'number' ? v !== 0 : looks(v) ? num(v) !== 0 : v !== '')
  const go = (kind: Rule['kind']) => {
    for (const r of rules)
      if (r.kind === kind && (kind !== 'line' || !r.when.length || yes(machine(r.when).value())))
        machine(r.body).statement()
  }
  go('begin')
  if (rules.some((r) => r.kind !== 'begin'))
    for (const l of text ? text.replace(/\n$/, '').split('\n') : []) {
      nr++
      row = l
      const cut = String(vars.get('FS') ?? sep)
      fields = cut && cut !== ' ' ? l.split(cut) : l.trim() ? l.trim().split(/\s+/) : []
      go('line')
    }
  go('end')
  return out
}
