import type { Hands, Result, Tools } from '../shell.ts'
import type { Session } from '../shell.ts'
import { gitTool, type Repo } from './git.ts'
import { digest } from './hash.ts'
import { full, newest, type Place } from './host.ts'
import { ruff } from './lint.ts'
import type { Pack, Scene } from './scene.ts'
import { pytest, python } from './snake.ts'

// The programs on the machine that runs a job. A new machine has Python and git, and everything else has
// to be installed first, so `pytest: command not found` happens here the way it does in real life.
const usual: Pack[] = (
  [
    ['iniconfig', '2.3.0', 0.01],
    ['packaging', '26.3', 0.07],
    ['pluggy', '1.6.0', 0.02],
    ['pygments', '2.21.0', 1.2],
    ['coverage', '7.18.1', 0.2],
    ['pytest', '9.1.1', 0.4, 'iniconfig packaging pluggy pygments'],
    ['pytest-cov', '7.1.0', 0.02, 'coverage pluggy pytest'],
    ['pytest-split', '0.11.0', 0.01, 'pytest'],
    ['pytest-rerunfailures', '16.1', 0.01, 'packaging pytest'],
    ['ruff', '0.16.9', 11],
  ] as [string, string, number, string?][]
).map(([name, version, mb, needs]) => ({
  name,
  version,
  mb,
  needs: needs?.split(' ') ?? [],
  from: -Infinity,
}))
const tidy = (n: string) => n.toLowerCase().replace(/[_.]/g, '-')
const cut = (v: string) => v.split('.').map(Number)
export const older = (a: string, b: string) => {
  const [x, y] = [cut(a), cut(b)]
  for (let i = 0; i < Math.max(x.length, y.length); i++)
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0)
  return 0
}
// Whether a version keeps a promise such as ~=1.4, which means 1.4 or later, but not 2.0
export function keeps(v: string, rules: string): boolean {
  return rules
    .split(',')
    .filter((r) => r.trim())
    .every((r) => {
      const [, op, w] = r.trim().match(/^(===?|~=|!=|<=|>=|<|>)\s*(.+)$/) ?? []
      if (!op) return false
      if (w.endsWith('.*')) {
        const same = (v + '.').startsWith(w.slice(0, -1))
        return op === '!=' ? !same : same
      }
      const d = older(v, w)
      if (op === '~=') return d >= 0 && (v + '.').startsWith(w.split('.').slice(0, -1).join('.') + '.')
      return {
        '==': d === 0,
        '===': d === 0,
        '!=': d !== 0,
        '<': d < 0,
        '<=': d <= 0,
        '>': d > 0,
        '>=': d >= 0,
      }[op]!
    })
}
const home = '/home/runner'
const weight = (mb: number) => (mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(mb * 1000)} kB`)
// What a job has done to its machine so far
export type Machine = {
  version: string
  os: 'Linux' | 'macOS' | 'Windows'
  installed: Map<string, Pack>
  repos: Map<string, Repo>
  seed: number
  now: () => number
  shell: Session
  // What the token of this job may do
  rights: Record<string, string>
  role?: string
  deployed: { what: string; hash: string; where: string }[]
}
export function gear(scene: Scene, m: () => Machine, more?: Tools): (now: () => number) => Tools {
  const no = (err: string, code = 1): Result => ({ out: '', err: err + '\n', code })
  const yes = (out: string): Result => ({ out: out + '\n', err: '', code: 0 })
  const place = (h: Hands): Place => {
    const site = new Map(
      [...m().installed.values()].flatMap((p) =>
        p.code ? [[p.name.replaceAll('-', '_') + '.py', p.code] as const] : [],
      ),
    )
    const at = (p: string) => (p[0] === '/' ? p : h.cwd + '/' + p)
    return {
      cwd: h.cwd,
      env: Object.fromEntries(h.exported.map((k) => [k, h.env[k] ?? ''])),
      read: (p) => h.text(at(p)) ?? site.get(p),
      write: (p, text) => h.write(at(p), text),
      list: () => [
        ...h.list(h.cwd).flatMap(([p]) => (p.startsWith('.git/') ? [] : [p])),
        ...site.keys(),
      ],
      seed: m().seed,
      version: m().version,
      os: m().os,
    }
  }
  function install(args: string[], h: Hands): Result {
    const quiet = args.includes('-q'),
      store = !args.includes('--no-cache-dir'),
      fresh = args.includes('--upgrade') || args.includes('-U'),
      asked: { spec: string; from: string }[] = []
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-r' || args[i] === '--requirement') {
        const name = args[++i],
          text = h.text(name)
        if (text === undefined)
          return no(
            `ERROR: Could not open requirements file: [Errno 2] No such file or directory: '${name}'`,
          )
        text.split('\n').forEach((l, n) => {
          const spec = l.replace(/#.*| --hash\S*/g, '').trim()
          if (spec && spec[0] !== '-') asked.push({ spec, from: ` (from -r ${name} (line ${n + 1}))` })
        })
      } else if (args[i][0] !== '-') asked.push({ spec: args[i], from: '' })
    }
    if (!asked.length)
      return no('ERROR: You must give at least one requirement to install (see "pip help install")')
    const out: string[] = [],
      t = m().now(),
      all = [...usual, ...scene.packs].filter((p) => p.from <= t),
      picked = new Map<string, Pack>()
    let ms = 700
    const queue = asked.map((a) => ({ ...a }))
    while (queue.length) {
      const { spec, from } = queue.shift()!,
        [, raw, , rules = ''] = spec.match(/^([\w.-]+)(\[.*\])?\s*(.*)$/) ?? [],
        name = tidy(raw ?? spec)
      const had = picked.get(name) ?? m().installed.get(name)
      if (had && !(fresh && !picked.has(name)) && keeps(had.version, rules)) {
        if (!picked.has(name) && from !== ' ')
          out.push(
            `Requirement already satisfied: ${spec} in ${root()}/lib/python${m().version}/site-packages${from} (${had.version})`,
          )
        continue
      }
      const known = all.filter((p) => tidy(p.name) === name).sort((a, b) => older(b.version, a.version)),
        best = known.find((p) => keeps(p.version, rules))
      if (!best)
        return {
          out: out.join('\n') + (out.length ? '\n' : ''),
          err: `ERROR: Could not find a version that satisfies the requirement ${spec} (from versions: ${
            known
              .map((p) => p.version)
              .reverse()
              .join(', ') || 'none'
          })\nERROR: No matching distribution found for ${name}${rules}\n`,
          code: 1,
        }
      picked.set(name, best)
      const file = `${name.replaceAll('-', '_')}-${best.version}-py3-none-any.whl`,
        box = `${home}/.cache/pip/${file}`,
        near = store && h.text(box) !== undefined
      out.push(`Collecting ${spec}${from.trim() ? from : ''}`)
      out.push(`  ${near ? 'Using cached' : 'Downloading'} ${file} (${weight(best.mb)})`)
      // Eight megabytes a second, and unpacking takes time in any case.
      ms += near ? 20 : 180 + best.mb * 125
      ms += best.mb * 60
      if (!near && store) m().shell.put(box, { text: file, size: best.mb * 1e6, owner: 'runner' })
      for (const n of best.needs) queue.push({ spec: n, from: ' ' })
    }
    h.wait(ms)
    if (picked.size) {
      const list = [...picked.values()].reverse()
      out.push(`Installing collected packages: ${list.map((p) => p.name).join(', ')}`)
      for (const p of list) m().installed.set(tidy(p.name), p)
      out.push(`Successfully installed ${list.map((p) => p.name + '-' + p.version).join(' ')}`)
    }
    return quiet ? { out: '', err: '', code: 0 } : yes(out.join('\n'))
  }
  const root = () => `/opt/hostedtoolcache/Python/${full(m().version)}/x64`
  const has = (n: string) => m().installed.has(n)
  function tests(args: string[], h: Hands): Result {
    // Options of plugins only exist if the plugin does.
    const odd = args.filter(
      (a) =>
        (/^--cov/.test(a) && !has('pytest-cov')) ||
        (/^--(splits|group|splitting)/.test(a) && !has('pytest-split')) ||
        (/^--reruns/.test(a) && !has('pytest-rerunfailures')),
    )
    if (odd.length)
      return no(
        `ERROR: usage: pytest [options] [file_or_dir] [file_or_dir] [...]\npytest: error: unrecognized arguments: ${odd.join(' ')}\n  rootdir: ${h.cwd}\n`,
        4,
      )
    const r = pytest(place(h), args)
    h.wait(r.ms)
    return r
  }
  const lost = (name: string) => no(`${name}: command not found`, 127)
  return (now) => {
    const git = gitTool(now, m().repos),
      names = ['python', 'python3', 'pip', 'pip3', 'pytest', 'ruff', 'git', 'sha256sum', 'cloud']
    return {
      names,
      // `@docker` and `@kube` bring more commands.
      setup(what, rest, s) {
        const done = more?.setup?.(what, rest, s) ?? false
        names.push(...(more?.names ?? []).filter((n) => !names.includes(n)))
        return done
      },
      tick: (t) => more?.tick?.(t),
      fetch: (url) => more?.fetch?.(url),
      run(name, args, h) {
        switch (name) {
          case 'python':
          case 'python3': {
            if (args[0] === '-m' && (args[1] === 'pip' || args[1] === 'pytest' || args[1] === 'ruff')) {
              if (args[1] !== 'pip' && !has(args[1]))
                return no(`${root()}/bin/python: No module named ${args[1]}`)
              return this.run(args[1], args.slice(2), h)
            }
            const r = python(place(h), args, h.stdin)
            h.wait(r.ms)
            return r
          }
          case 'pip':
          case 'pip3': {
            const list = [...m().installed.values()].sort((a, b) => (a.name < b.name ? -1 : 1))
            if (args[0] === 'install') return install(args.slice(1), h)
            if (args[0] === 'freeze') return yes(list.map((p) => `${p.name}==${p.version}`).join('\n'))
            if (args[0] === 'list')
              return yes(
                [
                  'Package'.padEnd(22) + 'Version',
                  '-'.repeat(21) + ' -------',
                  ...list.map((p) => p.name.padEnd(22) + p.version),
                ].join('\n'),
              )
            if (args[0] === '--version')
              return yes(
                `pip 26.0 from ${root()}/lib/python${m().version}/site-packages/pip (python ${m().version})`,
              )
            return no(`ERROR: unknown command "${args[0] ?? ''}"`)
          }
          case 'pytest':
            return has('pytest') ? tests(args, h) : lost('pytest')
          case 'ruff': {
            if (!has('ruff')) return lost('ruff')
            const r = ruff(place(h), args)
            h.wait(r.ms)
            return r
          }
          case 'git': {
            if (args[0] === 'push' && m().rights.contents !== 'write')
              return no(
                `remote: Permission to arven/lift.git denied to github-actions[bot].\nfatal: unable to access 'https://github.com/arven/lift/': The requested URL returned error: 403`,
                128,
              )
            h.wait(args[0] === 'push' || args[0] === 'fetch' ? 900 : 10)
            return git.run('git', args, {
              ...h,
              env: {
                GIT_AUTHOR_NAME: 'github-actions[bot]',
                GIT_AUTHOR_EMAIL: 'bot@arven.example',
                ...h.env,
              },
            })
          }
          case 'sha256sum': {
            if (args[0] === '-c' || args[0] === '--check') {
              const text = args[1] ? h.text(args[1]) : h.stdin
              if (text === undefined) return no(`sha256sum: ${args[1]}: No such file or directory`)
              const rows = text
                .trim()
                .split('\n')
                .map((l) => l.split(/ [ *]/))
              const bad = rows.filter(([sum, f]) => h.raw(f) === undefined || digest(h.raw(f)!) !== sum)
              return {
                out: rows.map((r) => `${r[1]}: ${bad.includes(r) ? 'FAILED' : 'OK'}`).join('\n') + '\n',
                err: bad.length
                  ? `sha256sum: WARNING: ${bad.length} computed checksum${bad.length > 1 ? 's' : ''} did NOT match\n`
                  : '',
                code: bad.length ? 1 : 0,
              }
            }
            if (!args.length) return yes(`${digest(h.stdin)}  -`)
            const out: string[] = []
            for (const f of args) {
              const text = h.raw(f)
              if (text === undefined)
                return {
                  out: out.map((l) => l + '\n').join(''),
                  err: `sha256sum: ${f}: No such file or directory\n`,
                  code: 1,
                }
              out.push(`${digest(text)}  ${f}`)
            }
            return yes(out.join('\n'))
          }
          case 'cloud': {
            // The mountain's own cloud. It lets nobody in without a key or a role.
            const { role } = m()
            if (args[0] === 'whoami') return role ? yes(role) : no('cloud: not signed in')
            if (args[0] === 'deploy') {
              if (!role) return no('cloud: not signed in. Use a key or a role first.', 1)
              const text = h.raw(args[1] ?? '')
              if (text === undefined) return no(`cloud: ${args[1]}: No such file`)
              h.wait(4000)
              m().deployed.push({ what: args[1], hash: digest(text), where: args[3] ?? 'summit' })
              return yes(`Deployed ${args[1]} (sha256 ${digest(text).slice(0, 12)}) as ${role}`)
            }
            return no('usage: cloud whoami | cloud deploy FILE')
          }
          default:
            return more?.names.includes(name) ? more.run(name, args, h) : undefined
        }
      },
    }
  }
}
export const machine = (o: Pick<Machine, 'now' | 'seed'> & Partial<Machine>): Machine => ({
  version: newest,
  os: 'Linux',
  installed: new Map(),
  repos: new Map(),
  rights: { contents: 'read', packages: 'read', metadata: 'read' },
  deployed: [],
  shell: undefined as unknown as Session,
  ...o,
})
