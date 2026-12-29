import { awk } from './awk.ts'
import type { Event } from './model.ts'
import { wires } from './net.ts'

// A small Linux shell with files in memory. Pipes, redirects, links and permissions follow the real
// rules, and the tests compare its output with bash.
type Node = {
  id: number
  kind: 'file' | 'dir' | 'link'
  mode: number
  links: number
  text: string
  kids: Map<string, Node>
  owner: string
  group: string
  // What a tar file holds
  pack?: [string, Node][]
  // The times and owners written into it. The same files with another date are different bytes.
  stamp?: string
  // Large files only have a size. Nobody needs two gigabytes of text.
  bulk?: number
  // Days since the last change
  days: number
  // The moment of the last change, and the one that a tar file has written down for it
  at: number
  noted?: string
}
export type Result = { out: string; err: string; code: number }
// A file on its way from one machine to another
export type Parcel = {
  text: string
  raw: string
  size: number
  owner: string
  group?: string
  pack?: [string, Node][]
  stamp?: string
}
type Env = {
  cwd: string
  vars: Map<string, string>
  exported: Set<string>
  code: number
  over?: boolean
  // What a script was started with, and the options from `set`
  args: string[]
  opts: Set<string>
  // Lines that `read` hasn't taken yet
  lines?: { text: string }
  // Inside the test of an `if`, a failure is an answer and doesn't end the script.
  calm?: number
  jump?: 'break' | 'continue' | 'return'
}
type Word = { s: string; q: boolean }[]
type Into = { op: string; to: Word }[]
type Cmd =
  | { k: 'run'; words: Word[]; into: Into }
  | { k: 'for'; name: string; words: Word[]; body: Step[]; into: Into }
  | { k: 'while'; test: Step[]; body: Step[]; until: boolean; into: Into }
  | { k: 'if'; test: Step[]; yes: Step[]; no: Step[]; into: Into }
  | { k: 'group'; body: Step[]; into: Into; here?: boolean }
  | { k: 'case'; word: Word; ways: { when: Word[]; body: Step[] }[]; into: Into }
  | { k: 'function'; name: string; body: Step[] }
type Step = {
  pipe: Cmd[]
  parts: string[]
  when: '' | '&&' | '||'
  source: string
  not?: boolean
  back?: boolean
}
export type Proc = {
  pid: number
  user: string
  cpu: number
  mem: number
  name: string
  // Doesn't react to a polite request to stop
  deaf?: boolean
  job?: number
  source?: string
}
export type Entry = {
  path: string
  name: string
  depth: number
  kind: 'file' | 'dir' | 'link'
  mode: number
  size: number
  owner: string
  id: number
  days: number
}
export type Stage = { source: string; out: string; err: string; code: number }

const ann = '/home/ann'
export { ann as home }
class Stop extends Error {}
// Ends a script the way `set -u` and `${name:?}` do
class Quit extends Error {}
// Today is a Thursday, shortly before nine.
const today = Date.UTC(2026, 11, 24, 8, 54, 0)
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),
  weekdays = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ')
const two = (n: number) => String(n).padStart(2, '0')
const units: Record<string, number> = { K: 1024, M: 1024 ** 2, G: 1024 ** 3, T: 1024 ** 4 }
export const bytes = (s: string) => {
  const m = s.trim().match(/^([\d.]+)([KMGT]?)/i)
  return m ? Math.round(+m[1] * (units[m[2].toUpperCase()] ?? 1)) : 0
}
// 2254857830 is 2.1G. Like the real tools, this never makes a file look smaller than it is.
export const human = (n: number) => {
  const [name, one] = (Object.entries(units) as [string, number][]).findLast((u) => n >= u[1]) ?? ['', 1]
  const v = n / one
  return name && v < 10 ? (Math.ceil(v * 10 - 1e-9) / 10).toFixed(1) + name : Math.ceil(v - 1e-9) + name
}
// Commands that belong to the shell itself. All others are programs in /usr/bin.
const inside = new Set(
  'cd echo pwd export unset set shift alias unalias type exit test [ [[ read kill jobs history wait fg printf true false : exec source . clear help break continue return local let command umask time'.split(
    ' ',
  ),
)
const absent = new Set(
  'vim vi nano emacs git docker apt brew python python3 node npm ssh scp rsync make gcc journalctl htop watch wget su passwd zip unzip'.split(
    ' ',
  ),
)
// One line for each tool, for `man` and for finishing words with Tab
export const manual: Record<string, string> = {
  alias: 'give a long command a short name',
  awk: 'work on the columns of a text',
  basename: 'the last part of a path',
  cat: 'print files, one after the other',
  cd: 'go to another folder',
  chmod: 'change who may read, write or run a file',
  chown: 'give a file to somebody else',
  clear: 'empty the screen',
  cp: 'copy files (-r for whole folders)',
  curl: 'ask a web address for its answer',
  cut: 'keep some columns (-d separator, -f number)',
  date: 'print the date and time',
  df: 'show how full the disk is (-h in readable units)',
  diff: 'show the lines in which two files differ',
  dirname: 'a path without its last part',
  du: 'show how much space files take (-s sum, -h readable)',
  echo: 'print some text',
  env: 'list the variables that programs get to see',
  exit: 'leave the shell or a script',
  export: 'let other programs see a variable',
  file: 'say what kind of file this is',
  find: 'look for files by name, size or age',
  grep: 'print the lines that contain a pattern',
  gzip: 'make a file smaller',
  head: 'print the first lines (-n how many)',
  history: 'list the commands you have typed',
  jobs: 'list what runs in the background',
  kill: 'ask a program to stop (-9 leaves it no choice)',
  less: 'read a long file page by page',
  ln: 'give a file a second name (-s for a signpost)',
  ls: 'list what is in a folder (-l details, -a hidden files)',
  lsof: 'list open files and the programs that hold them',
  man: 'explain a command',
  mkdir: 'make a folder (-p with all folders above it)',
  mv: 'move or rename files',
  nl: 'number the lines',
  pgrep: 'find programs by name',
  pkill: 'stop programs by name',
  printenv: 'print a variable that programs get to see',
  nohup: 'keep a command running after the terminal closes',
  printf: 'print text in a fixed form',
  ps: 'list running programs (aux for all of them)',
  pwd: 'print the folder you are in',
  read: 'take one line of input into a variable',
  rev: 'turn each line around',
  rm: 'delete files for good (-r for folders)',
  rmdir: 'delete an empty folder',
  sed: 'replace text in every line',
  seq: 'count from one number to another',
  set: 'change how the shell behaves (-e, -u)',
  sleep: 'wait some seconds',
  sort: 'put lines in order (-n numbers, -r backward)',
  source: 'run a script in this very shell',
  ss: 'list the ports that programs listen on',
  stat: 'print everything known about a file',
  sudo: 'run a command as the administrator',
  systemctl: 'start, stop or restart a service, or ask for its status',
  tac: 'print lines from last to first',
  tar: 'pack files into one (-czf), list (-tzf) or unpack them (-xzf)',
  tail: 'print the last lines (-n how many)',
  tee: 'write to a file and pass the text on',
  test: 'check a file or a value, for use with if',
  touch: 'make an empty file, or mark one as just changed',
  tr: 'swap or delete single letters',
  tree: 'draw the folders below this one',
  truncate: 'cut a file to a size (-s 0 empties it)',
  type: 'say what a command really is',
  uniq: 'drop repeated neighbors (-c counts them)',
  uptime: 'say how long the machine runs and how busy it is',
  wc: 'count lines, words and bytes (-l only lines)',
  which: 'say where a program lies',
  whoami: 'print your user name',
  xargs: 'turn lines into arguments',
}
// All programs that lie in /usr/bin
const tools: Record<string, string> = {
  ...Object.fromEntries(Object.entries(manual).filter(([k]) => !inside.has(k))),
  chgrp: 'give a file to another group',
  column: 'line up columns',
  groups: 'list the groups you belong to',
  gunzip: 'unpack a file',
  hostname: 'print the name of this machine',
  id: 'print who you are',
  more: 'read a long file page by page',
  netstat: 'list the ports that programs listen on',
  comm: 'compare two sorted files line by line',
  readlink: 'print where a signpost points',
  ping: 'send small packets and time the answers',
  dig: 'ask for the address behind a name',
  traceroute: 'list the routers on the way',
  whois: 'look up who owns a name',
  realpath: 'print the full path of a file',
  top: 'show the busiest programs',
  uname: 'print the kind of system',
  zcat: 'print a packed file',
  bash: 'run a script or another shell',
  sh: 'run a script or another shell',
}
const long: Record<string, string> = {
  all: 'a',
  recursive: 'r',
  'human-readable': 'h',
  'ignore-case': 'i',
  count: 'c',
  'line-number': 'n',
  force: 'f',
}
const short = (l: string) => l.replace(/\s+#.*/, '')

// More commands for the shell, such as `docker` and `kubectl`. They live in a folder of their own and only
// load where they're needed.
export type Hands = {
  cwd: string
  env: Record<string, string>
  stdin: string
  // Files, as this shell sees them
  text: (path: string) => string | undefined
  // `size` is for files that are too big to be written out
  write: (path: string, text: string, size?: number) => void
  remove: (path: string) => void
  // The bytes, which differ from the text for a tar file
  raw: (path: string) => string | undefined
  // Names of the variables that programs get to see
  exported: string[]
  list: (path: string) => [string, { text: string; size: number }][]
  shell: (code: string) => Result
  // Lets time pass while a command waits
  wait: (ms: number) => void
}
// What curl -i says after the number
const spoken: Record<string, string> = {
  200: 'OK',
  404: 'Not Found',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
}
export type Tools = {
  names: string[]
  run: (name: string, args: string[], s: Hands) => Result | undefined
  // Lines of the setup that start with @
  setup?: (what: string, rest: string[], s: Hands) => boolean
  tick?: (now: number) => void
  // Answers for curl, before anybody else is asked
  fetch?: (url: string) => { status: number; body: string } | undefined
}
export type Plug = (now: () => number) => Tools
type Seat = {
  user?: string
  dir?: string
  env?: Record<string, string>
  host?: string
  home?: string
}
export type Session = ReturnType<typeof session>
export const terminal = (before: string, code: string, plug?: Plug): Event[] =>
  session(before, plug).run(code)

// A shell that stays open. It remembers the folder, the variables and all files from one command
// to the next.
export function session(before: string, plug?: Plug, seat: Seat = {}) {
  const lord = seat.user === 'root',
    home = seat.home ?? ann
  let count = 1000,
    work = 0
  const node = (kind: Node['kind'], mode: number): Node => ({
    id: ++count,
    kind,
    mode,
    links: kind === 'dir' ? 2 : 1,
    text: '',
    kids: new Map(),
    owner: live ? (boss ? 'root' : me) : 'ann',
    group: live ? (boss ? 'root' : me) : 'ann',
    days: live ? -++ticks / 1e6 : 1,
    at: live ? clock : clock - 864e5,
  })
  let live = false,
    // What sudo turns on for the length of one command
    boss = false,
    // sudo -u lets somebody else run a command.
    me = seat.user && !lord ? seat.user : 'ann',
    clock = today,
    ticks = 0,
    mask = 0o022,
    disk = { size: 20 * 1024 ** 3, used: 6 * 1024 ** 3 },
    typed: string[] = [],
    track: Stage[] | undefined
  const pages = new Map<string, string>()
  // Names, routes and servers of a pretend internet, for machines that have one
  const web = wires(() => clock)
  const extra = plug?.(() => clock)
  let procs: Proc[] = [],
    ports: { port: number; pid: number; text: string }[] = [],
    // Deleted files that a program still has open. Their space isn't free yet.
    ghosts: { pid: number; path: string; size: number }[] = [],
    holds: { pid: number; path: string }[] = []
  let next = 4021
  // Services that somebody stopped, and what they do when they start again
  const asleep = new Map<string, { proc: Proc; ports: typeof ports; holds: typeof holds }>()
  const wakes: { name: string; page: string; now: string; check: string }[] = []
  const alias = new Map<string, string>()
  const root = node('dir', 0o755)
  // Files whose owner was named in the setup
  const settled = new Set<Node>()

  // Paths
  const absolute = (p: string, cwd: string) => {
    const out: string[] = []
    for (const s of (p[0] === '/' ? p : cwd + '/' + p).split('/'))
      if (s === '..') out.pop()
      else if (s && s !== '.') out.push(s)
    return '/' + out.join('/')
  }
  const split = (p: string) => {
    const i = p.lastIndexOf('/')
    return [p.slice(0, i) || '/', p.slice(i + 1)]
  }
  function look(p: string, follow = true, hops = 0): Node | undefined {
    let at: Node | undefined = root,
      here = ''
    const parts = p.split('/').filter(Boolean)
    for (const [i, s] of parts.entries()) {
      at = at?.kids.get(s)
      if (!at) return
      if (at.kind === 'link' && (follow || i < parts.length - 1)) {
        if (hops > 8) return
        at = look(absolute(at.text, here || '/'), true, hops + 1)
      }
      here += '/' + s
    }
    return at
  }
  const sys = (text: string) => Object.assign(Error(text), { sys: true })
  const missing = () => sys('No such file or directory'),
    denied = () => sys('Permission denied')
  // The owner, the group and everybody else have three switches each. Only the first that fits counts.
  const may = (n: Node, bit: number) =>
    boss
      ? bit !== 1 || n.kind === 'dir' || !!(n.mode & 0o111)
      : !!(
          n.mode &
          (bit <<
            (n.owner === me
              ? 6
              : (me === 'ann' ? /^(ann|team)$/.test(n.group) : n.group === me)
                ? 3
                : 0))
        )
  // The bytes of a file. For a tar file, that's a list of everything in it.
  const raw = (n: Node): string =>
    n.pack
      ? `tar ${n.stamp}\n` +
        n.pack
          .map(([p, x]) => {
            const go = (at: string, k: Node): string =>
              k.kind === 'dir'
                ? [...k.kids].map(([name, kid]) => go(at + '/' + name, kid)).join('')
                : `${at}\n${raw(k)}\n`
            return go(p, x)
          })
          .join('')
      : n.text
  const size = (n: Node) =>
    n.kind === 'dir' ? 4096 : (n.bulk ?? new TextEncoder().encode(n.text).length)
  // Every folder on the way has to let you through, or you don't even get to see what's inside.
  const shut = (p: string) => {
    for (let dir = split(p)[0]; ; dir = split(dir)[0]) {
      const n = look(dir)
      if (n?.kind === 'dir' && !may(n, 1)) return true
      if (dir === '/') return false
    }
  }
  const read = (p: string, cwd: string) => {
    if (shut(absolute(p, cwd))) throw denied()
    const n = look(absolute(p, cwd))
    if (!n) throw missing()
    if (n.kind === 'dir') throw sys('Is a directory')
    if (!may(n, 4)) throw denied()
    return n.text
  }
  const folder = (p: string) => {
    const [dir] = split(p),
      d = look(dir)
    if (shut(p)) throw denied()
    if (!d) throw missing()
    if (d.kind !== 'dir') throw sys('Not a directory')
    return d
  }
  const add = (p: string, n: Node) => {
    const d = folder(p)
    if (!may(d, 2)) throw denied()
    d.kids.set(split(p)[1], n)
    if (n.kind === 'dir') d.links++
  }
  const write = (p: string, cwd: string, text: string, more = false) => {
    const path = absolute(p, cwd)
    if (shut(path)) throw denied()
    let n = look(path)
    if (n?.kind === 'dir') throw sys('Is a directory')
    if (n && !may(n, 2)) throw denied()
    if (text && live && full() >= disk.size) throw sys('No space left on device')
    if (!n) add(path, (n = node('file', 0o666 & ~mask)))
    n.text = more ? n.text + text : text
    n.bulk = more && n.bulk ? n.bulk + text.length : undefined
    if (live) Object.assign(n, { days: -++ticks / 1e6, at: clock })
    if (n.text.length > 1e6) throw sys('No space left on device')
  }
  const drop = (p: string) => {
    const d = folder(p),
      s = split(p)[1],
      n = d.kids.get(s)
    if (!n) throw missing()
    if (!may(d, 2)) throw denied()
    d.kids.delete(s)
    n.links--
    if (n.kind === 'file' && !n.links)
      for (const h of holds.filter((h) => h.path === p)) ghosts.push({ ...h, size: size(n) })
    if (n.kind === 'dir') d.links--
  }

  const all = (n: Node): Node[] => [n, ...[...n.kids.values()].flatMap(all)]
  const full = () =>
    disk.used +
    [...new Set(all(root))].reduce((s, n) => s + ((n.bulk ?? 0) > 1e6 ? n.bulk! : 0), 0) +
    ghosts.reduce((s, g) => s + g.size, 0)

  // Reading the script
  function parse(text: string): Step[] {
    let i = 0
    const space = () => {
      for (;;) {
        if (/[ \t]/.test(text[i] ?? '')) i++
        else if (text.startsWith('\\\n', i)) i += 2
        else if (text[i] === '#') while (i < text.length && text[i] !== '\n') i++
        else return
      }
    }
    const blank = () => {
      for (space(); /[\n;]/.test(text[i] ?? '') && !text.startsWith(';;', i); space()) i++
    }
    const word = (): Word | undefined => {
      space()
      const out: Word = []
      let s = '',
        any = false
      const push = (q: boolean) => {
        if (s || q) out.push({ s, q })
        s = ''
      }
      while (i < text.length && !/[\s;|&<>()]/.test(text[i])) {
        any = true
        // ${name:-something else} may contain spaces.
        if (text.startsWith('${', i)) {
          const end = text.indexOf('}', i) + 1
          if (!end) throw new Stop('a closing “}” is missing')
          s += text.slice(i, end)
          i = end
          continue
        }
        const c = text[i++]
        if (c === "'") {
          push(false)
          const end = text.indexOf("'", i)
          if (end < 0) throw new Stop('a closing quote is missing')
          // Nothing is replaced inside single quotes.
          out.push({ s: text.slice(i, end).replaceAll('$', '\0'), q: true })
          i = end + 1
        } else if (c === '"') {
          push(false)
          while (text[i] !== '"') {
            if (i >= text.length) throw new Stop('a closing quote is missing')
            if (text[i] === '\\' && /["\\$]/.test(text[i + 1])) {
              s += text[i + 1] === '$' ? '\0' : text[i + 1]
              i += 2
            } else if (text.startsWith('$(', i)) s += inner()
            else if (text[i] === '`') s += old()
            else s += text[i++]
          }
          i++
          push(true)
        } else if (c === '`') {
          i--
          s += old()
        } else if (c === '\\') {
          push(false)
          out.push({ s: text[i++] ?? '', q: true })
        } else if (c === '$' && text[i] === '(') {
          i--
          s += inner()
        } else s += c
      }
      push(false)
      return any ? out : undefined
    }
    // `command` is the old way to write $(command).
    const old = () => {
      const end = text.indexOf('`', i + 1)
      if (end < 0) throw new Stop('a closing ` is missing')
      const s = text.slice(i + 1, end)
      i = end + 1
      return `$(${s})`
    }
    const inner = () => {
      const from = i
      let depth = 0
      do {
        if (text[i] === '(') depth++
        if (text[i] === ')') depth--
        if (i++ >= text.length) throw new Stop('a closing “)” is missing')
      } while (depth || text[i - 1] !== ')')
      return text.slice(from, i)
    }
    const ahead = () => {
      blank()
      return text.slice(i).match(/^(\w+|\}|;;)/)?.[0] ?? ''
    }
    const expect = (s: string) => {
      if (ahead() !== s) throw new Stop(`expected “${s}”`)
      i += s.length
    }
    const until = (...ends: string[]) => {
      const out: Step[] = []
      while (!ends.includes(ahead())) {
        if (i >= text.length) throw new Stop(`expected “${ends[0]}”`)
        out.push(...line())
      }
      return out
    }
    const redirect = (into: Into) => {
      space()
      const m = text.slice(i).match(/^(2>&1|1>&2|>&2|&>|2>>|2>|>>|>|<<<|<<|<)/)
      if (!m) return false
      i += m[0].length
      if (m[0] === '<<') {
        // The text of the file follows on the next lines, up to the word that ends it.
        const to = word() ?? [],
          end = to.map((p) => p.s).join(''),
          from = text.indexOf('\n', i) + 1
        const rest = text.slice(from).split('\n'),
          stop = rest.indexOf(end)
        if (!from || stop < 0) throw new Stop(`the text needs a last line with only “${end}”`)
        const body = rest.slice(0, stop).join('\n') + '\n'
        into.push({
          op: '<<',
          to: [
            {
              // A quoted word leaves everything as it is. Otherwise, a backslash protects a $.
              s: to.some((p) => p.q)
                ? body.replaceAll('$', '\0')
                : body.replace(/\\([$\\`])/g, (_, c) => (c === '$' ? '\0' : c)),
              q: true,
            },
          ],
        })
        text = text.slice(0, from) + rest.slice(stop + 1).join('\n')
        return true
      }
      into.push({ op: m[0], to: /&[12]/.test(m[0]) ? [] : (word() ?? [{ s: '', q: true }]) })
      return true
    }
    const after = () => {
      const into: Into = []
      while (redirect(into));
      return into
    }
    const command = (): Cmd => {
      space()
      if (text.startsWith('((', i)) {
        const s = inner().slice(2, -2)
        return {
          k: 'run',
          words: [[{ s: 'let', q: false }], [{ s: s.replaceAll('$', '\0'), q: true }]],
          into: after(),
        }
      }
      if (text[i] === '(') {
        const s = inner()
        return { k: 'group', body: parse(s.slice(1, -1)), into: after() }
      }
      if (/^\{\s/.test(text.slice(i, i + 2))) {
        i++
        const body = until('}')
        expect('}')
        return { k: 'group', body, into: after(), here: true }
      }
      const made = text.slice(i).match(/^([\w-]+)\s*\(\)\s*\{/)
      if (made) {
        i += made[0].length
        const body = until('}')
        expect('}')
        return { k: 'function', name: made[1], body }
      }
      const first = text.slice(i).match(/^(for|if|while|until|case)\s/)?.[1]
      if (first === 'case') {
        i += 4
        const what = word() ?? [],
          ways: { when: Word[]; body: Step[] }[] = []
        expect('in')
        while (ahead() !== 'esac') {
          const when: Word[] = []
          do {
            if (/[(|]/.test(text[i])) i++
            when.push(word() ?? [])
            space()
          } while (text[i] === '|')
          if (text[i++] !== ')') throw new Stop('a choice in “case” ends with “)”')
          ways.push({ when, body: until(';;', 'esac') })
          if (text.startsWith(';;', i)) i += 2
        }
        expect('esac')
        return { k: 'case', word: what, ways, into: after() }
      }
      if (first === 'while' || first === 'until') {
        i += 5
        const test = until('do')
        expect('do')
        const body = until('done')
        expect('done')
        return { k: 'while', test, body, until: first === 'until', into: after() }
      }
      if (first === 'for') {
        i += 3
        const name = word()![0].s
        expect('in')
        const words: Word[] = []
        for (let w; (w = word());) words.push(w)
        expect('do')
        const body = until('done')
        expect('done')
        return { k: 'for', name, words, body, into: after() }
      }
      if (first === 'if') {
        i += 2
        const branch = (): Cmd => {
          const test = until('then')
          expect('then')
          const yes = until('elif', 'else', 'fi')
          let no: Step[] = []
          if (ahead() === 'elif') {
            expect('elif')
            no = [{ pipe: [branch()], parts: [''], when: '', source: 'elif' }]
            return { k: 'if', test, yes, no, into: [] }
          }
          if (ahead() === 'else') {
            expect('else')
            no = until('fi')
          }
          expect('fi')
          return { k: 'if', test, yes, no, into: [] }
        }
        return { ...branch(), into: after() } as Cmd
      }
      const words: Word[] = [],
        into: Into = []
      for (;;) {
        space()
        // <(command) hands over what a command prints as if it were a file.
        if (text.startsWith('<(', i)) {
          i++
          words.push([{ s: '\u0005' + inner().slice(1, -1), q: true }])
          continue
        }
        if (redirect(into)) continue
        const w = word()
        if (!w) break
        words.push(w)
      }
      if (!words.length && !into.length) throw new Stop(`didn’t expect “${text[i] ?? 'the end'}”`)
      return { k: 'run', words, into }
    }
    const line = (): Step[] => {
      const out: Step[] = []
      let when: Step['when'] = ''
      for (;;) {
        space()
        const from = i,
          pipe: Cmd[] = [],
          parts: string[] = []
        const not = /^!\s/.test(text.slice(i, i + 2))
        if (not) i++
        const part = () => {
          space()
          const start = i
          pipe.push(command())
          parts.push(text.slice(start, i).trim())
        }
        part()
        for (space(); text[i] === '|' && text[i + 1] !== '|'; space()) {
          i++
          blank()
          part()
        }
        const step: Step = { pipe, parts, when, not, source: text.slice(from, i).trim() }
        out.push(step)
        const m = text.slice(i).match(/^(&&|\|\|)/)
        if (!m) {
          if (text[i] === '&') {
            i++
            step.back = true
            if (!/^\s*(\n|;|$)/.test(text.slice(i))) return out
          }
          break
        }
        when = m[0] as '&&' | '||'
        i += 2
        while (/\s/.test(text[i] ?? '')) i++
      }
      space()
      if (i < text.length && !/[\n;]/.test(text[i])) throw new Stop(`didn’t expect “${text[i]}”`)
      return out
    }
    const all: Step[] = []
    for (blank(); i < text.length; blank()) all.push(...line())
    return all
  }

  // Filling in variables, commands and patterns
  const fill = (s: string, env: Env) =>
    s
      .replace(/\$\(\(([^]*?)\)\)/g, (_, c: string) => String(sum(c, env)))
      .replace(/\$\(([^]*?)\)(?!\))/g, (_, c: string) => {
        const r = list(parse(c), copy(env), '')
        env.code = r.code
        aside += r.err
        return r.out.replace(/\n+$/, '')
      })
      .replace(/\$(\?|#|@|\*|\$|!|\w+|\{[^}]*\})/g, (_, v: string) => value(v, env))
      .replaceAll('\0', '$')
  // Messages from commands inside $( ), which still belong on the screen
  let aside = ''
  const plain = (k: string, env: Env): string | undefined =>
    k === '?'
      ? String(env.code)
      : k === '#'
        ? String(env.args.length)
        : k === '@' || k === '*'
          ? env.args.join(' ')
          : k === '$'
            ? '4020'
            : k === 'PWD'
              ? env.cwd
              : k === '!'
                ? String(next - 1)
                : k === '0'
                  ? (env.vars.get('0') ?? 'bash')
                  : /^\d+$/.test(k)
                    ? env.args[+k - 1]
                    : (env.vars.get(k) ??
                      (k === 'SECONDS' ? String(Math.floor((clock - today) / 1000)) : undefined))
  function value(v: string, env: Env): string {
    const m = v.match(/^\{(#?)(\w+|[?#@*$!])(?:(:?[-=?+]|%%?|##?|\/\/?|\^\^?|,,?)([^]*))?\}$/)
    if (v[0] === '{' && !m) throw new Stop(`this small shell doesn’t know $${v}`)
    const k = m?.[2] ?? v,
      now = plain(k, env)
    const op = m?.[3] ?? '',
      rest = m?.[4] ?? ''
    if (m?.[1]) return String((now ?? '').length)
    if (/[-=?+]$/.test(op)) {
      const there = op[0] === ':' ? !!now : now !== undefined
      if (op.endsWith('+')) return there ? fill(rest, env) : ''
      if (there) return now!
      if (op.endsWith('?'))
        throw new Quit(`bash: ${k}: ${fill(rest, env) || 'parameter null or not set'}`)
      if (op.endsWith('=')) env.vars.set(k, fill(rest, env))
      return fill(rest, env)
    }
    if (now === undefined) {
      if (env.opts.has('u') && !/^[@*]$/.test(k)) throw new Quit(`bash: ${k}: unbound variable`)
      return ''
    }
    if (op === '^^') return now.toUpperCase()
    if (op === ',,') return now.toLowerCase()
    if (op === '^') return now.slice(0, 1).toUpperCase() + now.slice(1)
    if (op[0] === '/') {
      const [from, to = ''] = rest.split('/')
      const rule = glob(from).source.slice(1, -1)
      return now.replace(new RegExp(rule, op === '//' ? 'g' : ''), () => fill(to, env))
    }
    if (op[0] === '%' || op[0] === '#') {
      // The shortest or the longest piece that fits, from the end or from the start
      const back = op[0] === '%',
        rule = glob(fill(rest, env), true),
        cuts = Array.from({ length: now.length + 1 }, (_, i) => i)
      if (op === '%' || op === '##') cuts.reverse()
      for (const i of cuts)
        if (rule.test(back ? now.slice(i) : now.slice(0, i)))
          return back ? now.slice(0, i) : now.slice(i)
    }
    return now
  }
  // Whole-number math, as in $((count + 1))
  const sum = (text: string, env: Env): number => {
    // count++ and total += 5 change the variable.
    const set = text.match(/^\s*(\w+)\s*(\+\+|--|[-+*/%]?=(?!=))([^]*)$/)
    if (set) {
      const [, k, op, rest] = set,
        now = sum(k, env)
      const next =
        op === '++'
          ? now + 1
          : op === '--'
            ? now - 1
            : sum(op === '=' ? rest : `${now}${op[0]}(${rest})`, env)
      env.vars.set(k, String(next))
      return op === '++' || op === '--' ? now : next
    }
    const parts =
      text
        .replace(/\$(#|\?|\w+|\{[^}]*\})/g, (_, v: string) => value(v, env) || '0')
        .match(/\d+|\w+|\*\*|&&|\|\||[<>=!]=|[-+*/%()<>!]/g) ?? []
    let i = 0
    const one = (): number => {
      const s = parts[i++] ?? '0'
      if (s === '-') return -one()
      if (s === '(') {
        const v = or()
        i++
        return v
      }
      if (s === '!') return +!one()
      return +(/^\d/.test(s) ? s : (env.vars.get(s) ?? 0)) || 0
    }
    const power = (): number => {
      const v = one()
      if (parts[i] !== '**') return v
      i++
      return v ** power()
    }
    const times = () => {
      let v = power()
      while (/^[*/%]$/.test(parts[i] ?? '')) {
        const op = parts[i++],
          b = power()
        if (op !== '*' && !b) throw new Stop('division by 0')
        v = op === '*' ? v * b : op === '/' ? Math.trunc(v / b) : v % b
      }
      return v
    }
    const add = () => {
      let v = times()
      while (/^[-+]$/.test(parts[i] ?? '')) v += parts[i++] === '+' ? times() : -times()
      return v
    }
    const compare = () => {
      let v = add()
      while (/^([<>]=?|[=!]=)$/.test(parts[i] ?? '')) {
        const op = parts[i++]!,
          b = add()
        v = +{ '<': v < b, '>': v > b, '<=': v <= b, '>=': v >= b, '==': v === b, '!=': v !== b }[op]!
      }
      return v
    }
    const or = (): number => {
      let v = compare()
      while (/^(&&|\|\|)$/.test(parts[i] ?? '')) {
        const both = parts[i++] === '&&',
          b = compare()
        v = +(both ? !!v && !!b : !!v || !!b)
      }
      return v
    }
    return or()
  }
  const copy = (e: Env): Env => ({
    ...e,
    over: false,
    vars: new Map(e.vars),
    exported: new Set(e.exported),
    opts: new Set(e.opts),
  })
  const glob = (s: string, all = false) =>
    new RegExp(
      '^' +
        s
          .replace(/[.+^${}()|\\]/g, '\\$&')
          .replace(/\[(?![^\]]+\])/g, '\\[')
          .replace(/\[(?:!|\\\^)/g, '[^')
          .replace(/\*/g, all ? '.*' : '[^/]*')
          .replace(/\?/g, all ? '.' : '[^/]') +
        '$',
      's',
    )
  // photo-{1..3} and {tea,cake}.txt become several words.
  function braces(w: Word): Word[] {
    for (const [i, p] of w.entries()) {
      const m =
        !p.q &&
        p.s.match(/^((?:[^{$]|\$(?!\{)|\$\{[^}]*\})*?)\{([^{}]*,[^{}]*|(-?\w+)\.\.(-?\w+))\}([^]*)$/)
      if (!m) continue
      const [, a, middle, from, to, z] = m
      let words = middle.split(',')
      if (from !== undefined) {
        const letters = !/^-?\d/.test(from),
          code = (x: string) => (letters ? x.charCodeAt(0) : +x)
        const [x, y] = [code(from), code(to)],
          wide = /^0\d/.test(from) ? from.length : 0
        words = Array.from({ length: Math.min(200, Math.abs(y - x) + 1) }, (_, k) => {
          const n = x + (y < x ? -k : k)
          return letters ? String.fromCharCode(n) : String(n).padStart(wide, '0')
        })
      }
      return words.flatMap((x) =>
        braces([...w.slice(0, i), { s: a + x + z, q: false }, ...w.slice(i + 1)]),
      )
    }
    return [w]
  }
  const wild = /[*?]|\[[^\]]+\]/
  const expand = (w: Word, env: Env): string[] => braces(w).flatMap((x) => widen(x, env))
  function widen(w: Word, env: Env): string[] {
    // "$@" keeps every argument in one piece.
    if (w.length === 1 && /^\$(@|\{@\})$/.test(w[0].s)) return w[0].q ? env.args : env.args.flatMap(cut)
    const parts = w.map((p) => ({ s: fill(p.s, env), q: p.q, var: !p.q && p.s.includes('$') }))
    if (w[0] && !w[0].q && /^~(\/|$)/.test(parts[0].s)) parts[0].s = home + parts[0].s.slice(1)
    // Spaces that come out of a variable without quotes cut the word into pieces.
    const words: { s: string; q: boolean }[][] = [[]]
    let empty = true
    for (const p of parts) {
      if (p.q || p.s) empty = false
      if (!p.var) {
        words.at(-1)!.push(p)
        continue
      }
      const bits = p.s.split(/\s+/)
      bits.forEach((b, i) => {
        if (i) words.push([])
        if (b) words.at(-1)!.push({ s: b, q: false })
      })
    }
    if (empty) return []
    return words
      .filter((x) => x.length)
      .flatMap((x) => {
        const whole = x.map((p) => p.s).join('')
        if (!x.some((p) => !p.q && wild.test(p.s))) return [whole]
        const names = match(whole, x, env)
        return names.length ? names : [whole]
      })
  }
  const cut = (s: string) => s.split(/\s+/).filter(Boolean)
  // Folder by folder, so that */*.log works too
  function match(whole: string, w: Word, env: Env) {
    const rule = w
      .map((p) =>
        p.q
          ? p.s.replace(
              /[*?[\]]/g,
              (c) => ({ '*': '\u0001', '?': '\u0002', '[': '\u0003', ']': '\u0004' })[c]!,
            )
          : p.s,
      )
      .join('')
    const real = (s: string) =>
      s.replace(/[\u0001-\u0004]/g, (c) => '*?[]'['\u0001\u0002\u0003\u0004'.indexOf(c)])
    const exact = (s: string) =>
      new RegExp(
        glob(s).source.replace(/[\u0001-\u0004]/g, (c) => '\\' + real(c)),
        's',
      )
    let found = [whole[0] === '/' ? '/' : '']
    const steps = rule.split('/').filter((x, i) => x || i)
    steps.forEach((step, i) => {
      const end = i === steps.length - 1
      found = found.flatMap((from) => {
        const go = (k: string) => from + k + (end ? '' : '/')
        if (!wild.test(step))
          return !end || look(absolute(from + real(step) || '.', env.cwd), false) ? [go(real(step))] : []
        const dir = look(absolute(from || '.', env.cwd))
        if (dir?.kind !== 'dir' || !may(dir, 4)) return []
        const test = exact(step)
        return [...dir.kids.keys()]
          .filter((k) => test.test(k) && (k[0] !== '.' || step[0] === '.'))
          .filter((k) => end || look(absolute(from + k, env.cwd))?.kind === 'dir')
          .sort()
          .map(go)
      })
    })
    return found
  }

  // Running
  function list(steps: Step[], env: Env, stdin: string, each?: (s: Step, r: Result) => void): Result {
    let out = '',
      err = ''
    for (const [i, s] of steps.entries()) {
      if (env.over || env.jump) break
      if (s.when === '&&' && env.code) continue
      if (s.when === '||' && !env.code) continue
      if (++work > 6000) throw new Stop('this script runs for too long')
      let r: Result
      try {
        r = s.back ? behind(s, env) : pipeline(s, env, stdin)
      } catch (e) {
        if (!(e instanceof Quit)) throw e
        r = { out: '', err: e.message + '\n', code: 1 }
        env.over = true
      }
      if (s.not) r.code = +!r.code
      env.code = r.code
      r.err = aside + r.err
      aside = ''
      // With `set -e`, the first failure that nobody deals with ends the script.
      if (r.code && env.opts.has('e') && !env.calm && !s.not && !steps[i + 1]?.when) env.over = true
      each?.(s, r)
      out += r.out
      err += r.err
    }
    return { out, err, code: env.code }
  }
  // A command with & at the end. Only waiting takes time here, so only `sleep` stays around. The job
  // runs at once, and what it printed is held back until its time has come.
  function behind(s: Step, env: Env): Result {
    const pid = next++,
      job = Math.max(0, ...procs.map((p) => p.job ?? 0)) + 1,
      from = clock
    apart++
    const r = pipeline(s, copy(env), '')
    apart--
    const took = clock - from
    clock = from
    const said = `[${job}] ${pid}\n`
    if (!took) return { out: said + r.out, err: r.err, code: 0 }
    procs.push({ pid, user: me, cpu: 0, mem: 0.1, name: s.source, job, source: s.source })
    ends.set(pid, clock + took)
    held.set(pid, r)
    return { out: said, err: '', code: 0 }
  }
  let apart = 0
  const held = new Map<number, Result>()
  const ends = new Map<number, number>()
  // Lets time pass, and hands over what the jobs printed that are done by then
  const pass = (ms: number) => {
    clock += ms
    if (!apart) extra?.tick?.(clock)
    if (apart) return ''
    const end = (p: Proc) => ends.get(p.pid) ?? Infinity
    const over = procs.filter((p) => end(p) <= clock).sort((a, b) => end(a) - end(b))
    procs = procs.filter((p) => !over.includes(p))
    return over
      .map((p) => {
        const r = held.get(p.pid)!
        return r.out + r.err + `[${p.job}]+  ${r.code ? 'Exit ' + r.code : 'Done'}  ${p.source}\n`
      })
      .join('')
  }
  const gone = (p: Proc) => {
    procs = procs.filter((x) => x !== p)
    ghosts = ghosts.filter((g) => g.pid !== p.pid)
    ports = ports.filter((x) => x.pid !== p.pid)
    holds = holds.filter((h) => h.pid !== p.pid)
  }
  function pipeline(s: Step, env: Env, stdin: string): Result {
    let data = stdin,
      err = '',
      code = 0,
      last: Result = { out: '', err: '', code: 0 }
    const note = track
    track = undefined
    s.pipe.forEach((c, i) => {
      last = command(c, s.pipe.length > 1 ? copy(env) : env, data)
      note?.push({ source: s.parts[i], ...last })
      data = last.out
      err += last.err
      code = last.code || code
    })
    return { out: last.out, err, code: env.opts.has('pipefail') ? code : last.code }
  }
  // Blocks can read from a file or a pipe, one line at a time.
  const block = (into: Into, env: Env, stdin: string, go: (data: string) => Result) =>
    redirected(into, env, stdin, (data) => {
      const old = env.lines
      if (data) env.lines = { text: data }
      const r = go(data)
      env.lines = old
      return r
    })
  const ask = (test: Step[], env: Env, data: string) => {
    env.calm = (env.calm ?? 0) + 1
    const r = list(test, env, data)
    env.calm--
    return r
  }
  function command(c: Cmd, env: Env, stdin: string): Result {
    if (c.k === 'group')
      return block(c.into, env, stdin, (data) => {
        // Round brackets start a shell of their own, braces don't.
        return list(c.body, c.here ? env : copy(env), data)
      })
    if (c.k === 'function') {
      made.set(c.name, c.body)
      return { out: '', err: '', code: 0 }
    }
    if (c.k === 'case') {
      const what = expand(c.word, env).join(' ')
      const way = c.ways.find((w) =>
        w.when.some((x) => {
          const rule = x.map((p) => (p.q ? p.s.replace(/[*?]/g, '\\$&') : fill(p.s, env))).join('')
          return like(rule).test(what)
        }),
      )
      return way
        ? block(c.into, env, stdin, (data) => list(way.body, env, data))
        : { out: '', err: '', code: 0 }
    }
    if (c.k === 'for' || c.k === 'while')
      return block(c.into, env, stdin, (data) => {
        let out = '',
          err = '',
          code = 0
        const round = () => {
          const r = list(c.body, env, data)
          out += r.out
          err += r.err
          code = r.code
          const stop = env.over || env.jump === 'break' || env.jump === 'return'
          if (env.jump !== 'return') env.jump = undefined
          return !stop
        }
        if (c.k === 'for') {
          for (const v of c.words.flatMap((w) => expand(w, env))) {
            env.vars.set(c.name, v)
            if (!round()) break
          }
        } else
          for (;;) {
            const t = ask(c.test, env, data)
            out += t.out
            err += t.err
            if (!t.code === c.until || !round()) break
          }
        return { out, err, code: env.over ? env.code : code }
      })
    if (c.k === 'if')
      return block(c.into, env, stdin, (data) => {
        const t = ask(c.test, env, data)
        const r = list(t.code ? c.no : c.yes, env, data)
        return { out: t.out + r.out, err: t.err + r.err, code: t.code && !c.no.length ? 0 : r.code }
      })
    const first = c.words[0]?.map((p) => p.s).join('')
    // Inside [[ ]], nothing is cut into pieces and * is a pattern.
    const words =
      first === '[['
        ? c.words.map((w) =>
            w.map((p) => (p.q ? fill(p.s, env).replace(/[*?]/g, '\\$&') : fill(p.s, env))).join(''),
          )
        : c.words.flatMap((w) =>
            w[0]?.s[0] === '\u0005' ? [piped(w[0].s.slice(1), env)] : expand(w, env),
          )
    if (alias.has(words[0]) && !c.words[0][0].q)
      words.splice(
        0,
        1,
        ...(alias.get(words[0])!.match(/'[^']*'|\S+/g) ?? []).map((x) => x.replace(/'/g, '')),
      )
    return redirected(c.into, env, stdin, (data) => {
      // Assignments in front of a command only count for that command.
      const own: [string, string][] = []
      while (words.length && !c.words[own.length]?.[0]?.q && /^[A-Za-z_]\w*=/.test(words[0])) {
        const w = words.shift()!,
          i = w.indexOf('='),
          bare = c.words[own.length]?.every((p) => !p.q)
        const v = w.slice(i + 1)
        own.push([w.slice(0, i), bare ? v.replace(/(^|:)~(?=\/|:|$)/g, '$1' + home) : v])
      }
      if (!words.length) {
        own.forEach(([k, v]) => env.vars.set(k, v))
        // The value may come from a command that failed.
        const asked = own.length && c.words.some((w) => w.some((p) => /\$\((?!\()/.test(p.s)))
        return { out: '', err: '', code: asked ? env.code : 0 }
      }
      const mine = own.length ? copy(env) : env
      own.forEach(([k, v]) => {
        mine.vars.set(k, v)
        mine.exported.add(k)
      })
      const r = find(words, mine, data)
      // `IFS=, read a b` still has to leave a and b behind.
      if (mine !== env && words[0] === 'read')
        for (const [k, v] of mine.vars) if (!own.some((o) => o[0] === k)) env.vars.set(k, v)
      return r
    })
  }
  let pipes = 63
  const piped = (code: string, env: Env) => {
    const path = '/dev/fd/' + pipes--
    const was = boss
    boss = true
    program(['mkdir', '-p', '/dev/fd'], env, '')
    write(path, '/', '')
    boss = was
    look(path)!.text = list(parse(code), copy(env), '').out
    return path
  }
  const made = new Map<string, Step[]>()
  // A pattern in which \* is a real star
  const like = (s: string) => {
    const rule = glob(
      s.replace(/\\([*?])/g, (_, c: string) => (c === '*' ? '\u0001' : '\u0002')),
      true,
    )
    return new RegExp(rule.source.replaceAll('\u0001', '\\*').replaceAll('\u0002', '\\?'), 's')
  }
  const places = (env: Env) => (env.vars.get('PATH') ?? '').split(':').filter(Boolean)
  // Where a command comes from: the shell itself, or the first folder in PATH that has it
  function where(name: string, env: Env): string | undefined {
    if (inside.has(name)) return 'builtin'
    if (extra?.names.includes(name)) return '/usr/bin/' + name
    for (const d of places(env)) {
      if (/^(\/usr)?\/bin$/.test(d) && name in tools) return d + '/' + name
      const p = absolute(d.replace(/^~/, home) + '/' + name, env.cwd),
        n = look(p)
      if (n?.kind === 'file' && n.mode & 0o111) return p
    }
  }
  function find(words: string[], env: Env, stdin: string): Result {
    const body = made.get(words[0])
    if (body) {
      if (++depth > 40) throw new Stop('this function calls itself without an end')
      const was = env.args
      env.args = words.slice(1)
      const r = list(body, env, stdin)
      env.args = was
      depth--
      if (env.jump === 'return') env.jump = undefined
      return r
    }
    const at = words[0].includes('/') ? undefined : where(words[0], env)
    if (at && at !== 'builtin' && !/^(\/usr)?\/bin\//.test(at))
      return child(look(at)!.text, env, stdin, words.slice(1), at)
    if (!at && words[0] in tools && !words[0].includes('/'))
      return { out: '', err: `${words[0]}: command not found\n`, code: 127 }
    return program(words, env, stdin)
  }
  function redirected(
    into: { op: string; to: Word }[],
    env: Env,
    stdin: string,
    go: (stdin: string) => Result,
  ): Result {
    for (const f of into) {
      if (/&[12]/.test(f.op)) continue
      const to = expand(f.to, env)[0] ?? ''
      try {
        if (f.op === '<<') stdin = to
        else if (f.op === '<<<') stdin = to + '\n'
        else if (f.op === '<') stdin = read(to, env.cwd)
        else if (to !== '/dev/null') write(to, env.cwd, '', f.op.endsWith('>>'))
      } catch (e) {
        return { out: '', err: `${to}: ${(e as Error).message}\n`, code: 1 }
      }
    }
    const r = go(stdin)
    // Redirects apply from left to right.
    let one = '1',
      two = '2'
    for (const f of into) {
      const to = /&[12]|</.test(f.op) ? '' : expand(f.to, env)[0]
      if (f.op === '2>&1') two = one
      else if (f.op === '1>&2' || f.op === '>&2') one = two
      else if (f.op === '&>') one = two = 'file:' + to
      else if (f.op[0] === '2') two = 'file:' + to
      else if (f.op[0] === '>') one = 'file:' + to
    }
    const parts = { out: '', err: '' }
    const send = (where: string, s: string) => {
      if (!s) return
      if (where === '1') parts.out += s
      else if (where === '2') parts.err += s
      else if (where !== 'file:/dev/null') write(where.slice(5), env.cwd, s, true)
    }
    send(two, r.err)
    send(one, r.out)
    return { ...parts, code: r.code }
  }
  const hands = (env: Env, stdin: string): Hands => ({
    cwd: env.cwd,
    env: Object.fromEntries(env.vars),
    stdin,
    text: (p) => {
      const n = look(absolute(p.replace(/^~/, home), env.cwd))
      return n?.kind === 'file' ? n.text : undefined
    },
    write(p, text, big) {
      const path = absolute(p, env.cwd)
      program(['mkdir', '-p', split(path)[0]], env, '')
      write(path, '/', text)
      if (big) look(path)!.bulk = big
    },
    // Folders that are empty then go, too.
    remove(p) {
      const parts = absolute(p, env.cwd).split('/').slice(1)
      for (let n = parts.length; n; n--) {
        const dir = look('/' + parts.slice(0, n - 1).join('/')),
          kid = dir?.kids.get(parts[n - 1])
        if (!kid || (n < parts.length && kid.kids.size)) return
        dir!.kids.delete(parts[n - 1])
      }
    },
    raw(p) {
      const n = look(absolute(p.replace(/^~/, home), env.cwd))
      return n?.kind === 'file' ? raw(n) : undefined
    },
    exported: [...env.exported],
    list(p) {
      const from = absolute(p, env.cwd),
        n = look(from)
      const go = (path: string, x: Node): [string, { text: string; size: number }][] =>
        x.kind === 'dir'
          ? [...x.kids].flatMap(([k, kid]) => go(path ? path + '/' + k : k, kid))
          : [[path, { text: x.text, size: size(x) }]]
      return n ? go(n.kind === 'dir' ? '' : split(from)[1], n) : []
    },
    shell: (code) => list(parse(code), copy(env), ''),
    wait: (ms) => void pass(ms),
  })
  function program([name, ...args]: string[], env: Env, stdin: string): Result {
    if (extra?.names.includes(name)) {
      const r = extra.run(name, args, hands(env, stdin))
      if (r) return r
    }
    const flags = new Set<string>(),
      rest: string[] = [],
      value: Record<string, string> = {},
      headers: string[] = []
    const takes: Record<string, string> = {
      head: 'n',
      tail: 'n',
      cut: 'dfc',
      sort: 'kt',
      stat: 'c',
      xargs: 'nIP',
      grep: 'ABCme',
      awk: 'Fv',
      du: 'd',
      touch: 'd',
      truncate: 's',
      curl: 'owXHdbm',
      ping: 'ciW',
      traceroute: 'mqw',
      tar: 'fC',
      read: 'p',
      lsof: 'i',
      column: 's',
    }
    const free =
      /^(exec|echo|find|test|\[\[?|sh|bash|seq|printf|chmod|sudo|source|\.|kill|set|export|alias|date|time|ps|let|local)$/
    if (args[0] === '--help' && tools[name])
      return { out: `${name}: ${tools[name]}\n`, err: '', code: 0 }
    if (name === 'tar' && /^[cxt]\w*$/.test(args[0] ?? '')) args[0] = '-' + args[0]
    if (!free.test(name) && !name.includes('/'))
      for (let i = 0; i < args.length; i++) {
        const a = args[i]
        if (a === '--') {
          rest.push(...args.slice(i + 1))
          break
        }
        // What follows is the other command, with options of its own.
        if (name === 'xargs' && a[0] !== '-') {
          rest.push(...args.slice(i))
          break
        }
        if (name === 'sed' && /^-i./.test(a)) {
          flags.add('i')
          value.i = a.slice(2)
        } else if (a.startsWith('--')) {
          const [k, v = ''] = a.slice(2).split('=')
          flags.add('--' + k)
          if (long[k]) flags.add(long[k])
          if (k === 'max-depth') value.d = v
          if (k === 'sort') value.sort = v
        } else if (!/^-./.test(a)) rest.push(a)
        else if (/^-\d+$/.test(a) && name !== 'xargs') value.n = a.slice(1)
        else
          for (let j = 1; j < a.length; j++) {
            if (takes[name]?.includes(a[j])) {
              value[a[j]] = a.slice(j + 1) || args[++i] || ''
              if (name === 'curl' && a[j] === 'H') headers.push(value.H)
              break
            }
            flags.add(a[j])
          }
      }
    else rest.push(...args)
    const has = (f: string) => flags.has(f)
    let out = '',
      err = '',
      code = 0
    const bad = (s: string, n = 1) => {
      err += `${name}: ${s}\n`
      code = n
    }
    const path = (p: string) => absolute(p, env.cwd)
    const every = (list: string[], f: (p: string) => void, say = (p: string) => p) =>
      list.forEach((p) => {
        try {
          f(p)
        } catch (e) {
          if (!(e as { sys?: boolean }).sys) throw e
          bad(`${say(p)}: ${(e as Error).message}`)
        }
      })
    const input = (list = rest) => {
      if (!list.length) return stdin
      let all = ''
      every(list, (p) => (all += p === '-' ? stdin : read(p, env.cwd)))
      return all
    }
    const rows = (s: string) => (s ? s.replace(/\n$/, '').split('\n') : [])
    const lines = (l: string[]) => (out += l.map((x) => x + '\n').join(''))
    const letters = (n: Node) =>
      ({ file: '-', dir: 'd', link: 'l' })[n.kind] +
      [6, 3, 0]
        .flatMap((s) => ['r', 'w', 'x'].map((c, i) => ((n.mode >> s) & (4 >> i) ? c : '-')))
        .join('')
    const classes: Record<string, string> = {
      digit: '0-9',
      space: '\\s',
      alpha: 'A-Za-z',
      alnum: 'A-Za-z0-9',
      upper: 'A-Z',
      lower: 'a-z',
    }
    const regex = (s: string, f = '') => {
      const t = s.replace(/\[:(\w+):\]/g, (m, k: string) => classes[k] ?? m)
      const rule = has('F')
        ? t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        : has('E') || has('P')
          ? t
          : t.replace(/([+?(){}|])/g, '\\$1').replace(/\\\\([+?(){}|])/g, '$1')
      try {
        if (name === 'grep' && has('x')) return new RegExp(`^(?:${rule})$`, f)
        return new RegExp(has('w') && name === 'grep' ? `\\b(?:${rule})\\b` : rule, f)
      } catch {
        throw new Quit(`${name}: the pattern “${s}” isn’t complete`)
      }
    }
    // "Dec 23 09:00". Files that were changed a while ago show their year.
    const stamp = (n: Node) => {
      const old = Math.max(0, Math.round(n.days)),
        d = new Date(clock - old * 864e5)
      const time = old ? '09:00' : two(d.getUTCHours()) + ':' + two(d.getUTCMinutes())
      return `${months[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2)} ${old > 180 ? ' ' + d.getUTCFullYear() : time}`
    }
    const mine = (n: Node) => {
      if (n.owner !== me && !boss) throw sys('Operation not permitted')
    }
    const letGo = (list: string[]) =>
      list.map((k) =>
        k[0] === '%' ? procs.find((p) => p.job === +k.slice(1)) : procs.find((p) => p.pid === +k),
      )
    const strike = (p: Proc, hard: boolean) => {
      if (p.user !== 'ann' && !boss) return bad(`(${p.pid}) - Operation not permitted`)
      if (!p.deaf || hard) gone(p)
    }
    const remove = (p: string) => {
      const n = look(path(p), false)
      if (!n) {
        if (has('f')) return
        throw missing()
      }
      if (path(p) === '/') throw sys('It is the start of everything, so this terminal refuses')
      if (has('i')) return void (err += `rm: remove '${p}'? (Nobody answers here, so it stays.)\n`)
      if (n.kind === 'dir' && !has('r')) throw sys('Is a directory')
      drop(path(p))
    }
    const target = (p: string, from: string) =>
      look(path(p))?.kind === 'dir' ? path(p) + '/' + split(path(from))[1] : path(p)
    const clone = (n: Node): Node => {
      const m = node(n.kind, n.mode)
      m.text = n.text
      m.bulk = n.bulk
      m.pack = n.pack
      m.stamp = n.stamp
      n.kids.forEach((k, s) => m.kids.set(s, clone(k)))
      m.links = n.kind === 'dir' ? 2 + [...m.kids.values()].filter((k) => k.kind === 'dir').length : 1
      return m
    }
    const set = (s: string) =>
      s.replace(/\\n/g, '\n').replace(/(.)-(.)/g, (_, a: string, b: string) => {
        let t = ''
        for (let c = a.charCodeAt(0); c <= b.charCodeAt(0); c++) t += String.fromCharCode(c)
        return t
      })
    switch (name) {
      case 'echo': {
        const n = rest[0] === '-n',
          e = rest[0] === '-e'
        out = (n || e ? rest.slice(1) : rest).join(' ') + (n ? '' : '\n')
        if (e) out = out.replace(/\\n/g, '\n').replace(/\\t/g, '\t')
        break
      }
      case 'printf': {
        const [f = '', ...values] = rest
        do {
          out += f
            .replace(/%(-?)(0?)(\d*)(?:\.(\d+))?([sdf%])/g, (_, left, zero, wide, digits, kind) => {
              if (kind === '%') return '%'
              const v = values.shift() ?? (kind === 's' ? '' : '0')
              const t = kind === 'f' ? (+v).toFixed(digits ? +digits : 6) : v
              return left ? t.padEnd(+wide) : t.padStart(+wide, zero || ' ')
            })
            .replace(/\\n/g, '\n')
            .replace(/\\t/g, '\t')
        } while (values.length && /%[-.\d]*[sdf]/.test(f))
        break
      }
      case 'cat':
      case 'less':
      case 'more':
      case 'nl':
      case 'zcat':
        out = input()
        if (name === 'nl') flags.add('n')
        if (has('n'))
          out = rows(out)
            .map((l, i) => String(i + 1).padStart(6) + '\t' + l + '\n')
            .join('')
        break
      case 'pwd':
        out = env.cwd + '\n'
        break
      case 'cd': {
        const back = rest[0] === '-'
        const p = back ? (env.vars.get('OLDPWD') ?? env.cwd) : path(rest[0] ?? home),
          n = look(p)
        if (rest.length > 1) bad('too many arguments')
        else if (!n) bad(`${rest[0]}: No such file or directory`)
        else if (n.kind !== 'dir') bad(`${rest[0]}: Not a directory`)
        else if (!may(n, 1) || shut(p)) bad(`${rest[0]}: Permission denied`)
        else {
          env.vars.set('OLDPWD', env.cwd)
          env.cwd = p
          if (back) out = p + '\n'
        }
        break
      }
      case 'ls': {
        const count = (n: Node) => (has('h') ? human(size(n)) : String(size(n)))
        // Columns are as wide as their widest entry.
        const show = (list: [string, Node][]) => {
          const wide = (f: (n: Node) => string, least = 1) =>
            Math.max(least, ...list.map(([, n]) => f(n).length))
          const [o, g, z] = [wide((n) => n.owner), wide((n) => n.group), wide(count, has('h') ? 1 : 4)]
          return list.map(
            ([s, n]) =>
              (has('i') ? n.id + ' ' : '') +
              (has('l')
                ? `${letters(n)} ${n.links} ${n.owner.padEnd(o)} ${n.group.padEnd(g)} ${count(n).padStart(z)} ${stamp(n)} ${s}${n.kind === 'link' ? ' -> ' + n.text : ''}`
                : s + (has('F') && n.kind === 'dir' ? '/' : '')),
          )
        }
        const all = rest.length ? rest : ['.']
        const files: [string, Node][] = [],
          dirs: string[] = []
        every(
          all,
          (p) => {
            const n = look(path(p), !has('l') && !has('d'))
            if (!n) throw missing()
            if (n.kind === 'dir' && !has('d')) dirs.push(p)
            else files.push([p, n])
          },
          (p) => `cannot access '${p}'`,
        )
        if (code) code = 2
        lines(show(files))
        if (has('R'))
          dirs.splice(
            0,
            dirs.length,
            ...dirs.flatMap((d) => tree(d).flatMap(([p, n]) => (n.kind === 'dir' ? [p] : []))),
          )
        dirs.sort().forEach((p, i) => {
          const d = look(path(p))!
          if (!may(d, 4)) return bad(`cannot open directory '${p}': Permission denied`, 2)
          if (all.length > 1 || has('R')) out += `${i || files.length ? '\n' : ''}${p}:\n`
          const kids = [...d.kids]
            .filter(([s]) => s[0] !== '.' || has('a') || has('A'))
            .sort(([a, x], [b, y]) =>
              has('S') && size(x) !== size(y)
                ? size(y) - size(x)
                : has('t') && x.days !== y.days
                  ? x.days - y.days
                  : a < b
                    ? -1
                    : 1,
            )
          if (has('r')) kids.reverse()
          if (has('a')) kids.unshift(['.', d], ['..', look(split(path(p))[0])!])
          if (has('l')) {
            const sum = kids.reduce(
              (s, [, n]) => s + (n.kind === 'link' ? 0 : Math.ceil(size(n) / 4096) * 4),
              0,
            )
            out += 'total ' + (has('h') ? human(sum * 1024).replace(/^0$/, '0') : sum) + '\n'
          }
          lines(show(kids))
        })
        break
      }
      case 'mkdir':
        every(
          rest,
          (p) => {
            if (!has('p')) {
              if (look(path(p), false)) throw sys('File exists')
              return add(path(p), node('dir', 0o777 & ~mask))
            }
            let at = ''
            for (const s of path(p).split('/').filter(Boolean)) {
              at += '/' + s
              if (!look(at)) add(at, node('dir', 0o777 & ~mask))
            }
          },
          (p) => `cannot create directory '${p}'`,
        )
        break
      case 'rmdir':
        every(
          rest,
          (p) => {
            const n = look(path(p), false)
            if (!n) throw missing()
            if (n.kind !== 'dir') throw sys('Not a directory')
            if (n.kids.size) throw sys('Directory not empty')
            drop(path(p))
          },
          (p) => `failed to remove '${p}'`,
        )
        break
      case 'rm':
        every(rest, remove, (p) => `cannot remove '${p}'`)
        break
      case 'touch':
        every(
          rest,
          (p) => {
            const n = look(path(p))
            if (!n) write(p, env.cwd, '')
            else if (!may(n, 2)) throw denied()
            const ago = value.d?.match(/^(\d+) days? ago$/)
            Object.assign(look(path(p))!, {
              days: ago ? +ago[1] : -++ticks / 1e6,
              at: clock - (ago ? +ago[1] : 0) * 864e5,
            })
          },
          (p) => `cannot touch '${p}'`,
        )
        break
      case 'cp':
      case 'mv': {
        if (rest.length < 2) {
          bad(rest[0] ? `missing destination file operand after '${rest[0]}'` : 'missing file operand')
          break
        }
        const to = rest.pop()!
        if (rest.length > 1 && look(path(to))?.kind !== 'dir') {
          bad(`target '${to}': ${look(path(to)) ? 'Not a directory' : 'No such file or directory'}`)
          break
        }
        every(
          rest,
          (p) => {
            const n = look(path(p), name === 'cp')
            if (!n) throw missing()
            const goal = target(to, p)
            // -n never replaces a file, and -i would ask first.
            if ((has('n') || has('i')) && goal !== path(p) && look(goal)) {
              if (has('i'))
                err += `${name}: overwrite '${split(goal)[1]}'? (Nobody answers here, so it stays.)\n`
              return
            }
            if (name === 'mv') {
              if (goal === path(p)) return
              const old = look(goal, false)
              if (old) drop(goal)
              n.links++
              add(goal, n)
              drop(path(p))
              if (n.kind === 'dir')
                n.links = 2 + [...n.kids.values()].filter((k) => k.kind === 'dir').length
              return
            }
            if (n.kind === 'dir') {
              if (!has('r')) throw sys(' ')
              return add(goal, clone(n))
            }
            read(p, env.cwd)
            const old = look(goal)
            if (old && !may(old, 2)) throw denied()
            if (full() + (n.bulk ?? 0) > disk.size) throw sys('No space left on device')
            if (!old) write(goal, '/', '')
            Object.assign(look(goal)!, { text: n.text, bulk: n.bulk, pack: n.pack, stamp: n.stamp })
            if (!old) look(goal)!.mode = n.mode & ~mask
          },
          (p) => `cannot stat '${p}'`,
        )
        err = err
          .replace(/cannot stat '(.*)':  \n/, "-r not specified; omitting directory '$1'\n")
          .replace(/cannot stat ('.*': Permission)/, 'cannot open $1')
        break
      }
      case 'ln': {
        const [from = '', to = split(from)[1]] = rest,
          goal = look(path(to))?.kind === 'dir' ? target(to, from) : path(to)
        try {
          if (look(goal, false)) {
            if (!has('f')) throw sys('File exists')
            drop(goal)
          }
          if (has('s')) {
            const n = node('link', 0o777)
            n.text = from
            add(goal, n)
          } else {
            const n = look(path(from), false)
            if (!n) {
              bad(`failed to access '${from}': No such file or directory`)
              break
            }
            if (n.kind === 'dir') {
              bad(`${from}: hard link not allowed for directory`)
              break
            }
            add(goal, n)
            n.links++
          }
        } catch (e) {
          bad(`failed to create ${has('s') ? 'symbolic' : 'hard'} link '${to}': ${(e as Error).message}`)
        }
        break
      }
      case 'readlink': {
        if (has('f')) return program(['realpath', ...rest], env, stdin)
        const n = look(path(rest[0]), false)
        if (n?.kind === 'link') out = n.text + '\n'
        else code = 1
        break
      }
      case 'chmod': {
        const deep = rest[0] === '-R' && !!rest.shift(),
          [how = '', ...files] = rest
        every(
          deep ? files.flatMap((f) => tree(f).map((x) => x[0])) : files,
          (p) => {
            const n = look(path(p))
            if (!n) throw missing()
            if (n.owner !== me && !boss) throw sys('Operation not permitted')
            if (/^[0-7]{3,4}$/.test(how)) return void (n.mode = parseInt(how, 8))
            for (const part of how.split(',')) {
              const m = part.match(/^([ugoa]*)([-+=])([rwx]*)$/)
              if (!m) throw new Stop(`chmod: invalid mode: ‘${how}’`)
              const bits = [...m[3]].reduce((s, c) => s | { r: 4, w: 2, x: 1 }[c]!, 0)
              for (const [who, s] of [
                ['u', 6],
                ['g', 3],
                ['o', 0],
              ] as [string, number][])
                if (!m[1] || m[1].includes('a') || m[1].includes(who)) {
                  if (m[2] === '=') n.mode &= ~(7 << s)
                  n.mode = m[2] === '-' ? n.mode & ~(bits << s) : n.mode | (bits << s)
                }
            }
          },
          (p) => `${look(path(p)) ? 'changing permissions of' : 'cannot access'} '${p}'`,
        )
        break
      }
      case 'chown':
      case 'chgrp': {
        const [who = '', ...files] = rest,
          [user, team] = name === 'chgrp' ? ['', who] : who.split(':')
        every(
          has('R') ? files.flatMap((f) => tree(f).map((x) => x[0])) : files,
          (p) => {
            const n = look(path(p))
            if (!n) throw missing()
            if (user || !/^(ann|team)$/.test(team)) {
              if (!boss) throw sys('Operation not permitted')
            } else mine(n)
            if (user) n.owner = user
            if (team) n.group = team
          },
          (p) => `changing ownership of '${p}'`,
        )
        break
      }
      case 'stat':
        every(
          rest,
          (p) => {
            const n = look(path(p), false)
            if (!n) throw missing()
            out +=
              (value.c ?? '%n: %s bytes, mode %a, %h links, inode %i').replace(
                /%([nsahiAUG])/g,
                (_, k: string) =>
                  String(
                    {
                      n: p,
                      s: size(n),
                      a: n.mode.toString(8),
                      h: n.links,
                      i: n.id,
                      A: letters(n),
                      U: n.owner,
                      G: n.group,
                    }[k],
                  ),
              ) + '\n'
          },
          (p) => `cannot statx '${p}'`,
        )
        break
      case 'grep': {
        const [what = '', ...files] = value.e === undefined ? rest : [value.e, ...rest],
          rule = regex(what, has('i') ? 'i' : ''),
          before = +(value.B ?? value.C ?? 0),
          after = +(value.A ?? value.C ?? 0)
        const names = has('r')
          ? (files.length ? files : ['.']).flatMap((f) =>
              tree(f)
                .filter(([, n]) => n.kind === 'file')
                .map((x) => x[0]),
            )
          : files
        let any = false
        const go = (text: string, label: string) => {
          const all = rows(text)
          const hits = all
            .flatMap((l, i) => (rule.test(l) !== has('v') ? [[i + 1, l] as const] : []))
            .slice(0, +(value.m ?? 1e9))
          any ||= hits.length > 0
          const pre = label && !has('h') ? label + ':' : ''
          if (has('q')) return
          if (has('l')) hits.length && lines([label])
          else if (has('c')) lines([pre + hits.length])
          else if (has('o'))
            lines(
              hits.flatMap(([, l]) =>
                (l.match(new RegExp(rule.source, 'g' + rule.flags)) ?? []).map((x) => pre + x),
              ),
            )
          else if (before || after) {
            // The lines around a match, with -- where something was left out
            const at = new Set(hits.map((h) => h[0]))
            let last = 0
            all.forEach((l, k) => {
              const i = k + 1
              if (!hits.some(([h]) => i >= h - before && i <= h + after)) return
              if (last && i > last + 1) out += '--\n'
              last = i
              const sign = at.has(i) ? ':' : '-'
              out += (pre && label + sign) + (has('n') ? i + sign : '') + l + '\n'
            })
          } else lines(hits.map(([i, l]) => pre + (has('n') ? i + ':' : '') + l))
        }
        if (names.length)
          every(names, (f) => go(read(f, env.cwd), names.length > 1 || has('r') || has('l') ? f : ''))
        else go(stdin, '')
        code = code ? 2 : any ? 0 : 1
        break
      }
      case 'sort': {
        const k = parseInt(value.k ?? '0'),
          to = parseInt(value.k?.split(',')[1] ?? '') || undefined,
          n = has('n') || has('h') || /[nh]/.test(value.k ?? ''),
          num = (s: string) => (has('h') || /h/.test(value.k ?? '') ? bytes(s) : parseFloat(s) || 0),
          back = has('r') || /r/.test(value.k ?? '') ? -1 : 1
        const key = (l: string) =>
          k ? (value.t ? l.split(value.t) : l.trim().split(/\s+/)).slice(k - 1, to).join(' ') : l
        const by = (a: string, b: string) => (a < b ? -1 : +(a > b))
        let all = rows(input()).sort((a, b) => {
          const d = n ? num(key(a)) - num(key(b)) : by(key(a), key(b))
          return back * (d || (has('u') ? 0 : by(a, b)))
        })
        if (has('u'))
          all = all.filter(
            (l, i) => !i || (n ? num(key(l)) !== num(key(all[i - 1])) : key(l) !== key(all[i - 1])),
          )
        lines(all)
        break
      }
      case 'uniq': {
        const groups: [string, number][] = []
        rows(input()).forEach((l) =>
          groups.at(-1)?.[0] === l ? groups.at(-1)![1]++ : groups.push([l, 1]),
        )
        lines(
          groups
            .filter((g) => (has('d') ? g[1] > 1 : has('u') ? g[1] === 1 : true))
            .map(([l, n]) => (has('c') ? String(n).padStart(7) + ' ' + l : l)),
        )
        break
      }
      case 'wc': {
        const counts = (s: string) => {
          const all = [
            (s.match(/\n/g) ?? []).length,
            s.split(/\s+/).filter(Boolean).length,
            new TextEncoder().encode(s).length,
          ]
          return ['l', 'w', 'c'].flatMap((f, i) => (has(f) || !flags.size ? [all[i]] : []))
        }
        const found: [number[], string][] = []
        if (rest.length) every(rest, (p) => found.push([counts(read(p, env.cwd)), p]))
        else found.push([counts(stdin), ''])
        if (rest.length > 1)
          found.push([found[0][0].map((_, i) => found.reduce((s, f) => s + f[0][i], 0)), 'total'])
        const w =
          found[0]?.[0].length > 1 || rest.length > 1
            ? Math.max(rest.length ? 1 : 7, ...found.flatMap((f) => f[0]).map((n) => String(n).length))
            : 1
        lines(found.map(([n, p]) => n.map((x) => String(x).padStart(w)).join(' ') + (p ? ' ' + p : '')))
        break
      }
      case 'head':
      case 'tail': {
        const v = value.n ?? '10',
          n = Math.abs(parseInt(v)),
          all = rows(input())
        lines(
          name === 'head'
            ? all.slice(0, v[0] === '-' ? -n : n)
            : v[0] === '+'
              ? all.slice(n - 1)
              : n
                ? all.slice(-n)
                : [],
        )
        if (name === 'tail' && has('f'))
          err += '(Here it stops after the last line. A real one waits for more.)\n'
        break
      }
      case 'cut': {
        const d = value.c ? '' : (value.d ?? '\t'),
          pick = (value.c ?? value.f ?? '1').split(',').flatMap((s) => {
            const [a, b = a] = s.split('-')
            return Array.from({ length: (b === '' ? 200 : +b) - (+a || 1) + 1 }, (_, i) => (+a || 1) + i)
          })
        lines(
          rows(input()).map((l) =>
            l.includes(d)
              ? pick
                  .map((i) => l.split(d)[i - 1])
                  .filter((x) => x !== undefined)
                  .join(d)
              : l,
          ),
        )
        break
      }
      case 'tr': {
        const from = set(rest[0] ?? ''),
          to = set(rest[1] ?? '')
        const squeeze = (s: string, list: string) =>
          s.replace(/(.|\n)\1+/g, (m) => (list.includes(m[0]) ? m[0] : m))
        if (has('d')) out = [...stdin].filter((c) => !from.includes(c)).join('')
        else {
          out = to
            ? [...stdin].map((c) => (from.includes(c) ? (to[from.indexOf(c)] ?? to.at(-1)) : c)).join('')
            : stdin
          if (has('s')) out = squeeze(out, to || from)
        }
        break
      }
      case 'sed': {
        const [all = '', ...files] = rest
        // Every command may start with the lines it’s for: 3s/old/new/ or /word/d or 2,$p
        type Spot = { n?: number; like?: RegExp }
        type Order = { from?: Spot; to?: Spot; do: string; text: string; rule?: RegExp; print?: boolean }
        const orders: Order[] = [],
          spot = '(\\d+|\\$|/(?:\\\\.|[^/])+/)',
          place = (t: string | undefined): Spot | undefined =>
            !t
              ? undefined
              : t[0] === '/'
                ? { like: regex(t.slice(1, -1)) }
                : { n: t === '$' ? Infinity : +t }
        for (let left = all.trim(); left || !orders.length; left = left.replace(/^[;\s]+/, '')) {
          const [head, from, to] = left.match(new RegExp(`^(?:${spot}(?:,${spot})?)?\\s*`))!,
            how = left.slice(head.length),
            m =
              how.match(/^s(\W)((?:\\.|(?!\1).)*)\1((?:\\.|(?!\1).)*)\1([giIp]*)(?=\s*(?:[;\n]|$))/) ??
              how.match(/^([dp])(?=\s*(?:[;\n]|$))/) ??
              (head.trim() ? how.match(/^([aic])(?:\\\n?|\s)\s*(.*)/) : null)
          if (!m) {
            bad(`this small sed doesn’t know “${left.split(';')[0]}”. Try 's/old/new/'`)
            break
          }
          left = how.slice(m[0].length)
          orders.push({
            from: place(from),
            to: place(to),
            do: how[0] === 's' ? 's' : m[1],
            text:
              how[0] === 's'
                ? m[3]
                    .replace(/\$/g, '$$$$')
                    .replace(/(^|[^\\])&/g, '$1$$&')
                    .replace(/\\(\d)/g, '$$$1')
                    .replace(/\\([/&])/g, '$1')
                : (m[2] ?? ''),
            rule: how[0] === 's' ? regex(m[2], m[4].replace('p', '').toLowerCase()) : undefined,
            print: how[0] === 's' && m[4].includes('p'),
          })
        }
        if (code) break
        const edit = (text: string[]) => {
          const open = new Set<Order>(),
            made: string[] = []
          text.forEach((l, i) => {
            const last = i === text.length - 1,
              at = (x: Spot) => (x.like ? x.like.test(l) : x.n === i + 1 || (x.n === Infinity && last)),
              below: string[] = []
            let gone = false
            for (const o of orders) {
              let hit = !o.from || at(o.from)
              if (o.from && o.to) {
                if (open.has(o)) {
                  hit = true
                  if (at(o.to)) open.delete(o)
                } else if (hit && !(o.to.n && o.to.n <= i + 1)) open.add(o)
              }
              if (!hit) continue
              if (o.do === 's') {
                const was = l
                l = l.replace(o.rule!, o.text)
                if (o.print && l !== was) made.push(l)
              } else if (o.do === 'p') made.push(l)
              else if (o.do === 'i') made.push(o.text)
              else if (o.do === 'a') below.push(o.text)
              else {
                // For several lines in a row, the new text comes once, after the last one.
                if (o.do === 'c' && !open.has(o)) made.push(o.text)
                gone = true
                break
              }
            }
            if (!gone && !has('n')) made.push(l)
            made.push(...below)
          })
          return made
        }
        if (has('i'))
          for (const f of files) {
            const was = input([f])
            if (value.i) write(f + value.i, env.cwd, was)
            lines(edit(rows(was)))
            write(f, env.cwd, out)
            out = ''
          }
        else lines(edit(rows(input(files))))
        break
      }
      case 'tee':
        out = stdin
        every(rest, (p) => write(p, env.cwd, stdin, has('a')))
        break
      case 'find': {
        const start = rest[0]?.[0] === '-' || !rest.length ? '.' : rest.shift()!
        if (!look(path(start), false)) bad(`'${start}': No such file or directory`)
        const base = start.replace(/\/$/, '').split('/').length
        let found = tree(start, (p) => bad(`'${p}': Permission denied`)),
          quiet = false
        const than = (v: string, n: number) =>
          v[0] === '+'
            ? n > parseFloat(v.slice(1))
            : v[0] === '-'
              ? n < parseFloat(v.slice(1))
              : n === +v
        while (rest.length) {
          let f = rest.shift()!
          const not = (f === '!' || f === '-not') && !!(f = rest.shift() ?? '')
          const keep = (ok: (n: Node, p: string) => boolean) => {
            found = found.filter(([p, n]) => ok(n, p) !== not)
          }
          const v = /^-(empty|delete|print0?|exec)$/.test(f) ? '' : (rest.shift() ?? '')
          if (f === '-name') keep((_, p) => glob(v, true).test(split('/' + p)[1]))
          else if (f === '-iname')
            keep((_, p) => glob(v.toLowerCase(), true).test(split('/' + p)[1].toLowerCase()))
          else if (f === '-path') keep((_, p) => glob(v, true).test(p))
          else if (f === '-type') keep((n) => n.kind[0] === v)
          else if (f === '-links') keep((n) => than(v, n.links))
          else if (f === '-user') keep((n) => n.owner === v)
          else if (f === '-perm')
            keep((n) =>
              v[0] === '-'
                ? (n.mode & parseInt(v.slice(1), 8)) === parseInt(v.slice(1), 8)
                : n.mode === parseInt(v, 8),
            )
          else if (f === '-maxdepth') keep((_, p) => p.replace(/\/$/, '').split('/').length - base <= +v)
          else if (f === '-mtime') keep((n) => than(v, Math.max(0, Math.floor(n.days))))
          else if (f === '-size') {
            // Sizes are rounded up to whole units before they are compared.
            const one = { c: 1, k: 1024, M: 1024 ** 2, G: 1024 ** 3 }[v.at(-1)!] ?? 512
            keep((n) => than(v, Math.ceil(size(n) / one)))
          } else if (f === '-empty') keep((n) => (n.kind === 'dir' ? !n.kids.size : !size(n)))
          else if (f === '-print') quiet = false
          else if (f === '-print0') {
            out += found.map((x) => x[0] + '\0').join('')
            quiet = true
          } else if (f === '-delete') {
            every(
              found.map((x) => x[0]).reverse(),
              (p) => {
                if (look(path(p), false)?.kids.size) throw sys('Directory not empty')
                drop(path(p))
              },
              (p) => `cannot delete '${p}'`,
            )
            quiet = true
          } else if (f === '-exec') {
            const end = rest.findIndex((x) => x === ';' || x === '+')
            if (end < 0) {
              bad('missing argument to ‘-exec’')
              break
            }
            const [cmd, sign] = [rest.splice(0, end), rest.shift()],
              files = found.map((x) => x[0])
            for (const some of sign === '+' ? [files] : files.map((x) => [x])) {
              if (!some.length) continue
              const r = find(
                cmd.flatMap((x) => (x === '{}' ? some : [x.replaceAll('{}', some[0])])),
                env,
                '',
              )
              out += r.out
              err += r.err
            }
            quiet = true
          } else {
            bad(`this small find doesn’t know ${f}`)
            quiet = true
          }
        }
        if (!quiet) lines(found.map((x) => x[0]))
        break
      }
      case 'seq': {
        const [a, b] = rest.length > 1 ? [+rest[0], +rest.at(-1)!] : [1, +rest[0]],
          by = rest.length > 2 ? +rest[1] : 1
        for (let i = a, n = 0; (by > 0 ? i <= b : i >= b) && n < 5000; i += by, n++) out += i + '\n'
        break
      }
      case 'xargs': {
        const all = stdin.split(has('0') ? '\0' : value.I ? '\n' : /\s+/).filter(Boolean),
          n = value.I ? 1 : +(value.n ?? 0) || Math.max(1, all.length)
        // Without input, the command still runs once, unless there is an -r.
        if (!all.length && !has('r') && !value.I) return find(rest.length ? rest : ['echo'], env, '')
        for (let i = 0; i < all.length; i += n) {
          const some = all.slice(i, i + n)
          const r = find(
            value.I
              ? rest.map((x) => x.replaceAll(value.I, some[0]))
              : [...(rest.length ? rest : ['echo']), ...some],
            env,
            '',
          )
          out += r.out
          err += r.err
          code ||= r.code ? 123 : 0
        }
        break
      }
      case 'basename':
        out =
          split('/' + rest[0])[1].replace(
            rest[1] ? new RegExp(rest[1].replace(/\./g, '\\.') + '$') : '',
            '',
          ) + '\n'
        break
      case 'dirname':
        out = (rest[0].includes('/') ? split(rest[0])[0] : '.') + '\n'
        break
      case 'rev':
        lines(rows(input()).map((l) => [...l].reverse().join('')))
        break
      case 'tac':
        lines(rows(input()).reverse())
        break
      case 'whoami':
        out = (boss ? 'root' : me) + '\n'
        break
      case 'id':
        out = boss
          ? 'uid=0(root) gid=0(root)\n'
          : 'uid=1000(ann) gid=1000(ann) groups=1000(ann),1001(team)\n'
        break
      case 'groups':
        out = 'ann team\n'
        break
      case 'hostname':
        out = 'web-1\n'
        break
      case 'uname':
        out = 'Linux\n'
        break
      case 'umask':
        if (rest[0]) mask = parseInt(rest[0], 8)
        else out = mask.toString(8).padStart(4, '0') + '\n'
        break
      case 'realpath': {
        every(rest, (p) => {
          let at = path(p)
          if (!look(split(at)[0])) throw missing()
          for (let n = look(at, false); n?.kind === 'link'; n = look(at, false))
            at = absolute(n.text, split(at)[0])
          out += at + '\n'
        })
        break
      }
      case 'env':
      case 'printenv':
        if (rest[0]) {
          const v = env.exported.has(rest[0]) ? env.vars.get(rest[0]) : undefined
          if (v === undefined) code = 1
          else out = v + '\n'
        } else
          lines([...env.exported].filter((k) => env.vars.has(k)).map((k) => k + '=' + env.vars.get(k)))
        break
      case 'date': {
        const d = new Date(clock)
        const part: Record<string, string> = {
          Y: String(d.getUTCFullYear()),
          m: two(d.getUTCMonth() + 1),
          d: two(d.getUTCDate()),
          H: two(d.getUTCHours()),
          M: two(d.getUTCMinutes()),
          S: two(d.getUTCSeconds()),
          a: weekdays[d.getUTCDay()],
          A: d.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }),
          B: d.toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' }),
          e: String(d.getUTCDate()).padStart(2),
          j: String(Math.floor((+d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5)).padStart(3, '0'),
          u: String(d.getUTCDay() || 7),
          y: two(d.getUTCFullYear() % 100),
          b: months[d.getUTCMonth()],
          s: String(Math.floor(clock / 1000)),
        }
        const how = (rest.find((x) => x[0] === '+') ?? '+%a %b %d %T UTC %Y').slice(1)
        out =
          how
            .replace(/%F/g, '%Y-%m-%d')
            .replace(/%T/g, '%H:%M:%S')
            .replace(/%(\w)/g, (m, k: string) => part[k] ?? m) + '\n'
        break
      }
      case 'sleep':
        out = pass(1000 * (parseFloat(rest[0]) || 0))
        break
      case 'wait': {
        const last = Math.max(clock, ...procs.map((p) => ends.get(p.pid) ?? 0))
        out = apart ? '' : pass(last - clock)
        break
      }
      case 'jobs':
        lines(procs.filter((p) => p.job).map((p) => `[${p.job}]  Running  ${p.source} &`))
        break
      case 'ps':
      case 'top': {
        const wide = /a|e/.test(rest.find((x) => !x.startsWith('--')) ?? '') || name === 'top'
        const key = (value.sort ?? rest.find((x) => x.startsWith('--sort='))?.slice(7) ?? '').replace(
          '%',
          '',
        )
        const list = [...procs, { pid: 4020, user: 'ann', cpu: 0, mem: 0.1, name: 'bash' }].sort(
          (a, b) =>
            name === 'top' || key === '-cpu'
              ? b.cpu - a.cpu
              : key === '-mem'
                ? b.mem - a.mem
                : a.pid - b.pid,
        )
        const cell = (a: string, b: string, c: string, d: string, e: string) =>
          `${a.padEnd(8)} ${b.padStart(5)} ${c.padStart(5)} ${d.padStart(5)}  ${e}`
        if (wide)
          lines([
            cell('USER', 'PID', '%CPU', '%MEM', 'COMMAND'),
            ...list.map((p) => cell(p.user, String(p.pid), p.cpu.toFixed(1), p.mem.toFixed(1), p.name)),
          ])
        else
          lines([
            '  PID COMMAND',
            ...list
              .filter((p) => p.user === 'ann' && (p.job || p.pid === 4020))
              .map((p) => `${String(p.pid).padStart(5)} ${p.name}`),
          ])
        break
      }
      case 'kill': {
        const hard = /^-(9|KILL|SIGKILL)$/.test(rest[0] ?? '')
        const list = rest.filter((x) => x[0] !== '-')
        if (!list.length) bad('usage: kill [-9] pid', 2)
        letGo(list).forEach((p, i) =>
          p
            ? strike(p, hard)
            : bad(list[i][0] === '%' ? `${list[i]}: no such job` : `(${list[i]}) - No such process`),
        )
        break
      }
      case 'pgrep':
      case 'pkill': {
        const hit = procs.filter((p) =>
          regex(rest[0] ?? '').test(has('f') ? p.name : p.name.split(' ')[0]),
        )
        if (!hit.length) code = 1
        else if (name === 'pkill') hit.forEach((p) => strike(p, value.n === '9'))
        else lines(hit.map((p) => p.pid + (has('a') || has('l') ? ' ' + p.name : '')))
        break
      }
      case 'systemctl': {
        const [todo = '', unit = ''] = rest,
          short = unit.replace(/\.service$/, ''),
          full = short + '.service'
        const proc = procs.find((p) => p.name.split(' ')[0] === short && !p.job)
        const fail = (s: string, n: number) => {
          err += s + '\n'
          code = n
        }
        if (!short) fail('usage: systemctl status|start|stop|restart name', 1)
        else if (!proc && !asleep.has(short)) fail(`Unit ${full} could not be found.`, 4)
        else if (todo === 'status') {
          lines([
            '● ' + full,
            '     Active: ' + (proc ? 'active (running)' : 'inactive (dead)'),
            ...(proc ? [`   Main PID: ${proc.pid} (${short})`] : []),
          ])
          code = proc ? 0 : 3
        } else if (!/^(start|stop|restart)$/.test(todo)) fail(`Unknown command verb ${todo}.`, 1)
        else if (!boss) fail(`Failed to ${todo} ${full}: Access denied. Put sudo in front.`, 4)
        else {
          if (proc && todo !== 'start') {
            const mine = (x: { pid: number }) => x.pid === proc.pid
            asleep.set(short, { proc, ports: ports.filter(mine), holds: holds.filter(mine) })
            gone(proc)
          }
          const was = asleep.get(short)
          if (was && todo !== 'stop') {
            const pid = next++
            procs.push({ ...was.proc, pid })
            ports.push(...was.ports.map((p) => ({ ...p, pid })))
            holds.push(...was.holds.filter((h) => look(h.path)).map((h) => ({ ...h, pid })))
            asleep.delete(short)
            // A program reads its settings when it starts.
            for (const w of wakes)
              if (w.name === short && !list(parse(w.check), copy(env), '').code) pages.set(w.page, w.now)
          }
        }
        break
      }
      case 'uptime': {
        const busy = procs.reduce((s, p) => s + p.cpu, 0) / 100
        const d = new Date(clock)
        out = ` ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())} up 41 days, load average: ${busy.toFixed(2)}, ${(busy * 0.9).toFixed(2)}, ${(busy * 0.6).toFixed(2)}\n`
        break
      }
      case 'ss':
      case 'netstat':
        lines([
          'State   Local Address:Port  Process',
          ...ports.map((p) => {
            const who = procs.find((x) => x.pid === p.pid)
            return `LISTEN  ${('0.0.0.0:' + p.port).padEnd(18)}  ${who?.name.split(' ')[0] ?? '-'},pid=${p.pid}`
          }),
        ])
        break
      case 'lsof': {
        const cell = (a: string, b: string, c: string, d: string) =>
          `${a.padEnd(9)} ${b.padStart(5)} ${c.padEnd(6)} ${d}`
        const port = +(value.i ?? '').replace(/^.*:/, '')
        const open = [
          ...ports.map((p) => ({ ...p, path: `*:${p.port} (LISTEN)` })),
          ...holds.filter((h) => look(h.path)).map((h) => ({ ...h, port: 0 })),
          ...ghosts.map((g) => ({ ...g, port: 0, path: `${g.path} (deleted) ${human(g.size)}` })),
        ].filter((x) =>
          value.i !== undefined
            ? port
              ? x.port === port
              : x.port
            : rest.includes('+L1')
              ? x.path.includes('(deleted)')
              : !rest[0] || x.path === path(rest[0]),
        )
        if (!open.length) code = 1
        else
          lines([
            cell('COMMAND', 'PID', 'USER', 'NAME'),
            ...open.map((x) => {
              const who = procs.find((p) => p.pid === x.pid)
              return cell(who?.name.split(' ')[0] ?? '?', String(x.pid), who?.user ?? '?', x.path)
            }),
          ])
        break
      }
      case 'ping':
      case 'traceroute':
      case 'dig':
      case 'whois': {
        const r = web.on() && web.run(name, { rest, has, value, headers })
        if (r) return r
        return { out, err: `${name}: this practice terminal has no network\n`, code: 127 }
      }
      case 'curl': {
        if (web.on()) {
          const r = web.run(name, { rest, has, value, headers })!
          let text = value.o === undefined ? r.out : ''
          if (value.o && value.o !== '/dev/null') write(value.o, env.cwd, r.out)
          if (value.w)
            text += value.w
              .replace('%{http_code}', String(r.status).padStart(3, '0'))
              .replace(/\\n/g, '\n')
          return { ...r, out: text }
        }
        const said = extra?.fetch?.(rest[0] ?? '')
        const at = (rest[0] ?? '').replace(/^https?:\/\//, ''),
          host = at.split('/')[0],
          port = +(host.split(':')[1] ?? 80),
          page = said?.status
            ? said.status + ' ' + said.body
            : (pages.get(at) ?? pages.get(at.includes('/') ? at.replace(/\/$/, '') : at + '/'))
        const local = /^(localhost|127\.0\.0\.1)/.test(host)
        if (said && !said.status)
          bad(
            said.body === 'timeout'
              ? `(28) Failed to connect to ${host.split(':')[0]} port ${port}: Connection timed out`
              : said.body === 'reset'
                ? '(56) Recv failure: Connection reset by peer'
                : `(7) Failed to connect to ${host.split(':')[0]} port ${port}: Connection refused`,
            said.body === 'timeout' ? 28 : said.body === 'reset' ? 56 : 7,
          )
        else if (!said && local && !ports.some((p) => p.port === port))
          bad(`(7) Failed to connect to ${host.split(':')[0]} port ${port}: Connection refused`, 7)
        else if (page === undefined && !local) bad(`(6) Could not resolve host: ${host}`, 6)
        else {
          const [, status = '200', body = ''] = (page ?? '404 Not Found').match(/^(?:(\d{3}) )?([^]*)$/)!
          if (has('f') && +status >= 400) bad(`(22) The requested URL returned error: ${status}`, 22)
          else if (has('I')) out = `HTTP/1.1 ${status}\n`
          else if (has('i')) out = `HTTP/1.1 ${status} ${spoken[status] ?? ''}`.trim() + `\n\n${body}\n`
          else if (value.o === undefined) out = body + '\n'
          else if (value.o !== '/dev/null') write(value.o, env.cwd, body + '\n')
          if (value.w) out += value.w.replace('%{http_code}', status).replace(/\\n/g, '\n')
        }
        // With -s, even an error stays quiet, unless -S asks for it.
        if (has('s') && !has('S')) err = ''
        break
      }
      case 'df': {
        const used = full(),
          show = (n: number) => (has('h') ? human(n) : String(Math.ceil(n / 1024))),
          cells = [
            ['Filesystem', has('h') ? 'Size' : '1K-blocks', 'Used', 'Avail', 'Use%', 'Mounted on'],
            [
              '/dev/vda1',
              show(disk.size),
              show(Math.min(used, disk.size)),
              show(Math.max(0, disk.size - used)),
              Math.min(100, Math.ceil((100 * used) / disk.size)) + '%',
              '/',
            ],
          ]
        lines(
          cells.map((c) =>
            c
              .map((x, i) => (i && i < 5 ? x.padStart(Math.max(...cells.map((r) => r[i].length))) : x))
              .join('  '),
          ),
        )
        break
      }
      case 'du': {
        const blocks = (n: Node): number =>
          (n.kind === 'link' ? 0 : Math.ceil(size(n) / 4096) * 4096) +
          [...n.kids.values()].reduce((s, k) => s + blocks(k), 0)
        const show = (n: number) => (has('h') ? human(n) : String(n / 1024))
        every(
          rest.length ? rest : ['.'],
          (p) => {
            const top = look(path(p), false)
            if (!top) throw missing()
            const go = (p: string, n: Node, deep: number) => {
              for (const [k, kid] of [...n.kids].sort(([a], [b]) => (a < b ? -1 : 1)))
                if (kid.kind === 'dir' || has('a')) go(p.replace(/\/$/, '') + '/' + k, kid, deep + 1)
              if (deep <= (has('s') ? 0 : +(value.d ?? 99))) out += show(blocks(n)) + '\t' + p + '\n'
            }
            go(p, top, 0)
          },
          (p) => `cannot access '${p}'`,
        )
        break
      }
      case 'tree': {
        const at = rest[0] ?? '.',
          top = look(path(at))
        if (!top) {
          bad(`${at}: No such file or directory`)
          break
        }
        let [dirs, files] = [0, 0]
        const go = (n: Node, pre: string) => {
          const kids = [...n.kids]
            .filter(([k]) => k[0] !== '.' || has('a'))
            .sort(([a], [b]) => (a < b ? -1 : 1))
          kids.forEach(([k, kid], i) => {
            const end = i === kids.length - 1
            if (kid.kind === 'dir') dirs++
            else files++
            out += `${pre}${end ? '└── ' : '├── '}${k}${kid.kind === 'link' ? ' -> ' + kid.text : ''}\n`
            go(kid, pre + (end ? '    ' : '│   '))
          })
        }
        out = at + '\n'
        go(top, '')
        out += `\n${dirs} ${dirs === 1 ? 'directory' : 'directories'}, ${files} ${files === 1 ? 'file' : 'files'}\n`
        break
      }
      case 'file':
        every(rest, (p) => {
          const n = look(path(p), false)
          if (!n) throw missing()
          out += `${p}: ${
            n.kind === 'dir'
              ? 'directory'
              : n.kind === 'link'
                ? 'symbolic link to ' + n.text
                : n.pack || /\.(gz|tgz)$/.test(p)
                  ? 'gzip compressed data'
                  : /^#!.*sh/.test(n.text)
                    ? 'shell script, ASCII text executable'
                    : n.text
                      ? 'ASCII text'
                      : 'empty'
          }\n`
        })
        break
      case 'truncate':
        every(rest, (p) => {
          const n = look(path(p))
          if (n && !may(n, 2)) throw denied()
          if (!n) write(p, env.cwd, '')
          const to = bytes(value.s ?? '0')
          Object.assign(look(path(p))!, {
            text: (n?.text ?? '').slice(0, to),
            bulk: to > 1e6 ? to : undefined,
          })
        })
        break
      case 'gzip':
      case 'gunzip':
        every(rest, (p) => {
          const n = look(path(p))
          if (!n) throw missing()
          if (n.kind === 'dir') throw sys('is a directory -- ignored')
          const small = name === 'gzip'
          add(path(small ? p + '.gz' : p.replace(/\.gz$/, '')), n)
          n.links++
          drop(path(p))
          // Logs repeat themselves a lot, so about a tenth is left.
          n.bulk = small
            ? Math.ceil(size(n) / 10) + 20
            : n.bulk && n.bulk > 1e5
              ? (n.bulk - 20) * 10
              : undefined
        })
        break
      case 'tar': {
        const at = value.f ?? '',
          into = value.C ? path(value.C) : env.cwd
        if (has('c')) {
          const list: [string, Node][] = []
          every(
            rest,
            (p) => {
              const n = look(absolute(p, into), false)
              if (!n) throw missing()
              const kept = clone(n)
              const note = (k: Node) => {
                const set = (o: string) => args.find((a) => a.startsWith(o))?.slice(o.length)
                k.noted = set('--mtime=') ?? new Date(k.at).toISOString()
                k.owner = set('--owner=')?.replace(/^0$/, 'root') ?? k.owner
                k.group = set('--group=')?.replace(/^0$/, 'root') ?? k.group
                k.kids.forEach(note)
              }
              note(kept)
              list.push([p.replace(/^\/|\/$/g, ''), kept])
            },
            (p) => p + ': Cannot stat',
          )
          write(at, env.cwd, '')
          const sum = list
            .flatMap(([, n]) => all(n))
            .reduce((s, n) => s + (n.kind === 'file' ? size(n) + 512 : 512), 0)
          // What tar writes next to each file: its time and its owner
          const notes = (n: Node): string =>
            [n.noted, n.owner, n.group, ...[...n.kids.values()].map(notes)].join(' ')
          Object.assign(look(path(at))!, {
            pack: list,
            bulk: Math.ceil(has('z') ? sum / 8 : sum),
            stamp: list.map(([, n]) => notes(n)).join('\n'),
          })
        } else {
          const n = look(path(at))
          if (!n?.pack) {
            bad(
              n
                ? 'This does not look like a tar archive'
                : `${at}: Cannot open: No such file or directory`,
              2,
            )
            break
          }
          if (has('t'))
            for (const [p, x] of n.pack) {
              const go = (p: string, n: Node) => {
                const who = n.owner + '/' + n.group,
                  size = n.kind === 'file' ? raw(n).length : 0
                if (has('v'))
                  out += `${letters(n)} ${who} ${String(size).padStart(Math.max(1, 18 - who.length))} ${(
                    n.noted ?? ''
                  )
                    .replace('T', ' ')
                    .padEnd(19, ' 00:00:00')
                    .slice(0, args.includes('--full-time') ? 19 : 16)} `
                out += p + (n.kind === 'dir' ? '/' : '') + '\n'
                ;[...n.kids].forEach(([k, kid]) => go(p + '/' + k, kid))
              }
              go(p, x)
            }
          else
            for (const [p, x] of n.pack) {
              const to = absolute(p, into)
              program(['mkdir', '-p', split(to)[0]], env, '')
              if (look(to, false)) drop(to)
              add(to, clone(x))
            }
        }
        break
      }
      case 'diff': {
        const [a, b] = [rows(read(rest[0], env.cwd)), rows(read(rest[1], env.cwd))]
        // The longest list of lines that both files have in the same order
        const best = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0) as number[])
        for (let i = a.length - 1; i >= 0; i--)
          for (let j = b.length - 1; j >= 0; j--)
            best[i][j] =
              a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1])
        let [i, j] = [0, 0]
        while (i < a.length || j < b.length) {
          if (i < a.length && j < b.length && a[i] === b[j]) {
            i++
            j++
            continue
          }
          const [x, y] = [i, j]
          while ((i < a.length || j < b.length) && !(i < a.length && j < b.length && a[i] === b[j]))
            if (j >= b.length || (i < a.length && best[i + 1][j] >= best[i][j + 1])) i++
            else j++
          const span = (from: number, to: number) => (to - from > 1 ? `${from + 1},${to}` : String(to))
          const kind = x === i ? 'a' : y === j ? 'd' : 'c'
          lines([
            (kind === 'a' ? x : span(x, i)) + kind + (kind === 'd' ? y : span(y, j)),
            ...a.slice(x, i).map((l) => '< ' + l),
            ...(kind === 'c' ? ['---'] : []),
            ...b.slice(y, j).map((l) => '> ' + l),
          ])
        }
        code = out ? 1 : 0
        break
      }
      case 'awk': {
        const [rule = '', ...files] = rest,
          text = input(files),
          [k, v] = (value.v ?? '').split('=')
        if (code) break
        try {
          out = awk(rule, text, value.F ?? '', k ? { [k]: v } : {})
        } catch (e) {
          bad((e as Error).message, 2)
        }
        break
      }
      case 'comm': {
        const [a, b] = rest.map((p) => rows(read(p, env.cwd)))
        const off = (n: string) => args.some((x) => /^-\d/.test(x) && x.includes(n))
        for (const l of [...new Set([...a, ...b])].sort()) {
          const which = a.includes(l) ? (b.includes(l) ? 3 : 1) : 2
          if (!off(String(which)))
            lines(['\t'.repeat([1, 2].filter((k) => k < which && !off(String(k))).length) + l])
        }
        break
      }
      case 'column': {
        const cells = rows(input()).map((l) => (value.s ? l.split(value.s) : l.trim().split(/\s+/))),
          wide = cells.reduce<number[]>(
            (w, r) => (r.forEach((x, i) => (w[i] = Math.max(w[i] ?? 0, x.length))), w),
            [],
          )
        lines(cells.map((r) => r.map((x, i) => (i < r.length - 1 ? x.padEnd(wide[i]) : x)).join('  ')))
        break
      }
      case 'read': {
        const from = env.lines ?? { text: stdin }
        if (!from.text) code = 1
        else {
          const i = from.text.indexOf('\n'),
            line = i < 0 ? from.text : from.text.slice(0, i)
          from.text = i < 0 ? '' : from.text.slice(i + 1)
          const sep = env.vars.get('IFS'),
            names = rest.length ? rest : ['REPLY']
          let left = sep === undefined ? line.trim() : line
          names.forEach((k, n) => {
            const cut = left.search(sep ? new RegExp(`[${sep}]`) : /\s/)
            if (n === names.length - 1 || cut < 0) {
              env.vars.set(k, left)
              left = ''
            } else {
              env.vars.set(k, left.slice(0, cut))
              left = sep ? left.slice(cut + 1) : left.slice(cut).trim()
            }
          })
        }
        break
      }
      case 'set':
        for (let i = 0; i < rest.length; i++) {
          const a = rest[i],
            on = a[0] === '-'
          if (!/^[-+]./.test(a)) {
            env.args = rest.slice(i)
            break
          }
          for (const f of a.slice(1) === 'o' ? [rest[++i]] : a.slice(1)) {
            if (f === 'o') env.opts[on ? 'add' : 'delete'](rest[++i])
            else {
              const k = ({ errexit: 'e', nounset: 'u', xtrace: 'x' } as Record<string, string>)[f] ?? f
              env.opts[on ? 'add' : 'delete'](k)
            }
          }
        }
        break
      case 'shift':
        env.args.splice(0, +(rest[0] ?? 1))
        break
      case 'let':
        code = +!rest.map((x) => sum(x, env)).at(-1)
        break
      case 'return':
        code = +(rest[0] ?? env.code)
        env.jump = 'return'
        break
      case 'local':
        rest.forEach((a) => env.vars.set(a.split('=')[0], a.split('=').slice(1).join('=')))
        break
      case 'break':
      case 'continue':
        env.jump = name
        break
      case 'alias':
        rest.forEach((a) => {
          const i = a.indexOf('=')
          if (i > 0) alias.set(a.slice(0, i), a.slice(i + 1))
        })
        if (!rest.length) lines([...alias].map(([k, v]) => `alias ${k}='${v}'`))
        break
      case 'unalias':
        rest.forEach((k) => alias.delete(k))
        break
      case 'which':
      case 'type':
      case 'command':
        if (name === 'command' && !has('v')) return find(args, env, stdin)
        rest.forEach((k) => {
          const at = where(k, env)
          if (alias.has(k) && name !== 'which')
            lines([
              name === 'type' ? `${k} is aliased to \`${alias.get(k)}'` : `alias ${k}='${alias.get(k)}'`,
            ])
          else if (at === 'builtin') {
            if (name === 'which') code = 1
            else lines([name === 'type' ? `${k} is a shell builtin` : k])
          } else if (at) lines([name === 'type' ? `${k} is ${at}` : at])
          else if (name === 'type') bad(`${k}: not found`)
          else code = 1
        })
        break
      case 'history':
        lines(
          typed
            .map((l, i) => String(i + 1).padStart(5) + '  ' + l)
            .slice(-(+(rest[0] ?? value.n ?? 0) || 1e4)),
        )
        break
      case 'man':
      case 'help':
        if (!rest[0]) {
          const names = Object.keys(manual)
          lines(
            Array.from({ length: Math.ceil(names.length / 6) }, (_, i) =>
              names
                .slice(i * 6, i * 6 + 6)
                .map((k) => k.padEnd(10))
                .join('')
                .trimEnd(),
            ),
          )
          lines(['', 'Type `man` and one of these names to see what it does.'])
        } else if (manual[rest[0]]) lines([`${rest[0]} - ${manual[rest[0]]}`])
        else bad(`No manual entry for ${rest[0]}`, 16)
        break
      case 'clear':
        break
      case 'source':
      case '.': {
        const r = list(parse(read(rest[0], env.cwd).replace(/^#!.*\n?/, '')), env, stdin)
        return r
      }
      case 'time': {
        const from = clock,
          r = find(rest, env, stdin),
          took = (clock - from) / 1000
        const real = `real  ${Math.floor(took / 60)}m${((took % 60) + 0.004).toFixed(3)}s\n`
        return { ...r, err: r.err + real }
      }
      // Here, nobody closes the terminal, so there's nothing to protect the command from.
      case 'nohup':
        return find(rest, env, stdin)
      case 'sudo': {
        const was = [boss, me] as const,
          other = rest[0] === '-u' ? rest[1] : undefined
        if (other && !look('/etc/passwd')?.text.match(new RegExp(`^${other}:`, 'm'))) {
          bad('unknown user ' + other)
          break
        }
        boss = !other || other === 'root'
        me = other ?? me
        try {
          return find(other ? rest.slice(2) : rest, env, stdin)
        } finally {
          ;[boss, me] = was
        }
      }
      case 'export':
        rest.forEach((a) => {
          const [k, ...v] = a.split('=')
          env.exported.add(k)
          if (v.length) env.vars.set(k, v.join('=').replace(/(^|:)~(?=\/|:|$)/g, '$1' + home))
        })
        break
      case 'unset':
        rest.forEach((k) => env.vars.delete(k))
        break
      case 'exit':
        code = +(rest[0] ?? env.code)
        env.over = true
        break
      // The new program takes the place of the shell, so nothing comes after it.
      case 'exec': {
        const r = args.length ? find(args, env, stdin) : { out, err, code }
        env.over = args.length > 0
        return r
      }
      case 'true':
      case ':':
        break
      case 'false':
        code = 1
        break
      case '[[': {
        if (rest.pop() !== ']]') return { out, err: '[[: missing `]]’\n', code: 2 }
        const [a, op, b] = rest,
          clean = (s = '') => s.replace(/\\([*?])/g, '$1')
        if (/^(==?|!=)$/.test(op ?? '')) {
          const hit = like(b).test(clean(a))
          code = +(hit === (op === '!='))
        } else if (op === '=~') {
          code = +!new RegExp(b.replace(/\[:(\w+):\]/g, (m, k: string) => classes[k] ?? m)).test(
            clean(a),
          )
        } else return program(['test', ...rest.map(clean)], env, stdin)
        break
      }
      case '[':
      case 'test': {
        if (name === '[' && rest.pop() !== ']') return { out, err: '[: missing `]’\n', code: 2 }
        const not = rest[0] === '!' && !!rest.shift(),
          [a = '', op, b = ''] = rest
        const n = rest.length === 2 && !shut(path(op)) ? look(path(op)) : undefined
        const yes =
          rest.length === 2
            ? {
                '-f': n?.kind === 'file',
                '-d': n?.kind === 'dir',
                '-e': !!n,
                '-s': !!n && size(n) > 0,
                '-L': look(path(op), false)?.kind === 'link',
                '-x': !!n && may(n, 1),
                '-r': !!n && may(n, 4),
                '-w': !!n && may(n, 2),
                '-z': !op,
                '-n': !!op,
              }[a]
            : rest.length === 3
              ? {
                  '=': a === b,
                  '==': a === b,
                  '!=': a !== b,
                  '-eq': +a === +b,
                  '-ne': +a !== +b,
                  '-gt': +a > +b,
                  '-lt': +a < +b,
                  '-ge': +a >= +b,
                  '-le': +a <= +b,
                }[op]
              : !!a
        code = +(!!yes === not)
        break
      }
      case 'sh':
      case 'bash':
        return child(
          rest[0] === '-c'
            ? rest[1]
            : (() => {
                try {
                  return read(rest[0], env.cwd)
                } catch (e) {
                  return `echo "${name}: ${rest[0]}: ${(e as Error).message}" >&2; exit 127`
                }
              })(),
          env,
          stdin,
          rest.slice(rest[0] === '-c' ? 3 : 1),
          rest[0] === '-c' ? (rest[2] ?? name) : rest[0],
        )
      default: {
        if (name.includes('/')) {
          const n = look(path(name))
          if (shut(path(name))) return { out, err: `${name}: Permission denied\n`, code: 126 }
          if (!n) return { out, err: `${name}: No such file or directory\n`, code: 127 }
          if (n.kind === 'dir') return { out, err: `${name}: Is a directory\n`, code: 126 }
          if (!may(n, 1)) return { out, err: `${name}: Permission denied\n`, code: 126 }
          const at = path(name).replace(/^(\/usr)?\/bin\//, '')
          if (!at.includes('/') && at in tools) return program([at, ...args], env, stdin)
          return child(n.text, env, stdin, args, name)
        }
        if (absent.has(name))
          return { out, err: `${name}: this practice terminal doesn’t have ${name}\n`, code: 127 }
        return { out, err: `${name}: command not found\n`, code: 127 }
      }
    }
    return { out, err, code }

    function tree(p: string, shut?: (p: string) => void): [string, Node][] {
      const n = look(path(p), false)
      if (!n) return []
      if (n.kind === 'dir' && !may(n, 4)) {
        shut?.(p)
        return [[p, n]]
      }
      return [
        [p, n],
        ...[...n.kids.keys()].sort().flatMap((k) => tree(p.replace(/\/$/, '') + '/' + k, shut)),
      ]
    }
  }
  // A child process only gets the exported variables, and it can't change its parent.
  let depth = 0
  function child(text: string, env: Env, stdin: string, args: string[], name = 'bash'): Result {
    if (++depth > 12) throw new Stop('too many programs started each other')
    const vars = new Map([...env.vars].filter(([k]) => env.exported.has(k)))
    vars.set('0', name)
    const [, more = ''] = text.match(/^#!\s*\S*sh -(\w+)/) ?? []
    const r = list(
      parse(text.replace(/^#!.*\n?/, '')),
      { cwd: env.cwd, code: 0, vars, exported: new Set(env.exported), args, opts: new Set(more) },
      stdin,
    )
    depth--
    return r
  }

  const env: Env = {
    cwd: seat.dir ?? home,
    vars: new Map([
      ['HOME', lord ? '/root' : home],
      ['USER', seat.user ?? 'ann'],
      ['PATH', '/usr/local/bin:/usr/bin:/bin'],
      ...Object.entries(seat.env ?? {}),
    ]),
    exported: new Set(['HOME', 'USER', 'PATH', ...Object.keys(seat.env ?? {})]),
    code: 0,
    args: [],
    opts: new Set(),
  }
  const failed = (e: unknown): Event => {
    if (!(e instanceof Stop) && !(e instanceof Quit) && !(e as { sys?: boolean }).sys) throw e
    return { error: { text: 'Shell: ' + (e as Error).message } }
  }
  // "path=text" makes a file and "path/" a folder. "$ command" runs one, and lines that start
  // with @ describe the machine: large files, owners, running programs, ports and the disk.
  function setup(l: string) {
    const [what, ...rest] = l.split(' ')
    if (web.setup(what, rest)) return
    if (extra?.setup?.(what, rest, hands(env, ''))) return
    if (what === '$') return void list(parse(l.slice(2)), copy(env), '')
    boss = true
    if (what === '@file') {
      // @file /var/log/app.log 2.1G 12 root:adm 640
      const [p, size, days = '1', who = '', mode = '644'] = rest
      program(['mkdir', '-p', split(absolute(p, home))[0]], env, '')
      if (!look(absolute(p, home))) write(p, home, '')
      const n = look(absolute(p, home))!,
        [user, team = user] = who.split(':')
      if (bytes(size) > n.text.length) n.bulk = bytes(size)
      Object.assign(n, { days: +days, mode: parseInt(mode, 8) })
      if (user) settled.add(Object.assign(n, { owner: user, group: team }))
    } else if (what === '@own') {
      // @own root:adm 750 /var/log
      const [who, mode, ...files] = rest,
        [user, team = user] = who.split(':')
      for (const f of files) {
        const n = look(absolute(f, home))
        if (!n) throw new Stop(f + ' is missing')
        for (const x of f.endsWith('/') ? all(n) : [n])
          settled.add(Object.assign(x, { owner: user, group: team }))
        n.mode = parseInt(mode, 8)
      }
    } else if (what === '@proc') {
      // @proc 812 www 97.5 3.2 node server.js, with a ! after the number for one that won't listen
      const [pid, user, cpu, mem, ...name] = rest
      procs.push({
        pid: parseInt(pid),
        user,
        cpu: +cpu,
        mem: +mem,
        name: name.join(' '),
        deaf: pid.endsWith('!'),
      })
    } else if (what === '@hold') holds.push({ pid: +rest[0], path: rest[1] })
    else if (what === '@port') ports.push({ port: +rest[0], pid: +rest[1], text: '' })
    else if (what === '@page') pages.set(rest[0], rest.slice(1).join(' '))
    else if (what === '@wake') {
      // @wake shop localhost:8080/ 200 Hello if grep -q port shop.conf: what a restart changes
      const [now, check] = rest.slice(2).join(' ').split(' if ')
      wakes.push({ name: rest[0], page: rest[1], now, check })
    } else if (what === '@disk') disk = { size: bytes(rest[0]), used: bytes(rest[1]) }
    else if (what === '@typed') typed.push(rest.join(' '))
    else if (what === '@in') env.cwd = absolute(rest[0], home)
    else if (l.endsWith('/')) program(['mkdir', '-p', l], env, '')
    else {
      const i = l.indexOf('='),
        p = l.slice(0, i)
      if (p.includes('/')) program(['mkdir', '-p', split(absolute(p, home))[0]], env, '')
      write(p, home, l.slice(i + 1).replaceAll('\\n', '\n') + (l.length > i + 1 ? '\n' : ''))
    }
    boss = false
  }
  // A whole machine: programs, settings, and folders that belong to the administrator
  function system() {
    boss = true
    program(['mkdir', '-p', '/etc', '/var/log', '/var/www'], env, '')
    const files: Record<string, string> = {
      '/etc/hosts': '127.0.0.1 localhost\n127.0.1.1 web-1\n',
      '/etc/passwd': `root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nann:x:1000:1000:Ann:${home}:/bin/bash\n`,
    }
    for (const [p, text] of Object.entries(files)) if (!look(p)) write(p, '/', text)
    for (const k of Object.keys(tools)) {
      const n = node('file', 0o755)
      look('/usr/bin')!.kids.set(k, Object.assign(n, { bulk: 48000 + ((n.id * 7919) % 90000) }))
    }
    const mark = (n: Node, path: string) => {
      if (path === home || path === '/tmp') return
      if (n.owner === 'ann' && !settled.has(n)) Object.assign(n, { owner: 'root', group: 'root' })
      n.kids.forEach((k, s) => mark(k, (path === '/' ? '' : path) + '/' + s))
    }
    mark(root, '/')
    look('/tmp')!.mode = 0o777
  }
  let broken: Event | undefined
  try {
    // The folders of the system are there before anybody signs in.
    boss = lord || !!seat.user
    program(['mkdir', '-p', seat.dir ?? home, '/tmp', '/usr/bin', '/usr/local/bin'], env, '')
    if (seat.user) {
      look('/tmp')!.mode = 0o777
      if (!lord)
        for (const d of [home, seat.dir ?? home]) Object.assign(look(d) ?? {}, { owner: me, group: me })
    }
    boss = lord
    const list = before.split('\n').filter(Boolean)
    list.filter((l) => l !== '@system').forEach(setup)
    if (list.includes('@system')) system()
  } catch (e) {
    broken = failed(e)
  }
  boss = lord
  live = true

  function run(code: string, notes: boolean | 'all' = true): Event[] {
    if (broken) return [broken]
    const events: Event[] = []
    work = 0
    depth = 0
    aside = ''
    try {
      const steps = parse(code),
        several = notes === 'all' || (notes && steps.length > 1)
      list(steps, env, '', (s, r) => {
        // Show each command above its output, without comments and only the first line of a block.
        const [top, ...more] = s.source.split('\n')
        const shown = '$ ' + short(top) + (s.back ? ' &' : '') + (more.length ? ' …' : '')
        if (several) events.push({ out: shown, tone: 'note' })
        // What curl -v tells about a conversation comes before the page, and it isn't a problem.
        const chat = r.err && !r.code && /\bcurl\b[^|]* -\w*v/.test(s.source)
        if (chat) events.push({ out: r.err.replace(/\n$/, '') })
        // Docker fetches a missing image before the container says anything.
        const fetched = r.err.match(/^Unable to find image [^]*?\nStatus: Downloaded .*\n/)?.[0] ?? ''
        if (fetched) {
          events.push({ out: fetched.trimEnd() })
          r = { ...r, err: r.err.slice(fetched.length) }
        }
        const said: Event[] = []
        if (r.out) said.push({ out: r.out.replace(/\n$/, '').slice(0, 6000) })
        if (r.err && !chat) {
          // Git also tells good news on the second channel, and what it fetched comes before the merge.
          const git = notes && /^(git|gh) /.test(s.source),
            fine = git && !/^(error|fatal|X |GraphQL|failed| ! \[)|\[rejected\]/m.test(r.err)
          said.push({ out: r.err.replace(/\n$/, ''), ...(fine ? {} : { tone: 'bad' as const }) })
          if (git && / (pull|push|fetch)\b/.test(s.source)) said.reverse()
        }
        events.push(...said)
      })
    } catch (e) {
      events.push(failed(e))
      env.code = 2
    }
    boss = lord
    track = undefined
    env.over = false
    env.jump = undefined
    env.calm = 0
    return events
  }
  return {
    run,
    // A script with a process of its own, the way a pipeline starts one. After each command, `hear` gets
    // what it printed.
    script(
      text: string,
      o: { cwd: string; vars: Record<string, string>; opts: string[] },
      hear: (r: Result, source: string) => void,
    ): number {
      if (broken) return 2
      work = 0
      depth = 0
      aside = ''
      const vars = new Map(Object.entries(o.vars)),
        own: Env = {
          cwd: o.cwd,
          code: 0,
          vars,
          exported: new Set(vars.keys()),
          args: [],
          opts: new Set(o.opts),
        }
      try {
        return list(parse(text), own, '', (s, r) => hear(r, s.source)).code
      } catch (e) {
        hear({ out: '', err: failed(e).error!.text.replace(/^Shell: /, '') + '\n', code: 2 }, '')
        return 2
      }
    },
    // One line at the prompt. !! stands for the line before.
    type(line: string) {
      const full = line.replace(/!!/g, () => typed.at(-1) ?? '')
      if (full.trim()) typed.push(full.trim())
      return run(full, false)
    },
    // The same line, together with what went from each command to the next
    belt(line: string): { stages: Stage[]; events: Event[] } {
      const stages: Stage[] = []
      track = stages
      const events = run(line, false)
      return { stages, events }
    },
    // Asks something without leaving a trace, such as `test -d archive`
    probe(line: string) {
      work = 0
      depth = 0
      try {
        return list(parse(line), copy(env), '').code
      } catch {
        return 2
      }
    },
    // Runs one command whose words are already apart
    call(words: string[]): { text: string; bad: boolean }[] {
      work = 0
      depth = 0
      try {
        const r = find(words, env, '')
        env.code = r.code
        return [
          { text: r.out.replace(/\n$/, ''), bad: false },
          { text: r.err.replace(/\n$/, ''), bad: true },
        ].filter((x) => x.text)
      } catch (e) {
        env.code = 2
        return [{ text: failed(e).error!.text, bad: true }]
      }
    },
    // Files that come from outside, such as those of an image
    put(p: string, f: Partial<Parcel> & { text: string }) {
      const was = boss
      boss = true
      const path = absolute(p, '/'),
        parts = path.split('/').slice(1),
        above = parts.map((_, i) => '/' + parts.slice(0, i + 1).join('/')).filter((d) => !look(d))
      program(['mkdir', '-p', p.endsWith('/') ? path : split(path)[0]], env, '')
      if (f.owner) for (const d of above) if (look(d)) look(d)!.owner = f.owner
      if (!p.endsWith('/')) {
        write(path, '/', f.text)
        const n = look(path)!
        if (f.size && f.size > f.text.length) n.bulk = f.size
        if (f.pack) Object.assign(n, { pack: f.pack, stamp: f.stamp })
        n.owner = f.owner ?? 'root'
        if (f.group) n.group = f.group
        // Texts and tables aren’t programs
        n.mode =
          /\.(txt|md|csv|json|ya?ml|toml|sql|html|css|py|env|wav|mp3|png|jpe?g|pdf|zip)$/.test(p) &&
          !f.text.startsWith('#!')
            ? 0o644
            : 0o755
      }
      const dir = look(p.endsWith('/') ? path : split(path)[0])
      if (dir && dir.kind === 'dir' && f.owner) dir.owner = f.owner
      if (dir && f.group) dir.group = f.group
      boss = was
    },
    dump(): [string, Parcel][] {
      const go = (path: string, n: Node): [string, Parcel][] =>
        n.kind === 'dir'
          ? [...n.kids].flatMap(([k, kid]) => go(path + '/' + k, kid))
          : [
              [
                path,
                {
                  text: n.text,
                  raw: raw(n),
                  size: size(n),
                  owner: n.owner,
                  pack: n.pack,
                  stamp: n.stamp,
                },
              ],
            ]
      return go('', root)
    },
    clock: () => clock,
    // Lets time pass without a command
    wait: (ms: number) => void pass(ms),
    cwd: () => env.cwd,
    code: () => env.code,
    typed: () => [...typed],
    get: (name: string) => env.vars.get(name),
    procs: () => procs.map((p) => ({ ...p })),
    ghosts: () => ghosts.map((g) => ({ ...g })),
    disk: () => ({ size: disk.size, used: full() }),
    has: (p: string) => !!look(absolute(p.replace(/^~/, home), env.cwd)),
    // The text of a file, as its owner sees it
    text: (p: string) => look(absolute(p.replace(/^~/, home), env.cwd))?.text,
    where: (name: string) => where(name, env),
    words: (line: string): string[] => {
      const [s] = parse(line)
      const c = s?.pipe[0]
      return c?.k === 'run' ? c.words.flatMap((w) => expand(w, env)) : []
    },
    // Everything below a folder, in the order in which a tree is drawn
    entries(from = home, hidden = false): Entry[] {
      const go = (path: string, n: Node, depth: number): Entry[] => [
        {
          path,
          name: depth ? split(path)[1] : path,
          depth,
          kind: n.kind,
          mode: n.mode,
          size: size(n),
          owner: n.owner,
          id: n.id,
          days: n.days,
        },
        ...[...n.kids]
          .filter(([k]) => hidden || k[0] !== '.')
          .sort(([a], [b]) => (a < b ? -1 : 1))
          .flatMap(([k, kid]) => go((path === '/' ? '' : path) + '/' + k, kid, depth + 1)),
      ]
      const n = look(from)
      return n ? go(from, n, 0) : []
    },
    // What the Tab key would add, and the choices if there are several
    finish(line: string): { line: string; choices: string[] } {
      const last = line.match(/\S*$/)![0],
        ahead = line.slice(0, line.length - last.length)
      const first = !ahead.trim() || /[|;&(]\s*$/.test(ahead)
      let names: string[],
        dir = ''
      if (first && !last.includes('/')) names = Object.keys(manual).filter((k) => k.startsWith(last))
      else {
        dir = last.includes('/') ? last.slice(0, last.lastIndexOf('/') + 1) : ''
        const from = look(absolute(dir.replace(/^~/, home) || '.', env.cwd)),
          part = last.slice(dir.length)
        names = [...(from?.kids ?? [])]
          .filter(([k]) => k.startsWith(part) && (k[0] !== '.' || part[0] === '.'))
          .map(([k, n]) => k.replace(/([ '"()&;])/g, '\\$1') + (n.kind === 'dir' ? '/' : ''))
          .sort()
      }
      if (!names.length) return { line, choices: [] }
      let same = names[0]
      while (!names.every((n) => n.startsWith(same))) same = same.slice(0, -1)
      const done = names.length === 1
      return {
        line: ahead + dir + same + (done && !same.endsWith('/') ? ' ' : ''),
        choices: done ? [] : names,
      }
    },
  }
}
