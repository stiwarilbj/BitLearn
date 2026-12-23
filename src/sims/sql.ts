// A small SQL engine that keeps the table after every stage of a query. NULL is null, and a
// comparison with it is unknown, which is null as well.
export type Cell = string | number | boolean | null
export type Table = { cols: string[]; rows: Cell[][] }
export const tables: Record<string, Table> = {
  students: {
    cols: ['id', 'name'],
    rows: [
      [1, 'Ann'],
      [2, 'Ben'],
      [3, 'Cy'],
      [4, 'Dee'],
    ],
  },
  pets: {
    cols: ['id', 'student', 'kind'],
    rows: [
      [1, 1, 'cat'],
      [2, 2, 'dog'],
      [3, 4, 'cat'],
      [4, 4, 'fish'],
      [5, null, 'dog'],
    ],
  },
  customers: {
    cols: ['id', 'name', 'city', 'year', 'phone'],
    rows: [
      [1, 'Ann', 'Rome', 2026, '555-0199'],
      [2, 'Ben', 'Oslo', 2026, null],
      [3, 'Cy', 'Rome', 2025, '555-0123'],
      [4, 'Dee', 'Rome', 2026, null],
      [5, 'Eli', 'Lima', 2026, '555-0144'],
      [6, 'Fay', 'Oslo', 2025, null],
    ],
  },
  orders: {
    cols: ['id', 'customer', 'total'],
    rows: [
      [7, 1, 50],
      [8, 1, 20],
      [9, 3, 35],
      [10, 5, 80],
    ],
  },
  items: {
    cols: ['order_id', 'item', 'price'],
    rows: [
      [7, 'lamp', 30],
      [7, 'bulb', 20],
      [8, 'cup', 20],
      [9, 'rug', 35],
      [10, 'desk', 80],
    ],
  },
  payments: {
    cols: ['order_id', 'amount'],
    rows: [
      [7, 20],
      [7, 20],
      [7, 10],
      [8, 20],
      [10, 40],
    ],
  },
}
type Token = { t: 'word' | 'num' | 'str' | 'op'; v: string }
type Ex =
  | { k: 'lit'; v: Cell }
  | { k: 'col'; table?: string; name: string }
  | { k: 'star' }
  | { k: 'un'; op: string; a: Ex }
  | { k: 'bin'; op: string; a: Ex; b: Ex }
  | { k: 'in'; a: Ex; list: Ex[]; not: boolean }
  | { k: 'fn'; name: string; args: Ex[]; distinct: boolean; id: string }
type Join = { kind: string; table: string; as: string; on?: Ex; text: string }
type Select = {
  distinct: boolean
  list: { ex: Ex; as?: string; text: string }[]
  from: { table: string; as: string }
  joins: Join[]
  where?: Ex
  group: Ex[]
  having?: Ex
  order: { ex: Ex; down: boolean }[]
  limit?: number
  offset: number
  texts: Record<string, string>
}
const totals = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']
const plain = ['COALESCE', 'LOWER', 'UPPER', 'LENGTH', 'ABS', 'ROUND']
const stop = new Set(
  'SELECT FROM WHERE GROUP HAVING ORDER LIMIT OFFSET JOIN INNER LEFT CROSS OUTER ON AS AND OR NOT IN IS LIKE BETWEEN BY DISTINCT ASC DESC NULL TRUE FALSE FULL RIGHT UNION'.split(
    ' ',
  ),
)
function read(sql: string) {
  const out: (Token & { at: number; end: number })[] = []
  const rx =
    /\s+|--[^\n]*|(\d+(?:\.\d+)?)|'((?:[^']|'')*)'|([A-Za-z_]\w*)|(<=|>=|<>|!=|[-+*/%(),.=<>;])|(.)/gy
  for (const m of sql.matchAll(rx)) {
    const at = m.index,
      end = at + m[0].length
    if (m[1]) out.push({ t: 'num', v: m[1], at, end })
    else if (m[2] !== undefined) out.push({ t: 'str', v: m[2].replaceAll("''", "'"), at, end })
    else if (m[3]) out.push({ t: 'word', v: m[3], at, end })
    else if (m[4]) out.push({ t: 'op', v: m[4], at, end })
    else if (m[5])
      throw Error(
        m[5] === "'"
          ? 'A text isn’t closed. Is there a quote missing?'
          : `“${m[5]}” doesn’t belong here.`,
      )
  }
  while (out.at(-1)?.v === ';') out.pop()
  return out
}
function parse(sql: string): Select {
  const ts = read(sql)
  let i = 0
  const is = (w: string, k = i) => ts[k]?.t !== 'str' && ts[k]?.v.toUpperCase() === w
  const eat = (w: string) => is(w) && !!++i
  const here = () => (ts[i] ? `“${ts[i].v}”` : 'the end')
  const need = (w: string) => {
    if (!eat(w)) throw Error(`${w} is missing before ${here()}.`)
  }
  const name = (what: string) => {
    const t = ts[i]
    if (t?.t !== 'word' || stop.has(t.v.toUpperCase()))
      throw Error(`There should be ${what} before ${here()}.`)
    i++
    return t.v
  }
  const text = (from: number) =>
    sql
      .slice(ts[from].at, ts[i - 1].end)
      .replace(/--[^\n]*/g, '')
      .replace(/\s+/g, ' ')
  const or = (): Ex => {
    let a = and()
    while (eat('OR')) a = { k: 'bin', op: 'OR', a, b: and() }
    return a
  }
  const and = (): Ex => {
    let a = not()
    while (eat('AND')) a = { k: 'bin', op: 'AND', a, b: not() }
    return a
  }
  const not = (): Ex => (eat('NOT') ? { k: 'un', op: 'NOT', a: not() } : test())
  const test = (): Ex => {
    const a = sum()
    if (eat('IS')) {
      const no = eat('NOT')
      need('NULL')
      return { k: 'un', op: no ? 'SOME' : 'NONE', a }
    }
    const no = eat('NOT')
    if (eat('IN')) {
      need('(')
      if (is('SELECT')) throw Error('This little engine doesn’t know queries inside queries.')
      const list = [sum()]
      while (eat(',')) list.push(sum())
      need(')')
      return { k: 'in', a, list, not: no }
    }
    const flip = (e: Ex): Ex => (no ? { k: 'un', op: 'NOT', a: e } : e)
    if (eat('LIKE')) return flip({ k: 'bin', op: 'LIKE', a, b: sum() })
    if (eat('BETWEEN')) {
      const low = sum()
      need('AND')
      return flip({
        k: 'bin',
        op: 'AND',
        a: { k: 'bin', op: '>=', a, b: low },
        b: { k: 'bin', op: '<=', a, b: sum() },
      })
    }
    if (no) throw Error(`After NOT, there should be IN, LIKE or BETWEEN, not ${here()}.`)
    for (const op of ['=', '<>', '!=', '<=', '>=', '<', '>'])
      if (eat(op)) return { k: 'bin', op: op === '!=' ? '<>' : op, a, b: sum() }
    return a
  }
  const sum = (): Ex => {
    let a = product()
    for (;;) {
      const op = is('+') ? '+' : is('-') ? '-' : ''
      if (!op) return a
      i++
      a = { k: 'bin', op, a, b: product() }
    }
  }
  const product = (): Ex => {
    let a = atom()
    for (;;) {
      const op = is('*') ? '*' : is('/') ? '/' : is('%') ? '%' : ''
      if (!op) return a
      i++
      a = { k: 'bin', op, a, b: atom() }
    }
  }
  const atom = (): Ex => {
    const t = ts[i],
      from = i
    if (!t) throw Error('The query stops too early.')
    if (eat('(')) {
      if (is('SELECT')) throw Error('This little engine doesn’t know queries inside queries.')
      const e = or()
      need(')')
      return e
    }
    if (eat('-')) return { k: 'un', op: '-', a: atom() }
    if (t.t === 'num') return (i++, { k: 'lit', v: +t.v })
    if (t.t === 'str') return (i++, { k: 'lit', v: t.v })
    if (eat('NULL')) return { k: 'lit', v: null }
    if (eat('TRUE')) return { k: 'lit', v: true }
    if (eat('FALSE')) return { k: 'lit', v: false }
    const first = name('a column')
    if (eat('(')) {
      const f = first.toUpperCase()
      if (!totals.includes(f) && !plain.includes(f)) throw Error(`It doesn’t know the function ${f}.`)
      const distinct = eat('DISTINCT')
      const args: Ex[] = eat('*') ? [{ k: 'star' }] : [or()]
      while (eat(',')) args.push(or())
      need(')')
      return { k: 'fn', name: f, args, distinct, id: text(from).toUpperCase() }
    }
    return eat('.') ? { k: 'col', table: first, name: name('a column') } : { k: 'col', name: first }
  }
  const source = () => {
    const table = name('a table').toLowerCase()
    if (!tables[table]) throw Error(`There’s no table called “${table}”.`)
    const as = eat('AS')
      ? name('a short name')
      : ts[i]?.t === 'word' && !stop.has(ts[i].v.toUpperCase())
        ? name('')
        : table
    return { table, as: as.toLowerCase() }
  }
  const texts: Record<string, string> = {}
  need('SELECT')
  const distinct = eat('DISTINCT')
  const list: Select['list'] = []
  let from = i
  do {
    const k = i
    if (eat('*')) {
      list.push({ ex: { k: 'star' }, text: '*' })
      continue
    }
    const ex = or(),
      shown = text(k)
    const as = eat('AS')
      ? name('a name')
      : ts[i]?.t === 'word' && !stop.has(ts[i].v.toUpperCase())
        ? name('')
        : undefined
    list.push({ ex, as, text: shown })
  } while (eat(','))
  texts.select = text(from)
  need('FROM')
  const s: Select = { distinct, list, from: source(), joins: [], group: [], order: [], offset: 0, texts }
  for (;;) {
    from = i
    let kind = ''
    const side = ['LEFT', 'RIGHT', 'FULL'].find((k) => eat(k))
    if (side) {
      eat('OUTER')
      kind = side
    } else if (eat('CROSS')) kind = 'CROSS'
    else if (eat('INNER') || is('JOIN')) kind = 'INNER'
    else break
    need('JOIN')
    const j = source()
    let on: Ex | undefined
    if (kind !== 'CROSS') {
      need('ON')
      on = or()
    }
    s.joins.push({ kind, ...j, on, text: text(from) })
  }
  const part = (key: string, f: () => void) => {
    const k = i
    f()
    texts[key] = text(k)
  }
  if (eat('WHERE')) part('where', () => (s.where = or()))
  if (eat('GROUP')) {
    need('BY')
    part('group', () => {
      do s.group.push(or())
      while (eat(','))
    })
  }
  if (eat('HAVING')) part('having', () => (s.having = or()))
  if (eat('ORDER')) {
    need('BY')
    part('order', () => {
      do {
        const ex = or()
        s.order.push({ ex, down: eat('DESC') || (eat('ASC'), false) })
      } while (eat(','))
    })
  }
  if (eat('LIMIT')) {
    s.limit = +(ts[i++]?.v ?? NaN)
    if (eat('OFFSET')) s.offset = +(ts[i++]?.v ?? NaN)
    if (Number.isNaN(s.limit + s.offset)) throw Error('LIMIT needs a number.')
  }
  if (ts[i]) throw Error(`It can’t make sense of ${here()} at this place.`)
  return s
}

const rank = (v: Cell) => (v === null ? 0 : typeof v === 'string' ? 2 : 1)
const compare = (a: Cell, b: Cell) => rank(a) - rank(b) || (a! < b! ? -1 : a! > b! ? 1 : 0)
const truthy = (v: Cell) => (v === null ? null : v !== 0 && v !== false && v !== '')
type Row = { cells: Cell[]; group?: Cell[][] }
type Heads = { table: string; name: string }[]
function value(e: Ex, heads: Heads, row: Row): Cell {
  const go = (x: Ex) => value(x, heads, row)
  switch (e.k) {
    case 'lit':
      return e.v
    case 'star':
      return 1
    case 'col': {
      const n = e.name.toLowerCase(),
        t = e.table?.toLowerCase()
      const at = heads.flatMap((h, i) => (h.name === n && (!t || h.table === t) ? [i] : []))
      if (!at.length) throw Error(`There’s no column “${t ? t + '.' : ''}${n}” here.`)
      if (at.length > 1)
        throw Error(
          `“${n}” is in more than one table. Write which one, such as ${heads[at[0]].table}.${n}.`,
        )
      return row.cells[at[0]]
    }
    case 'un': {
      const v = go(e.a)
      if (e.op === 'NONE') return v === null
      if (e.op === 'SOME') return v !== null
      if (e.op === '-') return v === null ? null : -Number(v)
      const t = truthy(v)
      return t === null ? null : !t
    }
    case 'in': {
      const v = go(e.a),
        list = e.list.map(go)
      if (v === null) return null
      if (list.some((x) => x !== null && compare(x, v) === 0)) return !e.not
      return list.includes(null) ? null : e.not
    }
    case 'fn': {
      if (totals.includes(e.name)) {
        if (!row.group) throw Error(`${e.name} needs finished groups, so it can’t be used here.`)
        const star = e.args[0].k === 'star'
        let v = row.group.map((cells) => value(e.args[0], heads, { cells }))
        if (!star) v = v.filter((x) => x !== null)
        if (e.distinct) v = [...new Set(v)]
        if (e.name === 'COUNT') return v.length
        if (!v.length) return null
        const all = v.reduce<number>((s, x) => s + Number(x), 0)
        if (e.name === 'SUM') return all
        if (e.name === 'AVG') return all / v.length
        const sorted = [...v].sort(compare)
        return e.name === 'MIN' ? sorted[0] : sorted.at(-1)!
      }
      const a = e.args.map(go)
      if (e.name === 'COALESCE') return a.find((x) => x !== null) ?? null
      if (a[0] === null) return null
      if (e.name === 'LOWER') return String(a[0]).toLowerCase()
      if (e.name === 'UPPER') return String(a[0]).toUpperCase()
      if (e.name === 'LENGTH') return String(a[0]).length
      if (e.name === 'ABS') return Math.abs(Number(a[0]))
      const p = 10 ** Number(a[1] ?? 0)
      return Math.round(Number(a[0]) * p) / p
    }
    case 'bin': {
      const a = go(e.a),
        b = go(e.b)
      if (e.op === 'AND' || e.op === 'OR') {
        const [x, y] = [truthy(a), truthy(b)],
          win = e.op === 'OR'
        if (x === win || y === win) return win
        return x === null || y === null ? null : !win
      }
      if (a === null || b === null) return null
      if (e.op === 'LIKE') {
        const rx = String(b)
          .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          .replaceAll('%', '.*')
          .replaceAll('_', '.')
        return new RegExp('^' + rx + '$', 'is').test(String(a))
      }
      if ('+-*/%'.includes(e.op)) {
        const [x, y] = [Number(a), Number(b)]
        if (e.op === '+') return x + y
        if (e.op === '-') return x - y
        if (e.op === '*') return x * y
        if (!y) return null
        if (e.op === '%') return x % y
        return Number.isInteger(x) && Number.isInteger(y) ? Math.trunc(x / y) : x / y
      }
      const c = compare(a, b)
      return { '=': c === 0, '<>': c !== 0, '<': c < 0, '>': c > 0, '<=': c <= 0, '>=': c >= 0 }[e.op]!
    }
  }
}
const hasTotal = (e: Ex): boolean =>
  e.k === 'fn'
    ? totals.includes(e.name) || e.args.some(hasTotal)
    : e.k === 'bin'
      ? hasTotal(e.a) || hasTotal(e.b)
      : e.k === 'un'
        ? hasTotal(e.a)
        : e.k === 'in' && hasTotal(e.a)

// `out` marks rows that this stage throws out, and `group` tells which pile a row is in.
export type Stage = {
  name: string
  say: string
  cols: string[]
  rows: Cell[][]
  out?: boolean[]
  group?: number[]
}
export function query(sql: string): { stages: Stage[]; error?: string } {
  const stages: Stage[] = []
  try {
    const q = parse(sql)
    let heads: Heads = tables[q.from.table].cols.map((name) => ({ table: q.from.as, name })),
      rows: Row[] = tables[q.from.table].rows.map((cells) => ({ cells }))
    const many = q.joins.length > 0
    const cols = () => heads.map((h) => (many ? h.table + '.' : '') + h.name)
    const push = (name: string, say: string, more: Partial<Stage> = {}) =>
      stages.push({ name, say, cols: cols(), rows: rows.map((r) => r.cells), ...more })
    const n = (k: number, one = 'row') => `${k} ${one}${k === 1 ? '' : 's'}`
    push('FROM ' + q.from.table, `It starts with all ${n(rows.length)} of “${q.from.table}”.`)
    for (const j of q.joins) {
      const t = tables[j.table],
        next: Heads = [...heads, ...t.cols.map((name) => ({ table: j.as, name }))]
      let lonely = 0
      const before = rows.length,
        width = heads.length,
        met = new Set<Cell[]>()
      rows = rows.flatMap((r) => {
        const made = t.rows
          .map((c) => ({ cells: [...r.cells, ...c], right: c }))
          .filter((x) => !j.on || truthy(value(j.on, next, x)) === true)
        made.forEach((x) => met.add(x.right))
        if (made.length || !['LEFT', 'FULL'].includes(j.kind)) return made
        lonely++
        return [{ cells: [...r.cells, ...t.cols.map(() => null)] }]
      })
      // The other side keeps the rows that nobody has asked for.
      if (['RIGHT', 'FULL'].includes(j.kind))
        for (const c of t.rows.filter((x) => !met.has(x))) {
          lonely++
          rows.push({ cells: [...Array(width).fill(null), ...c] })
        }
      heads = next
      push(
        j.text.replace(/ ON .*/i, ''),
        `Each of the ${n(before)} looks for partners in “${j.table}”. That makes ${n(rows.length)}` +
          (lonely
            ? `, and ${lonely} without a partner ${lonely === 1 ? 'is' : 'are'} filled up with NULL.`
            : '.'),
      )
    }
    if (q.where) {
      const keep = rows.map((r) => truthy(value(q.where!, heads, r)))
      const unsure = keep.filter((k) => k === null).length
      push(
        'WHERE ' + q.texts.where,
        `${n(keep.filter(Boolean).length)} may stay. ${unsure ? `For ${n(unsure)}, the answer is unknown, so ${unsure === 1 ? 'it goes' : 'they go'}, too.` : ''}`,
        { out: keep.map((k) => !k) },
      )
      rows = rows.filter((_, i) => keep[i])
    }
    const grouped = q.group.length > 0 || q.list.some((l) => hasTotal(l.ex)) || !!q.having
    if (grouped) {
      const piles = new Map<string, Cell[][]>()
      if (!q.group.length) piles.set('', [])
      // A group can also be given by the new name of a column in the SELECT.
      const by = q.group.map((g) => {
        const alias =
          g.k === 'col' && !g.table && q.list.find((l) => l.as?.toLowerCase() === g.name.toLowerCase())
        return alias && !heads.some((h) => h.name === (g as { name: string }).name.toLowerCase())
          ? alias.ex
          : g
      })
      const keys = rows.map((r) => JSON.stringify(by.map((g) => value(g, heads, r))))
      rows.forEach((r, i) => {
        const k = q.group.length ? keys[i] : ''
        if (!piles.has(k)) piles.set(k, [])
        piles.get(k)!.push(r.cells)
      })
      const order = [...piles.keys()]
      if (q.group.length) {
        const at = rows.map((_, i) => order.indexOf(keys[i]))
        const sorted = rows.map((_, i) => i).sort((a, b) => at[a] - at[b] || a - b)
        stages.push({
          name: 'GROUP BY ' + q.texts.group,
          say: `Rows with the same ${q.texts.group} go on one pile. That makes ${n(piles.size, 'pile')}.`,
          cols: cols(),
          rows: sorted.map((i) => rows[i].cells),
          group: sorted.map((i) => at[i]),
        })
      }
      rows = [...piles.values()].map((g) => ({ cells: g[0] ?? heads.map(() => null), group: g }))
    }
    const alias = (e: Ex): Ex => {
      if (e.k !== 'col' || e.table) return e
      const l = q.list.find((x) => x.as?.toLowerCase() === e.name.toLowerCase())
      return l && !heads.some((h) => h.name === e.name.toLowerCase()) ? l.ex : e
    }
    const deep = (e: Ex): Ex =>
      e.k === 'bin'
        ? { ...e, a: deep(e.a), b: deep(e.b) }
        : e.k === 'un'
          ? { ...e, a: deep(e.a) }
          : e.k === 'in'
            ? { ...e, a: deep(e.a) }
            : alias(e)
    const heading = (l: Select['list'][number]) => l.as ?? l.text.replace(/^\w+\./, '')
    const pickCols = q.list.flatMap((l) => (l.ex.k === 'star' ? cols() : [heading(l)]))
    const pick = (r: Row) =>
      q.list.flatMap((l) => (l.ex.k === 'star' ? r.cells : [value(l.ex, heads, r)]))
    if (q.having) {
      const keep = rows.map((r) => truthy(value(deep(q.having!), heads, r)))
      stages.push({
        name: 'HAVING ' + q.texts.having,
        say: `Now it looks at whole piles. ${n(keep.filter(Boolean).length, 'pile')} may stay.`,
        cols: pickCols,
        rows: rows.map(pick),
        out: keep.map((k) => !k),
      })
      rows = rows.filter((_, i) => keep[i])
    }
    let made = rows.map((r) => ({ r, cells: pick(r) }))
    const shown = (name: string, say: string) =>
      stages.push({ name, say, cols: pickCols, rows: made.map((m) => m.cells) })
    shown(
      'SELECT ' + q.texts.select,
      grouped ? 'Each pile becomes one row.' : 'Only now are the columns chosen and calculated.',
    )
    if (q.distinct) {
      const seen = new Set<string>(),
        before = made.length
      made = made.filter((m) => {
        const k = JSON.stringify(m.cells)
        return !seen.has(k) && !!seen.add(k)
      })
      shown(
        'DISTINCT',
        `${n(before - made.length)} ${before - made.length === 1 ? 'was' : 'were'} there twice and ${before - made.length === 1 ? 'is' : 'are'} gone.`,
      )
    }
    if (q.order.length) {
      const keys = new Map(
        made.map((m) => [
          m,
          q.order.map((o) =>
            o.ex.k === 'lit' && typeof o.ex.v === 'number'
              ? m.cells[o.ex.v - 1]
              : value(deep(o.ex), heads, m.r),
          ),
        ]),
      )
      made = [...made].sort((a, b) => {
        for (const [i, o] of q.order.entries()) {
          const c = compare(keys.get(a)![i], keys.get(b)![i])
          if (c) return o.down ? -c : c
        }
        return 0
      })
      shown('ORDER BY ' + q.texts.order, 'Now the rows are put in order.')
    }
    if (q.limit !== undefined) {
      made = made.slice(q.offset, q.offset + q.limit)
      shown(
        'LIMIT ' + q.limit + (q.offset ? ' OFFSET ' + q.offset : ''),
        `Only ${n(made.length)} of the list ${made.length === 1 ? 'is' : 'are'} sent.`,
      )
    }
    return { stages }
  } catch (e) {
    return { stages, error: (e as Error).message }
  }
}
