import { curly } from '../read/quotes.ts'

// Programs that run inside a lesson. Python is MicroPython, SQL is SQLite, JavaScript and web pages
// use the browser's own engine, and C and the shell are small versions from this folder. A Dockerfile
// or a YAML file goes to the practice Docker and Kubernetes in harbor/. Minnow, the language of the
// compiler course, has a compiler of its own in minnow/. Python with threads runs on the machine in
// threads/, which can also try every order of steps.
export type Lang =
  'python' | 'js' | 'sql' | 'html' | 'c' | 'shell' | 'docker' | 'yaml' | 'minnow' | 'threads'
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

// The lines in front of a Dockerfile or a YAML file: its name, the setup and the commands
export function manifest({ lang, before }: { lang: Lang; before: string }) {
  const lines = before.split('\n')
  return {
    name:
      lines.find((l) => l.startsWith('@save '))?.slice(6) ??
      (lang === 'docker' ? 'Dockerfile' : 'app.yaml'),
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
// The printed text, with tables written out as rows.
export const printed = (list: Event[]) =>
  list
    .flatMap((e) =>
      e.out !== undefined
        ? [e.out]
        : e.table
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
                    : [],
    )
    .join('\n')
export function reached(want: string, list: Event[]) {
  if (!want) return false
  // The repeated commands of the shell don’t count, only what they print.
  const text = printed(list.filter((e) => e.tone !== 'note')),
    pattern = want.match(/^\/(.+)\/$/s)
  return pattern ? new RegExp(pattern[1], 'm').test(text) : text.includes(want)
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
