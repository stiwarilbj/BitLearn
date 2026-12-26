import type { Hands, Result } from '../shell.ts'
import { command, join, known, type Check } from './images.ts'
import {
  megabytes,
  no,
  ok,
  options,
  Refused,
  seconds,
  table,
  took,
  type Api,
  type Container,
} from './docker.ts'
import { parseYaml, YamlError, type Dict, type Yaml } from './yaml.ts'

// `docker compose`: one file for several containers, their network and their volumes.
export type Service = {
  name: string
  image: string
  build?: { dir: string; file?: string; target?: string; args?: Record<string, string> }
  ports: string[]
  volumes: string[]
  env: Record<string, string>
  needs: {
    name: string
    when: 'service_started' | 'service_healthy' | 'service_completed_successfully'
  }[]
  cmd?: string[]
  entry?: string[]
  check?: Check
  restart?: string
  limit?: number
  user?: string
  copies: number
  title?: string
  networks: string[]
  locked?: boolean
}
export type Plan = { name: string; services: Service[]; volumes: string[]; networks: string[] }
const allowed: Record<string, string> = {
  '': 'name services volumes networks configs secrets version x-common',
  service:
    'image build ports volumes environment env_file depends_on command entrypoint healthcheck restart networks user container_name deploy mem_limit cpus read_only expose labels profiles scale working_dir init secrets configs develop hostname stop_grace_period tmpfs pull_policy extends',
  healthcheck: 'test interval timeout retries start_period start_interval disable',
}
// Keys that the real Compose has and this one doesn't
const elsewhere =
  'annotations cap_add cap_drop cgroup cgroup_parent cpu_shares cpuset device_cgroup_rules devices dns dns_opt dns_search domainname external_links extra_hosts gpus group_add ipc isolation links logging mac_address memswap_limit models network_mode oom_kill_disable oom_score_adj pid pids_limit platform post_start pre_stop privileged provider runtime security_opt shm_size stdin_open stop_signal storage_opt sysctls tty ulimits use_api_socket userns_mode uts volumes_from'.split(
    ' ',
  )
const dict = (y: Yaml | undefined): Dict => (y && typeof y === 'object' && !Array.isArray(y) ? y : {})
const list = (y: Yaml | undefined): Yaml[] =>
  Array.isArray(y) ? y : y === undefined || y === null ? [] : [y]
// KEY=value lines, or a map
const pairs = (y: Yaml | undefined, env: Record<string, string>): Record<string, string> =>
  Array.isArray(y)
    ? Object.fromEntries(
        y
          .map((x) => String(x))
          .map((x) =>
            x.includes('=')
              ? [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)]
              : [x, env[x] ?? ''],
          ),
      )
    : Object.fromEntries(
        Object.entries(dict(y)).map(([k, v]) => [k, v === null ? (env[k] ?? '') : String(v)]),
      )

export function plan(
  text: string,
  path: string,
  env: Record<string, string> = {},
  more: (p: string) => string | undefined = () => undefined,
): Plan {
  const bad = (what: string) => new Refused(`validating ${path}: ${what}`)
  // ${TAG:-1} takes a setting from outside, or 1
  const filled = text.replace(
    /\$\{(\w+)(?::?-([^}]*))?(?::\?([^}]*))?\}|\$(\w+)/g,
    (_, a?: string, or?: string, must?: string, b?: string) => {
      const v = env[(a ?? b)!]
      if (!v && must !== undefined)
        throw new Refused(
          `error while interpolating: required variable ${a} is missing a value: ${must}`,
        )
      return v || or || ''
    },
  )
  let y: Dict
  try {
    y = dict(parseYaml(filled)[0])
  } catch (e) {
    if (e instanceof YamlError) throw new Refused(e.message)
    throw e
  }
  for (const k of Object.keys(y))
    if (!allowed[''].split(' ').includes(k) && !k.startsWith('x-')) throw bad(`${k} false schema`)
  const folder = path.split('/').at(-2) || 'app',
    volumes = Object.keys(dict(y.volumes)),
    networks = Object.keys(dict(y.networks))
  if (!Object.keys(dict(y.services)).length) throw new Refused('empty compose file')
  const services = Object.entries(dict(y.services)).map(([name, raw]): Service => {
    const s = dict(raw)
    for (const k of Object.keys(s))
      if (elsewhere.includes(k)) throw new Refused(`${k} isn't part of this practice shell.`)
    for (const k of Object.keys(s))
      if (!allowed.service.split(' ').includes(k)) throw bad(`services.${name}.${k} false schema`)
    const h = dict(s.healthcheck)
    for (const k of Object.keys(h))
      if (!allowed.healthcheck.split(' ').includes(k))
        throw bad(`services.${name}.healthcheck.${k} false schema`)
    if (!s.image && !s.build)
      throw new Refused(
        `service "${name}" has neither an image nor a build context specified: invalid compose project`,
      )
    const b = typeof s.build === 'string' ? { context: s.build } : dict(s.build)
    const words = (v: Yaml | undefined) =>
      v === undefined ? undefined : Array.isArray(v) ? v.map(String) : String(v).split(/\s+/)
    const test = Array.isArray(h.test)
      ? h.test.map(String)
      : h.test !== undefined
        ? ['CMD-SHELL', String(h.test)]
        : []
    const vols = list(s.volumes).map((v) => {
      if (typeof v === 'object')
        return `${dict(v).source}:${dict(v).target}${dict(v).read_only ? ':ro' : ''}`
      return String(v)
    })
    for (const v of vols) {
      const from = v.split(':')[0]
      if (v.includes(':') && !/^[./~]/.test(from) && !volumes.includes(from))
        throw new Refused(
          `service "${name}" refers to undefined volume ${from}: invalid compose project`,
        )
    }
    const nets = Array.isArray(s.networks) ? s.networks.map(String) : Object.keys(dict(s.networks))
    for (const n of nets)
      if (n !== 'default' && !networks.includes(n))
        throw new Refused(`service "${name}" refers to undefined network ${n}: invalid compose project`)
    const fromFile = list(s.env_file).flatMap((f) =>
      (more(String(f)) ?? '').split('\n').filter((l) => /^\w+=/.test(l)),
    )
    const limit = s.mem_limit ?? dict(dict(dict(s.deploy).resources).limits).memory
    return {
      name,
      image: s.image ? String(s.image) : `${y.name ?? folder}-${name}`,
      build: s.build
        ? {
            dir: String(b.context ?? '.'),
            file: b.dockerfile ? String(b.dockerfile) : undefined,
            target: b.target ? String(b.target) : undefined,
            args: pairs(b.args, env),
          }
        : undefined,
      ports: list(s.ports).map(String),
      volumes: vols,
      env: { ...pairs(fromFile, env), ...pairs(s.environment, env) },
      needs: Array.isArray(s.depends_on)
        ? s.depends_on.map((n) => ({ name: String(n), when: 'service_started' as const }))
        : Object.entries(dict(s.depends_on)).map(([n, v]) => ({
            name: n,
            when: String(dict(v).condition ?? 'service_started') as 'service_started',
          })),
      cmd:
        typeof s.command === 'string' && /[;|&$]/.test(s.command)
          ? command(s.command)
          : words(s.command),
      entry: words(s.entrypoint),
      check:
        test.length && !h.disable
          ? {
              test:
                test[0] === 'CMD-SHELL' ? command(test[1]) : test[0] === 'CMD' ? test.slice(1) : test,
              every: seconds(String(h.interval ?? ''), 30),
              retries: Number(h.retries ?? 3),
              start: seconds(String(h.start_period ?? ''), 0),
            }
          : undefined,
      restart: s.restart === undefined || s.restart === false ? undefined : String(s.restart),
      limit: limit === undefined ? undefined : megabytes(String(limit)),
      user: s.user === undefined ? undefined : String(s.user),
      copies: Number(s.scale ?? dict(s.deploy).replicas ?? 1),
      title: s.container_name ? String(s.container_name) : undefined,
      networks: nets.length ? nets : ['default'],
      locked: s.read_only === true,
    }
  })
  for (const s of services)
    for (const n of s.needs)
      if (!services.some((x) => x.name === n.name))
        throw new Refused(
          `service "${s.name}" depends on undefined service "${n.name}": invalid compose project`,
        )
  return { name: String(y.name ?? folder), services, volumes, networks }
}
// Services in the order in which they can start
export function order(services: Service[]) {
  const out: Service[] = [],
    busy = new Set<string>()
  const visit = (s: Service) => {
    if (out.includes(s)) return
    if (busy.has(s.name))
      throw new Refused(`dependency cycle detected: ${[...busy, s.name].join(' -> ')}`)
    busy.add(s.name)
    for (const n of s.needs) visit(services.find((x) => x.name === n.name)!)
    busy.delete(s.name)
    out.push(s)
  }
  services.forEach(visit)
  return out
}

export function compose(d: Api, args: string[], s: Hands): Result {
  const o = options(args, 'f|file p|project-name progress env-file profile', 'version', true)
  const [verb = '', ...rest] = o.rest
  const path = o.one('f')
    ? join(s.cwd, o.one('f')!)
    : ['compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml']
        .map((p) => join(s.cwd, p))
        .find((p) => s.text(p) !== undefined)
  if (verb === 'version' || o.on('version')) return ok('Docker Compose version v5.8.1')
  const text = path && s.text(path)
  if (!path || text === undefined)
    return no(
      path ? `open ${path}: no such file or directory` : 'no configuration file provided: not found',
      path ? 1 : 14,
    )
  const env: Record<string, string> = {}
  for (const l of (s.text(o.one('env-file') ?? '.env') ?? '').split('\n'))
    if (/^\w+=/.test(l)) env[l.slice(0, l.indexOf('='))] = l.slice(l.indexOf('=') + 1).trim()
  Object.assign(env, s.env)
  const p = plan(text, path, env, (f) => s.text(f)),
    project = o.one('p') ?? p.name
  const mine = (service?: string) =>
    d.boxes.filter((c) => c.project === project && (!service || c.service === service))
  const asked = (names: string[]) => {
    for (const n of names)
      if (!p.services.some((x) => x.name === n)) throw new Refused(`no such service: ${n}`)
    return names
  }
  const labels = (list: Container[]) => {
    const wide = Math.max(0, ...list.map((c) => `${c.service}-${c.name.split('-').at(-1)}`.length))
    return (c: Container) => `${c.service}-${c.name.split('-').at(-1)}`.padEnd(wide) + '  | '
  }
  switch (verb) {
    case 'config':
      return ok(
        rest.includes('-q') || rest.includes('--quiet')
          ? ''
          : rest.includes('--services')
            ? p.services.map((x) => x.name).join('\n')
            : text,
      )
    case 'build': {
      let out = ''
      for (const x of p.services)
        if (x.build && (!rest.filter((r) => r[0] !== '-').length || rest.includes(x.name))) {
          d.build(s, {
            ...x.build,
            file: x.build.file && join(join(s.cwd, x.build.dir), x.build.file),
            tags: [x.image],
          })
          out += ` Image ${x.image} Built\n`
        }
      return ok(out)
    }
    case 'up': {
      const u = options(
        rest,
        'scale t|timeout',
        'd|detach build wait force-recreate remove-orphans no-deps',
      )
      const only = asked(u.rest)
      const scale = Object.fromEntries(u.all('scale').map((x) => [x.split('=')[0], +x.split('=')[1]]))
      let out = ''
      const say = (t: string) => void (out += ` ${t}\n`)
      const wanted = new Set<string>(only.length ? [] : p.services.map((x) => x.name))
      const add = (n: string) => {
        wanted.add(n)
        p.services.find((x) => x.name === n)!.needs.forEach((k) => add(k.name))
      }
      only.forEach(add)
      const chosen = order(p.services).filter((x) => wanted.has(x.name))
      try {
        for (const x of chosen) {
          if (x.build && (u.on('build') || !d.imageOf(x.image))) {
            d.build(s, {
              ...x.build,
              file: x.build.file && join(join(s.cwd, x.build.dir), x.build.file),
              tags: [x.image],
            })
            say(`Image ${x.image} Built`)
          } else if (!x.build && !d.imageOf(x.image)) {
            if (!known(x.image) && !d.imageOf(x.image)) d.pull(x.image, s, true)
            else d.pull(x.image, s, true)
            say(`Image ${x.image} Pulled`)
          }
        }
        const named = (n: string) => `${project}_${n}`
        for (const n of new Set(chosen.flatMap((x) => x.networks)))
          if (!d.nets.has(named(n))) {
            d.nets.set(named(n), { id: 'c0' + project + n, count: 1 })
            say(`Network ${named(n)} Created`)
          }
        for (const v of p.volumes)
          if (
            !d.volumes.has(named(v)) &&
            chosen.some((x) => x.volumes.some((m) => m.startsWith(v + ':')))
          ) {
            const files = new Map()
            d.volumes.set(named(v), {
              store: {
                get: (k) => files.get(k),
                set: (k, f) => void files.set(k, f),
                drop: (k) => void files.delete(k),
                list: () => [...files],
              },
              born: d.now(),
            })
            say(`Volume ${named(v)} Created`)
          }
        for (const x of chosen) {
          // What this service waits for
          for (const need of x.needs) {
            const on = mine(need.name)
            for (let i = 0; i < 300; i++) {
              if (need.when === 'service_healthy' && on.every((c) => c.check?.state === 'healthy')) break
              if (
                need.when === 'service_completed_successfully' &&
                on.every((c) => c.state === 'exited')
              )
                break
              if (need.when === 'service_started') break
              const sick = on.find(
                (c) =>
                  c.check?.state === 'unhealthy' ||
                  (c.state === 'exited' && need.when === 'service_healthy') ||
                  !c.check,
              )
              if (sick && need.when === 'service_healthy') {
                const why = !sick.check
                  ? 'has no healthcheck configured'
                  : sick.state === 'exited'
                    ? `exited (${sick.code})`
                    : 'is unhealthy'
                throw new Refused(`dependency failed to start: container ${sick.name} ${why}`)
              }
              s.wait(1000)
            }
            const wrong = need.when === 'service_completed_successfully' && on.find((c) => c.code)
            if (wrong)
              throw new Refused(
                `service "${need.name}" didn't complete successfully: exit ${wrong.code}`,
              )
            for (const c of on)
              if (need.when === 'service_healthy' && !out.includes(`${c.name} Healthy`))
                say(`Container ${c.name} Healthy`)
          }
          const n = scale[x.name] ?? x.copies,
            key = JSON.stringify([x, d.imageOf(x.image)?.id])
          mine(x.name)
            .slice(n)
            .forEach((c) => {
              d.halt(c, s)
              d.remove(c)
              say(`Container ${c.name} Removed`)
            })
          for (let i = 1; i <= n; i++) {
            const name = x.title ?? `${project}-${x.name}-${i}`
            const old = d.boxes.find((c) => c.name === name)
            if (old && (old as { key?: string }).key === key && !u.on('force-recreate')) {
              if (old.state === 'running') say(`Container ${name} Running`)
              else {
                d.launch(old)
                say(`Container ${name} Started`)
              }
              continue
            }
            if (old) {
              d.halt(old, s)
              d.remove(old)
            }
            const c = d.make(
              {
                image: x.image,
                name,
                project,
                service: x.name,
                env: x.env,
                cmd: x.cmd,
                entry: x.entry,
                user: x.user,
                locked: x.locked,
                ports: n > 1 && i > 1 ? x.ports.map((q) => (q.includes(':') ? q : q)) : x.ports,
                network: named(x.networks[0]),
                also: [x.name],
                limit: x.limit,
                restart: x.restart,
                check: x.check,
                volumes: x.volumes.map((v) => (v.includes(':') && !/^[./~]/.test(v) ? named(v) : v)),
              },
              s,
            )
            for (const more of x.networks.slice(1)) {
              const w = d.nets.get(named(more))!
              c.nets.push({
                name: named(more),
                ip: `172.${17 + [...d.nets.keys()].indexOf(named(more))}.0.${++w.count}`,
                also: [x.name],
              })
            }
            ;(c as { key?: string }).key = key
            s.wait(300)
            d.launch(c)
            say(`Container ${name} ${old ? 'Recreated' : 'Started'}`)
          }
        }
      } catch (e) {
        if (e instanceof Refused)
          return no(
            e.message.replace(/^Error response from daemon/, 'Error response from daemon'),
            1,
            out,
          )
        throw e
      }
      if (u.on('d')) return ok(out)
      // In the foreground, the logs of all parts share one screen until somebody presses Ctrl+C.
      s.wait(5000)
      const all = mine(),
        tag = labels(all)
      const lines = all
        .flatMap((c) => d.says(c).map((l) => ({ at: l.at, t: tag(c) + l.text })))
        .sort((a, b) => a.at - b.at)
      all.reverse().forEach((c) => d.halt(c, s))
      return { out: out + lines.map((l) => l.t + '\n').join('') + '^C\n', err: '', code: 130 }
    }
    case 'down': {
      const u = options(rest, 't|timeout rmi', 'v|volumes remove-orphans')
      let out = ''
      for (const c of mine().reverse()) {
        d.halt(c, s)
        d.remove(c)
        out += ` Container ${c.name} Removed\n`
      }
      if (u.on('v'))
        for (const v of p.volumes)
          if (d.volumes.delete(`${project}_${v}`)) out += ` Volume ${project}_${v} Removed\n`
      for (const n of ['default', ...p.networks])
        if (d.nets.delete(`${project}_${n}`)) out += ` Network ${project}_${n} Removed\n`
      return ok(out)
    }
    case 'ps': {
      const u = options(rest, 'format', 'a|all q|quiet')
      const all = mine()
        .filter((c) => u.on('a') || c.state === 'running' || c.state === 'restarting')
        .sort((a, b) => (a.name < b.name ? -1 : 1))
      return ok(
        table([
          ['NAME', 'IMAGE', 'SERVICE', 'CREATED', 'STATUS', 'PORTS'],
          ...all.map((c) => [
            c.name,
            c.from,
            c.service ?? '',
            took(d.now() - c.born) + ' ago',
            d.status(c),
            d.doors(c),
          ]),
        ]),
      )
    }
    case 'logs': {
      const u = options(rest, 'n|tail', 'f|follow t|timestamps no-log-prefix')
      asked(u.rest)
      const all = mine().filter((c) => !u.rest.length || u.rest.includes(c.service!)),
        tag = labels(all),
        few = u.one('n') ? -Number(u.one('n')) : 0
      const lines = all
        .flatMap((c) =>
          d
            .says(c)
            .slice(few)
            .map((l) => ({ at: l.at, t: tag(c) + l.text })),
        )
        .sort((a, b) => a.at - b.at)
      return ok(lines.map((l) => l.t).join('\n'))
    }
    case 'exec': {
      const u = options(rest, 'u|user e|env index', 'T i t d', true),
        [name, ...cmd] = u.rest
      asked([name ?? ''])
      const c = mine(name).find((c) => c.state === 'running')
      if (!c) throw new Refused(`service "${name}" is not running`)
      const r = c.box!.exec(cmd, d.now())
      return { out: r.out, err: r.err, code: r.code }
    }
    case 'run': {
      const u = options(rest, 'e|env', 'rm d T', true),
        [name, ...cmd] = u.rest
      asked([name ?? ''])
      const x = p.services.find((y) => y.name === name)!
      const c = d.make(
        {
          image: x.image,
          name: `${project}-${name}-run-1`,
          env: x.env,
          cmd: cmd.length ? cmd : x.cmd,
          network: `${project}_default`,
          rm: u.on('rm'),
        },
        s,
      )
      d.launch(c)
      for (let i = 0; i < 120 && c.state === 'running'; i++) s.wait(1000)
      const said = d.says(c)
      if (!u.on('rm')) d.remove(c)
      return {
        out: said
          .filter((l) => !l.bad)
          .map((l) => l.text + '\n')
          .join(''),
        err: said
          .filter((l) => l.bad)
          .map((l) => l.text + '\n')
          .join(''),
        code: c.code,
      }
    }
    case 'stop':
    case 'start':
    case 'restart': {
      let out = ''
      const names = asked(rest.filter((r) => r[0] !== '-'))
      for (const c of mine().filter((c) => !names.length || names.includes(c.service!))) {
        if (verb !== 'start') d.halt(c, s)
        if (verb !== 'stop' && c.state !== 'running') d.launch(c)
        out += ` Container ${c.name} ${verb === 'stop' ? 'Stopped' : verb === 'start' ? 'Started' : 'Restarted'}\n`
      }
      return ok(out)
    }
  }
  throw new Refused(
    verb ? `unknown docker command: "compose ${verb}"` : 'Usage:  docker compose [OPTIONS] COMMAND',
  )
}
