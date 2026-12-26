import type { Hands, Result, Tools } from '../shell.ts'
import {
  builder,
  open,
  StartError,
  store,
  type Answer,
  type Box,
  type Mount,
  type Net,
  type Store,
} from './box.ts'
import {
  amount,
  build,
  BuildError,
  catalog,
  command,
  disk,
  file,
  full,
  hash,
  instructions,
  join,
  known,
  travel,
  weight,
  type Check,
  type File,
  type Image,
  type Layer,
} from './images.ts'
import { compose } from './compose.ts'

// `docker` for the shell in the lessons. The words and the exit codes are those of Docker 29.
export type Container = {
  id: string
  name: string
  // What `docker ps` shows as the image
  from: string
  image: Image
  box?: Box
  state: 'created' | 'running' | 'exited' | 'restarting'
  born: number
  began: number
  ended: number
  code: number
  oom?: boolean
  ports: { host: number; inner: number; ip?: string }[]
  nets: { name: string; ip: string; also: string[] }[]
  mounts: Mount[]
  restart: string
  tries: number
  // Stopped by hand, so nobody starts it again
  held?: boolean
  gone?: boolean
  limit?: number
  check?: Check & {
    due: number
    fails: number
    state: 'starting' | 'healthy' | 'unhealthy'
    since: number
  }
  again: () => Box
  project?: string
  service?: string
  // Lines from earlier runs of the same container
  before: { at: number; text: string; bad?: boolean }[]
}
export type Order = {
  image: string
  name?: string
  cmd?: string[]
  entry?: string[]
  env?: Record<string, string>
  user?: string
  ports?: string[]
  volumes?: string[]
  network?: string
  also?: string[]
  limit?: number
  locked?: boolean
  restart?: string
  check?: Check
  rm?: boolean
  project?: string
  service?: string
}
export const ok = (out = ''): Result => ({
  out: out && !out.endsWith('\n') ? out + '\n' : out,
  err: '',
  code: 0,
})
export const no = (err: string, code = 1, out = ''): Result => ({
  out,
  err: err.endsWith('\n') ? err : err + '\n',
  code,
})
// Columns with spaces between them. Docker's are at least 10 wide, and kubectl's 6.
export const table = (rows: string[][], least = 10) => {
  const wide = rows[0].map((_, i) => Math.max(least, ...rows.map((r) => (r[i] ?? '').length + 3)))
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
export const took = (ms: number) => {
  const s = Math.floor(ms / 1000),
    m = Math.floor(s / 60),
    h = Math.round(m / 60)
  return s < 1
    ? 'Less than a second'
    : s === 1
      ? '1 second'
      : s < 60
        ? `${s} seconds`
        : m === 1
          ? 'About a minute'
          : m < 60
            ? `${m} minutes`
            : h === 1
              ? 'About an hour'
              : h < 48
                ? `${h} hours`
                : h < 336
                  ? `${Math.floor(h / 24)} days`
                  : `${Math.floor(h / 168)} weeks`
}
export class Refused extends Error {
  code: number
  // What was printed before it failed
  out: string
  constructor(text: string, code = 1, out = '') {
    super(text)
    this.code = code
    this.out = out
  }
}
// Splits words into options and the rest. Options in `value` take the next word.
export function options(args: string[], value: string, yes: string, first = false) {
  const has: Record<string, string[]> = {},
    rest: string[] = [],
    values = value.split(' '),
    flags = yes.split(' ')
  const put = (k: string, v: string) => (has[k] ??= []).push(v)
  // -p and --publish are the same: written as p|publish
  const name = (list: string[], k: string) => list.find((x) => x.split('|').includes(k))?.split('|')[0]
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === '--') {
      rest.push(...args.slice(i + 1))
      break
    }
    if (a[0] !== '-' || a === '-') {
      if (first) {
        rest.push(...args.slice(i))
        break
      }
      rest.push(a)
      continue
    }
    if (a.startsWith('--')) {
      const cut = a.indexOf('='),
        k = cut > 0 ? a.slice(2, cut) : a.slice(2)
      const v = name(values, k),
        f = name(flags, k)
      if (v) put(v, cut > 0 ? a.slice(cut + 1) : (args[++i] ?? ''))
      else if (f) put(f, cut > 0 ? a.slice(cut + 1) : 'true')
      else throw new Refused(`unknown flag: --${k}`, 125)
      continue
    }
    for (let j = 1; j < a.length; j++) {
      const v = name(values, a[j]),
        f = name(flags, a[j])
      if (v) {
        put(v, a.slice(j + 1).replace(/^=/, '') || (args[++i] ?? ''))
        break
      }
      if (!f) throw new Refused(`unknown shorthand flag: '${a[j]}' in ${a}`, 125)
      put(f, 'true')
    }
  }
  return {
    has,
    rest,
    one: (k: string) => has[k]?.at(-1),
    all: (k: string) => has[k] ?? [],
    on: (k: string) => has[k]?.at(-1) === 'true',
  }
}
export const megabytes = (s: string) => {
  const [, n, unit] = s.match(/^([\d.]+)\s*([a-zA-Z]*)$/) ?? ['', '0', '']
  return (
    +n *
    ({
      b: 1e-6,
      k: 0.001,
      kb: 0.001,
      ki: 0.001024,
      m: 1,
      mb: 1,
      mi: 1.048,
      g: 1000,
      gb: 1000,
      gi: 1074,
      '': 1e-6,
    }[unit.toLowerCase()] ?? 1)
  )
}
export const seconds = (s: string | undefined, otherwise: number) => {
  const m = [...(s ?? '').matchAll(/([\d.]+)(ms|s|m|h)/g)]
  return m.length
    ? m.reduce((t, x) => t + +x[1] * { ms: 0.001, s: 1, m: 60, h: 3600 }[x[2] as 's'], 0)
    : otherwise
}
export type Dock = ReturnType<typeof dock>

export function dock(remote: Map<string, Image> = new Map()) {
  const images = new Map<string, Image>(),
    cache = new Map<string, Layer>(),
    boxes: Container[] = [],
    volumes = new Map<string, { store: Store; born: number }>(),
    nets = new Map<string, { id: string; count: number }>([['bridge', { id: hash('bridge'), count: 1 }]])
  let count = 0,
    now = 0,
    ports = 32768,
    turn = 0,
    last = 0,
    near = false
  // The last build, for pictures
  const seen: { built?: ReturnType<typeof build>; asked: { to: string; ok: boolean; at: number }[] } = {
    asked: [],
  }
  const find = (s: string) =>
    boxes.find((c) => c.name === s) ?? boxes.find((c) => s.length > 2 && c.id.startsWith(s))
  const must = (s: string) => {
    const c = find(s)
    if (!c) throw new Refused(`Error response from daemon: No such container: ${s}`)
    return c
  }
  const imageOf = (s: string) =>
    images.get(full(s)) ?? [...images.values()].find((i) => s.length > 3 && i.id.startsWith(s))
  const far = (s: string) => remote.get(full(s)) ?? known(s)

  // ——— Who reaches whom
  const place = (url: string) => {
    const m = url.match(/^(https?):\/\/([^/:]+)(?::(\d+))?(\/.*)?$/)
    return m && { host: m[2], port: +(m[3] ?? (m[1] === 'https' ? 443 : 80)), path: m[4] ?? '/' }
  }
  const peers = (me: Container, host: string) => {
    const mine = me.nets.map((n) => n.name)
    return boxes.filter(
      (c) =>
        c.state === 'running' &&
        c.nets.some(
          (n) =>
            mine.includes(n.name) &&
            (n.ip === host ||
              (n.name !== 'bridge' &&
                (c.name === host || n.also.includes(host) || c.id.slice(0, 12) === host))),
        ),
    )
  }
  const net =
    (me: () => Container) =>
    (box: Box): Net => {
      const target = (host: string) => {
        if (host === 'localhost' || host === '127.0.0.1' || host === box.host) return box
        const list = peers(me(), host)
        return list.length ? list[turn++ % list.length].box : undefined
      }
      return {
        fetch(url) {
          const p = place(url)
          const b = p && target(p.host)
          const r = b ? b.ask(p!.port, p!.path) : undefined
          if (p) seen.asked.push({ to: p.host, ok: !!r?.status, at: now })
          return r
        },
        reach(host, port) {
          const b = target(host)
          return !b ? 'unknown' : b.proc.ports.has(port) && !b.proc.over ? 'ok' : 'closed'
        },
        look(host) {
          if (host === 'localhost') return '127.0.0.1'
          const c = peers(me(), host)[0]
          return c?.nets.find((n) => me().nets.some((m) => m.name === n.name))?.ip
        },
      }
    }
  const fetch = (url: string): Answer | undefined => {
    const p = place(url.includes('://') ? url : 'http://' + url)
    if (!p || !/^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(p.host)) return
    const c = boxes.find((c) => c.state === 'running' && c.ports.some((x) => x.host === p.port))
    if (!c) return
    const r = c.box!.ask(c.ports.find((x) => x.host === p.port)!.inner, p.path)
    seen.asked.push({ to: c.name, ok: !!r.status, at: now })
    // The port is open on this computer, but nobody answers inside the box.
    return r.status ? r : { status: 0, body: 'reset' }
  }

  // ——— Time
  const start = (c: Container) => {
    c.before.push(...(c.box?.proc.log ?? []))
    c.box = c.again()
    c.state = 'running'
    c.began = now
    c.oom = false
    if (c.check)
      Object.assign(c.check, {
        due: now + c.check.every * 1000,
        fails: 0,
        state: 'starting',
        since: now,
      })
  }
  const drop = (c: Container) => {
    boxes.splice(boxes.indexOf(c), 1)
  }
  const step = (t: number) => {
    now = t
    for (const c of [...boxes]) {
      if (c.state === 'restarting' && t >= c.ended + Math.min(60000, 100 * 2 ** c.tries)) {
        c.tries++
        start(c)
      }
      if (c.state !== 'running') continue
      const p = c.box!.proc
      p.tick(t)
      if (p.over) {
        Object.assign(c, { ended: p.over.at, code: p.over.code, oom: p.over.oom, state: 'exited' })
        if (c.gone) drop(c)
        else if (
          !c.held &&
          (/^(always|unless-stopped)$/.test(c.restart) || (c.restart.startsWith('on-failure') && c.code))
        )
          if (!+c.restart.split(':')[1] || c.tries < +c.restart.split(':')[1]) c.state = 'restarting'
        continue
      }
      const h = c.check
      if (h && t >= h.due) {
        h.due = t + h.every * 1000
        const good = !c.box!.exec(h.test, t).code
        h.fails = good ? 0 : t < h.since + h.start * 1000 ? 0 : h.fails + 1
        if (good) h.state = 'healthy'
        else if (h.fails >= h.retries) h.state = 'unhealthy'
      }
    }
  }
  const tick = (to: number) => {
    last ||= to
    for (let t = last + 1000; t < to; t += 1000) step(t)
    if (to > last || !now) {
      last = Math.max(last, to)
      step(to)
    }
  }

  // ——— Making containers
  const bind = (s: Hands, path: string): Store => {
    const at = join(s.cwd, path.replace(/^~/, s.env.HOME ?? ''))
    const inside = (p: string) => (p ? at + '/' + p : at)
    return {
      get: (p) => {
        const t = s.text(inside(p))
        return t === undefined ? undefined : file(t)
      },
      set: (p, f) => s.write(inside(p), f.text),
      drop: (p) => void s.shell(`rm -rf '${inside(p)}'`),
      list: () => s.list(at).map(([p, f]) => [p, { text: f.text, size: f.size }] as [string, File]),
    }
  }
  const pull = (name: string, s: Hands, quiet = false) => {
    const n = full(name),
      i = far(name)
    if (!i)
      throw new Refused(
        /[.:].*\//.test(name) || name.includes('/')
          ? `Error response from daemon: failed to resolve reference "${name.includes('/') && !/^[^/]*\./.test(name) ? 'docker.io/' : ''}${n}": ${n}: not found`
          : `Error response from daemon: pull access denied for ${n.split(':')[0]}, repository does not exist or may require 'docker login'`,
      )
    const old = images.get(n)?.id === i.id
    // Layers that are here already don't travel again.
    const here = new Set([...images.values()].flatMap((x) => x.layers.map((l) => l.id)))
    const share =
      i.layers.reduce((t, l) => t + (here.has(l.id) ? 0 : l.size), 0) / Math.max(1, weight(i))
    if (!old) s.wait(400 + (travel(i) * share) / 30e3)
    images.set(n, i)
    if (quiet) return ''
    const [repo, tag] = [n.slice(0, n.lastIndexOf(':')), n.slice(n.lastIndexOf(':') + 1)]
    const lines = i.layers
      .filter((l) => l.size)
      .map((l) => `${l.id}: ${here.has(l.id) ? 'Already exists' : 'Pull complete'}\n`)
    return `${tag}: Pulling from ${repo.includes('/') ? repo : 'library/' + repo}\n${old ? '' : lines.join('')}Digest: sha256:${hash(i.id, 64)}\nStatus: ${old ? 'Image is up to date' : 'Downloaded newer image'} for ${n}\n`
  }
  const words = 'brave calm eager gentle happy jolly keen lively nice quiet witty zen'.split(' '),
    people = 'curie darwin euler fermi hopper lovelace noether pascal shannon tesla turing wing'.split(
      ' ',
    )
  const make = (o: Order, s: Hands): Container => {
    const image = imageOf(o.image)
    if (!image) throw new Refused(`No such image: ${full(o.image)}`)
    const id = hash('box' + ++count + (o.name ?? '') + now, 64)
    const name =
      o.name ?? `${words[(count * 5) % 12]}_${people[(count * 7 + Math.floor(count / 12)) % 12]}`
    const twin = boxes.find((c) => c.name === name)
    if (twin)
      throw new Refused(
        `Error response from daemon: Conflict. The container name "/${name}" is already in use by container "${twin.id}". You have to remove (or rename) that container to be able to reuse that name.`,
        125,
      )
    const network = o.network ?? 'bridge',
      wire = nets.get(network)
    if (!wire && network !== 'none')
      throw new Refused(`Error response from daemon: network ${network} not found`, 125)
    const mounts = (o.volumes ?? []).map((v): Mount => {
      const [from, at, mode] =
        v.startsWith('/') && !v.includes(':') ? [hash('vol' + count, 64), v] : v.split(':')
      if (!at) return { at: v, from: 'temp', kind: 'temp', store: store() }
      const ro = mode?.split(',').includes('ro')
      if (/^[./~]/.test(from)) {
        const text = s.text(join(s.cwd, from.replace(/^~/, s.env.HOME ?? '')))
        return { at, from, kind: 'bind', store: bind(s, from), ro, single: text !== undefined }
      }
      let vol = volumes.get(from)
      if (!vol) volumes.set(from, (vol = { store: store(), born: now }))
      // A new volume starts with what the image has in that place.
      if (!vol.store.list().length)
        for (const [p, f] of image.layers.flatMap((l) => [...l.files]))
          if (f && p.startsWith(at + '/') && !p.endsWith('/')) vol.store.set(p.slice(at.length + 1), f)
      return { at, from, kind: 'volume', store: vol.store, ro }
    })
    const mapped = (o.ports ?? []).map((p) => {
      const parts = p.replace(/\/tcp$/, '').split(':'),
        inner = +parts.at(-1)!
      return {
        inner,
        host: parts.length > 1 ? +parts.at(-2)! || ports++ : ports++,
        ip: parts.length > 2 ? parts[0] : undefined,
      }
    })
    const c: Container = {
      id,
      name,
      image,
      from: o.image,
      state: 'created',
      born: now,
      began: now,
      ended: now,
      code: 0,
      ports: mapped,
      mounts,
      restart: o.restart ?? 'no',
      tries: 0,
      gone: o.rm,
      limit: o.limit,
      before: [],
      nets: wire
        ? [
            {
              name: network,
              ip: `172.${17 + [...nets.keys()].indexOf(network)}.0.${++wire.count}`,
              also: o.also ?? [],
            },
          ]
        : [],
      project: o.project,
      service: o.service,
      again: () =>
        open(
          {
            image,
            host: id.slice(0, 12),
            cmd: o.cmd,
            entry: o.entry,
            env: o.env,
            user: o.user,
            mounts,
            limit: o.limit,
            locked: o.locked,
            net: net(() => c),
          },
          now,
        ),
    }
    const check = o.check ?? image.check
    if (check && check.test[0] !== 'NONE')
      c.check = { ...check, due: 0, fails: 0, state: 'starting', since: now }
    boxes.push(c)
    return c
  }
  const launch = (c: Container) => {
    for (const p of c.ports) {
      const taken = boxes.find(
        (b) => b !== c && b.state === 'running' && b.ports.some((x) => x.host === p.host),
      )
      if (taken)
        throw new Refused(
          `Error response from daemon: failed to set up container networking: driver failed programming external connectivity on endpoint ${c.name}: Bind for ${p.ip ?? '0.0.0.0'}:${p.host} failed: port is already allocated`,
          125,
        )
    }
    c.held = false
    c.tries = 0
    try {
      start(c)
    } catch (e) {
      if (!(e instanceof StartError)) throw e
      c.state = 'created'
      c.code = 127
      throw new Refused(
        `Error response from daemon: failed to create task for container: failed to create shim task: OCI runtime create failed: runc create failed: unable to start container process: error during container init: ${e.message}`,
        127,
      )
    }
    step(now)
  }
  const halt = (c: Container, s: Hands) => {
    if (c.state !== 'running') {
      if (c.state === 'restarting') c.state = 'exited'
      c.held = true
      return
    }
    c.held = true
    // A program that ignores the polite signal gets ten seconds, and then it's killed.
    const p = c.box!.proc
    if (p.deaf) {
      s.wait(10000)
      if (!p.over) p.over = { code: 137, at: now }
      p.ports.clear()
    } else p.stop(now)
    step(now)
  }
  const remove = (c: Container) => {
    if (boxes.includes(c)) drop(c)
  }

  // ——— Building
  const files = (s: Hands, dir: string) =>
    new Map(s.list(dir).map(([p, f]) => [p, { text: f.text, size: f.size }] as [string, File]))
  const make_ = (
    s: Hands,
    o: {
      dir: string
      file?: string
      tags: string[]
      args?: Record<string, string>
      target?: string
      fresh?: boolean
      quiet?: boolean
    },
  ): Result => {
    const at = o.file ?? join(join(s.cwd, o.dir), 'Dockerfile'),
      text = s.text(at),
      short = at.split('/').at(-1)!
    if (text === undefined)
      throw new Refused(
        'ERROR: failed to build: failed to solve: failed to read dockerfile: open Dockerfile: no such file or directory',
      )
    if (!/^\s*[^#\s]/m.test(text))
      throw new Refused('ERROR: failed to build: failed to solve: the Dockerfile cannot be empty')
    const wide = 56
    const row = (name: string, secs: number) =>
      ` => ${(name.length > wide ? name.slice(0, wide - 3) + '...' : name).padEnd(wide)} ${(secs.toFixed(1) + 's').padStart(6)}\n`
    try {
      const pulled = new Set<string>()
      const b = build({
        text,
        context: files(s, o.dir),
        cache,
        run: builder,
        now,
        args: o.args,
        target: o.target,
        fresh: o.fresh,
        find: (n) => {
          const i = imageOf(n) ?? far(n)
          if (i && !imageOf(n)) pulled.add(n)
          return i
        },
      })
      seen.built = b
      for (const n of pulled) {
        const i = far(n)!
        // The builder keeps what it loads, but `docker images` doesn't list it.
        const key = 'pulled ' + i.id
        const secs = cache.has(key) ? 0 : travel(i) / 30e6
        cache.set(key, i.layers[0])
        const step = b.steps.find((x) => x.name.endsWith(full(n)))
        if (step) step.secs = secs
        b.secs += secs
      }
      s.wait(b.secs * 1000)
      b.image.created = now
      for (const t of o.tags) images.set(full(t), b.image)
      if (!o.tags.length) images.set('<none>:' + b.image.id.slice(0, 6), b.image)
      if (o.quiet) return ok('sha256:' + hash(b.image.id, 64))
      return ok(
        `[+] Building ${b.secs.toFixed(1)}s (${b.steps.length + 4}/${b.steps.length + 4}) FINISHED\n` +
          row(`[internal] load build definition from ${short}`, 0) +
          row(`[internal] load build context: ${amount(b.context)}`, b.context / 100e6) +
          b.steps.map((x) => row((x.cached ? 'CACHED ' : '') + x.name, x.secs)).join('') +
          row('exporting to image', 0.1) +
          o.tags
            .map(
              (t) =>
                ` => => naming to ${/^[^/]*\.[^/]*\//.test(t) ? '' : t.includes('/') ? 'docker.io/' : 'docker.io/library/'}${full(t)}\n`,
            )
            .join(''),
      )
    } catch (e) {
      if (!(e instanceof BuildError)) throw e
      const [message, name, out] = e.message.split('\0')
      const lines = text.split('\n')
      let line = +(message.match(/on line (\d+)/)?.[1] ?? 0)
      if (!line) {
        const list = instructions(text)
        const missing = message.match(/^(\S+): failed to resolve/)?.[1]
        line =
          (missing
            ? list.find((l) => l.word === 'FROM' && full(l.rest.split(' ')[0]) === missing)
            : list.filter((l) => l.word !== 'FROM')[e.step - 1]
          )?.no ?? 1
      }
      const near = lines
        .map((l, i) => [i + 1, l] as const)
        .filter(([n, l]) => Math.abs(n - line) <= 2 && (n <= line || l.trim() || n < lines.length))
      s.wait(1500)
      throw new Refused(
        (name
          ? `------\n > ${name}:\n${
              out
                ? out
                    .split('\n')
                    .map((l) => `0.4 ${l}\n`)
                    .join('')
                : ''
            }------\n`
          : '') +
          `${short}:${line}\n--------------------\n${near.map(([n, l]) => `${String(n).padStart(4)} | ${n === line ? '>>>' : '   '} ${l}\n`).join('')}--------------------\n` +
          `ERROR: failed to build: failed to solve: ${message}`,
      )
    }
  }

  // ——— What the commands print
  const prefix = (i: Image) =>
    i.entry.length
      ? ''
      : i.tools.has('nginx')
        ? '/docker-entrypoint.sh '
        : i.env.NODE_VERSION || i.tools.has('postgres') || i.tools.has('redis-cli')
          ? 'docker-entrypoint.sh '
          : ''
  const status = (c: Container) =>
    c.state === 'running'
      ? `Up ${took(now - c.began)}${c.check ? ` (${c.check.state === 'starting' ? 'health: starting' : c.check.state})` : ''}`
      : c.state === 'exited'
        ? `Exited (${c.code}) ${took(now - c.ended)} ago`
        : c.state === 'restarting'
          ? `Restarting (${c.code}) ${took(now - c.ended)} ago`
          : 'Created'
  const doors = (c: Container) =>
    c.state !== 'running'
      ? ''
      : [
          ...c.ports.map((p) => `${p.ip ?? '0.0.0.0'}:${p.host}->${p.inner}/tcp`),
          ...c.image.ports.filter((p) => !c.ports.some((x) => x.inner === p)).map((p) => p + '/tcp'),
        ].join(', ')
  const asked = (c: Container) => {
    const quote = (w: string) => (/[\s;]/.test(w) ? `'${w}'` : w)
    const t = prefix(c.image) + (c.box?.cmd ?? c.image.cmd).map(quote).join(' ')
    return `"${t.length > 20 ? t.slice(0, 19) + '…' : t}"`
  }
  const says = (c: Container) => [...c.before, ...(c.box?.proc.log ?? [])]
  const split = (list: { text: string; bad?: boolean }[]): Result => ({
    out: list
      .filter((l) => !l.bad)
      .map((l) => l.text + '\n')
      .join(''),
    err: list
      .filter((l) => l.bad)
      .map((l) => l.text + '\n')
      .join(''),
    code: 0,
  })
  const facts = (c: Container): Record<string, unknown> => ({
    Id: c.id,
    Name: '/' + c.name,
    State: {
      Status: c.state,
      ExitCode: c.code,
      OOMKilled: !!c.oom,
      ...(c.check ? { Health: { Status: c.check.state, FailingStreak: c.check.fails } } : {}),
    },
    RestartCount: c.tries,
    Config: {
      Image: c.from,
      User: c.box?.user === 'root' ? '' : (c.box?.user ?? ''),
      Env: Object.entries(c.box?.env ?? {}).map(([k, v]) => k + '=' + v),
      Cmd: c.box?.cmd,
    },
    HostConfig: { Memory: Math.round((c.limit ?? 0) * 1048576), RestartPolicy: { Name: c.restart } },
    Mounts: c.mounts.map((m) => ({
      Type: m.kind,
      [m.kind === 'volume' ? 'Name' : 'Source']: m.from,
      Destination: m.at,
      RW: !m.ro,
    })),
    NetworkSettings: { Networks: Object.fromEntries(c.nets.map((n) => [n.name, { IPAddress: n.ip }])) },
  })
  const runFlags = {
    value:
      'p|publish name v|volume mount e|env env-file network|net m|memory cpus u|user restart w|workdir entrypoint health-cmd health-interval health-retries health-start-period health-timeout h|hostname l|label pull platform tmpfs cap-drop cap-add security-opt network-alias',
    yes: 'd|detach rm i|interactive t|tty read-only init P|publish-all',
  }
  const go = (args: string[], s: Hands): Result => {
    const o = options(args, runFlags.value, runFlags.yes, true)
    const [name, ...cmd] = o.rest
    if (!name) throw new Refused("docker: 'docker run' requires at least 1 argument", 1)
    let said = ''
    if (!imageOf(name)) {
      said = `Unable to find image '${full(name)}' locally\n`
      try {
        said += pull(name, s)
      } catch (e) {
        throw new Refused(
          `${said}docker: ${(e as Error).message}\n\nRun 'docker run --help' for more information`,
          125,
        )
      }
    }
    const env: Record<string, string> = {}
    for (const f of o.all('env-file'))
      for (const l of (s.text(f) ?? '').split('\n'))
        if (/^\w+=/.test(l)) env[l.slice(0, l.indexOf('='))] = l.slice(l.indexOf('=') + 1)
    for (const e of o.all('e'))
      env[e.split('=')[0]] = e.includes('=') ? e.slice(e.indexOf('=') + 1) : (s.env[e] ?? '')
    const mounts = o.all('mount').map((m) => {
      const v = Object.fromEntries(m.split(',').map((x) => x.split('=') as [string, string]))
      return `${v.source ?? v.src}:${v.target ?? v.dst ?? v.destination}${'readonly' in v || 'ro' in v ? ':ro' : ''}`
    })
    const image = imageOf(name)!
    const health = o.one('health-cmd')
    let c: Container | undefined
    try {
      c = make(
        {
          image: name,
          name: o.one('name'),
          cmd: cmd.length ? cmd : undefined,
          entry: o.one('entrypoint') ? [o.one('entrypoint')!] : undefined,
          env,
          user: o.one('u')?.split(':')[0],
          ports: [...o.all('p'), ...(o.on('P') ? image.ports.map(String) : [])],
          volumes: [...o.all('v'), ...mounts, ...o.all('tmpfs')],
          network: o.one('network'),
          also: o.all('network-alias'),
          limit: o.one('m') ? megabytes(o.one('m')!) : undefined,
          locked: o.on('read-only'),
          restart: o.one('restart'),
          rm: o.on('rm'),
          check: health
            ? {
                test: command(health),
                every: seconds(o.one('health-interval'), 30),
                retries: +(o.one('health-retries') ?? 3),
                start: seconds(o.one('health-start-period'), 0),
              }
            : undefined,
        },
        s,
      )
      s.wait(300)
      launch(c)
    } catch (e) {
      if (!(e instanceof Refused)) throw e
      const id = c && o.on('d') ? c.id + '\n' : ''
      if (c?.gone) remove(c)
      throw new Refused(
        `${said}docker: ${e.message}\n\nRun 'docker run --help' for more information`,
        e.code,
        id,
      )
    }
    if (o.on('d')) return { ...ok(c.id), err: said }
    // Without -d, the terminal waits. A server never ends, so it gets Ctrl+C after a moment.
    const p = () => c!.box!.proc
    let ended = false
    for (let i = 0; i < 600 && !ended; i++) {
      ended = c.state !== 'running' && c.state !== 'restarting'
      if (!ended && i >= (p().ports.size ? 3 : 120)) break
      if (!ended) s.wait(1000)
    }
    const text = split(says(c))
    if (!ended) {
      halt(c, s)
      return { out: text.out + '^C\n', err: said + text.err, code: 130 }
    }
    return { out: text.out, err: said + text.err, code: c.code }
  }
  const verbs =
    'build buildx builder commit compose container cp create events exec history image images info inspect kill login logout logs network pause port ps pull push rename restart rm rmi run start stats stop system tag top unpause version volume wait'.split(
      ' ',
    )

  function docker(args: string[], s: Hands): Result {
    const [verb, ...rest] = args
    const kids: Record<string, Record<string, string>> = {
      container: { ls: 'ps', list: 'ps', prune: 'prune-containers' },
      image: { ls: 'images', list: 'images', rm: 'rmi', prune: 'prune-images' },
      buildx: { build: 'build' },
      volume: {
        ls: 'volume-ls',
        create: 'volume-create',
        rm: 'volume-rm',
        prune: 'volume-prune',
        inspect: 'volume-inspect',
      },
      network: {
        ls: 'network-ls',
        create: 'network-create',
        rm: 'network-rm',
        connect: 'network-connect',
        disconnect: 'network-disconnect',
        inspect: 'network-inspect',
      },
      system: { df: 'df', prune: 'prune' },
      builder: { prune: 'prune-cache' },
    }
    const known =
      (verb && kids[verb]?.[rest[0]]) ||
      (kids[verb] &&
      /^(run|build|inspect|history|pull|push|tag|start|stop|rm|logs|exec|restart|stats|cp)$/.test(
        rest[0] ?? '',
      )
        ? rest[0]
        : '')
    if (verb && kids[verb]) {
      if (!known)
        throw new Refused(
          rest[0]
            ? `docker: unknown command: docker ${verb} ${rest[0]}\n\nRun 'docker ${verb} --help' for more information`
            : `Usage:  docker ${verb} COMMAND`,
        )
      return one(known, rest.slice(1), s)
    }
    if (!verb || verb === '--help' || verb === 'help')
      return ok(
        'Usage:  docker [OPTIONS] COMMAND\n\nCommon Commands:\n  run         Create and run a new container from an image\n  exec        Execute a command in a running container\n  ps          List containers\n  build       Build an image from a Dockerfile\n  pull        Download an image from a registry\n  push        Upload an image to a registry\n  images      List images\n  logs        Fetch the logs of a container',
      )
    if (verb === '--version' || verb === '-v') return ok('Docker version 29.10.1, build 8b04a2f')
    if (
      /^(attach|config|context|debug|diff|export|import|init|load|manifest|model|node|plugin|save|scout|search|secret|service|stack|swarm|trust|update)$/.test(
        verb,
      )
    )
      throw new Refused(`docker ${verb} isn't part of this practice shell.`)
    if (!verbs.includes(verb)) {
      throw new Refused(
        `docker: unknown command: docker ${verb}\n\nRun 'docker --help' for more information`,
      )
    }
    return one(verb, rest, s)
  }
  function one(verb: string, args: string[], s: Hands): Result {
    switch (verb) {
      case 'run':
        return go(args, s)
      case 'create': {
        const o = options(args, runFlags.value, runFlags.yes, true)
        const c = make(
          {
            image: o.rest[0],
            name: o.one('name'),
            cmd: o.rest.length > 1 ? o.rest.slice(1) : undefined,
            ports: o.all('p'),
            volumes: o.all('v'),
            network: o.one('network'),
          },
          s,
        )
        return ok(c.id)
      }
      case 'build': {
        const o = options(
          args,
          't|tag f|file build-arg target platform progress',
          'no-cache q|quiet pull push load',
        )
        const dir = o.rest[0]
        if (!dir)
          throw new Refused(
            "ERROR: docker: 'docker buildx build' requires 1 argument\n\nUsage:  docker buildx build [OPTIONS] PATH | URL | -",
          )
        return make_(s, {
          dir,
          tags: o.all('t'),
          file: o.one('f'),
          target: o.one('target'),
          fresh: o.on('no-cache'),
          quiet: o.on('q'),
          args: Object.fromEntries(
            o.all('build-arg').map((a) => [a.split('=')[0], a.slice(a.indexOf('=') + 1)]),
          ),
        })
      }
      case 'compose':
        return compose(api, args, s)
      case 'ps': {
        const o = options(args, 'f|filter format n|last', 'a|all q|quiet no-trunc l|latest s|size')
        let list = boxes
          .filter((c) => o.on('a') || c.state === 'running' || c.state === 'restarting')
          .reverse()
        for (const f of o.all('f')) {
          const [k, v] = f.split('=')
          list = list.filter((c) =>
            k === 'name'
              ? c.name.includes(v)
              : k === 'status'
                ? c.state === v
                : k === 'ancestor'
                  ? c.from === v
                  : true,
          )
        }
        if (o.on('q')) return ok(list.map((c) => c.id.slice(0, 12)).join('\n'))
        const show: Record<string, (c: Container) => string> = {
          ID: (c) => c.id.slice(0, 12),
          Names: (c) => c.name,
          Image: (c) => c.from,
          Status: status,
          Ports: doors,
          Command: asked,
          State: (c) => c.state,
        }
        const format = o.one('format')
        if (format) {
          const head = format.startsWith('table ')
          const cols = [...format.matchAll(/\{\{\s*\.(\w+)\s*\}\}/g)].map((m) => m[1])
          if (head)
            return ok(
              table([
                cols.map((c) => (c === 'ID' ? 'CONTAINER ID' : c.toUpperCase())),
                ...list.map((c) => cols.map((k) => show[k]?.(c) ?? '')),
              ]),
            )
          return ok(
            list
              .map((c) =>
                format
                  .replace(/\\t/g, '\t')
                  .replace(/\{\{\s*\.(\w+)\s*\}\}/g, (_, k: string) => show[k]?.(c) ?? ''),
              )
              .join('\n'),
          )
        }
        return ok(
          table([
            ['CONTAINER ID', 'IMAGE', 'COMMAND', 'CREATED', 'STATUS', 'PORTS', 'NAMES'],
            ...list.map((c) => [
              c.id.slice(0, 12),
              c.from,
              asked(c),
              took(now - c.born) + ' ago',
              status(c),
              doors(c),
              c.name,
            ]),
          ]),
        )
      }
      case 'images': {
        const o = options(args, 'f|filter format', 'a|all q|quiet')
        const list = [...images]
          .filter(
            ([n]) => !o.rest[0] || n === full(o.rest[0]) || n.slice(0, n.lastIndexOf(':')) === o.rest[0],
          )
          .sort((a, b) => (a[0] < b[0] ? -1 : 1))
        if (o.on('q')) return ok([...new Set(list.map(([, i]) => i.id))].join('\n'))
        const used = (i: Image) => (boxes.some((c) => c.image.id === i.id) ? 'U' : '')
        return ok(
          table([
            ['IMAGE', 'ID', 'DISK USAGE', 'CONTENT SIZE', 'EXTRA'],
            ...list.map(([n, i]) => [
              n.startsWith('<none>') ? '<untagged>' : n,
              i.id,
              amount(disk(i)),
              amount(travel(i)),
              used(i),
            ]),
          ]),
        )
      }
      case 'history': {
        const i = imageOf(options(args, 'format', 'q no-trunc H|human').rest[0] ?? '')
        if (!i) throw new Refused(`Error response from daemon: No such image: ${full(args[0] ?? '')}`)
        const list = [...i.layers].reverse()
        const by = (t: string) => {
          const x = /^(COPY|RUN)/.test(t) ? t + ' # buildkit' : t.replace(/^(EXPOSE \d+)$/, '$1/tcp')
          return x.length > 45 ? x.slice(0, 44) + '…' : x
        }
        return ok(
          table([
            ['IMAGE', 'CREATED', 'CREATED BY', 'SIZE'],
            ...list.map((l, k) => [
              k ? '<missing>' : i.id,
              l.old ? '10 days ago' : took(now - i.created) + ' ago',
              by(l.by),
              amount(l.size),
            ]),
          ]),
        )
      }
      case 'pull': {
        const o = options(args, 'platform', 'q|quiet a')
        const text = pull(o.rest[0] ?? '', s)
        return ok(
          o.on('q')
            ? 'docker.io/library/' + full(o.rest[0])
            : text + (full(o.rest[0]).includes('/') ? '' : 'docker.io/library/') + full(o.rest[0]),
        )
      }
      case 'push': {
        const n = full(options(args, 'platform', 'q|quiet a').rest[0] ?? ''),
          i = images.get(n),
          [repo, tag] = [n.slice(0, n.lastIndexOf(':')), n.slice(n.lastIndexOf(':') + 1)]
        if (!i)
          throw new Refused(
            `The push refers to repository [${repo.includes('/') ? repo : 'docker.io/library/' + repo}]\nAn image does not exist locally with the tag: ${repo}`,
          )
        if (!repo.includes('/'))
          throw new Refused(
            `The push refers to repository [docker.io/library/${repo}]\npush access denied, repository does not exist or may require authorization: server message: insufficient_scope: authorization failed`,
          )
        const there = new Set(
          [...remote.values(), ...Object.values(catalog)].flatMap((x) => x.layers.map((l) => l.id)),
        )
        const list = i.layers.filter((l) => l.size)
        s.wait(500 + list.reduce((t, l) => t + (there.has(l.id) ? 0 : l.size * 0.3), 0) / 10e3)
        remote.set(n, i)
        return ok(
          `The push refers to repository [${/^[^/]*\./.test(repo) ? repo : 'docker.io/' + repo}]\n${list.map((l) => `${l.id}: ${there.has(l.id) ? 'Layer already exists' : 'Pushed'}\n`).join('')}${tag}: digest: sha256:${hash(i.id, 64)} size: 856`,
        )
      }
      case 'tag': {
        const i = imageOf(args[0] ?? '')
        if (!i) throw new Refused(`Error response from daemon: No such image: ${full(args[0] ?? '')}`)
        images.set(full(args[1]), i)
        return ok()
      }
      case 'rmi': {
        const o = options(args, '', 'f|force')
        let out = ''
        for (const a of o.rest) {
          const n = images.has(full(a)) ? full(a) : [...images].find(([, i]) => i.id.startsWith(a))?.[0]
          if (!n) throw new Refused(`Error response from daemon: No such image: ${full(a)}`)
          const i = images.get(n)!,
            others = [...images].filter(([m, x]) => m !== n && x.id === i.id).length,
            user = boxes.find((c) => c.image.id === i.id)
          if (user && !others && !o.on('f'))
            throw new Refused(
              `Error response from daemon: conflict: unable to delete ${n} (must be forced) - container ${user.id.slice(0, 12)} is using its referenced image ${i.id}`,
            )
          images.delete(n)
          out += `Untagged: ${n}\n${others ? '' : `Deleted: sha256:${hash(i.id, 64)}\n`}`
        }
        return ok(out)
      }
      case 'start':
        for (const a of options(args, '', 'a i').rest) {
          const c = must(a)
          if (c.state !== 'running') launch(c)
        }
        return ok(args.filter((a) => a[0] !== '-').join('\n'))
      case 'stop':
      case 'kill':
      case 'restart': {
        const names = options(args, 't|time|timeout s|signal', '').rest
        for (const a of names) {
          const c = must(a)
          if (verb === 'kill') {
            if (c.state !== 'running')
              throw new Refused(
                `Error response from daemon: cannot kill container: ${a}: container ${c.id} is not running`,
              )
            c.held = true
            c.box!.proc.over = { code: 137, at: now }
            step(now)
          } else halt(c, s)
          if (verb === 'restart') launch(c)
        }
        return ok(names.join('\n'))
      }
      case 'rm': {
        const o = options(args, '', 'f|force v|volumes'),
          gone: string[] = []
        for (const a of o.rest) {
          const c = find(a)
          if (!c) {
            if (o.on('f')) continue
            throw new Refused(`Error response from daemon: No such container: ${a}`)
          }
          if (c.state === 'running' && !o.on('f'))
            throw new Refused(
              `Error response from daemon: cannot remove container "${a}": container is running: stop the container before removing or force remove`,
            )
          remove(c)
          gone.push(a)
        }
        return ok(gone.join('\n'))
      }
      case 'logs': {
        const o = options(args, 'n|tail since', 'f|follow t|timestamps')
        const c = must(o.rest[0] ?? '')
        const list = says(c).slice(o.one('n') && o.one('n') !== 'all' ? -Number(o.one('n')) : 0)
        return split(
          o.on('t')
            ? list.map((l) => ({ ...l, text: new Date(l.at).toISOString() + ' ' + l.text }))
            : list,
        )
      }
      case 'exec': {
        const o = options(args, 'u|user w|workdir e|env', 'i|interactive t|tty d|detach', true)
        const [name, ...cmd] = o.rest,
          c = must(name ?? '')
        if (c.state !== 'running')
          throw new Refused(`Error response from daemon: container ${c.id} is not running`)
        if (!cmd.length) throw new Refused("docker: 'docker exec' requires at least 2 arguments")
        if (/^(\/bin\/)?(ba)?sh$/.test(cmd.join(' '))) {
          if (!s.stdin)
            throw new Refused(
              `There's no keyboard inside the box here. Put the command at the end instead: docker exec ${name} ls`,
            )
          cmd.push('-c', s.stdin)
        }
        const r = c.box!.exec(cmd, now)
        if (r.secs) s.wait(r.secs * 1000)
        return { out: r.out, err: r.err, code: r.code }
      }
      case 'inspect': {
        const o = options(args, 'f|format type', 's')
        const c = find(o.rest[0] ?? '')
        const i = c ? undefined : imageOf(o.rest[0] ?? '')
        if (!c && !i) throw new Refused(`error: no such object: ${o.rest[0]}`, 1)
        const all = c
          ? facts(c)
          : {
              Id: 'sha256:' + hash(i!.id, 64),
              Size: weight(i!),
              Config: {
                User: i!.user === 'root' ? '' : i!.user,
                Env: Object.entries(i!.env).map((e) => e.join('=')),
                Cmd: i!.cmd,
                WorkingDir: i!.dir,
              },
            }
        const f = o.one('f')
        if (!f) return ok(JSON.stringify([all], null, 4))
        return ok(
          f.replace(/\{\{\s*(?:json )?\.([\w.]*)\s*\}\}/g, (_, path: string) => {
            const v = path
              .split('.')
              .filter(Boolean)
              .reduce<unknown>((x, k) => (x as Record<string, unknown>)?.[k], all)
            return typeof v === 'object' ? JSON.stringify(v) : String(v ?? '<no value>')
          }),
        )
      }
      case 'stats': {
        const list = boxes.filter((c) => c.state === 'running')
        return ok(
          table([
            ['CONTAINER ID', 'NAME', 'CPU %', 'MEM USAGE / LIMIT', 'MEM %'],
            ...list.map((c) => {
              const m = c.box!.proc.memory,
                of = c.limit ?? 8192
              return [
                c.id.slice(0, 12),
                c.name,
                '0.10%',
                `${m}MiB / ${c.limit ? c.limit + 'MiB' : '8GiB'}`,
                ((m / of) * 100).toFixed(2) + '%',
              ]
            }),
          ]),
        )
      }
      case 'port':
        return ok(
          must(args[0])
            .ports.map((p) => `${p.inner}/tcp -> 0.0.0.0:${p.host}`)
            .join('\n'),
        )
      case 'top':
        return { ...must(args[0]).box!.exec(['ps'], now) }
      case 'cp': {
        const [a, b] = args,
          out = a?.includes(':')
        const [name, path] = (out ? a : (b ?? '')).split(':'),
          c = must(name)
        if (out) {
          const f = c.box?.read(path)
          if (!f)
            throw new Refused(
              `Error response from daemon: Could not find the file ${path} in container ${name}`,
            )
          const folder = b === '.' || b.endsWith('/')
          s.write(folder ? join(b === '.' ? s.cwd : join(s.cwd, b), path.split('/').at(-1)!) : b, f.text)
        } else c.box?.write(path.endsWith('/') ? path + a.split('/').at(-1) : path, s.text(a) ?? '')
        return ok(
          out
            ? `Successfully copied ${amount(2048)} to ${b}`
            : `Successfully copied ${amount(2048)} to ${b}`,
        )
      }
      case 'volume-ls': {
        const o = options(args, 'f|filter format', 'q|quiet')
        const v = o.one('f')?.replace('name=', '') ?? ''
        const list = [...volumes.keys()].filter((n) => n.includes(v)).sort()
        return ok(
          o.on('q')
            ? list.join('\n')
            : table([['DRIVER', 'VOLUME NAME'], ...list.map((n) => ['local', n])]),
        )
      }
      case 'volume-create': {
        const name = options(args, 'd|driver label opt', '').rest[0] ?? hash('vol' + ++count, 64)
        if (!volumes.has(name)) volumes.set(name, { store: store(), born: now })
        return ok(name)
      }
      case 'volume-rm':
        for (const n of options(args, '', 'f|force').rest) {
          if (!volumes.has(n)) throw new Refused(`Error response from daemon: get ${n}: no such volume`)
          const users = boxes.filter((c) => c.mounts.some((m) => m.from === n))
          if (users.length)
            throw new Refused(
              `Error response from daemon: remove ${n}: volume is in use - [${users.map((c) => c.id).join(', ')}]`,
            )
          volumes.delete(n)
        }
        return ok(args.filter((a) => a[0] !== '-').join('\n'))
      case 'volume-prune': {
        const out = [...volumes.keys()].filter(
          (n) =>
            !boxes.some((c) => c.mounts.some((m) => m.from === n)) &&
            (args.includes('-a') || args.includes('--all') || n.length === 64),
        )
        out.forEach((n) => volumes.delete(n))
        return ok(`Total reclaimed space: ${amount(out.length * 47e6)}`)
      }
      case 'volume-inspect':
        return volumes.has(args[0])
          ? ok(
              JSON.stringify(
                [
                  {
                    Driver: 'local',
                    Mountpoint: `/var/lib/docker/volumes/${args[0]}/_data`,
                    Name: args[0],
                    Scope: 'local',
                  },
                ],
                null,
                4,
              ),
            )
          : no(`Error response from daemon: get ${args[0]}: no such volume`)
      case 'network-ls':
        return ok(
          table(
            [
              ['NETWORK ID', 'NAME', 'DRIVER', 'SCOPE'],
              ...[...nets].map(([n, v]) => [v.id.slice(0, 12), n, 'bridge', 'local']),
              [hash('host'), 'host', 'host', 'local'],
              [hash('none'), 'none', 'null', 'local'],
            ].sort((a, b) => (a[1] === 'NAME' ? -1 : b[1] === 'NAME' ? 1 : a[1] < b[1] ? -1 : 1)),
          ),
        )
      case 'network-create': {
        const n = options(args, 'd|driver subnet', 'internal').rest[0]
        if (nets.has(n))
          throw new Refused(`Error response from daemon: network with name ${n} already exists`)
        nets.set(n, { id: hash('net' + n, 64), count: 1 })
        return ok(nets.get(n)!.id)
      }
      case 'network-rm':
        for (const n of args) {
          if (!nets.has(n))
            throw new Refused(`Error response from daemon: network ${n} not found\nexit status 1`)
          const user = boxes.find((c) => c.state === 'running' && c.nets.some((x) => x.name === n))
          if (user)
            throw new Refused(
              `Error response from daemon: error while removing network: network ${n} has active endpoints (name:"${user.name}" id:"${user.id.slice(0, 12)}")\nexit status 1`,
            )
          nets.delete(n)
        }
        return ok(args.join('\n'))
      case 'network-connect': {
        const o = options(args, 'alias ip', ''),
          [n, name] = o.rest,
          c = must(name),
          w = nets.get(n)
        if (!w) throw new Refused(`Error response from daemon: network ${n} not found`)
        c.nets.push({
          name: n,
          ip: `172.${17 + [...nets.keys()].indexOf(n)}.0.${++w.count}`,
          also: o.all('alias'),
        })
        return ok()
      }
      case 'network-disconnect': {
        const c = must(args[1])
        c.nets = c.nets.filter((n) => n.name !== args[0])
        return ok()
      }
      case 'network-inspect': {
        const n = args.find((a) => nets.has(a))
        if (!n) throw new Refused(`Error response from daemon: network ${args[0]} not found`)
        const inside = boxes.filter((c) => c.state === 'running' && c.nets.some((x) => x.name === n))
        return ok(
          JSON.stringify(
            [
              {
                Name: n,
                Driver: 'bridge',
                Containers: Object.fromEntries(
                  inside.map((c) => [
                    c.id.slice(0, 12),
                    { Name: c.name, IPv4Address: c.nets.find((x) => x.name === n)!.ip + '/16' },
                  ]),
                ),
              },
            ],
            null,
            4,
          ),
        )
      }
      case 'df': {
        const all = [...new Map([...images.values()].map((i) => [i.id, i])).values()],
          on = all.filter((i) => boxes.some((c) => c.image.id === i.id)),
          sum = (l: Image[]) => {
            const layers = new Map(l.flatMap((i) => i.layers.map((x) => [x.id, x.size] as const)))
            return [...layers.values()].reduce((a, b) => a + b, 0)
          }
        const total = sum(all),
          spare = total - sum(on),
          cached = [...cache]
            .filter(([k]) => !k.startsWith('pulled'))
            .reduce((t, [, l]) => t + l.size, 0)
        return ok(
          table([
            ['TYPE', 'TOTAL', 'ACTIVE', 'SIZE', 'RECLAIMABLE'],
            [
              'Images',
              String(all.length),
              String(on.length),
              amount(total),
              `${amount(spare)} (${total ? Math.round((spare / total) * 100) : 0}%)`,
            ],
            [
              'Containers',
              String(boxes.length),
              String(boxes.filter((c) => c.state === 'running').length),
              amount(boxes.length * 4096),
              amount(boxes.filter((c) => c.state !== 'running').length * 4096),
            ],
            [
              'Local Volumes',
              String(volumes.size),
              String(
                [...volumes.keys()].filter((v) => boxes.some((c) => c.mounts.some((m) => m.from === v)))
                  .length,
              ),
              amount(
                [...volumes.values()].reduce(
                  (t, v) => t + v.store.list().reduce((x, [, f]) => x + f.size, 0),
                  0,
                ),
              ),
              '0B',
            ],
            ['Build Cache', String(cache.size), '0', amount(cached), amount(cached)],
          ]),
        )
      }
      case 'prune-containers':
      case 'prune-images':
      case 'prune-cache':
      case 'prune': {
        let freed = 0
        if (verb === 'prune-containers' || verb === 'prune')
          for (const c of boxes.filter((c) => c.state !== 'running')) remove(c)
        if (verb === 'prune-images' || verb === 'prune')
          for (const [n, i] of [...images])
            if (
              !boxes.some((c) => c.image.id === i.id) &&
              (n.startsWith('<none>') || args.some((a) => a === '-a' || a === '--all' || a === '-af'))
            ) {
              images.delete(n)
              freed += weight(i)
            }
        if (verb === 'prune-cache' || verb === 'prune') {
          for (const l of cache.values()) freed += l.old ? 0 : l.size
          cache.clear()
        }
        return ok(`Total reclaimed space: ${amount(freed)}`)
      }
      case 'login':
        return ok('Login Succeeded')
      case 'version':
        return ok(
          'Client: Docker Engine - Community\n Version:           29.10.1\n API version:       1.55',
        )
      case 'wait': {
        const c = must(args[0])
        for (let i = 0; i < 600 && c.state === 'running'; i++) s.wait(1000)
        return ok(String(c.code))
      }
      case 'rename':
        must(args[0]).name = args[1]
        return ok()
    }
    throw new Refused(`docker ${verb} isn't part of this practice shell.`)
  }
  const api = {
    images,
    boxes,
    volumes,
    nets,
    remote,
    make,
    launch,
    halt,
    remove,
    start,
    imageOf,
    pull,
    build: make_,
    status,
    doors,
    asked,
    says,
    now: () => now,
  }
  const plug = (clock: () => number): Tools => ({
    names: ['docker'],
    run(_, args, s) {
      tick(clock())
      try {
        const r = docker(args, s)
        return r
      } catch (e) {
        if (!(e instanceof Refused)) throw e
        return no(e.message, e.code, e.out)
      }
    },
    setup(what, rest, s) {
      // @docker local: whatever @image lists is on this computer already, so nothing has to be fetched
      if (what === 'docker') {
        near = rest[0] === 'local'
        return true
      }
      // @image bees/web:1 server.js puts a small program into an image that can be pulled
      if (what === 'image') {
        const code = s.text(rest[1])
        if (code === undefined) throw Error(`@image ${rest[0]}: put ${rest[1]} above this line`)
        const made = box(rest[0], code, rest[2])
        remote.set(full(rest[0]), made)
        if (near) images.set(full(rest[0]), made)
        return true
      }
      return false
    },
    tick,
    fetch,
  })
  return { ...api, plug, seen, tick, fetch, find }
}
export type Api = {
  images: Map<string, Image>
  boxes: Container[]
  volumes: Map<string, { store: Store; born: number }>
  nets: Map<string, { id: string; count: number }>
  make: (o: Order, s: Hands) => Container
  launch: (c: Container) => void
  halt: (c: Container, s: Hands) => void
  remove: (c: Container) => void
  imageOf: (s: string) => Image | undefined
  pull: (name: string, s: Hands, quiet?: boolean) => string
  build: (
    s: Hands,
    o: { dir: string; file?: string; tags: string[]; args?: Record<string, string>; target?: string },
  ) => Result
  status: (c: Container) => string
  doors: (c: Container) => string
  asked: (c: Container) => string
  says: (c: Container) => { at: number; text: string; bad?: boolean }[]
  now: () => number
}
// An image with one small program: node:24-alpine and server.js
export const box = (name: string, code: string, tag = ''): Image => {
  const from = catalog['node:24-alpine'],
    port = +(code.match(/listen\((\d+)/)?.[1] ?? 0)
  return {
    ...from,
    id: hash(name + code + tag),
    env: { ...from.env },
    layers: [
      ...from.layers,
      { id: hash(name + 'dir'), by: 'WORKDIR /app', size: 8190, files: new Map(), secs: 0 },
      {
        id: hash(name + code),
        by: 'COPY . .',
        size: 20500,
        files: new Map([['/app/server.js', file(code)]]),
        secs: 0,
      },
    ],
    dir: '/app',
    cmd: ['node', 'server.js'],
    ports: port ? [port] : [],
    packed: from.packed + 5000,
  }
}
