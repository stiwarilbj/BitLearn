// The calculations behind the sixth unit of Cloud-Native Architecture: a paved road

// ——— Look, compare, repair. Three cities, and a caretaker who either listens for news or looks.
export const towns = ['Vienna', 'Graz', 'Linz'] as const
export type Care = {
  how: 'news' | 'look'
  awake: boolean
  want: number[]
  have: number[]
  news: { town: number; by: number }[]
  missed: number
}
export const freshCare = (how: Care['how'] = 'news'): Care => ({
  how,
  awake: true,
  want: [3, 2, 1],
  have: [3, 2, 1],
  news: [],
  missed: 0,
})
const tell = (c: Care, town: number, by: number): Care =>
  c.awake ? { ...c, news: [...c.news, { town, by }] } : { ...c, missed: c.missed + 1 }
const plus = (list: number[], i: number, by: number) => list.map((n, j) => (i === j ? n + by : n))
export const wish = (c: Care, town: number, by: number): Care =>
  c.want[town] + by < 0 || c.want[town] + by > 6
    ? c
    : tell({ ...c, want: plus(c.want, town, by) }, town, by)
export const crash = (c: Care, town: number): Care =>
  c.have[town] ? tell({ ...c, have: plus(c.have, town, -1) }, town, 1) : c
export function round(c: Care): Care {
  if (!c.awake) return c
  if (c.how === 'news') {
    const [first, ...rest] = c.news
    return first ? { ...c, news: rest, have: plus(c.have, first.town, first.by) } : c
  }
  // Whoever looks doesn’t need any news.
  const i = c.want.findIndex((n, j) => n !== c.have[j])
  return i < 0
    ? { ...c, news: [] }
    : { ...c, news: [], have: plus(c.have, i, Math.sign(c.want[i] - c.have[i])) }
}
export const off = (c: Care) => c.want.reduce((n, w, i) => n + Math.abs(w - c.have[i]), 0)

// ——— One form instead of nine files
export type Form = {
  name: string
  team: string
  open: boolean
  data: boolean
  size: 'S' | 'M' | 'L'
  version: 1 | 2
}
export function files(f: Form) {
  const { copies, memory } = {
      S: { copies: 2, memory: 256 },
      M: { copies: 3, memory: 512 },
      L: { copies: 6, memory: 1024 },
    }[f.size],
    n = f.name || 'my-service',
    team = `  labels: { app: ${n}, team: ${f.team} }`
  // A star at the end marks a line that comes from an answer.
  const all: [name: string, text: string][] = [
    [
      'deployment.yaml',
      `kind: Deployment\nmetadata:\n  name: ${n} *\n${team} *\nspec:\n  replicas: ${copies} *\n  image: posy/${n}:1.0.0 *\n  runAsNonRoot: true\n  memory: ${memory}Mi *\n  readinessProbe: /ready\n${f.version === 2 ? '  readOnlyRootFilesystem: true +\n' : ''}  spread: over three zones`,
    ],
    ['service.yaml', `kind: Service\nmetadata:\n  name: ${n} *\n${team} *\nspec:\n  port: 80 -> 8080`],
    [
      'scaler.yaml',
      `kind: HorizontalPodAutoscaler\nmetadata:\n  name: ${n} *\nspec:\n  min: ${copies} *\n  max: ${copies * 5} *\n  target: 70% CPU`,
    ],
    [
      'network.yaml',
      `kind: NetworkPolicy\nmetadata:\n  name: ${n} *\nspec:\n  from: ${f.open ? 'the front door *' : 'inside only *'}\n  to: ${f.data ? 'its own database *' : 'nobody'}`,
    ],
    ['identity.yaml', `kind: ServiceAccount\nmetadata:\n  name: ${n} *\n  lives: 1 hour`],
    [
      'alarms.yaml',
      `kind: Alarm\ncalls: team ${f.team} *\nif: errors > 1% for 5 min\nor: slower than 500 ms`,
    ],
    [
      'pipeline.yaml',
      `steps:\n  - test\n  - build posy/${n} *\n${f.version === 2 ? '  - scan for known holes +\n' : ''}  - 5% of visitors, then all`,
    ],
  ]
  if (f.open)
    all.push(['route.yaml', `kind: HTTPRoute *\nhost: ${n}.posy.shop *\ncertificate: renewed by itself`])
  if (f.data)
    all.push([
      'database.yaml',
      `kind: Database *\nname: ${n} *\nsize: ${f.size} *\nbackup: every night, kept for 30 days`,
    ])
  return all.map(([name, text]) => ({
    name,
    lines: text.split('\n').map((l) => ({
      say: l.replace(/ [*+]$/, ''),
      look: l.endsWith(' *') ? ('yours' as const) : l.endsWith(' +') ? ('new' as const) : ('' as const),
    })),
  }))
}

// ——— Guardrails, not gates. Eight things that teams send to the cluster today.
export const sent = [
  { name: 'shop 2.4', tag: '2.4.1', root: false, memory: 512, copies: 3, kind: 'shop', risky: '' },
  {
    name: 'search 1.9',
    tag: 'latest',
    root: false,
    memory: 512,
    copies: 2,
    kind: 'shop',
    risky: 'Nobody knows which version that is',
  },
  { name: 'nightly report', tag: '1.0.3', root: false, memory: 1024, copies: 1, kind: 'job', risky: '' },
  {
    name: 'photo cards',
    tag: '3.1.0',
    root: true,
    memory: 256,
    copies: 3,
    kind: 'shop',
    risky: 'It runs with all rights',
  },
  {
    name: 'points 5.0',
    tag: '5.0.0',
    root: false,
    memory: 0,
    copies: 2,
    kind: 'shop',
    risky: 'It may eat a whole machine',
  },
  { name: 'mail 2.2', tag: '2.2.7', root: false, memory: 256, copies: 2, kind: 'shop', risky: '' },
  {
    name: 'payments 7.1',
    tag: '7.1.0',
    root: false,
    memory: 512,
    copies: 1,
    kind: 'shop',
    risky: 'One crash, and nobody can pay',
  },
  { name: 'cleanup', tag: '0.4.2', root: false, memory: 128, copies: 1, kind: 'job', risky: '' },
] as const
export const rules = [
  {
    key: 'tag',
    name: 'No “latest”',
    cel: "tag != 'latest'",
    ok: (s: (typeof sent)[number]) => s.tag !== 'latest',
    help: 'Name an exact version, such as 1.9.0.',
  },
  {
    key: 'root',
    name: 'Nobody runs as root',
    cel: 'root == false',
    ok: (s: (typeof sent)[number]) => !s.root,
    help: 'Add runAsNonRoot: true.',
  },
  {
    key: 'memory',
    name: 'Everybody says how much memory',
    cel: 'memory > 0',
    ok: (s: (typeof sent)[number]) => s.memory > 0,
    help: 'Add a memory limit, such as 512Mi.',
  },
  {
    key: 'copies',
    name: 'At least two copies',
    cel: 'copies >= 2',
    ok: (s: (typeof sent)[number]) => s.copies >= 2,
    help: 'Set replicas to 2 or more.',
  },
] as const
export type Rule = (typeof rules)[number]['key']
export type Guard = { on: readonly Rule[]; jobs: boolean; mode: 'watch' | 'stop' }
export function guard({ on, jobs, mode }: Guard) {
  const list = sent.map((s) => {
    const hit = rules.filter(
      (r) => on.includes(r.key) && !(jobs && r.key === 'copies' && s.kind === 'job') && !r.ok(s),
    )
    return { ...s, hit, stopped: mode === 'stop' && hit.length > 0 }
  })
  return {
    list,
    risky: list.filter((s) => s.risky && !s.stopped).length,
    wrong: list.filter((s) => !s.risky && s.stopped).length,
  }
}

// ——— One house or ten? Four services that need each other, for customers in six cities.
export const places = ['Vienna', 'Graz', 'Linz', 'Salzburg', 'Innsbruck', 'Bregenz'] as const
export const parts4 = ['Shop', 'Payment', 'Stock', 'Courier'] as const
export type Live = { by: 'service' | 'city'; houses: number; test: boolean; hit: number | null }
export function living({ by, houses, test, hit }: Live) {
  const list = Array.from({ length: houses }, (_, i) => ({
    services: by === 'city' ? [...parts4] : parts4.filter((_, j) => j % houses === i),
    cities: by === 'city' ? places.filter((_, j) => j % houses === i) : [...places],
  }))
  // Each order needs all four services. So if one of them is missing, nobody can order.
  const down = hit === null ? [] : by === 'service' ? [...places] : list[hit % houses].cities
  return {
    list,
    down,
    hurt: Math.round((100 * down.length) / places.length),
    all: houses + +test,
    // Updates, certificates, watching: every house needs some care, and a machine or two in reserve.
    hours: (houses + +test) * 9,
  }
}

// ——— A passport for an hour. Five visitors in front of the payment service.
export const callers = [
  {
    key: 'shop',
    who: 'The shop',
    says: 'shop',
    near: true,
    pass: 'shop',
    signed: true,
    left: 41,
    good: true,
  },
  {
    key: 'far',
    who: 'The shop in Graz',
    says: 'shop',
    near: false,
    pass: 'shop',
    signed: true,
    left: 12,
    good: true,
  },
  {
    key: 'thief',
    who: 'A hacked photo helper',
    says: 'shop',
    near: true,
    pass: 'photo-cards',
    signed: true,
    left: 50,
    good: false,
  },
  {
    key: 'old',
    who: 'Somebody with a copied passport',
    says: 'shop',
    near: true,
    pass: 'shop',
    signed: true,
    left: -300,
    good: false,
  },
  {
    key: 'fake',
    who: 'Somebody with a printer',
    says: 'shop',
    near: true,
    pass: 'shop',
    signed: false,
    left: 55,
    good: false,
  },
] as const
export const checks = [
  { key: 'near', name: 'Does it come from our network?', ok: (c: (typeof callers)[number]) => c.near },
  {
    key: 'says',
    name: 'Does it say it’s the shop?',
    ok: (c: (typeof callers)[number]) => c.says === 'shop',
  },
  {
    key: 'signed',
    name: 'Is the passport from our office?',
    ok: (c: (typeof callers)[number]) => c.signed,
  },
  { key: 'left', name: 'Is it still valid?', ok: (c: (typeof callers)[number]) => c.left > 0 },
  {
    key: 'pass',
    name: 'Is the name in it on my list?',
    ok: (c: (typeof callers)[number]) => c.pass === 'shop',
  },
] as const
export type Check = (typeof checks)[number]['key']
export function door(on: readonly Check[]) {
  const list = callers.map((c) => ({
    ...c,
    stops: checks.find((k) => on.includes(k.key) && !k.ok(c))?.key,
  }))
  return {
    list,
    wrong: list.filter((c) => !c.good && !c.stops).length,
    shut: list.filter((c) => c.good && c.stops).length,
  }
}

// ——— A shop of your own for the afternoon. The change is in Payment, the fourth of five stations.
export const chain = ['Shop', 'Basket', 'Orders', 'Payment', 'Mail'] as const
export type Lab = { how: 'full' | 'shared' | 'note'; people: number; pass: readonly number[] }
export function lab({ how, people, pass }: Lab) {
  // How far does the note get? Each station has to hand it on.
  let far = 0
  while (far < 3 && pass.includes(far)) far++
  const mine = how === 'note' ? far >= 3 : true
  return {
    far,
    mine,
    copies: how === 'full' ? people * 40 : how === 'shared' ? 0 : people,
    minutes: how === 'full' ? 25 : how === 'shared' ? 2 : 1,
    // In a shared shop, any of them may break it for all the others.
    calm: how === 'shared' ? Math.round(100 * 0.93 ** (people - 1)) : 100,
  }
}

// ——— Thirty teams, one road. What three people build in a quarter, and what it saves.
export const plans = [
  { key: 'form', name: 'One form for a new service', weeks: 8, guess: 60, real: 45 },
  { key: 'portal', name: 'A portal with all services', weeks: 9, guess: 70, real: 12 },
  { key: 'data', name: 'A database in five minutes', weeks: 7, guess: 25, real: 66 },
  { key: 'preview', name: 'A shop of your own for tests', weeks: 9, guess: 30, real: 72 },
  { key: 'engine', name: 'An own database engine', weeks: 20, guess: 80, real: 9 },
  { key: 'rules', name: 'Guardrails with good hints', weeks: 4, guess: 10, real: 24 },
  { key: 'docs', name: 'Instructions that work', weeks: 3, guess: 5, real: 21 },
] as const
export type Plan = (typeof plans)[number]['key']
export const weeks = 33
export function quarter(picked: readonly Plan[], asked: boolean, must: boolean) {
  const list = plans.filter((p) => picked.includes(p.key)),
    used = list.reduce((n, p) => n + p.weeks, 0) + (asked ? 2 : 0),
    // Whoever is forced uses it, but works around it wherever it doesn’t fit.
    share = must ? 0.6 : picked.includes('docs') ? 0.95 : 0.75
  return {
    used,
    over: Math.max(0, used - weeks),
    saved: used > weeks ? 0 : Math.round(list.reduce((n, p) => n + p.real, 0) * share),
    hoped: list.reduce((n, p) => n + p.guess, 0),
  }
}
