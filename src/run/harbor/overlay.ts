import type { Hands } from '../shell.ts'
import { Refused } from './docker.ts'
import { hash, join } from './images.ts'
import { copy, deep, dict, dicts, list, merge, num, pack, text } from './kinds.ts'
import { parseYaml, YamlError, type Dict, type Yaml } from './yaml.ts'

// `kubectl apply -k`: a folder with a kustomization.yaml that takes files from elsewhere and changes a few
// lines, so that test and production share the rest.
export function overlay(s: Hands, dir: string): Dict[] {
  const at = join(s.cwd, dir),
    source = s.text(at + '/kustomization.yaml')
  if (source === undefined)
    throw new Refused(
      `error: unable to find one of 'kustomization.yaml', 'kustomization.yml' or 'Kustomization' in directory '${at}'`,
    )
  const load = (t: string, name: string): Dict[] => {
    try {
      return parseYaml(t).filter(Boolean).map(dict)
    } catch (e) {
      if (e instanceof YamlError)
        throw new Refused(`error: accumulating resources: ${name}: ${e.message}`)
      throw e
    }
  }
  const k = load(source, 'kustomization.yaml')[0] ?? {}
  const known =
    'apiVersion kind resources namespace namePrefix nameSuffix labels commonLabels images replicas patches configMapGenerator secretGenerator'.split(
      ' ',
    )
  const odd = Object.keys(k).find((x) => !known.includes(x))
  if (odd) throw new Refused(`error: invalid Kustomization: json: unknown field "${odd}"`)
  const all: Dict[] = []
  for (const r of list(k.resources).map(String)) {
    const p = join(at, r),
      t = s.text(p)
    if (t !== undefined) all.push(...load(t, r))
    else if (s.text(p + '/kustomization.yaml') !== undefined) all.push(...overlay({ ...s, cwd: at }, r))
    else
      throw new Refused(
        `error: accumulating resources: accumulation err='accumulating resources from '${r}': open ${p}: no such file or directory'`,
      )
  }
  // A list of settings gets a fingerprint in its name, so a change starts new pods.
  const renamed = new Map<string, string>()
  for (const [field, kind] of [
    ['configMapGenerator', 'ConfigMap'],
    ['secretGenerator', 'Secret'],
  ] as const)
    for (const g of dicts(k[field])) {
      const data: Dict = {}
      for (const l of list(g.literals).map(String))
        data[l.slice(0, l.indexOf('='))] = l.slice(l.indexOf('=') + 1)
      for (const f of list(g.files).map(String)) data[f.split('/').at(-1)!] = s.text(join(at, f)) ?? ''
      const name = `${text(g.name)}-${hash(JSON.stringify(data), 10)}`
      renamed.set(text(g.name), name)
      all.push({
        apiVersion: 'v1',
        kind,
        metadata: { name },
        data:
          kind === 'Secret'
            ? Object.fromEntries(Object.entries(data).map(([a, b]) => [a, pack(text(b))]))
            : data,
      })
    }
  const visit = (y: Yaml, f: (d: Dict) => void) => {
    if (Array.isArray(y)) y.forEach((x) => visit(x, f))
    else if (y && typeof y === 'object') {
      f(y)
      Object.values(y).forEach((x) => visit(x, f))
    }
  }
  for (const p of dicts(k.patches)) {
    const t = p.path ? s.text(join(at, text(p.path))) : text(p.patch)
    if (t === undefined)
      throw new Refused(
        `error: failed to get the patch file from path(${text(p.path)}): no such file or directory`,
      )
    for (const y of load(t, text(p.path, 'patch'))) {
      const goal = dict(p.target),
        kind = goal.kind ?? y.kind,
        name = goal.name ?? deep(y, 'metadata.name')
      const i = all.findIndex((x) => x.kind === kind && (!name || deep(x, 'metadata.name') === name))
      if (i < 0)
        throw new Refused(
          `error: no matches for Id ${text(kind)}.${text(name)}; failed to find unique target for patch`,
        )
      all[i] = dict(merge(all[i], undefined, y))
    }
  }
  for (const y of all) {
    const m = (y.metadata = { ...dict(y.metadata) })
    if (k.namespace && !/^(Namespace|ClusterRole|StorageClass)$/.test(text(y.kind)))
      m.namespace = k.namespace
    m.name = text(k.namePrefix) + text(m.name) + text(k.nameSuffix)
    for (const l of dicts(k.labels)) {
      m.labels = { ...dict(m.labels), ...dict(l.pairs) }
      const t = deep(y, 'spec.template.metadata')
      if (t && (l.includeTemplates || l.includeSelectors))
        dict(t).labels = { ...dict(dict(t).labels), ...dict(l.pairs) }
    }
    for (const r of dicts(k.replicas))
      if (
        /^(Deployment|StatefulSet|ReplicaSet)$/.test(text(y.kind)) &&
        deep(y, 'metadata.name') === text(k.namePrefix) + text(r.name) + text(k.nameSuffix)
      )
        dict(y.spec).replicas = num(r.count)
    visit(y, (d) => {
      for (const i of dicts(k.images))
        if (typeof d.image === 'string') {
          const [name, tag = 'latest'] = d.image.split(':')
          if (name === i.name) d.image = `${text(i.newName, name)}:${text(i.newTag, tag)}`
        }
      for (const at of ['configMapRef', 'configMapKeyRef', 'configMap', 'secretRef', 'secretKeyRef']) {
        const r = dict(d[at])
        if (renamed.has(text(r.name)))
          r.name = text(k.namePrefix) + renamed.get(text(r.name))! + text(k.nameSuffix)
      }
      const secret = dict(d.secret)
      if (renamed.has(text(secret.secretName)))
        secret.secretName =
          text(k.namePrefix) + renamed.get(text(secret.secretName))! + text(k.nameSuffix)
    })
  }
  return all.map((y) => copy(y))
}
