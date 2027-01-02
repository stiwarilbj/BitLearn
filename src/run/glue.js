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
// Parts of the standard library that the small Python doesn't have. They are read only when a program
// imports them. Each file stands in front of the built-in module with the same name.
const extras = {
  bisect: `
def bisect_left(a, x, lo=0, hi=None, key=None):
    hi = len(a) if hi is None else hi
    while lo < hi:
        mid = (lo + hi) // 2
        if (key(a[mid]) if key else a[mid]) < x:
            lo = mid + 1
        else:
            hi = mid
    return lo
def bisect_right(a, x, lo=0, hi=None, key=None):
    hi = len(a) if hi is None else hi
    while lo < hi:
        mid = (lo + hi) // 2
        if x < (key(a[mid]) if key else a[mid]):
            hi = mid
        else:
            lo = mid + 1
    return lo
def insort_left(a, x, key=None):
    a.insert(bisect_left(a, key(x) if key else x, key=key), x)
def insort_right(a, x, key=None):
    a.insert(bisect_right(a, key(x) if key else x, key=key), x)
bisect, insort = bisect_right, insort_right
`,
  collections: `
from ucollections import OrderedDict, namedtuple
class defaultdict(dict):
    def __init__(self, make=None, items=()):
        super().__init__()
        self.default_factory = make
        for k, v in items.items() if hasattr(items, "items") else items:
            self[k] = v
    def __getitem__(self, k):
        if k not in self:
            if self.default_factory is None:
                raise KeyError(k)
            self[k] = self.default_factory()
        return self.get(k)
class Counter(dict):
    def __init__(self, items=()):
        super().__init__()
        self.update(items)
    def __getitem__(self, k):
        return self.get(k, 0)
    def update(self, items=(), sign=1):
        if hasattr(items, "items"):
            for k, n in items.items():
                self[k] = self[k] + sign * n
        else:
            for k in items:
                self[k] = self[k] + sign
    def subtract(self, items=()):
        self.update(items, -1)
    def most_common(self, n=None):
        ranked = [(-self[k], i, k) for i, k in enumerate(self)]
        ranked.sort(key=lambda r: r[:2])
        return [(k, -c) for c, _, k in ranked[:n]]
    def elements(self):
        return (k for k in self for _ in range(self[k]))
    def total(self):
        return sum(self.values())
    def _mix(self, other, f):
        out = Counter()
        for k in list(self) + [k for k in other if k not in self]:
            if f(self[k], other[k]) > 0:
                out[k] = f(self[k], other[k])
        return out
    def __add__(self, other):
        return self._mix(other, lambda a, b: a + b)
    def __sub__(self, other):
        return self._mix(other, lambda a, b: a - b)
    def __and__(self, other):
        return self._mix(other, min)
    def __or__(self, other):
        return self._mix(other, max)
    def __repr__(self):
        return "Counter({" + ", ".join(repr(k) + ": " + repr(n) for k, n in self.most_common()) + "})"
    __str__ = __repr__
class deque:
    def __init__(self, items=(), maxlen=None):
        self.maxlen = maxlen
        self._a, self._h = [], 0
        self.extend(items)
    def append(self, x):
        self._a.append(x)
        if self.maxlen is not None and len(self) > self.maxlen:
            self.popleft()
    def appendleft(self, x):
        if not self._h:
            self._h = len(self._a) + 1
            self._a = [None] * self._h + self._a
        self._h -= 1
        self._a[self._h] = x
        if self.maxlen is not None and len(self) > self.maxlen:
            self._a.pop()
    def pop(self):
        if not len(self):
            raise IndexError("pop from an empty deque")
        return self._a.pop()
    def popleft(self):
        if not len(self):
            raise IndexError("pop from an empty deque")
        x = self._a[self._h]
        self._a[self._h] = None
        self._h += 1
        if self._h > 32 and self._h * 2 > len(self._a):
            self._a, self._h = self._a[self._h:], 0
        return x
    def extend(self, items):
        for x in items:
            self.append(x)
    def extendleft(self, items):
        for x in items:
            self.appendleft(x)
    def rotate(self, n=1):
        for _ in range(n % len(self) if len(self) else 0):
            self.appendleft(self.pop())
    def clear(self):
        self._a, self._h = [], 0
    def _list(self):
        return self._a[self._h:]
    def copy(self):
        return deque(self._list(), self.maxlen)
    def count(self, x):
        return self._list().count(x)
    def index(self, x):
        return self._list().index(x)
    def remove(self, x):
        self._a.pop(self._h + self.index(x))
    def reverse(self):
        self._a, self._h = list(reversed(self._list())), 0
    def _at(self, i):
        if not -len(self) <= i < len(self):
            raise IndexError("deque index out of range")
        return i + self._h if i >= 0 else i
    def __getitem__(self, i):
        return self._a[self._at(i)]
    def __setitem__(self, i, x):
        self._a[self._at(i)] = x
    def __len__(self):
        return len(self._a) - self._h
    def __bool__(self):
        return len(self) > 0
    def __iter__(self):
        return iter(self._list())
    def __contains__(self, x):
        return x in self._list()
    def __eq__(self, other):
        return isinstance(other, deque) and self._list() == other._list()
    def __repr__(self):
        end = "" if self.maxlen is None else ", maxlen=" + str(self.maxlen)
        return "deque(" + repr(self._list()) + end + ")"
`,
  functools: `
class partial:
    def __init__(self, f, *a, **k):
        self.func, self.args, self.keywords = f, a, k
    def __call__(self, *a, **k):
        both = dict(self.keywords)
        both.update(k)
        return self.func(*(self.args + a), **both)
def reduce(f, items, *start):
    items = iter(items)
    value = start[0] if start else next(items)
    for x in items:
        value = f(value, x)
    return value
def update_wrapper(new, old, *_):
    return new
def wraps(old, *_):
    return lambda new: new
class _Memo:
    def __init__(self, f, size):
        self.f, self.size, self.kept, self.hits, self.misses = f, size, {}, 0, 0
    def __call__(self, *a, **k):
        key = (a, tuple(sorted(k.items()))) if k else a
        if key in self.kept:
            self.hits += 1
            value = self.kept.pop(key)
        else:
            self.misses += 1
            value = self.f(*a, **k)
            if self.size is not None and len(self.kept) >= self.size:
                self.kept.pop(next(iter(self.kept)))
        self.kept[key] = value
        return value
    def cache_info(self):
        size = str(self.size)
        return "CacheInfo(hits=%d, misses=%d, maxsize=%s, currsize=%d)" % (self.hits, self.misses, size, len(self.kept))
    def cache_clear(self):
        self.kept, self.hits, self.misses = {}, 0, 0
def lru_cache(maxsize=128, typed=False):
    if callable(maxsize):
        return _Memo(maxsize, 128)
    return lambda f: _Memo(f, maxsize)
def cache(f):
    return _Memo(f, None)
def cmp_to_key(compare):
    class Key:
        def __init__(self, x):
            self.x = x
        def __lt__(self, other):
            return compare(self.x, other.x) < 0
        def __gt__(self, other):
            return compare(self.x, other.x) > 0
        def __eq__(self, other):
            return compare(self.x, other.x) == 0
    return Key
`,
  heapq: `
from uheapq import heapify, heappop, heappush
def heappushpop(heap, x):
    heappush(heap, x)
    return heappop(heap)
def heapreplace(heap, x):
    top = heappop(heap)
    heappush(heap, x)
    return top
def nlargest(n, items, key=None):
    return sorted(items, key=key, reverse=True)[:n]
def nsmallest(n, items, key=None):
    return sorted(items, key=key)[:n]
def merge(*rows):
    heap, rows = [], [iter(r) for r in rows]
    for i, row in enumerate(rows):
        for x in row:
            heappush(heap, (x, i))
            break
    while heap:
        x, i = heappop(heap)
        yield x
        for x in rows[i]:
            heappush(heap, (x, i))
            break
`,
  itertools: `
def count(start=0, step=1):
    while True:
        yield start
        start += step
def cycle(items):
    items = list(items)
    while items:
        yield from items
def repeat(x, times=None):
    while times is None or times > 0:
        yield x
        if times is not None:
            times -= 1
class chain:
    def __init__(self, *rows):
        self.rows = rows
    def __iter__(self):
        for row in self.rows:
            yield from row
    @staticmethod
    def from_iterable(rows):
        for row in rows:
            yield from row
def islice(items, *cut):
    at, stop, step = (cut if len(cut) > 1 else (0,) + cut) + (1,) * (3 - max(len(cut), 2))
    at, step = at or 0, step or 1
    if stop is not None and at >= stop:
        return
    for i, x in enumerate(items):
        if i == at:
            yield x
            at += step
        if stop is not None and at >= stop:
            return
def starmap(f, rows):
    for row in rows:
        yield f(*row)
def tee(items, n=2):
    items = list(items)
    return tuple(iter(items) for _ in range(n))
def accumulate(items, f=None, initial=None):
    total, empty = initial, initial is None
    if not empty:
        yield total
    for x in items:
        total = x if empty else f(total, x) if f else total + x
        empty = False
        yield total
def takewhile(ok, items):
    for x in items:
        if not ok(x):
            return
        yield x
def dropwhile(ok, items):
    open = False
    for x in items:
        open = open or not ok(x)
        if open:
            yield x
def filterfalse(ok, items):
    return (x for x in items if not ok(x))
def compress(items, flags):
    return (x for x, f in zip(items, flags) if f)
def pairwise(items):
    items = list(items)
    return zip(items, items[1:])
def batched(items, n):
    items = tuple(items)
    for i in range(0, len(items), n):
        yield items[i:i + n]
def zip_longest(*rows, fillvalue=None):
    rows = [list(r) for r in rows]
    for i in range(max([len(r) for r in rows], default=0)):
        yield tuple(r[i] if i < len(r) else fillvalue for r in rows)
def groupby(items, key=None):
    group, last = [], None
    for x in items:
        k = key(x) if key else x
        if group and k != last:
            yield last, iter(group)
            group = []
        group.append(x)
        last = k
    if group:
        yield last, iter(group)
def product(*rows, repeat=1):
    rows = [tuple(r) for r in rows] * repeat
    def walk(i, got):
        if i == len(rows):
            yield got
        else:
            for x in rows[i]:
                yield from walk(i + 1, got + (x,))
    return walk(0, ())
def _pick(items, r, following):
    items = tuple(items)
    r = len(items) if r is None else r
    def walk(got):
        if len(got) == r:
            yield tuple(items[i] for i in got)
        else:
            for i in following(got, len(items)):
                yield from walk(got + (i,))
    return walk(())
def permutations(items, r=None):
    return _pick(items, r, lambda got, n: (i for i in range(n) if i not in got))
def combinations(items, r):
    return _pick(items, r, lambda got, n: range(got[-1] + 1 if got else 0, n))
def combinations_with_replacement(items, r):
    return _pick(items, r, lambda got, n: range(got[-1] if got else 0, n))
`,
  statistics: `
import math as _math
def fmean(items):
    items = list(items)
    if not items:
        raise ValueError("mean requires at least one data point")
    return sum(items) / len(items)
def mean(items):
    m = fmean(items)
    return int(m) if m == int(m) and all(isinstance(x, int) for x in items) else m
def median(items):
    items = sorted(items)
    if not items:
        raise ValueError("no median for empty data")
    n = len(items)
    return items[n // 2] if n % 2 else (items[n // 2 - 1] + items[n // 2]) / 2
def multimode(items):
    counts = {}
    for x in items:
        counts[x] = counts.get(x, 0) + 1
    return [x for x in counts if counts[x] == max(counts.values())]
def mode(items):
    return multimode(items)[0]
def pvariance(items):
    m = fmean(items)
    return fmean([(x - m) ** 2 for x in items])
def variance(items):
    return pvariance(items) * len(items) / (len(items) - 1)
def pstdev(items):
    return _math.sqrt(pvariance(items))
def stdev(items):
    return _math.sqrt(variance(items))
`,
  typing: `
class _Any:
    def __getitem__(self, _):
        return self
Any = Callable = Deque = Dict = FrozenSet = Generator = Generic = Iterable = Iterator = List = _Any()
Mapping = Optional = Sequence = Set = Tuple = Type = Union = _Any()
def TypeVar(name, *_):
    return Any
`,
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
import builtins as _builtins
_builtins.sorted = sorted
def chart(data, title=""):
    if isinstance(data, dict):
        data = {k: data[k] for k in data}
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
// `files` are modules that a program can import, and `after` runs at the end.
async function runPython(load, { before, code, seed, files = {}, after = '', last = '', lines }) {
  const write = (line) => {
    if (line[0] === '\x03') return post({ net: JSON.parse(line.slice(1)) })
    if (line[0] === '\x05') return post({ shape: JSON.parse(line.slice(1)) })
    if (line[0] === '\x06') return post({ replay: JSON.parse(line.slice(1)) })
    if (line[0] === '\x07') return post({ hall: JSON.parse(line.slice(1)) })
    if (line[0] === '\x04') return post({ orders: tallied(JSON.parse(line.slice(1))) })
    if (line[0] !== '\x01' && line[0] !== '\x02') return say(short(line))
    const [data, title] = JSON.parse(line.slice(1))
    ;(line[0] === '\x01' ? draw : cells)(data, title)
  }
  const mp = await load({
    stdout: write,
    stderr: write,
    heapsize: 16 * 1024 * 1024,
    ...(lines && { pystack: 256 * 1024 }),
  })
  mp.runPython(helpers.replace('SEED', seed))
  for (const name in extras) mp.FS.writeFile('/' + name + '.py', extras[name])
  for (const name in files) mp.FS.writeFile('/' + name + '.py', files[name])
  post({ started: true })
  try {
    if (before) mp.runPython(before)
    mp.runPython(code)
    if (after) mp.runPython(after)
  } catch (e) {
    const rows = String(e.message).trim().split('\n')
    // The deepest line that belongs to the editor.
    const at = [...e.message.matchAll(/File "<stdin>", line (\d+)/g)].at(-1)
    const lacking = /has no attribute|no module named|can't import/.test(rows.at(-1))
    const hint = lacking
      ? ' (This is a small Python. Some extras are missing.)'
      : /only slices with step=1/.test(rows.at(-1))
        ? ' (This is a small Python. Use reversed() here.)'
        : ''
    const line = Number(at?.[1])
    post({ error: { text: rows.at(-1) + hint, line: lines ? (lines[line - 1] ?? NaN) : line } })
  }
  // What a program has done up to a mistake is worth seeing, too.
  if (last) mp.runPython(last)
  post({ done: true })
}
// How many runs of a cluster ended in the same way
const tallied = ({ runs, orders, cut, rows }) => {
  const all = runs || orders,
    many = (n) => n.toLocaleString('en-US')
  return {
    runs: runs ? many(runs) : undefined,
    total: !runs && !cut ? many(orders) : undefined,
    cut,
    rows: rows.slice(0, 12).map(([say, n, bad]) => ({
      say,
      count: many(n),
      share: (n / all) * 100,
      bad: !!bad || undefined,
    })),
    more: Math.max(0, rows.length - 12) || undefined,
  }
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
