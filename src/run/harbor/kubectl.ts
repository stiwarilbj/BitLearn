import type { Hands, Result, Tools } from '../shell.ts'
import { no, ok, options, Refused, seconds } from './docker.ts'
import {
  labels,
  share,
  spec,
  type Can,
  type Cluster,
  type Ended,
  type Pod,
  type Thing,
} from './cluster.ts'
import {
  check,
  chosen,
  copy,
  deep,
  defaults,
  dict,
  dicts,
  group,
  kindOf,
  kinds,
  list,
  merge,
  num,
  one,
  others,
  pack,
  picks,
  same,
  sound,
  text,
} from './kinds.ts'
import { parseYaml, toYaml, YamlError, type Dict, type Yaml } from './yaml.ts'
import { overlay } from './overlay.ts'

// `kubectl` for the practice cluster. Tables, answers and errors follow kubectl 1.38.
const table = (rows: string[][]) => {
  if (!rows.length) return ''
  const wide = rows[0].map((_, i) => Math.max(6, ...rows.map((r) => (r[i] ?? '').length + 3)))
  return rows
    .map(
      (r) =>
        r
          .map((c, i) => (i === r.length - 1 ? c : c.padEnd(wide[i])))
          .join('')
          .trimEnd() + '\n',
    )
    .join('')
}
// 45s, 3m12s, 5h20m, 3d4h
export const age = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000)),
    m = Math.floor(s / 60),
    h = Math.floor(m / 60),
    d = Math.floor(h / 24)
  return s < 120
    ? `${s}s`
    : m < 10
      ? `${m}m${s % 60 ? (s % 60) + 's' : ''}`
      : m < 180
        ? `${m}m`
        : h < 8
          ? `${h}h${m % 60 ? (m % 60) + 'm' : ''}`
          : h < 48
            ? `${h}h`
            : d < 8
              ? `${d}d${h % 24 ? (h % 24) + 'h' : ''}`
              : `${d}d`
}
export const status = (p: Pod): string => {
  if (p.dying) return 'Terminating'
  if (p.why) return p.why
  const init = p.inits.findIndex((c) => !(c.state.kind === 'terminated' && !c.state.code))
  if (p.inits.length && init >= 0 && p.phase !== 'Failed') {
    const s = p.inits[init].state
    if (s.kind === 'waiting' && !/Creating|Initializing/.test(s.reason)) return 'Init:' + s.reason
    if (s.kind === 'terminated') return 'Init:Error'
    return `Init:${init}/${p.inits.length}`
  }
  if (!p.node) return 'Pending'
  const states = p.cans.map((c) => c.state)
  const bad = states.find((s) => s.kind === 'waiting') ?? states.find((s) => s.kind === 'terminated')
  if (bad) return (bad as { reason: string }).reason
  return 'Running'
}
export const readyText = (p: Pod) => `${p.cans.filter((c) => c.ready).length}/${p.cans.length}`

// The first place where a text can't be base64, counted as the real API server does
const crooked = (s: string): number | undefined => {
  const body = s.replace(/={1,2}$/, ''),
    bad = body.search(/[^A-Za-z0-9+/\n]/)
  if (bad >= 0) return bad
  if (s.replace(/\n/g, '').length % 4) return s.length - (s.length % 4)
}

export function kubectl(c: Cluster) {
  let space = 'default',
    // Ran over a command: what `rollout status` and `-w` print while they wait
    told = ''
  const stamp = (ms: number) => new Date(ms).toISOString().replace('.000', '')
  const long = (ms: number) => new Date(ms).toUTCString().replace('GMT', '+0000')
  const wideKinds = (k: string) => !!kinds[k]?.wide
  const nsOf = (k: string, ns: string) => (wideKinds(k) ? '' : ns)
  const missing = (k: string, name: string) =>
    new Refused(`Error from server (NotFound): ${kinds[k].many}${group(k)} "${name}" not found`)
  const need = (k: string, ns: string, name: string): Thing => {
    const t =
      k === 'Node' || k === 'EndpointSlice'
        ? synthetic(k, ns).find((x) => x.name === name)
        : c.get(k, nsOf(k, ns), name)
    if (!t) throw missing(k, name)
    return t
  }
  // Nodes and endpoint slices aren't stored as objects here, but they can be listed like others.
  const synthetic = (k: string, ns?: string): Thing[] =>
    k === 'Node'
      ? c.nodes.map((n) => ({
          kind: 'Node',
          name: n.name,
          ns: '',
          born: c.now() - 3 * 864e5,
          uid: n.name,
          y: {
            apiVersion: 'v1',
            kind: 'Node',
            metadata: { name: n.name, labels: n.labels },
            spec: {
              taints: n.taints as unknown as Yaml,
              ...(n.cordoned ? { unschedulable: true } : {}),
            },
            status: { capacity: { cpu: String(n.cpu / 1000), memory: n.mem + 'Mi' } },
          },
        }))
      : c
          .all('Service', ns)
          .filter((s) => Object.keys(dict(spec(s).selector)).length)
          .map((s) => ({
            kind: k,
            name: `${s.name}-${s.uid.slice(0, 5)}`,
            ns: s.ns,
            born: s.born,
            uid: 'e' + s.uid,
            y: {
              apiVersion: 'discovery.k8s.io/v1',
              kind: k,
              metadata: { name: s.name },
              service: s.name,
            },
          }))
  const every = (k: string, ns?: string) => {
    const all =
      k === 'Node' || k === 'EndpointSlice' ? synthetic(k, ns) : c.all(k, wideKinds(k) ? undefined : ns)
    return all.sort((a, b) =>
      a.ns !== b.ns ? (a.ns < b.ns ? -1 : 1) : k === 'Node' ? 0 : a.name < b.name ? -1 : 1,
    )
  }

  // ——— Tables
  const targets = (t: Thing) => {
    const seen = dict(dict(t.y.status).seen),
      m = dicts(spec(t).metrics)
    return m
      .map(
        (x) =>
          `${text(deep(x, 'resource.name'))}: ${seen[text(deep(x, 'resource.name'))] === undefined ? '<unknown>' : seen[text(deep(x, 'resource.name'))] + '%'}/${text(deep(x, 'resource.target.averageUtilization'))}%`,
      )
      .join(', ')
  }
  const mates = (t: Thing) =>
    t.kind === 'Deployment'
      ? c.owned(t, 'ReplicaSet').flatMap((r) => c.owned(r) as Pod[])
      : (c.owned(t) as Pod[])
  const good = (p: Pod) => p.ready && !p.dying
  const ports = (t: Thing) =>
    dicts(spec(t).ports)
      .map(
        (p) => `${text(p.port)}${p.nodePort ? ':' + text(p.nodePort) : ''}/${text(p.protocol, 'TCP')}`,
      )
      .join(',') || '<none>'
  const roles = (n: string) => (c.nodes.find((x) => x.name === n)!.master ? 'control-plane' : '<none>')
  const facts: Record<
    string,
    { head: string; row: (t: Thing) => string[]; more?: string; extra?: (t: Thing) => string[] }
  > = {
    Pod: {
      head: 'READY STATUS RESTARTS AGE',
      more: 'IP NODE',
      row: (t) => {
        const p = t as Pod,
          sum = [...p.cans].reduce((n, x) => n + x.restarts, 0),
          lastEnd = Math.max(0, ...p.cans.map((x) => x.last?.at ?? 0))
        return [
          readyText(p),
          status(p),
          sum ? `${sum} (${age(c.now() - lastEnd)} ago)` : '0',
          age(c.now() - t.born),
        ]
      },
      extra: (t) => [(t as Pod).ip || '<none>', (t as Pod).node ?? '<none>'],
    },
    Deployment: {
      head: 'READY UP-TO-DATE AVAILABLE AGE',
      more: 'CONTAINERS IMAGES SELECTOR',
      row: (t) => {
        const r = c.newest(t),
          fresh = 'uid' in r ? c.alive(r as Thing).length : 0,
          up = mates(t).filter(good).length
        return [`${up}/${num(spec(t).replicas)}`, String(fresh), String(up), age(c.now() - t.born)]
      },
      extra: (t) => [images(t, 'name'), images(t, 'image'), picked(t)],
    },
    ReplicaSet: {
      head: 'DESIRED CURRENT READY AGE',
      more: 'CONTAINERS IMAGES SELECTOR',
      row: (t) => [
        text(spec(t).replicas),
        String(c.alive(t).length),
        String(mates(t).filter(good).length),
        age(c.now() - t.born),
      ],
      extra: (t) => [images(t, 'name'), images(t, 'image'), picked(t)],
    },
    StatefulSet: {
      head: 'READY AGE',
      row: (t) => [`${mates(t).filter(good).length}/${num(spec(t).replicas)}`, age(c.now() - t.born)],
    },
    DaemonSet: {
      head: 'DESIRED CURRENT READY AGE',
      row: (t) => [
        String(c.nodes.filter((n) => c.bears(dict(deep(spec(t), 'template.spec')), n)).length),
        String(mates(t).length),
        String(mates(t).filter(good).length),
        age(c.now() - t.born),
      ],
    },
    Service: {
      head: 'TYPE CLUSTER-IP EXTERNAL-IP PORT(S) AGE',
      more: 'SELECTOR',
      row: (t) => [
        text(spec(t).type),
        text(spec(t).clusterIP, '<none>'),
        spec(t).type === 'LoadBalancer' ? (c.external(t) ?? '<pending>') : '<none>',
        ports(t),
        age(c.now() - t.born),
      ],
      extra: (t) => [
        Object.entries(dict(spec(t).selector))
          .map((x) => x.join('='))
          .join(',') || '<none>',
      ],
    },
    ConfigMap: {
      head: 'DATA AGE',
      row: (t) => [String(Object.keys(dict(t.y.data)).length), age(c.now() - t.born)],
    },
    Secret: {
      head: 'TYPE DATA AGE',
      row: (t) => [
        text(t.y.type, 'Opaque'),
        String(Object.keys(dict(t.y.data)).length),
        age(c.now() - t.born),
      ],
    },
    Namespace: { head: 'STATUS AGE', row: (t) => ['Active', age(c.now() - t.born)] },
    Node: {
      head: 'STATUS ROLES AGE VERSION',
      more: 'INTERNAL-IP',
      row: (t) => {
        const n = c.nodes.find((x) => x.name === t.name)!
        return [
          (n.ready ? 'Ready' : 'NotReady') + (n.cordoned ? ',SchedulingDisabled' : ''),
          roles(t.name),
          age(c.now() - t.born),
          n.version,
        ]
      },
      extra: (t) => [`172.18.0.${c.nodes.findIndex((x) => x.name === t.name) + 2}`],
    },
    Job: {
      head: 'STATUS COMPLETIONS DURATION AGE',
      row: (t) => {
        const st = dict(t.y.status),
          end = st.done ? num(st.at) : c.now()
        return [
          text(st.done, spec(t).suspend ? 'Suspended' : 'Running'),
          `${num(st.won)}/${num(spec(t).completions, 1)}`,
          age(end - t.born),
          age(c.now() - t.born),
        ]
      },
    },
    CronJob: {
      head: 'SCHEDULE TIMEZONE SUSPEND ACTIVE LAST·SCHEDULE AGE',
      row: (t) => {
        const st = dict(t.y.status)
        return [
          text(spec(t).schedule),
          text(spec(t).timeZone, '<none>'),
          spec(t).suspend ? 'True' : 'False',
          String(c.owned(t, 'Job').filter((j) => !dict(j.y.status).done).length),
          st.last ? age(c.now() - num(st.last)) : '<none>',
          age(c.now() - t.born),
        ]
      },
    },
    PersistentVolumeClaim: {
      head: 'STATUS VOLUME CAPACITY ACCESS·MODES STORAGECLASS AGE',
      row: (t) => [
        spec(t).volumeName ? 'Bound' : 'Pending',
        text(spec(t).volumeName),
        spec(t).volumeName ? text(deep(spec(t), 'resources.requests.storage')) : '',
        spec(t).volumeName ? modes(spec(t).accessModes) : '',
        text(spec(t).storageClassName),
        age(c.now() - t.born),
      ],
    },
    PersistentVolume: {
      head: 'CAPACITY ACCESS·MODES RECLAIM·POLICY STATUS CLAIM STORAGECLASS AGE',
      row: (t) => [
        text(deep(spec(t), 'capacity.storage')),
        modes(spec(t).accessModes),
        text(spec(t).persistentVolumeReclaimPolicy),
        text(dict(t.y.status).phase, 'Bound'),
        `${text(deep(spec(t), 'claimRef.namespace'))}/${text(deep(spec(t), 'claimRef.name'))}`,
        text(spec(t).storageClassName),
        age(c.now() - t.born),
      ],
    },
    StorageClass: {
      head: 'PROVISIONER RECLAIMPOLICY VOLUMEBINDINGMODE AGE',
      row: (t) => [
        text(t.y.provisioner),
        text(t.y.reclaimPolicy),
        text(t.y.volumeBindingMode),
        age(c.now() - t.born),
      ],
    },
    HorizontalPodAutoscaler: {
      head: 'REFERENCE TARGETS MINPODS MAXPODS REPLICAS AGE',
      row: (t) => {
        const r = dict(spec(t).scaleTargetRef),
          d = c.get(text(r.kind), t.ns, text(r.name))
        return [
          `${text(r.kind)}/${text(r.name)}`,
          targets(t),
          text(spec(t).minReplicas),
          text(spec(t).maxReplicas),
          text(d && spec(d).replicas, '0'),
          age(c.now() - t.born),
        ]
      },
    },
    Ingress: {
      head: 'CLASS HOSTS ADDRESS PORTS AGE',
      row: (t) => [
        text(spec(t).ingressClassName, '<none>'),
        dicts(spec(t).rules)
          .map((r) => text(r.host, '*'))
          .join(','),
        c.o.ingress ? '203.0.113.10' : '',
        '80' + (spec(t).tls ? ', 443' : ''),
        age(c.now() - t.born),
      ],
    },
    Gateway: {
      head: 'CLASS ADDRESS PROGRAMMED AGE',
      row: (t) => [text(spec(t).gatewayClassName), '203.0.113.10', 'True', age(c.now() - t.born)],
    },
    HTTPRoute: {
      head: 'HOSTNAMES AGE',
      row: (t) => [JSON.stringify(spec(t).hostnames ?? []), age(c.now() - t.born)],
    },
    NetworkPolicy: {
      head: 'POD-SELECTOR AGE',
      row: (t) => [
        Object.entries(dict(deep(spec(t), 'podSelector.matchLabels')))
          .map((x) => x.join('='))
          .join(',') || '<none>',
        age(c.now() - t.born),
      ],
    },
    EndpointSlice: {
      head: 'ADDRESSTYPE PORTS ENDPOINTS AGE',
      row: (t) => {
        const s = c.get('Service', t.ns, text(t.y.service))!,
          ips = c.endpoints(s).map((p) => p.ip)
        return [
          'IPv4',
          ips.length
            ? dicts(spec(s).ports)
                .map((p) => text(p.targetPort))
                .join(',') || '<unset>'
            : '<unset>',
          ips.length
            ? ips.slice(0, 3).join(',') + (ips.length > 3 ? ` + ${ips.length - 3} more...` : '')
            : '<unset>',
          age(c.now() - t.born),
        ]
      },
    },
    PodDisruptionBudget: {
      head: 'MIN·AVAILABLE MAX·UNAVAILABLE ALLOWED·DISRUPTIONS AGE',
      row: (t) => [
        text(spec(t).minAvailable, 'N/A'),
        text(spec(t).maxUnavailable, 'N/A'),
        String(spareOf(t)),
        age(c.now() - t.born),
      ],
    },
    ServiceAccount: { head: 'AGE', row: (t) => [age(c.now() - t.born)] },
    Role: { head: 'CREATED·AT', row: (t) => [stamp(t.born)] },
    ClusterRole: { head: 'CREATED·AT', row: (t) => [stamp(t.born)] },
    RoleBinding: {
      head: 'ROLE AGE',
      row: (t) => [
        `${text(deep(t.y, 'roleRef.kind'))}/${text(deep(t.y, 'roleRef.name'))}`,
        age(c.now() - t.born),
      ],
    },
    ClusterRoleBinding: {
      head: 'ROLE AGE',
      row: (t) => [
        `${text(deep(t.y, 'roleRef.kind'))}/${text(deep(t.y, 'roleRef.name'))}`,
        age(c.now() - t.born),
      ],
    },
    ResourceQuota: {
      head: 'REQUEST AGE',
      row: (t) => {
        const u = c.usage(t.ns)
        return [
          Object.entries(dict(spec(t).hard))
            .map(
              ([k, v]) =>
                `${k}: ${k.endsWith('memory') ? (u[k] ?? 0) + 'Mi' : k.endsWith('cpu') ? (u[k] ?? 0) + 'm' : (u[k] ?? 0)}/${text(v)}`,
            )
            .join(', '),
          age(c.now() - t.born),
        ]
      },
    },
  }
  const modes = (y: Yaml | undefined) =>
    list(y)
      .map(
        (m) =>
          ({
            ReadWriteOnce: 'RWO',
            ReadWriteMany: 'RWX',
            ReadOnlyMany: 'ROX',
            ReadWriteOncePod: 'RWOP',
          })[text(m)] ?? text(m),
      )
      .join(',')
  const images = (t: Thing, f: string) =>
    dicts(deep(spec(t), 'template.spec.containers'))
      .map((x) => text(x[f]))
      .join(',')
  const picked = (t: Thing) =>
    Object.entries(dict(deep(spec(t), 'selector.matchLabels')))
      .map((x) => x.join('='))
      .join(',')
  const covered = (b: Thing) => c.pods(b.ns).filter((p) => p.node && picks(spec(b).selector, labels(p)))
  // How many pods may leave right now without breaking the promise
  const spareOf = (b: Thing) => {
    const all = covered(b),
      up = all.filter(good).length,
      total = new Set(all.map((p) => p.owner?.owner ?? p.owner)).size
        ? [...new Set(all.map((p) => p.owner))].reduce((n, o) => n + (o ? num(spec(o).replicas) : 0), 0)
        : all.length
    const least =
      spec(b).minAvailable !== undefined
        ? share(spec(b).minAvailable, total, true)
        : total - share(spec(b).maxUnavailable, total, false)
    return Math.max(0, up - least)
  }
  const show = (
    k: string,
    things: Thing[],
    o: { wide: boolean; prefix: boolean; ns: boolean; head: boolean; tags: boolean },
  ) => {
    const f = facts[k]
    const wide = o.wide && f.more
    const head = [
      ...(o.ns ? ['NAMESPACE'] : []),
      'NAME',
      ...f.head.split(' '),
      ...(wide ? f.more!.split(' ') : []),
      ...(o.tags ? ['LABELS'] : []),
    ].map((h) => h.replaceAll('·', ' '))
    const rows = things.map((t) => [
      ...(o.ns ? [t.ns] : []),
      (o.prefix ? one(k) + '/' : '') + t.name,
      ...f.row(t),
      ...(wide ? f.extra!(t) : []),
      ...(o.tags
        ? [
            Object.entries(labels(t))
              .map((x) => x.join('='))
              .sort()
              .join(',') || '<none>',
          ]
        : []),
    ])
    return table(o.head ? [head, ...rows] : rows)
  }
  // What the server would print: the object with its times and its state
  const full = (t: Thing): Dict => {
    const y = copy(t.y)
    const meta = dict(y.metadata)
    for (const k of ['sum', 'revision', 'service']) delete meta[k]
    if (t.kind === 'Deployment')
      meta.annotations = {
        'deployment.kubernetes.io/revision': String(revisionOf(t)),
        ...dict(meta.annotations),
      }
    for (const k of ['progress', 'ups', 'service']) delete y[k]
    Object.assign(
      meta,
      {
        creationTimestamp: stamp(t.born),
        uid: `${t.uid.slice(0, 8)}-${t.uid.slice(8, 12)}-${t.uid.slice(12, 16)}-${t.uid.slice(16, 20)}`,
      },
      wideKinds(t.kind) ? {} : { namespace: t.ns },
    )
    if (t.kind === 'Pod') {
      const p = t as Pod
      y.spec = { ...dict(y.spec), ...(p.node ? { nodeName: p.node } : {}) }
      y.status = {
        phase: p.phase,
        ...(p.ip ? { podIP: p.ip } : {}),
        containerStatuses: p.cans.map((x) => ({
          name: x.name,
          ready: x.ready,
          restartCount: x.restarts,
          image: text(x.spec.image),
        })),
      }
    } else if (t.kind === 'Deployment')
      y.status = {
        replicas: mates(t).filter((p) => !p.dying).length,
        readyReplicas: mates(t).filter(good).length,
      }
    else if (t.kind === 'Service')
      y.status = { loadBalancer: c.external(t) ? { ingress: [{ ip: c.external(t)! }] } : {} }
    else if (t.kind !== 'Node') delete y.status
    return y
  }
  const revisionOf = (d: Thing) => Math.max(0, ...c.owned(d, 'ReplicaSet').map(c.revision))
  // {.spec.replicas}, {.items[*].metadata.name}, {.data.tls\.crt}
  const path = (y: Yaml, t: string) =>
    t.replace(/\{range [^}]*\}|\{end\}/g, '').replace(/\{("[^"]*"|[^}]*)\}/g, (_, e: string) => {
      if (e[0] === '"') return e.slice(1, -1).replaceAll('\\n', '\n').replaceAll('\\t', '\t')
      let at: Yaml[] = [y]
      for (const [, name, i] of e.matchAll(/\.((?:\\.|[^.[\]])+)|\[([^\]]+)\]/g))
        at = at
          .flatMap((v) =>
            name !== undefined
              ? [dict(v)[name.replaceAll('\\.', '.')]]
              : i === '*'
                ? list(v)
                : [list(v)[+i]],
          )
          .filter((v) => v !== undefined) as Yaml[]
      return at.map((v) => (typeof v === 'object' ? JSON.stringify(v) : String(v))).join(' ')
    })

  // ——— Changing objects
  const read = (s: Hands, where: string): { y: Dict; file: string }[] => {
    let sources: [string, string][]
    if (where === '-') sources = [['STDIN', s.stdin]]
    else {
      const t = s.text(where)
      if (t !== undefined) sources = [[where, t]]
      else {
        const inside = s
          .list(where)
          .filter(([p]) => /^[^/]+\.(ya?ml|json)$/.test(p))
          .map(([p, f]) => [where.replace(/\/$/, '') + '/' + p, f.text] as [string, string])
        if (!inside.length) throw new Refused(`error: the path "${where}" does not exist`)
        sources = inside.sort()
      }
    }
    return sources.flatMap(([name, t]) => {
      try {
        return parseYaml(t)
          .filter((y) => y !== null)
          .map((y) => ({ y: dict(y), file: name }))
      } catch (e) {
        if (e instanceof YamlError)
          throw new Refused(`error: error parsing ${name}: error converting YAML to JSON: ${e.message}`)
        throw e
      }
    })
  }
  const accept = (y: Dict, name: string, verb = 'creating'): Dict => {
    const k = text(y.kind)
    if (!y.kind || !y.apiVersion) {
      const lacks = [
        ...(y.apiVersion ? [] : ['apiVersion not set']),
        ...(y.kind ? [] : ['kind not set']),
      ]
      throw new Refused(
        `error: error validating "${name}": error validating data: [${lacks.join(', ')}]; if you choose to ignore these errors, turn validation off with --validate=false`,
      )
    }
    if (!kinds[k] && others.includes(k))
      throw new Refused(`A real cluster knows the kind ${k}. This practice cluster doesn't have it.`)
    if (!kinds[k] || kinds[k].api !== y.apiVersion)
      throw new Refused(
        `error: resource mapping not found for name: "${text(deep(y, 'metadata.name'))}" namespace: "${text(deep(y, 'metadata.namespace'))}" from "${name}": no matches for kind "${k}" in version "${text(y.apiVersion)}"\nensure CRDs are installed first`,
      )
    const wrong = check(y),
      version = kinds[k].api.split('/').at(-1)
    if (wrong.types.length || wrong.names.length)
      throw new Refused(
        `Error from server (BadRequest): error when ${verb} "${name}": ${k} in version "${version}" cannot be handled as a ${k}: ${wrong.types.length ? wrong.types[0] : 'strict decoding error: ' + wrong.names.join(', ')}`,
      )
    if (wrong.lacks.length)
      throw new Refused(
        `A real cluster knows the field ${wrong.lacks[0]}. This practice cluster doesn't have it.`,
      )
    const odd = k === 'Secret' ? Object.values(dict(y.data)).map((v) => crooked(text(v))) : [],
      first = odd.find((n) => n !== undefined)
    if (first !== undefined)
      throw new Refused(
        `Error from server (BadRequest): error when ${verb} "${name}": Secret in version "v1" cannot be handled as a Secret: illegal base64 data at input byte ${first}`,
      )
    return y
  }
  const refuse = (y: Dict) => {
    const bad = sound(y)
    if (bad.length)
      throw new Refused(
        `The ${text(y.kind)} "${text(deep(y, 'metadata.name'))}" is invalid: ${bad.length > 1 ? '\n' + bad.map((b) => '* ' + b).join('\n') : bad[0]}`,
      )
  }
  const fixed = (t: Thing, next: Dict) => {
    const say = (what: string, v: Yaml | undefined) =>
      new Refused(
        `The ${t.kind} "${t.name}" is invalid: ${what}: Invalid value: ${JSON.stringify(v)}: field is immutable`,
      )
    if (
      /^(Deployment|ReplicaSet|DaemonSet)$/.test(t.kind) &&
      !same(deep(next, 'spec.selector.matchLabels'), deep(t.y, 'spec.selector.matchLabels'))
    )
      throw say('spec.selector', deep(next, 'spec.selector'))
    if (t.kind === 'StatefulSet')
      for (const k of ['serviceName', 'volumeClaimTemplates', 'selector'])
        if (!same(dict(next.spec)[k], spec(t)[k]))
          throw new Refused(
            `The StatefulSet "${t.name}" is invalid: spec: Forbidden: updates to statefulset spec for fields other than 'replicas', 'ordinals', 'template', 'updateStrategy', 'revisionHistoryLimit', 'persistentVolumeClaimRetentionPolicy' and 'minReadySeconds' are forbidden`,
          )
    if (t.kind === 'Job' && !same(dict(next.spec).template, spec(t).template))
      throw say('spec.template', dict(next.spec).template)
    if (
      t.kind === 'Pod' &&
      !same(
        {
          ...dict(next.spec),
          containers: dicts(deep(next, 'spec.containers')).map((x) => ({ ...x, image: '' })),
        },
        { ...spec(t), containers: dicts(spec(t).containers).map((x) => ({ ...x, image: '' })) },
      )
    )
      throw new Refused(
        `The Pod "${t.name}" is invalid: spec: Forbidden: pod updates may not change fields other than \`spec.containers[*].image\`,\`spec.initContainers[*].image\`,\`spec.activeDeadlineSeconds\`,\`spec.tolerations\` (only additions to existing tolerations),\`spec.terminationGracePeriodSeconds\``,
      )
  }
  const space_ = (y: Dict, ns: string) =>
    wideKinds(text(y.kind)) ? '' : text(deep(y, 'metadata.namespace'), ns)
  const born = (y: Dict, ns: string, last?: Dict): Thing => {
    const k = text(y.kind)
    if (!wideKinds(k) && !c.get('Namespace', '', ns))
      throw new Refused(
        `Error from server (NotFound): error when creating "${text(deep(y, 'metadata.name'))}": namespaces "${ns}" not found`,
      )
    defaults(y)
    refuse(y)
    let t: Thing
    if (k === 'Pod') t = c.make(text(deep(y, 'metadata.name')), ns, y)
    else t = c.put({ ...y, metadata: { labels: {}, ...dict(y.metadata) } }, ns)
    if (k === 'Namespace') {
      dict(t.y.metadata).labels = { 'kubernetes.io/metadata.name': t.name, ...labels(t) }
      c.put(
        { apiVersion: 'v1', kind: 'ServiceAccount', metadata: { name: 'default', namespace: t.name } },
        t.name,
      )
    }
    t.last = last
    return t
  }
  const change = (t: Thing, next: Dict) => {
    const y = defaults(next)
    refuse(y)
    fixed(t, y)
    if (t.kind === 'Service') Object.assign(dict(y.spec), { clusterIP: spec(t).clusterIP })
    t.y = y
    if (t.kind === 'Pod') {
      const p = t as Pod
      for (const x of p.cans) {
        const s = dicts(deep(y, 'spec.containers')).find((z) => z.name === x.name)!
        if (s.image !== x.spec.image) {
          x.pulled = false
          x.due = c.now()
          if (x.box && !x.box.proc.over) x.box.proc.stop(c.now())
        }
        x.spec = s
      }
    }
  }
  const apply = (y: Dict, file: string, ns: string): string => {
    const at = c.get(text(y.kind), space_(y, ns), text(deep(y, 'metadata.name')))
    accept(y, file, at ? 'applying patch to' : 'creating')
    const name = `${one(text(y.kind))}/${text(deep(y, 'metadata.name'))}`
    if (!at) {
      const last = copy(y)
      born(y, space_(y, ns), last)
      return `${name} created`
    }
    const was = at.y,
      next = dict(merge(was, at.last, defaults(copy(y))))
    const calm = same({ ...defaults(copy(next)), status: {} }, { ...copy(was), status: {} })
    if (!calm) change(at, next)
    at.last = copy(y)
    return `${name} ${calm ? 'unchanged' : 'configured'}`
  }

  // ——— Details
  const events = (t: Thing) => {
    const mine = c.events.filter(
      (e) => e.kind === t.kind && e.name === t.name && (e.ns === t.ns || !t.ns),
    )
    if (!mine.length) return 'Events:                   <none>\n'
    const rows = mine
      .sort((a, b) => a.at - b.at || a.first - b.first)
      .map((e) => [
        '  ' + e.type,
        e.reason,
        e.count > 1
          ? `${age(c.now() - e.at)} (x${e.count} over ${age(c.now() - e.first)})`
          : age(c.now() - e.at),
        e.from,
        (e.box ? `spec.containers{${e.box}}: ` : '') + e.message,
      ])
    const wide = [0, 1, 2, 3].map(
      (i) =>
        Math.max(...rows.map((r) => r[i].length), ['  Type', 'Reason', 'Age', 'From'][i].length) + 2,
    )
    const line = (r: string[]) => r.map((x, i) => (i < 4 ? x.padEnd(wide[i]) : x)).join('') + '\n'
    return (
      'Events:\n' +
      line(['  Type', 'Reason', 'Age', 'From', 'Message']) +
      line(['  ----', '------', '---', '----', '-------'].map((x) => x)) +
      rows.map(line).join('')
    )
  }
  const field = (name: string, v: string, wide = 18) => `${(name + ':').padEnd(wide)}${v}\n`
  const map = (name: string, d: Dict, wide = 18) => {
    const e = Object.entries(d).filter(([k]) => k !== 'sum')
    return e.length
      ? e
          .map(([k, v], i) => (i ? ' '.repeat(wide) : (name + ':').padEnd(wide)) + `${k}=${text(v)}\n`)
          .join('')
      : field(name, '<none>', wide)
  }
  const probeText = (x: Dict) => {
    const what = x.httpGet
      ? `http-get http://:${text(dict(x.httpGet).port)}${text(dict(x.httpGet).path, '/')}`
      : x.tcpSocket
        ? `tcp-socket :${text(dict(x.tcpSocket).port)}`
        : `exec [${list(dict(x.exec).command).join(' ')}]`
    return `${what} delay=${num(x.initialDelaySeconds)}s timeout=${num(x.timeoutSeconds, 1)}s period=${num(x.periodSeconds, 10)}s #success=${num(x.successThreshold, 1)} #failure=${num(x.failureThreshold, 3)}`
  }
  const boxText = (x: Dict, s?: Can) => {
    let out = `  ${text(x.name)}:\n`
    const f = (n: string, v: string) => void (out += `    ${(n + ':').padEnd(16)}${v}\n`)
    f('Image', text(x.image))
    if (x.ports)
      f(
        'Port',
        dicts(x.ports)
          .map((p) => `${text(p.containerPort)}/TCP`)
          .join(', '),
      )
    if (x.command)
      out += `    Command:\n${list(x.command)
        .map((w) => `      ${text(w)}\n`)
        .join('')}`
    if (x.args)
      out += `    Args:\n${list(x.args)
        .map((w) => `      ${text(w)}\n`)
        .join('')}`
    const state = (label: string, e: Can['state']) => {
      f(label, e.kind === 'running' ? 'Running' : e.kind === 'waiting' ? 'Waiting' : 'Terminated')
      if (e.kind === 'running') f('  Started', long(e.at))
      else f('  Reason', e.reason)
      if (e.kind === 'waiting' && e.message && label === 'State') f('  Message', e.message)
      if (e.kind === 'terminated') {
        f('  Exit Code', String(e.code))
        f('  Started', long(e.began))
        f('  Finished', long(e.at))
      }
    }
    if (s) {
      state('State', s.state)
      if (s.last) state('Last State', { kind: 'terminated', ...s.last })
      f('Ready', s.ready ? 'True' : 'False')
      f('Restart Count', String(s.restarts))
    }
    for (const w of ['limits', 'requests']) {
      const d = dict(dict(x.resources)[w])
      if (Object.keys(d).length)
        out += `    ${w[0].toUpperCase() + w.slice(1)}:\n${Object.entries(d)
          .map(([k, v]) => `      ${(k + ':').padEnd(9)} ${text(v)}\n`)
          .join('')}`
    }
    for (const [k, n] of [
      ['livenessProbe', 'Liveness'],
      ['readinessProbe', 'Readiness'],
      ['startupProbe', 'Startup'],
    ])
      if (x[k]) f(n, probeText(dict(x[k])))
    if (dicts(x.envFrom).length)
      out += `    Environment Variables from:\n${dicts(x.envFrom)
        .map(
          (e) =>
            `      ${text(dict(e.configMapRef ?? e.secretRef).name)}  ${e.configMapRef ? 'ConfigMap' : 'Secret'}  Optional: false\n`,
        )
        .join('')}`
    const env = dicts(x.env).map((e) => {
      const m = dict(e.valueFrom),
        r = dict(m.configMapKeyRef ?? m.secretKeyRef)
      return `      ${text(e.name)}:  ${e.valueFrom ? (m.fieldRef ? `(v1:${text(dict(m.fieldRef).fieldPath)})` : `<set to the key '${text(r.key)}' ${m.secretKeyRef ? 'in secret' : 'of config map'} '${text(r.name)}'>  Optional: false`) : text(e.value)}\n`
    })
    out += env.length ? `    Environment:\n${env.join('')}` : '    Environment:    <none>\n'
    const m = dicts(x.volumeMounts)
    out += m.length
      ? `    Mounts:\n${m.map((v) => `      ${text(v.mountPath)} from ${text(v.name)} (${v.readOnly ? 'ro' : 'rw'})\n`).join('')}`
      : ''
    return out
  }
  const volumes = (s: Dict) => {
    const v = dicts(s.volumes)
    if (!v.length) return ''
    return `Volumes:\n${v
      .map((x) => {
        const [type, name] = x.configMap
          ? ['ConfigMap (a volume populated by a ConfigMap)', text(dict(x.configMap).name)]
          : x.secret
            ? ['Secret (a volume populated by a Secret)', text(dict(x.secret).secretName)]
            : x.persistentVolumeClaim
              ? [
                  'PersistentVolumeClaim (a reference to a PersistentVolumeClaim in the same namespace)',
                  text(dict(x.persistentVolumeClaim).claimName),
                ]
              : x.hostPath
                ? ['HostPath (bare host directory volume)', text(dict(x.hostPath).path)]
                : ["EmptyDir (a temporary directory that shares a pod's lifetime)", '']
        return `  ${text(x.name)}:\n    Type:       ${type}\n${name ? `    ${x.persistentVolumeClaim ? 'ClaimName' : x.hostPath ? 'Path' : x.secret ? 'SecretName' : 'Name'}:  ${name}\n` : ''}`
      })
      .join('')}`
  }
  const describe = (t: Thing): string => {
    if (t.kind === 'Pod') {
      const p = t as Pod
      const top =
        Object.keys(dict(dict(p.cans[0].spec.resources).limits)).length === 2 &&
        same(
          dict(p.cans[0].spec.resources).limits,
          dict(p.cans[0].spec.resources).requests ?? dict(p.cans[0].spec.resources).limits,
        )
      return (
        field('Name', p.name) +
        field('Namespace', p.ns) +
        field('Service Account', text(spec(p).serviceAccountName, 'default')) +
        field(
          'Node',
          p.node ? `${p.node}/172.18.0.${c.nodes.findIndex((n) => n.name === p.node) + 2}` : '<none>',
        ) +
        (p.began ? field('Start Time', long(p.began)) : '') +
        map('Labels', labels(p)) +
        field('Status', p.dying ? `Terminating (lasts ${age(c.now() - p.dying)})` : p.phase) +
        field('IP', p.ip || '') +
        (p.owner ? field('Controlled By', `${p.owner.kind}/${p.owner.name}`) : '') +
        (p.inits.length ? 'Init Containers:\n' + p.inits.map((x) => boxText(x.spec, x)).join('') : '') +
        'Containers:\n' +
        p.cans.map((x) => boxText(x.spec, x)).join('') +
        `Conditions:\n  Type              Status\n  Ready             ${p.ready ? 'True' : 'False'}\n  PodScheduled      ${p.node ? 'True' : 'False'}\n` +
        volumes(spec(p)) +
        field(
          'QoS Class',
          top ? 'Guaranteed' : p.cans.some((x) => x.spec.resources) ? 'Burstable' : 'BestEffort',
        ) +
        (spec(p).nodeSelector ? map('Node-Selectors', dict(spec(p).nodeSelector)) : '') +
        events(p)
      )
    }
    if (t.kind === 'Deployment') {
      const s = spec(t),
        r = dict(deep(s, 'strategy.rollingUpdate')),
        all = mates(t).filter((p) => !p.dying),
        up = all.filter(good).length,
        next = c.newest(t),
        fresh = 'uid' in next ? (next as Thing) : undefined,
        size = (x: Thing) => `${x.name} (${c.alive(x).length}/${num(spec(x).replicas)} replicas created)`
      const old = c.owned(t, 'ReplicaSet').filter((x) => x !== fresh)
      return (
        field('Name', t.name, 24) +
        field('Namespace', t.ns, 24) +
        field('CreationTimestamp', long(t.born), 24) +
        map('Labels', labels(t), 24) +
        field('Annotations', `deployment.kubernetes.io/revision: ${revisionOf(t)}`, 24) +
        field('Selector', picked(t), 24) +
        field(
          'Replicas',
          `${num(s.replicas)} desired | ${fresh ? c.alive(fresh).length : 0} updated | ${all.length} total | ${up} available | ${all.length - up} unavailable`,
          24,
        ) +
        field('StrategyType', text(deep(s, 'strategy.type')), 24) +
        (r.maxSurge !== undefined
          ? field(
              'RollingUpdateStrategy',
              `${text(r.maxUnavailable)} max unavailable, ${text(r.maxSurge)} max surge`,
              24,
            )
          : '') +
        `Pod Template:\n${map('  Labels', dict(deep(s, 'template.metadata.labels')), 16)}  Containers:\n${dicts(
          deep(s, 'template.spec.containers'),
        )
          .map((x) => boxText(x).replace(/^/gm, ' ').trimEnd() + '\n')
          .join('')}` +
        `Conditions:\n  Type           Status  Reason\n  ----           ------  ------\n  Available      ${up >= num(s.replicas) - share(r.maxUnavailable, num(s.replicas), false) ? 'True    MinimumReplicasAvailable' : 'False   MinimumReplicasUnavailable'}\n  Progressing    ${stuck(t) ? 'False   ProgressDeadlineExceeded' : done(t) ? 'True    NewReplicaSetAvailable' : 'True    ReplicaSetUpdated'}\n` +
        field('OldReplicaSets', old.map(size).join(', ') || '<none>', 16) +
        field('NewReplicaSet', fresh ? size(fresh) : '<none>', 16) +
        events(t)
      )
    }
    if (t.kind === 'Service') {
      const s = spec(t),
        e = c.endpoints(t),
        p = dicts(s.ports)
      return (
        field('Name', t.name, 26) +
        field('Namespace', t.ns, 26) +
        map('Labels', labels(t), 26) +
        field(
          'Selector',
          Object.entries(dict(s.selector))
            .map((x) => x.join('='))
            .join(',') || '<none>',
          26,
        ) +
        field('Type', text(s.type), 26) +
        field('IP', text(s.clusterIP), 26) +
        (s.type === 'LoadBalancer'
          ? field('LoadBalancer Ingress', c.external(t) ?? '<pending>', 26)
          : '') +
        p
          .map(
            (x) =>
              field('Port', `${text(x.name, '<unset>')}  ${text(x.port)}/TCP`, 26) +
              field('TargetPort', `${text(x.targetPort)}/TCP`, 26) +
              (x.nodePort
                ? field('NodePort', `${text(x.name, '<unset>')}  ${text(x.nodePort)}/TCP`, 26)
                : '') +
              field(
                'Endpoints',
                e.length
                  ? e
                      .slice(0, 3)
                      .map(
                        (q) =>
                          `${q.ip}:${typeof x.targetPort === 'string' ? text(q.cans.flatMap((b) => dicts(b.spec.ports)).find((b) => b.name === x.targetPort)?.containerPort) : text(x.targetPort)}`,
                      )
                      .join(',') + (e.length > 3 ? ` + ${e.length - 3} more...` : '')
                  : '',
                26,
              ),
          )
          .join('') +
        events(t)
      )
    }
    if (t.kind === 'Node') {
      const n = c.nodes.find((x) => x.name === t.name)!,
        u = c.used(n),
        here = c.on(n)
      return (
        field('Name', n.name, 20) +
        field('Roles', roles(n.name), 20) +
        map('Labels', n.labels, 20) +
        field(
          'Taints',
          n.taints
            .map((x) => `${x.key}${x.value ? '=' + x.value : ''}:${x.effect}`)
            .join('\n' + ' '.repeat(20)) || '<none>',
          20,
        ) +
        field('Unschedulable', String(n.cordoned), 20) +
        `Conditions:\n  Type             Status   Reason\n  ----             ------   ------\n  MemoryPressure   False    KubeletHasSufficientMemory\n  DiskPressure     False    KubeletHasNoDiskPressure\n  Ready            ${n.ready ? 'True     KubeletReady' : 'Unknown  NodeStatusUnknown'}\n` +
        `Allocatable:\n  cpu:     ${n.cpu / 1000}\n  memory:  ${n.mem}Mi\n  pods:    110\nNon-terminated Pods:  (${here.length} in total)\n` +
        table([
          ['  Namespace', 'Name', 'CPU Requests', 'Memory Requests', 'Age'],
          ['  ---------', '----', '------------', '---------------', '---'],
          ...here.map((p) => [
            '  ' + p.ns,
            p.name,
            `${c.requests(p).cpu}m (${Math.floor((c.requests(p).cpu / n.cpu) * 100)}%)`,
            `${Math.round(c.requests(p).mem)}Mi (${Math.floor((c.requests(p).mem / n.mem) * 100)}%)`,
            age(c.now() - p.born),
          ]),
        ]) +
        `Allocated resources:\n  Resource  Requests\n  --------  --------\n  cpu       ${u.cpu}m (${Math.floor((u.cpu / n.cpu) * 100)}%)\n  memory    ${Math.round(u.mem)}Mi (${Math.floor((u.mem / n.mem) * 100)}%)\n` +
        events(t)
      )
    }
    if (t.kind === 'ConfigMap' || t.kind === 'Secret') {
      const d = Object.entries(dict(t.y.data))
      return (
        field('Name', t.name, 14) +
        field('Namespace', t.ns, 14) +
        map('Labels', labels(t), 14) +
        (t.kind === 'Secret'
          ? `\nType:  ${text(t.y.type)}\n\nData\n====\n${d.map(([k, v]) => `${k}:  ${atob(text(v)).length} bytes\n`).join('')}`
          : `\nData\n====\n${d.map(([k, v]) => `${k}:\n----\n${text(v)}\n\n`).join('')}`)
      )
    }
    if (t.kind === 'HorizontalPodAutoscaler') {
      const s = spec(t)
      return (
        field('Name', t.name, 26) +
        field('Namespace', t.ns, 26) +
        field(
          'Reference',
          `${text(deep(s, 'scaleTargetRef.kind'))}/${text(deep(s, 'scaleTargetRef.name'))}`,
          26,
        ) +
        field('Metrics', targets(t), 26) +
        field('Min replicas', text(s.minReplicas), 26) +
        field('Max replicas', text(s.maxReplicas), 26) +
        events(t)
      )
    }
    const y = full(t)
    return (
      field('Name', t.name) +
      (t.ns ? field('Namespace', t.ns) : '') +
      map('Labels', labels(t)) +
      (y.spec ? toYaml({ Spec: y.spec }) : '') +
      events(t)
    )
  }
  const done = (d: Thing) => {
    const r = c.newest(d),
      want = num(spec(d).replicas)
    if (!('uid' in r)) return false
    const others = c
      .owned(d, 'ReplicaSet')
      .filter((x) => x !== r)
      .flatMap((x) => c.alive(x))
    return (
      c.alive(r as Thing).length === want &&
      !others.length &&
      c.alive(r as Thing).filter(good).length === want
    )
  }
  const stuck = (d: Thing) =>
    !done(d) && c.now() - num(d.y.progress, d.born) > num(spec(d).progressDeadlineSeconds, 600) * 1000

  // ——— Who may do what
  const may = (who: string, verb: string, k: string, ns: string, sub = ''): boolean => {
    const [, sns, name] = who.match(/^system:serviceaccount:([^:]+):(.+)$/) ?? []
    const many = kinds[k].many + (sub && '/' + sub),
      api = kinds[k].api.includes('/') ? kinds[k].api.split('/')[0] : ''
    const bound = [...c.all('RoleBinding', ns), ...c.all('ClusterRoleBinding')].filter((b) =>
      dicts(b.y.subjects).some((s) =>
        s.kind === 'ServiceAccount'
          ? s.name === name && text(s.namespace, b.ns) === sns
          : s.name === who,
      ),
    )
    return bound.some((b) => {
      const ref = dict(b.y.roleRef),
        role = c.get(text(ref.kind), ref.kind === 'ClusterRole' ? '' : ns, text(ref.name))
      const builtin: Record<string, string[]> = {
        view: ['get', 'list', 'watch'],
        edit: ['*'],
        admin: ['*'],
        'cluster-admin': ['*'],
      }
      if (!role)
        return (
          ref.kind === 'ClusterRole' &&
          !!builtin[text(ref.name)] &&
          (builtin[text(ref.name)].includes('*') ||
            (builtin[text(ref.name)].includes(verb) && many !== 'secrets'))
        )
      const has = (l: Yaml | undefined, v: string) => list(l).includes('*') || list(l).includes(v)
      return dicts(role.y.rules).some(
        (r) => has(r.verbs, verb) && has(r.resources, many) && has(r.apiGroups, api),
      )
    })
  }

  const flags = {
    value:
      'f|filename n|namespace o|output l|selector c|container tail since replicas image port type target-port name for timeout to-revision as from-literal from-file from-env-file from verb resource serviceaccount role clusterrole user schedule restart env p|patch k|kustomize cpu cpu-percent min max grace-period wait field-selector sort-by node-selector requests limits overrides labels context to-latest dry-run revision subresource',
    yes: 'A|all-namespaces w|watch all i|stdin t|tty rm previous follow show-labels no-headers ignore-daemonsets delete-emptydir-data force overwrite current it now recursive local command expose ignore-not-found',
  }
  function run(args: string[], s: Hands): Result {
    if (!c.parts.api)
      return no(
        'The connection to the server 127.0.0.1:6443 was refused - did you specify the right host or port?',
      )
    const cut = args.indexOf('--')
    const after = cut >= 0 ? args.slice(cut + 1) : []
    const front = (cut >= 0 ? args.slice(0, cut) : args).map((a) => (/^-(it|ti)$/.test(a) ? '-i' : a))
    // -f means --follow for logs, and --previous is -p there.
    const verbAt = front.find((a, i) => a[0] !== '-' && !/^-(n|-namespace)$/.test(front[i - 1] ?? ''))
    const tuned =
      verbAt === 'logs'
        ? front.map((a) => (a === '-f' ? '--follow' : a === '-p' ? '--previous' : a))
        : front
    const o = options(tuned, flags.value, flags.yes)
    const [verb, ...rest] = o.rest
    const ns = o.one('n') ?? space
    const who = o.one('as')
    const guard = (v: string, k: string, name?: string, sub = '') => {
      if (who && !may(who, v, k, ns, sub))
        throw new Refused(
          `Error from server (Forbidden): ${kinds[k].many}${group(k)}${name ? ` "${name}"` : ''} is forbidden: User "${who}" cannot ${v} resource "${kinds[k].many}${sub && '/' + sub}" in API group "${kinds[k].api.includes('/') ? kinds[k].api.split('/')[0] : ''}" in the namespace "${ns}"`,
        )
    }
    // deploy/web, or deploy web api
    const named = (words: string[]): { k: string; name?: string }[] => {
      const kind = (w: string) => {
        const k = kindOf(w)
        if (!k) throw new Refused(`error: the server doesn't have a resource type "${w}"`)
        return k
      }
      if (!words.length) return []
      if (words[0].includes('/'))
        return words.map((w) => ({ k: kind(w.split('/')[0]), name: w.split('/')[1] }))
      if (words[0] === 'all')
        return [
          'Pod',
          'Service',
          'DaemonSet',
          'Deployment',
          'ReplicaSet',
          'StatefulSet',
          'HorizontalPodAutoscaler',
          'CronJob',
          'Job',
        ].map((k) => ({ k }))
      const ks = words[0].split(',').map(kind)
      return words.length > 1
        ? words.slice(1).flatMap((name) => ks.map((k) => ({ k, name })))
        : ks.map((k) => ({ k }))
    }
    const single = (words: string[]): Thing => {
      const [t] = named(words)
      if (!t?.name) throw new Refused('error: resource(s) were provided, but no name was specified')
      guard('get', t.k, t.name)
      return need(t.k, ns, t.name)
    }
    const podOf = (word: string): { p: Pod; note: string } => {
      if (!word.includes('/') || word.startsWith('pod')) {
        guard('get', 'Pod', word.split('/').at(-1))
        return { p: need('Pod', ns, word.split('/').at(-1)!) as Pod, note: '' }
      }
      const t = single([word])
      guard('list', 'Pod')
      const list = (t.kind === 'Service' ? c.matches(t) : mates(t))
        .filter((p) => !p.dying)
        .sort((a, b) => +b.ready - +a.ready)
      if (!list.length) throw new Refused(`error: timed out waiting for the condition`)
      return {
        p: list[0],
        note: list.length > 1 ? `Found ${list.length} pods, using pod/${list[0].name}\n` : '',
      }
    }
    // Lets a second pass, until something is true
    const until = (test: () => boolean, secs: number, each?: () => void) => {
      for (let i = 0; i < secs && !test(); i++) {
        s.wait(1000)
        each?.()
      }
      return test()
    }
    const limit = seconds(o.one('timeout'), 0)
    switch (verb) {
      case undefined:
        return ok(
          'kubectl controls the Kubernetes cluster manager.\n\nCommon commands:\n  apply     Apply a file with the wanted state\n  get       List objects\n  describe  Show details and events\n  logs      Print what a container wrote\n  delete    Delete objects\n  rollout   Watch, undo or restart a rollout',
        )
      case 'version':
        return ok('Client Version: v1.38.0\nServer Version: v1.38.0')
      case 'cluster-info':
        return ok('Kubernetes control plane is running at https://127.0.0.1:6443')
      case 'config': {
        if (rest[0] === 'set-context') {
          if (!c.get('Namespace', '', o.one('n') ?? '')) space = o.one('n') ?? space
          else space = o.one('n')!
          return ok('Context "practice" modified.')
        }
        if (rest[0] === 'current-context') return ok('practice')
        return ok(
          table([
            ['CURRENT', 'NAME', 'CLUSTER', 'AUTHINFO', 'NAMESPACE'],
            ['*', 'practice', 'practice', 'ann', space === 'default' ? '' : space],
          ]),
        )
      }
      case 'api-resources':
        return ok(
          table([
            ['NAME', 'SHORTNAMES', 'APIVERSION', 'NAMESPACED', 'KIND'],
            ...Object.entries(kinds).map(([k, v]) => [
              v.many,
              v.short.join(','),
              v.api,
              String(!v.wide),
              k,
            ]),
          ]),
        )
      case 'kustomize':
        return ok(
          overlay(s, rest[0] ?? '.')
            .map((y) => toYaml(y))
            .join('---\n'),
        )
      case 'apply': {
        const files = o.one('k')
          ? overlay(s, o.one('k')!).map((y) => ({ y, file: o.one('k')! }))
          : o.all('f').flatMap((f) => read(s, f))
        if (!files.length) throw new Refused('error: must specify one of -f and -k')
        if (o.one('dry-run')) {
          for (const f of files) {
            accept(f.y, f.file)
            refuse(defaults(copy(f.y)))
          }
          return ok(
            files
              .map(
                (f) =>
                  `${one(text(f.y.kind))}/${text(deep(f.y, 'metadata.name'))} configured (${o.one('dry-run')} dry run)`,
              )
              .join('\n'),
          )
        }
        let out = '',
          err = ''
        for (const f of files) {
          try {
            guard('patch', kindOf(text(f.y.kind)) ?? 'Pod')
            out += apply(f.y, f.file, ns) + '\n'
          } catch (e) {
            if (!(e instanceof Refused)) throw e
            err += e.message + '\n'
          }
        }
        c.settle()
        return { out, err, code: err ? 1 : 0 }
      }
      case 'diff': {
        const files = o.one('k')
          ? overlay(s, o.one('k')!).map((y) => ({ y, file: o.one('k')! }))
          : o.all('f').flatMap((f) => read(s, f))
        let out = ''
        for (const { y, file } of files) {
          const t = c.get(text(y.kind), space_(y, ns), text(deep(y, 'metadata.name')))
          accept(copy(y), file)
          const bare = (d: Dict) => {
            const x = copy(d)
            for (const k of ['status', 'progress', 'ups']) delete x[k]
            return toYaml(x).split('\n')
          }
          const [a, b] = [
            t ? bare(t.y) : [],
            bare(t ? dict(merge(t.y, t.last, defaults(copy(y)))) : defaults(copy(y))),
          ]
          const lines = unified(a, b)
          if (lines)
            out += `diff -u -N LIVE/${text(y.kind)}.${text(deep(y, 'metadata.name'))} MERGED/${text(y.kind)}.${text(deep(y, 'metadata.name'))}\n${lines}`
        }
        return { out, err: '', code: out ? 1 : 0 }
      }
      case 'get': {
        const what = rest[0] === 'events' || rest[0] === 'ev' || rest[0] === 'event'
        const all = o.on('A')
        if (!rest.length)
          throw new Refused(
            'You must specify the type of resource to get. Use "kubectl api-resources" for a complete list of supported resources.',
          )
        const output = o.one('o') ?? ''
        const tags = o.one('l')
        if (what) {
          const only = o.one('field-selector')?.match(/type=(\w+)/)?.[1]
          const mine = c.events
            .filter((e) => (all || e.ns === ns || !e.ns) && (!only || e.type === only))
            .sort((a, b) => a.at - b.at)
          if (!mine.length) return { out: '', err: `No resources found in ${ns} namespace.\n`, code: 0 }
          return ok(
            table([
              ['LAST SEEN', 'TYPE', 'REASON', 'OBJECT', 'MESSAGE'],
              ...mine.map((e) => [
                age(c.now() - e.at),
                e.type,
                e.reason,
                `${e.kind.toLowerCase()}/${e.name}`,
                e.message,
              ]),
            ]),
          )
        }
        const asked = named(rest),
          several = asked.length > 1 && new Set(asked.map((a) => a.k)).size > 1
        const filter = (t: Thing) =>
          (!tags || chosen(tags, labels(t))) &&
          (o.one('field-selector') ?? '')
            .split(',')
            .filter(Boolean)
            .every((f) => {
              const [k, v] = f.split('=')
              return k === 'spec.nodeName'
                ? (t as Pod).node === v
                : k === 'status.phase'
                  ? (t as Pod).phase === v
                  : k === 'metadata.name'
                    ? t.name === v
                    : true
            })
        const print = () => {
          let out = '',
            err = ''
          const found: Thing[] = []
          const by = new Map<string, Thing[]>()
          for (const a of asked) {
            guard(a.name ? 'get' : 'list', a.k, a.name)
            let things: Thing[] = []
            try {
              things = a.name ? [need(a.k, ns, a.name)] : every(a.k, all ? undefined : ns).filter(filter)
            } catch (e) {
              if (!(e instanceof Refused)) throw e
              err += e.message + '\n'
            }
            by.set(a.k, [...(by.get(a.k) ?? []), ...things])
            found.push(...things)
          }
          const sort = o.one('sort-by')
          if (/^(yaml|json|jsonpath|name|custom)/.test(output)) {
            const items = found.map(full),
              solo = asked.length === 1 && asked[0].name
            const doc: Dict = solo ? items[0] : { apiVersion: 'v1', items, kind: 'List' }
            if (err && !found.length) return { out, err, code: 1 }
            if (output === 'yaml') out = toYaml(doc)
            else if (output === 'json') out = JSON.stringify(doc, null, 4) + '\n'
            else if (output === 'name') out = found.map((t) => `${one(t.kind)}/${t.name}\n`).join('')
            else if (output.startsWith('jsonpath'))
              out = path(doc, output.replace(/^jsonpath=/, '').replace(/^'|'$/g, ''))
            else {
              const cols = output
                .replace('custom-columns=', '')
                .split(',')
                .map((x) => x.split(':'))
              out = table([
                cols.map((x) => x[0]),
                ...items.map((i) => cols.map((x) => path(i, `{${x[1]}}`) || '<none>')),
              ])
            }
            return { out, err, code: err ? 1 : 0 }
          }
          const tables: string[] = []
          for (const [k, things] of by) {
            if (!things.length) continue
            if (sort)
              things.sort((a, b) =>
                path(full(a), sort.startsWith('{') ? sort : `{${sort}}`) <
                path(full(b), sort.startsWith('{') ? sort : `{${sort}}`)
                  ? -1
                  : 1,
              )
            tables.push(
              show(k, things, {
                wide: output === 'wide',
                prefix: several,
                ns: all && !wideKinds(k),
                head: !o.on('no-headers'),
                tags: o.on('show-labels'),
              }),
            )
          }
          if (!tables.length && !err)
            err =
              all || asked.every((a) => wideKinds(a.k))
                ? 'No resources found\n'
                : `No resources found in ${ns} namespace.\n`
          return { out: tables.join('\n'), err, code: /^Error/.test(err) ? 1 : 0 }
        }
        const first = print()
        if (!o.on('w') || first.code) return first
        // Watching: every change becomes a line, for half a minute.
        const k = asked[0].k
        let out = first.out
        const seen = new Map<string, string>()
        const rows = () =>
          new Map(
            every(k, all ? undefined : ns)
              .filter(filter)
              .filter((t) => !asked[0].name || t.name === asked[0].name)
              .map((t) => [
                t.name,
                show(k, [t], {
                  wide: output === 'wide',
                  prefix: false,
                  ns: all,
                  head: false,
                  tags: false,
                }),
              ]),
          )
        const plain = (r: string) =>
          r.replace(/\s+\d+[smhd]\d*[smhd]?(?=\s|$)/g, '').replace(/\(\S+ ago\)/, '')
        for (const [n, r] of rows()) seen.set(n, plain(r))
        for (let i = 0; i < (limit || 30); i++) {
          s.wait(1000)
          for (const [n, r] of rows())
            if (seen.get(n) !== plain(r)) {
              seen.set(n, plain(r))
              out += r
            }
        }
        // The columns of all lines have to match.
        const split = out
          .split('\n')
          .filter(Boolean)
          .map((l) => l.split(/ {2,}/))
        return { out: table(split) + '^C\n', err: '', code: 130 }
      }
      case 'describe': {
        const asked = named(rest)
        const things = asked.flatMap((a) =>
          a.name
            ? [
                c.get(a.k, nsOf(a.k, ns), a.name) ??
                  every(a.k, ns).find((t) => t.name.startsWith(a.name!)) ??
                  need(a.k, ns, a.name),
              ]
            : every(a.k, ns).filter((t) => !o.one('l') || chosen(o.one('l')!, labels(t))),
        )
        return things.length
          ? ok(things.map(describe).join('\n\n'))
          : { out: '', err: `No resources found in ${ns} namespace.\n`, code: 0 }
      }
      case 'logs': {
        const tags = o.one('l')
        if (tags) guard('list', 'Pod')
        const targets = tags ? c.pods(ns).filter((p) => chosen(tags, labels(p))) : []
        const { p, note } = tags ? { p: targets[0], note: '' } : podOf(rest[0] ?? '')
        if (!p) return { out: '', err: `No resources found in ${ns} namespace.\n`, code: 0 }
        const say = (p: Pod) => {
          guard('get', 'Pod', p.name, 'log')
          const all = [...p.inits, ...p.cans],
            name = o.one('c') ?? rest[1],
            x = name ? all.find((x) => x.name === name) : p.cans[0]
          if (!x) throw new Refused(`error: container ${name} is not valid for pod ${p.name}`)
          if (o.on('previous') && !x.last)
            throw new Refused(
              `Error from server (BadRequest): previous terminated container "${x.name}" in pod "${p.name}" not found`,
            )
          if (x.state.kind === 'waiting' && !x.log.length && !x.last) {
            const why =
              {
                ErrImagePull: "image can't be pulled",
                ImagePullBackOff: 'trying and failing to pull image',
                ContainerCreating: 'ContainerCreating',
              }[x.state.reason] ?? x.state.reason
            throw new Refused(
              `Error from server (BadRequest): container "${x.name}" in pod "${p.name}" is waiting to start: ${p.node ? why : 'pod is not scheduled'}`,
            )
          }
          const lines = o.on('previous') && x.state.kind === 'running' ? x.old : x.log
          const n = o.one('tail')
          return {
            lines: n ? lines.slice(-Number(n)) : lines,
            note:
              p.cans.length > 1 && !name
                ? `Defaulted container "${x.name}" out of: ${all.map((y) => y.name).join(', ')}\n`
                : '',
          }
        }
        const r = (tags ? targets : [p]).map(say)
        return ok(
          note +
            r.map((x) => x.note).join('') +
            r.flatMap((x) => x.lines.map((l) => l.text + '\n')).join(''),
        )
      }
      case 'exec': {
        const word = rest[0] ?? '',
          cmd = after.length ? after : rest.slice(1)
        const { p } = podOf(word)
        try {
          guard('create', 'Pod', p.name, 'exec')
        } catch (e) {
          throw new Refused(
            (e as Error).message.replace(
              'Error from server (Forbidden):',
              'error: unable to upgrade connection:',
            ),
          )
        }
        const x = o.one('c') ? p.cans.find((y) => y.name === o.one('c')) : p.cans[0]
        if (!x)
          throw new Refused(
            `Error from server (BadRequest): container ${o.one('c')} is not valid for pod ${p.name}`,
          )
        if (!cmd.length)
          throw new Refused('error: you must specify at least one command for the container')
        if (x.state.kind !== 'running')
          throw new Refused(`error: unable to upgrade connection: container not found ("${x.name}")`)
        if (/^(\/bin\/)?(ba)?sh$/.test(cmd.join(' '))) {
          if (!s.stdin)
            throw new Refused(
              `There's no keyboard inside the pod here. Put the command at the end instead: kubectl exec ${p.name} -- ls`,
            )
          cmd.push('-c', s.stdin)
        }
        const r = x.box!.exec(cmd, c.now())
        if (r.secs) s.wait(r.secs * 1000)
        return {
          out: r.out,
          err:
            r.err +
            (r.code && !r.err.startsWith('OCI') ? `command terminated with exit code ${r.code}\n` : ''),
          code: r.code,
        }
      }
      case 'delete': {
        const files = o
          .all('f')
          .flatMap((f) => read(s, f))
          .map((f) => ({
            k: text(f.y.kind),
            name: text(deep(f.y, 'metadata.name')),
            ns: space_(f.y, ns),
          }))
        const grace =
          o.on('force') || o.on('now') ? 0 : o.one('grace-period') ? +o.one('grace-period')! : undefined
        const asked = files.length
          ? files
          : named(rest).flatMap((a) =>
              a.name
                ? [{ ...a, name: a.name, ns: nsOf(a.k, ns) }]
                : o.on('all') || o.one('l')
                  ? every(a.k, ns)
                      .filter((t) => !o.one('l') || chosen(o.one('l')!, labels(t)))
                      .map((t) => ({ k: a.k, name: t.name, ns: nsOf(a.k, ns) }))
                  : [],
            )
        if (!asked.length && !o.on('all') && !o.one('l'))
          throw new Refused('error: resource(s) were provided, but no name was specified')
        let out = '',
          err = ''
        const leaving: Pod[] = []
        for (const a of asked) {
          guard('delete', a.k, a.name)
          const t = c.get(a.k, a.ns, a.name)
          if (!t) {
            if (!o.on('ignore-not-found')) err += missing(a.k, a.name).message + '\n'
            continue
          }
          if (t.kind === 'Pod') {
            c.remove(t as Pod, grace)
            leaving.push(t as Pod)
          } else c.drop(t)
          out += `${a.k.toLowerCase()}${group(a.k)} "${a.name}" ${grace === 0 ? 'force ' : ''}deleted${a.ns ? ` from ${a.ns} namespace` : ''}\n`
        }
        c.settle()
        // kubectl waits until the pods are really gone, at most a minute here.
        if (o.one('wait') !== 'false')
          until(() => leaving.every((p) => c.get('Pod', p.ns, p.name) !== p), 60)
        c.settle()
        return { out, err, code: err ? 1 : 0 }
      }
      case 'scale': {
        const t = single(rest)
        if (o.one('replicas') === undefined)
          throw new Refused('error: The --replicas=COUNT flag is required')
        guard('patch', t.kind, t.name, 'scale')
        spec(t).replicas = +o.one('replicas')!
        c.settle()
        return ok(`${one(t.kind)}/${t.name} scaled`)
      }
      case 'autoscale': {
        const t = single(rest),
          goal = parseFloat(o.one('cpu') ?? o.one('cpu-percent') ?? '80')
        born(
          {
            apiVersion: 'autoscaling/v2',
            kind: 'HorizontalPodAutoscaler',
            metadata: { name: t.name, namespace: ns },
            spec: {
              scaleTargetRef: { apiVersion: kinds[t.kind].api, kind: t.kind, name: t.name },
              minReplicas: +(o.one('min') ?? 1),
              maxReplicas: +(o.one('max') ?? 1),
              metrics: [
                {
                  type: 'Resource',
                  resource: { name: 'cpu', target: { type: 'Utilization', averageUtilization: goal } },
                },
              ],
            },
          },
          ns,
        )
        return ok(`horizontalpodautoscaler.autoscaling/${t.name} autoscaled`)
      }
      case 'set': {
        const [what, ...more] = rest,
          words = more.filter((w) => !w.includes('=')),
          pairs = more
            .filter((w) => w.includes('='))
            .map((w) => [w.slice(0, w.indexOf('=')), w.slice(w.indexOf('=') + 1)])
        const t = single(words),
          next = copy(t.y),
          boxes = dicts(
            deep(
              next,
              t.kind === 'Pod'
                ? 'spec.containers'
                : t.kind === 'CronJob'
                  ? 'spec.jobTemplate.spec.template.spec.containers'
                  : 'spec.template.spec.containers',
            ),
          )
        guard('patch', t.kind, t.name)
        const which = (n?: string) => boxes.filter((b) => !n || n === '*' || b.name === n)
        if (what === 'image')
          for (const [n, v] of pairs) {
            if (!which(n).length) throw new Refused(`error: unable to find container named "${n}"`)
            for (const b of which(n)) b.image = v
          }
        else if (what === 'env') {
          for (const b of which(o.one('c')))
            for (const [n, v] of pairs)
              b.env = [...dicts(b.env).filter((e) => e.name !== n), { name: n, value: v }]
        } else if (what === 'resources')
          for (const b of which(o.one('c'))) {
            const r = (b.resources = { ...dict(b.resources) })
            for (const w of ['requests', 'limits'])
              if (o.one(w))
                r[w] = {
                  ...dict(r[w]),
                  ...Object.fromEntries(
                    o
                      .one(w)!
                      .split(',')
                      .map((x) => x.split('=')),
                  ),
                }
          }
        else throw new Refused(`error: unknown command "set ${what}"`)
        const calm = same(next, t.y)
        change(t, next)
        c.settle()
        return ok(
          calm
            ? ''
            : `${one(t.kind)}/${t.name} ${what === 'image' ? 'image' : what === 'env' ? 'env' : 'resource requirements'} updated`,
        )
      }
      case 'label':
      case 'annotate':
      case 'taint': {
        const pairs = rest.filter(
            (w) => (/[=]|-$|:/.test(w) && !w.includes('/')) || /^[\w./-]+[=:]|[\w./]-$/.test(w),
          ),
          words = rest.filter((w) => !pairs.includes(w))
        const things = named(words).flatMap((a) =>
          a.name
            ? [need(a.k, ns, a.name)]
            : every(a.k, ns).filter(
                (t) => o.on('all') || (o.one('l') && chosen(o.one('l')!, labels(t))),
              ),
        )
        let out = ''
        for (const t of things) {
          const n = c.nodes.find((x) => t.kind === 'Node' && x.name === t.name)
          for (const p of pairs) {
            if (verb === 'taint') {
              const [, k, v, effect] = p.match(/^([^=:]+)(?:=([^:]*))?:?(\w*)-?$/)!
              n!.taints = n!.taints.filter(
                (x) => !(x.key === k && (!effect || x.effect === effect.replace(/-$/, ''))),
              )
              if (!p.endsWith('-')) {
                n!.taints.push({ key: k, value: v || undefined, effect })
                if (effect === 'NoExecute')
                  for (const q of c.on(n!)) if (!c.bears(spec(q), n!)) c.remove(q)
              }
            } else {
              const at =
                n && verb === 'label'
                  ? n.labels
                  : ((dict(t.y.metadata)[verb === 'label' ? 'labels' : 'annotations'] ??= {}) as Dict)
              if (p.endsWith('-') && !p.includes('=')) delete at[p.slice(0, -1)]
              else {
                const [k, v] = [p.slice(0, p.indexOf('=')), p.slice(p.indexOf('=') + 1)]
                if (at[k] !== undefined && at[k] !== v && !o.on('overwrite'))
                  throw new Refused(
                    `error: '${k}' already has a value (${text(at[k])}), and --overwrite is false`,
                  )
                at[k] = v
              }
            }
          }
          const off = pairs.every((p) => p.endsWith('-') && !p.includes('='))
          out += `${one(t.kind)}/${t.name} ${verb === 'taint' ? (off ? 'untainted' : 'tainted') : verb === 'annotate' ? 'annotated' : off ? 'unlabeled' : 'labeled'}\n`
        }
        c.settle()
        return ok(out)
      }
      case 'patch': {
        const t = single(rest),
          y = dict(parseYaml(o.one('p') ?? '{}')[0])
        guard('patch', t.kind, t.name)
        const next = dict(merge(t.y, undefined, y)),
          calm = same(next, t.y)
        const wrong = check(
          Object.fromEntries(
            Object.entries(next).filter(([k]) => !['progress', 'ups'].includes(k)),
          ) as Dict,
        )
        if (wrong.names.length)
          return no(`Warning: ${wrong.names[0]}\n${one(t.kind)}/${t.name} patched (no change)`, 0)
        change(t, next)
        c.settle()
        return ok(`${one(t.kind)}/${t.name} patched${calm ? ' (no change)' : ''}`)
      }
      case 'rollout': {
        const [what, ...more] = rest,
          t = single(more)
        if (what === 'status') {
          const line = () => {
            if (t.kind !== 'Deployment') {
              const p = mates(t).filter(good).length
              return p >= num(spec(t).replicas)
                ? ''
                : `Waiting for ${num(spec(t).replicas) - p} pods to be ready...`
            }
            const r = c.newest(t),
              want = num(spec(t).replicas),
              fresh = 'uid' in r ? c.alive(r as Thing) : [],
              others = c
                .owned(t, 'ReplicaSet')
                .filter((x) => x !== r)
                .reduce((n, x) => n + c.alive(x).length, 0),
              head = `Waiting for deployment "${t.name}" rollout to finish: `
            if (fresh.length < want)
              return head + `${fresh.length} out of ${want} new replicas have been updated...`
            if (others) return head + `${others} old replicas are pending termination...`
            if (fresh.filter(good).length < want)
              return head + `${fresh.filter(good).length} of ${want} updated replicas are available...`
            return ''
          }
          let last = line()
          told = last ? last + '\n' : ''
          const note = () => {
            const now = line()
            if (now && now !== last) told += now + '\n'
            last = now
          }
          const fine = until(() => !line() || stuck(t), limit || 900, note)
          if (fine && !stuck(t))
            return ok(
              told +
                (t.kind === 'Deployment'
                  ? `deployment "${t.name}" successfully rolled out`
                  : `${t.kind.toLowerCase()} rolling update complete ${num(spec(t).replicas)} pods...`),
            )
          return {
            out: told,
            err: stuck(t)
              ? `error: deployment "${t.name}" exceeded its progress deadline\n`
              : 'error: timed out waiting for the condition\n',
            code: 1,
          }
        }
        if (what === 'history') {
          const all = c.owned(t, 'ReplicaSet').sort((a, b) => c.revision(a) - c.revision(b))
          if (o.one('revision')) {
            const r = all.find((x) => c.revision(x) === +o.one('revision')!)
            if (!r) throw new Refused(`error: unable to find the specified revision`)
            return ok(
              `${one(t.kind)}/${t.name} with revision #${o.one('revision')}\nPod Template:\n  Containers:\n${dicts(
                deep(spec(r), 'template.spec.containers'),
              )
                .map((x) => boxText(x))
                .join('')}`,
            )
          }
          return ok(
            `${one(t.kind)}/${t.name} \nREVISION  CHANGE-CAUSE\n${all.map((r) => `${String(c.revision(r)).padEnd(10)}${text(dict(dict(r.y.metadata).annotations)['kubernetes.io/change-cause'], '<none>')}\n`).join('')}\n`,
          )
        }
        if (what === 'undo') {
          const all = c.owned(t, 'ReplicaSet').sort((a, b) => c.revision(b) - c.revision(a)),
            to = o.one('to-revision')
              ? all.find((r) => c.revision(r) === +o.one('to-revision')!)
              : all[1]
          if (!to)
            throw new Refused(
              o.one('to-revision')
                ? `error: unable to find specified revision ${o.one('to-revision')} in history`
                : `error: no rollout history found for ${t.kind.toLowerCase()} "${t.name}"`,
            )
          const back = copy(dict(spec(to).template))
          delete dict(dict(back.metadata).labels)['pod-template-hash']
          spec(t).template = back
          c.settle()
          return { out: `${one(t.kind)}/${t.name} rolled back\n`, err: '', code: 0 }
        }
        if (what === 'restart') {
          const m = ((spec(t).template as Dict).metadata = {
            ...dict(deep(spec(t), 'template.metadata')),
          })
          m.annotations = { ...dict(m.annotations), 'kubectl.kubernetes.io/restartedAt': stamp(c.now()) }
          c.settle()
          return ok(`${one(t.kind)}/${t.name} restarted`)
        }
        if (what === 'pause' || what === 'resume') {
          spec(t).paused = what === 'pause'
          c.settle()
          return ok(`${one(t.kind)}/${t.name} ${what}d`)
        }
        throw new Refused(`error: unknown command "rollout ${what}"`)
      }
      case 'wait': {
        const goal = o.one('for') ?? ''
        const things = named(rest).flatMap((a) =>
          a.name
            ? [need(a.k, ns, a.name)]
            : every(a.k, ns).filter(
                (t) => o.on('all') || (o.one('l') && chosen(o.one('l')!, labels(t))),
              ),
        )
        if (!things.length) throw new Refused('error: no matching resources found')
        const met = (t: Thing) =>
          /delete/.test(goal)
            ? c.get(t.kind, t.ns, t.name) !== t
            : /condition=complete/i.test(goal)
              ? dict(t.y.status).done === 'Complete'
              : /condition=failed/i.test(goal)
                ? dict(t.y.status).done === 'Failed'
                : /condition=available/i.test(goal)
                  ? mates(t).filter(good).length >= num(spec(t).replicas)
                  : t.kind === 'Node'
                    ? c.nodes.find((n) => n.name === t.name)!.ready
                    : (t as Pod).ready
        const fine = until(() => things.every(met), limit || 30)
        const yes = things
            .filter(met)
            .map((t) => `${one(t.kind)}/${t.name} ${/delete/.test(goal) ? 'deleted' : 'condition met'}`),
          late = things
            .filter((t) => !met(t))
            .map((t) => `error: timed out waiting for the condition on ${kinds[t.kind].many}/${t.name}`)
        return {
          out: yes.join('\n') + (yes.length ? '\n' : ''),
          err: late.join('\n') + (late.length ? '\n' : ''),
          code: fine ? 0 : 1,
        }
      }
      case 'cordon':
      case 'uncordon':
      case 'drain': {
        const n = c.nodes.find((x) => x.name === (rest[0] ?? '').replace(/^nodes?\//, ''))
        if (!n) throw missing('Node', rest[0] ?? '')
        const was = n.cordoned
        n.cordoned = verb !== 'uncordon'
        const word = verb === 'uncordon' ? 'uncordoned' : 'cordoned'
        let out = `node/${n.name} ${was === n.cordoned ? 'already ' : ''}${word}\n`
        if (verb !== 'drain') {
          c.settle()
          return ok(out)
        }
        const here = c.pods().filter((p) => p.node === n.name && !p.dying),
          ds = here.filter((p) => p.owner?.kind === 'DaemonSet'),
          alone = here.filter((p) => !p.owner && !p.fixed)
        const wrong = [
          ...(ds.length && !o.on('ignore-daemonsets')
            ? [
                `cannot delete DaemonSet-managed Pods (use --ignore-daemonsets to ignore): ${ds.map((p) => `${p.ns}/${p.name}`).join(', ')}`,
              ]
            : []),
          ...(alone.length && !o.on('force')
            ? [
                `cannot delete cannot delete Pods that declare no controller (use --force to override): ${alone.map((p) => `${p.ns}/${p.name}`).join(', ')}`.replace(
                  'cannot delete cannot',
                  'cannot',
                ),
              ]
            : []),
          ...(here.some((p) => dicts(spec(p).volumes).some((v) => v.emptyDir)) &&
          !o.on('delete-emptydir-data')
            ? [
                `cannot delete Pods with local storage (use --delete-emptydir-data to override): ${here
                  .filter((p) => dicts(spec(p).volumes).some((v) => v.emptyDir))
                  .map((p) => `${p.ns}/${p.name}`)
                  .join(', ')}`,
              ]
            : []),
        ]
        if (wrong.length)
          return {
            out,
            err: `error: unable to drain node "${n.name}" due to error: [${wrong.join(', ')}], continuing command...\nThere are pending nodes to be drained:\n ${n.name}\n${wrong.join('\n')}\n`,
            code: 1,
          }
        let err = ds.length
          ? `Warning: ignoring DaemonSet-managed Pods: ${ds.map((p) => `${p.ns}/${p.name}`).join(', ')}\n`
          : ''
        const leave = here.filter((p) => !ds.includes(p) && !p.fixed)
        out += err + leave.map((p) => `evicting pod ${p.ns}/${p.name}\n`).join('')
        err = ''
        const left = [...leave],
          going: Pod[] = [],
          complained = new Set<Pod>()
        for (let i = 0; i < (limit || 300) && (left.length || going.length); i++) {
          for (const p of [...left]) {
            const b = c.all('PodDisruptionBudget', p.ns).find((b) => picks(spec(b).selector, labels(p)))
            if (b && spareOf(b) < 1 && p.ready) {
              if (!complained.has(p))
                out += `error when evicting pods/"${p.name}" -n "${p.ns}" (will retry after 5s): Cannot evict pod as it would violate the pod's disruption budget.\n`
              complained.add(p)
              continue
            }
            c.remove(p)
            left.splice(left.indexOf(p), 1)
            going.push(p)
          }
          c.settle()
          s.wait(1000)
          for (const p of [...going])
            if (c.get('Pod', p.ns, p.name) !== p) {
              going.splice(going.indexOf(p), 1)
              out += `pod/${p.name} evicted\n`
            }
        }
        if (left.length)
          return {
            out,
            err: `There are pending pods in node "${n.name}" when an error occurred: [${left.map((p) => `error when waiting for pod "${p.name}" in namespace "${p.ns}" to terminate: global timeout reached: ${limit || 300}s`).join(', ')}]\n`,
            code: 1,
          }
        return ok(out + `node/${n.name} drained`)
      }
      case 'top': {
        if (!c.o.metrics) throw new Refused('error: Metrics API not available')
        if (/^nodes?|no$/.test(rest[0] ?? ''))
          return ok(
            table([
              ['NAME', 'CPU(cores)', 'CPU(%)', 'MEMORY(bytes)', 'MEMORY(%)'],
              ...c.nodes.map((n) => {
                const m = c.on(n).map((p) => c.metrics.get(p.uid)),
                  cpu = 60 + m.reduce((t, x) => t + (x?.cpu ?? 0), 0),
                  mem = 420 + m.reduce((t, x) => t + (x?.mem ?? 0), 0)
                return [
                  n.name,
                  `${cpu}m`,
                  `${Math.floor((cpu / n.cpu) * 100)}%`,
                  `${mem}Mi`,
                  `${Math.floor((mem / n.mem) * 100)}%`,
                ]
              }),
            ]),
          )
        const list = (every('Pod', o.on('A') ? undefined : ns) as Pod[]).filter(
          (p) =>
            c.metrics.has(p.uid) &&
            (!o.one('l') || chosen(o.one('l')!, labels(p))) &&
            (!rest[1] || p.name === rest[1]),
        )
        if (!list.length) return { out: '', err: `No resources found in ${ns} namespace.\n`, code: 0 }
        return ok(
          table([
            ['NAME', 'CPU(cores)', 'MEMORY(bytes)'],
            ...list.map((p) => [
              p.name,
              `${c.metrics.get(p.uid)!.cpu}m`,
              `${c.metrics.get(p.uid)!.mem}Mi`,
            ]),
          ]),
        )
      }
      case 'auth': {
        if (rest[0] === 'whoami')
          return ok(
            table([
              ['ATTRIBUTE', 'VALUE'],
              ['Username', who ?? 'ann'],
            ]),
          )
        const k = kindOf(rest[2] ?? '')
        if (!k)
          return {
            out: 'no\n',
            err: `Warning: the server doesn't have a resource type '${rest[2]}'\n`,
            code: 1,
          }
        const yes = !who || may(who, rest[1], k, ns, o.one('subresource'))
        return { out: yes ? 'yes\n' : 'no\n', err: '', code: yes ? 0 : 1 }
      }
      case 'run': {
        const name = rest[0],
          image = o.one('image')
        if (!name) throw new Refused('error: NAME is required for run')
        if (!image) throw new Refused('error: required flag(s) "image" not set')
        const never = o.one('restart') === 'Never'
        const y: Dict = {
          apiVersion: 'v1',
          kind: 'Pod',
          metadata: {
            name,
            labels: o.one('labels')
              ? Object.fromEntries(
                  o
                    .one('labels')!
                    .split(',')
                    .map((x) => x.split('=')),
                )
              : { run: name },
          },
          spec: {
            containers: [
              {
                name,
                image,
                ...(after.length ? { [o.on('command') ? 'command' : 'args']: after } : {}),
                ...(o.all('env').length
                  ? {
                      env: o
                        .all('env')
                        .map((e) => ({ name: e.split('=')[0], value: e.slice(e.indexOf('=') + 1) })),
                    }
                  : {}),
                ...(o.one('port') ? { ports: [{ containerPort: +o.one('port')! }] } : {}),
              },
            ],
            restartPolicy: o.one('restart') ?? 'Always',
          },
        }
        guard('create', 'Pod')
        if (c.get('Pod', ns, name))
          throw new Refused(`Error from server (AlreadyExists): pods "${name}" already exists`)
        // busybox wget …: the words after -- start with a program.
        const p = born(y, ns) as Pod
        c.settle()
        if (!o.on('i')) return ok(`pod/${name} created`)
        const over = until(
          () => p.phase === 'Succeeded' || p.phase === 'Failed' || (!never && p.cans[0].restarts > 0),
          60,
        )
        const lines = p.cans[0].log,
          code =
            p.cans[0].state.kind === 'terminated'
              ? (p.cans[0].state as Ended).code
              : (p.cans[0].last?.code ?? 0)
        const out = lines.map((l) => l.text + '\n').join('')
        if (o.on('rm')) c.remove(p, 0)
        if (o.on('rm')) c.bury(p)
        return {
          out: out + (o.on('rm') ? `pod "${name}" deleted from ${ns} namespace\n` : ''),
          err: over
            ? code
              ? `pod ${ns}/${name} terminated (Error)\n`
              : ''
            : 'error: timed out waiting for the condition\n',
          code: over ? code : 1,
        }
      }
      case 'expose': {
        const t = single(rest),
          port =
            o.one('port') ??
            text(dicts(deep(spec(t), 'template.spec.containers.0.ports'))[0]?.containerPort)
        if (!port)
          throw new Refused(
            "error: couldn't find port via --port flag or introspection\nSee 'kubectl expose -h' for help and examples",
          )
        const to = o.one('target-port') ?? port
        const name = o.one('name') ?? t.name
        if (c.get('Service', ns, name))
          throw new Refused(`Error from server (AlreadyExists): services "${name}" already exists`)
        born(
          {
            apiVersion: 'v1',
            kind: 'Service',
            metadata: { name, namespace: ns },
            spec: {
              ...(o.one('type') ? { type: o.one('type')! } : {}),
              selector: copy(t.kind === 'Pod' ? labels(t) : dict(deep(spec(t), 'selector.matchLabels'))),
              ports: [{ port: +port, targetPort: /^\d+$/.test(to) ? +to : to }],
            },
          },
          ns,
        )
        return ok(`service/${name} exposed`)
      }
      case 'port-forward': {
        const t = rest[0]?.includes('/') ? single([rest[0]]) : need('Pod', ns, rest[0] ?? ''),
          [local, far = local] = (rest[1] ?? '').split(':')
        const way =
          t.kind === 'Service' ? dicts(spec(t).ports).find((p) => num(p.port) === +far) : undefined
        if (t.kind === 'Service' && !way)
          throw new Refused(`error: Service ${t.name} does not have a service port ${far}`)
        const p =
          t.kind === 'Service' ? c.endpoints(t)[0] : t.kind === 'Pod' ? (t as Pod) : mates(t).find(good)
        if (!p) throw new Refused(`error: timed out waiting for the condition`)
        const port = way
          ? typeof way.targetPort === 'string'
            ? num(
                p.cans.flatMap((b) => dicts(b.spec.ports)).find((b) => b.name === way.targetPort)
                  ?.containerPort,
              )
            : num(way.targetPort)
          : +far
        c.forwards.set(+local, {
          ns,
          name: t.kind === 'Service' ? t.name : p.name,
          kind: t.kind === 'Service' ? 'Service' : 'Pod',
          port,
        })
        return ok(`Forwarding from 127.0.0.1:${local} -> ${port}`)
      }
      case 'create':
        return create(rest, o, s, ns, after, (k) => guard('create', k))
      case 'replace':
      case 'edit':
      case 'explain':
        throw new Refused(
          `kubectl ${verb} isn't part of this practice cluster. Change the file and use kubectl apply.`,
        )
    }
    if (
      /^(api-versions|attach|certificate|completion|cp|debug|events|options|plugin|proxy)$/.test(verb!)
    )
      throw new Refused(`kubectl ${verb} isn't part of this practice cluster.`)
    throw new Refused(`error: unknown command "${verb}" for "kubectl"`)
  }
  function create(
    rest: string[],
    o: ReturnType<typeof options>,
    s: Hands,
    ns: string,
    after: string[],
    guard: (kind: string) => void,
  ): Result {
    const [what, ...more] = rest
    const add = (y: Dict) => {
      const k = text(y.kind),
        name = text(deep(y, 'metadata.name'))
      guard(k)
      if (o.one('dry-run'))
        return ok(o.one('o') === 'yaml' ? toYaml(y) : `${one(k)}/${name} created (dry run)`)
      if (c.get(k, wideKinds(k) ? '' : ns, name))
        throw new Refused(
          `Error from server (AlreadyExists): ${kinds[k].many}${group(k)} "${name}" already exists`,
        )
      born(y, wideKinds(k) ? '' : ns)
      c.settle()
      return ok(`${one(k)}/${name} created`)
    }
    if (o.all('f').length) {
      let out = ''
      for (const f of o.all('f').flatMap((f) => read(s, f))) {
        accept(f.y, f.file)
        const k = text(f.y.kind),
          name = text(deep(f.y, 'metadata.name'))
        if (c.get(k, space_(f.y, ns), name))
          throw new Refused(
            `Error from server (AlreadyExists): error when creating "${f.file}": ${kinds[k].many}${group(k)} "${name}" already exists`,
          )
        born(f.y, space_(f.y, ns))
        out += `${one(k)}/${name} created\n`
      }
      c.settle()
      return ok(out)
    }
    const data = () => {
      const d: Record<string, string> = {}
      for (const l of o.all('from-literal')) d[l.slice(0, l.indexOf('='))] = l.slice(l.indexOf('=') + 1)
      for (const f of o.all('from-file')) {
        const [k, p] = f.includes('=') ? f.split('=') : [f.split('/').at(-1)!, f],
          t = s.text(p)
        if (t === undefined) throw new Refused(`error: error reading ${p}: no such file or directory`)
        d[k] = t
      }
      for (const f of o.all('from-env-file'))
        for (const l of (s.text(f) ?? '').split('\n'))
          if (/^\w+=/.test(l)) d[l.slice(0, l.indexOf('='))] = l.slice(l.indexOf('=') + 1)
      return d
    }
    const meta = (name: string): Dict => ({
      name,
      ...(kinds[kindOf(what) ?? 'Pod'].wide ? {} : { namespace: ns }),
    })
    switch (what) {
      case 'namespace':
      case 'ns':
        return add({ apiVersion: 'v1', kind: 'Namespace', metadata: { name: more[0] } })
      case 'configmap':
      case 'cm':
        return add({ apiVersion: 'v1', kind: 'ConfigMap', metadata: meta(more[0]), data: data() })
      case 'secret':
        return add({
          apiVersion: 'v1',
          kind: 'Secret',
          metadata: meta(more[1]),
          type: 'Opaque',
          data: Object.fromEntries(Object.entries(data()).map(([k, v]) => [k, pack(v)])),
        })
      case 'deployment':
      case 'deploy': {
        const name = more[0],
          image = o.one('image')
        if (!image) throw new Refused('error: required flag(s) "image" not set')
        return add({
          apiVersion: 'apps/v1',
          kind: 'Deployment',
          metadata: { ...meta(name), labels: { app: name } },
          spec: {
            replicas: +(o.one('replicas') ?? 1),
            selector: { matchLabels: { app: name } },
            template: {
              metadata: { labels: { app: name } },
              spec: {
                containers: [
                  {
                    name: image.split('/').at(-1)!.split(':')[0],
                    image,
                    ...(after.length ? { command: after } : {}),
                    ...(o.one('port') ? { ports: [{ containerPort: +o.one('port')! }] } : {}),
                  },
                ],
              },
            },
          },
        })
      }
      case 'job': {
        const from = o.one('from')
        if (from) {
          const t = need('CronJob', ns, from.split('/').at(-1)!)
          c.start(t, more[0]).owner = undefined
          c.settle()
          return ok(`job.batch/${more[0]} created`)
        }
        return add({
          apiVersion: 'batch/v1',
          kind: 'Job',
          metadata: meta(more[0]),
          spec: {
            template: {
              spec: {
                restartPolicy: 'Never',
                containers: [
                  {
                    name: more[0],
                    image: o.one('image') ?? '',
                    ...(after.length ? { command: after } : {}),
                  },
                ],
              },
            },
          },
        })
      }
      case 'cronjob':
        return add({
          apiVersion: 'batch/v1',
          kind: 'CronJob',
          metadata: meta(more[0]),
          spec: {
            schedule: o.one('schedule') ?? '',
            jobTemplate: {
              spec: {
                template: {
                  spec: {
                    restartPolicy: 'OnFailure',
                    containers: [
                      {
                        name: more[0],
                        image: o.one('image') ?? '',
                        ...(after.length ? { command: after } : {}),
                      },
                    ],
                  },
                },
              },
            },
          },
        })
      case 'serviceaccount':
      case 'sa':
        return add({ apiVersion: 'v1', kind: 'ServiceAccount', metadata: meta(more[0]) })
      case 'role':
      case 'clusterrole': {
        const by = new Map<string, string[]>()
        for (const r of (o.one('resource') ?? '').split(',')) {
          const k = kindOf(r)
          if (!k) throw new Refused(`error: the server doesn't have a resource type "${r}"`)
          const g = kinds[k].api.includes('/') ? kinds[k].api.split('/')[0] : ''
          by.set(g, [...(by.get(g) ?? []), kinds[k].many])
        }
        return add({
          apiVersion: 'rbac.authorization.k8s.io/v1',
          kind: what === 'role' ? 'Role' : 'ClusterRole',
          metadata: meta(more[0]),
          rules: [...by].map(([g, resources]) => ({
            apiGroups: [g],
            resources,
            verbs: (o.one('verb') ?? '').split(','),
          })),
        })
      }
      case 'rolebinding':
      case 'clusterrolebinding': {
        const [sns, name] = (o.one('serviceaccount') ?? ':').split(':'),
          role = o.one('role')
        return add({
          apiVersion: 'rbac.authorization.k8s.io/v1',
          kind: what === 'rolebinding' ? 'RoleBinding' : 'ClusterRoleBinding',
          metadata: meta(more[0]),
          roleRef: {
            apiGroup: 'rbac.authorization.k8s.io',
            kind: role ? 'Role' : 'ClusterRole',
            name: role ?? o.one('clusterrole') ?? '',
          },
          subjects: o.one('user')
            ? [{ kind: 'User', name: o.one('user')!, apiGroup: 'rbac.authorization.k8s.io' }]
            : [{ kind: 'ServiceAccount', name, namespace: sns }],
        })
      }
      case 'quota':
        return no('error: write the quota into a file here and use kubectl apply')
    }
    throw new Refused(
      what ? `error: unknown command "create ${what}"` : 'error: must specify one of -f and -k',
    )
  }
  const tools = (clock: () => number): Tools => {
    let begun = false
    const wake = () => {
      if (!begun) {
        begun = true
        c.begin(clock())
      }
    }
    return {
      names: ['kubectl', 'k'],
      run(_, args, s) {
        wake()
        c.tick(clock())
        try {
          return run(args, s)
        } catch (e) {
          if (!(e instanceof Refused)) throw e
          return no(e.message, e.code === 125 ? 1 : e.code)
        }
      },
      setup(what, rest, s) {
        if (what === '@kube') {
          // @kube workers=2 cpu=2 mem=4 zones cloud ingress metrics
          const all = Object.fromEntries(
            rest.map((r) => (r.includes('=') ? [r.split('=')[0], +r.split('=')[1]] : [r, true])),
          )
          Object.assign(c.o, all)
          wake()
          return true
        }
        if (what === '@load') {
          // @load 40 http://hives.example: so many visitors a second
          wake()
          c.loads.push({ rate: +rest[0], url: rest[1], ok: 0, failed: 0, history: [], shed: 0 })
          return true
        }
        if (what === '@space') {
          space = rest[0]
          return true
        }
        void s
        return false
      },
      tick(now) {
        if (begun) c.tick(now)
      },
      fetch: (url) => (begun ? c.fetch(url) : undefined),
    }
  }
  return { run, tools, describe, status, apply, read, done, space: () => space, spareOf, full }
}
// A short difference between two texts, like diff -u
export function unified(a: string[], b: string[]) {
  const n = a.length,
    m = b.length,
    best = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1))
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      best[i][j] = a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1])
  const rows: string[] = []
  let i = 0,
    j = 0
  while (i < n || j < m)
    if (i < n && j < m && a[i] === b[j]) {
      rows.push(' ' + a[i++])
      j++
    } else if (i < n && (j >= m || best[i + 1][j] >= best[i][j + 1])) rows.push('-' + a[i++])
    else rows.push('+' + b[j++])
  if (rows.every((r) => r[0] === ' ')) return ''
  const keep = rows.map((_, k) => rows.slice(Math.max(0, k - 3), k + 4).some((r) => r[0] !== ' '))
  let out = ''
  rows.forEach((r, k) => {
    if (keep[k]) out += (k && !keep[k - 1] ? '@@\n' : '') + (r.trim() ? r : r) + '\n'
  })
  return out
}
