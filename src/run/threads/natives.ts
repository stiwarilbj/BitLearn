import * as T from './things.ts'
import type {
  Cond,
  Flag,
  Future,
  Gate,
  Group,
  Limit,
  Line,
  List,
  Lock,
  Pool,
  Sem,
  Thing,
  Thread,
  Val,
} from './things.ts'
import {
  again,
  called,
  each,
  drain,
  heard,
  lockName,
  nameOf,
  sent,
  share,
  start,
  text,
  thread,
  unique,
  type Kind,
  type World,
} from './machine.ts'

// Everything that Python brings along: print and len, lists and texts, threads, locks, queues and asyncio
export type Tools = {
  w: World
  t: Thread
  self: Thing | null
  args: Val[]
  keys: Map<string, Val>
  line: number
  say: (kind: Kind, text: string, name?: string) => void
  call: (fn: Val, args: Val[]) => Val
  raise: (kind: string, text?: Val) => never
}
type Native = {
  run: (x: Tools) => Val | undefined | void
  // Others can notice it, even though it doesn’t belong to a shared thing
  loud?: boolean
  // Nobody else can notice it.
  quiet?: boolean
  // In an event loop, this one is only done when it’s awaited.
  waits?: boolean
}
export const modules = new Set([
  'threading',
  'time',
  'queue',
  'random',
  'asyncio',
  'collections',
  'concurrent',
  'concurrent.futures',
  'math',
])
export const natives: Record<string, Native> = {}
export const gates: Record<string, (x: Tools) => boolean> = {}

const def = (id: string, run: Native['run'], more: Partial<Native> = {}) => {
  natives[id] = { run, ...more }
}
const quiet = { quiet: true },
  waits = { waits: true }
const key = (x: Tools, i: number, name: string, or: Val = null): Val =>
  x.args[i] ?? x.keys.get(name) ?? or
const n = (v: Val, or = 0) => T.num(v) ?? or
const text1 = (v: Val) => (typeof v === 'string' ? v : T.str(v))
// Waits at most this long
const until = (x: Tools, v: Val) => {
  const s = T.num(v)
  return s === null || s < 0 ? undefined : x.w.now + s
}
// The machine asks a gate again and again. The first time, it notes when the wait has to end.
const timed = (x: Tools, open: boolean, limit: Val) => {
  const s = T.num(limit)
  if (open) return true
  if (x.t.late) return true
  if (s !== null && s >= 0) x.t.due ??= x.w.now + s
  return false
}

// ---- Functions that are always there
def(
  'print',
  (x) => {
    const sep = x.keys.has('sep') ? text1(x.keys.get('sep')!) : ' ',
      end = x.keys.has('end') ? text1(x.keys.get('end')!) : '\n',
      s = x.args.map((v) => T.str(text(x.w, x.t, v))).join(sep)
    x.w.text += s + end
    if (x.w.text.length > 40000) throw Error('too much text')
    x.say('say', `prints “${s.length > 40 ? s.slice(0, 38) + '…' : s}”`)
  },
  { loud: true },
)
const seen = (x: Tools, what: string) => {
  const v = x.args[0]
  if (T.isThing(v) && 'shared' in v && v.shared) x.say('read', `${what} ${nameOf(v)}`, nameOf(v))
}
def('len', (x) => {
  const v = x.args[0],
    size = typeof v === 'string' ? v.length : T.isThing(v) && v.t === 'dict' ? v.m.size : each(v).length
  if (T.isThing(v) && 'shared' in v && v.shared) x.say('read', `counts ${nameOf(v)}: ${size}`, nameOf(v))
  return size
})
def('range', (x) => {
  const [a, b, c] = x.args.map((v) => {
    if (typeof v !== 'number')
      x.raise('TypeError', `'${T.typeName(v)}' object cannot be interpreted as an integer`)
    return v as number
  })
  return b === undefined
    ? { t: 'range', from: 0, to: a, by: 1 }
    : { t: 'range', from: a, to: b, by: c ?? 1 }
})
def('int', (x) => {
  const v = x.args[0] ?? 0
  if (typeof v === 'string')
    return /^\s*[-+]?\d+\s*$/.test(v)
      ? parseInt(v)
      : x.raise('ValueError', `invalid literal for int() with base 10: ${T.repr(v)}`)
  return Math.trunc(n(v))
})
def('float', (x) => T.real(typeof x.args[0] === 'string' ? parseFloat(x.args[0]) : n(x.args[0])))
def('str', (x) => (x.args.length ? T.str(text(x.w, x.t, x.args[0])) : ''))
def('repr', (x) => T.repr(x.args[0]))
def('bool', (x) => T.truth(x.args[0] ?? null))
def('list', (x) => {
  if (!x.args.length) return T.list([])
  seen(x, 'copies')
  return T.list([...each(x.args[0])])
})
def('tuple', (x) => T.list(x.args.length ? [...each(x.args[0])] : [], 'tuple'))
def('set', (x) => T.list(x.args.length ? unique(each(x.args[0])) : [], 'set'))
def('dict', (x) => {
  const m = new Map<string, [Val, Val]>(),
    v = x.args[0]
  if (T.isThing(v) && v.t === 'dict') v.m.forEach(([k, y], i) => m.set(i, [k, y]))
  else if (v !== undefined)
    each(v).forEach((p) => {
      const [k, y] = each(p)
      m.set(T.keyOf(k), [k, y])
    })
  x.keys.forEach((y, k) => m.set(T.keyOf(k), [k, y]))
  return { t: 'dict', m }
})
def('sum', (x) => {
  seen(x, 'adds up')
  let real = false,
    s = n(x.args[1] ?? 0)
  for (const v of each(x.args[0])) {
    if (T.isThing(v)) real = true
    s += n(v)
  }
  return real ? T.real(s) : s
})
const best = (sign: number) => (x: Tools) => {
  if (x.args.length === 1) seen(x, 'looks through')
  const all = x.args.length > 1 ? x.args : each(x.args[0]),
    by = x.keys.get('key')
  if (!all.length)
    return (
      x.keys.get('default') ??
      x.raise('ValueError', `${sign > 0 ? 'min' : 'max'}() iterable argument is empty`)
    )
  const rank = (v: Val) => (by ? x.call(by, [v]) : v)
  return all.reduce((a, b) => (sign * T.order(rank(b), rank(a)) < 0 ? b : a))
}
def('min', best(1))
def('max', best(-1))
const sorted = (x: Tools, all: Val[]) => {
  const by = x.keys.get('key'),
    down = T.truth(x.keys.get('reverse') ?? false)
  const ranked = all.map((v, i) => [by && by !== null ? x.call(by, [v]) : v, v, i] as const)
  ranked.sort((a, b) => (down ? -1 : 1) * T.order(a[0], b[0]) || a[2] - b[2])
  return ranked.map((r) => r[1])
}
def('sorted', (x) => {
  seen(x, 'copies')
  return T.list(sorted(x, each(x.args[0])))
})
def('reversed', (x) => T.list([...each(x.args[0])].reverse()))
def('enumerate', (x) =>
  T.list(each(x.args[0]).map((v, i) => T.list([i + n(key(x, 1, 'start', 0)), v], 'tuple'))),
)
def('zip', (x) => {
  const all = x.args.map(each)
  return T.list(
    Array.from({ length: Math.min(...all.map((a) => a.length)) }, (_, i) =>
      T.list(
        all.map((a) => a[i]),
        'tuple',
      ),
    ),
  )
})
def('map', (x) => T.list(each(x.args[1]).map((v) => x.call(x.args[0], [v]))))
def('filter', (x) =>
  T.list(each(x.args[1]).filter((v) => T.truth(x.args[0] === null ? v : x.call(x.args[0], [v])))),
)
def('any', (x) => each(x.args[0]).some(T.truth))
def('all', (x) => each(x.args[0]).every(T.truth))
def('abs', (x) => (T.isThing(x.args[0]) ? T.real(Math.abs(n(x.args[0]))) : Math.abs(n(x.args[0]))))
def('round', (x) => {
  const v = n(x.args[0]),
    digits = x.args[1]
  if (digits === undefined || digits === null) {
    const r = Math.round(v)
    return Math.abs(v % 1) === 0.5 && r % 2 ? r - 1 : r
  }
  const r = +v.toFixed(n(digits))
  return T.isThing(x.args[0]) ? T.real(r) : r
})
def('divmod', (x) =>
  T.list([Math.floor(n(x.args[0]) / n(x.args[1])), n(x.args[0]) % n(x.args[1])], 'tuple'),
)
def('isinstance', (x) => {
  const [v, c] = x.args,
    all = T.isThing(c) && c.t === 'tuple' ? c.v : [c]
  return all.some((k) =>
    T.isThing(k) && k.t === 'class'
      ? T.isThing(v) && v.t === 'obj' && T.isKind(v.cls, k)
      : T.isThing(k) && k.t === 'nat' && k.id === T.typeName(v),
  )
})
def('type', (x) => {
  const v = x.args[0]
  return T.isThing(v) && v.t === 'obj'
    ? v.cls
    : { t: 'class', name: T.typeName(v), base: null, parts: new Map() }
})
def('id', (x) => (T.isThing(x.args[0]) ? 1 : 0))
def('hash', (x) => [...T.keyOf(x.args[0])].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 2147483647, 7))

// ---- Texts
const word = (id: string, run: (s: string, x: Tools) => Val) =>
  def('str.' + id, (x) => run((x.self as List).v[0] as string, x))
word('join', (s, x) =>
  each(x.args[0])
    .map((v) =>
      typeof v === 'string'
        ? v
        : x.raise('TypeError', `sequence item 0: expected str instance, ${T.typeName(v)} found`),
    )
    .join(s),
)
word('splitlines', (s, x) =>
  T.list(x.args[0] ? (s.match(/[^\n]*\n|[^\n]+$/g) ?? []) : s.replace(/\n$/, '').split(s ? '\n' : /$^/)),
)
word('split', (s, x) =>
  T.list(
    x.args[0] === undefined || x.args[0] === null
      ? s.split(/\s+/).filter(Boolean)
      : s.split(x.args[0] as string),
  ),
)
word('upper', (s) => s.toUpperCase())
word('lower', (s) => s.toLowerCase())
word('title', (s) => s.replace(/\p{L}+/gu, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()))
word('capitalize', (s) => s.slice(0, 1).toUpperCase() + s.slice(1).toLowerCase())
word('strip', (s) => s.trim())
word('replace', (s, x) => s.replaceAll(x.args[0] as string, x.args[1] as string))
word('startswith', (s, x) => s.startsWith(x.args[0] as string))
word('endswith', (s, x) => s.endsWith(x.args[0] as string))
word('find', (s, x) => s.indexOf(x.args[0] as string))
word('count', (s, x) => s.split(x.args[0] as string).length - 1)
word('isdigit', (s) => /^\d+$/.test(s))
word('ljust', (s, x) => s.padEnd(n(x.args[0]), (x.args[1] as string) ?? ' '))
word('rjust', (s, x) => s.padStart(n(x.args[0]), (x.args[1] as string) ?? ' '))
word('center', (s, x) => {
  const gap = Math.max(0, n(x.args[0]) - s.length),
    left = (gap >> 1) + (gap & n(x.args[0]) & 1)
  return ' '.repeat(left) + s + ' '.repeat(gap - left)
})

// ---- Lists, sets and dictionaries. Each of these is a single move.
const change = (x: Tools, what: string) => {
  const s = x.self as List
  if (s.shared) {
    x.args.forEach(share)
    x.say('write', what, nameOf(s))
  }
}
const bit = (v: Val) => {
  const s = T.repr(v)
  return s.length > 24 ? s.slice(0, 22) + '…' : s
}
for (const kind of ['list', 'deque']) {
  const on = (id: string, run: (v: Val[], x: Tools, self: List) => Val | void) =>
    def(`${kind}.${id}`, (x) => run((x.self as List).v, x, x.self as List))
  on('append', (v, x, self) => {
    v.push(x.args[0])
    if (self.max && v.length > self.max) v.shift()
    change(x, `adds ${bit(x.args[0])} to ${nameOf(self)}`)
  })
  on('pop', (v, x, self) => {
    if (!v.length)
      x.raise('IndexError', kind === 'list' ? 'pop from empty list' : 'pop from an empty deque')
    const i = x.args.length ? n(x.args[0]) : -1,
      at = i < 0 ? i + v.length : i
    if (at < 0 || at >= v.length) x.raise('IndexError', 'pop index out of range')
    const [got] = v.splice(at, 1)
    x.args.length = 0
    change(x, `takes ${bit(got)} from ${nameOf(self)}`)
    return got
  })
  on('insert', (v, x, self) => {
    v.splice(n(x.args[0]), 0, x.args[1])
    change(x, `adds ${bit(x.args[1])} to ${nameOf(self)}`)
  })
  on('extend', (v, x, self) => {
    v.push(...each(x.args[0]))
    change(x, `adds more to ${nameOf(self)}`)
  })
  on('remove', (v, x, self) => {
    const i = v.findIndex((y) => T.same(y, x.args[0]))
    if (i < 0) x.raise('ValueError', `${kind}.remove(x): x not in ${kind}`)
    v.splice(i, 1)
    change(x, `removes ${bit(x.args[0])} from ${nameOf(self)}`)
  })
  on('clear', (v, x, self) => {
    v.length = 0
    change(x, `empties ${nameOf(self)}`)
  })
  on('index', (v, x) => {
    const i = v.findIndex((y) => T.same(y, x.args[0]))
    return i < 0 ? x.raise('ValueError', `${T.repr(x.args[0])} is not in list`) : i
  })
  on('count', (v, x) => v.filter((y) => T.same(y, x.args[0])).length)
  on('copy', (v, x, self) => {
    change(x, `copies ${nameOf(self)}`)
    return T.list([...v], self.t)
  })
}
def('list.sort', (x) => {
  const s = x.self as List
  s.v = sorted(x, s.v)
  change(x, `sorts ${nameOf(s)}`)
})
def('list.reverse', (x) => {
  ;(x.self as List).v.reverse()
  change(x, `turns ${nameOf(x.self)} around`)
})
def('deque.popleft', (x) => {
  const s = x.self as List
  if (!s.v.length) x.raise('IndexError', 'pop from an empty deque')
  const got = s.v.shift()!
  change(x, `takes ${bit(got)} from ${nameOf(s)}`)
  return got
})
def('deque.appendleft', (x) => {
  ;(x.self as List).v.unshift(x.args[0])
  change(x, `puts ${bit(x.args[0])} in front of ${nameOf(x.self)}`)
})
def('set.add', (x) => {
  const s = x.self as List
  if (!s.v.some((v) => T.same(v, x.args[0]))) s.v.push(x.args[0])
  change(x, `adds ${bit(x.args[0])} to ${nameOf(s)}`)
})
const without = (hard: boolean) => (x: Tools) => {
  const s = x.self as List,
    i = s.v.findIndex((v) => T.same(v, x.args[0]))
  if (i >= 0) s.v.splice(i, 1)
  else if (hard) x.raise('KeyError', x.args[0])
  change(x, `removes ${bit(x.args[0])} from ${nameOf(s)}`)
}
def('set.remove', without(true))
def('set.discard', without(false))
def('set.copy', (x) => T.list([...(x.self as List).v], 'set'))
const book = (id: string, run: (m: Map<string, [Val, Val]>, x: Tools) => Val | void) =>
  def('dict.' + id, (x) => run((x.self as T.Dict).m, x))
const peek = (x: Tools, what: string) => {
  if ((x.self as T.Dict).shared) x.say('read', what, nameOf(x.self))
}
book('get', (m, x) => {
  const got = m.get(T.keyOf(x.args[0]))?.[1] ?? x.args[1] ?? null
  peek(x, `reads ${nameOf(x.self)}[${bit(x.args[0])}]: ${bit(got)}`)
  return got
})
book('keys', (m, x) => {
  peek(x, `reads the keys of ${nameOf(x.self)}`)
  return T.list([...m.values()].map(([k]) => k))
})
book('values', (m, x) => {
  peek(x, `reads the values of ${nameOf(x.self)}`)
  return T.list([...m.values()].map(([, v]) => v))
})
book('items', (m, x) => {
  peek(x, `reads all of ${nameOf(x.self)}`)
  return T.list([...m.values()].map((p) => T.list([...p], 'tuple')))
})
book('pop', (m, x) => {
  const k = T.keyOf(x.args[0]),
    hit = m.get(k)
  if (!hit) return x.args.length > 1 ? x.args[1] : x.raise('KeyError', x.args[0])
  m.delete(k)
  change(x, `removes ${nameOf(x.self)}[${bit(x.args[0])}]`)
  return hit[1]
})
book('setdefault', (m, x) => {
  const k = T.keyOf(x.args[0])
  if (!m.has(k)) m.set(k, [x.args[0], x.args[1] ?? null])
  change(x, `looks for ${bit(x.args[0])} in ${nameOf(x.self)}, and adds it if it’s missing`)
  return m.get(k)![1]
})
book('update', (m, x) => {
  const v = x.args[0]
  if (T.isThing(v) && v.t === 'dict') v.m.forEach((p, k) => m.set(k, [...p]))
  change(x, `adds more to ${nameOf(x.self)}`)
})
book('copy', (m, x) => {
  peek(x, `copies ${nameOf(x.self)}`)
  return { t: 'dict', m: new Map([...m].map(([k, p]) => [k, [...p]])) }
})
book('clear', (m, x) => {
  m.clear()
  change(x, `empties ${nameOf(x.self)}`)
})
book('most_common', (m, x) => {
  const all = [...m.values()]
    .map((p, i) => [p, i] as const)
    .sort((a, b) => n(b[0][1]) - n(a[0][1]) || a[1] - b[1])
  return T.list(
    all.slice(0, x.args.length ? n(x.args[0]) : undefined).map(([p]) => T.list([...p], 'tuple')),
  )
})
def('collections.deque', (x) => ({
  t: 'deque',
  v: x.args.length ? [...each(x.args[0])] : [],
  max: T.num(key(x, 1, 'maxlen')) ?? undefined,
}))
def('collections.defaultdict', (x) => ({ t: 'dict', m: new Map(), other: x.args[0] ?? null }))
def('collections.Counter', (x) => {
  const m = new Map<string, [Val, Val]>()
  if (x.args.length)
    for (const v of each(x.args[0])) {
      const k = T.keyOf(v)
      m.set(k, [v, n(m.get(k)?.[1] ?? 0) + 1])
    }
  return { t: 'dict', m, other: null }
})
def('tuple.count', (x) => (x.self as List).v.filter((v) => T.same(v, x.args[0])).length)
def('tuple.index', (x) => (x.self as List).v.findIndex((v) => T.same(v, x.args[0])))

// ---- Numbers and time
def('math.sqrt', (x) => T.real(Math.sqrt(n(x.args[0]))))
def('math.ceil', (x) => Math.ceil(n(x.args[0])))
def('math.floor', (x) => Math.floor(n(x.args[0])))
def('math.log2', (x) => T.real(Math.log2(n(x.args[0]))))
const roll = (w: World) => {
  // A small, honest die: mulberry32
  let a = (w.dice = (w.dice + 0x6d2b79f5) | 0)
  a = Math.imul(a ^ (a >>> 15), a | 1)
  a ^= a + Math.imul(a ^ (a >>> 7), a | 61)
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296
}
def('random.random', (x) => T.real(roll(x.w)))
def('random.randint', (x) => n(x.args[0]) + Math.floor(roll(x.w) * (n(x.args[1]) - n(x.args[0]) + 1)))
def('random.uniform', (x) => T.real(n(x.args[0]) + roll(x.w) * (n(x.args[1]) - n(x.args[0]))))
def('random.choice', (x) => {
  const all = each(x.args[0])
  return all[Math.floor(roll(x.w) * all.length)]
})
def('random.shuffle', (x) => {
  const { v } = x.args[0] as List
  for (let i = v.length - 1; i > 0; i--) {
    const j = Math.floor(roll(x.w) * (i + 1))
    ;[v[i], v[j]] = [v[j], v[i]]
  }
})
def('random.seed', (x) => {
  x.w.dice = n(x.args[0] ?? 0)
})
for (const id of ['time', 'monotonic', 'perf_counter'])
  def('time.' + id, (x) => T.real(x.w.now + (id === 'time' ? 1.8e9 : 0)))
def(
  'time.sleep',
  (x) => {
    x.t.hold = { why: 'sleep', until: x.w.now + n(x.args[0]), _turn: ++x.w._tick, hard: true }
    x.say('sleep', `sleeps for ${T.str(x.args[0])} s`)
  },
  { loud: true },
)

// ---- Threads
def('threading.Thread', (x) => {
  const all = x.w.threads.filter((t) => /^Thread-\d+/.test(t.name)).length,
    fn = x.keys.get('target') ?? x.args[1] ?? null,
    name = x.keys.get('name')
  const code =
    T.isThing(fn) && fn.t === 'fn'
      ? fn.code.name
      : T.isThing(fn) && fn.t === 'bound' && T.isThing(fn.fn) && fn.fn.t === 'fn'
        ? fn.fn.code.name
        : null
  const args = x.keys.has('args') ? [...each(x.keys.get('args')!)] : []
  args.forEach(share)
  share(fn)
  const own = x.keys.get('kwargs')
  const t = thread(
    x.w,
    name ? T.str(name) : `Thread-${all + 1}${code ? ` (${code})` : ''}`,
    fn,
    args,
    T.isThing(own ?? null) ? [...(own as T.Dict).m.values()].map(([k, v]) => [k as string, v]) : [],
  )
  t.daemon = T.truth(x.keys.get('daemon') ?? false)
  return t
})
def(
  'thread.start',
  (x) => {
    const t = x.self as Thread
    if (t.state !== 'new') x.raise('RuntimeError', 'threads can only be started once')
    sent(x.w, x.t, t)
    start(x.w, t, x.t)
  },
  quiet,
)
// Whoever waits for a thread also sees everything it has written.
gates['thread.join'] = (x) => {
  const t = x.self as Thread
  return timed(x, t.state === 'done' && !t.pad?.length, key(x, 0, 'timeout'))
}
def('thread.join', (x) => {
  const t = x.self as Thread
  if (t.state === 'done') heard(x.w, x.t, t)
  x.say(
    'do',
    t.state === 'done' ? `sees that ${called(t)} is done` : `gives up waiting for ${called(t)}`,
  )
})
def('thread.is_alive', (x) => (x.self as Thread).state === 'on')
// Not a part of Python: processors have a command that empties the notepad.
def('fence', (x) => (drain(x.w, x.t), x.say('do', 'empties the notepad'), null), { loud: true })
def('threading.current_thread', (x) => x.t)
def('threading.get_ident', (x) => 1000 + x.t.id)
def('threading.active_count', (x) => x.w.threads.filter((t) => t.state === 'on').length)
def('threading.local', () => ({ t: 'local', by: new Map() }))

// ---- Locks
const lock = (again: boolean) => (): Lock => ({ t: 'lock', by: null, again, deep: 0 })
def('threading.Lock', lock(false))
def('threading.RLock', lock(true))
def('asyncio.Lock', () => ({ ...lock(false)(), loop: true }))
const mine = (l: Lock, t: Thread) => l.again && l.by === t.id
const take = (x: Tools, l: Lock, name: string) => {
  if (l.by !== null && !mine(l, x.t)) {
    x.say('do', `${name} is taken, so it goes on without`, name)
    return false
  }
  l.by = x.t.id
  l.deep++
  heard(x.w, x.t, l)
  x.say('take', `takes ${name}`, name)
  return true
}
const give = (x: Tools, l: Lock, name: string) => {
  if (l.by === null || (l.again && l.by !== x.t.id))
    x.raise('RuntimeError', l.again ? 'cannot release un-acquired lock' : 'release unlocked lock')
  l.deep--
  if (l.deep <= 0 || !l.again) {
    l.by = null
    l.deep = 0
  }
  sent(x.w, x.t, l)
  x.say('free', `gives ${name} back`, name)
}
const patient = (x: Tools) => T.truth(key(x, 0, 'blocking', true))
gates['lock.acquire'] = (x) => {
  const l = x.self as Lock
  return !patient(x) || timed(x, l.by === null || mine(l, x.t), key(x, 1, 'timeout'))
}
gates['lock.enter'] = (x) => (x.self as Lock).by === null || mine(x.self as Lock, x.t)
def('lock.acquire', (x) => take(x, x.self as Lock, nameOf(x.self, 'the lock')), waits)
def('lock.enter', (x) => take(x, x.self as Lock, nameOf(x.self, 'the lock')))
def('lock.release', (x) => give(x, x.self as Lock, nameOf(x.self, 'the lock')))
def('lock.exit', (x) => give(x, x.self as Lock, nameOf(x.self, 'the lock')))
def('lock.locked', (x) => (x.self as Lock).by !== null)

// ---- A bowl with a few tokens
for (const [id, bounded] of [
  ['Semaphore', false],
  ['BoundedSemaphore', true],
] as const)
  for (const m of ['threading', 'asyncio'])
    def(`${m}.${id}`, (x) => {
      const v = n(key(x, 0, 'value', 1))
      return { t: 'sem', n: v, most: bounded ? v : null, loop: m === 'asyncio' || undefined }
    })
const token = (x: Tools) => {
  const s = x.self as Sem,
    name = nameOf(s, 'the semaphore')
  if (s.n <= 0) {
    x.say('do', `finds ${name} empty and goes on without`, name)
    return false
  }
  s.n--
  heard(x.w, x.t, s)
  x.say('take', `takes one from ${name}, ${s.n} left`, name)
  return true
}
const back = (x: Tools) => {
  const s = x.self as Sem
  const more = n(key(x, 0, 'n', 1), 1) || 1
  if (s.most !== null && s.n + more > s.most) x.raise('ValueError', 'Semaphore released too many times')
  s.n += more
  sent(x.w, x.t, s)
  x.say('free', `puts one back into ${nameOf(s, 'the semaphore')}, ${s.n} there`, nameOf(s))
}
gates['sem.acquire'] = (x) => !patient(x) || timed(x, (x.self as Sem).n > 0, key(x, 1, 'timeout'))
gates['sem.enter'] = (x) => (x.self as Sem).n > 0
def('sem.acquire', token, waits)
def('sem.enter', token)
def('sem.release', back)
def('sem.exit', (x) => back({ ...x, args: [] }))
def('sem.locked', (x) => (x.self as Sem).n <= 0)

// ---- Waiting for a cue
def('threading.Condition', (x) => ({
  t: 'cond',
  lock: (key(x, 0, 'lock') as Lock) ?? lock(true)(),
  line: [],
}))
def('asyncio.Condition', () => ({
  t: 'cond',
  lock: { ...lock(false)(), loop: true },
  line: [],
  loop: true,
}))
const cue = (x: Tools) => x.self as Cond
gates['cond.acquire'] = gates['cond.enter'] = (x) => cue(x).lock.by === null || mine(cue(x).lock, x.t)
def('cond.acquire', (x) => take(x, cue(x).lock, lockName(cue(x))), waits)
def('cond.enter', (x) => take(x, cue(x).lock, lockName(cue(x))))
def('cond.release', (x) => give(x, cue(x).lock, lockName(cue(x))))
def('cond.exit', (x) => give(x, cue(x).lock, lockName(cue(x))))
const rest = (x: Tools, test: Val | undefined, limit: Val) => {
  const c = cue(x)
  if (c.lock.by !== x.t.id) x.raise('RuntimeError', 'cannot wait on un-acquired lock')
  if (test !== undefined && T.truth(x.call(test, []))) return true
  const deep = c.lock.deep
  c.lock.by = null
  c.lock.deep = 0
  c.line.push(x.t.id)
  sent(x.w, x.t, c.lock)
  x.t.hold = {
    why: 'cue',
    of: c,
    until: until(x, limit),
    told: false,
    test,
    round: deep,
    _turn: ++x.w._tick,
  }
  x.say('wait', `gives ${lockName(c)} back and waits for a call`, lockName(c))
}
def('cond.wait', (x) => rest(x, undefined, key(x, 0, 'timeout')), waits)
def('cond.wait_for', (x) => rest(x, x.args[0], key(x, 1, 'timeout')), waits)
const tell = (x: Tools, most: number) => {
  const c = cue(x)
  if (c.lock.by !== x.t.id) x.raise('RuntimeError', 'cannot notify on un-acquired lock')
  let k = 0
  for (const id of c.line) {
    const { hold } = x.w.threads[id]
    if (k < most && hold && !hold.told) {
      hold.told = true
      k++
    }
  }
  x.say(
    'do',
    k
      ? `calls ${k === 1 ? called(x.w.threads[c.line.find((i) => x.w.threads[i].hold?.told)!]) : k + ' of them'}`
      : 'calls, but nobody is waiting',
    lockName(c),
  )
}
def('cond.notify', (x) => tell(x, n(key(x, 0, 'n', 1))))
def('cond.notify_all', (x) => tell(x, Infinity))

def('threading.Event', () => ({ t: 'event', on: false }))
def('asyncio.Event', () => ({ t: 'event', on: false, loop: true }))
const flag = (x: Tools) => x.self as Flag
gates['event.wait'] = (x) => timed(x, flag(x).on, key(x, 0, 'timeout'))
def(
  'event.wait',
  (x) => {
    if (flag(x).on) heard(x.w, x.t, flag(x))
    x.say(
      'do',
      flag(x).on
        ? `sees that ${nameOf(x.self, 'the event')} is set`
        : `gives up waiting for ${nameOf(x.self, 'the event')}`,
      nameOf(x.self),
    )
    return flag(x).on
  },
  waits,
)
def('event.set', (x) => {
  flag(x).on = true
  sent(x.w, x.t, flag(x))
  x.say('do', `sets ${nameOf(x.self, 'the event')}`, nameOf(x.self))
})
def('event.clear', (x) => {
  flag(x).on = false
  x.say('do', `clears ${nameOf(x.self, 'the event')}`, nameOf(x.self))
})
def('event.is_set', (x) => {
  if (flag(x).on) heard(x.w, x.t, flag(x))
  x.say(
    'read',
    `asks whether ${nameOf(x.self, 'the event')} is set: ${flag(x).on ? 'yes' : 'no'}`,
    nameOf(x.self),
  )
  return flag(x).on
})

for (const m of ['threading', 'asyncio'])
  def(`${m}.Barrier`, (x) => ({
    t: 'barrier',
    n: n(key(x, 0, 'parties', 1)),
    here: 0,
    round: 0,
    act: key(x, 1, 'action'),
    loop: m === 'asyncio' || undefined,
  }))
def(
  'barrier.wait',
  (x) => {
    const g = x.self as Gate,
      name = nameOf(g, 'the barrier')
    sent(x.w, x.t, g)
    if (++g.here === g.n) {
      g.here = 0
      g.round++
      heard(x.w, x.t, g)
      if (g.act !== null) x.call(g.act, [])
      x.say('do', `is the last one at ${name}, so all may go`, name)
      return g.n - 1
    }
    x.t.hold = {
      why: 'gate',
      of: g,
      round: g.round,
      until: until(x, key(x, 0, 'timeout')),
      _turn: ++x.w._tick,
    }
    x.say('wait', `waits at ${name}, ${g.here} of ${g.n} are there`, name)
  },
  waits,
)

// ---- A shelf between threads
for (const m of ['queue', 'asyncio'])
  for (const kind of ['Queue', 'LifoQueue', 'PriorityQueue'] as const)
    def(`${m}.${kind}`, (x): Line => ({
      t: 'queue',
      v: [],
      most: n(key(x, 0, 'maxsize', 0)),
      kind,
      open: 0,
      shut: false,
      loop: m === 'asyncio' || undefined,
    }))
const shelf = (x: Tools) => x.self as Line
const full = (q: Line) => q.most > 0 && q.v.length >= q.most
const putIn = (x: Tools, v: Val) => {
  const q = shelf(x)
  if (q.shut) x.raise('ShutDown')
  if (full(q)) x.raise('Full')
  share(v)
  q.v.push(v)
  q.open++
  if (q.kind === 'PriorityQueue') q.v.sort(T.order)
  sent(x.w, x.t, q)
  x.say('do', `puts ${bit(v)} into ${nameOf(q, 'the queue')}`, nameOf(q))
}
const takeOut = (x: Tools) => {
  const q = shelf(x)
  if (!q.v.length) x.raise(q.shut ? 'ShutDown' : 'Empty')
  const v = q.kind === 'LifoQueue' ? q.v.pop()! : q.v.shift()!
  heard(x.w, x.t, q)
  x.say('do', `takes ${bit(v)} from ${nameOf(q, 'the queue')}`, nameOf(q))
  return v
}
gates['queue.put'] = (x) =>
  shelf(x).shut || !T.truth(key(x, 1, 'block', true)) || timed(x, !full(shelf(x)), key(x, 2, 'timeout'))
gates['queue.get'] = (x) =>
  shelf(x).shut ||
  !T.truth(key(x, 0, 'block', true)) ||
  timed(x, shelf(x).v.length > 0, key(x, 1, 'timeout'))
gates['queue.join'] = (x) => shelf(x).open === 0
def('queue.put', (x) => putIn(x, x.args[0]), waits)
def('queue.get', takeOut, waits)
def('queue.put_nowait', (x) => putIn(x, x.args[0]))
def('queue.get_nowait', takeOut)
def('queue.task_done', (x) => {
  if (!shelf(x).open) x.raise('ValueError', 'task_done() called too many times')
  shelf(x).open--
  sent(x.w, x.t, shelf(x))
  x.say('do', `ticks one off at ${nameOf(x.self, 'the queue')}`, nameOf(x.self))
})
def(
  'queue.join',
  (x) => {
    heard(x.w, x.t, shelf(x))
    x.say('do', `sees that all of ${nameOf(x.self, 'the queue')} is done`, nameOf(x.self))
  },
  waits,
)
def('queue.qsize', (x) => shelf(x).v.length)
def('queue.empty', (x) => {
  const no = !shelf(x).v.length
  x.say(
    'read',
    `asks whether ${nameOf(x.self, 'the queue')} is empty: ${no ? 'yes' : 'no'}`,
    nameOf(x.self),
  )
  return no
})
def('queue.full', (x) => full(shelf(x)))
def('queue.shutdown', (x) => {
  shelf(x).shut = true
  x.say('do', `closes ${nameOf(x.self, 'the queue')}`, nameOf(x.self))
})

// ---- A crew that takes one job after another
def('concurrent.futures.ThreadPoolExecutor', (x) => ({
  t: 'pool',
  most: n(key(x, 0, 'max_workers', 5)),
  jobs: [],
  crew: [],
  shut: false,
  name: text1(x.keys.get('thread_name_prefix') ?? 'worker'),
}))
const crew = (x: Tools) => x.self as Pool
const submit = (x: Tools, fn: Val, args: Val[]): Future => {
  const p = crew(x),
    to: Future = { t: 'future', done: false, value: null, error: null }
  if (p.shut) x.raise('RuntimeError', 'cannot schedule new futures after shutdown')
  args.forEach(share)
  sent(x.w, x.t, to)
  p.jobs.push({ fn, args, to })
  const idle = p.crew.some((id) => x.w.threads[id].hold?.why === 'job')
  if (
    p.crew.length < p.most &&
    (!idle || p.jobs.length > p.crew.filter((id) => x.w.threads[id].hold?.why === 'job').length)
  ) {
    const t = thread(x.w, `${p.name}-${p.crew.length + 1}`, null, [])
    t.state = 'on'
    t.pool = p
    t.hold = { why: 'job', of: p }
    p.crew.push(t.id)
  }
  return to
}
def('pool.submit', (x) => submit(x, x.args[0], x.args.slice(1)), quiet)
def(
  'pool.map',
  (x) => {
    const lists = x.args.slice(1).map(each),
      all = Array.from({ length: Math.min(...lists.map((l) => l.length)) }, (_, i) =>
        submit(
          x,
          x.args[0],
          lists.map((l) => l[i]),
        ),
      )
    return { t: 'todo', id: 'pool.results', of: null, args: all, keys: new Map() }
  },
  quiet,
)
const idle = (x: Tools) =>
  !crew(x).jobs.length &&
  crew(x).crew.every((id) => x.w.threads[id].hold?.why === 'job' || x.w.threads[id].state === 'done')
gates['pool.exit'] = idle
gates['pool.shutdown'] = (x) => !T.truth(key(x, 0, 'wait', true)) || idle(x)
def('pool.enter', (x) => x.self, quiet)
const close = (x: Tools) => {
  const p = crew(x)
  p.shut = true
  for (const id of p.crew) {
    const t = x.w.threads[id]
    if (t.hold?.why === 'job' && !p.jobs.length) {
      t.state = 'done'
      t.hold = null
    }
  }
  x.say('do', 'sees that all jobs are done')
}
def('pool.exit', close)
def('pool.shutdown', close)
const job = (x: Tools) => x.self as Future
gates['future.result'] = gates['future.exception'] = (x) => timed(x, job(x).done, key(x, 0, 'timeout'))
def('future.result', (x) => {
  if (!job(x).done) x.raise('TimeoutError')
  heard(x.w, x.t, job(x))
  x.say(
    'do',
    job(x).error ? 'gets an error instead of a result' : `gets the result: ${bit(job(x).value)}`,
  )
  if (job(x).error) throw new T.Raised(job(x).error!)
  return job(x).value
})
def('future.exception', (x) => job(x).error)
def('future.done', (x) => job(x).done)
const futures = (v: Val) => each(v) as Future[]
gates['concurrent.futures.wait'] = (x) => futures(x.args[0]).every((j) => j.done)
def(
  'concurrent.futures.wait',
  (x) => {
    futures(x.args[0]).forEach((j) => heard(x.w, x.t, j))
    return T.list([T.list([...futures(x.args[0])], 'set'), T.list([], 'set')], 'tuple')
  },
  { loud: true },
)
def('concurrent.futures.as_completed', (x) => ({
  t: 'todo',
  id: 'pool.each',
  of: null,
  args: futures(x.args[0]),
  keys: new Map(),
}))

// ---- One person, many puppets: asyncio
const loopOf = (w: World) => w.threads.filter((t) => t.loop)
def('asyncio.run', (x) => {
  const t = task(x, x.args[0])
  x.t.hold = { why: 'wait', of: t }
})
const task = (x: Tools, coro: Val, name?: Val): Thread => {
  if (!T.isThing(coro) || coro.t !== 'coro')
    return x.raise('TypeError', `a coroutine was expected, got ${T.repr(coro)}`)
  const n = loopOf(x.w).length
  const t = thread(x.w, name ? T.str(name) : `Task-${n + 1}`, coro, [])
  t.loop = true
  t._turn = ++x.w._tick
  start(x.w, t, x.t)
  return t
}
def('asyncio.create_task', (x) => task(x, x.args[0], x.keys.get('name')), quiet)
def('asyncio.current_task', (x) => x.t)
def('asyncio.sleep', (x) => ({
  t: 'todo',
  id: 'nap',
  of: null,
  args: [x.args[0], x.args[1] ?? null],
  keys: new Map(),
}))
def('nap', (x) => {
  const s = n(x.args[0])
  x.t.hold = { why: 'sleep', until: x.w.now + s, _turn: ++x.w._tick }
  if (s) x.say('sleep', `waits for ${T.str(x.args[0])} s`)
  else x.say('sleep', 'lets the others go first')
})
def('asyncio.gather', (x) => {
  const kids = x.args.map((a) => (T.isThing(a) && a.t === 'coro' ? task(x, a) : (a as Thread)))
  return { t: 'todo', id: 'gather', of: null, args: kids, keys: x.keys }
})
const over = (t: Val) => !T.isThing(t) || t.t !== 'thread' || t.state === 'done'
const outcome = (x: Tools, t: Thread) => {
  heard(x.w, x.t, t)
  t.heard = true
  if (t.error) throw new T.Raised(t.error)
  return t.value
}
gates['gather'] = (x) =>
  x.args.every(over) ||
  (!T.truth(x.keys.get('return_exceptions') ?? false) &&
    x.args.some((t) => (t as Thread).error !== null))
def('gather', (x) => {
  const all = x.args as Thread[],
    soft = T.truth(x.keys.get('return_exceptions') ?? false),
    bad = all.find((t) => t.error)
  if (bad && !soft) return outcome(x, bad)
  all.forEach((t) => {
    t.heard = true
    heard(x.w, x.t, t)
  })
  x.say('do', `has all ${all.length} results`)
  return T.list(all.map((t) => (t.error ? t.error : t.value)))
})
gates['thread.await'] = (x) => (x.self as Thread).state === 'done'
def('thread.await', (x) => {
  x.say('do', `has the result of ${(x.self as Thread).name}`)
  return outcome(x, x.self as Thread)
})
const stop = (t: Thread, kind = 'CancelledError') => {
  if (t.state !== 'on') return false
  t.thrown = T.oops(kind)
  return true
}
def('thread.cancel', (x) => {
  x.say('do', `stops ${(x.self as Thread).name}`)
  return stop(x.self as Thread)
})
def('thread.done', (x) => (x.self as Thread).state === 'done', quiet)
def('thread.cancelled', (x) => (x.self as Thread).error?.cls.name === 'CancelledError', quiet)
def('thread.result', (x) => outcome(x, x.self as Thread), quiet)
def('thread.get_name', (x) => (x.self as Thread).name, quiet)
def('asyncio.wait_for', (x) => {
  const v = x.args[0]
  return {
    t: 'todo',
    id: 'patience',
    of: null,
    args: [T.isThing(v) && v.t === 'coro' ? task(x, v) : v, key(x, 1, 'timeout')],
    keys: new Map(),
  }
})
// First it waits for the task. If that takes too long, it stops the task and waits until it’s gone.
gates['patience'] = (x) => timed(x, over(x.args[0]), x.args[1])
def('patience', (x) => {
  const t = x.args[0] as Thread
  if (x.args[2]) x.raise('TimeoutError')
  if (t.state === 'done') return outcome(x, t)
  stop(t)
  t.heard = true
  x.say('do', `has waited long enough for ${t.name}`)
  x.args.splice(1, 2, null, true)
  return again
})
def('asyncio.timeout', (x): Limit => ({ t: 'limit', until: x.w.now + n(x.args[0]) }))
def('limit.enter', (x) => {
  const l = x.self as Limit
  x.t.limits = [...(x.t.limits ?? []), l]
  return l
})
def('limit.exit', (x) => {
  const l = x.self as Limit
  x.t.limits = x.t.limits!.filter((y) => y !== l)
  const e = x.args[0]
  if (l.hit && T.isThing(e ?? null) && (e as T.Obj).cls.name === 'CancelledError')
    x.raise('TimeoutError')
})
def('asyncio.TaskGroup', () => ({ t: 'group', kids: [] }))
const kids = (x: Tools) => (x.self as Group).kids
def('group.enter', (x) => {
  const g = x.self as Group
  g.open = true
  g.by = x.t.id
  return g
})
def(
  'group.create_task',
  (x) => {
    const t = task(x, x.args[0], x.keys.get('name'))
    t.group = x.self as Group
    kids(x).push(t)
    return t
  },
  quiet,
)
gates['group.exit'] = (x) => {
  const g = x.self as Group
  // Something went wrong in between: the tasks of the group are told to stop.
  if (x.args.length && g.open) kids(x).forEach((t) => !t.thrown && stop(t))
  g.open = false
  return kids(x).every(over)
}
def('group.exit', (x) => {
  const g = x.self as Group,
    bad = kids(x)
      .filter((t) => t.error && t.error.cls.name !== 'CancelledError')
      .map((t) => t.error!),
    e = (x.args[0] ?? null) as T.Obj | null
  kids(x).forEach((t) => {
    t.heard = true
    heard(x.w, x.t, t)
  })
  if (e && e.cls.name !== 'CancelledError') bad.push(e)
  if (bad.length) {
    const many = T.oops(
      'ExceptionGroup',
      `unhandled errors in a TaskGroup (${bad.length} sub-exception${bad.length === 1 ? '' : 's'})`,
    )
    many.parts.set('exceptions', T.list(bad, 'tuple'))
    throw new T.Raised(many)
  }
  if (!g.hit) x.say('do', 'sees that the whole group is done')
})
def('asyncio.as_completed', (x) => ({
  t: 'todo',
  id: 'pool.each',
  of: null,
  args: each(x.args[0]).map((v) => (T.isThing(v) && v.t === 'coro' ? task(x, v) : v)),
  keys: new Map(),
}))
def('asyncio.wait', (x) => ({
  t: 'todo',
  id: 'both',
  of: null,
  args: [...each(x.args[0])],
  keys: x.keys,
}))
const first = (x: Tools) => {
  const how = x.keys.get('return_when')
  return how === 'FIRST_COMPLETED' ? x.args.some(over) : x.args.every(over)
}
gates['both'] = first
def('both', (x) => {
  x.args.forEach((t) => over(t) && heard(x.w, x.t, t as Thread))
  return T.list(
    [
      T.list(x.args.filter(over), 'set'),
      T.list(
        x.args.filter((t) => !over(t)),
        'set',
      ),
    ],
    'tuple',
  )
})
