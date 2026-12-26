import { status } from '../run/harbor/kubectl.ts'
import { files, yard, type Yard } from './dock.ts'

// The models behind the second unit of Docker and Kubernetes. Except for the board with the notes, all of
// them ask the same practice cluster as the code editor.
const page = `page('/', () => 'Hive 4 weighs 31 kg')
listen(3000)
console.log('Ready on port 3000')`

// ——— Notes on a board: nobody gives orders, and everybody looks after one kind of note
export const staff = {
  control: { name: 'Controllers', job: 'compare the wish with what’s there' },
  plan: { name: 'Scheduler', job: 'gives each pod a machine' },
  hands: { name: 'Kubelets', job: 'start and stop boxes on their machine' },
} as const
export type Role = keyof typeof staff
export type Sticky = { id: string; on?: number; runs: boolean; going: boolean }
export type Wall = {
  want: number
  // What the ReplicaSet was told. Undefined, until somebody has written that note.
  told?: number
  pods: Sticky[]
  off: Role[]
  count: number
  last?: { who: Role; say: string }
}
export const rooms = ['north', 'south', 'west']
export const wall = (want = 3): Wall => ({ want, pods: [], off: [], count: 0 })
const letters = [
  'x7k2p',
  'q9d4m',
  'b5n8w',
  'h2v6t',
  'z4c9j',
  'f8r3s',
  'm6g2k',
  'd3w7x',
  't9p5b',
  'k4j8n',
]
export const running = (w: Wall) => w.pods.filter((p) => p.runs && !p.going).length
export const waiting = (w: Wall) => w.pods.filter((p) => p.on === undefined && !p.going).length
// The next thing somebody would do. Each of them only reads the board and never talks to the others.
export function step(w: Wall): Wall | undefined {
  const here = (r: Role) => !w.off.includes(r)
  const does = (who: Role, say: string, next: Partial<Wall>): Wall => ({
    ...w,
    ...next,
    last: { who, say },
  })
  const swap = (id: string, next: Partial<Sticky>) =>
    w.pods.map((p) => (p.id === id ? { ...p, ...next } : p))
  if (here('control')) {
    if (w.told !== w.want)
      return does(
        'control',
        w.told === undefined
          ? `There’s a Deployment without a ReplicaSet. I write one: ${w.want} pods, please.`
          : `The Deployment says ${w.want} now. I change the number on the ReplicaSet.`,
        { told: w.want },
      )
    const live = w.pods.filter((p) => !p.going)
    if (live.length < w.told)
      return does(
        'control',
        `${w.told} are wanted, and I count ${live.length}. I pin up one more note.`,
        {
          pods: [
            ...w.pods,
            { id: letters[w.count % 10] + (w.count > 9 ? w.count : ''), runs: false, going: false },
          ],
          count: w.count + 1,
        },
      )
    if (live.length > w.told) {
      // The youngest goes first, and one that doesn’t run yet before all others.
      const p = live.find((p) => !p.runs) ?? live.at(-1)!
      return does('control', `${w.told} are wanted, and I count ${live.length}. ${p.id} can go.`, {
        pods: p.on === undefined ? w.pods.filter((x) => x !== p) : swap(p.id, { going: true }),
      })
    }
  }
  if (here('plan')) {
    const p = w.pods.find((p) => p.on === undefined && !p.going)
    if (p) {
      const load = rooms.map((_, i) => w.pods.filter((x) => x.on === i).length),
        on = load.indexOf(Math.min(...load))
      return does(
        'plan',
        `${p.id} has no machine yet. ${rooms[on]} has the most room, so I write that on it.`,
        {
          pods: swap(p.id, { on }),
        },
      )
    }
  }
  if (here('hands')) {
    const gone = w.pods.find((p) => p.going)
    if (gone)
      return does('hands', `${gone.id} is crossed out. I stop the box and take the note down.`, {
        pods: w.pods.filter((p) => p !== gone),
      })
    const p = w.pods.find((p) => p.on !== undefined && !p.runs)
    if (p)
      return does(
        'hands',
        `A note with my name on it: ${p.id}. I fetch the image on ${rooms[p.on!]} and start it.`,
        {
          pods: swap(p.id, { runs: true }),
        },
      )
  }
}
export const cross = (w: Wall, id: string): Wall => ({
  ...w,
  pods: w.pods.flatMap((p) => (p.id !== id ? [p] : p.on === undefined ? [] : [{ ...p, going: true }])),
  last: undefined,
})

// ——— One name in front of changing addresses
export const picks = ['app: hives', 'app: web'] as const
export const ports = [80, 3000] as const
export type Way = { pick: (typeof picks)[number]; port: (typeof ports)[number] }
const web = `page('/', () => 'Hive 4 weighs 31 kg')
page('/healthz', () => { if (has('/tmp/busy')) throw Error('busy'); return 'ok' })
listen(3000)`
export const service = (w: Way) => `apiVersion: v1
kind: Service
metadata: {name: web}
spec:
  selector: {${w.pick}}
  ports:
    - port: 80
      targetPort: ${w.port}`
const probe = `          readinessProbe:
            httpGet: {path: /healthz, port: 3000}
            periodSeconds: 1
            failureThreshold: 1`
const deployment = (o: {
  name?: string
  image?: string
  many?: number
  more?: string
  pod?: string
}) => {
  const name = o.name ?? 'web'
  return `apiVersion: apps/v1
kind: Deployment
metadata: {name: ${name}}
spec:
  replicas: ${o.many ?? 3}
  selector:
    matchLabels: {app: ${name}}
  template:
    metadata:
      labels: {app: ${name}}
    spec:
${o.pod ? o.pod + '\n' : ''}      containers:
        - name: ${name}
          image: ${o.image ?? 'bees/web:1'}
${o.more ?? ''}`.trimEnd()
}
const ingress = `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata: {name: hives}
spec:
  rules:
    - host: hives.example
      http:
        paths:
          - path: /
            pathType: Prefix
            backend: {service: {name: web, port: {number: 80}}}`
export const street = `${files({
  'web.js': web,
  'web.yaml': deployment({ more: probe }),
  'ingress.yaml': ingress,
})}
@kube ingress
@image bees/web:1 web.js`
export function lead(y: Yard, w: Way) {
  y.shell.put('/home/ann/service.yaml', { text: service(w) + '\n', owner: 'ann' })
  y.shell.run('kubectl apply -f .', false)
  y.shell.wait(y.crew.pods('default').some((p) => p.ready) ? 2000 : 9000)
}
export type Leg = { from: string; to: string; ok: boolean; say: string }
export function call(y: Yard, w: Way): { legs: Leg[]; ip?: string; ok: boolean } {
  const a = y.crew.fetch('http://hives.example/'),
    s = y.crew.get('Service', 'default', 'web')!,
    open = y.crew.endpoints(s).length,
    legs: Leg[] = [
      {
        from: 'Browser',
        to: 'hives.example',
        ok: true,
        say: 'The Ingress knows this name: go to the Service web.',
      },
    ]
  legs.push({
    from: 'Ingress',
    to: 'web, port 80',
    ok: open > 0,
    say: open
      ? `Behind this name, ${open} ${open === 1 ? 'pod is' : 'pods are'} ready.`
      : y.crew.matches(s).length
        ? 'All pods with this label are busy. There’s nobody to pass it on to. Error 503.'
        : `No pod carries the label ${w.pick}. There’s nobody to pass it on to. Error 503.`,
  })
  if (!open) return { legs, ok: false }
  const ok = a?.status === 200
  legs.push({
    from: 'Service',
    to: `${a?.pod?.ip ?? 'pod'}, port ${w.port}`,
    ok,
    say: ok
      ? `It answers: “${a!.body.trim()}”`
      : `Nobody in the pod listens on port ${w.port}. Error 502.`,
  })
  return { legs, ip: ok ? a?.pod?.ip : undefined, ok }
}

// ——— One image, two rooms: where a setting comes from, and when it arrives
export const ways = {
  env: { name: 'as a variable', path: 'env' },
  file: { name: 'as a folder of files', path: 'volumeMounts' },
  one: { name: 'as one single file', path: 'subPath' },
} as const
export type How = keyof typeof ways
export type Unit = 'kg' | 'lb'
const scales = `const unit = () => has('/etc/hives/unit') ? read('/etc/hives/unit') : env.UNIT
page('/', () => unit() === 'lb' ? 'Hive 4 weighs 68 lb' : 'Hive 4 weighs 31 kg')
listen(3000)`
const taking: Record<How, string> = {
  env: `          env:
            - name: UNIT
              valueFrom:
                configMapKeyRef: {name: settings, key: unit}`,
  file: `          volumeMounts:
            - {name: settings, mountPath: /etc/hives}
      volumes:
        - name: settings
          configMap: {name: settings}`,
  one: `          volumeMounts:
            - name: settings
              mountPath: /etc/hives/unit
              subPath: unit
      volumes:
        - name: settings
          configMap: {name: settings}`,
}
export const taker = (how: How) => {
  const [box, pod] = taking[how].split('\n      volumes:')
  return box.replace(/^ {10}/gm, '') + (pod ? '\nvolumes:' + pod.replace(/^ {6}/gm, '') : '')
}
export const note = (unit: Unit) => `apiVersion: v1
kind: ConfigMap
metadata: {name: settings}
data:
  unit: ${unit}`
export const spots = ['test', 'live'] as const
export function flat(how: How) {
  const y = yard(`${files({
    'web.js': scales,
    'web.yaml': deployment({ many: 1, more: taking[how] }),
    'settings.yaml': note('kg'),
  })}
@kube
@image bees/web:1 web.js`)
  for (const s of spots)
    y.shell.run(
      `kubectl create namespace ${s} && kubectl apply -n ${s} -f settings.yaml -f web.yaml`,
      false,
    )
  y.shell.wait(9000)
  return y
}
export function pin(y: Yard, spot: string, unit: Unit) {
  y.shell.put('/home/ann/settings.yaml', { text: note(unit) + '\n', owner: 'ann' })
  y.shell.run(`kubectl apply -n ${spot} -f settings.yaml`, false)
}
export function screen(y: Yard, spot: string) {
  const p = y.crew.pods(spot).find((p) => p.ready && !p.dying)
  return p
    ? (
        y.crew.fetch(p.ip + ':3000/') ?? y.crew.ask({ pods: [p], port: 3000, ip: p.ip }, '/')
      )?.body.trim()
    : undefined
}
export function restart(y: Yard, spot: string) {
  y.shell.run(`kubectl rollout restart deployment web -n ${spot}`, false)
  y.shell.wait(8000)
}

// ——— Who sits where: two rounds for every guest
export type Guest = { name: string; cpu: number; mem: number; app: string; gpu?: boolean }
export const guests: Guest[] = [
  { name: 'db', cpu: 0.5, mem: 3, app: 'db' },
  { name: 'api-1', cpu: 1, mem: 1, app: 'api' },
  { name: 'video', cpu: 1, mem: 2, app: 'video', gpu: true },
  { name: 'web-1', cpu: 0.5, mem: 0.5, app: 'web' },
  { name: 'web-2', cpu: 0.5, mem: 0.5, app: 'web' },
  { name: 'web-3', cpu: 0.5, mem: 0.5, app: 'web' },
  { name: 'api-2', cpu: 1, mem: 1, app: 'api' },
  { name: 'report', cpu: 3, mem: 1, app: 'report' },
]
export type House = { report: number; apart: boolean; pass: boolean }
export const house: House = { report: 3, apart: false, pass: false }
export const tables = ['worker-1', 'worker-2', 'worker-3', 'worker-gpu'].map((n, i) => ({
  name: n,
  say: i === 3 ? 'video card' : 'plain',
}))
const seat = (g: Guest, h: House) => `apiVersion: v1
kind: Pod
metadata:
  name: ${g.name}
  labels: {app: ${g.app}}
spec:${
  g.gpu
    ? '\n  nodeSelector: {gpu: "yes"}' +
      (h.pass ? '\n  tolerations:\n    - {key: gpu, operator: Exists, effect: NoSchedule}' : '')
    : ''
}${
  g.app === 'web' && h.apart
    ? `\n  topologySpreadConstraints:
    - maxSkew: 1
      topologyKey: kubernetes.io/hostname
      whenUnsatisfiable: DoNotSchedule
      labelSelector:
        matchLabels: {app: web}`
    : ''
}
  containers:
    - name: main
      image: bees/web:1
      resources:
        requests: {cpu: ${g.name === 'report' ? h.report : g.cpu}, memory: ${g.mem}Gi}`
export type Round = { no?: string; points?: number; free: { cpu: number; mem: number } }
export type Seating = {
  // For each guest: the rounds as the scheduler saw them, and the machine
  rows: { guest: Guest; rounds: Round[]; at?: number }[]
  pairs: number
}
const plain: [RegExp, string][] = [
  [/cpu/, 'not enough CPU'],
  [/memory/, 'not enough memory'],
  [/taint/, 'reserved for others'],
  [/affinity\/selector/, 'has no video card'],
  [/spread/, 'web is there already'],
]
export function seating(h: House): Seating {
  const y = yard(`${files({ 'web.js': page })}
@kube workers=4 cpu=2 mem=4
@image bees/web:1 web.js`)
  const names = y.crew.nodes.filter((n) => !n.master).map((n) => n.name),
    c = y.crew
  y.shell.run(
    `kubectl label node ${names[3]} gpu=yes && kubectl taint node ${names[3]} gpu=yes:NoSchedule`,
    false,
  )
  const rows = guests.map((guest) => {
    c.parts.scheduler = false
    y.shell.put('/home/ann/pod.yaml', { text: seat(guest, h) + '\n', owner: 'ann' })
    y.shell.run('kubectl apply -f pod.yaml', false)
    const p = c.pods('default').find((p) => p.name === guest.name)!,
      nodes = names.map((n) => c.nodes.find((x) => x.name === n)!)
    const rounds = nodes.map((n): Round => {
      const no = c.obstacle(p, n),
        u = c.used(n)
      return {
        no: no && (plain.find(([r]) => r.test(no))?.[1] ?? no),
        points: no ? undefined : Math.round(c.score(p, n) * 2),
        free: { cpu: n.cpu - u.cpu, mem: (n.mem - u.mem) / 1024 },
      }
    })
    c.parts.scheduler = true
    y.shell.wait(1500)
    const at = names.indexOf(p.node ?? '')
    return { guest, rounds, at: at < 0 ? undefined : at }
  })
  const spots = rows.filter((r) => r.guest.app === 'web').map((r) => r.at)
  return { rows, pairs: spots.length - new Set(spots).size }
}

// ——— Three evenings on film
export const evenings = {
  good: { name: 'A new version', say: 'Version 2 is out, and it works.' },
  bad: { name: 'A broken version', say: 'Version 3 starts, but never answers.' },
  empty: {
    name: 'New Linux on all machines',
    say: 'One machine after the other is emptied and restarted.',
  },
} as const
export type Evening = keyof typeof evenings
export type Care = { copies: number; ask: boolean; keep: boolean }
export type Face = 'none' | 'starting' | 'ready' | 'late' | 'leaving' | 'broken'
export type Frame = {
  at: number
  pods: { id: string; node: number; v: number; face: Face }[]
  ok: number
  failed: number
  closed: number
}
export type Film = { frames: Frame[]; lost: number; served: number; stuck: boolean; up: number }
const guest = (
  v: number,
) => `${v === 3 ? 'console.log("Waiting for a license")\nsleep(9999)' : 'sleep(3)'}
page('/', () => 'Hive 4 weighs 31 kg')
listen(3000)`
export const cares = {
  ask: `readinessProbe:
  httpGet: {path: /, port: 3000}
  periodSeconds: 1`,
  keep: `kind: PodDisruptionBudget
spec:
  minAvailable: 1
  selector:
    matchLabels: {app: web}`,
} as const
const inside = (s: string, by: number) => s.replace(/^/gm, ' '.repeat(by))
export function film(evening: Evening, care: Care): Film {
  const frames: Frame[] = []
  let began = 0,
    from = { ok: 0, failed: 0 },
    names: string[] = [],
    rolling = false
  const y: Yard = yard(
    `${files({
      'v1.js': guest(1),
      'v2.js': guest(2),
      'v3.js': guest(3),
      'web.yaml': `${deployment({ many: care.copies, more: care.ask ? inside(cares.ask, 10) : '' })}
---
${service({ pick: 'app: web', port: 3000 })}`,
      'budget.yaml': `apiVersion: policy/v1\n${cares.keep.replace('spec:', 'metadata: {name: web}\nspec:')}`,
    })}
@kube
@image bees/web:1 v1.js
@image bees/web:2 v2.js
@image bees/web:3 v3.js`,
    () => rolling && shoot(),
  )
  const c = y.crew,
    load = {
      rate: 20,
      url: 'http://web',
      ok: 0,
      failed: 0,
      history: [],
      shed: 0,
    } as (typeof c.loads)[number]
  const shoot = () => {
    const at = (c.now() - began) / 1000
    if (at < frames.length * 2) return
    frames.push({
      at: frames.length * 2,
      pods: c.pods('default').map((p) => ({
        id: p.name,
        node: names.indexOf(p.node ?? ''),
        v: +String((p.y.spec as { containers: { image: string }[] }).containers[0].image).split(':')[1],
        face: (p.dying
          ? 'leaving'
          : /Error|BackOff/.test(status(p))
            ? 'broken'
            : !p.cans.some((x) => x.state.kind === 'running')
              ? 'starting'
              : // Without a probe, a box counts as ready as soon as it runs, whether it answers or not.
                !p.cans.some((x) => x.box?.proc.ports.has(3000))
                ? p.ready
                  ? 'late'
                  : 'starting'
                : p.ready
                  ? 'ready'
                  : 'starting') as Face,
      })),
      ok: load.ok - from.ok,
      failed: load.failed - from.failed,
      closed: c.nodes.filter((n) => !n.master).findIndex((n) => n.cordoned),
    })
    from = { ok: load.ok, failed: load.failed }
  }
  // One second after the other, so that no picture is left out
  const wait = (secs: number) => {
    for (let i = 0; i < secs; i++) y.shell.wait(1000)
  }
  names = c.nodes.filter((n) => !n.master).map((n) => n.name)
  y.shell.run('kubectl apply -f web.yaml' + (care.keep ? ' -f budget.yaml' : ''), false)
  y.shell.wait(20000)
  c.loads.push(load)
  y.shell.wait(4000)
  load.ok = load.failed = 0
  began = c.now()
  rolling = true
  shoot()
  let stuck = false
  if (evening === 'empty')
    for (const n of names) {
      y.shell.run(`kubectl drain ${n} --ignore-daemonsets --timeout=24s`, false)
      if ((stuck = !!y.shell.code())) break
      y.shell.run(`kubectl uncordon ${n}`, false)
    }
  else y.shell.run(`kubectl set image deployment/web web=bees/web:${evening === 'good' ? 2 : 3}`, false)
  wait(evening === 'empty' ? 8 : 24)
  rolling = false
  return {
    frames,
    lost: Math.round(load.failed),
    served: Math.round(load.ok),
    stuck,
    up: frames.at(-1)!.pods.filter((p) => p.face === 'ready').length,
  }
}

// ——— A desk with four broken things
const upset = {
  web: page,
  api: `if (!env.DB_HOST) throw Error('DB_HOST is missing')
page('/', () => 'ok')
listen(3000)`,
  db: `page('/', () => 'ok')
listen(5432)`,
  scale: `page('/', () => 'ok')
listen(3000)
console.log('Listening on port 3000')`,
}
export type Part = keyof typeof upset
export const parts = Object.keys(upset) as Part[]
export const plans: Record<Part, string> = {
  web: deployment({ image: 'bees/web:11', many: 1 }),
  api: deployment({
    name: 'api',
    image: 'bees/api:1',
    many: 1,
    more: `          env:
            - {name: DB_HOTS, value: db}`,
  }),
  db: deployment({
    name: 'db',
    image: 'bees/db:1',
    many: 1,
    more: `          resources:
            requests: {memory: 64Gi}`,
  }),
  scale: deployment({
    name: 'scale',
    image: 'bees/scale:1',
    many: 1,
    more: `          readinessProbe:
            httpGet: {path: /, port: 8080}
            periodSeconds: 2`,
  }),
}
export const clinic = `${files({
  ...Object.fromEntries(parts.map((p) => [p + '.js', upset[p]])),
  ...Object.fromEntries(parts.map((p) => [p + '.yaml', plans[p]])),
})}
@kube
${parts.map((p) => `@image bees/${p}:1 ${p}.js`).join('\n')}`
export function open(y: Yard) {
  y.shell.run('kubectl apply -f .', false)
  y.shell.wait(60000)
}
export function health(y: Yard, part: Part) {
  const list = y.crew.pods('default').filter((p) => p.name.startsWith(part + '-') && !p.dying),
    p = list.find((p) => p.ready) ?? list.at(-1)
  return {
    ok: !!p?.ready,
    say: p ? status(p) : 'nothing there',
    ready: p?.ready ? '1/1' : '0/1',
    node: p?.node,
    again: p?.cans[0]?.restarts ?? 0,
  }
}
