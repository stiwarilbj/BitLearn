import { program, type Proc, type Said } from './program.ts'
import {
  file,
  join,
  merged,
  packages,
  type File,
  type Files,
  type Image,
  type Sandbox,
} from './images.ts'
import { session, type Plug } from '../shell.ts'

// A running container: the files of its image, a thin layer for its own changes, the folders that were
// mounted, and one program. Docker and the cluster both use it.
export type Store = {
  get: (p: string) => File | undefined
  set: (p: string, f: File) => void
  drop: (p: string) => void
  list: () => [string, File][]
}
export const store = (files = new Map<string, File>()): Store => ({
  get: (p) => files.get(p),
  set: (p, f) => void files.set(p, f),
  drop: (p) => void files.delete(p),
  list: () => [...files],
})
export type Mount = {
  at: string
  from: string
  kind: 'volume' | 'bind' | 'config' | 'temp'
  store: Store
  ro?: boolean
  single?: boolean
}
export type Answer = { status: number; body: string; ms?: number }
export type Net = {
  fetch: (url: string) => Answer | undefined
  reach: (host: string, port: number) => 'ok' | 'closed' | 'unknown'
  look: (host: string) => string | undefined
}
export type Wish = {
  image: Image
  host: string
  cmd?: string[]
  entry?: string[]
  env?: Record<string, string>
  user?: string
  mounts?: Mount[]
  // Megabytes before the container is stopped
  limit?: number
  locked?: boolean
  net: (box: Box) => Net
}
export type Box = {
  host: string
  image: Image
  cmd: string[]
  env: Record<string, string>
  user: string
  own: Files
  mounts: Mount[]
  proc: Proc & { deaf?: boolean; asked?: number }
  born: number
  exec: (cmd: string[], now: number) => { out: string; err: string; code: number; secs: number }
  read: (p: string) => File | undefined
  write: (p: string, text: string, more?: boolean) => boolean
  files: () => Map<string, File>
  ask: (port: number, path: string) => Answer
}
export class StartError extends Error {}

const quiet = (over?: Proc['over'], log: Said[] = []): Proc & { deaf?: boolean } => ({
  log,
  ports: new Set(),
  over,
  memory: 1,
  cost: 1,
  tick() {},
  ask: () => ({ status: 0, body: '', ms: 0 }),
  stop(at) {
    this.over ??= { code: 0, at }
    this.ports.clear()
  },
})
// Tools that only some images have
const special = 'node npm psql pg_isready redis-cli curl git python3 nginx bash'.split(' ')
const two = (n: number) => String(n).padStart(2, '0')
export const stamp = (ms: number) => {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())}`
}

// Programs that a small Linux has while an image is built: package managers above all
export const builder: Sandbox = (files, script, o) => {
  let secs = 0.3,
    extra = 0
  const tools: string[] = [],
    big = new Map<string, File>()
  const has = (t: string) => o.image.tools.has(t) || tools.includes(t)
  const plug: Plug = () => ({
    names: [
      'npm',
      'node',
      'apk',
      'apt-get',
      'npx',
      'vite',
      'tsc',
      'adduser',
      'addgroup',
      'useradd',
      'curl',
      'git',
      'pip',
    ],
    run(name, args, s) {
      const words = args.filter((a) => a[0] !== '-')
      const none = { out: '', err: `${name}: command not found\n`, code: 127 }
      if (/^(adduser|addgroup|useradd)$/.test(name)) return { out: '', err: '', code: 0 }
      if (name === 'apk' || name === 'apt-get') {
        if (!has(name)) return none
        const list = words.slice(1)
        for (const p of list) {
          const mb =
            { git: 12, curl: 5, python3: 45, make: 0.5, 'g++': 210, 'build-essential': 290, vim: 28 }[
              p
            ] ?? 6
          big.set('/usr/lib/' + p, file('', mb * 1e6))
          secs += 0.5 + mb / 20
          tools.push(p)
        }
        if (words[0] === 'update' || (name === 'apk' && !args.includes('--no-cache'))) {
          big.set(
            name === 'apk' ? '/var/cache/apk/index' : '/var/lib/apt/lists/index',
            file('', name === 'apk' ? 2.4e6 : 19.8e6),
          )
          secs += 2
        }
        return { out: list.length ? `Installing ${list.join(', ')}\n` : '', err: '', code: 0 }
      }
      const at = (p: string) => files.get(join(s.cwd, p))?.text ?? s.text(join(s.cwd, p))
      const modules = join(s.cwd, 'node_modules')
      const there = (p: string) => files.has(modules + '/' + p) || big.has(modules + '/' + p)
      if (name === 'vite' || name === 'tsc' || name === 'npx') {
        const real = name === 'npx' ? words[0] : name,
          pack = real === 'tsc' ? 'typescript' : real
        if (!there(pack)) return { out: '', err: `sh: ${real}: not found\n`, code: 127 }
        const sources = [...files].filter(([p]) => p.startsWith(join(s.cwd, 'src') + '/'))
        for (const [p, f] of sources)
          s.write(join(s.cwd, 'dist') + p.slice(join(s.cwd, 'src').length), f.text)
        secs += 6
        return { out: `built ${sources.length} files in 6.0s\n`, err: '', code: 0 }
      }
      if (name === 'node' && has('node')) {
        if (words[0] === undefined) return { out: 'v24.24.0\n', err: '', code: 0 }
        return { out: '', err: '', code: 0 }
      }
      if (name !== 'npm' || !has('npm')) return none
      const text = at('package.json')
      if (text === undefined)
        return {
          out: '',
          err: `npm error code ENOENT\nnpm error path ${join(s.cwd, 'package.json')}\nnpm error enoent Could not read package.json\n`,
          code: 254,
        }
      let pack: {
        dependencies?: Record<string, string>
        devDependencies?: Record<string, string>
        scripts?: Record<string, string>
      }
      try {
        pack = JSON.parse(text)
      } catch {
        return {
          out: '',
          err: 'npm error code EJSONPARSE\nnpm error JSON.parse Failed to parse package.json\n',
          code: 1,
        }
      }
      if (words[0] === 'ci' && at('package-lock.json') === undefined)
        return {
          out: '',
          err: 'npm error code EUSAGE\nnpm error The `npm ci` command can only install with an existing package-lock.json\n',
          code: 1,
        }
      if (words[0] === 'install' || words[0] === 'ci' || words[0] === 'i') {
        const only = args.some((a) => /^--(omit=dev|production)/.test(a))
        const list = { ...pack.dependencies, ...(only ? {} : pack.devDependencies) }
        for (const p of Object.keys(list)) {
          const mb = packages[p] ?? 3
          big.set(modules + '/' + p, file('', mb * 1e6))
          secs += 0.4 + mb / 8
        }
        const n = Object.keys(list).length
        return {
          out: `added ${n} package${n === 1 ? '' : 's'} in ${Math.max(1, Math.round(secs))}s\n`,
          err: '',
          code: 0,
        }
      }
      if (words[0] === 'run' || words[0] === 'test') {
        const key = words[0] === 'test' ? 'test' : words[1],
          line = pack.scripts?.[key]
        if (!line) return { out: '', err: `npm error Missing script: "${key}"\n`, code: 1 }
        return s.shell(line)
      }
      return { out: '', err: '', code: 0 }
    },
  })
  const sh = session('', plug, { user: o.user, dir: o.dir, env: o.env, host: 'buildkitsandbox' })
  if (o.user !== 'root') for (const [p, f] of files) if (!f.owner) f.owner = 'root'
  for (const [p, f] of files) sh.put(p, f)
  const from = new Map(sh.dump().map(([p, f]) => [p, f.text + f.size]))
  const start = sh.clock()
  const events = sh.run(script, false)
  secs += (sh.clock() - start) / 1000
  const changed: Files = new Map()
  const now = new Map(sh.dump())
  for (const [p, f] of now)
    if (from.get(p) !== f.text + f.size) {
      changed.set(p, f)
      extra += f.size
    }
  for (const p of from.keys()) if (!now.has(p)) changed.set(p, null)
  // What was installed and removed in the same line never reaches the layer.
  for (const [p, f] of big) {
    if (
      /rm -r?f?r? .*(\/var\/lib\/apt\/lists|\/var\/cache\/apk)/.test(script) &&
      /^\/var\/(lib\/apt|cache\/apk)/.test(p)
    )
      continue
    changed.set(p, f)
    extra += f.size
  }
  const out = events
    .map((e) => e.out ?? e.error?.text ?? '')
    .filter(Boolean)
    .join('\n')
  return {
    changed,
    out: dialect(out, o.image, '/bin/sh'),
    code: sh.code(),
    secs,
    size: extra + 4096,
    tools,
  }
}
// The small shells of small images have their own words for the same mistakes.
const dialect = (s: string, i: Image, sh = 'sh') =>
  i.tools.has('bash')
    ? s.replace(/^(?:bash: )?(\S+): command not found$/gm, `${sh}: 1: $1: not found`)
    : s
        .replace(/^(?:bash: )?(\S+): command not found$/gm, `${sh}: line 0: $1: not found`)
        .replace(
          /^(\/\S+): (Permission denied|Is a directory|No such file or directory)$/gm,
          `${sh}: line 0: can't create $1: $2`,
        )
        .replace(
          /^cat: (\S+): No such file or directory$/gm,
          "cat: can't open '$1': No such file or directory",
        )
        .replace(
          /^mkdir: cannot create directory ‘?'?([^’':]+)[’']?: (.*)$/gm,
          "mkdir: can't create directory '$1': $2",
        )

export function open(w: Wish, now: number): Box {
  const image = w.image,
    base = merged(image.layers),
    own: Files = new Map(),
    mounts = [...(w.mounts ?? [])].sort((a, b) => b.at.length - a.at.length)
  const env: Record<string, string> = {
    PATH: '/usr/local/bin:/usr/bin:/bin',
    HOSTNAME: w.host,
    ...image.env,
    ...w.env,
  }
  const user = w.user ?? image.user
  const mountOf = (p: string) =>
    mounts.find((m) => p === m.at || p.startsWith(m.at.replace(/\/$/, '') + '/'))
  const inner = (m: Mount, p: string) => (m.single ? '' : p.slice(m.at.replace(/\/$/, '').length + 1))
  const read = (p: string): File | undefined => {
    const m = mountOf(p)
    if (m) return m.store.get(inner(m, p))
    return own.has(p) ? (own.get(p) ?? undefined) : base.get(p)
  }
  const may = (p: string) => {
    const m = mountOf(p)
    if (m) return !m.ro
    if (w.locked) return false
    if (user === 'root' || p.startsWith('/tmp/')) return true
    const there = read(p)
    if (there) return there.owner === user
    // A new file needs a folder that belongs to this user.
    const dir = p.slice(0, p.lastIndexOf('/'))
    return [...base].some(([q, f]) => q.startsWith(dir + '/') && f.owner === user)
  }
  const write = (p: string, text: string, more = false) => {
    if (!may(p)) return false
    const f = file((more ? (read(p)?.text ?? '') : '') + text)
    f.owner = user
    const m = mountOf(p)
    if (m) m.store.set(inner(m, p), f)
    else own.set(p, f)
    return true
  }
  const files = () => {
    const all = new Map(base)
    for (const [p, f] of own)
      if (f) all.set(p, f)
      else all.delete(p)
    for (const m of mounts) {
      for (const p of all.keys()) if (p.startsWith(m.at + '/')) all.delete(p)
      if (!m.single) all.set(m.at + '/', file(''))
      for (const [p, f] of m.store.list()) all.set(m.single ? m.at : join(m.at, p), f)
    }
    return all
  }
  const box = { host: w.host, image, env, user, own, mounts, read, write, files, born: now } as Box
  const net = w.net(box)
  const outside = {
    env,
    host: w.host,
    read: (p: string) => read(join(image.dir, p))?.text,
    write: (p: string, t: string, more: boolean) => write(join(image.dir, p), t, more),
    fetch: net.fetch,
    reach: net.reach,
  }
  // Tools that need the network, or that belong to one image
  const plug: Plug = () => ({
    names: [
      'wget',
      'curl',
      'nslookup',
      'node',
      'npm',
      'pg_isready',
      'psql',
      'redis-cli',
      'whoami',
      'id',
      'hostname',
      'ps',
    ],
    run(name, args, s) {
      const words = args.filter(
          (a, i) => a[0] !== '-' && !/^-(O|T|U|h|p|H|m|o|w|X|d)$/.test(args[i - 1] ?? ''),
        ),
        no = { out: '', err: `${name}: command not found\n`, code: 127 }
      if (name === 'hostname') return { out: w.host + '\n', err: '', code: 0 }
      // Numbers get a name only if the image has a user with that number.
      const people: Record<string, string> = {
          root: '0',
          ...(image.env.NODE_VERSION ? { node: '1000' } : {}),
        },
        called = /^\d+$/.test(user) ? Object.keys(people).find((k) => people[k] === user) : user,
        uid = people[user] ?? (/^\d+$/.test(user) ? user : '100')
      if (name === 'whoami')
        return called
          ? { out: called + '\n', err: '', code: 0 }
          : { out: '', err: `whoami: unknown uid ${uid}\n`, code: 1 }
      if (name === 'id') {
        const tag = called ? `(${called})` : ''
        return { out: `uid=${uid}${tag} gid=${called ? uid + tag : '0(root)'}\n`, err: '', code: 0 }
      }
      if (name === 'ps')
        return {
          out: `PID   USER     TIME  COMMAND\n    1 ${user.padEnd(8)}  0:00 ${box.cmd.join(' ')}\n`,
          err: '',
          code: 0,
        }
      if (name === 'nslookup') {
        const ip = net.look(words[0])
        return ip
          ? { out: `Name:    ${words[0]}\nAddress: ${ip}\n`, err: '', code: 0 }
          : { out: '', err: `** server can't find ${words[0]}: NXDOMAIN\n`, code: 1 }
      }
      if (!image.tools.has(name) && !(name === 'curl' && image.tools.has('curl'))) return no
      if (name === 'pg_isready' || name === 'redis-cli') {
        const up = box.proc.ports.has(name === 'redis-cli' ? 6379 : 5432)
        if (name === 'redis-cli')
          return up
            ? { out: 'PONG\n', err: '', code: 0 }
            : {
                out: '',
                err: 'Could not connect to Redis at 127.0.0.1:6379: Connection refused\n',
                code: 1,
              }
        return {
          out: `/var/run/postgresql:5432 - ${up ? 'accepting connections' : 'no response'}\n`,
          err: '',
          code: up ? 0 : 2,
        }
      }
      if (name === 'node') {
        const p = program(
          join(image.dir, words[0]),
          read(join(s.cwd, words[0]))?.text ?? 'throw Error("no file")',
          outside,
          now,
        )
        p.tick(now + 60000)
        const text = (bad: boolean) =>
          p.log
            .filter((l) => !!l.bad === bad)
            .map((l) => l.text + '\n')
            .join('')
        return { out: text(false), err: text(true), code: p.over?.code ?? 0 }
      }
      const url = words[0]?.includes('://') ? words[0] : 'http://' + words[0],
        host = url.replace(/^https?:\/\//, '').split('/')[0],
        r = net.fetch(url)
      if (!r)
        return name === 'wget'
          ? { out: '', err: `wget: bad address '${host}'\n`, code: 1 }
          : { out: '', err: `curl: (6) Could not resolve host: ${host.split(':')[0]}\n`, code: 6 }
      if (!r.status) {
        const late = r.body === 'timeout'
        return name === 'wget'
          ? {
              out: '',
              err: late
                ? 'wget: download timed out\n'
                : `wget: can't connect to remote host (${net.look(host.split(':')[0]) ?? host.split(':')[0]}): Connection refused\n`,
              code: 1,
            }
          : {
              out: '',
              err: late
                ? 'curl: (28) Connection timed out\n'
                : `curl: (7) Failed to connect to ${host.split(':')[0]} port ${host.split(':')[1] ?? 80}: Connection refused\n`,
              code: late ? 28 : 7,
            }
      }
      if (r.status >= 400 && name === 'wget')
        return {
          out: '',
          err: `wget: server returned error: HTTP/1.1 ${r.status} ${{ 404: 'Not Found', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable' }[r.status] ?? ''}\n`,
          code: 1,
        }
      return { out: r.body.replace(/\n?$/, '\n'), err: '', code: 0 }
    },
  })
  // One command, or a short script, in a shell that sees the files of this container
  const shell = (script: string | string[], at: number) => {
    const sh = session('', plug, { user, dir: image.dir, env, host: w.host })
    for (const [p, f] of files()) sh.put(p, f)
    const was = new Map(sh.dump().map(([p, f]) => [p, f.text]))
    const from = sh.clock()
    let full = false
    const attempt = <T>(f: () => T, or: T): T => {
      try {
        return f()
      } catch (e) {
        // A text that doubles until nothing fits any more
        if (!(e instanceof RangeError)) throw e
        full = true
        return or
      }
    }
    const said = attempt(
      () =>
        Array.isArray(script)
          ? sh.call(script)
          : sh
              .run(script, false)
              .map((e) => ({
                text: e.out ?? e.error?.text.replace('Shell: ', '') ?? '',
                bad: !!e.error || e.tone === 'bad',
              })),
      [],
    )
    const after = new Map(sh.dump())
    let denied = ''
    for (const [p, f] of after)
      if (was.get(p) !== f.text && !p.endsWith('/')) {
        if (!write(p, f.text)) denied = p
      }
    for (const p of was.keys())
      if (!after.has(p)) {
        const m = mountOf(p)
        if (m) m.store.drop(inner(m, p))
        else own.set(p, null)
      }
    if (denied)
      said.push({
        text: `sh: line 0: can't create ${denied}: ${w.locked ? 'Read-only file system' : 'Permission denied'}`,
        bad: true,
      })
    return {
      said: said.map((s) => ({ ...s, text: dialect(s.text, image), at: at + sh.clock() - from })),
      code: full ? 137 : denied ? 1 : sh.code(),
      oom: full,
      ms: sh.clock() - from,
    }
  }
  box.exec = (cmd, at) => {
    const [first, ...rest] = cmd
    const lacks = image.tools.has('sh')
      ? special.includes(first) && !image.tools.has(first)
      : !image.tools.has(first)
    if (lacks)
      return {
        out: '',
        err: `OCI runtime exec failed: exec failed: unable to start container process: exec: "${first}": executable file not found in $PATH\n`,
        code: 127,
        secs: 0,
      }
    const script = /^(\/bin\/)?(ba)?sh$/.test(first) && rest[0] === '-c' ? rest[1] : cmd
    const r = shell(script, at)
    const text = (bad: boolean) =>
      r.said
        .filter((s) => !!s.bad === bad && s.text)
        .map((s) => s.text + '\n')
        .join('')
    return { out: text(false), err: text(true), code: r.code, secs: r.ms / 1000 }
  }
  const boot = (cmd: string[], depth = 0): Proc & { deaf?: boolean } => {
    const [first, ...rest] = cmd,
      tool = first?.split('/').at(-1) ?? ''
    if (!first) throw new StartError('no command specified')
    if (/^(ba)?sh$/.test(tool) && image.tools.has('sh')) {
      if (rest[0] !== '-c' && !rest.length) return quiet({ code: 0, at: now })
      const text = rest[0] === '-c' ? rest[1] : (read(join(image.dir, rest[0]))?.text ?? '')
      const loop = text.match(/^\s*while (?:(?:true|:)|sleep ([\d.]+)); do\s*([^]*?);?\s*done\s*$/)
      if (loop) {
        const [, first, body] = loop,
          pause = +(first ?? body.match(/sleep ([\d.]+)/)?.[1] ?? 1) * 1000,
          rest = body.replace(/(^|;)\s*sleep [\d.]+\s*;?/, '$1')
        let due = now + (first ? pause : 0)
        const p = quiet()
        p.deaf = true
        p.tick = (to) => {
          for (let i = 0; due <= to && i < 500 && !p.over; i++, due += pause)
            p.log.push(...shell(rest, due).said.map((s) => ({ ...s, at: due })))
        }
        p.tick(now)
        return p
      }
      if (!/[;|&\n><$]/.test(text) && depth < 3)
        return boot(
          text
            .trim()
            .split(/\s+/)
            .map((x) => x.replace(/^(["'])(.*)\1$/, '$2')),
          depth + 1,
        )
      // The last part may keep running: echo ready; sleep 60
      const cut = text.match(
        /^([^]*?)(?:;|&&|\n)\s*(?:exec )?((?:sleep|node|tail -f|nginx|postgres)\b[^;&|\n]*)\s*$/,
      )
      if (cut && depth < 3) {
        const before = shell(cut[1], now)
        if (before.code && /&&\s*\S+[^&]*$/.test(text))
          return quiet({ code: before.code, at: now + before.ms }, before.said)
        const p = boot(cut[2].trim().split(/\s+/), depth + 1)
        p.log.unshift(...before.said)
        return p
      }
      const r = shell(text, now)
      return later(r)
    }
    if (tool === 'sleep' || (tool === 'tail' && rest[0] === '-f')) {
      const p = quiet()
      const until =
        tool === 'sleep' && rest[0] !== 'infinity' ? now + parseFloat(rest[0]) * 1000 : Infinity
      p.deaf = true
      p.tick = (to) => {
        if (to >= until) p.over ??= { code: 0, at: until }
      }
      return p
    }
    if (tool === 'npm' && image.tools.has('npm') && /^(start|run)$/.test(rest[0])) {
      const line = JSON.parse(read(join(image.dir, 'package.json'))?.text ?? '{}').scripts?.[
        rest[0] === 'run' ? rest[1] : 'start'
      ]
      if (!line)
        return quiet({ code: 1, at: now }, [
          { at: now, text: `npm error Missing script: "${rest[1] ?? 'start'}"`, bad: true },
        ])
      return boot(['sh', '-c', line], depth + 1)
    }
    if (tool === 'node' && image.tools.has('node')) {
      if (!rest.length) return quiet({ code: 0, at: now })
      const path = join(image.dir, rest.find((x) => x[0] !== '-') ?? ''),
        text = read(path)?.text
      if (text === undefined)
        return quiet({ code: 1, at: now }, [
          { at: now, text: `Error: Cannot find module '${path}'`, bad: true },
        ])
      return program(path, text, outside, now, w.limit)
    }
    if (tool === 'nginx' && image.tools.has('nginx')) return nginx()
    if (tool === 'postgres' && image.tools.has('postgres')) return server(5432, 60, postgres())
    if (tool === 'redis-server' && image.tools.has('redis-server'))
      return server(6379, 10, [[0, 'Ready to accept connections tcp']])
    if (tool === 'hey') {
      const p = quiet()
      return Object.assign(p, {
        load: { rate: +(rest[rest.indexOf('-q') + 1] ?? 50), url: rest.at(-1) ?? '' },
      })
    }
    if (!image.tools.has('sh') || shell(['which', tool], now).code)
      if (
        !own.has(first) &&
        !read(first) &&
        !/^(echo|printf|test|true|false|export|pwd|cd|whoami|hostname|wget|curl|nslookup|ps|pg_isready|env|id)$/.test(
          tool,
        )
      )
        if (image.env.NODE_VERSION && !image.entry.length && !w.entry && depth < 3)
          return boot(['node', ...cmd], depth + 1)
        else throw new StartError(`exec: "${first}": executable file not found in $PATH`)
    return later(shell(cmd, now))
  }
  // A script that ran at once, but whose end lies in the future because it slept
  const later = (r: {
    said: Said[]
    code: number
    ms: number
    oom?: boolean
  }): Proc & { deaf?: boolean } => {
    const p = quiet(undefined, r.ms ? [] : r.said)
    p.deaf = r.ms > 0
    p.tick = (to) => {
      if (p.over || to < now + r.ms) return
      if (r.ms) p.log.push(...r.said)
      p.over = { code: r.code, at: now + r.ms, oom: r.oom }
    }
    p.tick(now)
    return p
  }
  const server = (port: number, memory: number, lines: [number, string, boolean?][]) => {
    const p = quiet(),
      left = [...lines]
    p.memory = memory
    p.tick = (to) => {
      while (!p.over && left.length && now + left[0][0] * 1000 <= to) {
        const [secs, text, bad] = left.shift()!
        p.log.push({ at: now + secs * 1000, text, bad })
        if (bad) p.over = { code: 1, at: now + secs * 1000 }
        else if (!left.length) p.ports.add(port)
      }
      if (w.limit && memory > w.limit) p.over ??= { code: 137, at: to, oom: true }
    }
    p.tick(now)
    return p
  }
  const postgres = (): [number, string, boolean?][] => {
    const dir = env.PGDATA ?? '/var/lib/postgresql/18/docker',
      old = read(dir + '/PG_VERSION')
    if (!old && !env.POSTGRES_PASSWORD && env.POSTGRES_HOST_AUTH_METHOD !== 'trust')
      return [
        [
          0,
          'Error: Database is uninitialized and superuser password is not specified.\n       You must specify POSTGRES_PASSWORD to a non-empty value for the\n       superuser. For example, "-e POSTGRES_PASSWORD=password" on "docker run".',
          true,
        ],
      ]
    if (old)
      return [
        [0, 'PostgreSQL Database directory appears to contain a database; Skipping initialization'],
        [1, 'LOG:  database system is ready to accept connections'],
      ]
    write(dir + '/PG_VERSION', '18\n')
    own.get(dir + '/PG_VERSION')
    return [
      [0, 'The files belonging to this database system will be owned by user "postgres".'],
      [3, 'PostgreSQL init process complete; ready for start up.'],
      [4, 'LOG:  database system is ready to accept connections'],
    ]
  }
  // Serves files, and passes on what its settings name: location /api { proxy_pass http://api:3000; }
  const nginx = () => {
    const conf = read('/etc/nginx/conf.d/default.conf')?.text ?? '',
      port = +(conf.match(/listen\s+(\d+)/)?.[1] ?? 80),
      root = conf.match(/root\s+([^;\s]+)/)?.[1] ?? '/usr/share/nginx/html'
    const ways = [...conf.matchAll(/location\s+(\S+)\s*\{[^}]*?proxy_pass\s+([^;\s]+)/g)].map((m) => [
      m[1],
      m[2].replace(/\/$/, ''),
    ])
    const p = server(port, 8, [[0, '/docker-entrypoint.sh: Configuration complete; ready for start up']])
    p.cost = 1
    let last = now
    const tick = p.tick
    p.tick = (to) => {
      last = to
      tick(to)
    }
    p.ask = (path) => {
      const say = (status: number, body: string) => {
        p.log.push({ at: last, text: `"GET ${path} HTTP/1.1" ${status} ${body.length}` })
        return { status, body, ms: 1 }
      }
      const way = ways.filter(([w]) => path.startsWith(w)).sort((a, b) => b[0].length - a[0].length)[0]
      if (way) {
        const r = net.fetch(way[1] + path)
        return !r?.status ? say(502, '<h1>502 Bad Gateway</h1>') : say(r.status, r.body)
      }
      const f = read(root + (path.endsWith('/') ? path + 'index.html' : path))
      return f ? say(200, f.text.trim()) : say(404, '<h1>404 Not Found</h1>')
    }
    return p
  }
  box.cmd = [...(w.entry ?? image.entry), ...(w.cmd ?? (w.entry ? [] : image.cmd))]
  box.ask = (port, path) =>
    box.proc.over || !box.proc.ports.has(port) ? { status: 0, body: '' } : box.proc.ask(path)
  // Until the program is up, nobody answers.
  box.proc = quiet()
  box.proc = boot(box.cmd)
  return box
}
