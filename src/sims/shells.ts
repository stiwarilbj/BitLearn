import { bytes, session, type Session } from '../run/shell.ts'

// Models behind the simulators of the terminal course. Whatever a real shell can answer is asked
// of the shell in src/run/shell.ts, so the simulators and the live terminal can't disagree.
export const said = (s: Session, line: string) =>
  s
    .run(line, false)
    .map((e) => e.out ?? e.error?.text ?? '')
    .join('\n')

// Walking a path, piece by piece
export const places = [
  ['/', 0, 200],
  ['/etc', 1, 60],
  ['/home', 1, 190],
  ['/var', 1, 320],
  ['/home/ann', 2, 140],
  ['/home/ben', 2, 240],
  ['/var/log', 2, 330],
  ['/home/ann/music', 3, 50],
  ['/home/ann/photos', 3, 160],
  ['/home/ben/shared', 3, 270],
  ['/home/ann/photos/paris', 4, 100],
  ['/home/ann/photos/rome', 4, 215],
] as const
const known = new Set<string>(places.map((p) => p[0]))
export type Walk = { stops: string[]; pieces: string[]; lost?: string }
export function stroll(from: string, path: string): Walk {
  const pieces = path.split('/').filter((x, i) => x || (!i && path[0] === '/'))
  let at = from
  const stops = [from]
  for (const [i, p] of pieces.entries()) {
    if (!i && p === '') at = '/'
    else if (!i && p === '~') at = '/home/ann'
    else if (p === '..') at = at.slice(0, at.lastIndexOf('/')) || '/'
    else if (p !== '.') {
      const next = (at === '/' ? '' : at) + '/' + p
      if (!known.has(next)) return { stops, pieces, lost: p }
      at = next
    }
    stops.push(at)
  }
  return { stops, pieces }
}
// The shortest way between two folders without starting at the top
export function relative(from: string, to: string) {
  const [a, b] = [from, to].map((p) => p.split('/').filter(Boolean))
  let same = 0
  while (same < a.length && same < b.length && a[same] === b[same]) same++
  return [...a.slice(same).map(() => '..'), ...b.slice(same)].join('/') || '.'
}

// Files to catch with a pattern. A star marks the ones that are wanted.
export const catches = {
  photos: 'cat.jpg* cat.png cat-2.jpg* dog.jpg* dog.txt notes.txt sea.jpeg todo.md trip.jpg*',
  logs: 'app-01.log* app-02.log* app-03.log* app-10.log app-11.log app.log db-01.log readme.txt',
  mixed: 'report.pdf report-1.pdf* report-2.pdf* report-9.pdf* report-10.pdf report-a.pdf reports.txt',
}
export function caught(kind: keyof typeof catches, pattern: string) {
  const files = catches[kind]
    .split(' ')
    .map((f) => ({ name: f.replace('*', ''), want: f.endsWith('*') }))
  const s = session(files.map((f) => f.name + '=').join('\n'))
  let words: string[] = []
  // A line that isn't finished yet catches nothing.
  try {
    words = s.words('ls ' + pattern).slice(1)
  } catch {
    words = []
  }
  return files.map((f) => ({ ...f, hit: words.includes(f.name) }))
}

// Nine switches as a number
export const octal = (mode: number) => mode.toString(8).padStart(3, '0')
export const letters = (mode: number) =>
  [6, 3, 0]
    .map((s) => ['r', 'w', 'x'].map((c, i) => ((mode >> s) & (4 >> i) ? c : '-')).join(''))
    .join('')

// Programs that run at the same time and react to signals in their own way
export type Job = {
  pid: number
  name: string
  cpu: number
  // Unsaved work, in minutes
  open: number
  state: 'running' | 'paused' | 'ending' | 'gone'
  left: number
  deaf?: boolean
  port?: number
}
export const jobs = (): Job[] => [
  { pid: 501, name: 'shop --port 8080', cpu: 22, open: 0, state: 'running', left: 0, port: 8080 },
  { pid: 614, name: 'write letter.txt', cpu: 3, open: 45, state: 'running', left: 0 },
  { pid: 733, name: 'convert film.mov', cpu: 61, open: 0, state: 'running', left: 0, deaf: true },
  { pid: 840, name: 'backup photos', cpu: 14, open: 0, state: 'running', left: 0 },
]
export type Signal = 'TERM' | 'KILL' | 'STOP' | 'CONT'
export const signal = (list: Job[], pid: number, how: Signal) =>
  list.map((j): Job => {
    if (j.pid !== pid || j.state === 'gone') return j
    if (how === 'KILL') return { ...j, state: 'gone' }
    if (how === 'STOP') return { ...j, state: 'paused' }
    if (how === 'CONT') return { ...j, state: j.state === 'paused' ? 'running' : j.state }
    // A paused program finds the message when it wakes up.
    return j.deaf || j.state === 'paused' ? j : { ...j, state: 'ending', left: 2 }
  })
// One second. Programs that were asked to stop save their work first.
export const second = (list: Job[]) =>
  list.map((j): Job =>
    j.state !== 'ending'
      ? j
      : j.left > 1
        ? { ...j, left: j.left - 1, open: 0 }
        : { ...j, state: 'gone', open: 0 },
  )
export const busy = (list: Job[]) =>
  list.reduce((s, j) => s + (j.state === 'running' || j.state === 'ending' ? j.cpu : 0), 0)

// Commands joined with ;, && and ||
export type Join = ';' | '&&' | '||'
export function relay(joins: Join[], ok: boolean[], strict = false) {
  let code = 0,
    over = false
  const ran = ok.map((fine, i) => {
    const join = joins[i - 1]
    if (over || (i && join === '&&' && code) || (i && join === '||' && !code)) return false
    code = fine ? 0 : 1
    // `set -e` stops after a failure that nothing deals with.
    if (code && strict && (joins[i] ?? ';') === ';') over = true
    return true
  })
  return { ran, code }
}

// What fills a disk of 40 GB. `use` says what depends on it.
export type Heap = {
  name: string
  folder: string
  size: number
  kind: 'log' | 'old' | 'copy' | 'data' | 'system'
  held?: boolean
  gone?: boolean
  packed?: boolean
}
export const heaps = (): Heap[] => [
  { name: 'system', folder: '/usr', size: 9.6, kind: 'system' },
  { name: 'orders.db', folder: '/var/lib', size: 6.4, kind: 'data' },
  { name: 'app.log', folder: '/var/log', size: 11.2, kind: 'log', held: true },
  { name: 'app.log.1', folder: '/var/log', size: 5.8, kind: 'old' },
  { name: 'export.csv', folder: '/tmp', size: 3.4, kind: 'copy' },
  { name: 'photos.tar', folder: '/home/ann', size: 3.6, kind: 'copy' },
]
export const room = 40
export const weight = (h: Heap) => (h.gone ? 0 : h.packed ? h.size / 10 : h.size)
// Deleted files that a program still has open keep their space.
export const ghost = (list: Heap[]) => list.reduce((s, h) => s + (h.gone && h.held ? h.size : 0), 0)
export const filled = (list: Heap[]) => list.reduce((s, h) => s + weight(h), 0) + ghost(list)

// The five fields of a schedule, as cron reads them
const spans = [60, 24, 31, 12, 7] as const
export function field(s: string, i: number): number[] | undefined {
  const from = i === 2 || i === 3 ? 1 : 0,
    top = from + spans[i] - 1
  const out = new Set<number>()
  for (const part of s.split(',')) {
    const m = part.match(/^(\*|\d+)(?:-(\d+))?(?:\/(\d+))?$/)
    if (!m) return
    const a = m[1] === '*' ? from : +m[1],
      b = m[1] === '*' ? top : m[2] ? +m[2] : m[3] ? top : a,
      step = +(m[3] ?? 1)
    // Sunday may be written as 0 or 7.
    if (a < from || b > (i === 4 ? 7 : top) || a > b || !step) return
    for (let v = a; v <= b; v += step) out.add(i === 4 ? v % 7 : v)
  }
  return [...out].sort((a, b) => a - b)
}
export function schedule(line: string) {
  const parts = line.trim().split(/\s+/)
  if (parts.length !== 5) return
  const lists = parts.map(field)
  if (lists.some((l) => !l)) return
  const [minutes, hours, days, months, week] = lists as number[][]
  return { minutes, hours, days, months, week, anyDay: parts[2] === '*', anyWeek: parts[4] === '*' }
}
export type Plan = NonNullable<ReturnType<typeof schedule>>
// Whether it runs on a date. With both a day of the month and a weekday, one of them is enough.
export function due(p: Plan, day: number, month: number, weekday: number) {
  const [a, b] = [p.days.includes(day), p.week.includes(weekday)]
  return p.months.includes(month) && (p.anyDay ? b : p.anyWeek ? a : a || b)
}

// A log that grows while somebody looks at it
export type Look = 'cat' | 'head' | 'tail' | 'follow'
export const news = (i: number) =>
  i % 23 === 17
    ? `ERROR order ${1000 + i} is lost`
    : `INFO  order ${1000 + i} paid $${20 + ((i * 37) % 80)}`
// What is on the screen: [first line, last line], counted from 0
export function view(how: Look, atStart: number, now: number): [number, number] {
  if (how === 'head') return [0, Math.min(10, atStart)]
  if (how === 'cat') return [0, atStart]
  return [Math.max(0, atStart - 10), how === 'follow' ? now : atStart]
}

// Columns to print, a filter and a sum, written as an awk program
export const sales = `Ben 24 shoes paid
Cleo 90 coat paid
Dan 12 socks open
Ben 45 hat paid
Eve 60 shoes open
Cleo 15 socks paid`
export function awkFor(o: { cols: number[]; least: number; paid: boolean; sum: boolean; by: boolean }) {
  const rules = [o.least ? `$2 >= ${o.least}` : '', o.paid ? '$4 == "paid"' : '']
    .filter(Boolean)
    .join(' && ')
  const gap = rules ? rules + ' ' : ''
  if (o.by && o.sum) return `${gap}{ sum[$1] += $2 } END { for (name in sum) print name, sum[name] }`
  if (o.sum) return `${gap}{ sum += $2 } END { print sum }`
  return `${gap}{ print ${o.cols.length ? o.cols.map((c) => '$' + c).join(', ') : '$0'} }`
}

// Folders of the search path, and which programs lie in them
export const shelves = {
  '~/bin': { backup: '1.0', python: '3.14' },
  '/usr/local/bin': { python: '3.12', node: '24.1' },
  '/usr/bin': { ls: '9.4', grep: '3.11', python: '3.9' },
  '/opt/tools': { deploy: '2.0' },
} as Record<string, Record<string, string>>
export function lookUp(path: string[], name: string) {
  const at = path.findIndex((d) => name in shelves[d])
  return at < 0
    ? { tries: path.length }
    : { tries: at + 1, folder: path[at], version: shelves[path[at]][name] }
}

// A cleaning script in four variants, and three things that can go wrong
export const cleaner = (o: { quotes: boolean; strict: boolean; echo: boolean }) => {
  const q = o.quotes ? '"' : ''
  return [
    '#!/bin/bash',
    ...(o.strict ? ['set -eu'] : []),
    `cd ${q}$FOLDER${q}`,
    `${o.echo ? 'echo ' : ''}rm -r *`,
  ].join('\n')
}
export const mishaps = {
  fine: { name: 'All is well', set: 'FOLDER=/home/ann/trash' },
  empty: { name: 'FOLDER is not set', set: '' },
  typo: { name: 'A folder that isn’t there', set: 'FOLDER=/home/ann/trahs' },
  space: { name: 'A space in the name', set: "FOLDER='/home/ann/old trash'" },
}
export type Mishap = keyof typeof mishaps
export function clean(o: { quotes: boolean; strict: boolean; echo: boolean }, how: Mishap) {
  const s = session(`thesis.txt=four years of work
photos/wedding.jpg=(two happy people)
trash/a.tmp=x
trash/b.tmp=x
old trash/c.tmp=x`)
  s.run("cat > clean.sh <<'END'\n" + cleaner(o) + '\nEND\nchmod +x clean.sh', false)
  const was = s.entries().map((e) => e.path)
  const out = said(s, mishaps[how].set + (mishaps[how].set ? ' ' : '') + './clean.sh')
  const now = new Set(s.entries().map((e) => e.path)),
    code = s.code()
  const files = was
    .filter((p) => /\.(txt|jpg|tmp)$/.test(p))
    .map((p) => ({ name: p.replace('/home/ann/', ''), gone: !now.has(p), trash: p.endsWith('.tmp') }))
  return { out, code, files }
}
export { bytes, session, type Session }
