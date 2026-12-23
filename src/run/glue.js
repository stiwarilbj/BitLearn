// Runs inside the sandboxed worker, next to the code from the editor. The tests load the same
// file in Node. Everything a program does is reported with post(): a line of text, a table,
// a chart, an error, or the end.
let post = (message) => self.postMessage(message)
let room = 12000
function say(text, tone) {
  if (room <= 0) return
  text = String(text)
  room -= text.length + 1
  post({ out: text.slice(0, 3000), tone })
  if (room <= 0) post({ out: '… The rest is left out, because there is too much of it.', tone: 'note' })
}
// chart([3, 5, 4]) draws a line, chart({ a: 3, b: 5 }) draws bars, and a list for each name
// draws several lines.
function draw(data, title) {
  const number = (n) => typeof n === 'number' && Number.isFinite(n)
  const row = (v) => Array.isArray(v) && v.length > 1 && v.length <= 400 && v.every(number)
  if (row(data)) return post({ chart: { kind: 'line', title, rows: [['', data]] } })
  const rows = data && typeof data === 'object' ? Object.entries(data).slice(0, 12) : []
  if (rows.length && rows.every((r) => number(r[1]))) post({ chart: { kind: 'bars', title, rows } })
  else if (rows.length && rows.every((r) => row(r[1]))) post({ chart: { kind: 'line', title, rows } })
  else say('chart() needs a list of numbers, or a name for each number.', 'note')
}
// grid([[0, 1], [2, 3]]) draws a cell for each value. Numbers are shaded, and text keeps one color
// per word. Rows can also be strings, with one cell per letter.
function cells(data, title) {
  const rows = (Array.isArray(data) ? data : []).slice(0, 40)
  const list = rows.map((r) => (Array.isArray(r) || typeof r === 'string' ? [...r].slice(0, 40) : []))
  const fine = (v) => typeof v === 'string' || typeof v === 'boolean' || Number.isFinite(v)
  if (list.length && list.every((r) => r.length && r.every(fine)))
    post({ grid: { title, rows: list.map((r) => r.map((v) => (typeof v === 'boolean' ? +v : v))) } })
  else say('grid() needs a list of rows, and each row is a list of numbers or words.', 'note')
}
// Writes values the way Node does.
function show(v, deep = 0, seen = []) {
  if (typeof v === 'string')
    return v.includes("'") ? JSON.stringify(v) : "'" + v.replaceAll('\n', '\\n') + "'"
  if (Object.is(v, -0)) return '-0'
  if (typeof v === 'bigint') return v + 'n'
  if (typeof v === 'function')
    return String(v).startsWith('class')
      ? '[class ' + v.name + ']'
      : '[Function' + (v.name ? ': ' + v.name : ' (anonymous)') + ']'
  if (v === null || typeof v !== 'object') return String(v)
  if (seen.includes(v)) return '[Circular *1]'
  if (v instanceof Error) return v.name + ': ' + v.message
  if (v instanceof Date) return v.toISOString()
  if (v instanceof RegExp) return String(v)
  const next = (x) => show(x, deep + 1, [...seen, v])
  const name = v.constructor?.name ?? '[Object: null prototype]'
  if (deep > 2) return Array.isArray(v) ? '[Array]' : '[' + name + ']'
  let head = '',
    items,
    ends = '{}'
  if (Array.isArray(v) || ArrayBuffer.isView(v)) {
    if (!Array.isArray(v)) head = name + '(' + v.length + ') '
    items = Array.from(v).slice(0, 100).map(next)
    if (v.length > 100) items.push('… ' + (v.length - 100) + ' more items')
    ends = '[]'
  } else if (v instanceof Map) {
    head = 'Map(' + v.size + ') '
    items = [...v].map(([a, b]) => next(a) + ' => ' + next(b))
  } else if (v instanceof Set) {
    head = 'Set(' + v.size + ') '
    items = [...v].map(next)
  } else if (v instanceof Promise) return 'Promise {}'
  else {
    if (name !== 'Object') head = name + ' '
    items = Object.entries(v).map(([k, x]) => (/^[\w$]+$/.test(k) ? k : "'" + k + "'") + ': ' + next(x))
  }
  if (!items.length) return head + ends
  const line = items.join(', '),
    pad = '  '.repeat(deep)
  return line.length + deep * 2 > 64
    ? head + ends[0] + '\n' + items.map((x) => pad + '  ' + x).join(',\n') + '\n' + pad + ends[1]
    : head + ends[0] + ' ' + line + ' ' + ends[1]
}
const table = (rows) => {
  const list = Array.isArray(rows) ? rows.map((r, i) => [i, r]) : Object.entries(rows ?? {})
  const deep = list.some(([, r]) => r && typeof r === 'object')
  const columns = deep ? [...new Set(list.flatMap(([, r]) => Object.keys(r)))] : ['value']
  post({
    table: {
      columns: ['', ...columns],
      rows: list.slice(0, 60).map(([i, r]) => [
        i,
        ...columns.map((c) => {
          const x = deep ? r[c] : r
          return x === undefined ? '' : typeof x === 'string' || typeof x === 'number' ? x : show(x)
        }),
      ]),
    },
  })
}
// `skip` is the number of lines in front of the first line of the editor.
function runJs(main, skip) {
  const world = globalThis
  const later = world.setTimeout.bind(world),
    forget = world.clearTimeout.bind(world)
  const timers = new Map()
  let ended = false,
    waiting = true,
    count = 0
  const write =
    (tone) =>
    (...list) =>
      say(list.map((x) => (typeof x === 'string' ? x : show(x))).join(' '), tone)
  world.console = {
    log: write(),
    info: write(),
    debug: write(),
    warn: write('note'),
    error: write('bad'),
    table,
  }
  world.chart = draw
  world.grid = cells
  const finish = () => {
    if (ended) return
    ended = true
    post({ done: true })
  }
  const fail = (e) => {
    if (ended) return
    // A compiled program knows its own line numbers. Everything else has them in the stack.
    const at = e?.line ?? Number(String(e?.stack).match(/:(\d+):\d+\)?\s*(?:\n|$)/)?.[1]) - skip
    post({
      error: {
        text: e?.line ? e.message : e instanceof Error ? e.name + ': ' + e.message : show(e),
        line: at,
      },
    })
    finish()
  }
  // Programs end when the main part is through and no timer is left, the way they do in Node.
  const settle = () =>
    later(() => {
      if (timers.size || ended) return
      if (waiting) say('The program is still waiting for something that never comes.', 'note')
      finish()
    }, 0)
  const guard = (f, args) => {
    try {
      f(...args)
    } catch (e) {
      fail(e)
    }
  }
  const set =
    (again) =>
    (f, ms = 0, ...args) => {
      const id = ++count
      const tick = () => {
        if (!again) timers.delete(id)
        guard(f, args)
        if (again && timers.has(id)) timers.set(id, later(tick, ms))
        settle()
      }
      timers.set(id, later(tick, ms))
      return id
    }
  const clear = (id) => {
    forget(timers.get(id))
    timers.delete(id)
    settle()
  }
  world.setTimeout = set(false)
  world.setInterval = set(true)
  world.clearTimeout = world.clearInterval = clear
  world.addEventListener?.('unhandledrejection', (e) => {
    e.preventDefault()
    fail(e.reason)
  })
  post({ started: true })
  main().then(() => {
    waiting = false
    settle()
  }, fail)
  settle()
}
const helpers = `
import json as _json, random as _random, sys as _sys, math as _math
_random.seed(SEED)
class _Random:
    def __getattr__(self, name):
        return getattr(_random, name)
    def choices(self, items, weights=None, k=1):
        items = list(items)
        weights = list(weights) if weights else [1] * len(items)
        out = []
        for i in range(k):
            dart = _random.random() * sum(weights)
            for item, weight in zip(items, weights):
                dart -= weight
                if dart < 0:
                    break
            out.append(item)
        return out
    def sample(self, items, k):
        items = list(items)
        self.shuffle(items)
        return items[:k]
    def shuffle(self, items):
        for i in range(len(items) - 1, 0, -1):
            j = _random.randrange(i + 1)
            items[i], items[j] = items[j], items[i]
    def gauss(self, mean=0, spread=1):
        far = _math.sqrt(-2 * _math.log(1 - _random.random()))
        return mean + spread * far * _math.cos(2 * _math.pi * _random.random())
_sys.modules["random"] = _Random()
_sorted = sorted
# The built-in sorted() may swap equal items. Python never does.
def sorted(items, key=None, reverse=False):
    items = list(items)
    n = -1 if reverse else 1
    order = _sorted([(key(x) if key else x, n * i) for i, x in enumerate(items)], reverse=reverse)
    return [items[n * i] for _, i in order]
def chart(data, title=""):
    print("\\x01" + _json.dumps([data, title]))
def grid(rows, title=""):
    print("\\x02" + _json.dumps([[r if isinstance(r, str) else list(r) for r in rows], title]))
`
// MicroPython prints 0.6899999999999999 for 0.69. Both are the same number, so take the short one.
const short = (line) =>
  line.replace(/(?<![\w.])\d+\.\d+(?![\w.])/g, (s) => {
    const digits = s.replace('.', '').replace(/^0+/, ''),
      n = String(Number(s))
    return digits.length === 16 && !s.endsWith('0') && !n.includes('e')
      ? n + (n.includes('.') ? '' : '.0')
      : s
  })
async function runPython(load, { before, code, seed }) {
  const write = (line) => {
    if (line[0] !== '\x01' && line[0] !== '\x02') return say(short(line))
    const [data, title] = JSON.parse(line.slice(1))
    ;(line[0] === '\x01' ? draw : cells)(data, title)
  }
  const mp = await load({ stdout: write, stderr: write, heapsize: 16 * 1024 * 1024 })
  mp.runPython(helpers.replace('SEED', seed))
  post({ started: true })
  try {
    if (before) mp.runPython(before)
    mp.runPython(code)
  } catch (e) {
    const lines = String(e.message).trim().split('\n')
    // The deepest line that belongs to the editor.
    const at = [...e.message.matchAll(/File "<stdin>", line (\d+)/g)].at(-1)
    const lacking = /has no attribute|no module named|can't import/.test(lines.at(-1))
    const hint = lacking ? ' (This is a small Python. Some extras are missing.)' : ''
    post({ error: { text: lines.at(-1) + hint, line: Number(at?.[1]) } })
  }
  post({ done: true })
}
async function runSql(init, { before, code, bytes }) {
  const SQL = await init({ wasmBinary: bytes })
  const db = new SQL.Database()
  if (before) db.exec(before)
  post({ started: true })
  const list = db.iterateStatements(code)
  let at = 0
  try {
    for (;;) {
      const rest = code.slice(at)
      const gap = rest.match(/^(\s|;|--[^\n]*(\n|$)|\/\*[^]*?\*\/)*/)[0].length
      at += gap
      const { value: step, done } = list.next()
      if (done) break
      const plan = /^\s*explain\s+query\s+plan/i.test(code.slice(at))
      const columns = step.getColumnNames(),
        rows = []
      let more = 0
      while (step.step()) rows.length < 50 ? rows.push(step.get()) : more++
      if (plan) post({ table: { columns: ['the plan'], rows: rows.map((r) => [r[3]]) } })
      else if (columns.length) post({ table: { columns, rows, more } })
      else {
        const word = code.slice(at).match(/^\w+/)?.[0].toUpperCase() ?? ''
        const n = db.getRowsModified()
        say(
          /^(INSERT|UPDATE|DELETE|REPLACE)$/.test(word)
            ? word + ': ' + n + (n === 1 ? ' row' : ' rows')
            : word + ': done',
          'note',
        )
      }
      at = code.length - list.getRemainingSQL().length
    }
  } catch (e) {
    const line = code.slice(0, at).split('\n').length
    post({ error: { text: String(e.message), line } })
  }
  post({ done: true })
}
