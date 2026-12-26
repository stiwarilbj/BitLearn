import type { Dict, Yaml } from './yaml.ts'

// The kinds of objects that the practice cluster knows, and the fields that each may have. A misspelled
// field is refused with the words of the real server.
export type Kind = { api: string; many: string; short: string[]; wide?: boolean }
const kind = (api: string, many: string, short = '', wide = false): Kind => ({
  api,
  many,
  short: short ? short.split(' ') : [],
  wide,
})
export const kinds: Record<string, Kind> = {
  Pod: kind('v1', 'pods', 'po'),
  Service: kind('v1', 'services', 'svc'),
  ConfigMap: kind('v1', 'configmaps', 'cm'),
  Secret: kind('v1', 'secrets'),
  Namespace: kind('v1', 'namespaces', 'ns', true),
  Node: kind('v1', 'nodes', 'no', true),
  PersistentVolumeClaim: kind('v1', 'persistentvolumeclaims', 'pvc'),
  PersistentVolume: kind('v1', 'persistentvolumes', 'pv', true),
  ServiceAccount: kind('v1', 'serviceaccounts', 'sa'),
  ResourceQuota: kind('v1', 'resourcequotas', 'quota'),
  Event: kind('v1', 'events', 'ev'),
  Deployment: kind('apps/v1', 'deployments', 'deploy'),
  ReplicaSet: kind('apps/v1', 'replicasets', 'rs'),
  StatefulSet: kind('apps/v1', 'statefulsets', 'sts'),
  DaemonSet: kind('apps/v1', 'daemonsets', 'ds'),
  Job: kind('batch/v1', 'jobs'),
  CronJob: kind('batch/v1', 'cronjobs', 'cj'),
  HorizontalPodAutoscaler: kind('autoscaling/v2', 'horizontalpodautoscalers', 'hpa'),
  Ingress: kind('networking.k8s.io/v1', 'ingresses', 'ing'),
  NetworkPolicy: kind('networking.k8s.io/v1', 'networkpolicies', 'netpol'),
  EndpointSlice: kind('discovery.k8s.io/v1', 'endpointslices'),
  Gateway: kind('gateway.networking.k8s.io/v1', 'gateways', 'gtw'),
  HTTPRoute: kind('gateway.networking.k8s.io/v1', 'httproutes'),
  PodDisruptionBudget: kind('policy/v1', 'poddisruptionbudgets', 'pdb'),
  Role: kind('rbac.authorization.k8s.io/v1', 'roles'),
  RoleBinding: kind('rbac.authorization.k8s.io/v1', 'rolebindings'),
  ClusterRole: kind('rbac.authorization.k8s.io/v1', 'clusterroles', '', true),
  ClusterRoleBinding: kind('rbac.authorization.k8s.io/v1', 'clusterrolebindings', '', true),
  StorageClass: kind('storage.k8s.io/v1', 'storageclasses', 'sc', true),
}
export const kindOf = (word: string): string | undefined => {
  const w = word.toLowerCase().split('.')[0]
  return Object.keys(kinds).find(
    (k) => k.toLowerCase() === w || kinds[k].many === w || kinds[k].short.includes(w),
  )
}
// deployment.apps, as kubectl calls it in its answers
export const group = (k: string) => (kinds[k].api.includes('/') ? '.' + kinds[k].api.split('/')[0] : '')
export const one = (k: string) => k.toLowerCase() + group(k)

export const dict = (y: Yaml | undefined): Dict =>
  y && typeof y === 'object' && !Array.isArray(y) ? y : {}
export const list = (y: Yaml | undefined): Yaml[] => (Array.isArray(y) ? y : [])
export const dicts = (y: Yaml | undefined): Dict[] => list(y).map(dict)
export const text = (y: Yaml | undefined, or = '') => (y === undefined || y === null ? or : String(y))
export const num = (y: Yaml | undefined, or = 0) => (y === undefined || y === null ? or : Number(y))
export const deep = (y: Yaml | undefined, path: string): Yaml | undefined =>
  path.split('.').reduce<Yaml | undefined>((v, k) => (Array.isArray(v) ? v[+k] : dict(v)[k]), y)
export const copy = <T extends Yaml>(y: T): T => JSON.parse(JSON.stringify(y)) as T
export const same = (a: Yaml | undefined, b: Yaml | undefined): boolean => sorted(a) === sorted(b)
const sorted = (y: Yaml | undefined): string =>
  Array.isArray(y)
    ? `[${y.map(sorted).join()}]`
    : y && typeof y === 'object'
      ? `{${Object.keys(y)
          .sort()
          .map((k) => k + ':' + sorted(y[k]))
          .join()}}`
      : JSON.stringify(y ?? null)

// 500m of a processor is 500, and 1 is 1000.
export const cores = (y: Yaml | undefined): number => {
  const s = text(y, '0')
  return s.endsWith('m') ? parseFloat(s) : parseFloat(s) * 1000
}
// Memory in Mi. A small m stands for a thousandth, even here.
export const mebi = (y: Yaml | undefined): number => {
  const [, n, unit] = text(y, '0').match(/^([\d.]+)(\w*)$/) ?? ['', '0', '']
  const of: Record<string, number> = {
    Ki: 1 / 1024,
    Mi: 1,
    Gi: 1024,
    Ti: 1048576,
    k: 1e3 / 1048576,
    M: 1e6 / 1048576,
    G: 1e9 / 1048576,
    m: 1e-3 / 1048576,
    '': 1 / 1048576,
  }
  return +n * (of[unit] ?? 0)
}

// ——— Fields. s: text, i: whole number, b: yes or no, x: number or text, m: texts by name, l: list of texts,
// q: amounts by name, any: not checked. name{…} is a part, name[…] a list of parts, and @Name a shape from here.
const shapes: Record<string, string> = {
  Selector: 'matchLabels:m matchExpressions[key:s operator:s values:l]',
  Get: 'path:s port:x scheme:s host:s httpHeaders:any',
  Probe:
    'httpGet:@Get tcpSocket{port:x} exec{command:l} grpc:any initialDelaySeconds:i periodSeconds:i timeoutSeconds:i failureThreshold:i successThreshold:i terminationGracePeriodSeconds:i',
  Container:
    'name:s image:s imagePullPolicy:s command:l args:l workingDir:s ports[name:s containerPort:i hostPort:i protocol:s] env[name:s value:s valueFrom{configMapKeyRef{name:s key:s optional:b} secretKeyRef{name:s key:s optional:b} fieldRef{fieldPath:s apiVersion:s} resourceFieldRef:any}] envFrom[prefix:s configMapRef{name:s optional:b} secretRef{name:s optional:b}] resources{requests:q limits:q} volumeMounts[name:s mountPath:s readOnly:b subPath:s] livenessProbe:@Probe readinessProbe:@Probe startupProbe:@Probe lifecycle{preStop{exec{command:l} sleep{seconds:i} httpGet:@Get} postStart:any} securityContext:@Secure restartPolicy:s stdin:b tty:b',
  Secure:
    'runAsNonRoot:b runAsUser:i runAsGroup:i fsGroup:i readOnlyRootFilesystem:b allowPrivilegeEscalation:b privileged:b capabilities{drop:l add:l} seccompProfile{type:s}',
  PodSpec:
    'containers[@Container] initContainers[@Container] volumes[name:s configMap{name:s items[key:s path:s] optional:b defaultMode:i} secret{secretName:s items[key:s path:s] optional:b defaultMode:i} emptyDir{medium:s sizeLimit:x} persistentVolumeClaim{claimName:s readOnly:b} hostPath{path:s type:s}] restartPolicy:s nodeSelector:m nodeName:s serviceAccountName:s automountServiceAccountToken:b terminationGracePeriodSeconds:i tolerations[key:s operator:s value:s effect:s tolerationSeconds:i] affinity:any topologySpreadConstraints[maxSkew:i topologyKey:s whenUnsatisfiable:s labelSelector:@Selector minDomains:i] securityContext:@Secure priorityClassName:s imagePullSecrets[name:s] activeDeadlineSeconds:i hostNetwork:b',
  Template: 'metadata{name:s labels:m annotations:m} spec:@PodSpec',
  JobSpec:
    'template:@Template completions:i parallelism:i backoffLimit:i activeDeadlineSeconds:i ttlSecondsAfterFinished:i suspend:b completionMode:s',
  Claim:
    'accessModes:l storageClassName:s volumeName:s volumeMode:s resources{requests:q limits:q} selector:@Selector',
  Peer: 'podSelector:@Selector namespaceSelector:@Selector ipBlock{cidr:s except:l}',
  Rules: 'rules[apiGroups:l resources:l verbs:l resourceNames:l nonResourceURLs:l]',
  Binding: 'subjects[kind:s name:s namespace:s apiGroup:s] roleRef{kind:s name:s apiGroup:s}',
}
const bodies: Record<string, string> = {
  Pod: 'spec:@PodSpec',
  Deployment:
    'spec{replicas:i selector:@Selector template:@Template strategy{type:s rollingUpdate{maxSurge:x maxUnavailable:x}} minReadySeconds:i revisionHistoryLimit:i progressDeadlineSeconds:i paused:b}',
  ReplicaSet: 'spec{replicas:i selector:@Selector template:@Template minReadySeconds:i}',
  StatefulSet:
    'spec{replicas:i serviceName:s selector:@Selector template:@Template podManagementPolicy:s updateStrategy{type:s rollingUpdate{partition:i maxUnavailable:x}} volumeClaimTemplates[metadata{name:s labels:m} spec:@Claim apiVersion:s kind:s] persistentVolumeClaimRetentionPolicy{whenDeleted:s whenScaled:s} minReadySeconds:i revisionHistoryLimit:i}',
  DaemonSet: 'spec{selector:@Selector template:@Template updateStrategy:any minReadySeconds:i}',
  Job: 'spec:@JobSpec',
  CronJob:
    'spec{schedule:s timeZone:s suspend:b concurrencyPolicy:s startingDeadlineSeconds:i successfulJobsHistoryLimit:i failedJobsHistoryLimit:i jobTemplate{metadata:any spec:@JobSpec}}',
  Service:
    'spec{type:s selector:m clusterIP:s ports[name:s port:i targetPort:x nodePort:i protocol:s appProtocol:s] externalName:s sessionAffinity:s externalTrafficPolicy:s internalTrafficPolicy:s trafficDistribution:s publishNotReadyAddresses:b loadBalancerClass:s}',
  ConfigMap: 'data:m binaryData:m immutable:b',
  Secret: 'data:m stringData:m type:s immutable:b',
  Namespace: 'spec:any',
  PersistentVolumeClaim: 'spec:@Claim',
  ServiceAccount: 'automountServiceAccountToken:b secrets:any imagePullSecrets[name:s]',
  ResourceQuota: 'spec{hard:q scopes:l}',
  HorizontalPodAutoscaler:
    'spec{scaleTargetRef{apiVersion:s kind:s name:s} minReplicas:i maxReplicas:i metrics[type:s resource{name:s target{type:s averageUtilization:i averageValue:x value:x}} pods:any object:any external:any] behavior{scaleUp:any scaleDown:any}}',
  Ingress:
    'spec{ingressClassName:s defaultBackend:any tls[hosts:l secretName:s] rules[host:s http{paths[path:s pathType:s backend{service{name:s port{number:i name:s}}}]}]}',
  NetworkPolicy:
    'spec{podSelector:@Selector policyTypes:l ingress[from[@Peer] ports[port:x protocol:s endPort:i]] egress[to[@Peer] ports[port:x protocol:s endPort:i]]}',
  PodDisruptionBudget:
    'spec{minAvailable:x maxUnavailable:x selector:@Selector unhealthyPodEvictionPolicy:s}',
  Role: '@Rules',
  ClusterRole: '@Rules',
  RoleBinding: '@Binding',
  ClusterRoleBinding: '@Binding',
  Gateway:
    'spec{gatewayClassName:s listeners[name:s port:i protocol:s hostname:s tls:any allowedRoutes:any]}',
  HTTPRoute:
    'spec{parentRefs[name:s namespace:s sectionName:s kind:s group:s] hostnames:l rules[name:s matches[path{type:s value:s} headers[name:s value:s type:s] method:s] filters:any backendRefs[name:s port:i weight:i namespace:s kind:s] timeouts:any]}',
  StorageClass: 'provisioner:s reclaimPolicy:s volumeBindingMode:s allowVolumeExpansion:b parameters:m',
}
type Shape = { type?: string; fields?: Record<string, Shape>; many?: boolean }
const ready = new Map<string, Record<string, Shape>>()
function fields(source: string): Record<string, Shape> {
  const had = ready.get(source)
  if (had) return had
  const out: Record<string, Shape> = {}
  ready.set(source, out)
  let i = 0
  const inner = (open: string, close: string) => {
    const from = ++i
    for (let depth = 1; depth; i++) depth += +(source[i] === open) - +(source[i] === close)
    return source.slice(from, i - 1)
  }
  while (i < source.length) {
    if (source[i] === ' ') {
      i++
      continue
    }
    if (source[i] === '@') {
      const n = source.slice(i + 1).match(/^\w+/)![0]
      Object.assign(out, fields(shapes[n]))
      i += n.length + 1
      continue
    }
    const n = source.slice(i).match(/^\w+/)![0]
    i += n.length
    if (source[i] === '{') out[n] = { fields: fields(inner('{', '}')) }
    else if (source[i] === '[') out[n] = { fields: fields(inner('[', ']')), many: true }
    else {
      const t = source.slice(i).match(/^:(@?\w+)/)![1]
      i += t.length + 1
      out[n] = t[0] === '@' ? { fields: fields(shapes[t.slice(1)]) } : { type: t }
    }
  }
  return out
}
const top =
  'apiVersion:s kind:s status:any metadata{name:s generateName:s namespace:s labels:m annotations:m uid:s resourceVersion:s creationTimestamp:any generation:i finalizers:l ownerReferences:any}'
// How the server calls the part that holds a field, for its messages
const parts: Record<string, string> = {
  containers: 'Container',
  initContainers: 'Container',
  env: 'EnvVar',
  ports: 'ContainerPort',
  httpGet: 'HTTPGetAction',
  volumeMounts: 'VolumeMount',
  metadata: 'ObjectMeta',
  readinessProbe: 'Probe',
  livenessProbe: 'Probe',
  startupProbe: 'Probe',
  selector: 'LabelSelector',
  volumes: 'Volume',
}
const word = (y: Yaml) =>
  y === null ? 'null' : Array.isArray(y) ? 'array' : typeof y === 'boolean' ? 'bool' : typeof y
const go: Record<string, string> = {
  s: 'string',
  i: 'int32',
  b: 'bool',
  m: 'map[string]string',
  l: '[]string',
}

// Fields and kinds that a real cluster has and this one doesn't. Nobody misspelled them. The first word of
// each line is the part that the fields belong to.
const elsewhere = new Map(
  `PodSpec hostPID hostIPC hostUsers shareProcessNamespace dnsPolicy dnsConfig hostAliases hostname subdomain enableServiceLinks schedulerName schedulingGates runtimeClassName overhead ephemeralContainers preemptionPolicy priority os readinessGates resourceClaims serviceAccount resources
Container volumeDevices terminationMessagePath terminationMessagePolicy stdinOnce resizePolicy restartPolicyRules
ContainerPort hostIP
VolumeMount mountPropagation recursiveReadOnly subPathExpr
Volume csi nfs iscsi projected downwardAPI image ephemeral fc
SecurityContext supplementalGroups supplementalGroupsPolicy fsGroupChangePolicy sysctls seLinuxOptions windowsOptions appArmorProfile procMount
JobSpec backoffLimitPerIndex maxFailedIndexes podFailurePolicy successPolicy podReplacementPolicy managedBy manualSelector selector
StatefulSetSpec ordinals
PersistentVolumeClaimSpec dataSource dataSourceRef volumeAttributesClassName
ServiceSpec clusterIPs externalIPs ipFamilies ipFamilyPolicy loadBalancerIP loadBalancerSourceRanges healthCheckNodePort allocateLoadBalancerNodePorts sessionAffinityConfig
ResourceQuotaSpec scopeSelector
TopologySpreadConstraints matchLabelKeys nodeAffinityPolicy nodeTaintsPolicy
ObjectMeta selfLink managedFields deletionTimestamp deletionGracePeriodSeconds
StorageClass mountOptions allowedTopologies
ClusterRole aggregationRule`
    .split('\n')
    .map((l) => [l.split(' ')[0], l.split(' ').slice(1)] as const),
)
export const others =
  'Endpoints LimitRange ReplicationController PodTemplate Lease PriorityClass RuntimeClass IngressClass VolumeAttachment CSIDriver CSINode CustomResourceDefinition APIService ValidatingWebhookConfiguration MutatingWebhookConfiguration ValidatingAdmissionPolicy MutatingAdmissionPolicy CertificateSigningRequest ControllerRevision GatewayClass GRPCRoute ReferenceGrant'.split(
    ' ',
  )

// Problems with an object, in the words of the server. The first list is about types, the second about names.
export function check(y: Dict): { types: string[]; names: string[]; lacks: string[] } {
  const k = text(y.kind),
    types: string[] = [],
    names: string[] = [],
    lacks: string[] = []
  const walk = (v: Yaml, shape: Record<string, Shape>, path: string, bare: string, owner: string) => {
    for (const [name, x] of Object.entries(dict(v))) {
      const s = shape[name],
        at = path ? path + '.' + name : name,
        plain = bare ? bare + '.' + name : name
      const wrong = (type: string, got: Yaml = x, more = '') =>
        void types.push(
          `json: cannot unmarshal ${word(got)} into Go struct field ${owner}.${plain}${more} of type ${type}`,
        )
      const part = /jobTemplate\.spec$/.test(path)
        ? 'JobSpec'
        : /volumeClaimTemplates\[\d+\]\.spec$/.test(path)
          ? 'PersistentVolumeClaimSpec'
          : owner
      if (!s && elsewhere.get(part)?.includes(name)) lacks.push(at)
      else if (!s) names.push(`unknown field "${at}"`)
      else if (x === null) continue
      else if (s.fields) {
        const next =
          parts[name] ??
          (name === 'spec' ? (path ? 'PodSpec' : k + 'Spec') : name[0].toUpperCase() + name.slice(1))
        const label = name === 'ports' && k === 'Service' ? 'ServicePort' : next
        if (s.many) {
          if (!Array.isArray(x)) wrong(`[]${'v1.' + label}`)
          else
            x.forEach((z, i) =>
              z && typeof z === 'object'
                ? walk(z, s.fields!, `${at}[${i}]`, plain, label)
                : wrong('v1.' + label, z),
            )
        } else if (typeof x !== 'object' || Array.isArray(x)) wrong('v1.' + label)
        else walk(x, s.fields, at, plain, label)
      } else if (s.type === 's' && typeof x !== 'string') wrong('string')
      else if (s.type === 'b' && typeof x !== 'boolean') wrong('bool')
      else if (s.type === 'i' && (typeof x !== 'number' || x % 1)) wrong('int32')
      else if (s.type === 'm') {
        if (typeof x !== 'object' || Array.isArray(x)) wrong(go.m)
        else
          for (const z of Object.values(x)) if (z !== null && typeof z !== 'string') wrong('string', z)
      } else if (s.type === 'l') {
        if (!Array.isArray(x)) wrong(go.l)
        else for (const z of x) if (typeof z !== 'string') wrong('string', z)
      }
    }
  }
  walk(y, { ...fields(top), ...fields(bodies[k] ?? '') }, '', '', k)
  return { types, names, lacks }
}
// Rules between fields, checked after the names
export function sound(y: Dict): string[] {
  const k = text(y.kind),
    out: string[] = [],
    name = text(deep(y, 'metadata.name'))
  if (!name) out.push('metadata.name: Required value: name or generateName is required')
  else if (!/^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$/.test(name))
    out.push(
      `metadata.name: Invalid value: "${name}": a lowercase RFC 1123 subdomain must consist of lower case alphanumeric characters, '-' or '.', and must start and end with an alphanumeric character (e.g. 'example.com', regex used for validation is '[a-z0-9]([-a-z0-9]*[a-z0-9])?(\\.[a-z0-9]([-a-z0-9]*[a-z0-9])?)*')`,
    )
  const pod = (spec: Dict, at: string) => {
    const boxes = dicts(spec.containers),
      vols = dicts(spec.volumes).map((v) => text(v.name))
    if (!boxes.length) out.push(`${at}.containers: Required value`)
    for (const [where, group] of [
      ['containers', boxes],
      ['initContainers', dicts(spec.initContainers)],
    ] as const)
      group.forEach((c, i) => {
        const p = `${at}.${where}[${i}]`
        if (!c.name) out.push(`${p}.name: Required value`)
        if (!c.image) out.push(`${p}.image: Required value`)
        for (const [j, m] of dicts(c.volumeMounts).entries())
          if (!vols.includes(text(m.name)) && k !== 'StatefulSet')
            out.push(`${p}.volumeMounts[${j}].name: Not found: "${text(m.name)}"`)
        const r = dict(c.resources)
        for (const u of ['cpu', 'memory']) {
          const [q, l] = [dict(r.requests)[u], dict(r.limits)[u]],
            of = u === 'cpu' ? cores : mebi
          for (const [w, v] of [
            ['requests', q],
            ['limits', l],
          ] as const)
            if (v !== undefined && !/^\d+(\.\d+)?(m|k|Ki|M|Mi|G|Gi|T|Ti)?$/.test(text(v)))
              out.push(
                `${p}.resources.${w}.${u}: Invalid value: "${text(v)}": quantities must match the regular expression '^([+-]?[0-9.]+)([eEinumkKMGTP]*[-+]?[0-9]*)$'`,
              )
          if (q !== undefined && l !== undefined && of(q) > of(l))
            out.push(
              `${p}.resources.requests: Invalid value: "${text(q)}": must be less than or equal to ${u} limit of ${text(l)}`,
            )
        }
      })
  }
  const spec = dict(y.spec)
  if (k === 'Pod') pod(spec, 'spec')
  if (/^(Deployment|ReplicaSet|StatefulSet|DaemonSet)$/.test(k)) {
    const want = dict(deep(spec, 'selector.matchLabels')),
      has = dict(deep(spec, 'template.metadata.labels'))
    if (!spec.selector) out.push('spec.selector: Required value')
    else if (Object.entries(want).some(([a, b]) => has[a] !== b))
      out.push(
        `spec.template.metadata.labels: Invalid value: ${JSON.stringify(has)}: \`selector\` does not match template \`labels\``,
      )
    pod(dict(deep(spec, 'template.spec')), 'spec.template.spec')
  }
  if (k === 'Job' || k === 'CronJob') {
    const at = k === 'Job' ? 'spec' : 'spec.jobTemplate.spec',
      inner = dict(deep(y, at + '.template.spec'))
    pod(inner, at + '.template.spec')
    if (!/^(Never|OnFailure)$/.test(text(inner.restartPolicy)))
      out.push(
        `${at}.template.spec.restartPolicy: ${inner.restartPolicy ? `Unsupported value: "${text(inner.restartPolicy)}"` : 'Required value: valid values'}: ${inner.restartPolicy ? 'supported values' : ''}${inner.restartPolicy ? ': ' : ''}"OnFailure", "Never"`,
      )
  }
  if (k === 'CronJob' && text(spec.schedule).trim().split(/\s+/).length !== 5)
    out.push(
      `spec.schedule: Invalid value: "${text(spec.schedule)}": expected exactly 5 fields, found ${text(spec.schedule).trim().split(/\s+/).length}: [${text(spec.schedule)}]`,
    )
  if (
    k === 'Service' &&
    !dicts(spec.ports).length &&
    spec.type !== 'ExternalName' &&
    spec.clusterIP !== 'None'
  )
    out.push('spec.ports: Required value')
  if (k === 'HorizontalPodAutoscaler' && !spec.maxReplicas) out.push('spec.maxReplicas: Required value')
  return out
}
// What the server fills in when a field is left out
export function defaults(y: Dict): Dict {
  const k = text(y.kind),
    spec = dict(y.spec)
  const or = (d: Dict, more: Dict) => {
    for (const [a, b] of Object.entries(more)) if (d[a] === undefined || d[a] === null) d[a] = b
    return d
  }
  if (/^(Deployment|ReplicaSet|StatefulSet)$/.test(k)) or(spec, { replicas: 1 })
  if (k === 'Deployment') {
    or(spec, {
      strategy: { type: 'RollingUpdate' },
      revisionHistoryLimit: 10,
      progressDeadlineSeconds: 600,
    })
    const s = dict(spec.strategy)
    or(s, { type: 'RollingUpdate' })
    if (s.type === 'RollingUpdate')
      s.rollingUpdate = or(dict(s.rollingUpdate), { maxSurge: '25%', maxUnavailable: '25%' })
  }
  if (k === 'Service') {
    or(spec, { type: 'ClusterIP' })
    for (const p of dicts(spec.ports)) or(p, { protocol: 'TCP', targetPort: p.port })
  }
  if (k === 'Job') or(spec, { backoffLimit: 6, parallelism: 1, completions: 1 })
  if (k === 'CronJob')
    or(spec, {
      concurrencyPolicy: 'Allow',
      suspend: false,
      successfulJobsHistoryLimit: 3,
      failedJobsHistoryLimit: 1,
    })
  if (k === 'HorizontalPodAutoscaler') or(spec, { minReplicas: 1 })
  if (k === 'Secret') {
    or(y, { type: 'Opaque' })
    const plain = dict(y.stringData)
    if (Object.keys(plain).length)
      y.data = {
        ...dict(y.data),
        ...Object.fromEntries(Object.entries(plain).map(([a, b]) => [a, pack(text(b))])),
      }
    delete y.stringData
  }
  return y
}
export const pack = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)))
export const unpack = (s: string) => {
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)))
  } catch {
    return ''
  }
}

// `kubectl apply` compares three versions: the file, the last file that was applied, and the live object.
// What somebody else set stays, unless the file sets it too.
export function merge(live: Yaml | undefined, last: Yaml | undefined, next: Yaml): Yaml {
  if (Array.isArray(next)) {
    const key = ['name', 'containerPort', 'port'].find(
      (k) => next.length && next.every((x) => dict(x)[k] !== undefined),
    )
    if (!key || !Array.isArray(live)) return copy(next)
    const by = (l: Yaml | undefined, v: Yaml) => list(l).find((x) => dict(x)[key] === v)
    const out = next.map((x) => merge(by(live, dict(x)[key]), by(last, dict(x)[key]), x))
    for (const x of live) if (!by(next, dict(x)[key]) && !by(last, dict(x)[key])) out.push(x)
    return out
  }
  if (next && typeof next === 'object') {
    const out = { ...dict(live) }
    for (const k of Object.keys(dict(last))) if (!(k in next)) delete out[k]
    for (const [k, v] of Object.entries(next)) out[k] = merge(out[k], dict(last)[k], v)
    return out
  }
  return next
}
// Labels that a selector asks for
export const picks = (selector: Yaml | undefined, labels: Dict): boolean => {
  const s = dict(selector),
    simple = s.matchLabels !== undefined || s.matchExpressions !== undefined ? dict(s.matchLabels) : s
  return (
    Object.entries(simple).every(([k, v]) => labels[k] === v) &&
    dicts(s.matchExpressions).every((e) => {
      const has = labels[text(e.key)],
        values = list(e.values)
      return e.operator === 'In'
        ? values.includes(has)
        : e.operator === 'NotIn'
          ? !values.includes(has)
          : e.operator === 'Exists'
            ? has !== undefined
            : has === undefined
    })
  )
}
// app=web,tier!=db
export const chosen = (s: string, labels: Dict) =>
  s
    .split(',')
    .filter(Boolean)
    .every((p) => {
      const [, k, op, v] = p.match(/^([^=!]+)(!=|==|=)?(.*)$/)!
      return !op
        ? k[0] === '!'
          ? labels[k.slice(1)] === undefined
          : labels[k] !== undefined
        : op === '!='
          ? labels[k] !== v
          : labels[k] === v
    })
