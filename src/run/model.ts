import type { Film } from './flow/film.ts'
import { told as pictured, type Scene } from '../structures/scene.ts'
import { curly } from '../read/quotes.ts'

// Programs that run inside a lesson. Python is MicroPython, SQL is SQLite, JavaScript and web pages
// use the browser's own engine, and C and the shell are small versions from this folder. A Dockerfile
// or a YAML file goes to the practice Docker and Kubernetes in harbor/. Minnow, the language of the
// compiler course, has a compiler of its own in minnow/. Python with threads runs on the machine in
// threads/, which can also try every order of steps. Kernels in CUDA C run on the practice GPU in gpu/.
// Workflow files run on the practice pipeline in flow/. Python for servers runs on the practice cluster in
// cluster/, which draws every message. Python with pictures draws the lists, chains and trees of the
// program itself, with the few functions in shapes/. Python step by step remembers every line that ran,
// with the help of steps/. And in hall/, programs send messages while somebody listens.
export type Lang =
  | 'python'
  | 'js'
  | 'sql'
  | 'html'
  | 'c'
  | 'shell'
  | 'docker'
  | 'yaml'
  | 'minnow'
  | 'threads'
  | 'gpu'
  | 'flow'
  | 'cluster'
  | 'shapes'
  | 'steps'
  | 'hall'
export type Run = {
  touch: 'run'
  lang: Lang
  code: string
  // Runs first and stays folded. For SQL and the shell, these are the tables and files. For a
  // Dockerfile and YAML, "@save web.yaml" names the edited file, and lines with > are the commands
  // that Run executes.
  before: string
  task: string
  // One way to do the task: pieces of the code and what replaces them.
  fix: [from: string, to: string][]
  // What the output has to contain afterward. Between slashes, it's a pattern.
  want: string
}
export type Table = { columns: string[]; rows: (string | number | null)[][]; more?: number }
export type Chart = { kind: 'line' | 'bars'; title: string; rows: [string, number | number[]][] }
export type Cells = { title: string; rows: (string | number)[][] }
// Who did what, one step per row
export type Lanes = {
  title?: string
  names: string[]
  steps: { who: number; say: string; line?: number; kind: string }[]
  more?: number
}
// How a program can end, counted over all orders of its steps or over many runs
export type Orders = {
  total?: string
  runs?: string
  states?: number
  endless?: boolean
  cut?: boolean
  rows: { say: string; count?: string; share?: number; bad?: boolean }[]
  more?: number
}
// A picture made of stones, row by row. `laid` counts the ones that aren’t black.
export type Pic = { title: string; wide: number; cells: (string | null)[]; laid: number }
// What each kernel needed
export type Meter = {
  columns: string[]
  rows: { name: string; values: { say: string; share?: number }[] }[]
}
// Which lanes of a warp took part, one row per line of code
export type Strands = {
  title: string
  rows: { line: number; on: number[]; n: number }[]
  more?: number
}
// The lines of 128 bytes that a warp fetched, with the places it needed
export type Trays = {
  title: string
  rows: { line: number; room: string; write: boolean; trays: { at: number; on: number[] }[] }[]
  more?: number
}
export type Tracks = {
  end: number
  rows: { name: string; bars: { from: number; to: number; say: string; kind: string }[] }[]
}
// One run of a workflow, with its jobs, their steps and what they printed. Times are seconds since the
// run began.
export type Mark = 'ok' | 'bad' | 'soft' | 'skip' | 'stop' | 'wait'
export type Said = { text: string; tone?: 'bad' | 'note' | 'warn' }
export type Stepped = { name: string; state: Mark; from: number; to: number; log: Said[]; why?: string }
export type Job = {
  id: string
  name: string
  needs: string[]
  state: Mark
  // Asked for, started and ended
  ready: number
  from: number
  to: number
  steps: Stepped[]
  why?: string
  room?: string
  kept?: boolean
}
export type Flow = {
  no?: number
  again?: number
  name: string
  file: string
  cause: string
  say: string
  by: string
  sha: string
  state: Mark
  at: number
  took: number
  jobs: Job[]
  // Why there is nothing to see
  why?: string
  // What `$GITHUB_STEP_SUMMARY` collected
  summary?: string[]
  // Whether a pull request may be merged
  checks?: { open: boolean; rows: { name: string; state: Mark; say: string }[] }
  show?: { job: string; step?: string }
}
// What the machines of a practice cluster did: one row per moment, and the messages between the rows
export type Net = {
  names: string[]
  // What each machine knew before anything happened
  first: [who: number, name: string, value: string][]
  rows: [
    time: number,
    who: number,
    kind: string,
    text: string,
    say: string[],
    state: [string, string][],
    bad: string,
  ][]
  links: [from: number, row: number, to: number, end: number, text: string, lost: string][]
  title: string
  more: number
}
// Everything that a program did, one line after the other. Line 0 is the end.
export type Replay = {
  times: [line: number, times: number][]
  // `call` is 0 for the program itself, and then counts through `calls`.
  steps: [line: number, call: number, now: [name: string, value: string][]][]
  calls: [by: number, name: string, given: string, result: string | null, from: number, to: number][]
  total: number
  made: number
}
// What went through the hallway, and what the listener made of it
export type Hall = {
  rows: [
    kind: 'send' | 'say' | 'act',
    who: string,
    to: string,
    text: string,
    note: string,
    tone: 'good' | 'bad' | '',
    // What arrived, if somebody changed it on the way
    instead: string,
  ][]
  reads: string[]
}
export type Fault = { text: string; line?: number }
export type Event = {
  out?: string
  tone?: 'note' | 'bad'
  table?: Table
  chart?: Chart
  grid?: Cells
  // How long a lamp is on and off
  lamp?: [on: boolean, beats: number][]
  lanes?: Lanes
  orders?: Orders
  pic?: Pic
  meter?: Meter
  strands?: Strands
  trays?: Trays
  tracks?: Tracks
  flow?: Flow
  film?: Film
  net?: Net
  // What a program keeps in memory at one moment
  shape?: Scene
  replay?: Replay
  hall?: Hall
  error?: Fault
  // The line of the edited file that an error message names
  at?: number
  started?: boolean
  done?: boolean
}
export const languages: Record<Lang, string> = {
  python: 'Python',
  js: 'JavaScript',
  sql: 'SQL',
  html: 'HTML and CSS',
  c: 'C',
  shell: 'Shell',
  docker: 'Dockerfile',
  yaml: 'YAML',
  minnow: 'Minnow',
  threads: 'Python with threads',
  gpu: 'CUDA C',
  flow: 'Workflow',
  cluster: 'Python on servers',
  shapes: 'Python that draws',
  steps: 'Python, step by step',
  hall: 'Python with a listener',
}

// The fix is written as "old ~> new", one per line. An empty line in the program is kept.
const make =
  (lang: Lang) =>
  (code: string, task = '', fix = '', want = '', before = ''): Run => ({
    touch: 'run',
    lang,
    code: code.replace(/^\n+|\s+$/g, ''),
    before: before.replace(/^\n+|\s+$/g, ''),
    task: curly(task),
    fix: fix
      ? fix
          .trim()
          .split('\n')
          .map((f) => {
            const [from, to] = f.split(/ ~>(?: |$)/)
            return [from.replaceAll('\\n', '\n'), (to ?? '').replaceAll('\\n', '\n')]
          })
      : [],
    want,
  })
export const python = make('python')
export const js = make('js')
export const sql = make('sql')
export const html = make('html')
export const c = make('c')
export const shell = make('shell')
export const docker = make('docker')
export const yaml = make('yaml')
export const minnow = make('minnow')
export const threads = make('threads')
export const gpu = make('gpu')
// The edited file is .github/workflows/ci.yml unless `@save` names another one. The lines in front of it
// tell what happened in the repository, and flow/scene.ts lists them.
export const flow = make('flow')
// A class says what one machine does. `on_save(self, sender, …)` runs when a message called “save” comes
// in, `self.send`, `self.tell` and `self.after` send and wait. The scene around it, such as
// `machines(Server, "A B C")`, `delay(20, 60)` and `crash("A", at=100)`, is explained in cluster/cluster.py.
export const cluster = make('cluster')
// `show(x)` draws what x looks like in memory. Everything it can do is explained in shapes/shapes.py.
export const shapes = make('shapes')
export const withShapes = (file: string, before: string) => ({
  files: { shapes: file },
  before: 'from shapes import *\n' + before,
})
// Everything from `shapes`, and the editor also shows how often each line ran and plays the run back.
// `race`, `lay`, `deck` and `steps` are explained in steps/steps.py.
export const steps = make('steps')
export const withSteps = (files: { shapes: string; steps: string }, before: string) => ({
  files,
  before:
    'from steps import *\nfrom steps import _at_, _see_, _for_, _in_, _out_, _me_, _all_, _done_\n' +
    before,
  last: '_done_()',
})
// `send("Ana", "Ben", message)` goes through a hallway in which somebody listens. `then()` in the setup runs
// after the program. Locks, seals and everything else are explained in hall/hall.py.
export const hall = make('hall')
export const withHall = (file: string, before: string) => ({
  files: { hall: file },
  before: 'from hall import *\n' + before,
  after: 'if "then" in globals(): then()',
  last: '__import__("hall")._done_()',
})
export const onServers = (files: Record<string, string>, before: string, seed: number) => ({
  files,
  before: 'from cluster import *\n' + before,
  after: `__import__('cluster')._go(globals(), ${seed})`,
})

// The lines in front of a Dockerfile or a YAML file: its name, the setup and the commands
export function manifest({ lang, before }: { lang: Lang; before: string }) {
  const lines = before.split('\n')
  return {
    name:
      lines.find((l) => l.startsWith('@save '))?.slice(6) ??
      (lang === 'docker' ? 'Dockerfile' : lang === 'flow' ? '.github/workflows/ci.yml' : 'app.yaml'),
    setup: lines.filter((l) => !/^(@save |> )/.test(l)).join('\n'),
    commands: lines.filter((l) => l.startsWith('> ')).map((l) => l.slice(2)),
  }
}

export const repaired = (r: Run) => r.fix.reduce((s, [from, to]) => s.replace(from, () => to), r.code)
export const lit = (l: NonNullable<Event['lamp']>) =>
  'Lamp: ' + l.map(([on, n]) => (on ? 'light ' : 'dark ') + n).join(', ')
// Every order: 6
// Sold: 2: 2 of 6
export const tally = (o: Orders) => [
  o.runs
    ? `Runs: ${o.runs}`
    : o.total
      ? `Every order: ${o.total}`
      : o.cut
        ? 'Many orders'
        : 'Orders without end',
  ...o.rows.map((r) => r.say + (r.count ? `: ${r.count} of ${o.runs ?? o.total}` : ': possible')),
  ...(o.endless ? ['It can go on forever.'] : []),
]
// The most common colors of a picture, with the number of stones
const colors = (cells: Pic['cells']) => {
  const by = new Map<string, number>()
  for (const c of cells) by.set(c ?? 'leftovers', (by.get(c ?? 'leftovers') ?? 0) + 1)
  const all = [...by].sort((a, b) => b[1] - a[1])
  return all
    .slice(0, 5)
    .map(([c, n]) => `${n} ${c}`)
    .join(', ')
}
// Seconds the way a pipeline shows them: 48s, 2m 5s, 1h 3m
export const lasted = (s: number) => {
  const n = Math.round(s)
  return n >= 3600
    ? `${Math.floor(n / 3600)}h ${Math.floor((n % 3600) / 60)}m`
    : n >= 60
      ? `${Math.floor(n / 60)}m ${n % 60}s`
      : `${n}s`
}
export const ended: Record<Mark, string> = {
  ok: 'success',
  bad: 'failure',
  soft: 'failure that was allowed',
  skip: 'skipped',
  stop: 'canceled',
  wait: 'waiting',
}
const sign: Record<Mark, string> = { ok: '✓', bad: '✗', soft: '!', skip: '–', stop: '■', wait: '…' }
const told = (f: Flow) => [
  f.jobs.length
    ? `${f.name} #${f.no}${f.again ? ` (attempt ${f.again})` : ''} · ${f.cause}: ${ended[f.state]} in ${lasted(f.took)}`
    : `${f.name} · ${f.cause}: no run`,
  ...(f.why ? [f.why] : []),
  ...f.jobs.flatMap((j) => [
    `${sign[j.state]} ${j.name} ${lasted(j.to - j.from)}${j.why ? ' · ' + j.why : ''}`,
    ...j.steps.flatMap((s) => [
      `  ${sign[s.state]} ${s.name} ${lasted(s.to - s.from)}`,
      ...s.log.map((l) => '    ' + l.text),
    ]),
  ]),
  ...(f.summary ?? []),
  ...(f.checks
    ? [
        ...f.checks.rows.map((r) => `${sign[r.state]} ${r.name}: ${r.say}`),
        f.checks.open ? 'Merging is possible.' : 'Merging is blocked.',
      ]
    : []),
]
// What the practice GPU and the practice pipeline show, as text
// The last picture of a history: every commit with what points to it, those that nothing points to in brackets
const seen = (f: Film) =>
  f.frames.at(-1)!.places.flatMap((p) => [
    ...(p.name ? [p.name] : []),
    ...p.rows.map((x) => {
      const text = x.say + (x.tips.length ? ` [${x.tips.map((t) => t.name).join(', ')}]` : '')
      return x.ghost ? `(${text})` : text
    }),
    ...(p.note ? [p.note] : []),
    ...(p.pulls ?? []).map((q) => `#${q.no} ${q.title}: ${q.state}`),
  ])
// 120 B: save milk from Ana · value 5 · “Saved”
const moments = (n: Net) => [
  ...n.rows.map(
    ([t, who, , text, say, state, bad]) =>
      [
        `${t} ${who < 0 ? '' : n.names[who] + ': '}${text}`,
        ...say,
        ...state.map((s) => s.join(' ')),
      ].join(' · ') + (bad ? ' · ' + bad : ''),
  ),
  ...n.links.filter((l) => l[5]).map((l) => `lost: ${l[4]} from ${n.names[l[0]]} to ${n.names[l[2]]}`),
]
// Ana > Ben: “Room 214” (the listener reads it)
const overheard = (h: Hall) => [
  ...h.rows.map(([kind, who, to, text, note, , instead]) =>
    kind === 'send'
      ? `${who} > ${to}: ${text} (the listener ${note})${instead && ` arrives as ${instead}`}`
      : `${kind === 'act' ? 'The listener' : who}: ${text}`,
  ),
  'The listener knows: ' + (h.reads.join(', ') || 'nothing'),
]
const drawn = (e: Event): string[] | undefined =>
  e.hall
    ? overheard(e.hall)
    : e.replay
      ? [...e.replay.times.map(([line, n]) => `line ${line} ran ${n}×`), `${e.replay.total} steps`]
      : e.shape
        ? [...pictured(e.shape), ...(e.shape.note ? [e.shape.note] : [])]
        : e.net
          ? moments(e.net)
          : e.film
            ? seen(e.film)
            : e.flow
              ? told(e.flow)
              : e.pic
                ? [
                    `${e.pic.title}: ${e.pic.laid} of ${e.pic.cells.length} stones, ${colors(e.pic.cells)}`,
                  ]
                : e.meter
                  ? e.meter.rows.map(
                      (r) =>
                        `${r.name}: ` +
                        r.values.map((v, i) => `${e.meter!.columns[i]} ${v.say}`).join(', '),
                    )
                  : e.strands
                    ? e.strands.rows.map(
                        (r) => `line ${r.line}: ${r.on.filter(Boolean).length} of ${r.on.length}`,
                      )
                    : e.trays
                      ? e.trays.rows.map((r) => `line ${r.line}: ${r.trays.length} from ${r.room}`)
                      : e.tracks
                        ? e.tracks.rows.flatMap((r) =>
                            r.bars.map(
                              (b) => `${r.name}: ${b.say} ${Math.round(b.from)} to ${Math.round(b.to)}`,
                            ),
                          )
                        : undefined
// The printed text, with tables written out as rows.
export const printed = (list: Event[]) =>
  list
    .flatMap((e) =>
      e.out !== undefined
        ? [e.out]
        : (drawn(e) ??
          (e.table
            ? [
                e.table.columns.join(' | '),
                ...(e.table.rows.length ? [] : ['no rows']),
                ...e.table.rows.map((r) => r.map((x) => x ?? 'NULL').join(' | ')),
              ]
            : e.grid
              ? e.grid.rows.map((r) => r.join(' '))
              : e.lamp
                ? [lit(e.lamp)]
                : e.lanes
                  ? e.lanes.steps.map((s) => `${e.lanes!.names[s.who]} ${s.say}`)
                  : e.orders
                    ? tally(e.orders)
                    : e.error
                      ? ['Error: ' + e.error.text]
                      : [])),
    )
    .join('\n')
export function reached(want: string, list: Event[]) {
  if (!want) return false
  // The repeated commands of the shell don’t count, only what they print.
  const text = printed(list.filter((e) => e.tone !== 'note')),
    // “^” is the start of any line, but “^(?![^]*word)” means that the word is nowhere in the output.
    pattern = want.match(/^\/(.+)\/$/s)?.[1].replace(/^\^(?=\(\?!\[\^\]\*)/, '(?<![^])')
  return pattern ? new RegExp(pattern, 'm').test(text) : text.includes(want)
}
// Lines that ask to be changed: their comment starts with “try” or “change”.
export const inviting = (line: string) => /(#|\/\/|--|\/\*|<!--)\s*(try|change)\b/i.test(line)

// Tables are written as "pets(name, legs): Rex, 4; Tweety, 2", one per line. Other lines are SQL.
const head = /^(\w+)\(([^)]*)\): *(.*)$/
export function tables(before: string): (Table & { name: string })[] {
  return before.split('\n').flatMap((l) => {
    const m = l.match(head)
    if (!m) return []
    const cell = (s: string) => {
      const x = s.trim()
      return x.toUpperCase() === 'NULL' ? null : /^-?\d+(\.\d+)?$/.test(x) ? +x : x
    }
    return [
      {
        name: m[1],
        columns: m[2].split(',').map((s) => s.trim()),
        rows: m[3] ? m[3].split(';').map((r) => r.split(',').map(cell)) : [],
      },
    ]
  })
}
export const schema = (before: string) =>
  [
    ...tables(before).flatMap((t) => [
      `CREATE TABLE ${t.name}(${t.columns.join(', ')});`,
      ...t.rows.map(
        (r) =>
          `INSERT INTO ${t.name} VALUES (${r.map((x) => (x === null ? 'NULL' : typeof x === 'number' ? x : `'${x.replaceAll("'", "''")}'`)).join(', ')});`,
      ),
    ]),
    ...before.split('\n').filter((l) => l && !head.test(l)),
  ].join('\n')
