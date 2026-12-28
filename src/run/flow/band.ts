import type { Event } from '../model.ts'
import { session, type Hands, type Session } from '../shell.ts'
import { mark, sketch, slips, type Film, type Frame, type Place, type Request } from './film.ts'
import { gitTool, type Git } from './git.ts'
import { hub, type Hub, type Rules, type Store } from './hub.ts'

// A shell in the songs of a small band, with git. The setup describes how the history came about:
//   @git                       one folder, ~/songs, on Tilda’s laptop
//   @people tilda kofi         instead, a server and a folder for each of them: ~/tilda, ~/kofi
//   @commit [by=Kofi] words    the files below it are changed and committed
//   @switch name, @branch name, @merge name [words], @tag name [words]
//   @at kofi, @push, @fetch    in the folder of somebody else
//   @run command               any other command, without showing it
//   @desk, @staged             the files below are changed, but not committed
//   @rule main pull reviews=1 owners checks linear strict stale
//   @check name: command       what GitHub runs for a pull request
//   @outside june              somebody who may read, but not push
//   @plan                      the program is the to-do list of a rebase and not a script
//   @show history|places|none
//   > command                  runs at the end
// Files are written as in a shell setup: name=text\ntext, name+=one more line, name~old~new, -name
type Scene = {
  sh: Session
  end: string[]
  plan: boolean
  film: (say: string) => void
  look: () => Frame
  git: Git
  hub: Store
  frames: Frame[]
  roll: boolean
  kind: Film['kind'] | 'none'
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const mail = (who: string) => `${who.toLowerCase().split(' ')[0]}@band.example`
const quoted = (s: string) => `'${s.replaceAll("'", "'\\''")}'`
export function stage(before: string): Scene {
  const rows = before.split('\n').filter(Boolean),
    line = (w: string) => rows.find((l) => l === w || l.startsWith(w + ' '))?.slice(w.length + 1),
    crew = line('@people')?.split(' ') ?? [],
    many = crew.length > 0,
    outside = rows.filter((l) => l.startsWith('@outside ')).flatMap((l) => l.slice(9).split(' ')),
    home = many ? '/home/band' : '/home/tilda',
    kind = (line('@show') ?? 'history') as Scene['kind']
  const user = many ? 'band' : 'tilda',
    own = { owner: user, group: user }
  // Every command takes a minute, and the setup happened earlier in the week.
  let clock = 0,
    step = 0,
    ready = false
  const git = gitTool(() => 0, new Map(), { time: () => clock, files: true }),
    github = hub(git, () => clock)
  for (const [k, v] of [
    ['init.defaultbranch', 'main'],
    ['log.decorate', 'short'],
    ['advice.detachedhead', 'true'],
  ])
    git.config.set(k, v)
  const scene: Scene = {
    sh: undefined as unknown as Session,
    end: [],
    plan: false,
    film: (x) => film(x),
    look: () => shot(''),
    git,
    hub: github,
    frames: [],
    roll: false,
    kind,
  }
  const desks = () =>
    [...git.repos].map(([root, r]) => ({
      root,
      r,
      name: many || git.repos.size > 1 ? cap(root.slice(home.length + 1).split('/')[0]) : '',
    }))
  const deskOf = (root: string) => {
    const t = new Map<string, string>()
    for (const [p, f] of scene.sh.dump())
      if (p.startsWith(root + '/') && !p.startsWith(root + '/.git/'))
        t.set(p.slice(root.length + 1), f.text)
    return t
  }
  function requests(x: Hub): Request[] {
    return x.pulls.map((p) => {
      const said = [...github.verdicts(x, p).values()]
      return {
        no: p.no,
        title: p.title,
        from: (p.fork ? p.by + ':' : '') + p.from,
        to: p.to,
        state: p.state,
        notes: said.map((q) => ({
          say: `${cap(q.who)} ${{ ok: 'approved', no: 'asked for changes', talk: 'commented' }[q.how]}`,
          ...(q.how === 'talk' ? {} : { ok: q.how === 'ok' }),
        })),
      }
    })
  }
  function shot(say: string): Frame {
    const most = many || github.all.size ? 8 : 12
    return {
      say,
      places: [
        ...[...github.all.values()]
          .filter((x) => x.repo.branches.size)
          .map((x) => ({
            ...sketch(x.repo, github.all.size > 1 ? x.name : 'GitHub', { server: true, most }),
            ...(x.pulls.length ? { pulls: requests(x) } : {}),
          })),
        ...desks().map((d) => ({
          ...sketch(d.r, d.name, { most }),
          ...(kind === 'places' ? { slips: slips(d.r, deskOf(d.root)) } : {}),
        })),
      ],
    }
  }
  const same = (a: Frame | undefined, b: Frame) =>
    !!a && JSON.stringify(a.places) === JSON.stringify(b.places.map((p) => ({ ...p })))
  let last: Frame | undefined
  const film = (say: string) => {
    if (!scene.roll || kind === 'none') return
    const now = shot(say)
    if (same(last, now)) return
    scene.frames.push(mark(now, last))
    last = now
  }
  const tools = () => ({
    names: ['git', 'gh'],
    run(name: string, args: string[], h: Hands) {
      if (ready) film('The files change')
      clock += step
      // Somebody without a copy of their own yet still has a name.
      const guest = outside.find((o) => h.cwd.startsWith(`${home}/${o}`))
      if (guest)
        h = { ...h, env: { ...h.env, GIT_AUTHOR_NAME: cap(guest), GIT_AUTHOR_EMAIL: mail(guest) } }
      const q = name === 'gh' ? github.run(args, h) : git.run('git', args, h)
      if (guest)
        for (const [root, r] of git.repos)
          if (root.startsWith(`${home}/${guest}/`) && !r.config.has('user.name')) {
            r.config.set('user.name', cap(guest))
            r.config.set('user.email', mail(guest))
          }
      const word = [
        name,
        ...args.map((a) =>
          /^[\w@%+=:,./~^{}-]+$/.test(a) ? a : a.includes('"') ? quoted(a) : `"${a}"`,
        ),
      ]
      if (ready) film(word.join(' '))
      return q
    },
  })
  const sh = (scene.sh = session('', tools, {
    user,
    dir: many ? home : home + '/songs',
    home,
    host: 'laptop',
    env: {},
  }))
  const go = (code: string) => {
    const out = sh.run(code, false)
    if (sh.code())
      throw new Error(
        `The setup has a problem with “${code}”: ${out.map((e) => e.out ?? e.error?.text).join(' ')}`,
      )
  }
  clock = 1797843600 // Monday, December 21, 2026, 09:00
  step = 60
  let here = many ? `${home}/${crew[0]}` : `${home}/songs`
  const seat = (name: string) => {
    go(`git -C ${home}/${name} config user.name ${cap(name)}`)
    go(`git -C ${home}/${name} config user.email ${mail(name)}`)
  }
  git.config.set('user.name', cap(crew[0] ?? 'tilda'))
  git.config.set('user.email', mail(crew[0] ?? 'tilda'))
  if (many) {
    const x = github.open(
      'band/songs',
      crew.filter((c) => !outside.includes(c)),
    )
    void x
    sh.put(home + '/', { text: '', ...own })
    go(`cd ${home}`)
    go(`git clone -q https://github.com/band/songs.git ${crew[0]}`)
    seat(crew[0])
    go(`cd ${here}`)
  } else {
    sh.put(here + '/', { text: '', ...own })
    if (rows.some((l) => l.startsWith('@commit'))) go('git init -q')
  }
  const who = () => (many ? cap(here.slice(home.length + 1)) : 'Tilda')
  const main = () => git.repos.get(here)!
  // Files and what happens to them
  const change = (l: string) => {
    const [, gone] = l.match(/^-(\S+)$/) ?? [],
      [, more, extra] = l.match(/^([^=~+]+)\+=(.*)$/s) ?? [],
      [, spot, old, now] = l.match(/^([^=~]+)~([^~]*)~(.*)$/s) ?? [],
      put = (p: string, text: string, size?: number) => sh.put(`${here}/${p}`, { text, ...own, size })
    const big = l.match(/^@file (\S+) (\d+)([KMG])$/)
    if (big)
      put(
        big[1],
        big[1] + '\n',
        +big[2] * { K: 1024, M: 1024 ** 2, G: 1024 ** 3 }[big[3] as 'K' | 'M' | 'G'],
      )
    else if (gone) go(`rm ${gone}`)
    else if (more) put(more, (sh.text(`${here}/${more}`) ?? '') + extra.replaceAll('\\n', '\n') + '\n')
    else if (spot) {
      const text = sh.text(`${here}/${spot}`)!
      if (!text.includes(old)) throw new Error(`“${old}” isn’t in ${spot}`)
      put(
        spot,
        text.replace(old, () => now.replaceAll('\\n', '\n')),
      )
    } else {
      const i = l.indexOf('=')
      put(l.slice(0, i), l.slice(i + 1).replaceAll('\\n', '\n') + (l.length > i + 1 ? '\n' : ''))
    }
  }
  for (let i = 0; i < rows.length; i++) {
    const [what, ...rest] = rows[i].split(' '),
      text = rest.join(' ')
    const below = () => {
      let any = false
      while (rows[i + 1] && (!/^[@>]/.test(rows[i + 1]) || rows[i + 1].startsWith('@file '))) {
        change(rows[++i])
        any = true
      }
      return any
    }
    switch (what) {
      case '@git':
      case '@people':
      case '@outside':
      case '@show':
        // Files without a commit are only on the desk.
        below()
        break
      case '@commit': {
        const by = rest[0]?.match(/^by=(\w+)$/)?.[1],
          say = by ? rest.slice(1).join(' ') : text,
          name = by ?? who()
        clock += 2820
        const any = below()
        go('git add -A')
        go(
          `git -c user.name=${name} -c user.email=${mail(name)} commit -q ${any ? '' : '--allow-empty '}-m ${quoted(say.replaceAll('\\n', '\n'))}`,
        )
        break
      }
      case '@branch':
        go(`git switch -qc ${text}`)
        break
      case '@switch':
        go(`git switch -q ${text}`)
        break
      case '@merge':
        clock += 1200
        go(`git merge -q --no-ff ${rest[0]} ${rest[1] ? '-m ' + quoted(rest.slice(1).join(' ')) : ''}`)
        break
      case '@tag':
        go(`git tag ${rest[0]} ${rest[1] ? '-m ' + quoted(rest.slice(1).join(' ')) : ''}`)
        break
      case '@at':
        if (!git.repos.has(`${home}/${text}`)) {
          go(`cd ${home}; git clone -q https://github.com/band/songs.git ${text}`)
          seat(text)
        }
        here = `${home}/${text}`
        go(`cd ${here}`)
        break
      case '@push':
        go(`git push -q ${text || `-u origin ${(main().head as { branch: string }).branch}`}`)
        break
      case '@fetch':
        go('git fetch -q')
        break
      case '@run':
        go(text)
        below()
        break
      case '@desk':
        below()
        break
      case '@staged':
        below()
        go('git add -A')
        break
      case '@rule': {
        const x = github.all.get('band/songs')!,
          rules: Rules = {}
        for (const w of rest.slice(1)) {
          const [k, v] = w.split('=')
          Object.assign(rules, { [k]: v ? +v : true })
        }
        x.rules.set(rest[0], rules)
        break
      }
      case '@check': {
        const [name, ...run] = text.split(': ')
        github.all.get('band/songs')!.checks.push({ name, run: run.join(': ') })
        break
      }
      case '@plan':
        scene.plan = true
        break
      case '>':
        scene.end.push(text)
        break
      default:
        throw new Error(`The setup doesn’t know “${rows[i]}”`)
    }
  }
  // Everybody who hasn’t got a copy yet gets one now.
  for (const name of crew)
    if (!git.repos.has(`${home}/${name}`)) {
      if (outside.includes(name)) {
        sh.put(`${home}/${name}/`, { text: '', ...own })
        continue
      }
      go(`cd ${home}; git clone -q https://github.com/band/songs.git ${name}`)
      seat(name)
    }
  go(`cd ${many ? home : here}`)
  // From here on it’s Thursday morning.
  clock = 1798102440
  ready = true
  last = shot('')
  scene.frames.push(last)
  return scene
}
// For the simulators: the same songs after a list of commands, and what each command said
export type Played = {
  places: Place[]
  said: { code: string; text: string; bad: boolean }[]
  read: (path: string) => string | undefined
  scene: Scene
}
export function play(before: string, commands: string[] = []): Played {
  const scene = stage(before),
    said = commands.map((code) => {
      const text = scene.sh
        .run(code, false)
        .map((e) => e.out ?? e.error?.text ?? '')
        .join('\n')
      return { code, text, bad: scene.sh.code() !== 0 }
    })
  return { places: scene.look().places, said, read: (p) => scene.sh.text(p), scene }
}
// What there is to see before the program runs
export const opening = (before: string): Film | undefined => {
  const s = stage(before)
  return s.kind === 'none' || !s.frames[0].places.some((p) => p.rows.length || p.slips?.length)
    ? undefined
    : { frames: s.frames, kind: s.kind }
}
export function band({ before, code }: { before: string; code: string }): Event[] {
  const s = stage(before),
    { sh } = s
  s.roll = true
  const out: Event[] = []
  if (s.plan) {
    // The program is what an editor would have shown. Whoever edits it edits the plan of the rebase.
    sh.put('/tmp/plan', { text: code + '\n', owner: 'tilda' })
    sh.run("export GIT_SEQUENCE_EDITOR='cp /tmp/plan'", false)
  } else out.push(...sh.run(code))
  out.push(...s.end.flatMap((c) => sh.run(c, 'all')))
  s.film('The files change')
  return s.kind === 'none' || !s.frames.some((f) => f.places.length)
    ? out
    : [{ film: { frames: s.frames, kind: s.kind } }, ...out]
}
