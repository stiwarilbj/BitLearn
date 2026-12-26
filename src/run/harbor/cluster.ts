import { join as path_, file, full, hash, known, travel, weight, type Image } from './images.ts'
import {
  open,
  StartError,
  store,
  type Answer,
  type Box,
  type Mount,
  type Net,
  type Store,
} from './box.ts'
import { copy, cores, deep, dict, dicts, list, mebi, num, pack, picks, text, unpack } from './kinds.ts'
import { toYaml, type Dict, type Yaml } from './yaml.ts'

// A small Kubernetes. Objects are kept as they were written, and once a second each part of the system
// looks at them and does one small thing: controllers, the scheduler, and a kubelet on every node.
export type Thing = {
  kind: string
  name: string
  ns: string
  y: Dict
  born: number
  uid: string
  owner?: Thing
  last?: Dict
  dying?: number
}
export type Ended = { reason: string; code: number; began: number; at: number }
export type Can = {
  name: string
  spec: Dict
  init?: boolean
  box?: Box
  state:
    | { kind: 'waiting'; reason: string; message?: string }
    | { kind: 'running'; at: number }
    | ({ kind: 'terminated' } & Ended)
  last?: Ended
  restarts: number
  ready: boolean
  // The next moment when something happens: a pull is done, or a pause is over
  due: number
  pulls: number
  pulled?: boolean
  probes: Record<string, { due: number; bad: number; good: number; ok?: boolean }>
  log: { at: number; text: string; bad?: boolean }[]
  old: { at: number; text: string; bad?: boolean }[]
}
export type Pod = Thing & {
  node?: string
  ip: string
  phase: 'Pending' | 'Running' | 'Succeeded' | 'Failed'
  why?: string
  cans: Can[]
  inits: Can[]
  ready: boolean
  readyAt: number
  began?: number
  scratch: Map<string, Store>
  maps: Map<string, { at: number; data: Dict }>
  // Belongs to the system and never changes
  fixed?: boolean
  // Traffic: requests that wait, that were answered in the last second, and their processor time
  queue: number
  served: number
  cpu: number
  until?: number
  toldStuck?: number
}
export type Node = {
  name: string
  cpu: number
  mem: number
  labels: Dict
  taints: { key: string; value?: string; effect: string }[]
  up: boolean
  lost?: number
  ready: boolean
  cordoned: boolean
  images: Map<string, Image>
  master?: boolean
  version: string
  count: number
  files: Map<string, Store>
}
export type Happening = {
  first: number
  at: number
  count: number
  type: 'Normal' | 'Warning'
  reason: string
  message: string
  from: string
  kind: string
  name: string
  ns: string
  box?: string
}
export type Load = {
  rate: number
  url: string
  ok: number
  failed: number
  from?: Pod
  history: { at: number; ok: number; failed: number; ms: number }[]
  shed: number
  // The door tries another pod if the first one doesn't answer at all
  again?: boolean
}
export type Options = {
  workers?: number
  cpu?: number
  mem?: number
  zones?: boolean
  cloud?: boolean
  ingress?: boolean
  metrics?: boolean
  bare?: boolean
  names?: string[]
}
export type Cluster = ReturnType<typeof cluster>
export const DAY = 864e5
export const labels = (t: Thing) => dict(deep(t.y, 'metadata.labels'))
export const spec = (t: Thing) => dict(t.y.spec)
export const key = (kind: string, ns: string, name: string) => `${kind}/${ns}/${name}`
// 25% of 4, or simply 1
export const share = (v: Yaml | undefined, of: number, up: boolean) =>
  typeof v === 'string' && v.endsWith('%')
    ? Math[up ? 'ceil' : 'floor']((parseFloat(v) / 100) * of)
    : num(v)
const letters = 'bcdfghjklmnpqrstvwxz2456789'
export const tail = (seed: string, long: number) =>
  [...hash(seed, long * 2)].reduce<string>(
    (t, c, i, a) => (i % 2 ? t + letters[parseInt(a[i - 1] + c, 16) % letters.length] : t),
    '',
  )
// */5 2-4 * * 1: is this minute one of them?
export function due(schedule: string, ms: number) {
  const d = new Date(ms),
    now = [d.getUTCMinutes(), d.getUTCHours(), d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCDay()],
    from = [0, 0, 1, 1, 0],
    to = [59, 23, 31, 12, 6]
  const every: Record<string, string> = {
    '@hourly': '0 * * * *',
    '@daily': '0 0 * * *',
    '@weekly': '0 0 * * 0',
    '@monthly': '0 0 1 * *',
  }
  const five = (every[schedule] ?? schedule).trim().split(/\s+/)
  const fits = five.map((f, i) =>
    f.split(',').some((p) => {
      const [range, step] = p.split('/')
      const [a, b] = range === '*' ? [from[i], to[i]] : range.split('-').map(Number)
      const end = b ?? (step ? to[i] : a)
      const v = i === 4 && now[i] === 0 && a === 7 ? 7 : now[i]
      return v >= a && v <= end && (v - a) % (step ? +step : 1) === 0
    }),
  )
  // If both days are given, one of them is enough.
  const days = five[2] !== '*' && five[4] !== '*' ? fits[2] || fits[4] : fits[2] && fits[4]
  return fits[0] && fits[1] && fits[3] && days
}

export function cluster(o: Options = {}, remote: Map<string, Image> = new Map()) {
  const things = new Map<string, Thing>(),
    events: Happening[] = [],
    nodes: Node[] = [],
    loads: Load[] = []
  // Switched off in one of the models, to show what each part does
  const parts = { api: true, controllers: true, scheduler: true }
  const disks = new Map<string, { store: Store; zone?: string; node?: string; used?: string }>()
  let now = 0,
    count = 0,
    turn = 0,
    last = 0
  const metrics = new Map<string, { cpu: number; mem: number; at: number }>()
  const wants = new Map<string, { at: number; n: number }[]>()

  // ——— Objects
  const all = (kind: string, ns?: string) =>
    [...things.values()].filter((t) => t.kind === kind && (!ns || t.ns === ns))
  const get = (kind: string, ns: string, name: string) => things.get(key(kind, ns, name))
  const pods = (ns?: string) => all('Pod', ns) as Pod[]
  const tell = (
    t: { kind: string; name: string; ns: string },
    reason: string,
    message: string,
    from: string,
    type: 'Normal' | 'Warning' = 'Normal',
    box?: string,
  ) => {
    const old = events.find(
      (e) =>
        e.kind === t.kind &&
        e.name === t.name &&
        e.ns === t.ns &&
        e.reason === reason &&
        e.message === message,
    )
    if (old) {
      old.at = now
      old.count++
    } else
      events.push({
        first: now,
        at: now,
        count: 1,
        type,
        reason,
        message,
        from,
        kind: t.kind,
        name: t.name,
        ns: t.ns,
        box,
      })
  }
  const put = (y: Dict, ns: string, owner?: Thing): Thing => {
    const kind = text(y.kind),
      name = text(deep(y, 'metadata.name'))
    const t: Thing = { kind, name, ns, y, born: now, uid: hash(kind + ns + name + ++count, 32), owner }
    things.set(key(kind, ns, name), t)
    if (kind === 'Service') address(t)
    if (kind === 'PersistentVolumeClaim' && !text(spec(t).storageClassName))
      spec(t).storageClassName = 'standard'
    return t
  }
  const drop = (t: Thing) => {
    things.delete(key(t.kind, t.ns, t.name))
    if (t.kind === 'PersistentVolumeClaim') {
      const v = text(spec(t).volumeName)
      const pv = v && get('PersistentVolume', '', v)
      if (pv && spec(pv).persistentVolumeReclaimPolicy === 'Delete') {
        disks.delete(v)
        drop(pv)
      } else if (pv) pv.y.status = { phase: 'Released' }
    }
    if (t.kind === 'Namespace')
      for (const x of [...things.values()])
        if (x.ns === t.name) x.kind === 'Pod' ? bury(x as Pod) : drop(x)
    // What it owned goes with it.
    for (const x of [...things.values()])
      if (x.owner === t) x.kind === 'Pod' ? remove(x as Pod) : drop(x)
  }
  const address = (t: Thing) => {
    const s = spec(t)
    if (!s.clusterIP && s.type !== 'ExternalName')
      s.clusterIP = `10.96.${(parseInt(t.uid.slice(0, 2), 16) % 200) + 10}.${(parseInt(t.uid.slice(2, 4), 16) % 250) + 2}`
    if (s.type === 'NodePort' || s.type === 'LoadBalancer')
      for (const p of dicts(s.ports)) p.nodePort ??= 30000 + (parseInt(t.uid.slice(4, 8), 16) % 2767)
  }

  // ——— Pods
  const template = (t: Dict) => ({ metadata: copy(dict(t.metadata)), spec: copy(dict(t.spec)) })
  const make = (name: string, ns: string, from: Dict, owner?: Thing): Pod => {
    const y: Dict = { apiVersion: 'v1', kind: 'Pod', ...template(from) }
    y.metadata = { ...dict(y.metadata), name, namespace: ns }
    const can = (c: Dict, init = false): Can => ({
      name: text(c.name),
      spec: c,
      init,
      state: {
        kind: 'waiting',
        reason:
          init || !dicts(deep(y, 'spec.initContainers')).length
            ? 'ContainerCreating'
            : 'PodInitializing',
      },
      restarts: 0,
      ready: false,
      due: 0,
      pulls: 0,
      probes: {},
      log: [],
      old: [],
    })
    const p: Pod = Object.assign(put(y, ns, owner), {
      ip: '',
      phase: 'Pending' as const,
      cans: dicts(deep(y, 'spec.containers')).map((c) => can(c)),
      inits: dicts(deep(y, 'spec.initContainers')).map((c) => can(c, true)),
      ready: false,
      readyAt: 0,
      scratch: new Map(),
      maps: new Map(),
      queue: 0,
      served: 0,
      cpu: 0,
    })
    return p
  }
  // Asks a pod to go: first out of every list, then the signal, and after the grace period by force
  const remove = (p: Pod, grace?: number) => {
    if (p.dying) return
    const n = nodes.find((n) => n.name === p.node)
    if (!p.node || p.phase === 'Succeeded' || p.phase === 'Failed' || p.fixed) return bury(p)
    p.dying = now
    p.until = now + (grace ?? num(spec(p).terminationGracePeriodSeconds, 30)) * 1000
    for (const c of p.cans)
      if (c.state.kind === 'running')
        tell(p, 'Killing', `Stopping container ${c.name}`, 'kubelet', 'Normal', c.name)
    if (n?.up && grace === 0) bury(p)
  }
  const bury = (p: Pod) => {
    things.delete(key('Pod', p.ns, p.name))
    for (const d of disks.values()) if (d.used === p.uid) d.used = undefined
  }
  const imageOf = (name: string) => remote.get(full(name)) ?? known(name)

  // ——— Who reaches whom
  const place = (url: string) => {
    const m = url.match(/^(https?):\/\/([^/:]+)(?::(\d+))?(\/.*)?$/)
    return m && { host: m[2], port: +(m[3] ?? (m[1] === 'https' ? 443 : 80)), path: m[4] ?? '/' }
  }
  const matches = (s: Thing) =>
    Object.keys(dict(spec(s).selector)).length
      ? pods(s.ns).filter((p) => p.node && picks(spec(s).selector, labels(p)))
      : []
  // The rules about traffic spread a moment later than the decision, so a leaving pod still gets some.
  const behind = (s: Thing) =>
    matches(s).filter(
      (p) =>
        (p.ready && p.phase === 'Running' && (!p.dying || (now - p.dying < 1000 && p.dying > 0))) ||
        !!spec(s).publishNotReadyAddresses,
    )
  const endpoints = (s: Thing) => matches(s).filter((p) => p.ready && p.phase === 'Running' && !p.dying)
  const portOf = (p: Pod, v: Yaml | undefined) =>
    typeof v === 'string'
      ? num(p.cans.flatMap((c) => dicts(c.spec.ports)).find((x) => x.name === v)?.containerPort)
      : num(v)
  const allowed = (from: Pod | undefined, to: Pod, port: number) => {
    const inside = (peer: Dict, ns: string, who: Pod | undefined) =>
      !!who &&
      (!peer.namespaceSelector
        ? who.ns === ns
        : picks(peer.namespaceSelector, {
            'kubernetes.io/metadata.name': who.ns,
            ...labels(get('Namespace', '', who.ns) ?? who),
          })) &&
      (!peer.podSelector || picks(peer.podSelector, labels(who)))
    const passes = (way: 'ingress' | 'egress', me: Pod, other: Pod | undefined) => {
      const rules = all('NetworkPolicy', me.ns).filter(
        (n) =>
          picks(spec(n).podSelector, labels(me)) &&
          (list(spec(n).policyTypes).length
            ? list(spec(n).policyTypes)
                .map((t) => text(t).toLowerCase())
                .includes(way)
            : way === 'ingress' || !!spec(n).egress),
      )
      return (
        !rules.length ||
        rules.some((n) =>
          dicts(spec(n)[way]).some((r) => {
            const who = dicts(r[way === 'ingress' ? 'from' : 'to']),
              where = dicts(r.ports)
            return (
              (!who.length || who.some((x) => inside(x, n.ns, other))) &&
              (!where.length || where.some((x) => portOf(to, x.port) === port))
            )
          }),
        )
      )
    }
    return passes('ingress', to, from) && (!from || passes('egress', from, to))
  }
  type Way = { service?: Thing; pods: Pod[]; port: Yaml | undefined; external?: boolean; ip: string }
  // A name or an address, seen from a pod or from outside
  const find = (host: string, port: number, ns: string): Way | undefined => {
    const h = host.replace(/\.$/, '').replace(/\.svc(\.cluster\.local)?$/, ''),
      parts = h.split('.')
    const byIp = pods().find((p) => p.ip && p.ip === host)
    if (byIp) return { pods: [byIp], port, ip: byIp.ip }
    const s =
      all('Service').find((s) => spec(s).clusterIP === host) ??
      (parts.length === 1
        ? get('Service', ns, h)
        : parts.length === 2
          ? get('Service', parts[1], parts[0])
          : undefined)
    if (s) {
      const way = dicts(spec(s).ports).find((p) => num(p.port) === port)
      if (spec(s).clusterIP === 'None')
        return { service: s, pods: endpoints(s), port, ip: endpoints(s)[0]?.ip ?? '' }
      return {
        service: s,
        pods: way ? behind(s) : [],
        port: way ? way.targetPort : undefined,
        ip: text(spec(s).clusterIP),
      }
    }
    // db-0.db is one pod of a StatefulSet.
    const owner = get('Service', parts[2] ?? ns, parts[1] ?? '')
    const single = owner && matches(owner).find((p) => p.name === parts[0])
    if (single) return { pods: [single], port, ip: single.ip }
  }
  const ask = (w: Way | undefined, path: string, from?: Pod): (Answer & { pod?: Pod }) | undefined => {
    if (!w) return
    if (w.service && w.port === undefined) return { status: 0, body: 'timeout', ms: 5000 }
    const p = w.pods[turn++ % Math.max(1, w.pods.length)]
    if (!p) return { status: 0, body: '', ms: 1 }
    const port = portOf(p, w.port),
      n = nodes.find((n) => n.name === p.node)
    if (!n?.up || !allowed(from, p, port)) return { status: 0, body: 'timeout', ms: 5000, pod: p }
    const c = p.cans.find((c) => c.state.kind === 'running' && c.box?.proc.ports.has(port))
    if (!c) return { status: 0, body: '', ms: 1, pod: p }
    const wait = p.queue && power(p) ? (p.queue / power(p)) * 1000 : 0
    const r = c.box!.ask(port, path)
    p.cpu += 0
    return wait > 3000
      ? { status: 0, body: 'timeout', ms: 3000, pod: p }
      : { ...r, ms: (r.ms ?? 1) + wait, pod: p }
  }
  // Rules at the door: Ingress, or the newer HTTPRoute with its weights
  const door = (
    host: string,
    path: string,
  ): { ns: string; name: string; port: Yaml | undefined } | undefined => {
    const fit = (h: Yaml | undefined) =>
      !h || h === host || (text(h).startsWith('*.') && host.endsWith(text(h).slice(1)))
    const ways: { ns: string; name: string; port: Yaml | undefined; path: string; weight: number }[] = []
    if (o.ingress)
      for (const i of all('Ingress'))
        for (const r of dicts(spec(i).rules))
          if (fit(r.host))
            for (const p of dicts(dict(r.http).paths)) {
              const s = dict(dict(p.backend).service)
              ways.push({
                ns: i.ns,
                name: text(s.name),
                port: dict(s.port).number ?? dict(s.port).name,
                path: text(p.path, '/'),
                weight: 1,
              })
            }
    if (o.ingress)
      for (const h of all('HTTPRoute'))
        if (!list(spec(h).hostnames).length || list(spec(h).hostnames).some(fit))
          for (const r of dicts(spec(h).rules))
            for (const m of dicts(r.matches).length
              ? dicts(r.matches)
              : [{ path: { value: '/' } } as Dict])
              for (const b of dicts(r.backendRefs))
                ways.push({
                  ns: h.ns,
                  name: text(b.name),
                  port: b.port,
                  path: text(dict(m.path).value, '/'),
                  weight: num(b.weight, 1),
                })
    const inside = (p: string) => path === p || path.startsWith(p.endsWith('/') ? p : p + '/')
    const best = ways.filter((w) => inside(w.path)).sort((a, b) => b.path.length - a.path.length)
    const equal = best.filter((w) => w.path === best[0].path && w.weight > 0)
    const sum = equal.reduce((t, w) => t + w.weight, 0)
    let at = (((turn * 37) % 100) / 100) * sum
    return equal.find((w) => (at -= w.weight) < 0) ?? equal[0]
  }
  const hosts = () => [
    ...all('Ingress').flatMap((i) => dicts(spec(i).rules).map((r) => text(r.host))),
    ...all('HTTPRoute').flatMap((h) => list(spec(h).hostnames).map(String)),
  ]
  // A cloud needs a moment to set up a load balancer. Without a cloud, the address never comes.
  const ordered = new WeakMap<Thing, number>()
  const external = (s: Thing) => {
    if (s.kind !== 'Service' || spec(s).type !== 'LoadBalancer' || !o.cloud) return
    if (!ordered.has(s)) ordered.set(s, Math.max(now, s.born))
    return now - ordered.get(s)! >= 20000
      ? `203.0.113.${(parseInt(s.uid.slice(0, 4), 16) % 200) + 20}`
      : undefined
  }
  const forwards = new Map<number, { ns: string; name: string; kind: string; port: number }>()
  // From outside the cluster
  const fetch = (url: string): (Answer & { pod?: Pod }) | undefined => {
    const p = place(url.includes('://') ? url : 'http://' + url)
    if (!p) return
    const f = /^(localhost|127\.0\.0\.1)$/.test(p.host) && forwards.get(p.port)
    if (f) {
      const s = f.kind === 'Service' ? get('Service', f.ns, f.name) : undefined
      const pod = s ? endpoints(s)[0] : (get('Pod', f.ns, f.name) as Pod | undefined)
      return (
        ask(pod && { pods: [pod], port: f.port, ip: pod.ip }, p.path) ?? { status: 0, body: 'reset' }
      )
    }
    const balancer = all('Service').find((s) => external(s) === p.host)
    if (balancer) return ask({ ...find(text(spec(balancer).clusterIP), p.port, balancer.ns)! }, p.path)
    const n = nodes.find((n) => n.name === p.host)
    if (n) {
      const s = all('Service').find((s) => dicts(spec(s).ports).some((x) => num(x.nodePort) === p.port))
      return s
        ? ask(
            {
              service: s,
              pods: behind(s),
              port: dicts(spec(s).ports).find((x) => num(x.nodePort) === p.port)!.targetPort,
              ip: '',
            },
            p.path,
          )
        : { status: 0, body: '' }
    }
    if (o.ingress && hosts().includes(p.host)) {
      const w = door(p.host, p.path),
        s = w && get('Service', w.ns, w.name)
      turn++
      if (!w) return { status: 404, body: '404 page not found' }
      if (!s || !endpoints(s).length) return { status: 503, body: 'no available server' }
      const r = ask(
        {
          service: s,
          pods: behind(s),
          port:
            dicts(spec(s).ports).find((x) => num(x.port) === num(w.port) || x.name === w.port)
              ?.targetPort ?? 0,
          ip: '',
        },
        p.path,
      )
      return r?.status ? r : { status: 502, body: 'Bad Gateway', pod: r?.pod }
    }
  }
  const net =
    (me: Pod) =>
    (box: Box): Net => ({
      fetch(url) {
        const p = place(url)
        if (!p) return
        if (/^(localhost|127\.0\.0\.1)$/.test(p.host)) {
          // Containers of one pod share the address.
          const c = me.cans.find((c) => c.state.kind === 'running' && c.box?.proc.ports.has(p.port))
          return c ? c.box!.ask(p.port, p.path) : { status: 0, body: '' }
        }
        return ask(find(p.host, p.port, me.ns), p.path, me)
      },
      reach(host, port) {
        if (/^(localhost|127\.0\.0\.1)$/.test(host))
          return me.cans.some((c) => c.box?.proc.ports.has(port)) || box.proc?.ports.has(port)
            ? 'ok'
            : 'closed'
        const w = find(host, port, me.ns)
        if (!w) return 'unknown'
        return w.pods.some(
          (p) =>
            nodes.find((n) => n.name === p.node)?.up &&
            allowed(me, p, portOf(p, w.port)) &&
            p.cans.some((c) => c.box?.proc.ports.has(portOf(p, w.port))),
        )
          ? 'ok'
          : 'closed'
      },
      look: (host) =>
        find(host, 80, me.ns)?.ip ||
        (get('Service', me.ns, host) && text(spec(get('Service', me.ns, host)!).clusterIP)) ||
        undefined,
    })

  // ——— Controllers: each compares what is wanted with what is there.
  const owned = (t: Thing, kind = 'Pod') => all(kind, t.ns).filter((x) => x.owner === t)
  const alive = (t: Thing) =>
    (owned(t) as Pod[]).filter((p) => !p.dying && p.phase !== 'Failed' && p.phase !== 'Succeeded')
  const good = (p: Pod, secs = 0) => p.ready && !p.dying && now - p.readyAt >= secs * 1000
  const newest = (d: Thing) => {
    const t = template(dict(spec(d).template)),
      sum = hash(JSON.stringify(sortedCopy(t)), 24)
    return owned(d, 'ReplicaSet').find((r) => dict(r.y.metadata).sum === sum) ?? { sum, t }
  }
  const sortedCopy = (y: Yaml): Yaml =>
    Array.isArray(y)
      ? y.map(sortedCopy)
      : y && typeof y === 'object'
        ? Object.fromEntries(
            Object.keys(y)
              .sort()
              .map((k) => [k, sortedCopy(y[k])]),
          )
        : y
  const revision = (r: Thing) => num(deep(r.y, 'metadata.revision'))
  const quota = (p: Dict, ns: string): string | undefined => {
    for (const q of all('ResourceQuota', ns)) {
      const hard = dict(spec(q).hard),
        used = usage(ns),
        wanted: Record<string, number> = { pods: 1 }
      for (const c of dicts(deep(p, 'spec.containers')))
        for (const w of ['requests', 'limits'])
          for (const u of ['cpu', 'memory']) {
            const v = dict(dict(c.resources)[w])[u]
            if (v === undefined && hard[`${w}.${u}`] !== undefined)
              return `failed quota: ${q.name}: must specify ${w}.${u} for: ${text(c.name)}`
            wanted[`${w}.${u}`] = (wanted[`${w}.${u}`] ?? 0) + (u === 'cpu' ? cores(v) : mebi(v))
          }
      for (const [k, v] of Object.entries(hard)) {
        const top = k.endsWith('memory') ? mebi(v) : k.endsWith('cpu') ? cores(v) : num(v),
          show = (n: number) =>
            k.endsWith('memory')
              ? n + 'Mi'
              : k.endsWith('cpu')
                ? n % 1000
                  ? n + 'm'
                  : String(n / 1000)
                : String(n)
        if ((used[k] ?? 0) + (wanted[k] ?? 0) > top)
          return `exceeded quota: ${q.name}, requested: ${k}=${show(wanted[k])}, used: ${k}=${show(used[k] ?? 0)}, limited: ${k}=${text(v)}`
      }
    }
  }
  const usage = (ns: string) => {
    const sum: Record<string, number> = { pods: 0 }
    for (const p of pods(ns).filter((p) => p.phase !== 'Succeeded' && p.phase !== 'Failed')) {
      sum.pods++
      for (const c of p.cans)
        for (const w of ['requests', 'limits'])
          for (const u of ['cpu', 'memory'])
            sum[`${w}.${u}`] =
              (sum[`${w}.${u}`] ?? 0) + (u === 'cpu' ? cores : mebi)(dict(dict(c.spec.resources)[w])[u])
    }
    return sum
  }
  function replicaSets() {
    for (const r of all('ReplicaSet')) {
      // A pod that lost the label is nobody's, and one with a fitting label gets adopted.
      for (const p of owned(r) as Pod[]) if (!picks(spec(r).selector, labels(p))) p.owner = undefined
      for (const p of pods(r.ns))
        if (
          !p.owner &&
          !p.dying &&
          picks(spec(r).selector, labels(p)) &&
          Object.keys(dict(deep(r.y, 'spec.selector.matchLabels'))).length
        )
          p.owner = r
      const have = alive(r),
        want = num(spec(r).replicas)
      for (let i = have.length; i < want; i++) {
        const stop = quota({ spec: dict(deep(r.y, 'spec.template.spec')) }, r.ns)
        const name = `${r.name}-${tail(r.name + ++count, 5)}`
        if (stop) {
          tell(
            r,
            'FailedCreate',
            `Error creating: pods "${name}" is forbidden: ${stop}`,
            'replicaset-controller',
            'Warning',
          )
          break
        }
        make(name, r.ns, dict(spec(r).template), r)
        tell(r, 'SuccessfulCreate', `Created pod: ${name}`, 'replicaset-controller')
      }
      if (have.length > want) {
        const crowd = (p: Pod) => have.filter((x) => x.node === p.node).length
        have.sort(
          (a, b) =>
            +!!a.node - +!!b.node || +a.ready - +b.ready || crowd(b) - crowd(a) || b.born - a.born,
        )
        for (const p of have.slice(0, have.length - want)) {
          remove(p)
          tell(r, 'SuccessfulDelete', `Deleted pod: ${p.name}`, 'replicaset-controller')
        }
      }
    }
  }
  const resize = (d: Thing, r: Thing, n: number) => {
    const was = num(spec(r).replicas)
    if (was === n) return
    spec(r).replicas = n
    tell(
      d,
      'ScalingReplicaSet',
      `Scaled ${n > was ? 'up' : 'down'} replica set ${r.name} from ${was} to ${n}`,
      'deployment-controller',
    )
  }
  function deployments() {
    for (const d of all('Deployment')) {
      const s = spec(d),
        want = num(s.replicas, 1),
        old = owned(d, 'ReplicaSet')
      let fresh = newest(d) as Thing | { sum: string; t: Dict }
      if (s.paused && !('uid' in fresh)) continue
      const top = Math.max(0, ...old.map(revision))
      if (!('uid' in fresh)) {
        const tag = tail(fresh.sum, 10),
          t = fresh.t
        const meta = {
          ...dict(t.metadata),
          labels: { ...dict(dict(t.metadata).labels), 'pod-template-hash': tag },
        }
        const r = put(
          {
            apiVersion: 'apps/v1',
            kind: 'ReplicaSet',
            metadata: {
              name: `${d.name}-${tag}`,
              labels: meta.labels,
              sum: fresh.sum,
              revision: top + 1,
            },
            spec: {
              replicas: 0,
              selector: {
                matchLabels: { ...dict(deep(s, 'selector.matchLabels')), 'pod-template-hash': tag },
              },
              template: { ...t, metadata: meta },
            },
          },
          d.ns,
          d,
        )
        fresh = r
        d.y.progress = now
      } else if (revision(fresh) < top) {
        dict(fresh.y.metadata).revision = top + 1
        d.y.progress = now
      }
      const next = fresh as Thing,
        others = owned(d, 'ReplicaSet').filter((r) => r !== next),
        wait = num(s.minReadySeconds)
      const up = (r: Thing) => alive(r).filter((p) => good(p, wait)).length
      const size = (r: Thing) => num(spec(r).replicas)
      if (deep(s, 'strategy.type') === 'Recreate') {
        for (const r of others) resize(d, r, 0)
        // Only when every old pod has really gone does the first new one start.
        if (!others.some((r) => owned(r).length)) resize(d, next, want)
      } else {
        let surge = share(deep(s, 'strategy.rollingUpdate.maxSurge'), want, true),
          missing = share(deep(s, 'strategy.rollingUpdate.maxUnavailable'), want, false)
        if (!surge && !missing) missing = 1
        if (!others.some((r) => size(r)) && size(next) !== want) resize(d, next, want)
        else {
          if (size(next) > want) resize(d, next, want)
          const sum = () => size(next) + others.reduce((t, r) => t + size(r), 0)
          if (size(next) < want && sum() < want + surge)
            resize(d, next, Math.min(want, size(next) + want + surge - sum()))
          const least = want - missing
          let room = sum() - least - (size(next) - up(next))
          // Pods that don't work anyway go first.
          for (const r of others) {
            const sick = size(r) - up(r)
            if (room > 0 && sick > 0) {
              const n = Math.min(sick, room)
              resize(d, r, size(r) - n)
              room -= n
            }
          }
          let spare = up(next) + others.reduce((t, r) => t + up(r), 0) - least
          for (const r of others) {
            const n = Math.min(size(r), Math.max(0, spare), Math.max(0, room))
            if (n > 0) resize(d, r, size(r) - n)
            spare -= n
            room -= n
          }
        }
      }
      const done = up(next)
      if (done !== d.y.ups) {
        d.y.ups = done
        d.y.progress = now
      }
      const spareSets = others
        .filter((r) => !size(r) && !owned(r).length)
        .sort((a, b) => revision(b) - revision(a))
      for (const r of spareSets.slice(num(s.revisionHistoryLimit, 10))) drop(r)
    }
  }
  function stateful() {
    for (const s of all('StatefulSet')) {
      const want = num(spec(s).replicas, 1),
        mine = owned(s) as Pod[],
        at = (i: number) => mine.find((p) => p.name === `${s.name}-${i}`)
      const sum = hash(JSON.stringify(sortedCopy(template(dict(spec(s).template)))), 10)
      const calm = spec(s).podManagementPolicy !== 'Parallel'
      let blocked = false
      for (let i = 0; i < want && !blocked; i++) {
        const p = at(i)
        if (p?.phase === 'Failed') bury(p)
        if (p && (p.dying || p.phase === 'Failed')) blocked = calm
        else if (!p) {
          const from = copy(dict(spec(s).template))
          const vols = dicts(deep(from, 'spec.volumes'))
          for (const c of dicts(spec(s).volumeClaimTemplates)) {
            const claim = `${text(deep(c, 'metadata.name'))}-${s.name}-${i}`
            if (!get('PersistentVolumeClaim', s.ns, claim)) {
              put(
                {
                  apiVersion: 'v1',
                  kind: 'PersistentVolumeClaim',
                  metadata: {
                    name: claim,
                    namespace: s.ns,
                    labels: copy(dict(deep(spec(s), 'selector.matchLabels'))),
                  },
                  spec: copy(dict(c.spec)),
                },
                s.ns,
              )
              tell(
                s,
                'SuccessfulCreate',
                `create Claim ${claim} Pod ${s.name}-${i} in StatefulSet ${s.name} success`,
                'statefulset-controller',
              )
            }
            vols.push({
              name: text(deep(c, 'metadata.name')),
              persistentVolumeClaim: { claimName: claim },
            })
          }
          from.spec = { ...dict(from.spec), volumes: vols }
          const made = make(`${s.name}-${i}`, s.ns, from, s)
          Object.assign(dict(made.y.metadata), {
            sum,
            labels: {
              ...labels(made),
              'apps.kubernetes.io/pod-index': String(i),
              'statefulset.kubernetes.io/pod-name': made.name,
            },
          })
          tell(
            s,
            'SuccessfulCreate',
            `create Pod ${made.name} in StatefulSet ${s.name} successful`,
            'statefulset-controller',
          )
          blocked = calm
        } else if (!p.ready) blocked = calm
      }
      const extra = mine
        .filter((p) => +p.name.split('-').at(-1)! >= want)
        .sort((a, b) => +b.name.split('-').at(-1)! - +a.name.split('-').at(-1)!)
      if (extra.length && !mine.some((p) => p.dying)) {
        remove(extra[0])
        tell(
          s,
          'SuccessfulDelete',
          `delete Pod ${extra[0].name} in StatefulSet ${s.name} successful`,
          'statefulset-controller',
        )
      } else if (!blocked && !extra.length && mine.length === want) {
        // A new version goes from the highest number down, one at a time.
        const stale = mine
          .filter(
            (p) =>
              dict(p.y.metadata).sum !== sum &&
              +p.name.split('-').at(-1)! >= num(deep(spec(s), 'updateStrategy.rollingUpdate.partition')),
          )
          .sort((a, b) => (a.name < b.name ? 1 : -1))[0]
        if (
          stale &&
          deep(spec(s), 'updateStrategy.type') !== 'OnDelete' &&
          mine.every((p) => p.ready || p === stale)
        )
          remove(stale)
      }
    }
  }
  const bears = (p: Dict, n: Node, effects = ['NoSchedule', 'NoExecute']) =>
    n.taints
      .filter((t) => effects.includes(t.effect))
      .every((t) =>
        dicts(p.tolerations).some(
          (x) =>
            (!x.key || x.key === t.key) &&
            (!x.effect || x.effect === t.effect) &&
            (x.operator === 'Exists' || text(x.value) === (t.value ?? '')),
        ),
      )
  function daemons() {
    for (const d of all('DaemonSet')) {
      const mine = owned(d) as Pod[]
      for (const n of nodes) {
        const fits =
          bears(dict(deep(spec(d), 'template.spec')), n) &&
          picks(deep(spec(d), 'template.spec.nodeSelector') ?? {}, n.labels)
        const p = mine.find((p) => p.node === n.name && !p.dying)
        if (fits && !p) {
          const made = make(`${d.name}-${tail(d.name + ++count, 5)}`, d.ns, dict(spec(d).template), d)
          bind(made, n)
          tell(d, 'SuccessfulCreate', `Created pod: ${made.name}`, 'daemonset-controller')
        } else if (!fits && p && !p.fixed) remove(p)
      }
    }
  }
  function jobs() {
    for (const j of all('Job')) {
      const s = spec(j),
        st = dict((j.y.status ??= {})),
        mine = owned(j) as Pod[]
      if (st.done) {
        if (
          s.ttlSecondsAfterFinished !== undefined &&
          now - num(st.at) >= num(s.ttlSecondsAfterFinished) * 1000
        )
          drop(j)
        continue
      }
      if (s.suspend) continue
      const won = mine.filter((p) => p.phase === 'Succeeded').length,
        lost =
          mine.filter((p) => p.phase === 'Failed').length +
          mine.reduce((t, p) => t + p.cans.reduce((x, c) => x + c.restarts, 0), 0),
        busy = mine.filter((p) => p.phase === 'Pending' || p.phase === 'Running').length,
        need = num(s.completions, 1)
      Object.assign(st, { won, lost, active: busy })
      const end = (done: string, reason: string, message: string) => {
        Object.assign(st, { done, at: now, active: 0 })
        for (const p of mine) if (p.phase === 'Pending' || p.phase === 'Running') remove(p)
        tell(j, reason, message, 'job-controller', done === 'Failed' ? 'Warning' : 'Normal')
      }
      if (won >= need) end('Complete', 'Completed', 'Job completed')
      else if (lost > num(s.backoffLimit, 6))
        end('Failed', 'BackoffLimitExceeded', 'Job has reached the specified backoff limit')
      else if (
        s.activeDeadlineSeconds !== undefined &&
        now - j.born >= num(s.activeDeadlineSeconds) * 1000
      )
        end('Failed', 'DeadlineExceeded', 'Job was active longer than specified deadline')
      else {
        // After each failure, the pause doubles: 10, 20, 40 seconds…
        const lastBad = Math.max(
          0,
          ...mine
            .filter((p) => p.phase === 'Failed')
            .map((p) => (p.cans[0].state.kind === 'terminated' ? (p.cans[0].state as Ended).at : 0)),
        )
        if (lost && now < lastBad + Math.min(600, 10 * 2 ** (lost - 1)) * 1000) continue
        for (let i = busy; i < Math.min(num(s.parallelism, 1), need - won); i++) {
          const name = `${j.name}-${tail(j.name + ++count, 5)}`
          const p = make(name, j.ns, dict(s.template), j)
          dict(p.y.metadata).labels = { ...labels(p), 'job-name': j.name }
          tell(j, 'SuccessfulCreate', `Created pod: ${name}`, 'job-controller')
        }
      }
    }
  }
  function crons() {
    for (const c of all('CronJob')) {
      const s = spec(c),
        st = dict((c.y.status ??= {})),
        minute = Math.floor(now / 60000)
      if (s.suspend) {
        st.minute = minute
        continue
      }
      // Every minute since the last look, in case the controllers were away. Only the latest one counts.
      const from = Math.max(num(st.minute) + 1, Math.ceil(c.born / 60000), minute - 1500)
      for (let m = from; m <= minute; m++)
        if (due(text(s.schedule), m * 60000)) {
          st.waits = m
          st.told = false
        }
      st.minute = minute
      if (st.waits === undefined) continue
      const planned = num(st.waits)
      if (
        s.startingDeadlineSeconds !== undefined &&
        now - planned * 60000 > num(s.startingDeadlineSeconds) * 1000
      ) {
        tell(
          c,
          'MissSchedule',
          `Missed scheduled time to start a job: ${new Date(planned * 60000).toUTCString()}`,
          'cronjob-controller',
          'Warning',
        )
        delete st.waits
        continue
      }
      const busy = owned(c, 'Job').filter((j) => !dict(j.y.status).done)
      if (busy.length && s.concurrencyPolicy === 'Forbid') {
        // It keeps its place in line, and starts as soon as the other one is done.
        if (!st.told)
          tell(
            c,
            'JobAlreadyActive',
            `Not starting job because prior execution is running and concurrency policy is Forbid`,
            'cronjob-controller',
          )
        st.told = true
        continue
      }
      if (s.concurrencyPolicy === 'Replace') busy.forEach(drop)
      st.last = now
      delete st.waits
      start(c, `${c.name}-${planned}`)
    }
    for (const c of all('CronJob'))
      for (const [done, keep] of [
        ['Complete', num(spec(c).successfulJobsHistoryLimit, 3)],
        ['Failed', num(spec(c).failedJobsHistoryLimit, 1)],
      ] as const) {
        const past = owned(c, 'Job')
          .filter((j) => dict(j.y.status).done === done)
          .sort((a, b) => b.born - a.born)
        past.slice(keep).forEach(drop)
      }
  }
  const start = (c: Thing, name: string) => {
    const from = dict(spec(c).jobTemplate)
    const j = put(
      {
        apiVersion: 'batch/v1',
        kind: 'Job',
        metadata: { name, namespace: c.ns, labels: {} },
        spec: { backoffLimit: 6, parallelism: 1, completions: 1, ...copy(dict(from.spec)) },
      },
      c.ns,
      c,
    )
    tell(c, 'SuccessfulCreate', `Created job ${name}`, 'cronjob-controller')
    return j
  }
  // Every 15 seconds: replicas × what they use ÷ what they should use, rounded up
  function scalers() {
    for (const h of all('HorizontalPodAutoscaler')) {
      const s = spec(h),
        st = dict((h.y.status ??= {})),
        kind = text(deep(s, 'scaleTargetRef.kind')),
        target = get(kind, h.ns, text(deep(s, 'scaleTargetRef.name')))
      if (st.checked !== undefined && now - num(st.checked) < 15000) continue
      st.checked = now
      if (!target) continue
      const mine = kind === 'Deployment' ? owned(target, 'ReplicaSet').flatMap(alive) : alive(target),
        has = num(spec(target).replicas, 1),
        low = num(s.minReplicas, 1),
        high = num(s.maxReplicas, 1)
      let want = has
      const seen: Dict = {}
      for (const m of dicts(s.metrics)) {
        const what = text(deep(m, 'resource.name'), 'cpu'),
          goal = num(deep(m, 'resource.target.averageUtilization'), 80)
        const live = mine.filter((p) => metrics.has(p.uid) && p.ready)
        const request = (p: Pod) =>
          p.cans.reduce(
            (t, c) => t + (what === 'cpu' ? cores : mebi)(dict(dict(c.spec.resources).requests)[what]),
            0,
          )
        if (!o.metrics) {
          tell(
            h,
            'FailedGetResourceMetric',
            `failed to get ${what} utilization: unable to get metrics for resource ${what}: unable to fetch metrics from resource metrics API: the server could not find the requested resource (get pods.metrics.k8s.io)`,
            'horizontal-pod-autoscaler',
            'Warning',
          )
          continue
        }
        if (mine.some((p) => !request(p))) {
          const p = mine.find((p) => !request(p))!
          tell(
            h,
            'FailedGetResourceMetric',
            `failed to get ${what} utilization: missing request for ${what} in container ${p.cans[0].name} of Pod ${p.name}`,
            'horizontal-pod-autoscaler',
            'Warning',
          )
          continue
        }
        if (!live.length) continue
        const used = live.reduce((t, p) => t + metrics.get(p.uid)![what === 'cpu' ? 'cpu' : 'mem'], 0),
          percent = Math.round((used / live.reduce((t, p) => t + request(p), 0)) * 100)
        seen[what] = percent
        const ratio = percent / goal
        const n = Math.abs(ratio - 1) <= 0.1 ? has : Math.ceil(live.length * ratio)
        want = Object.keys(seen).length === 1 ? n : Math.max(want, n)
      }
      st.seen = seen
      if (!Object.keys(seen).length) continue
      const past = wants.get(h.uid) ?? []
      const calm = num(deep(s, 'behavior.scaleDown.stabilizationWindowSeconds'), 300)
      past.push({ at: now, n: want })
      wants.set(
        h.uid,
        past.filter((p) => now - p.at <= calm * 1000),
      )
      // Down only to the highest wish of the last five minutes, and up by at most double or four pods
      if (want < has) want = Math.min(has, Math.max(...wants.get(h.uid)!.map((p) => p.n)))
      if (want > has) want = Math.min(want, Math.max(has * 2, has + 4))
      want = Math.min(high, Math.max(low, want))
      if (want !== has) {
        spec(target).replicas = want
        st.lastScale = now
        tell(
          h,
          'SuccessfulRescale',
          `New size: ${want}; reason: ${want > has ? 'cpu resource utilization (percentage of request) above target' : 'All metrics below target'}`,
          'horizontal-pod-autoscaler',
        )
      }
    }
  }

  // ——— The scheduler: which nodes fit, and which of them is best?
  const requests = (p: Pod) => ({
    cpu: p.cans.reduce(
      (t, c) =>
        t + cores(dict(dict(c.spec.resources).requests).cpu ?? dict(dict(c.spec.resources).limits).cpu),
      0,
    ),
    mem: p.cans.reduce(
      (t, c) =>
        t +
        mebi(dict(dict(c.spec.resources).requests).memory ?? dict(dict(c.spec.resources).limits).memory),
      0,
    ),
  })
  const on = (n: Node) =>
    pods().filter((p) => p.node === n.name && p.phase !== 'Succeeded' && p.phase !== 'Failed')
  const used = (n: Node) =>
    on(n).reduce((t, p) => ({ cpu: t.cpu + requests(p).cpu, mem: t.mem + requests(p).mem }), {
      cpu: 0,
      mem: 0,
    })
  const bind = (p: Pod, n: Node) => {
    p.node = n.name
    p.ip = `10.244.${nodes.indexOf(n)}.${++n.count}`
    p.began = now
    for (const c of p.inits.length ? p.inits.slice(0, 1) : p.cans) c.due = now
    tell(p, 'Scheduled', `Successfully assigned ${p.ns}/${p.name} to ${n.name}`, 'default-scheduler')
  }
  const claims = (p: Pod) =>
    dicts(spec(p).volumes)
      .map((v) => text(deep(v, 'persistentVolumeClaim.claimName')))
      .filter(Boolean)
  // Why a pod can't go to a node. Nothing means that it fits.
  const obstacle = (p: Pod, n: Node): string | undefined => {
    const s = spec(p)
    if (n.cordoned) return 'node(s) were unschedulable'
    if (!bears(s, n)) return 'node(s) had untolerated taint(s)'
    if (!n.ready) return 'node(s) had untolerated taint(s)'
    const terms = dicts(
      deep(s, 'affinity.nodeAffinity.requiredDuringSchedulingIgnoredDuringExecution.nodeSelectorTerms'),
    )
    if (
      !picks(s.nodeSelector ?? {}, n.labels) ||
      (terms.length &&
        !terms.some((t) =>
          picks({ matchLabels: {}, matchExpressions: t.matchExpressions ?? [] }, n.labels),
        ))
    )
      return "node(s) didn't match Pod's node affinity/selector"
    const free = used(n),
      r = requests(p)
    if (free.cpu + r.cpu > n.cpu) return 'Insufficient cpu'
    if (free.mem + r.mem > n.mem) return 'Insufficient memory'
    for (const a of dicts(
      deep(s, 'affinity.podAntiAffinity.requiredDuringSchedulingIgnoredDuringExecution'),
    )) {
      const zone = text(a.topologyKey, 'kubernetes.io/hostname')
      if (
        pods(p.ns).some(
          (x) =>
            x !== p &&
            x.node &&
            picks(a.labelSelector, labels(x)) &&
            nodes.find((m) => m.name === x.node)?.labels[zone] === n.labels[zone],
        )
      )
        return "node(s) didn't match pod anti-affinity rules"
    }
    for (const t of dicts(s.topologySpreadConstraints)) {
      if (t.whenUnsatisfiable === 'ScheduleAnyway') continue
      const zone = text(t.topologyKey),
        fits = nodes.filter((m) => m.labels[zone] !== undefined && bears(s, m)),
        amount = (v: Yaml | undefined) =>
          pods(p.ns).filter(
            (x) =>
              x.node &&
              !x.dying &&
              picks(t.labelSelector, labels(x)) &&
              nodes.find((m) => m.name === x.node)?.labels[zone] === v,
          ).length
      if (n.labels[zone] === undefined)
        return "node(s) didn't match pod topology spread constraints (missing required label)"
      if (
        amount(n.labels[zone]) + 1 - Math.min(...fits.map((m) => amount(m.labels[zone]))) >
        num(t.maxSkew, 1)
      )
        return "node(s) didn't match pod topology spread constraints"
    }
    for (const c of claims(p)) {
      const claim = get('PersistentVolumeClaim', p.ns, c),
        d = claim && disks.get(text(spec(claim).volumeName))
      if (
        d &&
        ((d.zone && d.zone !== n.labels['topology.kubernetes.io/zone']) || (d.node && d.node !== n.name))
      )
        return "node(s) didn't match PersistentVolume's node affinity"
    }
  }
  const score = (p: Pod, n: Node) => {
    const u = used(n),
      r = requests(p)
    const room = ((1 - (u.cpu + r.cpu) / n.cpu + (1 - (u.mem + r.mem) / n.mem)) / 2) * 50
    const zone = n.labels['topology.kubernetes.io/zone'],
      mates = pods(p.ns).filter((x) => x !== p && x.owner && x.owner === p.owner && !x.dying && x.node),
      near =
        mates.filter((x) => x.node === n.name).length * 40 +
        (zone
          ? mates.filter(
              (x) =>
                nodes.find((m) => m.name === x.node)?.labels['topology.kubernetes.io/zone'] === zone,
            ).length * 25
          : 0)
    const wish = dicts(
      deep(spec(p), 'affinity.nodeAffinity.preferredDuringSchedulingIgnoredDuringExecution'),
    ).reduce(
      (t, w) =>
        t +
        (picks(
          { matchLabels: {}, matchExpressions: dict(w.preference).matchExpressions ?? [] },
          n.labels,
        )
          ? num(w.weight, 1)
          : 0),
      0,
    )
    return room - near + wish
  }
  function schedule() {
    for (const p of pods()) {
      if (p.node || p.dying || p.phase !== 'Pending') continue
      const missing = claims(p).find((c) => !get('PersistentVolumeClaim', p.ns, c))
      if (missing) {
        tell(
          p,
          'FailedScheduling',
          `0/${nodes.length} nodes are available: persistentvolumeclaim "${missing}" not found. preemption: 0/${nodes.length} nodes are available: ${nodes.length} Preemption is not helpful for scheduling.`,
          'default-scheduler',
          'Warning',
        )
        continue
      }
      const why = nodes.map((n) => obstacle(p, n)),
        fit = nodes.filter((_, i) => !why[i])
      const named = text(spec(p).nodeName)
      if (named && nodes.some((n) => n.name === named)) {
        bind(
          p,
          nodes.find((n) => n.name === named)!,
        )
        continue
      }
      if (!fit.length) {
        const tally = new Map<string, number>()
        for (const w of why) tally.set(w!, (tally.get(w!) ?? 0) + 1)
        if (!p.toldStuck || now - p.toldStuck >= 30000) {
          p.toldStuck = now
          tell(
            p,
            'FailedScheduling',
            `0/${nodes.length} nodes are available: ${[...tally]
              .map(([w, n]) => `${n} ${w}`)
              .sort()
              .join(
                ', ',
              )}. preemption: 0/${nodes.length} nodes are available: ${nodes.length} Preemption is not helpful for scheduling.`,
            'default-scheduler',
            'Warning',
          )
        }
        continue
      }
      const best = fit.map((n) => [score(p, n), n] as const).sort((a, b) => b[0] - a[0])[0][1]
      for (const c of claims(p)) volume(get('PersistentVolumeClaim', p.ns, c)!, best)
      bind(p, best)
    }
  }
  // A disk is made when the first pod needs it, so that both are in the same place.
  const volume = (c: Thing, n: Node) => {
    if (spec(c).volumeName) return
    const name = `pvc-${c.uid.slice(0, 8)}`,
      zone = text(n.labels['topology.kubernetes.io/zone'])
    disks.set(name, {
      store: store(),
      zone: o.cloud ? zone : undefined,
      node: o.cloud ? undefined : n.name,
    })
    spec(c).volumeName = name
    put(
      {
        apiVersion: 'v1',
        kind: 'PersistentVolume',
        metadata: { name },
        spec: {
          capacity: { storage: deep(spec(c), 'resources.requests.storage') ?? '1Gi' },
          accessModes: copy(spec(c).accessModes ?? ['ReadWriteOnce']),
          persistentVolumeReclaimPolicy: text(
            get('StorageClass', '', text(spec(c).storageClassName))?.y.reclaimPolicy,
            'Delete',
          ),
          storageClassName: spec(c).storageClassName ?? 'standard',
          claimRef: { name: c.name, namespace: c.ns },
        },
      },
      '',
    )
    tell(c, 'ProvisioningSucceeded', `Successfully provisioned volume ${name}`, 'external-provisioner')
  }

  // ——— The kubelet: one on every node, and it runs what was assigned to it.
  const power = (p: Pod) => {
    // Requests per second that this pod can answer: its processor time divided by the work of one request
    const c = p.cans.find((c) => c.state.kind === 'running' && c.box?.proc.ports.size)
    if (!c) return 0
    const limit = cores(dict(dict(c.spec.resources).limits).cpu) || 1000
    return Math.min(limit, 1000) / Math.max(0.1, c.box!.proc.cost)
  }
  const settings = (p: Pod, kind: 'ConfigMap' | 'Secret', name: string): Dict | undefined => {
    const t = get(kind, p.ns, name)
    if (!t) return
    return kind === 'ConfigMap'
      ? dict(t.y.data)
      : Object.fromEntries(Object.entries(dict(t.y.data)).map(([k, v]) => [k, unpack(text(v))]))
  }
  class NotYet extends Error {
    reason: string
    constructor(reason: string, message: string) {
      super(message)
      this.reason = reason
    }
  }
  const envOf = (p: Pod, c: Dict) => {
    const env: Record<string, string> = {}
    const need = (kind: 'ConfigMap' | 'Secret', ref: Dict): Dict => {
      const d = settings(p, kind, text(ref.name))
      if (!d && !ref.optional)
        throw new NotYet(
          'CreateContainerConfigError',
          `${kind.toLowerCase()} "${text(ref.name)}" not found`,
        )
      return d ?? {}
    }
    for (const s of all('Service', p.ns))
      if (spec(s).clusterIP !== 'None' && s.born < p.born)
        env[s.name.toUpperCase().replaceAll('-', '_') + '_SERVICE_HOST'] = text(spec(s).clusterIP)
    for (const f of dicts(c.envFrom)) {
      const d = f.configMapRef
        ? need('ConfigMap', dict(f.configMapRef))
        : need('Secret', dict(f.secretRef))
      for (const [k, v] of Object.entries(d)) env[text(f.prefix) + k] = text(v)
    }
    for (const e of dicts(c.env)) {
      const from = dict(e.valueFrom)
      for (const [at, kind] of [
        ['configMapKeyRef', 'ConfigMap'],
        ['secretKeyRef', 'Secret'],
      ] as const)
        if (from[at]) {
          const ref = dict(from[at]),
            d = need(kind, ref),
            v = d[text(ref.key)]
          if (v === undefined && !ref.optional)
            throw new NotYet(
              'CreateContainerConfigError',
              `couldn't find key ${text(ref.key)} in ${kind} ${p.ns}/${text(ref.name)}`,
            )
          if (v !== undefined) env[text(e.name)] = text(v)
        }
      const field = text(dict(from.fieldRef).fieldPath)
      if (field)
        env[text(e.name)] =
          field === 'metadata.name'
            ? p.name
            : field === 'spec.nodeName'
              ? (p.node ?? '')
              : field === 'status.podIP'
                ? p.ip
                : field === 'metadata.namespace'
                  ? p.ns
                  : text(deep(p.y, field))
      if (e.value !== undefined)
        env[text(e.name)] = text(e.value).replace(/\$\((\w+)\)/g, (m, k: string) => env[k] ?? m)
    }
    return env
  }
  const mountsOf = (p: Pod, c: Dict, n: Node): Mount[] =>
    dicts(c.volumeMounts).map((m): Mount => {
      const v = dicts(spec(p).volumes).find((v) => v.name === m.name) ?? {},
        at = text(m.mountPath),
        name = text(m.name),
        sub = text(m.subPath)
      const cut = (s: Store): Store =>
        sub
          ? {
              get: (q) => s.get(q ? sub + '/' + q : sub),
              set: (q, f) => s.set(q ? sub + '/' + q : sub, f),
              drop: (q) => s.drop(q ? sub + '/' + q : sub),
              list: () =>
                s
                  .list()
                  .filter(([q]) => q === sub || q.startsWith(sub + '/'))
                  .map(([q, f]) => [q.slice(sub.length + 1), f] as [string, typeof f]),
            }
          : s
      const kind = v.configMap ? 'ConfigMap' : v.secret ? 'Secret' : undefined
      if (kind) {
        const ref = dict(v.configMap ?? v.secret),
          from = text(ref.name ?? ref.secretName)
        const load = () => {
          const d = settings(p, kind, from)
          if (!d) return
          const items = dicts(ref.items)
          return items.length
            ? Object.fromEntries(items.map((i) => [text(i.path), d[text(i.key)] ?? '']))
            : d
        }
        if (!load() && !ref.optional)
          throw new NotYet(
            'ContainerCreating',
            `MountVolume.SetUp failed for volume "${name}" : ${kind.toLowerCase()} "${from}" not found`,
          )
        // The files follow the object, but only when the kubelet looks again: up to a minute later.
        const files = (): Dict => {
          const had = p.maps.get(name)
          if (had && now - had.at < 60000) return had.data
          const fresh = { at: now, data: load() ?? {} }
          p.maps.set(name, fresh)
          return fresh.data
        }
        files()
        const frozen = sub ? { ...files() } : undefined
        const read = () => frozen ?? files()
        const s: Store = {
          get: (q) => (read()[q] === undefined ? undefined : file(text(read()[q]))),
          set() {},
          drop() {},
          list: () => Object.entries(read()).map(([k, t]) => [k, file(text(t))]),
        }
        return { at, from, kind: 'config', store: cut(s), ro: true, single: !!sub }
      }
      if (v.persistentVolumeClaim) {
        const claim = get('PersistentVolumeClaim', p.ns, text(dict(v.persistentVolumeClaim).claimName)),
          d = claim && disks.get(text(spec(claim).volumeName))
        if (!d) throw new NotYet('ContainerCreating', 'waiting for a volume')
        const holder = d.used && d.used !== p.uid && pods().find((x) => x.uid === d.used)
        if (holder && holder.node !== n.name)
          throw new NotYet(
            'ContainerCreating',
            `Multi-Attach error for volume "${text(spec(claim!).volumeName)}" Volume is already used by pod(s) ${holder.name}`,
          )
        d.used = p.uid
        return {
          at,
          from: name,
          kind: 'volume',
          store: cut(d.store),
          ro: m.readOnly === true,
          single: false,
        }
      }
      if (v.hostPath) {
        const where = text(dict(v.hostPath).path)
        if (!n.files.has(where)) n.files.set(where, store())
        return {
          at,
          from: where,
          kind: 'bind',
          store: cut(n.files.get(where)!),
          ro: m.readOnly === true,
        }
      }
      if (!p.scratch.has(name)) p.scratch.set(name, store())
      return { at, from: name, kind: 'temp', store: cut(p.scratch.get(name)!), ro: m.readOnly === true }
    })
  const begin = (p: Pod, c: Can, n: Node) => {
    const name = text(c.spec.image),
      image = imageOf(name),
      secure: Dict = { ...dict(spec(p).securityContext), ...dict(c.spec.securityContext) }
    if (!c.pulled) {
      const never = c.spec.imagePullPolicy === 'Never'
      const here = n.images.get(full(name))
      if (here && c.spec.imagePullPolicy !== 'Always') {
        c.pulled = true
        tell(
          p,
          'Pulled',
          `Container image "${name}" already present on machine and can be accessed by the pod`,
          'kubelet',
          'Normal',
          c.name,
        )
      } else if (
        c.pulls &&
        image &&
        c.state.kind === 'waiting' &&
        c.state.reason === 'ContainerCreating'
      ) {
        n.images.set(full(name), image)
        c.pulled = true
        tell(
          p,
          'Pulled',
          `Successfully pulled image "${name}" in ${(c.due - (c.pulls > 1 ? c.pulls : c.due)) / 1000 || 1}s. Image size: ${travel(image)} bytes.`,
          'kubelet',
          'Normal',
          c.name,
        )
      } else if (never) {
        c.state = {
          kind: 'waiting',
          reason: 'ErrImageNeverPull',
          message: `Container image "${name}" is not present with pull policy of Never`,
        }
        c.due = now + 10000
        return
      } else {
        tell(p, 'Pulling', `Pulling image "${name}"`, 'kubelet', 'Normal', c.name)
        if (image) {
          const have = new Set([...n.images.values()].flatMap((i) => i.layers.map((l) => l.id)))
          const part =
            image.layers.reduce((t, l) => t + (have.has(l.id) ? 0 : l.size), 0) /
            Math.max(1, weight(image))
          c.pulls = now
          c.due = now + Math.max(1000, Math.round((travel(image) * part) / 60e6) * 1000)
          c.state = { kind: 'waiting', reason: 'ContainerCreating' }
        } else {
          c.pulls++
          const m = `failed to pull and unpack image "${full(name).includes('/') ? full(name) : 'docker.io/library/' + full(name)}": ${full(name)}: not found`
          tell(p, 'Failed', `Failed to pull image "${name}": ${m}`, 'kubelet', 'Warning', c.name)
          tell(p, 'Failed', 'Error: ErrImagePull', 'kubelet', 'Warning', c.name)
          c.state = { kind: 'waiting', reason: 'ErrImagePull', message: m }
          c.due = now + 2000
        }
        return
      }
    }
    try {
      const env = envOf(p, c.spec),
        mounts = mountsOf(p, c.spec, n),
        user = secure.runAsUser !== undefined ? text(secure.runAsUser) : image!.user
      if (secure.runAsNonRoot && (user === 'root' || user === '0'))
        throw new NotYet(
          'CreateContainerConfigError',
          `container has runAsNonRoot and image will run as root (pod: "${p.name}_${p.ns}(${p.uid.slice(0, 8)})", container: ${c.name})`,
        )
      const fill = (l: Yaml | undefined) =>
        l
          ? list(l).map((x) => text(x).replace(/\$\((\w+)\)/g, (m, k: string) => env[k] ?? m))
          : undefined
      c.old = c.log
      c.box = open(
        {
          image: image!,
          host: p.name,
          env: { ...env },
          entry: fill(c.spec.command),
          cmd: fill(c.spec.args) ?? (c.spec.command ? [] : undefined),
          user,
          mounts,
          limit: mebi(dict(dict(c.spec.resources).limits).memory) || undefined,
          locked: secure.readOnlyRootFilesystem === true,
          net: net(p),
        },
        now,
      )
      c.log = c.box.proc.log
      c.state = { kind: 'running', at: now }
      c.probes = {}
      const starts = !!c.spec.startupProbe
      for (const [k, x] of [
        ['startup', c.spec.startupProbe],
        ['live', c.spec.livenessProbe],
        ['ready', c.spec.readinessProbe],
      ] as const)
        if (x)
          c.probes[k] = {
            due: now + Math.max(1, num(dict(x).initialDelaySeconds)) * 1000,
            bad: 0,
            good: 0,
          }
      c.ready = !c.probes.ready && !starts
      tell(p, 'Created', 'Container created', 'kubelet', 'Normal', c.name)
      tell(p, 'Started', 'Container started', 'kubelet', 'Normal', c.name)
      c.box.proc.tick(now)
      if (c.box.proc.over) end(p, c)
    } catch (e) {
      if (e instanceof StartError) {
        c.last = c.state.kind === 'terminated' ? c.state : c.last
        c.state = { kind: 'terminated', reason: 'StartError', code: 128, began: now, at: now }
        c.restarts += c.last ? 1 : 0
        tell(
          p,
          'Failed',
          `Error: failed to create containerd task: failed to create shim task: OCI runtime create failed: runc create failed: unable to start container process: error during container init: ${e.message}`,
          'kubelet',
          'Warning',
          c.name,
        )
        c.due = now + pause(c)
        return
      }
      if (!(e instanceof NotYet)) throw e
      const wait = e.reason === 'ContainerCreating'
      if (wait) {
        if (e.message.startsWith('Mount') || e.message.startsWith('Multi'))
          tell(
            p,
            e.message.startsWith('Multi') ? 'FailedAttachVolume' : 'FailedMount',
            e.message,
            e.message.startsWith('Multi') ? 'attachdetach-controller' : 'kubelet',
            'Warning',
          )
      } else tell(p, 'Failed', 'Error: ' + e.message, 'kubelet', 'Warning', c.name)
      c.state = { kind: 'waiting', reason: e.reason, message: e.message }
      c.due = now + (wait ? 5000 : 10000)
    }
  }
  // 0, 10, 20, 40 … seconds, and never more than five minutes
  const pause = (c: Can) => (c.restarts ? Math.min(300, 10 * 2 ** (c.restarts - 1)) * 1000 : 0)
  const end = (p: Pod, c: Can) => {
    const o = c.box!.proc.over!,
      began = (c.state as { at: number }).at
    c.last = c.state.kind === 'terminated' ? c.state : c.last
    c.ready = false
    c.state = {
      kind: 'terminated',
      reason: o.oom ? 'OOMKilled' : o.code ? 'Error' : 'Completed',
      code: o.code,
      began,
      at: o.at,
    }
    const again = text(spec(p).restartPolicy, 'Always')
    // Ten quiet minutes clear the record.
    if (o.at - began > 600000) c.restarts = Math.min(c.restarts, 0)
    c.due =
      again === 'Always' || (again === 'OnFailure' && o.code) || (c.init && again !== 'Never' && o.code)
        ? now + pause(c)
        : Infinity
  }
  const probe = (p: Pod, c: Can, x: Dict, name: string): string | undefined => {
    const limit = num(x.timeoutSeconds, 1) * 1000
    if (x.httpGet) {
      const g = dict(x.httpGet),
        port = portOf(p, g.port),
        path = text(g.path, '/')
      const url = `http://${p.ip}:${port}${path}`
      if (!c.box!.proc.ports.has(port))
        return `${name} probe failed: Get "${url}": dial tcp ${p.ip}:${port}: connect: connection refused`
      const wait = p.queue && power(p) ? (p.queue / power(p)) * 1000 : 0
      const r = c.box!.ask(port, path)
      if ((r.ms ?? 0) + wait > limit)
        return `${name} probe failed: Get "${url}": context deadline exceeded (Client.Timeout exceeded while awaiting headers)`
      return r.status >= 200 && r.status < 400
        ? undefined
        : `${name} probe failed: HTTP probe failed with statuscode: ${r.status}`
    }
    if (x.tcpSocket) {
      const port = portOf(p, dict(x.tcpSocket).port)
      return c.box!.proc.ports.has(port)
        ? undefined
        : `${name} probe failed: dial tcp ${p.ip}:${port}: connect: connection refused`
    }
    const r = c.box!.exec(list(dict(x.exec).command).map(String), now)
    return r.code ? `${name} probe failed: ${(r.err || r.out).trim()}` : undefined
  }
  const care = (p: Pod, c: Can, n: Node) => {
    if (c.state.kind === 'running') {
      c.box!.proc.tick(now)
      if (c.box!.proc.over) return end(p, c)
      const began = c.state.at
      for (const [k, x] of [
        ['startup', c.spec.startupProbe],
        ['live', c.spec.livenessProbe],
        ['ready', c.spec.readinessProbe],
      ] as const) {
        const s = c.probes[k],
          d = dict(x)
        if (
          !s ||
          now < s.due ||
          (k !== 'startup' && c.probes.startup && !c.probes.startup.ok) ||
          (k === 'startup' && s.ok)
        )
          continue
        s.due = now + num(d.periodSeconds, 10) * 1000
        const label = { startup: 'Startup', live: 'Liveness', ready: 'Readiness' }[k],
          bad = probe(p, c, d, label)
        if (bad) {
          s.bad++
          s.good = 0
          tell(p, 'Unhealthy', bad, 'kubelet', 'Warning', c.name)
          if (s.bad >= num(d.failureThreshold, 3)) {
            s.ok = false
            if (k === 'ready') c.ready = false
            else {
              tell(
                p,
                'Killing',
                `Container ${c.name} failed ${k === 'live' ? 'liveness' : 'startup'} probe, will be restarted`,
                'kubelet',
                'Normal',
                c.name,
              )
              c.box!.proc.stop(now)
              if (!c.box!.proc.over) c.box!.proc.over = { code: 137, at: now }
              return end(p, c)
            }
          }
        } else {
          s.good++
          s.bad = 0
          s.ok = true
          if (k === 'ready' && s.good >= num(d.successThreshold, 1)) c.ready = true
          if (k === 'startup' && !c.probes.ready) c.ready = true
        }
      }
      void began
      return
    }
    if (c.state.kind === 'terminated') {
      if (c.due === Infinity) return
      // First the plain result shows, a second later the word for the pause.
      if (now >= c.due) {
        c.last = c.state
        c.restarts++
        begin(p, c, n)
      } else if (now - c.state.at >= 2000) {
        const { reason, code, began, at } = c.state
        c.last = { reason, code, began, at }
        c.state = {
          kind: 'waiting',
          reason: 'CrashLoopBackOff',
          message: `back-off ${Math.round(pause(c) / 1000)}s restarting failed container=${c.name} pod=${p.name}_${p.ns}(${p.uid.slice(0, 8)})`,
        }
        tell(
          p,
          'BackOff',
          `Back-off restarting failed container ${c.name} in pod ${p.name}_${p.ns}(${p.uid.slice(0, 8)})`,
          'kubelet',
          'Warning',
          c.name,
        )
      }
      return
    }
    if (c.state.reason === 'CrashLoopBackOff') {
      if (now >= c.due) {
        c.restarts++
        begin(p, c, n)
      }
    } else if (c.state.reason === 'ErrImagePull' && now >= c.due) {
      tell(p, 'BackOff', `Back-off pulling image "${text(c.spec.image)}"`, 'kubelet', 'Normal', c.name)
      tell(p, 'Failed', 'Error: ImagePullBackOff', 'kubelet', 'Warning', c.name)
      c.state = {
        kind: 'waiting',
        reason: 'ImagePullBackOff',
        message: `Back-off pulling image "${text(c.spec.image)}"`,
      }
      c.due = now + Math.min(300, 10 * 2 ** (c.pulls - 1)) * 1000
    } else if (now >= c.due) begin(p, c, n)
  }
  function kubelets(first: boolean) {
    for (const p of pods()) {
      const n = nodes.find((n) => n.name === p.node)
      if (!n?.up || p.fixed) continue
      if (p.dying !== undefined) {
        const rest = now - p.dying
        const hook = p.cans
          .map((c) => dict(deep(c.spec, 'lifecycle.preStop')))
          .find((h) => Object.keys(h).length)
        const nap = hook
          ? num(deep(hook, 'sleep.seconds')) ||
            num(text(list(dict(hook.exec).command).at(-1)).match(/\d+/)?.[0])
          : 0
        for (const c of p.cans) {
          if (c.state.kind !== 'running') continue
          c.box!.proc.tick(now)
          if (rest >= nap * 1000 && !c.box!.proc.over && !c.box!.proc.deaf) c.box!.proc.stop(now)
          if (now >= p.until!) c.box!.proc.over ??= { code: 137, at: now }
          if (c.box!.proc.over) end(p, c)
        }
        // Gone from the list one second after its last program
        if (p.cans.every((c) => c.state.kind !== 'running') && rest >= (nap + 1) * 1000) bury(p)
        continue
      }
      if (p.phase === 'Succeeded' || p.phase === 'Failed') continue
      if (first) continue
      const wait = p.inits.find((c) => !(c.state.kind === 'terminated' && !c.state.code))
      if (wait) {
        care(p, wait, n)
        const s = wait.state
        if (s.kind === 'terminated' && s.code && wait.due === Infinity) p.phase = 'Failed'
        else if (s.kind === 'terminated' && !s.code) for (const c of p.cans) c.due = now
        continue
      }
      for (const c of p.cans) care(p, c, n)
      if (p.cans.some((c) => c.state.kind !== 'waiting' || c.restarts)) p.phase = 'Running'
      const over = p.cans.filter((c) => c.state.kind === 'terminated' && c.due === Infinity)
      if (over.length === p.cans.length)
        p.phase = over.some((c) => (c.state as Ended).code) ? 'Failed' : 'Succeeded'
      const was = p.ready
      p.ready = p.phase === 'Running' && p.cans.every((c) => c.ready && c.state.kind === 'running')
      if (p.ready && !was) p.readyAt = now
    }
  }
  // A silent node: 50 seconds until the cluster believes it, and 5 minutes more until its pods are given up
  function watch() {
    for (const n of nodes) {
      if (n.up) {
        if (!n.ready) {
          n.ready = true
          n.taints = n.taints.filter((t) => t.key !== 'node.kubernetes.io/unreachable')
          tell(
            { kind: 'Node', name: n.name, ns: '' },
            'NodeReady',
            `Node ${n.name} status is now: NodeReady`,
            'kubelet',
          )
          // Pods that were given up meanwhile are really stopped now.
          for (const p of pods()) if (p.node === n.name && p.dying) bury(p)
          for (const p of pods())
            if (p.node === n.name && !p.fixed)
              for (const c of p.cans)
                if (c.state.kind === 'running')
                  Object.assign(c, {
                    restarts: c.restarts + 1,
                    last: { reason: 'Unknown', code: 255, began: c.state.at, at: now },
                    pulled: true,
                    due: now,
                    state: { kind: 'waiting', reason: 'ContainerCreating' },
                    ready: false,
                  })
        }
        n.lost = undefined
        continue
      }
      n.lost ??= now
      if (n.ready && now - n.lost >= 50000) {
        n.ready = false
        n.taints = [...n.taints, { key: 'node.kubernetes.io/unreachable', effect: 'NoExecute' }]
        tell(
          { kind: 'Node', name: n.name, ns: '' },
          'NodeNotReady',
          `Node ${n.name} status is now: NodeNotReady`,
          'node-controller',
        )
        for (const p of pods()) if (p.node === n.name) p.ready = false
      }
      if (!n.ready && parts.controllers)
        for (const p of pods()) {
          if (p.node !== n.name || p.dying || p.fixed || p.owner?.kind === 'DaemonSet') continue
          const t = dicts(spec(p).tolerations).find((t) => t.key === 'node.kubernetes.io/unreachable')
          if (now - n.lost >= 50000 + num(t?.tolerationSeconds, 300) * 1000) {
            p.dying = now
            p.until = Infinity
            tell(
              p,
              'TaintManagerEviction',
              `Marking for deletion Pod ${p.ns}/${p.name}`,
              'taint-eviction-controller',
            )
          }
        }
    }
  }
  // ——— Traffic, counted once a second
  function traffic() {
    for (const p of pods()) {
      const able = power(p)
      p.served = Math.min(p.queue, able)
      const c = p.cans.find((c) => c.state.kind === 'running')
      p.cpu = p.served * (c?.box?.proc.cost ?? 0) + (c ? 1 : 0)
      p.queue -= p.served
      if (!c && p.queue) p.queue = 0
    }
    const sources: Load[] = [...loads]
    for (const p of pods()) {
      const l = (p.cans[0]?.box?.proc as { load?: { rate: number; url: string } } | undefined)?.load
      if (!l || p.phase !== 'Running') continue
      let mine = (p as { load?: Load }).load
      if (!mine)
        (p as { load?: Load }).load = mine = { ...l, ok: 0, failed: 0, from: p, history: [], shed: 0 }
      sources.push(mine)
    }
    for (const l of sources) {
      const at = place(l.url)
      if (!at) continue
      let ok = 0,
        failed = 0,
        ms = 0
      const way = l.from ? find(at.host, at.port, l.from.ns) : undefined
      const outer = l.from ? undefined : fetch(l.url)
      const near = !l.from && !outer ? find(at.host, at.port, 'default') : undefined
      // Every pod behind the address gets its part of this second.
      const inner = way ?? near ?? (outer?.pod && siblings(outer.pod, l.url))
      const goal = inner?.pods ?? []
      if (!goal.length) failed = l.rate
      const said = goal.map((p) => ask({ pods: [p], port: inner!.port, ip: '' }, at.path, l.from)),
        live = said.filter((r) => r?.status).length,
        each = l.rate / Math.max(1, l.again && live ? live : goal.length)
      for (const [i, p] of goal.entries()) {
        const r = said[i],
          able = power(p)
        if (!r?.status) {
          if (l.again && live) continue
          failed += each
          continue
        }
        // Nobody waits longer than three seconds.
        const room = Math.max(0, able * 3 - p.queue),
          taken = Math.min(each, room)
        p.queue += taken
        if (r.status < 400) ok += taken
        else failed += taken
        failed += each - taken
        ms = Math.max(ms, (r.ms ?? 1) + (able ? (p.queue / able) * 1000 : 0))
      }
      l.ok += ok
      l.failed += failed
      l.history.push({ at: now, ok, failed, ms })
      if (l.history.length > 1200) l.history.shift()
    }
    if (Math.round(now / 1000) % 15 === 0)
      for (const p of pods())
        if (p.phase === 'Running')
          metrics.set(p.uid, {
            cpu: Math.round(p.cpu),
            mem: Math.round(p.cans.reduce((t, c) => t + (c.box?.proc.memory ?? 0), 0)),
            at: now,
          })
  }
  const siblings = (p: Pod, url: string): Way | undefined => {
    const at = place(url)
    const s =
      at &&
      (all('Service').find((s) => external(s) === at.host) ??
        (() => {
          const w = door(at.host, at.path)
          return w && get('Service', w.ns, w.name)
        })())
    return s
      ? {
          service: s,
          pods: behind(s),
          port:
            dicts(spec(s).ports).find((x) => num(x.port) === at!.port)?.targetPort ??
            dicts(spec(s).ports)[0]?.targetPort,
          ip: '',
        }
      : { pods: [p], port: at!.port, ip: '' }
  }

  // ——— Time
  const settle = (first = true) => {
    if (parts.controllers) {
      deployments()
      replicaSets()
      stateful()
      daemons()
      jobs()
      crons()
    }
    if (parts.scheduler) schedule()
    kubelets(first)
    if (first && parts.controllers) {
      deployments()
      replicaSets()
    }
  }
  const step = (t: number) => {
    now = t
    watch()
    traffic()
    if (parts.controllers) scalers()
    settle(false)
  }
  const tick = (to: number) => {
    last ||= to
    for (let t = last + 1000; t <= to; t += 1000) {
      step(t)
      last = t
    }
    now = Math.max(now, to)
  }
  // ——— The machines and what every cluster has from the start
  const begin_ = (at: number) => {
    now = last = at - 3 * DAY
    const names = o.names ?? Array.from({ length: o.workers ?? 3 }, (_, i) => `node-${i + 1}`)
    const add = (name: string, i: number, master = false) =>
      nodes.push({
        name,
        cpu: master ? 2000 : (o.cpu ?? 4) * 1000,
        mem: master ? 4096 : (o.mem ?? 8) * 1024,
        up: true,
        ready: true,
        cordoned: false,
        images: new Map(),
        master,
        version: 'v1.38.0',
        count: 1,
        files: new Map(),
        labels: {
          'kubernetes.io/hostname': name,
          'kubernetes.io/os': 'linux',
          ...(o.zones ? { 'topology.kubernetes.io/zone': 'zone-' + 'abc'[i % 3] } : {}),
          ...(master ? { 'node-role.kubernetes.io/control-plane': '' } : {}),
        },
        taints: master ? [{ key: 'node-role.kubernetes.io/control-plane', effect: 'NoSchedule' }] : [],
      })
    if (!o.bare) add('control', 0, true)
    names.forEach((n, i) => add(n, i))
    for (const n of ['default', 'kube-system', 'kube-public', 'kube-node-lease'])
      put(
        {
          apiVersion: 'v1',
          kind: 'Namespace',
          metadata: { name: n, labels: { 'kubernetes.io/metadata.name': n } },
        },
        '',
      )
    put(
      { apiVersion: 'v1', kind: 'ServiceAccount', metadata: { name: 'default', namespace: 'default' } },
      'default',
    )
    put(
      {
        apiVersion: 'storage.k8s.io/v1',
        kind: 'StorageClass',
        metadata: { name: 'standard' },
        provisioner: o.cloud ? 'disk.csi.cloud.example' : 'rancher.io/local-path',
        reclaimPolicy: 'Delete',
        volumeBindingMode: 'WaitForFirstConsumer',
      },
      '',
    )
    put(
      {
        apiVersion: 'v1',
        kind: 'Service',
        metadata: { name: 'kubernetes', namespace: 'default', labels: {} },
        spec: {
          type: 'ClusterIP',
          clusterIP: '10.96.0.1',
          ports: [{ name: 'https', port: 443, targetPort: 6443, protocol: 'TCP' }],
        },
      },
      'default',
    )
    if (!o.bare) {
      const system = (name: string, node: Node, owner?: Thing) => {
        const p = make(
          name,
          'kube-system',
          {
            metadata: { labels: { 'k8s-app': name.split('-')[0] } },
            spec: { containers: [{ name: name.split('-')[0], image: 'system' }] },
          },
          owner,
        )
        bind(p, node)
        Object.assign(p, { fixed: true, phase: 'Running', ready: true, readyAt: now })
        p.cans[0].state = { kind: 'running', at: now }
        p.cans[0].ready = true
      }
      for (const n of ['etcd', 'kube-apiserver', 'kube-controller-manager', 'kube-scheduler'])
        system(`${n}-control`, nodes[0])
      const proxy = put(
        {
          apiVersion: 'apps/v1',
          kind: 'DaemonSet',
          metadata: { name: 'kube-proxy', namespace: 'kube-system', labels: {} },
          spec: {
            selector: { matchLabels: { 'k8s-app': 'kube' } },
            template: {
              metadata: { labels: { 'k8s-app': 'kube' } },
              spec: {
                containers: [{ name: 'kube', image: 'system' }],
                tolerations: [{ operator: 'Exists' }],
              },
            },
          },
        },
        'kube-system',
      )
      for (const n of nodes) system(`kube-proxy-${tail('proxy' + n.name, 5)}`, n, proxy)
      system(`coredns-${tail('coredns', 5)}`, nodes[1] ?? nodes[0])
    }
    if (o.ingress)
      put(
        {
          apiVersion: 'gateway.networking.k8s.io/v1',
          kind: 'Gateway',
          metadata: { name: 'front', namespace: 'default' },
          spec: { gatewayClassName: 'cloud', listeners: [{ name: 'http', port: 80, protocol: 'HTTP' }] },
        },
        'default',
      )
    events.length = 0
    now = last = at
  }
  return {
    o,
    nodes,
    things,
    events,
    loads,
    parts,
    disks,
    metrics,
    forwards,
    all,
    get,
    pods,
    put,
    drop,
    remove,
    bury,
    make,
    tell,
    settle,
    tick,
    begin: begin_,
    fetch,
    ask,
    find,
    endpoints,
    matches,
    behind,
    owned,
    alive,
    revision,
    newest,
    requests,
    used,
    on,
    usage,
    external,
    imageOf,
    start,
    bears,
    obstacle,
    score,
    hosts,
    power,
    allowed,
    now: () => now,
    template,
    tail: (seed: string, n: number) => tail(seed + ++count, n),
    // How a file or a manifest looks when it's read back
    show: (t: Thing) => toYaml(t.y),
    pack,
    join: path_,
  }
}
