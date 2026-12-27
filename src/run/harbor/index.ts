import { manifest, type Event, type Lang } from '../model.ts'
import { session, terminal, type Plug, type Tools } from '../shell.ts'
import { cluster } from './cluster.ts'
import { dock } from './docker.ts'
import type { Image } from './images.ts'
import { kubectl } from './kubectl.ts'

// Docker and Kubernetes for one shell. Both use the same registry: what `docker push` sends there, the
// cluster can pull. The commands only exist if the setup asks for them with @docker or @kube.
export type Port = {
  registry: Map<string, Image>
  crew: ReturnType<typeof cluster>
  kube: ReturnType<typeof kubectl>
}
// Every computer has a Docker of its own. The machines of a pipeline share the registry and the cluster.
export function harbor(shared?: Port) {
  const registry = shared?.registry ?? new Map<string, Image>(),
    docks = dock(registry),
    crew = shared?.crew ?? cluster({}, registry),
    kube = shared?.kube ?? kubectl(crew)
  const plug: Plug = (now): Tools => {
    const a = docks.plug(now),
      b = kube.tools(now),
      names: string[] = []
    return {
      names,
      run: (name, args, s) => (name === 'docker' ? a : b).run(name, args, s),
      setup(what, rest, s) {
        const kind = what.slice(1)
        if (what === '@docker' && !names.includes('docker')) names.push('docker')
        if (what === '@kube') names.push(...b.names.filter((n) => !names.includes(n)))
        return a.setup!(kind, rest, s) || b.setup!(what, rest, s)
      },
      tick(t) {
        a.tick!(t)
        b.tick!(t)
      },
      fetch: (url) => a.fetch!(url) ?? b.fetch!(url),
    }
  }
  return { plug, registry, docks, crew, kube }
}

// Runs a program of the editor: shell commands, or a file and the commands that use it
export function sail({ lang, code, before }: { lang: Lang; code: string; before: string }): Event[] {
  const { plug } = harbor()
  if (lang === 'shell') return terminal(before, code, plug)
  const { name, setup, commands } = manifest({ lang, before }),
    shell = session(setup, plug)
  shell.put('/home/ann/' + name, { text: code + '\n', owner: 'ann' })
  // If the file itself is refused, the other commands have nothing to work with.
  const list = shell.run(commands[0] ?? '', 'all')
  if (!shell.code()) list.push(...shell.run(commands.slice(1).join('\n'), 'all'))
  // "Dockerfile:3" and "yaml: line 9" point at a line of the edited file.
  return list.map((e) => {
    const m = e.out?.match(/^(?:Dockerfile|dockerfile):(\d+)$|\byaml: line (\d+)/m)
    return m ? { ...e, at: +(m[1] ?? m[2]) } : e
  })
}
