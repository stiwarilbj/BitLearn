// The calculations behind the fourth unit of Cloud Computing: containers and those who look after them

// ——— Pack it in layers
export const lines = {
  base: { say: 'FROM python', secs: 25, mb: 900 },
  tools: { say: 'RUN install compiler', secs: 40, mb: 250 },
  code: { say: 'COPY everything', secs: 2, mb: 5 },
  libs: { say: 'RUN install libraries', secs: 90, mb: 100 },
  list: { say: 'COPY list-of-libraries', secs: 1, mb: 0 },
  start: { say: 'CMD start the shop', secs: 0, mb: 0 },
} as const
export type Line = keyof typeof lines
export type Changed = 'code' | 'list'
export function bake(order: readonly Line[], changed: Changed, slim: boolean, two: boolean) {
  const at = (k: Line) => order.indexOf(k),
    // Installing needs the list, which comes alone or along with everything else.
    ok = at('libs') > Math.min(at('list'), at('code')) && at('libs') > at('tools')
  let fresh = false
  const rows = order.map((k) => {
    // A change of the list also changes “everything”.
    if (k === 'code' || (changed === 'list' && k === 'list')) fresh = true
    return {
      k,
      ...lines[k],
      say: k === 'base' && slim ? 'FROM python:slim' : lines[k].say,
      fresh,
      mb: k === 'base' && slim ? 120 : k === 'tools' && two ? 0 : lines[k].mb,
    }
  })
  return {
    rows,
    ok,
    secs: rows.reduce((n, r) => n + (r.fresh ? r.secs : 0), 0),
    mb: rows.reduce((n, r) => n + r.mb, 0),
  }
}

// ——— Walls or curtains?
export const walls = [
  {
    name: 'Virtual machines',
    os: 1000,
    start: 40,
    hit: 'one',
    say: 'each with its own kernel and system',
  },
  { name: 'Containers', os: 20, start: 0.3, hit: 'all', say: 'all share the kernel of the host' },
  { name: 'Micro-VMs', os: 30, start: 0.6, hit: 'one', say: 'each with a tiny kernel of its own' },
] as const
export const host = 64000 // megabytes
export const guest = 400 // what one program needs
export function fill(kind: number, wanted: number) {
  const w = walls[kind],
    room = Math.floor(host / (w.os + guest)),
    n = Math.min(wanted, room)
  return {
    ...w,
    room,
    n,
    turned: wanted - n,
    apps: n * guest,
    extra: n * w.os,
    hits: w.hit === 'all' ? n : Math.min(1, n),
  }
}

// ——— Say what you want
export type Pod = { id: number; on: number; age: number }
export type Fleet = { pods: Pod[]; dark: number[]; next: number; log: string[] }
export const slots = 4
export const fleet = (): Fleet => ({
  pods: [0, 1, 2, 0].map((on, id) => ({ id, on, age: 2 })),
  dark: [],
  next: 4,
  log: [],
})
// One look of the watcher: count, compare, and repair
export function watch(f: Fleet, want: number): Fleet {
  const pods = f.pods.map((p) => ({ ...p, age: p.age + 1 })),
    miss = want - pods.length
  if (miss < 0)
    return {
      ...f,
      pods: pods.slice(0, want),
      log: [`Wanted ${want}, found ${pods.length}. Stopping ${-miss}.`, ...f.log],
    }
  let { next } = f,
    added = 0
  for (let k = 0; k < miss; k++) {
    const best = [0, 1, 2]
      .filter((h) => !f.dark.includes(h) && pods.filter((p) => p.on === h).length < slots)
      .sort((a, b) => pods.filter((p) => p.on === a).length - pods.filter((p) => p.on === b).length)[0]
    if (best === undefined) break
    pods.push({ id: next++, on: best, age: 0 })
    added++
  }
  return {
    ...f,
    pods,
    next,
    log: miss
      ? [
          `Wanted ${want}, found ${f.pods.length}. ${added ? 'Starting ' + added + '.' : 'No room anywhere.'}`,
          ...f.log,
        ].slice(0, 4)
      : f.log,
  }
}

// ——— How much room do you need?
export type Ask = { mem: number; most: number; cpu: number; fast: number; machines: number }
export const need = { copies: 12, mem: 500, peak: 800, cpu: 0.25, burst: 1 }
export const machine = { mem: 8000, cpu: 4 }
export function room({ mem, most, cpu, fast, machines }: Ask) {
  const per = Math.min(Math.floor(machine.mem / mem), Math.floor(machine.cpu / cpu + 1e-9)),
    placed = Math.min(need.copies, per * machines),
    // Four of twelve are busy at any moment.
    used = placed * need.mem + Math.ceil(placed / 3) * (Math.min(need.peak, most) - need.mem)
  return {
    per,
    on: Array.from({ length: machines }, (_, i) => Math.max(0, Math.min(per, placed - i * per))),
    placed,
    waiting: need.copies - placed,
    killed: most < need.peak ? Math.ceil(placed / 3) : 0,
    slow: fast < need.burst ? need.burst / fast : 1,
    booked: (placed * mem) / (machines * machine.mem),
    used: used / (machines * machine.mem),
  }
}

// ——— Alive, but not ready
export type Checks = { ready: boolean; alive: 'none' | 'self' | 'deep'; wait: number }
export const life = { start: 30, db: [70, 90] as const, hang: 130, end: 240 }
export function live({ ready, alive, wait }: Checks) {
  type Look = 'start' | 'ok' | 'hang' | 'db'
  const steps: { look: Look; serves: boolean; error: boolean }[] = []
  let since = 0, // when the program last started
    hung = false,
    fails = 0,
    out = 0,
    serves = !ready
  const restarts: number[] = []
  for (let t = 0; t < life.end; t++) {
    const db = t >= life.db[0] && t < life.db[1]
    // It hangs once, in the program that’s running at that moment.
    if (t === life.hang) hung = t - since >= life.start
    const up = t - since >= life.start && !hung,
      look: Look = hung ? 'hang' : t - since < life.start ? 'start' : db ? 'db' : 'ok'
    if (t % 5 === 0) {
      if (ready) {
        out = up && !db ? 0 : out + 1
        serves = up && !db ? true : serves && out < 2
      }
      if (alive !== 'none' && t - since >= wait) {
        fails = up && (alive === 'self' || !db) ? 0 : fails + 1
        if (fails >= 3) {
          restarts.push(t)
          since = t
          hung = false
          fails = 0
          if (ready) serves = false
        }
      }
    }
    steps.push({ look, serves, error: serves && look !== 'ok' })
  }
  return {
    steps,
    restarts,
    errors: steps.filter((s) => s.error).length,
    good: steps.filter((s) => s.look === 'ok' && s.serves).length,
  }
}
export function spans<T extends string>(list: readonly T[]) {
  const out: { from: number; to: number; look: T }[] = []
  list.forEach((look, t) => {
    const last = out.at(-1)
    if (last?.look === look) last.to = t + 1
    else out.push({ from: t, to: t + 1, look })
  })
  return out
}

// ——— One in, one out
export const copies = 8
export type Roll = { old: number; fresh: number; warm: number; low: number; steps: number }
export const rolled = (): Roll => ({ old: copies, fresh: 0, warm: 0, low: copies, steps: 0 })
export function roll(r: Roll, surge: number, away: number, broken: boolean): Roll {
  // First, whatever was starting is ready, unless the version is broken.
  const fresh = r.fresh + (broken ? 0 : r.warm),
    warm0 = broken ? r.warm : 0,
    spare = r.old + fresh - (copies - away),
    old = Math.max(0, r.old - Math.max(0, Math.min(r.old, spare))),
    warm = warm0 + Math.max(0, Math.min(copies - fresh - warm0, copies + surge - old - fresh - warm0))
  return { old, fresh, warm, low: Math.min(r.low, old + fresh), steps: r.steps + 1 }
}

// ——— Look for the label
export type Tag = { id: number; text: string; sick?: boolean }
export const parse = (s: string) =>
  Object.fromEntries(
    s
      .split(/[,\s]+/)
      .filter((x) => x.includes('='))
      .map((x) => x.split('=') as [string, string]),
  ) as Record<string, string>
export const hits = (pod: string, selector: string) => {
  const p = parse(pod),
    want = Object.entries(parse(selector))
  return !!want.length && want.every(([k, v]) => p[k] === v)
}
export const herd = (): Tag[] =>
  Array.from({ length: 6 }, (_, id) => ({
    id,
    text: 'app=shop,version=' + (id < 5 ? 1 : 2),
    sick: id === 2,
  }))
// The one that counts makes sure that five boxes of version 1 are there.
export function count(pods: readonly Tag[]): Tag[] {
  const have = pods.filter((p) => hits(p.text, 'app=shop,version=1')).length,
    top = Math.max(...pods.map((p) => p.id))
  return [
    ...pods,
    ...Array.from({ length: Math.max(0, 5 - have) }, (_, i) => ({
      id: top + 1 + i,
      text: 'app=shop,version=1',
    })),
  ]
}

// ——— Five boxes in trouble
export type Wish = Record<string, string>
export const troubles = [
  {
    name: 'shop',
    wish: { image: 'owlbook/shpo:41', port: '8080' },
    state: (w: Wish) => (w.image === 'owlbook/shop:41' ? '' : 'ImagePullBackOff'),
    events: (w: Wish) =>
      `Pulling image “${w.image}”\nNot found: no such image\nImages in owlbook: cart, mail, prints, shop`,
    log: '(It never started, so it hasn’t said anything.)',
  },
  {
    name: 'mail',
    wish: { image: 'owlbook/mail:12', DATABASE: '' },
    state: (w: Wish) => (w.DATABASE === 'orders-db' ? '' : 'CrashLoopBackOff'),
    events: () =>
      'Started\nExited with code 1\nStarted\nExited with code 1\nWaiting 40 s before the next try',
    log: 'Hello, I’m the mail program.\nReading the setting DATABASE …\nError: DATABASE is empty. The others use orders-db.',
  },
  {
    name: 'prints',
    wish: { image: 'owlbook/prints:7', memory: '200' },
    state: (w: Wish) =>
      +w.memory >= 700 && +w.memory <= 4000 ? '' : +w.memory > 4000 ? 'Pending' : 'OOMKilled',
    events: (w: Wish) =>
      +w.memory > 4000
        ? 'No machine has that much room. The largest one has 4,000 MB free.'
        : `Started\nUsed 688 MB, allowed are ${w.memory || 0} MB\nKilled`,
    log: 'Page 1 of 40 …\nPage 9 of 40 …\n(The text ends in the middle.)',
  },
  {
    name: 'report',
    wish: { image: 'owlbook/report:3', cores: '32' },
    state: (w: Wish) => (+w.cores > 0 && +w.cores <= 3 ? '' : 'Pending'),
    events: (w: Wish) =>
      `Looking for a machine with ${w.cores || 0} free cores\n0 of 3 machines fit. The largest gap has 3 cores.`,
    log: '(It’s still waiting for a machine.)',
  },
  {
    name: 'cart',
    wish: { image: 'owlbook/cart:18', port: '80' },
    state: (w: Wish) => (w.port === '8080' ? '' : 'Running, not ready'),
    events: (w: Wish) =>
      `Started\nIs it ready? Asking port ${w.port || '?'}: nobody there\nNo visitors for this box`,
    log: 'Cart program is up.\nListening on port 8080.',
  },
] as const
