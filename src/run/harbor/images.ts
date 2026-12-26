import type { Session } from '../shell.ts'

// Images: the ones from the registry, and the ones that a Dockerfile builds. An image is a pile of layers,
// and every layer only holds what one line changed. Sizes and messages are those of real Docker.
export type File = { text: string; size: number; mode?: number; owner?: string }
export type Files = Map<string, File | null>
export type Layer = { id: string; by: string; size: number; files: Files; secs: number; old?: boolean }
export type Check = { test: string[]; every: number; retries: number; start: number }
export type Image = {
  id: string
  layers: Layer[]
  env: Record<string, string>
  dir: string
  cmd: string[]
  entry: string[]
  user: string
  ports: number[]
  check?: Check
  created: number
  // Tools and shells that are inside, such as npm. Small images have fewer.
  tools: Set<string>
  // Known holes in the packages, for the lesson about small images. Made up, but plausible.
  holes: number
  // Compressed size, which is what travels through the network
  packed: number
}
export const MB = 1e6
// 13100000 is 13.1MB: three digits, like Docker prints them
export const amount = (n: number) => {
  const units = ['B', 'kB', 'MB', 'GB']
  let i = 0
  while (n >= 999.5 && i < 3) {
    n /= 1000
    i++
  }
  return +n.toPrecision(3) + units[i]
}
// A repeatable fingerprint. It isn't a real one, but it changes with every letter.
export function hash(s: string, long = 12) {
  let out = ''
  for (let k = 0; out.length < long; k++) {
    let h = 2166136261 ^ (k * 7919)
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
    h ^= h >>> 15
    h = Math.imul(h, 2246822507)
    h ^= h >>> 13
    out += (h >>> 0).toString(16).padStart(8, '0')
  }
  return out.slice(0, long)
}
export const file = (text: string, size = 0): File => ({ text, size: Math.max(size, text.length) })
const layer = (by: string, size: number, files: Record<string, string> = {}, secs = 0): Layer => ({
  id: hash(by + size),
  by,
  size,
  files: new Map(Object.entries(files).map(([p, t]) => [p, file(t)])),
  secs,
  old: true,
})
type Base = Partial<Omit<Image, 'layers' | 'tools'>> & { layers: Layer[]; kit?: string }
const base = (b: Base): Image => ({
  id: hash(b.layers.map((l) => l.id).join()),
  env: {},
  dir: '/',
  cmd: ['/bin/sh'],
  entry: [],
  user: 'root',
  ports: [],
  created: -10 * 864e5,
  holes: 0,
  packed: 0,
  ...b,
  tools: new Set((b.kit ?? '').split(' ').filter(Boolean)),
})
const release = (name: string, v: string) => ({ '/etc/os-release': `NAME="${name}"\nVERSION_ID=${v}\n` })
const alpine = layer('ADD alpine-minirootfs', 9.12e6, {
  ...release('Alpine Linux', '3.25.1'),
  '/etc/alpine-release': '3.25.1\n',
})
const debian = layer('ADD debian rootfs', 85e6, release('Debian GNU/Linux', '13'))
const web = '<h1>Welcome to nginx!</h1>\n'
const node = { env: { NODE_VERSION: '24.24.0' }, cmd: ['node'] }
// What can be pulled. The second number is what travels through the network.
export const catalog: Record<string, Image> = {
  'alpine:3': base({ layers: [alpine], packed: 3.97e6, kit: 'sh apk wget', holes: 0 }),
  busybox: base({
    layers: [layer('ADD busybox', 4.57e6)],
    packed: 2.23e6,
    kit: 'sh wget httpd',
    holes: 0,
  }),
  'node:24': base({
    ...node,
    layers: [debian, layer('RUN install compilers and tools', 974e6), layer('RUN install node', 164e6)],
    packed: 427e6,
    kit: 'sh bash npm node apt-get wget curl git',
    holes: 164,
  }),
  'node:24-slim': base({
    ...node,
    layers: [debian, layer('RUN install node', 164e6)],
    packed: 83.9e6,
    kit: 'sh bash npm node apt-get',
    holes: 29,
  }),
  'node:24-alpine': base({
    ...node,
    layers: [alpine, layer('RUN install node', 172e6)],
    packed: 63.2e6,
    kit: 'sh npm node apk wget',
    holes: 2,
  }),
  'gcr.io/distroless/nodejs24': base({
    ...node,
    layers: [layer('ADD only the libraries', 32e6), layer('ADD node', 127.3e6)],
    packed: 55.7e6,
    kit: 'node',
    entry: ['node'],
    cmd: [],
    holes: 0,
  }),
  'nginx:alpine': base({
    layers: [alpine, layer('RUN install nginx', 64.2e6, { '/usr/share/nginx/html/index.html': web })],
    packed: 29.7e6,
    cmd: ['nginx', '-g', 'daemon off;'],
    ports: [80],
    kit: 'sh nginx apk wget curl',
    holes: 1,
  }),
  'postgres:18-alpine': base({
    layers: [alpine, layer('RUN install postgres', 315.9e6)],
    packed: 124e6,
    env: { PGDATA: '/var/lib/postgresql/18/docker' },
    cmd: ['postgres'],
    ports: [5432],
    kit: 'sh postgres pg_isready psql wget',
    holes: 3,
  }),
  'redis:8-alpine': base({
    layers: [alpine, layer('RUN install redis', 128e6)],
    packed: 45.9e6,
    cmd: ['redis-server'],
    ports: [6379],
    kit: 'sh redis-server redis-cli wget',
    holes: 1,
  }),
  // Sends requests: hey -q 40 http://web
  hey: base({ layers: [layer('ADD hey', 9e6)], packed: 4e6, cmd: ['hey'], kit: 'hey' }),
}
// nginx is nginx:latest, and docker.io/library/nginx is the same.
export const full = (name: string) => {
  const s = name.replace(/^docker\.io\/(library\/)?/, '')
  return /:[^/]+$/.test(s) || s in catalog ? s : s + ':latest'
}
export const known = (name: string): Image | undefined =>
  catalog[full(name)] ??
  catalog[name.replace(/:latest$/, '')] ??
  catalog[name.replace(/:latest$/, '') + ':alpine']

// Everything that a container finds, from the bottom layer to the top
export const merged = (layers: Layer[]) => {
  const all = new Map<string, File>()
  for (const l of layers)
    for (const [p, f] of l.files)
      if (f) all.set(p, f)
      else for (const k of [...all.keys()]) if (k === p || k.startsWith(p + '/')) all.delete(k)
  return all
}
// The unpacked layers. On the disk, Docker keeps the packed ones next to them.
export const weight = (i: Image) => i.layers.reduce((s, l) => s + l.size, 0)
export const disk = (i: Image) => weight(i) + travel(i)
export const travel = (i: Image) =>
  i.packed || Math.round(i.layers.reduce((s, l) => s + (l.old ? 0 : l.size * 0.3), packedBase(i)))
// The largest known image that this one starts with
const packedBase = (i: Image) =>
  Object.values(catalog)
    .filter((c) => c.layers.every((l, k) => i.layers[k]?.id === l.id))
    .sort((a, b) => b.layers.length - a.layers.length)[0]?.packed ?? 0

// Packages with their sizes in megabytes. Development tools are only needed while building.
export const packages: Record<string, number> = {
  express: 2.2,
  sharp: 33,
  pg: 1.1,
  ms: 0.01,
  vite: 62,
  typescript: 24,
  eslint: 11,
  playwright: 13,
  react: 0.4,
  'react-dom': 7,
}
export const join = (dir: string, p: string) => {
  const out: string[] = []
  for (const s of (p[0] === '/' ? p : dir + '/' + p).split('/'))
    if (s === '..') out.pop()
    else if (s && s !== '.') out.push(s)
  return '/' + out.join('/')
}

// ——— Dockerfiles
export type Line = { no: number; word: string; rest: string; stage: number }
export class BuildError extends Error {
  // How far the builder got, for the picture
  step: number
  constructor(text: string, step = 0) {
    super(text)
    this.step = step
  }
}
const spelled =
  'FROM RUN CMD LABEL EXPOSE ENV ADD COPY ENTRYPOINT VOLUME USER WORKDIR ARG HEALTHCHECK SHELL STOPSIGNAL'.split(
    ' ',
  )
export function instructions(text: string): Line[] {
  const out: Line[] = []
  const rows = text.split('\n')
  let stage = -1
  for (let i = 0; i < rows.length; i++) {
    const no = i + 1
    let l = rows[i].trim()
    if (!l || l[0] === '#') continue
    while (l.endsWith('\\') && i + 1 < rows.length) {
      const next = rows[++i].trim()
      l = l.slice(0, -1).trimEnd() + (next[0] === '#' ? ' \\' : ' ' + next)
    }
    const [, word, rest] = l.match(/^(\S+)\s*(.*)$/)!
    const big = word.toUpperCase()
    if (big === 'ONBUILD' || big === 'MAINTAINER')
      throw new BuildError(
        `dockerfile parse error on line ${no}: ${big} isn't part of this practice shell`,
      )
    if (!spelled.includes(big))
      throw new BuildError(
        `dockerfile parse error on line ${no}: unknown instruction: ${word}${near(big, spelled) ? ` (did you mean ${near(big, spelled)}?)` : ''}`,
      )
    if (big === 'FROM') stage++
    if (stage < 0 && big !== 'ARG')
      throw new BuildError(`dockerfile parse error on line ${no}: no build stage in current context`)
    out.push({ no, word: big, rest, stage: Math.max(0, stage) })
  }
  if (stage < 0) throw new BuildError('file with no instructions')
  return out
}
// The closest known word, for “did you mean”
export function near(s: string, list: string[]) {
  const far = (a: string, b: string) => {
    const row = Array.from({ length: b.length + 1 }, (_, i) => i)
    for (let i = 1; i <= a.length; i++) {
      let was = row[0]
      row[0] = i
      for (let j = 1; j <= b.length; j++) {
        const keep = row[j]
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, was + +(a[i - 1] !== b[j - 1]))
        was = keep
      }
    }
    return row[b.length]
  }
  const best = list.map((w) => [far(s, w), w] as const).sort((a, b) => a[0] - b[0])[0]
  return best && best[0] <= 2 ? best[1] : undefined
}
// ["node", "server.js"] or node server.js, which gets a shell around it
export const command = (s: string): string[] => {
  if (s[0] === '[')
    try {
      return JSON.parse(s) as string[]
    } catch {
      /* Docker falls back to the shell, too. */
    }
  return ['/bin/sh', '-c', s]
}
// .dockerignore: one pattern per line, and ! takes something back
const ignored = (rules: string[]) => (path: string) => {
  let out = false
  for (const r of rules) {
    const not = r[0] === '!',
      p = (not ? r.slice(1) : r).replace(/^\.?\/|\/$/g, '')
    const rule = new RegExp(
      '^' +
        p
          .replace(/[.+^${}()|[\]\\]/g, '\\$&')
          .replace(/\*\*\/?/g, '\0')
          .replace(/\*/g, '[^/]*')
          .replace(/\0/g, '(.*/)?') +
        '(/.*)?$',
    )
    if (rule.test(path)) out = !not
  }
  return out
}
export type Step = { name: string; cached: boolean; secs: number; size: number; line?: Line }
export type Built = { image: Image; steps: Step[]; context: number; secs: number }
export type Sandbox = (
  files: Map<string, File>,
  script: string,
  o: { env: Record<string, string>; dir: string; user: string; image: Image },
) => { changed: Files; out: string; code: number; secs: number; size: number; tools?: string[] }

export function build(o: {
  text: string
  context: Map<string, File>
  cache: Map<string, Layer>
  find: (name: string) => Image | undefined
  run: Sandbox
  now: number
  args?: Record<string, string>
  target?: string
  fresh?: boolean
}): Built {
  const lines = instructions(o.text),
    rules = (o.context.get('.dockerignore')?.text ?? '').split('\n').map((l) => l.trim()),
    hidden = ignored(rules.filter((l) => l && l[0] !== '#'))
  const context = new Map([...o.context].filter(([p]) => !hidden(p)))
  const stages: { name: string; image: Image; key: string; steps: Step[]; needs: number[] }[] = []
  const starts = lines.filter((l) => l.word === 'FROM')
  const names = starts.map((l) => l.rest.match(/\s+as\s+(\S+)$/i)?.[1] ?? '')
  const last = o.target ? names.indexOf(o.target) : starts.length - 1
  if (last < 0) throw new BuildError(`target stage "${o.target}" could not be found`)
  const args: Record<string, string> = {}
  const fill = (s: string, env: Record<string, string>) =>
    s.replace(/\$\{?(\w+)\}?/g, (m, k: string) => env[k] ?? args[k] ?? (m[1] === '{' ? '' : m))
  let nth = 0
  const label = (l: Line) =>
    `[${names[l.stage] ? names[l.stage] + ' ' : starts.length > 1 ? 'stage-' + l.stage + ' ' : ''}`
  for (const [i, from] of starts.entries()) {
    const own = lines.filter((l) => l.stage === i && l.word !== 'ARG' && l !== from),
      real = own.filter((l) => /^(WORKDIR|COPY|ADD|RUN)$/.test(l.word)),
      total = real.length + 1
    const wanted = fill(from.rest.replace(/^--platform=\S+\s+/, '').split(/\s+/)[0], args)
    const before = stages.find((s) => s.name && s.name === wanted)
    const start = before?.image ?? o.find(wanted)
    if (!start && wanted !== 'scratch')
      throw new BuildError(
        `${full(wanted)}: failed to resolve source metadata for docker.io/library/${full(wanted)}: docker.io/library/${full(wanted)}: not found`,
      )
    const img: Image = start
      ? {
          ...start,
          layers: [...start.layers],
          env: { ...start.env },
          tools: new Set(start.tools),
          packed: 0,
        }
      : base({ layers: [], cmd: [] })
    const steps: Step[] = [
      {
        name: `${label(from)}1/${total}] FROM ${before ? wanted : 'docker.io/library/' + full(wanted)}`,
        cached: false,
        secs: 0,
        size: weight(img),
        line: from,
      },
    ]
    const needs: number[] = before ? [stages.indexOf(before)] : []
    let key = before?.key ?? img.id,
      at = 1
    for (const l of lines.filter((l) => l.stage === i && l !== from)) {
      const text = `${l.word} ${l.rest}`
      const bare = (by: string) =>
        img.layers.push({ id: hash(key), by, size: 0, files: new Map(), secs: 0 })
      const name = `${label(l)}${++at}/${total}] ${text}`
      const add = (
        make: () => Omit<Layer, 'id' | 'by'> & { tools?: string[] },
        by: string,
        sum = '',
      ) => {
        key = hash(key + text + sum, 24)
        const had = o.fresh ? undefined : o.cache.get(key)
        const made = had ?? { ...make(), id: hash(key), by }
        o.cache.set(key, made)
        img.layers.push(made)
        for (const t of (made as { tools?: string[] }).tools ?? []) img.tools.add(t)
        steps.push({ name, cached: !!had, secs: had ? 0 : made.secs, size: made.size, line: l })
      }
      if (!/^(WORKDIR|COPY|ADD|RUN)$/.test(l.word)) at--
      nth++
      if (l.word === 'ARG') {
        const [k, v = ''] = l.rest.split('=')
        args[k] = o.args?.[k] ?? v
        key = hash(key + k + args[k], 24)
      } else if (l.word === 'ENV') {
        const pairs = /^\w+=/.test(l.rest)
          ? (l.rest.match(/\w+=("[^"]*"|\S*)/g) ?? []).map((x) => [
              x.slice(0, x.indexOf('=')),
              x.slice(x.indexOf('=') + 1).replace(/^"|"$/g, ''),
            ])
          : [[l.rest.split(/\s+/)[0], l.rest.replace(/^\S+\s+/, '')]]
        for (const [k, v] of pairs) img.env[k] = fill(v, img.env)
        key = hash(key + text, 24)
        bare(text)
      } else if (l.word === 'WORKDIR') {
        const dir = join(img.dir, fill(l.rest, img.env))
        add(() => ({ size: 8190, files: new Map([[dir + '/', file('')]]), secs: 0.1 }), text)
        img.dir = dir
      } else if (l.word === 'USER') {
        img.user = l.rest.split(':')[0]
        key = hash(key + text, 24)
        bare(text)
      } else if (l.word === 'EXPOSE') {
        img.ports = [...new Set([...img.ports, ...l.rest.split(/\s+/).map((p) => parseInt(p))])]
        bare(text)
      } else if (l.word === 'CMD' || l.word === 'ENTRYPOINT') {
        if (l.word === 'CMD') img.cmd = command(l.rest)
        else {
          img.entry = command(l.rest)
          img.cmd = []
        }
        bare(
          `${l.word} ${l.rest[0] === '[' ? l.rest.replaceAll(', ', ' ') : '["/bin/sh" "-c" "' + l.rest + '"]'}`,
        )
      } else if (l.word === 'HEALTHCHECK') {
        const secs = (n: string, d: number) =>
          parseFloat(l.rest.match(new RegExp(`--${n}=(\\S+)`))?.[1] ?? '') || d
        const test = l.rest.replace(/^(--\S+\s+)*/, '').replace(/^CMD\s*/, '')
        img.check = {
          test: command(test),
          every: secs('interval', 30),
          retries: secs('retries', 3),
          start: secs('start-period', 0),
        }
        bare(text)
      } else if (l.word === 'COPY' || l.word === 'ADD') {
        const flags = l.rest.match(/^(--\S+\s+)*/)![0],
          source = flags.match(/--from=(\S+)/)?.[1],
          owner = flags.match(/--chown=([^\s:]+)/)?.[1] ?? 'root',
          words = fill(l.rest.slice(flags.length), img.env).split(/\s+/)
        const to = words.pop()!,
          target = join(img.dir, to)
        let pool: Map<string, File> = context,
          where = ''
        if (source) {
          const s = stages.find((x, k) => x.name === source || String(k) === source)
          const other = s?.image ?? o.find(source)
          if (!other)
            throw new BuildError(
              `failed to compute cache key: pull access denied for ${source}, repository does not exist or may require authorization`,
              nth,
            )
          if (s) needs.push(stages.indexOf(s))
          pool = merged(other.layers)
          where = '/'
        }
        const files: Files = new Map()
        for (const w of words) {
          const clean =
            where +
            w
              .replace(/^\.?\//, '')
              .replace(/\/$/, '')
              .replace(/^\.$/, '')
          const rule = new RegExp(
            '^' + clean.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*') + '$',
          )
          const single = [...pool].filter(([p]) => rule.test(p) && !p.endsWith('/')),
            inside = [...pool].filter(
              ([p]) => (clean && clean !== '/' ? p.startsWith(clean + '/') : true) && !p.endsWith('/'),
            )
          const folder = /\/$|^\.$/.test(to) || words.length > 1 || w.includes('*')
          if (single.length)
            for (const [p, f] of single)
              files.set(folder ? join(target, p.split('/').at(-1)!) : target, { ...f, owner })
          else if (inside.length)
            for (const [p, f] of inside)
              files.set(join(target, p.slice(clean === '/' ? 1 : clean ? clean.length + 1 : 0)), {
                ...f,
                owner,
              })
          else
            throw new BuildError(
              `failed to compute cache key: failed to calculate checksum of ref ${hash(w, 8)}::${hash(w + 1, 8)}: "/${clean.replace(/^\//, '')}": not found`,
              nth,
            )
        }
        const sum = [...files].map(([p, f]) => p + f!.text + f!.size).join()
        const size = [...files.values()].reduce((s, f) => s + f!.size, 0)
        add(() => ({ size: size + 8190, files, secs: 0.1 + size / 200e6 }), text, sum)
      } else if (l.word === 'RUN') {
        const script = l.rest.replace(/^(--\S+\s+)*/, '')
        const env = { ...args, ...img.env }
        add(
          () => {
            const r = o.run(merged(img.layers), script, {
              env,
              dir: img.dir,
              user: img.user,
              image: img,
            })
            if (r.code)
              throw new BuildError(
                `process "/bin/sh -c ${script}" did not complete successfully: exit code: ${r.code}\0${name}\0${r.out}`,
                nth,
              )
            return { size: r.size, files: r.changed, secs: r.secs, tools: r.tools }
          },
          `RUN /bin/sh -c ${l.rest}`,
          JSON.stringify(args),
        )
      }
    }
    img.id = hash(key + JSON.stringify([img.cmd, img.entry, img.env, img.user, img.ports]))
    img.created = o.now
    stages.push({ name: names[i], image: img, key, steps, needs })
  }
  // BuildKit leaves out every stage that the last one doesn't need.
  const used = new Set<number>()
  const walk = (i: number) => {
    if (!used.has(i)) used.add(i)
    stages[i].needs.forEach(walk)
  }
  walk(last)
  const steps = stages.filter((_, i) => used.has(i)).flatMap((s) => s.steps)
  const size = [...context.values()].reduce((s, f) => s + f.size, 0)
  // Stages don't wait for each other, but adding them up is close enough.
  const secs = 0.4 + size / 100e6 + steps.reduce((s, x) => s + x.secs, 0)
  return { image: stages[last].image, steps, context: size, secs }
}
export type Shell = (before: string) => Session
