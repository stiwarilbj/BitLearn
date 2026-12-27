import type { Event } from '../model.ts'
import { session, type Session } from '../shell.ts'
import { files, stage } from './scene.ts'
import { gear, machine, type Machine } from './tools.ts'

// Jonna’s laptop: a shell in the practice repository, with git, Python and whatever `@laptop pytest ruff`
// names. With `cloud`, she’s signed in to the mountain’s cloud. The other lines of the setup are the same as for a pipeline, so they describe commits and
// branches. What starts with > runs at the end.
export function desk({ before, code }: { before: string; code: string }): Event[] {
  const lines = before.split('\n'),
    words = lines.flatMap((l) => (l.startsWith('@laptop') ? l.split(' ').slice(1) : [])),
    tools = words.filter((w) => w !== 'cloud'),
    scene = stage(lines.filter((l) => !l.startsWith('@laptop')).join('\n'), '', ''),
    home = '/home/jonna',
    here = home + '/lift'
  let sh: Session | undefined
  scene.repo.stage = new Map(files(scene.repo))
  const m: Machine = machine({ now: () => 0, seed: 7 })
  m.repos.set(here, scene.repo)
  if (words.includes('cloud')) m.role = 'jonna'
  sh = session('', (now) => gear(scene, () => m)(now), { user: 'jonna', dir: here, host: 'laptop' })
  m.shell = sh
  for (const [p, text] of files(scene.repo)) sh.put(`${here}/${p}`, { text, owner: 'jonna' })
  if (tools.length) sh.run('pip install -q ' + tools.join(' '), false)
  return [...sh.run(code), ...scene.commands.flatMap((c) => sh.run(c, 'all'))]
}
