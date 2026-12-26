import type { Pod } from '../run/harbor/cluster.ts'
import { status } from '../run/harbor/kubectl.ts'
import { files, yard, type Yard } from './dock.ts'

// The models behind the third unit of Docker and Kubernetes. The lockers, the punch card, the two notes
// and the long Saturday ask the practice cluster. The nights and the drawn day are worked out here, by
// the rules of the CronJob controller and of the autoscaler.
const text = (o: unknown) => String(o ?? '')
const indent = (s: string, by: number) => s.replace(/^/gm, ' '.repeat(by))
const page = `page('/', () => 'Hive 4 weighs 31 kg')
listen(3000)`

// ——— Lockers: a pod that comes back to its own disk
const book = `page('/note', () => append('/data/notes', '31 kg;'))
page('/', () => has('/data/notes') ? read('/data/notes') : '')
listen(5432)`
export type Kind = 'Deployment' | 'StatefulSet'
export const sort = (kind: Kind) => `apiVersion: apps/v1
kind: ${kind}
metadata: {name: db}
spec:
  replicas: 3
${kind === 'StatefulSet' ? '  serviceName: db\n' : ''}  selector:
    matchLabels: {app: db}
  template:
    metadata:
      labels: {app: db}
    spec:
      containers:
        - name: db
          image: bees/db:1
          volumeMounts:
            - {name: data, mountPath: /data}
${
  kind === 'StatefulSet'
    ? `  volumeClaimTemplates:
    - metadata: {name: data}
      spec:
        accessModes: [ReadWriteOnce]
        resources: {requests: {storage: 1Gi}}`
    : `      volumes:
        - {name: data, emptyDir: {}}`
}`
export function lockers(kind: Kind): Yard {
  const y = yard(`${files({ 'db.js': book, 'db.yaml': sort(kind) })}
@kube
@image bees/db:1 db.js`)
  y.shell.run('kubectl apply -f db.yaml', false)
  y.shell.wait(20000)
  return y
}
const calm = (p: Pod) => p.ready && !p.dying
export const settled = (y: Yard, many: number) => {
  const all = y.crew.pods('default')
  return all.length === many && all.every(calm)
}
export type Locker = { name: string; node: string; notes: number; ready: boolean; going: boolean }
const diskOf = (name: string) => 'data-' + name
export const doors = (y: Yard): Locker[] =>
  y.crew
    .pods('default')
    .map((p) => {
      const said = calm(p) ? y.crew.ask({ pods: [p], port: 5432, ip: p.ip }, '/') : undefined
      return {
        name: p.name,
        node: p.node ?? '',
        notes: (said?.body.match(/;/g) ?? []).length,
        ready: calm(p),
        going: !!p.dying,
      }
    })
    .sort((a, b) => (a.name < b.name ? -1 : 1))
export const disks = (y: Yard) =>
  y.crew
    .all('PersistentVolumeClaim', 'default')
    .map((c) => c.name)
    .sort()
export const lonely = (y: Yard) => {
  const names = y.crew.pods('default').map((p) => diskOf(p.name))
  return disks(y).filter((d) => !names.includes(d))
}
export const jot = (y: Yard, name: string) => {
  const p = y.crew.pods('default').find((p) => p.name === name)
  if (p) y.crew.ask({ pods: [p], port: 5432, ip: p.ip }, '/note')
}
export const toss = (y: Yard, name: string) =>
  y.shell.run(`kubectl delete pod ${name} --wait=false --grace-period=1`, false)
export const crowd = (y: Yard, kind: Kind, many: number) =>
  y.shell.run(`kubectl scale ${kind.toLowerCase()}/db --replicas=${many}`, false)

// What was written into which pod before something happened, and what became of it
export type Books = {
  notes: Record<string, number>
  thrown: string[]
  away: string[]
  back: number
  shelf: number
  lost: number
}
export const books = (): Books => ({ notes: {}, thrown: [], away: [], back: 0, shelf: 0, lost: 0 })
export const remember = (b: Books, now: Locker[], thrown?: string): Books => {
  const notes = { ...b.notes }
  for (const d of now) if (d.ready && d.notes) notes[d.name] = d.notes
  return { ...b, notes, thrown: thrown && notes[thrown] ? [...b.thrown, thrown] : b.thrown }
}
export function balance(b: Books, kind: Kind, now: Locker[]): Books {
  const next = { ...b, notes: { ...b.notes }, thrown: [] as string[], away: [] as string[] }
  for (const [name, notes] of Object.entries(b.notes)) {
    const here = now.find((d) => d.name === name)
    // A StatefulSet keeps the disk for this name. A Deployment never uses the name again.
    if (!here && kind === 'StatefulSet') next.away.push(name)
    else if (!here || here.notes < notes) {
      next.lost++
      delete next.notes[name]
    } else if (b.thrown.includes(name)) next.back++
    else if (b.away.includes(name)) next.shelf++
  }
  return next
}

// ——— A night with jobs. All times are minutes after midnight.
export type Policy = 'Allow' | 'Forbid' | 'Replace'
export type Night = { every: number; policy: Policy; outage: boolean; backup: boolean }
export const dark = 360,
  slow = [120, 200] as const,
  away = [250, 305] as const
export const night: Night = { every: 20, policy: 'Allow', outage: false, backup: true }
// While the big backup runs, a report takes much longer.
export const takes = (n: Night, at: number) => (n.backup && at >= slow[0] && at < slow[1] ? 45 : 12)
export type Run = { due: number; from: number; to: number; cut: boolean; row: number }
export function shift(n: Night) {
  const runs: Run[] = [],
    skipped: number[] = []
  let handled = -1
  const awake = (t: number) => !n.outage || t < away[0] || t >= away[1]
  for (let t = 0; t < dark; t++) {
    if (!awake(t)) continue
    // The controller looks at the latest time that hasn’t been dealt with, and at that one only.
    const due = Math.floor(t / n.every) * n.every
    if (due <= handled) continue
    const busy = runs.filter((r) => r.from <= t && r.to > t)
    // A run that’s late keeps its place. As soon as the other one is done, it still starts.
    if (n.policy === 'Forbid' && busy.length) continue
    if (n.policy === 'Replace')
      for (const r of busy) {
        r.to = t
        r.cut = true
      }
    for (let d = handled < 0 ? 0 : handled + n.every; d < due; d += n.every) skipped.push(d)
    handled = due
    const taken = runs.filter((r) => r.to > t).map((r) => r.row)
    let row = 0
    while (taken.includes(row)) row++
    runs.push({ due, from: t, to: t + takes(n, t), cut: false, row })
  }
  let most = 0
  for (let t = 0; t < dark; t++)
    most = Math.max(most, runs.filter((r) => r.from <= t && r.to > t).length)
  return {
    runs,
    skipped,
    most,
    cut: runs.filter((r) => r.cut).length,
    done: runs.filter((r) => !r.cut && r.to <= dark).length,
    late: runs.filter((r) => r.from > r.due).length,
  }
}
export const clock = (min: number) =>
  `${Math.floor(min / 60)}:${String(Math.floor(min % 60)).padStart(2, '0')}`
export const plan = (n: Night) => `apiVersion: batch/v1
kind: CronJob
metadata: {name: report}
spec:
  schedule: "${n.every === 60 ? '0' : '*/' + n.every} * * * *"
  concurrencyPolicy: ${n.policy}`

// ——— A day drawn by hand
export type Team = { least: number; most: number; goal: number; boot: number }
export const minutes = 30,
  each = 20, // visitors a second that one pod can look after
  roof = 200,
  beat = 5
export const days = {
  quiet: { name: 'An ordinary day', line: [20, 24, 30, 36, 40, 44, 46, 44, 40, 34, 30] },
  paper: { name: 'The paper writes about you', line: [12, 12, 12, 160, 168, 160, 140, 110, 80, 50, 30] },
} as const
export type Day = keyof typeof days
// Eleven points become one value a minute.
export const spread = (line: readonly number[]) =>
  Array.from({ length: minutes + 1 }, (_, i) => {
    const x = (i / minutes) * (line.length - 1),
      k = Math.min(line.length - 2, Math.floor(x))
    return line[k] + (line[k + 1] - line[k]) * (x - k)
  })
export const team: Team = { least: 1, most: 12, goal: 80, boot: 40 }
export type Beat = {
  at: number
  load: number
  pods: number
  ready: number
  served: number
  want: number
}
export function day(load: readonly number[], t: Team) {
  const beats: Beat[] = []
  let pods = Array.from({ length: t.least }, () => 0)
  const wishes: { at: number; n: number }[] = []
  let lost = 0,
    all = 0,
    paid = 0,
    want = t.least,
    seen = 0
  const steps = (minutes * 60) / beat
  for (let i = 0; i <= steps; i++) {
    const at = i * beat,
      x = at / 60,
      k = Math.min(minutes - 1, Math.floor(x)),
      now = load[k] + (load[k + 1] - load[k]) * (x - k),
      ready = pods.filter((b) => b <= at).length,
      served = Math.min(now, ready * each)
    // Every 15 seconds, the autoscaler looks at numbers that are a little old themselves.
    if (i && at % 15 === 0) {
      // Pods that aren’t ready yet count as if they did nothing. That keeps it from adding too many.
      const use = seen / each,
        ratio = use / Math.max(1, ready) / (t.goal / 100),
        fair = use / pods.length / (t.goal / 100)
      let n = pods.length
      if (ratio > 1.1 && fair > 1.1) n = Math.ceil(use / (t.goal / 100) - 1e-9)
      else if (ratio < 0.9) n = Math.ceil(use / (t.goal / 100) - 1e-9)
      n = Math.max(t.least, Math.min(t.most, n))
      wishes.push({ at, n })
      // More right away, and at most twice as many or four more. Less only after five calm minutes.
      if (n > pods.length) want = Math.min(n, Math.max(pods.length * 2, pods.length + 4))
      else
        want = Math.min(pods.length, Math.max(...wishes.filter((w) => w.at > at - 300).map((w) => w.n)))
      if (want > pods.length)
        pods = [...pods, ...Array.from({ length: want - pods.length }, () => at + t.boot)]
      else if (want < pods.length) pods = pods.slice(0, want)
    }
    if (at % 15 === 0) seen = served
    beats.push({ at, load: now, pods: pods.length, ready, served, want })
    if (i < steps) {
      lost += (now - served) * beat
      all += now * beat
      paid += (pods.length * beat) / 60
    }
  }
  return {
    beats,
    lost: Math.round(lost),
    all: Math.round(all),
    paid: Math.round(paid),
    top: Math.max(...load),
    crowd: Math.max(...beats.map((b) => b.pods)),
  }
}

// ——— A punch card for the robot
export const verbs = ['get', 'list', 'create', 'patch', 'delete'] as const
export type Verb = (typeof verbs)[number]
export const goods = ['pods', 'pods/log', 'pods/exec', 'deployments', 'secrets'] as const
export type Good = (typeof goods)[number]
export type Punch = { holes: string[]; everywhere: boolean }
// Not every verb means something for every kind of thing.
export const fits = (v: Verb, g: Good) =>
  g === 'pods/log' ? v === 'get' : g === 'pods/exec' ? v === 'create' : true
export const punched = (): Punch => ({
  holes: goods.flatMap((g) => verbs.filter((v) => fits(v, g)).map((v) => `${v} ${g}`)),
  everywhere: true,
})
export function role({ holes, everywhere }: Punch) {
  const rows = goods
    .map((g) => [g, verbs.filter((v) => holes.includes(`${v} ${g}`))] as const)
    .filter(([, v]) => v.length)
  const kind = everywhere ? 'ClusterRole' : 'Role'
  return `apiVersion: rbac.authorization.k8s.io/v1
kind: ${kind}
metadata: {name: robot${everywhere ? '' : ', namespace: hives'}}
rules:${
    rows.length
      ? rows
          .map(
            ([g, v]) => `
  - apiGroups: ["${g === 'deployments' ? 'apps' : ''}"]
    resources: ["${g}"]
    verbs: [${v.map((x) => `"${x}"`).join(', ')}]`,
          )
          .join('')
      : ' []'
  }`
}
const binding = (everywhere: boolean) => `apiVersion: rbac.authorization.k8s.io/v1
kind: ${everywhere ? 'ClusterRoleBinding' : 'RoleBinding'}
metadata: {name: robot${everywhere ? '' : ', namespace: hives'}}
roleRef: {apiGroup: rbac.authorization.k8s.io, kind: ${everywhere ? 'ClusterRole' : 'Role'}, name: robot}
subjects:
  - {kind: ServiceAccount, name: robot, namespace: hives}`
const small = (room: string) => `apiVersion: v1
kind: Namespace
metadata: {name: ${room}}
---
apiVersion: v1
kind: Secret
metadata: {name: db, namespace: ${room}}
stringData: {password: honey}
---
apiVersion: apps/v1
kind: Deployment
metadata: {name: web, namespace: ${room}}
spec:
  replicas: 1
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - {name: web, image: bees/web:1}`
export const errands = {
  ship: {
    name: 'Bring version 2 to the cluster',
    run: 'kubectl set image deployment/web web=bees/web:2',
  },
  read: { name: 'Read what web is saying', run: 'kubectl logs deployment/web' },
} as const
export const tricks = {
  peek: { name: 'Read every password', run: 'kubectl get secrets -o yaml' },
  start: {
    name: 'Start a pod of its own, with the passwords inside',
    run: 'kubectl run spy --image=bees/web:1',
  },
  enter: { name: 'Step into a running box', run: 'kubectl exec deployment/web -- env' },
  wipe: { name: 'Delete the site', run: 'kubectl delete deployment web' },
  next: {
    name: 'Bring a version of its own to the room next door',
    run: 'kubectl set image deployment/web web=bees/web:2 -n shop',
  },
} as const
export type Tried = { ok: boolean; said: string }
export function rob(p: Punch) {
  const go = (line: string): Tried => {
    // Each attempt starts with a fresh cluster, because some of them leave a mess.
    const y = yard(`${files({
      'web.js': `console.log('Ready on port 3000')\n${page}`,
      'room.yaml': small('hives') + '\n---\n' + small('shop'),
      'role.yaml': role(p) + '\n---\n' + binding(p.everywhere),
    })}
@kube
@image bees/web:1 web.js
@image bees/web:2 web.js`)
    y.shell.run(
      'kubectl apply -f room.yaml\nkubectl create serviceaccount robot -n hives\nkubectl apply -f role.yaml',
      false,
    )
    y.shell.wait(6000)
    const all = y.shell.run(
      `${line}${line.includes(' -n ') ? '' : ' -n hives'} --as=system:serviceaccount:hives:robot`.replace(
        / -- env( .*)$/,
        '$1 -- env',
      ),
      false,
    )
    const bad = all.map((e) => e.error?.text).find(Boolean)
    return {
      ok: !y.shell.code(),
      said:
        bad ??
        all
          .map((e) => e.out ?? '')
          .join('')
          .trim(),
    }
  }
  const each = <K extends string>(o: Record<K, { run: string }>) =>
    Object.fromEntries(Object.entries<{ run: string }>(o).map(([k, v]) => [k, go(v.run)])) as Record<
      K,
      Tried
    >
  return { errands: each(errands), tricks: each(tricks) }
}

// ——— Git on the left, the cluster on the right, and a robot between them
export type Commit = { id: string; say: string; v: number; copies: number }
export type Loop = {
  y: Yard
  log: Commit[]
  // The commit that the robot has brought to the cluster
  at: number
  robot: boolean
  heal: boolean
  healed: number
  undone: number
  mins: number
  last?: string
}
const ids = [
  '4be1c07',
  '9d3f2aa',
  '71c08e5',
  'c5a9b13',
  '0f6d8d2',
  'e82b440',
  '36fa91c',
  'b04e7d9',
  '5a1cc38',
]
export const wish = (c: Commit) => `apiVersion: apps/v1
kind: Deployment
metadata: {name: web}
spec:
  replicas: ${c.copies}
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - name: web
          image: bees/web:${c.id}`
const bring = (l: Loop, c: Commit) => {
  // Every commit has an image of its own, named after it.
  l.y.shell.put('/home/ann/web.yaml', { text: wish(c), owner: 'ann' })
  l.y.shell.run('kubectl apply -f web.yaml', false)
}
export function loop(): Loop {
  const first: Commit = { id: ids[0], say: 'Show the weight', v: 1, copies: 3 }
  const y = yard(`web.js=${page.replaceAll('\n', '\\n')}
@kube
${ids.map((i) => `@image bees/web:${i} web.js`).join('\n')}`)
  const l: Loop = { y, log: [first], at: 0, robot: true, heal: false, healed: 0, undone: 0, mins: 0 }
  bring(l, first)
  y.shell.wait(8000)
  return l
}
export const real = (l: Loop) => {
  const d = l.y.crew.get('Deployment', 'default', 'web'),
    spec = d?.y.spec as
      { replicas: number; template: { spec: { containers: { image: string }[] } } } | undefined
  return spec && { copies: spec.replicas, id: spec.template.spec.containers[0].image.split(':')[1] }
}
export const same = (l: Loop) => {
  const r = real(l),
    c = l.log.at(-1)!
  return !!r && r.copies === c.copies && r.id === c.id
}
const added = (l: Loop, c: Omit<Commit, 'id'>): Loop =>
  l.log.length >= ids.length
    ? l
    : { ...l, log: [...l.log, { ...c, id: ids[l.log.length] }], last: undefined }
const news = ['Show pounds, too', 'Bigger numbers', 'A picture for each hive', 'Faster start']
export const release = (l: Loop) => {
  const c = l.log.at(-1)!,
    v = Math.max(...l.log.map((x) => x.v)) + 1
  return added(l, { say: news[(v - 2) % news.length], v, copies: c.copies })
}
export const grow = (l: Loop) => {
  const c = l.log.at(-1)!,
    copies = c.copies >= 5 ? 3 : 5
  return added(l, { say: `${copies} copies of web`, v: c.v, copies })
}
export const revert = (l: Loop) => {
  const c = l.log.at(-1)!,
    old = l.log.at(-2)
  return old
    ? {
        ...added(l, { say: `Take back “${c.say}”`, v: old.v, copies: old.copies }),
        undone: l.undone + 1,
      }
    : l
}
export const meddle = (l: Loop, how: 'less' | 'gone'): Loop => {
  l.y.shell.run(
    how === 'less' ? 'kubectl scale deployment/web --replicas=1' : 'kubectl delete deployment web',
    false,
  )
  l.y.shell.wait(4000)
  return { ...l, last: undefined }
}
// Three minutes later, the robot has been there once.
export function round(l: Loop): Loop {
  const next = { ...l, mins: l.mins + 3 }
  l.y.shell.wait(60000)
  if (!l.robot) return { ...next, last: 'off' }
  const top = l.log.length - 1
  if (l.at !== top) {
    bring(l, l.log[top])
    Object.assign(next, { at: top, last: 'new' })
  } else if (!same(l) && l.heal) {
    bring(l, l.log[top])
    Object.assign(next, { healed: l.healed + 1, last: 'healed' })
  } else next.last = same(l) ? 'same' : 'saw'
  l.y.shell.wait(120000)
  return next
}

// ——— The first warm Saturday: twelve minutes in the practice cluster
export type Safety = { copies: number; grow: boolean; ask: boolean; again: boolean }
export type Slice = {
  at: number
  rate: number
  ok: number
  failed: number
  pods: {
    id: string
    node: number
    v: number
    face: 'ready' | 'late' | 'starting' | 'leaving' | 'lost' | 'waiting'
  }[]
}
export const events = { paper: 120, power: 330, ship: 510 } as const
export const length = 720
export const rate = (at: number) => (at < events.paper ? 5 : at < 420 ? 50 : 25)
const site = `sleep(4)
page('/healthz', () => 'ok')
page('/', () => {
  work(40)
  return 'Hive 4 weighs 31 kg'
})
listen(3000)`
export const wanted = (s: Safety) => `apiVersion: apps/v1
kind: Deployment
metadata: {name: web}
spec:
${s.grow ? '' : `  replicas: ${s.copies}\n`}  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - name: web
          image: bees/web:1
          resources:
            requests: {cpu: 500m, memory: 128Mi}${
              s.ask
                ? '\n' +
                  indent(
                    `readinessProbe:
  httpGet: {path: /healthz, port: 3000}
  periodSeconds: 2`,
                    10,
                  )
                : ''
            }${
              s.grow
                ? `
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: {name: web}
spec:
  scaleTargetRef: {apiVersion: apps/v1, kind: Deployment, name: web}
  minReplicas: ${s.copies}
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: {type: Utilization, averageUtilization: 50}`
                : ''
            }`
export function saturday(s: Safety) {
  const every = 15
  const y = yard(`${files({ 'web.js': site, 'web.yaml': wanted(s) })}
@kube metrics
@image bees/web:1 web.js
@image bees/web:2 web.js`)
  y.shell.run(
    `kubectl apply -f web.yaml
kubectl expose deployment web --port=80 --target-port=3000`,
    false,
  )
  y.shell.wait(40000)
  const c = y.crew,
    names = c.nodes.filter((n) => !n.master).map((n) => n.name),
    load = {
      rate: 5,
      url: 'http://web',
      ok: 0,
      failed: 0,
      history: [],
      shed: 0,
      again: s.again,
    } as (typeof c.loads)[number]
  c.loads.push(load)
  y.shell.wait(4000)
  load.ok = load.failed = 0
  const slices: Slice[] = []
  let ok = 0,
    failed = 0
  // The machine with the most pods goes dark. Bad luck is never fair.
  let dead = -1
  for (let at = 0; at < length; at += every) {
    load.rate = rate(at)
    if (at === events.power) {
      const count = names.map((n) => c.pods('default').filter((p) => p.node === n).length)
      dead = count.indexOf(Math.max(...count))
      c.nodes.find((n) => n.name === names[dead])!.up = false
    }
    if (at === events.ship) y.shell.run('kubectl set image deployment/web web=bees/web:2', false)
    y.shell.wait(every * 1000)
    slices.push({
      at,
      rate: load.rate,
      ok: Math.round(load.ok - ok),
      failed: Math.round(load.failed - failed),
      pods: c.pods('default').map((p) => ({
        id: p.name,
        node: names.indexOf(p.node ?? ''),
        v: +text((p.y.spec as { containers: { image: string }[] }).containers[0].image).split(':')[1],
        face:
          p.node && names.indexOf(p.node) === dead
            ? 'lost'
            : p.dying
              ? 'leaving'
              : !p.node
                ? 'waiting'
                : p.ready
                  ? p.cans.some((x) => x.box?.proc.ports.has(3000))
                    ? 'ready'
                    : 'late'
                  : 'starting',
      })),
    })
    ok = load.ok
    failed = load.failed
  }
  const all = load.ok + load.failed
  return {
    slices,
    dead,
    names,
    lost: Math.round(load.failed),
    all: Math.round(all),
    share: (load.ok / all) * 100,
    bad: c.pods('default').map(status),
  }
}
