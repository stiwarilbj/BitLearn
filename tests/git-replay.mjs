// Plays the recordings from git 2.43 in the practice shell
import { readFileSync } from 'node:fs'
import { gitTool } from '../src/run/flow/git.ts'
import { session } from '../src/run/shell.ts'

export const real = JSON.parse(
  readFileSync(process.env.GIT_REAL ?? new URL('git-real.json', import.meta.url), 'utf8'),
)
// Progress that overwrites itself on a real screen
const tidy = (t) =>
  t
    .split('\n')
    .filter((l) => !/^\s*(Rebasing \(\d+\/\d+\)\s*)*$/.test(l))
    .map((l) => l.replace(/\s+$/, ''))
export function replay(name) {
  const band = name === 'team' || name === 'pullclash',
    dir = `/home/tilda/${band ? 'band' : 'songs'}`,
    env = { HOME: '/home/tilda', GIT_EDITOR: 'true' }
  const git = {},
    sh = session('', (now) => (git.tool = gitTool(now)), {
      user: 'tilda',
      dir,
      env,
      home: '/home/tilda',
    })
  for (const [p, text] of Object.entries(real.files)) sh.put(`${dir}/${p}`, { text, owner: 'tilda' })
  sh.put(dir + '/', { text: '', owner: 'tilda' })
  sh.put('/srv/', { text: '', owner: 'tilda' })
  for (const [k, v] of [
    ['user.name', 'Tilda'],
    ['user.email', 'tilda@band.example'],
    ['log.decorate', 'short'],
  ])
    git.tool.config.set(k, v)
  // The server of the recording was in another folder, and its name is part of a merge message. So for
  // this one, a commit only has to be the same one everywhere.
  const names = [new Map(), new Map()],
    plain = (t, side) =>
      name === 'team'
        ? t.replace(/\b[\da-f]{7,40}\b/g, (id) => {
            const all = names[side],
              key = id.slice(0, 7)
            if (!all.has(key)) all.set(key, `<${all.size + 1}>`)
            return all.get(key)
          })
        : t
  const out = []
  for (const [line, o, e, code, at] of real.runs[name]) {
    const r = sh.run(
      `cd ${dir}; export GIT_AUTHOR_DATE='${at} +0000' GIT_COMMITTER_DATE='${at} +0000'; ${line}`,
      false,
    )
    const say = (bad) =>
      r
        .filter((x) => x.out !== undefined && (x.tone === 'bad') === bad)
        .map((x) => x.out)
        .join('\n')
    out.push({
      line,
      want: [...[o, e].map((t) => tidy(plain(t, 0))), code],
      got: [...[say(false), say(true)].map((t) => tidy(plain(t, 1))), sh.code()],
    })
  }
  return out
}
