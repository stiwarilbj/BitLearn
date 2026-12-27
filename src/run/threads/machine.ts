import type { Code, Program, Step } from './steps.ts'
import { Wrong, type Ex, type St } from './read.ts'
import * as T from './things.ts'
import type { Cls, Coro, Env, Frame, Hold, List, Lock, Nat, Obj, Thing, Thread, Val } from './things.ts'
import { gates, natives, modules, type Tools } from './natives.ts'

// The machine that runs programs with threads. It moves one thread by one step at a time, and a step ends
// right before the next thing that others could notice: a shared name, a lock, a line of output. Whoever
// calls it decides which thread goes next. That can be dice, the reader, or a search through all orders.
export type Kind =
  'read' | 'write' | 'take' | 'free' | 'wait' | 'say' | 'sleep' | 'start' | 'end' | 'bad' | 'do'
export type Said = { who: number; line: number; kind: Kind; text: string; name?: string }
export type World = {
  program: Program
  vars: Map<string, Val>
  threads: Thread[]
  now: number
  text: string
  // The task that has the event loop to itself at the moment
  busy: number | null
  // The other tasks that could go on, first come, first served
  line: number[]
  dice: number
  // In a search through all orders, a nap may take any time at all.
  loose: boolean
  // Counts finished jobs, so that whoever is done first comes first
  done: number
  // Names of classes whose functions run as one single move
  whole: string[]
  // May a waiting thread wake up without being called?
  jumpy: boolean
  // Does every thread write into a notepad of its own first, as processors do? Then what others see comes
  // later. A processor from Intel or AMD keeps the notes in order (“line”), and others may not (“loose”).
  pads: 'line' | 'loose' | null
  _tick: number
  _said: Said[] | null
  _watch: Watch | null
  // The computer around the program: files, variables, arguments
  host?: Host
}
export type Host = {
  modules: Set<string>
  // Constants such as os.environ and sys.argv
  values: Map<string, Val>
  read: (path: string) => string | undefined
  write: (path: string, text: string) => void
  // What the parts of an assert were worth, and which assert came last
  seen: Map<St, Map<Ex, { v: Val; say: string }>>
  blame: St | null
  // Lines that were reached, by file
  lines?: Map<string, Set<number>>
  member?: (w: World, of: string, id: string) => Val | undefined
  // Anything a tool such as pytest keeps for itself
  desk?: unknown
}
// Who has touched what, and whether anything put the two in order
export type Clash = {
  name: string
  one: [who: number, line: number]
  two: [who: number, line: number]
  write: boolean
}
export type Watch = {
  clashes: Clash[]
  seen: Map<string, { w?: [number, number, number]; r: Map<number, [number, number]> }>
  marks: WeakMap<object, number>
  things: WeakMap<object, number[]>
  next: number
}
export type Wish = {
  loose?: boolean
  seed?: number
  whole?: string[]
  watch?: boolean
  jumpy?: boolean
  pads?: 'line' | 'loose'
  host?: Host
}

const quietSteps = 60000
export function boot(program: Program, wish: Wish = {}): World {
  const w: World = {
    program,
    vars: new Map([['__name__', '__main__']]),
    threads: [],
    now: 0,
    text: '',
    busy: null,
    line: [],
    dice: wish.seed ?? 1,
    loose: wish.loose ?? false,
    done: 0,
    whole: wish.whole ?? [],
    jumpy: wish.jumpy ?? false,
    pads: wish.pads ?? null,
    _tick: 0,
    _said: [],
    _watch: wish.watch
      ? { clashes: [], seen: new Map(), marks: new WeakMap(), things: new WeakMap(), next: 0 }
      : null,
  }
  if (wish.host) w.host = wish.host
  const t = thread(w, 'MainThread', null, [])
  t.state = 'on'
  t.frames.push(frame(program.main, null))
  glide(w, t)
  settle(w)
  return w
}
export const env = (up: Env | null): Env => ({ t: 'env', vars: new Map(), up })
export const frame = (code: Code, up: Env | null): Frame => ({
  code,
  at: 0,
  env: env(up),
  pile: [],
  tries: [],
})
export function thread(
  w: World,
  name: string,
  fn: Val,
  args: Val[],
  keys: [string, Val][] = [],
): Thread {
  const t: Thread = {
    t: 'thread',
    id: w.threads.length,
    name,
    todo: fn === null ? null : { fn, args, keys },
    frames: [],
    state: 'new',
    hold: null,
    loop: false,
    value: null,
    error: null,
  }
  if (w._watch) t._clock = []
  w.threads.push(t)
  return t
}
// Python calls its first thread MainThread and others Thread-2 (sell). Here, the short name is enough.
export const called = (t: Thread) => (t.name === 'MainThread' ? 'main' : t.name.replace(/ \(\w+\)$/, ''))
export const top = (t: Thread) => t.frames[t.frames.length - 1]
const next = (t: Thread): Step => {
  const f = top(t)
  return f.code.body[f.at]
}
// Everything a value holds can now be reached by others, too.
export function share(v: Val) {
  if (!T.isThing(v)) return
  if (v.t === 'list' || v.t === 'set' || v.t === 'deque' || v.t === 'tuple') {
    if (v.shared) return
    v.shared = true
    v.v.forEach(share)
  } else if (v.t === 'dict') {
    if (v.shared) return
    v.shared = true
    v.m.forEach(([, x]) => share(x))
  } else if (v.t === 'obj') {
    if (v.shared) return
    v.shared = true
    v.parts.forEach(share)
  } else if (v.t === 'bound') share(v.self)
}
export function label(v: Val, name: string) {
  if (
    T.isThing(v) &&
    !['fn', 'class', 'module', 'nat', 'real', 'bound', 'env'].includes(v.t) &&
    !name.includes('#')
  ) {
    const x = v as { label?: string }
    x.label ??= name
  }
}
export const nameOf = (v: Val, or = 'it') => (T.isThing(v) && 'label' in v && v.label) || or

// Does this step touch something that others can see?
function loud(w: World, t: Thread): boolean {
  const f = top(t),
    [op, a] = next(t),
    { pile } = f
  const at = (n: number) => pile[pile.length - n],
    open = (v: Val) => T.isThing(v) && 'shared' in v && !!v.shared && v.t !== 'tuple'
  switch (op) {
    case 'get':
    case 'put':
      return w.program.shared.has(a as string)
    case 'own':
    case 'keep': {
      const [id, n] = a as [string, number]
      return w.program.shared.has('^' + id) && (n > 0 || f.code.lent.has(id))
    }
    case 'at':
    case 'delat':
      return open(at(2)) || (T.isThing(at(2)) && (at(2) as Thing).t === 'local')
    case 'setat':
      return open(at(2))
    case 'attr':
      return (
        open(at(1)) &&
        (at(1) as Thing).t === 'obj' &&
        w.program.changing.has(a as string) &&
        !isMethod(at(1) as Obj, a as string)
      )
    case 'setattr':
      return open(at(1)) && (at(1) as Thing).t === 'obj' && w.program.changing.has(a as string)
    case 'next': {
      const it = at(1) as T.Iter
      return (open(it.of) && !it.keys) || (T.isThing(it.of) && it.of.t === 'todo')
    }
    case 'test':
      return (a === 'in' || a === 'not in') && open(at(1))
    case 'call': {
      const [n, keys, star] = a as [number, string[], boolean],
        fn = at(n + keys.length + (star ? 1 : 0) + 1)
      if (!T.isThing(fn) || fn.t !== 'nat') {
        if (T.isThing(fn) && fn.t === 'bound' && T.isThing(fn.self) && fn.self.t === 'obj')
          return w.whole.includes(fn.self.cls.name)
        return false
      }
      if (fn.of) {
        const kind = fn.of.t
        if (kind === 'list' || kind === 'dict' || kind === 'set' || kind === 'deque')
          return !!(fn.of as List).shared
        // A task that hasn’t had its turn yet can’t know what time it will be.
        if (fn.id.startsWith('time.') && t.loop && w.busy !== t.id && !w.loose) return true
        if (kind === 'module') return !!natives[fn.id]?.loud || waitsFor(f, n)
        return natives[fn.id]?.quiet !== true && !('loop' in fn.of && fn.of.loop)
      }
      if (
        /^(len|sum|min|max|sorted|list|tuple|any|all|set|dict)$/.test(fn.id) &&
        n > 0 &&
        open(at(keys.length + n))
      )
        return true
      return !!natives[fn.id]?.loud || waitsFor(f, n)
    }
    case 'enter':
    case 'exit': {
      const v = at(1)
      return T.isThing(v) && (v.t !== 'obj' || w.whole.includes(v.cls.name))
    }
    case 'await':
      return true
    default:
      return false
  }
}
// Does something like list(...) get results that aren’t there yet?
const waitsFor = (f: Frame, n: number) =>
  f.pile.slice(f.pile.length - n).some((v) => T.isThing(v) && v.t === 'todo' && v.id.startsWith('pool.'))
const isMethod = (o: Obj, id: string) => !o.parts.has(id)

// Can this thread do its next step right now?
export function ready(w: World, t: Thread): boolean {
  if (t.state !== 'on' || !can(w, t)) return false
  if (!t.loop || w.busy === t.id) return true
  if (w.busy !== null) return false
  // The first one in line goes next. A nap can end at any time before or after that.
  for (const id of w.line) {
    if (id === t.id) return true
    if (!w.loose || w.threads[id].hold?.why !== 'sleep' || !w.threads[id].hold!.until) return false
  }
  return false
}
// After every step: who can go on without anybody noticing, and who stands in line at the event loop?
export function settle(w: World) {
  for (let again = true; again;) {
    again = false
    for (const t of w.threads)
      if (t.state === 'on' && !t.loop && calm(w, t) && can(w, t)) {
        if (t.hold) wake(w, t)
        else once(w, t)
        glide(w, t)
        again = true
      }
  }
  if (!w.threads.some((t) => t.loop)) return
  const b = w.busy === null ? null : w.threads[w.busy]
  // The loop is free as soon as the task that has it waits for something.
  if (b && !(b.state === 'on' && ((!b.hold && can(w, b)) || rude(b)))) {
    w.busy = null
    b._turn = ++w._tick
  }
  const on = w.threads.filter(
    (t) => t.loop && t.state === 'on' && t.id !== w.busy && (can(w, t) || (!t.hold && rude(t))),
  )
  w.line = w.line.filter((id) => on.some((t) => t.id === id))
  on.filter((t) => !w.line.includes(t.id))
    .sort((a, c) => when(w, a) - when(w, c) || (a._turn ?? 0) - (c._turn ?? 0))
    .forEach((t) => w.line.push(t.id))
  // Whoever is first and has to wait without “await” keeps everybody else from having a turn.
  if (w.busy === null && w.line.length && !can(w, w.threads[w.line[0]])) w.busy = w.line.shift()!
}
// Waits the way a thread does, without “await”: nobody else on the loop gets a turn.
function rude(t: Thread): boolean {
  const h = t.hold,
    own = (v: Val) => T.isThing(v) && 'loop' in v && !!v.loop
  if (h) return !!h.hard || ((h.why === 'cue' || h.why === 'gate') && !own(h.of as Val))
  if (t.thrown || !t.frames.length || t.late) return false
  const f = top(t),
    [op] = next(t),
    v = f.pile[f.pile.length - 1]
  if (op === 'call') return true
  return op === 'enter' && T.isThing(v) && /^(lock|cond|sem)/.test(v.t) && !own(v)
}
const when = (w: World, t: Thread) => (w.loose ? 0 : (t.hold?.until ?? w.now))
// Waiting for something that stays true once it’s true: nobody can tell when exactly it goes on.
function calm(w: World, t: Thread): boolean {
  if (t.hold) return t.hold.why === 'gate' || t.hold.why === 'wait'
  if (t.thrown || !t.frames.length || t.late) return false
  const f = top(t),
    [op, a] = next(t)
  if (op === 'exit') {
    const v = f.pile[f.pile.length - 1]
    return T.isThing(v) && v.t === 'pool'
  }
  if (op !== 'call') return false
  const [n, keys, star] = a as [number, string[], boolean],
    fn = f.pile[f.pile.length - 1 - n - keys.length - (star ? 1 : 0)]
  return T.isThing(fn) && fn.t === 'nat' && /^(thread\.join|future\.result|pool\.shutdown)$/.test(fn.id)
}
function can(w: World, t: Thread): boolean {
  if (t.flush) return note(w, t) >= 0
  if (t.thrown) return true
  const h = t.hold
  if (h) return awake(w, t, h)
  if (!t.frames.length) return !!t.pool
  if (t.late) return true
  const f = top(t),
    [op, a] = next(t),
    at = (n: number) => f.pile[f.pile.length - n]
  if (op === 'enter') return gate(w, t, 'enter', at(1), [], new Map())
  if (op === 'exit') return gate(w, t, 'exit', at(1), a ? [at(2)] : [], new Map())
  if (op === 'next') {
    const it = at(1) as T.Iter
    return !T.isThing(it.of) || it.of.t !== 'todo' || arrived(it.of, it.i)
  }
  if (op === 'await') {
    const v = at(1)
    if (!T.isThing(v)) return true
    if (v.t === 'todo')
      return gates[v.id] === undefined || gates[v.id](tools(w, t, v.of, v.args, v.keys, 0))
    return gate(w, t, 'await', v, [], new Map())
  }
  if (op === 'call') {
    const { fn, args, keys } = parts(f, a as [number, string[], boolean])
    if (T.isThing(fn) && fn.t === 'nat' && fn.of && gates[fn.id] && !('loop' in fn.of && fn.of.loop))
      return gates[fn.id](tools(w, t, fn.of, args, keys, 0))
    for (const v of args)
      if (T.isThing(v) && v.t === 'todo' && v.id.startsWith('pool.'))
        return (v.args as T.Future[]).every((j) => j.done)
  }
  return true
}
// Is the next result of a crew there? pool.map keeps the order, as_completed doesn’t.
const arrived = (l: T.Todo, i: number) => {
  const all = l.args as (T.Future | Thread)[],
    done = (j: T.Future | Thread) => (j.t === 'future' ? j.done : j.state === 'done')
  return (
    i >= all.length ||
    (l.id === 'pool.results' ? done(all[i]) : all.some((j) => done(j) && !l.seen?.includes(j)))
  )
}
const gate = (w: World, t: Thread, what: string, v: Val, args: Val[], keys: Map<string, Val>) => {
  const id = T.isThing(v) ? v.t + '.' + what : ''
  return !gates[id] || gates[id](tools(w, t, v as Thing, args, keys, 0))
}
function awake(w: World, t: Thread, h: Hold): boolean {
  if (h.why === 'sleep') return w.loose || w.now >= h.until! - 1e-9
  if (h.why === 'gate') return (h.of as T.Gate).round !== h.round || !!t.late
  if (h.why === 'cue') return (h.told || w.jumpy || !!t.late) && (h.of as T.Cond).lock.by === null
  if (h.why === 'wait')
    return h.told
      ? !w.threads.some((k) => k.loop && k.state === 'on')
      : (h.of as Thread).state === 'done'
  if (h.why === 'job') return (h.of as T.Pool).jobs.length > 0 || (h.of as T.Pool).shut
  return true
}
// Until when somebody waits at the most
export const alarm = (t: Thread): number | null => {
  if (t.state !== 'on' || t.thrown) return null
  const all = (t.limits ?? []).filter((l) => !l.hit).map((l) => l.until),
    own = t.hold ? t.hold.until : t.due
  if (own !== undefined) all.push(own)
  return all.length ? Math.min(...all) : null
}

// An alarm that has already rung doesn’t help when somebody else keeps the event loop.
export const rung = (w: World, t: Thread) =>
  !!t.late || (t.hold?.why === 'sleep' && alarm(t) === t.hold.until && awake(w, t, t.hold))

function parts(f: Frame, [n, names, star]: [number, string[], boolean]) {
  const all = f.pile.slice(f.pile.length - n - names.length - (star ? 1 : 0)),
    keys = new Map(names.map((k, i) => [k, all[all.length - names.length + i]]))
  const args = all.slice(0, n)
  if (star) args.push(...each(all[n]))
  return { fn: f.pile[f.pile.length - all.length - 1], args, keys, size: all.length + 1 }
}
export function each(v: Val): Val[] {
  if (typeof v === 'string') return [...v]
  if (T.isThing(v)) {
    if (v.t === 'list' || v.t === 'tuple' || v.t === 'set' || v.t === 'deque') return v.v
    if (v.t === 'dict') return [...v.m.values()].map(([k]) => k)
    if (v.t === 'range') return Array.from({ length: T.spanSize(v) }, (_, i) => v.from + i * v.by)
    if (v.t === 'iter') return each(v.of).slice(v.i)
    if (v.t === 'todo' && v.id === 'pool.results')
      return (v.args as T.Future[]).map((j) => {
        if (j.error) throw new T.Raised(j.error)
        return j.value
      })
    if (v.t === 'todo' && v.id === 'pool.each') return v.args
  }
  return T.raise('TypeError', `'${T.typeName(v)}' object is not iterable`)
}
export function tools(
  w: World,
  t: Thread,
  self: Thing | null,
  args: Val[],
  keys: Map<string, Val>,
  line: number,
): Tools {
  return {
    w,
    t,
    self,
    args,
    keys,
    line,
    say: (kind, text, name) => said(w, t, line, kind, text, name),
    call: (fn, list) => now(w, t, fn, list),
    raise: T.raise,
  }
}
export function said(w: World, t: Thread, line: number, kind: Kind, text: string, name?: string) {
  // As long as nobody else is there, only what it prints is worth telling.
  if (w.threads.length > 1 || kind === 'say') w._said?.push({ who: t.id, line, kind, text, name })
}
// Calls a function and waits for its result, without a chance for others to cut in. The machine needs
// that for small helpers such as the key of a sort.
function now(w: World, t: Thread, fn: Val, args: Val[]): Val {
  const deep = t.frames.length,
    mute = w._said,
    { floor } = t
  w._said = null
  t.floor = deep
  const got = enter(w, t, fn, args, new Map(), 0)
  let n = 0
  try {
    while (t.frames.length > deep) {
      if (++n > quietSteps) throw new Wrong('This function doesn’t come to an end.', 0)
      once(w, t)
    }
  } finally {
    w._said = mute
    t.floor = floor
  }
  return got === later ? top(t).pile.pop()! : got
}
const later = Symbol('later')
// What a wait returns if it isn’t over yet: ask again later.
export const again = { t: 'env', vars: new Map(), up: null } as Env

// Calls something. If it’s a function of the program, its frame goes on top, and the result comes later.
function enter(
  w: World,
  t: Thread,
  fn: Val,
  args: Val[],
  keys: Map<string, Val>,
  line: number,
): Val | typeof later {
  if (!T.isThing(fn)) return T.raise('TypeError', `'${T.typeName(fn)}' object is not callable`)
  if (fn.t === 'bound') return enter(w, t, fn.fn, [fn.self, ...args], keys, line)
  if (fn.t === 'nat') {
    const n = natives[fn.id]
    if (!n) throw new Wrong(`This small Python doesn’t know “${fn.id.split('.').at(-1)}”.`, line)
    if (fn.of && 'loop' in fn.of && fn.of.loop && n.waits)
      return { t: 'todo', id: fn.id, of: fn.of, args, keys }
    return n.run(tools(w, t, fn.of ?? null, args, keys, line)) ?? null
  }
  if (fn.t === 'class') {
    const o: Obj = { t: 'obj', cls: fn, parts: new Map() }
    if (T.isKind(fn, T.errors.get('BaseException')!)) o.parts.set('args', T.list(args, 'tuple'))
    const init = part(fn, '__init__')
    if (!init) {
      if (args.length && !o.parts.has('args')) T.raise('TypeError', `${fn.name}() takes no arguments`)
      return o
    }
    const f = bind(init as T.Fn, [o, ...args], keys)
    f.made = o
    t.frames.push(f)
    return later
  }
  if (fn.t !== 'fn') return T.raise('TypeError', `'${T.typeName(fn)}' object is not callable`)
  const f = bind(fn, args, keys)
  if (fn.code.later) return { t: 'coro', frame: f, name: fn.code.name }
  if (t.frames.length > 200) T.raise('RuntimeError', 'maximum recursion depth exceeded')
  t.frames.push(f)
  return later
}
function bind(fn: T.Fn, args: Val[], keys: Map<string, Val>): Frame {
  const f = frame(fn.code, fn.env),
    { vars } = f.env,
    who = fn.code.name + '()'
  let i = 0
  for (const a of fn.code.args) {
    if (a.star) {
      vars.set(a.id, T.list(args.slice(i), 'tuple'))
      i = args.length
    } else if (i < args.length) vars.set(a.id, args[i++])
    else if (keys.has(a.id)) vars.set(a.id, keys.get(a.id)!)
    else {
      const spare = fn.code.spare.indexOf(a.id)
      if (spare < 0) T.raise('TypeError', `${who} missing 1 required positional argument: '${a.id}'`)
      vars.set(a.id, fn.spare[spare])
    }
    if (!a.star) label(vars.get(a.id)!, a.id)
  }
  if (i < args.length)
    T.raise(
      'TypeError',
      `${who} takes ${fn.code.args.length} positional argument${fn.code.args.length === 1 ? '' : 's'} but ${args.length} ${args.length === 1 ? 'was' : 'were'} given`,
    )
  for (const k of keys.keys())
    if (!fn.code.args.some((a) => a.id === k))
      T.raise('TypeError', `${who} got an unexpected keyword argument '${k}'`)
  return f
}
export const part = (c: Cls | null, id: string): Val | undefined => {
  for (; c; c = c.base) if (c.parts.has(id)) return c.parts.get(id)
}
export function start(w: World, t: Thread, by?: Thread) {
  const { fn, args, keys } = t.todo!
  t.state = 'on'
  t.todo = null
  if (by && w._watch) join(t, by._clock!)
  if (T.isThing(fn) && fn.t === 'coro') {
    t.frames.push(fn.frame!)
    fn.frame = null
  } else {
    const got = enter(w, t, fn, args, new Map(keys), 0)
    if (got !== later) {
      t.value = got as Val
      return finish(w, t)
    }
  }
  glide(w, t)
}
function finish(w: World, t: Thread) {
  if (t.pool) {
    const job = t.job
    if (job) {
      job.done = true
      job.value = t.value
      job.error = t.error
      job.last = w.threads.length + ++w.done
      sent(w, t, job)
    }
    t.job = null
    t.value = null
    t.error = null
    t.hold = { why: 'job', of: t.pool }
    return
  }
  t.state = 'done'
  t.frames = []
  t.last = ++w.done
  if (w._watch) sent(w, t, t)
  if (w.busy === t.id) w.busy = null
  const g = t.group
  if (g && t.error && t.error.cls.name !== 'CancelledError') {
    // One of a group fails: the others stop, and so does whoever opened it.
    const all = g.open ? [...g.kids, w.threads[g.by!]] : g.kids
    all.forEach((k) => {
      if (k.state === 'on' && !k.thrown) k.thrown = T.oops('CancelledError')
    })
    if (g.open) g.hit = true
  }
}

// Runs up to the next step that others could notice.
function glide(w: World, t: Thread) {
  let n = 0
  while (t.state === 'on' && !t.hold && t.frames.length && !loud(w, t)) {
    if (++n > quietSteps)
      throw new Wrong(
        'This program goes around in circles and never does anything others could see.',
        next(t)[2],
      )
    once(w, t)
  }
}
// One move of one thread
export function step(w: World, t: Thread) {
  if (t.flush) {
    const { pad } = w.threads[t.flush.of],
      [[id, v]] = pad!.splice(note(w, t), 1)
    w.vars.set(id, v)
    said(w, t, 0, 'write', `${id} = ${short(v)} reaches the table`, id)
    settle(w)
    return
  }
  if (t.loop) {
    w.busy = t.id
    w.line = w.line.filter((id) => id !== t.id)
  }
  if (t.hold || t.thrown) wake(w, t)
  else once(w, t)
  glide(w, t)
  settle(w)
}
// Which note goes to the table next? Notes about the same name always stay in order.
const note = (w: World, t: Thread) => {
  const { of, id } = t.flush!
  return (w.threads[of].pad ?? []).findIndex((n) => id === undefined || n[0] === id)
}
// Everything on the notepad goes to the table at once: at a fence, and whenever a lock is given back.
export function drain(w: World, t: Thread) {
  t.pad?.splice(0).forEach(([id, v]) => w.vars.set(id, v))
}
function jot(w: World, t: Thread, id: string, v: Val) {
  t.pad ??= []
  t.pad.push([id, v])
  const own = w.pads === 'loose' ? id : undefined
  if (w.threads.some((f) => f.flush?.of === t.id && f.flush.id === own)) return
  const f = thread(w, `${called(t)}’s notepad`, null, [])
  f.state = 'on'
  f.daemon = true
  f.flush = { of: t.id, id: own }
}
// Nobody can move, but somebody waits for a certain time: the clock jumps ahead.
export function advance(w: World): boolean {
  const due = w.threads
    .filter((t) => !rung(w, t))
    .map(alarm)
    .filter((n): n is number => n !== null)
  if (!due.length) return false
  w.now = Math.max(w.now, Math.min(...due))
  for (const t of w.threads) {
    const a = alarm(t)
    if (a !== null && a <= w.now + 1e-9) ring(t)
  }
  settle(w)
  return true
}
export function ring(t: Thread) {
  const limit = t.limits?.find((l) => l.until === alarm(t))
  if (limit && !(t.hold ? t.hold.until === limit.until : t.due === limit.until)) {
    limit.hit = true
    t.thrown = T.oops('CancelledError')
  } else if (t.hold?.why !== 'sleep') t.late = true
}
// Is there nobody left whom the program would wait for?
export const over = (w: World) =>
  w.threads.every((t) => t.state !== 'on' || t.daemon || (t.pool && t.hold?.why === 'job'))
export const stuck = (w: World) =>
  w.threads.filter((t) => t.state === 'on' && !t.daemon && !(t.pool && t.hold?.why === 'job'))
function wake(w: World, t: Thread) {
  const h = t.hold,
    line = t.frames.length ? next(t)[2] : 0
  t.hold = null
  const { late } = t
  t.late = undefined
  if (t.thrown) {
    const e = t.thrown
    t.thrown = null
    t.due = undefined
    // Whoever waited for a cue gets the lock back first.
    if (h?.why === 'cue') {
      ;(h.of as T.Cond).line = (h.of as T.Cond).line.filter((i) => i !== t.id)
      ;(h.of as T.Cond).lock.by = t.id
    }
    return fall(w, t, e, line)
  }
  if (!h) return
  const push = (v: Val) => top(t).pile.push(v)
  if (h.why === 'sleep') {
    said(w, t, line, 'do', 'wakes up')
    push(null)
  } else if (h.why === 'gate') {
    const g = h.of as T.Gate
    if (g.round === h.round) {
      fall(w, t, T.oops('BrokenBarrierError'), line)
      return
    }
    heard(w, t, g)
    said(w, t, line, 'do', `passes ${nameOf(g, 'the barrier')}`)
    push(0)
  } else if (h.why === 'cue') {
    const c = h.of as T.Cond
    c.line = c.line.filter((i) => i !== t.id)
    c.lock.by = t.id
    c.lock.deep = h.round ?? 1
    heard(w, t, c.lock)
    if (h.test !== undefined && !late && !T.truth(now(w, t, h.test, []))) {
      said(w, t, line, 'wait', `looks, and waits again`)
      c.lock.by = null
      c.lock.deep = 0
      sent(w, t, c.lock)
      c.line.push(t.id)
      t.hold = { ...h, told: false }
      return
    }
    said(
      w,
      t,
      line,
      'take',
      `${h.told ? 'hears the call' : late ? 'gives up waiting' : 'wakes up for no reason'} and takes ${lockName(c)}`,
    )
    push(!late || h.told === true)
  } else if (h.why === 'wait') {
    const kid = h.of as Thread
    if (!h.told) {
      // The main task is done. The others are told to stop.
      w.threads.forEach((k) => {
        if (k.loop && k.state === 'on') k.thrown = T.oops('CancelledError')
      })
      t.hold = { ...h, told: true }
      return
    }
    heard(w, t, kid)
    kid.heard = true
    if (kid.error) return fall(w, t, kid.error, line)
    push(kid.value)
  } else if (h.why === 'job') {
    const p = h.of as T.Pool,
      job = p.jobs.shift()
    if (!job) {
      t.pool = undefined
      return finish(w, t)
    }
    heard(w, t, job.to)
    t.job = job.to
    said(w, t, 0, 'do', 'takes the next job')
    try {
      const got = enter(w, t, job.fn, job.args, new Map(), 0)
      if (got !== later) {
        t.value = got as Val
        finish(w, t)
      }
    } catch (e) {
      if (!(e instanceof T.Raised)) throw e
      t.error = e.what
      finish(w, t)
    }
  }
}
export const lockName = (c: T.Cond) => nameOf(c, nameOf(c.lock, 'the lock'))

// Clocks for the search for races: each thread knows how far it has heard of the others.
const join = (t: Thread, c: number[]) => {
  c.forEach((n, i) => (t._clock![i] = Math.max(t._clock![i] ?? 0, n ?? 0)))
}
export function sent(w: World, t: Thread, x: object) {
  drain(w, t)
  if (!w._watch) return
  const old = w._watch.things.get(x) ?? [],
    c = t._clock!
  c[t.id] ??= 1
  w._watch.things.set(
    x,
    Array.from({ length: Math.max(old.length, c.length) }, (_, i) => Math.max(old[i] ?? 0, c[i] ?? 0)),
  )
  c[t.id]++
}
export function heard(w: World, t: Thread, x: object) {
  const c = w._watch?.things.get(x)
  if (c) join(t, c)
}
function touch(
  w: World,
  t: Thread,
  of: object | null,
  part: string,
  name: string,
  write: boolean,
  line: number,
) {
  const g = w._watch
  if (!g) return
  let id = 0
  if (of) {
    if (!g.marks.has(of)) g.marks.set(of, ++g.next)
    id = g.marks.get(of)!
  }
  const key = id + ' ' + part,
    was = g.seen.get(key) ?? { r: new Map<number, [number, number]>() }
  g.seen.set(key, was)
  const c = t._clock!
  c[t.id] ??= 1
  const clash = (who: number, when: number, at: number, wrote: boolean) => {
    if (who === t.id || when <= (c[who] ?? 0)) return
    if (
      !g.clashes.some(
        (x) => x.name === name && x.one[1] === at && x.two[1] === line && x.write === (write && wrote),
      )
    )
      g.clashes.push({ name, one: [who, at], two: [t.id, line], write: write && wrote })
  }
  if (was.w) clash(was.w[0], was.w[1], was.w[2], true)
  if (write) {
    was.r.forEach(([when, at], who) => clash(who, when, at, false))
    was.w = [t.id, c[t.id], line]
    was.r = new Map()
  } else was.r.set(t.id, [c[t.id], line])
}

// Unwinds to whoever catches this error.
function fall(w: World, t: Thread, e: Obj, line: number) {
  // An error that's caught and passed on in the same function keeps the way it came.
  let back = !e.half && !!e.trail && e.last === top(t)
  if (!back && !e.half) e.trail = []
  e.half = false
  while (t.frames.length) {
    // A function that runs inside of a single step, such as __exit__, hands its error to that step.
    if (t.frames.length === t.floor) {
      e.half = true
      throw new T.Raised(e)
    }
    const f = top(t),
      c = f.tries.pop()
    if (back) back = false
    else if (w.host) {
      const [op, , at, cols] = f.code.body[Math.max(0, f.at - 1)]
      e.trail!.push({
        file: f.code.file,
        fn: f.code.name,
        line: at,
        cols,
        op,
        args: f.code.args.map((a) => [a.id, T.repr(f.env.vars.get(a.id) ?? null)]),
      })
    }
    if (c) {
      e.last = f
      f.pile.length = c.deep
      f.pile.push(e)
      f.at = c.to
      return
    }
    if (!e.parts.has('__line')) e.parts.set('__line', f.code.body[f.at]?.[2] ?? line)
    t.frames.pop()
    if (f.then) break
  }
  t.error = e
  if (!t.pool) said(w, t, (e.parts.get('__line') as number) ?? line, 'bad', `stops with ${describe(e)}`)
  finish(w, t)
}
export const describe = (e: Obj) => {
  const s = T.str(e)
  return e.cls.name + (s ? ': ' + s : '')
}
// One step of one thread, whatever it is
function once(w: World, t: Thread) {
  const f = top(t),
    [op, a, line] = f.code.body[f.at]
  try {
    act(w, t, f, op, a, line)
  } catch (e) {
    if (e instanceof T.Raised) fall(w, t, e.what, line)
    else {
      if (e instanceof Wrong && !e.line) e.line = line
      throw e
    }
  }
}
const short = (v: Val) => {
  const s = T.repr(v)
  return s.length > 28 ? s.slice(0, 26) + '…' : s
}
function act(w: World, t: Thread, f: Frame, op: string, a: unknown, line: number) {
  const { pile } = f,
    pop = () => pile.pop()!
  f.at++
  if (w.host?.lines) {
    if (!w.host.lines.has(f.code.file)) w.host.lines.set(f.code.file, new Set())
    w.host.lines.get(f.code.file)!.add(line)
  }
  switch (op) {
    case 'push':
      pile.push(a as Val)
      return
    case 'drop':
      pile.pop()
      return
    case 'dup':
      pile.push(pile[pile.length - 1])
      return
    case 'dup2':
      pile.push(pile[pile.length - 2], pile[pile.length - 1])
      return
    case 'swap': {
      const x = pop(),
        y = pop()
      pile.push(x, y)
      return
    }
    case 'under': {
      // of, key, value becomes value, of, key
      const v = pop(),
        k = pop(),
        o = pop()
      pile.push(v, o, k)
      return
    }
    case 'get': {
      const id = a as string
      // Your own notes come first: you always see what you’ve written yourself.
      let v = t.pad?.findLast((n) => n[0] === id)?.[1] ?? w.vars.get(id)
      if (v === undefined) {
        const name = id.slice(id.indexOf('::') + 1 && id.indexOf('::') + 2)
        v =
          T.errors.get(name) ??
          (natives[name] && !name.includes('.') ? { t: 'nat', id: name } : undefined)
        if (name === 'open' && v === undefined && w.host)
          throw new Wrong('This small Python doesn’t know “open”. Path("name").read_text() works.', line)
        if (v === undefined) T.raise('NameError', `name '${name}' is not defined`)
      }
      if (w.program.shared.has(id)) {
        touch(w, t, null, id, id, false, line)
        said(w, t, line, 'read', `reads ${id}: ${short(v!)}`, id)
      }
      pile.push(v!)
      return
    }
    case 'put': {
      const id = a as string,
        v = pop()
      if (w.program.shared.has(id)) {
        touch(w, t, null, id, id, true, line)
        said(w, t, line, 'write', `${id} = ${short(v)}`, id)
      }
      if (w.program.inside.has(id)) share(v)
      label(v, id)
      if (w.pads && t.id && w.program.shared.has(id)) jot(w, t, id, v)
      else w.vars.set(id, v)
      return
    }
    case 'own': {
      const [id, n] = a as [string, number]
      let e: Env = f.env
      for (let i = 0; i < n; i++) e = e.up!
      const v = e.vars.get(id)
      if (v === undefined)
        T.raise(
          'NameError',
          `cannot access local variable '${id}' where it is not associated with a value`,
        )
      if (w.program.shared.has('^' + id) && (n || f.code.lent.has(id))) {
        touch(w, t, e, id, id, false, line)
        said(w, t, line, 'read', `reads ${id}: ${short(v!)}`, id)
      }
      pile.push(v!)
      return
    }
    case 'keep': {
      const [id, n] = a as [string, number]
      let e: Env = f.env
      for (let i = 0; i < n; i++) e = e.up!
      const v = pop()
      if (w.program.shared.has('^' + id) && (n || f.code.lent.has(id))) {
        touch(w, t, e, id, id, true, line)
        said(w, t, line, 'write', `${id} = ${short(v)}`, id)
      }
      if (f.code.lent.has(id) || n) share(v)
      label(v, id)
      e.vars.set(id, v)
      return
    }
    case 'math':
      pile.push(math(a as string, pop(), pop()))
      return
    case 'sign': {
      const v = pop()
      if (a === 'not') pile.push(!T.truth(v))
      else {
        const n = T.num(v)
        if (n === null) T.raise('TypeError', `bad operand type for unary ${a}: '${T.typeName(v)}'`)
        const x = a === '-' ? -n! : a === '~' ? ~n! : n!
        pile.push(T.isThing(v) ? T.real(x) : x + 0)
      }
      return
    }
    case 'test': {
      const b = pop(),
        x = pop()
      if ((a === 'in' || a === 'not in') && T.isThing(b) && 'shared' in b && b.shared) {
        touch(w, t, b, '*', nameOf(b), false, line)
        said(w, t, line, 'read', `looks for ${short(x)} in ${nameOf(b)}`, nameOf(b))
      }
      pile.push(test(a as string, x, b))
      return
    }
    case 'and':
    case 'or':
      if (T.truth(pile[pile.length - 1]) === (op === 'or')) f.at = a as number
      else pile.pop()
      return
    case 'unless':
      if (!T.truth(pop())) f.at = a as number
      return
    case 'if':
      if (T.truth(pop())) f.at = a as number
      return
    case 'jump':
      f.at = a as number
      return
    case 'make': {
      const [kind, n, stars] = a as [string, number, boolean[] | null]
      if (kind === 'dict') {
        const all = pile.splice(pile.length - n * 2),
          m = new Map<string, [Val, Val]>()
        for (let i = 0; i < all.length; i += 2) m.set(T.keyOf(all[i]), [all[i], all[i + 1]])
        pile.push({ t: 'dict', m })
        return
      }
      let all = pile.splice(pile.length - n)
      if (stars) all = all.flatMap((v, i) => (stars[i] ? each(v) : [v]))
      if (kind === 'set') all = unique(all)
      pile.push(kind === 'slice' ? { t: 'slice', v: all } : T.list(all, kind as List['t']))
      return
    }
    case 'add': {
      if (a === 'dict') {
        const v = pop(),
          k = pop()
        ;(pop() as T.Dict).m.set(T.keyOf(k), [k, v])
      } else {
        const v = pop(),
          l = pop() as List
        if (a !== 'set' || !l.v.some((x) => T.same(x, v))) l.v.push(v)
      }
      return
    }
    case 'join': {
      const all = pile.splice(pile.length - (a as number))
      pile.push(all.join(''))
      return
    }
    case 'format': {
      const [how, repr] = a as [string, boolean]
      pile.push(repr ? T.format(T.repr(pop()), how) : T.format(text(w, t, pop()), how))
      return
    }
    case 'iter': {
      const v = pop()
      if (T.isThing(v) && v.t === 'iter') pile.push(v)
      else if (T.isThing(v) && (v.t === 'list' || v.t === 'range' || v.t === 'tuple' || v.t === 'todo'))
        pile.push({ t: 'iter', of: v, i: 0 })
      else pile.push({ t: 'iter', of: v, i: 0, keys: [...each(v)] })
      return
    }
    case 'next': {
      const it = pile[pile.length - 1] as T.Iter
      if (it.keys) {
        if (it.i >= it.keys.length) {
          pile.pop()
          f.at = a as number
        } else pile.push(it.keys[it.i++])
        return
      }
      if (T.isThing(it.of) && it.of.t === 'todo') {
        const l = it.of,
          all = l.args as (T.Future | Thread)[]
        if (it.i++ >= all.length) {
          pile.pop()
          f.at = a as number
          return
        }
        if (l.id === 'pool.results') {
          const j = all[it.i - 1] as T.Future
          heard(w, t, j)
          said(w, t, line, 'do', `gets result ${it.i} of ${all.length}`)
          if (j.error) throw new T.Raised(j.error)
          pile.push(j.value)
        } else {
          l.seen ??= []
          const got = all
            .filter((j) => (j.t === 'future' ? j.done : j.state === 'done') && !l.seen!.includes(j))
            .sort((x, y) => (x.last ?? 0) - (y.last ?? 0))[0]
          l.seen.push(got)
          said(w, t, line, 'do', `gets the one that’s done as number ${it.i}`)
          pile.push(got)
        }
        return
      }
      const r = it.of as List | T.Span,
        n = r.t === 'range' ? T.spanSize(r) : r.v.length
      const open = r.t !== 'range' && r.shared && r.t !== 'tuple'
      if (open) touch(w, t, r, '*', nameOf(r), false, line)
      if (it.i >= n) {
        if (open) said(w, t, line, 'read', `reaches the end of ${nameOf(r)}`, nameOf(r))
        pile.pop()
        f.at = a as number
        return
      }
      const v = r.t === 'range' ? r.from + it.i * r.by : r.v[it.i]
      if (open) said(w, t, line, 'read', `reads ${nameOf(r)}[${it.i}]: ${short(v)}`, nameOf(r))
      it.i++
      pile.push(v)
      return
    }
    case 'split': {
      const [n, star] = a as [number, number],
        all = [...each(pop())]
      if (star >= 0) {
        if (all.length < n - 1)
          T.raise(
            'ValueError',
            `not enough values to unpack (expected at least ${n - 1}, got ${all.length})`,
          )
        all.splice(star, all.length - n + 1, T.list(all.slice(star, star + all.length - n + 1)))
      } else if (all.length > n) T.raise('ValueError', `too many values to unpack (expected ${n})`)
      else if (all.length < n)
        T.raise('ValueError', `not enough values to unpack (expected ${n}, got ${all.length})`)
      pile.push(...all.reverse())
      return
    }
    case 'at':
    case 'delat': {
      const k = pop(),
        o = pop()
      const open = T.isThing(o) && 'shared' in o && o.shared
      if (open)
        touch(
          w,
          t,
          o as object,
          T.isThing(k) ? '*' : T.keyOf(k),
          `${nameOf(o)}[${short(k)}]`,
          op === 'delat',
          line,
        )
      if (op === 'delat') {
        if (T.isThing(o) && o.t === 'dict') {
          if (!o.m.delete(T.keyOf(k))) T.raise('KeyError', k)
        } else if (T.isThing(o) && o.t === 'list') o.v.splice(place(o, k), 1)
        else T.raise('TypeError', `'${T.typeName(o)}' object doesn't support item deletion`)
        if (open) said(w, t, line, 'write', `removes ${nameOf(o)}[${short(k)}]`, nameOf(o))
        return
      }
      const v = look(w, t, o, k)
      if (open)
        said(
          w,
          t,
          line,
          'read',
          `reads ${nameOf(o)}[${T.isThing(k) && k.t === 'slice' ? ':' : short(k)}]: ${short(v)}`,
          nameOf(o),
        )
      if (T.isThing(v)) label(v, `${nameOf(o)}[${short(k)}]`)
      pile.push(v)
      return
    }
    case 'setat': {
      const k = pop(),
        o = pop(),
        v = pop()
      if (T.isThing(o) && 'shared' in o && o.shared) {
        touch(w, t, o, T.keyOf(k), `${nameOf(o)}[${short(k)}]`, true, line)
        said(w, t, line, 'write', `${nameOf(o)}[${short(k)}] = ${short(v)}`, nameOf(o))
        share(v)
      }
      if (T.isThing(o) && o.t === 'dict') o.m.set(T.keyOf(k), [k, v])
      else if (T.isThing(o) && (o.t === 'list' || o.t === 'deque')) o.v[place(o, k)] = v
      else T.raise('TypeError', `'${T.typeName(o)}' object does not support item assignment`)
      return
    }
    case 'attr': {
      const o = pop(),
        id = a as string,
        v = member(w, t, o, id)
      if (T.isThing(o) && o.t === 'obj' && o.shared && w.program.changing.has(id) && o.parts.has(id)) {
        touch(w, t, o, id, `${nameOf(o)}.${id}`, false, line)
        said(
          w,
          t,
          line,
          'read',
          `reads ${nameOf(o) === 'self' ? '' : nameOf(o) + '.'}${id}: ${short(v)}`,
          id,
        )
      }
      pile.push(v)
      return
    }
    case 'setattr': {
      const o = pop(),
        v = pop(),
        id = a as string
      if (T.isThing(o) && o.t === 'obj') {
        if (o.shared) {
          if (w.program.changing.has(id)) {
            touch(w, t, o, id, `${nameOf(o)}.${id}`, true, line)
            said(
              w,
              t,
              line,
              'write',
              `${nameOf(o) === 'self' ? '' : nameOf(o) + '.'}${id} = ${short(v)}`,
              id,
            )
          }
          share(v)
        }
        o.parts.set(id, v)
        label(v, id)
      } else if (T.isThing(o) && o.t === 'module' && o.own) w.vars.set(o.name + '::' + id, v)
      else if (T.isThing(o) && o.t === 'local') {
        if (!o.by.has(t.id)) o.by.set(t.id, new Map())
        o.by.get(t.id)!.set(id, v)
      } else if (T.isThing(o) && o.t === 'thread' && (id === 'name' || id === 'daemon')) {
        if (id === 'name') o.name = T.str(v)
        else o.daemon = T.truth(v)
      } else if (T.isThing(o) && o.t === 'class') o.parts.set(id, v)
      else T.raise('AttributeError', `'${T.typeName(o)}' object has no attribute '${id}'`)
      return
    }
    case 'def': {
      const code = a as Code,
        spare = pile.splice(pile.length - code.spare.length)
      pile.push({ t: 'fn', code, env: f.env === base(w) ? null : f.env, spare })
      return
    }
    case 'named':
      pile.push(a as string)
      return
    case 'class': {
      const [name, n] = a as [string, number],
        all = pile.splice(pile.length - n * 2),
        up = pop()
      if (up !== null && !(T.isThing(up) && up.t === 'class'))
        throw new Wrong('This small Python can only build on its own classes and on errors.', line)
      const c: Cls = { t: 'class', name, base: up as Cls | null, parts: new Map() }
      for (let i = 0; i < all.length; i += 2) {
        c.parts.set(all[i + 1] as string, all[i])
        share(all[i])
        if (T.isThing(all[i]) && (all[i] as Thing).t === 'fn') (all[i] as T.Fn).of = c
      }
      pile.push(c)
      return
    }
    case 'module': {
      const own = w.program.own.get(a as string)
      if (own) {
        // The first import runs the whole file. Its last step comes back here and hands the module over.
        const me = a + '::__name__'
        if (w.vars.has(me)) pile.push({ t: 'module', name: a as string, own: true })
        else {
          w.vars.set(me, a as string)
          t.frames.push(frame(own, null))
        }
        return
      }
      if (w.host && !modules.has(a as string) && !w.host.modules.has(a as string))
        T.raise('ModuleNotFoundError', `No module named '${a}'`)
      if (!w.host?.modules.has(a as string))
        if (!modules.has(a as string)) throw new Wrong(`This small Python doesn’t have “${a}”.`, line)
      pile.push({ t: 'module', name: a as string })
      return
    }
    case 'from': {
      const m = pop() as T.Module,
        v = w.vars.get(m.name + '::' + a)
      if (v === undefined)
        T.raise(
          'ImportError',
          `cannot import name '${a}' from '${m.name}' (${w.host?.values.get('cwd') ?? '.'}/${w.program.own.get(m.name)!.file})`,
        )
      pile.push(v!)
      return
    }
    case 'blame':
      w.host!.blame = a as St
      w.host!.seen.set(a as St, new Map())
      return
    case 'peek': {
      const v = pile[pile.length - 1]
      w.host!.seen.get(w.host!.blame!)?.set(a as Ex, { v, say: T.repr(v) })
      return
    }
    case 'call': {
      const { fn, args, keys, size } = parts(f, a as [number, string[], boolean])
      const atomic =
        T.isThing(fn) &&
        fn.t === 'bound' &&
        T.isThing(fn.self) &&
        fn.self.t === 'obj' &&
        w.whole.includes(fn.self.cls.name)
      if (atomic) {
        const o = (fn as T.Bound).self as Obj,
          was = [...o.parts].map(([, v]) => v)
        heard(w, t, o)
        const got = now(w, t, fn, args)
        pile.splice(pile.length - size)
        pile.push(got)
        const changed = [...o.parts].findIndex(([, v], i) => v !== was[i])
        sent(w, t, o)
        said(
          w,
          t,
          line,
          changed >= 0 ? 'write' : 'read',
          `${nameOf(o)}.${((fn as T.Bound).fn as T.Fn).code.name}(${args.map(short).join(', ')}) → ${short(got)}`,
          nameOf(o),
        )
        return
      }
      // A wait with a time limit that has run out
      const got = enter(w, t, fn, args, keys, line)
      t.late = undefined
      t.due = undefined
      pile.splice(pile.length - size)
      // The function has put something on top that has to go on top again.
      if (got !== later && !t.hold) top(t).pile.push(got as Val)
      return
    }
    case 'enter': {
      const v = pile[pile.length - 1]
      if (T.isThing(v) && v.t === 'obj') {
        const m = part(v.cls, '__enter__') ?? part(v.cls, '__aenter__')
        if (m === undefined)
          T.raise('TypeError', `'${v.cls.name}' object does not support the context manager protocol`)
        pile.pop()
        if (w.whole.includes(v.cls.name)) {
          heard(w, t, v)
          pile.push(now(w, t, m!, [v]))
          sent(w, t, v)
          said(w, t, line, 'write', `goes into ${nameOf(v)}`, nameOf(v))
          return
        }
        const got = enter(w, t, m!, [v], new Map(), line)
        if (got !== later) pile.push(got as Val)
        return
      }
      const id = T.isThing(v) ? v.t + '.enter' : ''
      if (!natives[id])
        T.raise('TypeError', `'${T.typeName(v)}' object does not support the context manager protocol`)
      const got = natives[id].run(tools(w, t, v as Thing, [], new Map(), line))
      pile.pop()
      if (!t.hold) pile.push(got ?? null)
      return
    }
    case 'exit': {
      const bad = a as boolean,
        v = pile[pile.length - 1]
      const e = bad ? (pile[pile.length - 2] as Obj) : null
      if (T.isThing(v) && v.t === 'obj') {
        const m = part(v.cls, '__exit__') ?? part(v.cls, '__aexit__')
        const whole = w.whole.includes(v.cls.name)
        if (whole) heard(w, t, v)
        const got = now(w, t, m!, [v, e ? e.cls : null, e, null])
        if (whole) {
          sent(w, t, v)
          said(w, t, line, 'write', `leaves ${nameOf(v)}`, nameOf(v))
        }
        pile.pop()
        if (bad) {
          pile.pop()
          if (!T.truth(got)) throw new T.Raised(e!)
        }
        return
      }
      const go = tools(w, t, v as Thing, [e], new Map(), line)
      natives[(v as Thing).t + '.exit']!.run(go)
      pile.pop()
      if (bad) {
        pile.pop()
        throw new T.Raised(e!)
      }
      return
    }
    case 'await': {
      const v = pile[pile.length - 1]
      if (!T.isThing(v))
        T.raise('TypeError', `object ${T.typeName(v)} can't be used in 'await' expression`)
      const x = v as Thing
      if (x.t === 'coro') {
        if (!x.frame) T.raise('RuntimeError', 'cannot reuse already awaited coroutine')
        pile.pop()
        t.frames.push(x.frame!)
        x.frame = null
        return
      }
      const go =
          x.t === 'todo' ? tools(w, t, x.of, x.args, x.keys, line) : tools(w, t, x, [], new Map(), line),
        n = natives[x.t === 'todo' ? x.id : x.t + '.await']
      if (!n) T.raise('TypeError', `object ${T.typeName(v)} can't be used in 'await' expression`)
      const got = n.run(go)
      t.late = undefined
      t.due = undefined
      if (got === again) {
        f.at--
        return
      }
      pile.pop()
      if (!t.hold) pile.push(got ?? null)
      return
    }
    case 'try':
      f.tries.push({ to: a as number, deep: pile.length })
      return
    case 'endtry':
      f.tries.pop()
      return
    case 'fits': {
      const c = pop(),
        e = pop() as Obj
      const all = T.isThing(c) && c.t === 'tuple' ? c.v : [c]
      pile.push(all.some((k) => T.isThing(k) && k.t === 'class' && T.isKind(e.cls, k)))
      return
    }
    case 'raise': {
      if (a === 'last') T.raise('RuntimeError', 'No active exception to reraise')
      let v = pop()
      if (a === 'assert') T.raise('AssertionError', v === null ? '' : v)
      if (T.isThing(v) && v.t === 'class') v = enter(w, t, v, [], new Map(), line) as Obj
      if (!T.isThing(v) || v.t !== 'obj' || !T.isKind(v.cls, T.errors.get('BaseException')!))
        T.raise('TypeError', 'exceptions must derive from BaseException')
      throw new T.Raised(v as Obj)
    }
    case 'return': {
      const v = pop()
      t.frames.pop()
      const back = f.made ?? v
      if (!t.frames.length) {
        t.value = back
        finish(w, t)
      } else top(t).pile.push(back)
      return
    }
  }
  throw Error('No step called ' + op)
}
const base = (w: World) =>
  w.threads[0].frames[0]?.code === w.program.main ? w.threads[0].frames[0].env : null
export const unique = (all: Val[]) => all.filter((v, i) => all.findIndex((x) => T.same(x, v)) === i)
const place = (o: List, k: Val) => {
  const n = T.num(k)
  if (n === null) T.raise('TypeError', `list indices must be integers or slices, not ${T.typeName(k)}`)
  const i = n! < 0 ? n! + o.v.length : n!
  if (i < 0 || i >= o.v.length)
    T.raise('IndexError', `${o.t === 'deque' ? 'deque' : o.t} index out of range`)
  return i
}
function look(w: World, t: Thread, o: Val, k: Val): Val {
  if (T.isThing(k) && k.t === 'slice') {
    const all = typeof o === 'string' ? [...o] : each(o),
      by = T.num(k.v[2]) ?? 1,
      n = all.length
    const end = (v: Val, or: number) => {
      const x = T.num(v)
      return x === null ? or : Math.max(by < 0 ? -1 : 0, Math.min(by < 0 ? n - 1 : n, x < 0 ? x + n : x))
    }
    const out: Val[] = [],
      from = end(k.v[0], by < 0 ? n - 1 : 0),
      to = end(k.v[1], by < 0 ? -1 : n)
    for (let i = from; by < 0 ? i > to : i < to; i += by) out.push(all[i])
    return typeof o === 'string'
      ? out.join('')
      : T.list(out, T.isThing(o) && o.t === 'tuple' ? 'tuple' : 'list')
  }
  if (typeof o === 'string') {
    const n = T.num(k)!,
      i = n < 0 ? n + o.length : n
    if (i < 0 || i >= o.length) T.raise('IndexError', 'string index out of range')
    return o[i]
  }
  if (T.isThing(o)) {
    if (o.t === 'dict') {
      const hit = o.m.get(T.keyOf(k))
      if (hit) return hit[1]
      if (o.other !== undefined) {
        const v = o.other === null ? 0 : now(w, t, o.other, [])
        o.m.set(T.keyOf(k), [k, v])
        return v
      }
      return T.raise('KeyError', k)
    }
    if (o.t === 'list' || o.t === 'tuple' || o.t === 'deque') return o.v[place(o, k)]
    if (o.t === 'range') return each(o)[place(T.list(each(o)), k)]
  }
  return T.raise('TypeError', `'${T.typeName(o)}' object is not subscriptable`)
}
export function member(w: World, t: Thread, o: Val, id: string): Val {
  const none = () => T.raise('AttributeError', `'${T.typeName(o)}' object has no attribute '${id}'`)
  if (typeof o === 'string')
    return natives['str.' + id]
      ? ({ t: 'nat', id: 'str.' + id, of: { t: 'tuple', v: [o] } } as Nat)
      : none()
  if (!T.isThing(o)) return none()
  if (o.t === 'module' && o.own)
    return (
      w.vars.get(o.name + '::' + id) ??
      T.raise('AttributeError', `module '${o.name}' has no attribute '${id}'`)
    )
  if (o.t === 'module') {
    const full = o.name + '.' + id,
      given = w.host?.values.get(full) ?? w.host?.member?.(w, o.name, id)
    if (given !== undefined) return given
    if (T.errors.has(id) && /^(queue|asyncio|threading|concurrent\.futures)$/.test(o.name))
      return T.errors.get(id)!
    if (modules.has(full)) return { t: 'module', name: full }
    if (natives[full]) return { t: 'nat', id: full, of: o }
    throw new Wrong(`This small Python doesn’t know “${full}”.`, 0)
  }
  if (o.t === 'obj') {
    const v = o.parts.has(id) ? o.parts.get(id) : part(o.cls, id)
    if (v === undefined) return none()
    return !o.parts.has(id) && T.isThing(v) && v.t === 'fn' ? { t: 'bound', self: o, fn: v } : v
  }
  if (o.t === 'class') {
    if (id === '__name__') return o.name
    return part(o, id) ?? none()
  }
  if (o.t === 'fn' && id === '__name__') return o.code.name
  if (o.t === 'local')
    return (
      o.by.get(t.id)?.get(id) ??
      T.raise('AttributeError', `'_thread._local' object has no attribute '${id}'`)
    )
  if (o.t === 'thread') {
    if (id === 'name') return o.name
    if (id === 'ident') return 1000 + o.id
    if (id === 'daemon') return !!o.daemon
  }
  if (o.t === 'barrier' && id === 'parties') return o.n
  if (o.t === 'barrier' && id === 'n_waiting') return o.here
  if (o.t === 'real') return none()
  return natives[o.t + '.' + id] ? ({ t: 'nat', id: o.t + '.' + id, of: o } as Nat) : none()
}
// What print shows. A class can have its own idea about it.
export function text(w: World, t: Thread, v: Val): Val {
  if (T.isThing(v) && v.t === 'obj') {
    const m = part(v.cls, '__str__') ?? part(v.cls, '__repr__')
    if (m !== undefined) return now(w, t, m, [v])
  }
  return v
}
export function math(op: string, b: Val, a: Val): Val {
  const into = op.endsWith('=')
  if (into) op = op.slice(0, -1)
  const x = T.num(a),
    y = T.num(b)
  if (x !== null && y !== null) {
    const float = T.isThing(a) || T.isThing(b)
    const out = (n: number) => (float ? T.real(n) : n)
    if ((op === '/' || op === '//' || op === '%') && y === 0)
      T.raise(
        'ZeroDivisionError',
        op === '/'
          ? float
            ? 'float division by zero'
            : 'division by zero'
          : op === '%'
            ? 'integer modulo by zero'
            : 'integer division or modulo by zero',
      )
    switch (op) {
      case '+':
        return out(x + y)
      case '-':
        return out(x - y)
      case '*':
        return out(x * y)
      case '/':
        return T.real(x / y)
      case '//':
        return out(Math.floor(x / y))
      case '%':
        return out(x - Math.floor(x / y) * y)
      case '**':
        return y < 0 ? T.real(x ** y) : out(x ** y)
      case '&':
        return typeof a === 'boolean' && typeof b === 'boolean' ? a && b : Number(BigInt(x) & BigInt(y))
      case '|':
        return typeof a === 'boolean' && typeof b === 'boolean' ? a || b : Number(BigInt(x) | BigInt(y))
      case '^':
        return Number(BigInt(x) ^ BigInt(y))
      case '<<':
        return x * 2 ** y
      case '>>':
        return Math.floor(x / 2 ** y)
    }
  }
  if (op === '+' && typeof a === 'string' && typeof b === 'string') return a + b
  if (op === '*' && typeof a === 'string' && y !== null) return a.repeat(Math.max(0, y))
  if (op === '%' && typeof a === 'string') throw new Wrong('Use an f-string here, such as f"{name}".', 0)
  if (T.isThing(a)) {
    if (op === '+' && T.isThing(b) && (a.t === 'list' || a.t === 'tuple') && a.t === b.t) {
      if (into && a.t === 'list') {
        a.v.push(...b.v)
        return a
      }
      return T.list([...a.v, ...b.v], a.t)
    }
    if (op === '*' && (a.t === 'list' || a.t === 'tuple') && y !== null)
      return T.list(Array.from({ length: Math.max(0, y) }, () => a.v).flat(), a.t)
    if (a.t === 'set' && T.isThing(b) && b.t === 'set') {
      if (op === '|') return T.list(unique([...a.v, ...b.v]), 'set')
      if (op === '&')
        return T.list(
          a.v.filter((v) => b.v.some((z) => T.same(v, z))),
          'set',
        )
      if (op === '-')
        return T.list(
          a.v.filter((v) => !b.v.some((z) => T.same(v, z))),
          'set',
        )
    }
  }
  if (op === '+' && typeof a === 'string')
    return T.raise('TypeError', `can only concatenate str (not "${T.typeName(b)}") to str`)
  return T.raise(
    'TypeError',
    `unsupported operand type(s) for ${op}${into ? '=' : ''}: '${T.typeName(a)}' and '${T.typeName(b)}'`,
  )
}
function test(op: string, a: Val, b: Val): boolean {
  switch (op) {
    case '==':
      return T.same(a, b)
    case '!=':
      return !T.same(a, b)
    case 'is':
      return (
        a === b ||
        (T.isThing(a) && T.isThing(b) && a.t === 'class' && b.t === 'class' && a.name === b.name)
      )
    case 'is not':
      return a !== b
    case 'in':
    case 'not in': {
      const hit =
        typeof b === 'string'
          ? b.includes(a as string)
          : T.isThing(b) && b.t === 'dict'
            ? b.m.has(T.keyOf(a))
            : T.isThing(b) && b.t === 'range'
              ? each(b).includes(a)
              : each(b).some((x) => T.same(x, a))
      return hit === (op === 'in')
    }
  }
  const n = T.order(a, b)
  return op === '<' ? n < 0 : op === '<=' ? n <= 0 : op === '>' ? n > 0 : n >= 0
}
export type { Lock, Coro }
