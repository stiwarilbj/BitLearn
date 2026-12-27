import type { Host, World } from '../threads/machine.ts'
import { natives, type Tools as Asked } from '../threads/natives.ts'
import * as T from '../threads/things.ts'
import type { Dict, List, Val } from '../threads/things.ts'

// What a program can see of the computer it runs on: variables, arguments, files and the version of Python.
export type Place = {
  cwd: string
  env: Record<string, string>
  read: (path: string) => string | undefined
  write: (path: string, text: string) => void
  // All files below the folder, with paths that start there
  list: () => string[]
  seed: number
  // 3.13 unless somebody has set up another one
  version?: string
  os?: 'Linux' | 'macOS' | 'Windows'
}
export const newest = '3.13'
const patches: Record<string, number> = { '3.10': 20, '3.11': 15, '3.12': 13, '3.13': 14, '3.14': 6 }
export const full = (v: string) => (v.split('.').length > 2 ? v : `${v}.${patches[v] ?? 0}`)
const minor = (v = newest) => +v.split('.')[1]
export const dict = (o: Record<string, Val>): Dict => ({
  t: 'dict',
  m: new Map(Object.entries(o).map(([k, v]) => [T.keyOf(k), [k, v]])),
})
// JSON and Python's lists and dictionaries, in both directions
export const fromJson = (v: unknown, text = ''): Val =>
  Array.isArray(v)
    ? T.list(v.map((x) => fromJson(x)))
    : typeof v === 'object' && v !== null
      ? dict(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fromJson(x)])))
      : typeof v === 'number' && (!Number.isInteger(v) || /[.e]/i.test(text))
        ? T.real(v)
        : (v as Val)
export function toJson(v: Val, indent: number | null, deep = 0): string {
  const line = indent === null ? '' : '\n' + ' '.repeat(indent * (deep + 1)),
    end = indent === null ? '' : '\n' + ' '.repeat(indent * deep),
    comma = indent === null ? ', ' : ','
  if (v === null || typeof v === 'boolean' || typeof v === 'number') return String(v)
  if (typeof v === 'string') return JSON.stringify(v)
  if (v.t === 'real') return T.fixed(v.n)
  if (v.t === 'list' || v.t === 'tuple')
    return v.v.length
      ? `[${v.v.map((x) => line + toJson(x, indent, deep + 1)).join(comma)}${end}]`
      : '[]'
  if (v.t === 'dict')
    return v.m.size
      ? `{${[...v.m.values()].map(([k, x]) => `${line}${JSON.stringify(T.str(k))}: ${toJson(x, indent, deep + 1)}`).join(comma)}${end}}`
      : '{}'
  return T.raise('TypeError', `Object of type ${T.typeName(v)} is not JSON serializable`)
}
const word = (v: Val | undefined) => (v === undefined ? '' : typeof v === 'string' ? v : T.str(v))
const def = (id: string, run: (x: Asked) => Val | undefined | void) =>
  (natives[id] = { run, quiet: true })
def(
  'os.getenv',
  (x) =>
    (x.w.host!.values.get('os.environ') as Dict).m.get(T.keyOf(x.args[0]))?.[1] ?? x.args[1] ?? null,
)
def('sys.exit', (x) => {
  const e = T.oops('SystemExit')
  e.parts.set('args', T.list([x.args[0] ?? null], 'tuple'))
  throw new T.Raised(e)
})
def('json.loads', (x) => {
  try {
    return fromJson(JSON.parse(word(x.args[0])))
  } catch {
    return x.raise('ValueError', 'Expecting value: line 1 column 1 (char 0)')
  }
})
def('json.dumps', (x) => toJson(x.args[0], T.num(x.keys.get('indent') ?? null)))
def('platform.system', (x) => x.w.host!.values.get('platform')!)
def('platform.python_version', (x) => x.w.host!.values.get('version')!)
def('itertools.batched', (x) => {
  const all = natives.list.run({ ...x, args: [x.args[0]] }) as List,
    n = T.num(x.args[1])!
  const out: Val[] = []
  for (let i = 0; i < all.v.length; i += n) out.push(T.list(all.v.slice(i, i + n), 'tuple'))
  return T.list(out)
})
const host = (x: Asked) => x.w.host!
def('__read', (x) => {
  const p = word(x.args[0])
  return host(x).read(p) ?? x.raise('FileNotFoundError', `[Errno 2] No such file or directory: '${p}'`)
})
def('__write', (x) => {
  host(x).write(word(x.args[0]), word(x.args[1]))
  return word(x.args[1]).length
})
def('__has', (x) => host(x).read(word(x.args[0])) !== undefined)

// Files that come with Python. They're written in Python, too.
export const library: Record<string, string> = {
  pathlib: `class Path:
    def __init__(self, name):
        self.path = str(name)
        self.name = self.path.split("/")[-1]
    def read_text(self):
        return __read(self.path)
    def write_text(self, text):
        return __write(self.path, text)
    def exists(self):
        return __has(self.path)
    def __str__(self):
        return self.path
`,
}
const since: Record<string, number> = { 'itertools.batched': 12 }
export function computer(p: Place, args: string[], more: Partial<Host> = {}): Host {
  const v = p.version ?? newest
  return {
    modules: new Set(['os', 'sys', 'json', 'platform', 'itertools', ...(more.modules ?? [])]),
    values: new Map<string, Val>([
      ['cwd', p.cwd],
      ['platform', p.os === 'macOS' ? 'Darwin' : (p.os ?? 'Linux')],
      ['version', full(v)],
      ['os.environ', dict(p.env)],
      ['sys.argv', T.list(args)],
      ['sys.version_info', T.list(full(v).split('.').map(Number), 'tuple')],
    ]),
    // A Mac doesn't care about capital letters in file names. Linux does.
    read: (path) =>
      p.read(path) ??
      (p.os === 'macOS' || p.os === 'Windows'
        ? p.read(p.list().find((f) => f.toLowerCase() === path.toLowerCase()) ?? path)
        : undefined),
    write: p.write,
    seen: new Map(),
    blame: null,
    lines: more.lines,
    desk: more.desk,
    member(w: World, of: string, id: string) {
      const name = of + '.' + id
      if (since[name] > minor(v))
        T.raise('ImportError', `cannot import name '${id}' from '${of}' (unknown location)`)
      return more.member?.(w, of, id)
    },
  }
}
