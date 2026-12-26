import { harbor } from '../run/harbor/index.ts'
import { disk, travel, weight, type Image } from '../run/harbor/images.ts'
import { session, type Plug } from '../run/shell.ts'

// The models behind the first unit of Docker and Kubernetes. Most of them use the same practice Docker as
// the code editor, so that a picture never shows anything a command wouldn’t.

// A computer with Docker on it. `watch` is called whenever its clock moves.
export function yard(setup: string, watch?: (at: number) => void) {
  const made = harbor()
  const plug: Plug = (now) => {
    const t = made.plug(now)
    return {
      ...t,
      tick(ms) {
        t.tick!(ms)
        watch?.(ms)
      },
    }
  }
  return { ...made, shell: session(setup, watch ? plug : made.plug) }
}
export type Yard = ReturnType<typeof yard>
const flat = (s: string) => s.trimEnd().replaceAll('\n', '\\n')
export const files = (all: Record<string, string>) =>
  Object.entries(all)
    .map(([name, text]) => `${name}=${flat(text)}`)
    .join('\n')

// ——— A desk with Docker
export const scale = `page('/', () => 'Hive 4 weighs 31 kg')
listen(3000)
console.log('Ready on port 3000')`
export const megabytes = (i: Image) => disk(i) / 1e6
export const desk = `${files({ 'server.js': scale })}
@docker
@image bees/hives:1 server.js`

// ——— A price tag on every line
export const recipe = `FROM node:24-slim
WORKDIR /app
COPY . .
RUN npm install
CMD ["node", "server.js"]`
const pack = { dependencies: { express: '5', pg: '8', sharp: '0.34' }, devDependencies: { vite: '8' } }
export const workshop = `${files({ 'server.js': scale, 'package.json': JSON.stringify(pack) })}
@docker`
export type Tag = { no: number; cached: boolean; secs: number; size: number }
// The last build, which TypeScript would otherwise believe to be missing
const lately = (y: Yard) => y.docks.seen.built
export type Built = { tags: Tag[]; secs: number; mb: number; bad?: { no: number; say: string } }
export function bake(y: Yard, text: string): Built {
  y.shell.put('/home/ann/Dockerfile', { text: text + '\n', owner: 'ann' })
  y.docks.seen.built = undefined
  const said = y.shell
    .run('docker build -t hives .', false)
    .map((e) => e.out ?? e.error?.text ?? '')
    .join('\n')
  const b = lately(y)
  if (y.shell.code() || !b) {
    const lines = said.split('\n').filter(Boolean)
    return {
      tags: [],
      secs: 0,
      mb: 0,
      bad: { no: +(said.match(/^[Dd]ockerfile:(\d+)/m)?.[1] ?? 0), say: lines.at(-1) ?? '' },
    }
  }
  return {
    tags: b.steps.map((s) => ({ no: s.line!.no, cached: s.cached, secs: s.secs, size: s.size })),
    secs: b.secs,
    mb: disk(b.image) / 1e6,
  }
}
// What people do all day between two builds
export function edit(y: Yard, what: 'code' | 'library', n: number) {
  if (what === 'code')
    y.shell.put('/home/ann/server.js', { text: `${scale}\n// change ${n}\n`, owner: 'ann' })
  else {
    const extra = ['ms', 'react', 'react-dom'].slice(0, n)
    const more = Object.fromEntries(extra.map((k) => [k, '1']))
    y.shell.put('/home/ann/package.json', {
      text: JSON.stringify({ ...pack, dependencies: { ...pack.dependencies, ...more } }),
      owner: 'ann',
    })
  }
}

// ——— An X-ray of the suitcase
export const bases = [
  ['node:24', 'Full Node'],
  ['node:24-slim', 'Slim'],
  ['node:24-alpine', 'Alpine'],
  ['gcr.io/distroless/nodejs24', 'Distroless'],
] as const
export type Pack = { base: number; two: boolean; ignore: boolean }
export const packing = ({ base, two }: Pack) => {
  const name = bases[base][0],
    // Without npm inside, nothing can be built there. So this one always needs a second stage.
    split = two || base === 3,
    start = base === 3 ? 'CMD ["dist/server.js"]' : 'CMD ["node", "dist/server.js"]'
  return split
    ? `FROM node:24 AS build
WORKDIR /app
COPY . .
RUN npm install && npm run build

FROM ${name}
WORKDIR /app
COPY --from=build /app/dist ./dist
${start}`
    : `FROM ${name}
WORKDIR /app
COPY . .
RUN npm install && npm run build
${start}`
}
export type Block = { name: string; mb: number; need: 'yes' | 'no' | 'danger'; say: string }
const known: [RegExp, Omit<Block, 'mb'>][] = [
  [/^ADD (debian|alpine|only)/, { name: 'System', need: 'yes', say: 'The files a program expects.' }],
  [
    /compilers/,
    { name: 'Compilers', need: 'no', say: 'For building. When the program runs, they only lie around.' },
  ],
  [/node$/, { name: 'Node', need: 'yes', say: 'It runs your program.' }],
]
const inside: [RegExp, Omit<Block, 'mb'>][] = [
  [/^\/app\/\.git\//, { name: '.git', need: 'no', say: 'The whole history of the project.' }],
  [/^\/app\/\.env$/, { name: '.env', need: 'danger', say: 'The password of the database.' }],
  [
    /^\/app\/photos\//,
    { name: 'Photos', need: 'no', say: 'Pictures for the flyer. Nobody needs them.' },
  ],
  [/node_modules/, { name: 'Libraries', need: 'no', say: 'They’re already built into dist.' }],
  [/./, { name: 'Your program', need: 'yes', say: 'The reason for all of this.' }],
]
export function xray(p: Pack) {
  const pack = {
    scripts: { build: 'vite build' },
    dependencies: { express: '5', sharp: '1', pg: '8' },
    devDependencies: { vite: '8', typescript: '6', eslint: '9' },
  }
  const y = yard(`${files({
    Dockerfile: packing(p),
    'package.json': JSON.stringify(pack),
    'src/server.js': scale,
    '.env': 'DB_PASSWORD=honey',
    ...(p.ignore && { '.dockerignore': '.git\n.env\nphotos\nnode_modules' }),
  })}
.git/
photos/
@file .git/pack 84M
@file photos/hives.tif 61M
@docker`)
  y.shell.run('docker build -t hives .', false)
  const image = y.docks.seen.built!.image,
    blocks: Block[] = []
  const add = (b: Omit<Block, 'mb'>, bytes: number) => {
    const had = blocks.find((x) => x.name === b.name)
    if (had) had.mb += bytes / 1e6
    else blocks.push({ ...b, mb: bytes / 1e6 })
  }
  for (const l of image.layers) {
    const base = l.old && known.find(([r]) => r.test(l.by))
    if (base) add(base[1], l.size)
    else for (const [path, f] of l.files) if (f) add(inside.find(([r]) => r.test(path))![1], f.size)
  }
  // Docker keeps a layer twice: packed, as it came, and unpacked. `docker image ls` counts both.
  const both = disk(image) / weight(image)
  for (const b of blocks) b.mb *= both
  return { mb: disk(image) / 1e6, sent: travel(image) / 1e6, blocks, holes: image.holes }
}
export const wifi = 40 // megabits per second in the café

// ——— Sheets of glass
export const panes = [
  { name: 'Node and its system', has: ['node'] },
  { name: 'Libraries', has: ['express'] },
  { name: 'Your code', has: ['server.js', 'page.html'] },
] as const
export const things = ['node', 'express', 'server.js', 'page.html'] as const
export type Thing = (typeof things)[number]
export type Glass = {
  top: Partial<Record<Thing, 'changed' | 'gone'>>
  // Notes on the top sheet, notes in the volume, and those that no longer exist
  notes: number
  jar: number
  lost: number
  // Whether this box has a volume, and whether the next one will get one
  pipe: boolean
  next: boolean
  box: number
  // Notes that were written by an earlier box
  old: number
}
export const glass = (): Glass => ({
  top: {},
  notes: 0,
  jar: 0,
  lost: 0,
  pipe: false,
  next: false,
  box: 1,
  old: 0,
})
export const touch = (g: Glass, t: Thing, how: 'changed' | 'gone'): Glass => ({
  ...g,
  top: { ...g.top, [t]: how },
})
export const save = (g: Glass): Glass =>
  g.pipe ? { ...g, jar: g.jar + 1 } : { ...g, notes: g.notes + 1 }
export const replace = (g: Glass): Glass => ({
  ...glass(),
  jar: g.jar,
  lost: g.lost + g.notes,
  pipe: g.next,
  next: g.next,
  box: g.box + 1,
  old: g.next ? g.jar : 0,
})
// What the program finds when it looks through all sheets from above
export const sees = (g: Glass) => ({
  files: things.map((t) => ({ t, state: g.top[t] ?? 'there' })),
  notes: g.pipe ? g.jar : g.notes,
})

// ——— The switchboard
export const people = ['web', 'api', 'db'] as const
export type Who = (typeof people)[number]
export const rails = ['front', 'back'] as const
export type Rail = (typeof rails)[number]
export type Board = {
  plugs: Record<Who, Rail[]>
  doors: Who[]
  // The address under which web looks for the API
  call: 'localhost' | 'api'
  // Whether the API answers everybody or only itself
  ear: 'all' | 'self'
}
export const patch = (): Board => ({
  plugs: { web: ['front'], api: ['front'], db: ['front'] },
  doors: ['web', 'db'],
  call: 'localhost',
  ear: 'all',
})
export const inner = { web: 3000, api: 3000, db: 5432 }
export const outer = { web: 8080, api: 8081, db: 5432 }
const meet = (b: Board, x: Who, y: Who) => b.plugs[x].some((r) => b.plugs[y].includes(r))
export type Hop = { from: string; to: string; ok: boolean; say: string }
export function open(b: Board): { hops: Hop[]; page: boolean; spare: string[] } {
  const hops: Hop[] = []
  const go = (from: string, to: string, bad: string | false) => {
    hops.push({ from, to, ok: !bad, say: bad || 'answers' })
    return !bad
  }
  const page =
    go(
      'Browser',
      'localhost:8080',
      !b.doors.includes('web') && 'connection refused. Nothing on your computer listens there.',
    ) &&
    go(
      'web',
      b.call + ':3000/weight',
      b.call === 'localhost'
        ? 'not found. localhost is web itself, and it has no such page.'
        : !meet(b, 'web', 'api')
          ? 'unknown name. They have no network in common.'
          : b.ear === 'self' &&
            'connection refused. The api runs, but it only listens to calls from inside its own box.',
    ) &&
    go('api', 'db:5432', !meet(b, 'api', 'db') && 'unknown name. They have no network in common.')
  const spare = [
    ...(b.doors.includes('db') ? ['The database can be reached from outside.'] : []),
    ...(b.doors.includes('api') ? ['The api has a door that nobody needs.'] : []),
    ...(meet(b, 'web', 'db') ? ['web could talk to the database directly.'] : []),
  ]
  return { hops, page, spare }
}

// ——— One file for everything
export const composed = `services:
  web:
    image: bees/web:1
    ports: ["8080:3000"]
    depends_on: [api]
  api:
    image: bees/api:1
    depends_on: [db]
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_PASSWORD: honey
`
const checked = `    healthcheck:
      test: pg_isready -U postgres
      interval: 2s
`
const patient = `    depends_on:
      db:
        condition: service_healthy
`
const again = `    restart: on-failure
`
export const extras = {
  check: { say: 'Ask db whether it’s ready', text: checked, after: '      POSTGRES_PASSWORD: honey\n' },
  wait: { say: 'Let api wait until it is', text: patient, instead: '    depends_on: [db]\n' },
  again: { say: 'Restart api when it dies', text: again, after: '    image: bees/api:1\n' },
} as const
export type Extra = keyof typeof extras
export const holds = (text: string, k: Extra) => text.includes(extras[k].text)
export function swap(text: string, k: Extra) {
  const e = extras[k],
    old = 'instead' in e ? e.instead : ''
  if (text.includes(e.text)) return text.replace(e.text, old)
  if ('instead' in e) return text.replace(e.instead, e.text)
  return text.replace(e.after, e.after + e.text)
}
export const parts = ['web', 'api', 'db'] as const
export type State = '-' | 'made' | 'starting' | 'ready' | 'dead'
export type Reel = {
  // The state of each part, for each half second
  rows: Record<string, State[]>
  said: string
  bad: boolean
  crashes: number
  page: string
  first: number
}
const sources = {
  'web.js': `page('/', () => get('http://api:3000/'))
listen(3000)`,
  'api.js': `connect('db', 5432)
page('/', () => 'Hive 4 weighs 31 kg')
listen(3000)`,
}
export const frame = 500
export function start(text: string, secs = 14): Reel {
  const rows: Reel['rows'] = {}
  let from = -1,
    first = -1
  const list = () => [...new Set([...parts, ...y.docks.boxes.map((c) => c.service ?? c.name)])]
  const watch = (at: number) => {
    if (!y?.docks.boxes.length) return
    if (from < 0) from = at
    const n = Math.floor((at - from) / frame)
    for (const name of list()) {
      const c = y.docks.boxes.find((x) => x.service === name),
        row = (rows[name] ??= [])
      const now: State = !c
        ? '-'
        : c.state === 'created'
          ? 'made'
          : c.state !== 'running'
            ? 'dead'
            : c.box!.proc.ports.size
              ? 'ready'
              : 'starting'
      while (row.length < n) row.push(row.at(-1) ?? now)
      if (row.length === n) row.push(now)
      // A crash may be shorter than a frame. It stays visible anyway.
      else if (now === 'dead') row[n] = 'dead'
    }
    if (first < 0 && y.docks.fetch('localhost:8080')?.status === 200) first = (at - from) / 1000
  }
  const y: Yard = yard(
    `${files({ ...sources, 'compose.yaml': text })}
@docker
@image bees/web:1 web.js
@image bees/api:1 api.js`,
    watch,
  )
  const said = y.shell
    .run('docker compose up -d', false)
    .map((e) => e.out ?? e.error?.text ?? '')
    .join('\n')
  const bad = y.shell.code() !== 0
  if (y.docks.boxes.length) while (y.shell.clock() - from < secs * 1000) y.shell.wait(frame)
  const api = y.docks.boxes.find((c) => c.service === 'api')
  const crashes = api
    ? api.before.filter((l) => l.bad && /^Error|ECONN|Error:/.test(l.text)).length +
      +(api.state === 'exited' && api.code > 0)
    : 0
  const answer = y.docks.fetch('localhost:8080')
  return {
    rows,
    said,
    bad,
    crashes,
    first,
    page: !answer
      ? 'Nothing answers on port 8080.'
      : answer.status === 200
        ? answer.body
        : answer.body === 'reset'
          ? 'The connection was closed.'
          : `Error ${answer.status}`,
  }
}
