// Programs that run inside a lesson. Python is MicroPython, SQL is SQLite, JavaScript and web pages
// use the browser's own engine, and C and the shell are small versions from this folder.
export type Lang = 'python' | 'js' | 'sql' | 'html' | 'c' | 'shell'
export type Run = {
  touch: 'run'
  lang: Lang
  code: string
  // Runs first and stays folded. For SQL and the shell, these are the tables and files.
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
export type Fault = { text: string; line?: number }
export type Event = {
  out?: string
  tone?: 'note' | 'bad'
  table?: Table
  chart?: Chart
  grid?: Cells
  error?: Fault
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
}

const curly = (s: string) =>
  s
    .replace(/(^|[\s(])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/'/g, '’')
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

export const repaired = (r: Run) => r.fix.reduce((s, [from, to]) => s.replace(from, () => to), r.code)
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
