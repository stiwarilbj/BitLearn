// The numbers behind the simulators of “One Cabin, All the Way Up”
import { digest } from '../run/flow/hash.ts'

// ——— Three stations. Is it still the same cabin everywhere?
export type Making = 'each' | 'once'
export const things = [
  // What a cabin is made of, and on which day the next version of it appears
  { key: 'code', name: 'your code', days: [] as number[], names: ['8c1f'] },
  {
    key: 'libs',
    name: 'libraries',
    days: [3, 11, 19, 27],
    names: ['4.1.0', '4.1.1', '4.2.0', '4.2.1', '4.3.0'],
  },
  {
    key: 'base',
    name: 'system below',
    days: [6, 21],
    names: ['13.1', '13.2', '13.3'],
  },
  { key: 'tool', name: 'build tool', days: [15], names: ['3.13.4', '3.13.5'] },
  { key: 'time', name: 'time inside', days: [], names: [] },
] as const
export type Thing = (typeof things)[number]['key']
const short = (s: string) => digest(s).slice(0, 6)
export function stations(how: Making, gap: number, fixed: readonly Thing[]) {
  const built = [0, 1, 2].map((i) => {
    const day = how === 'once' ? 0 : i * gap
    const parts = things.map((t) => {
      if (t.key === 'time')
        return fixed.includes('time') ? 'none' : `day ${day + 1}, 9:0${how === 'once' ? 0 : i}`
      const at = fixed.includes(t.key) ? 0 : t.days.filter((d) => d <= day).length
      return t.names[at] as string
    })
    return { day: i * gap, parts, print: short(parts.join()) }
  })
  return {
    built,
    same: built.filter((b) => b.print === built[0].print).length,
    differs: things.map((_, k) => built.some((b) => b.parts[k] !== built[0].parts[k])),
  }
}

// ——— The same three files, packed twice. Each cell is one byte of the package.
export type Care = 'order' | 'time' | 'owner' | 'zip'
const load = [
  { name: 'cable', text: [82, 85, 78] },
  { name: 'fares', text: [50, 52, 33] },
  { name: 'times', text: [55, 58, 48] },
]
export type Cell = { byte: number; kind: 'zip' | 'name' | 'owner' | 'time' | 'text' }
export function packed(care: readonly Care[], round: 0 | 1): Cell[] {
  const has = (c: Care) => care.includes(c),
    files = has('order') || round === 0 ? load : [load[2], load[0], load[1]],
    out: Cell[] = []
  const put = (kind: Cell['kind'], ...bytes: number[]) =>
    bytes.forEach((byte) => out.push({ byte: byte & 255, kind }))
  put('zip', 31, 139, has('zip') ? 0 : [104, 171][round])
  files.forEach((f, i) => {
    put('name', f.name.charCodeAt(0), f.name.charCodeAt(1))
    put('owner', has('owner') ? 0 : [106, 114][round])
    put('time', ...(has('time') ? [0, 0] : [9, round ? 41 + i : 12 + i]))
    put('text', ...f.text)
  })
  return out
}
export function twice(care: readonly Care[]) {
  const [a, b] = [packed(care, 0), packed(care, 1)],
    hex = (c: Cell[]) => digest(c.map((x) => String.fromCharCode(x.byte)).join(''))
  return {
    a,
    b,
    differ: a.filter((x, i) => x.byte !== b[i].byte).length,
    prints: [hex(a).slice(0, 12), hex(b).slice(0, 12)],
  }
}

// ——— Half a year with a library that keeps changing
export type Wish = 'exact' | 'patch' | 'minor' | 'any'
export const releases = [
  { week: 0, v: '1.4.2', say: 'what you begin with' },
  { week: 2, v: '1.4.3', say: 'a small repair' },
  { week: 5, v: '1.5.0', say: 'something new' },
  { week: 8, v: '1.5.1', say: 'closes a security hole', closes: true },
  { week: 12, v: '2.0.0', say: 'load() is gone', breaks: true },
  { week: 15, v: '1.5.2', say: '“only a small repair”, but broken', breaks: true },
  { week: 17, v: '1.5.3', say: 'repairs the repair', closes: true },
  { week: 21, v: '1.6.0', say: 'something new', closes: true },
] as const
export const WEEKS = 26
// Known from week 7 on, in everything before 1.5.1
const HOLE = 7
const nums = (v: string) => v.split('.').map(Number)
const newer = (a: string, b: string) => {
  const [x, y] = [nums(a), nums(b)]
  const i = x.findIndex((n, k) => n !== y[k])
  return i < 0 ? 0 : x[i] - y[i]
}
export function allowed(wish: Wish, v: string) {
  const [a, b, c] = nums(v)
  if (wish === 'exact') return v === '1.4.2'
  if (wish === 'patch') return a === 1 && b === 4 && c >= 2
  if (wish === 'minor') return a === 1
  return true
}
export function halfYear(wish: Wish, locked: boolean, robot: boolean) {
  let now = '1.4.2',
    updates = 0
  const weeks = Array.from({ length: WEEKS }, (_, w) => {
    const best = releases
      .filter((r) => r.week <= w && allowed(wish, r.v))
      .reduce((x, r) => (newer(r.v, x) > 0 ? r.v : x), '1.4.2')
    if (!locked) now = best
    else if (robot && best !== now) {
      // The robot opens a pull request. If the tests are red, it stays outside.
      const good = releases.find((r) => r.v === best)!
      if (!('breaks' in good)) {
        now = best
        updates++
      }
    }
    const r = releases.find((x) => x.v === now)!,
      broken = 'breaks' in r
    return { v: now, broken, open: w >= HOLE && newer(now, '1.5.1') < 0 }
  })
  return {
    weeks,
    updates,
    broken: weeks.filter((w) => w.broken).length,
    open: weeks.filter((w) => w.open).length,
  }
}

// ——— A label on a shelf. Thirty days, and once somebody moves it.
export type Name = 'latest' | 'minor' | 'exact' | 'print'
export const boxes = {
  old: { v: 'v4.2.1', print: '8e5e7e5', tone: 'blue' },
  mid: { v: 'v4.2.2', print: '1f9d03a', tone: 'sea' },
  evil: { v: 'v4.2.2?', print: 'c0ffee6', tone: 'bad' },
  fix: { v: 'v4.3.0', print: '55cc834', tone: 'good' },
} as const
export type Box = keyof typeof boxes
// What each label points at on a given day
export function pointsAt(label: Exclude<Name, 'print'>, day: number): Box {
  const night = day >= 10 && day < 12
  if (label === 'exact') return night ? 'evil' : 'old'
  if (night) return 'evil'
  return day >= 20 ? 'fix' : day >= 5 ? 'mid' : 'old'
}
export function month(name: Name, robot: boolean, patience: number) {
  let mine: Box = 'old',
    since = 0
  const days = Array.from({ length: 30 }, (_, d) => {
    if (name !== 'print') return pointsAt(name, d)
    if (robot) {
      // The robot suggests a box only after it has stood on the shelf for a while.
      const seen = (['mid', 'evil', 'fix'] as const).filter((b) => {
        const came = { mid: 5, evil: 10, fix: 20 }[b],
          gone = b === 'evil' ? 12 : 99
        return d >= came + patience && d < gone
      })
      const next = seen.at(-1)
      if (next && next !== mine && !(mine === 'fix' && next !== 'fix')) {
        mine = next
        since = d
      }
    }
    return mine
  })
  return {
    days,
    since,
    bad: days.filter((b) => b === 'evil').length,
    // Days after the important repair of day 20 without having it
    late: days.filter((b, d) => d >= 20 && b !== 'fix').length,
  }
}

// ——— One cabin, three stations, and signs that say where the database is
export type Where = 'code' | 'built' | 'start'
export const stops = ['Jonna’s laptop', 'Practice station', 'Summit'] as const
const bases = ['laptop.db', 'practice.db', 'guests.db']
export function signs(where: Where, missing: 'default' | 'stop', set: readonly boolean[]) {
  const runs = stops.map((_, i) => {
    if (where === 'code') return { db: 'practice.db', up: true }
    if (where === 'built') return { db: bases[i], up: true }
    if (set[i]) return { db: bases[i], up: true }
    return missing === 'default' ? { db: 'practice.db', up: true } : { db: '', up: false }
  })
  return {
    runs,
    right: runs.filter((r, i) => r.up && r.db === bases[i]).length,
    builds: where === 'built' ? 3 : 1,
    // Runs, looks fine, and writes into the wrong book
    silent: runs.filter((r, i) => r.up && r.db !== bases[i]).length,
  }
}

// ——— A key that was in the code for a moment
export type Fix = 'delete' | 'rewrite' | 'rotate' | 'block'
export function mat(done: readonly Fix[], minutes: number) {
  const has = (f: Fix) => done.includes(f),
    never = has('block')
  const places = [
    { name: 'the newest version of the file', there: !never && !has('delete') && !has('rewrite') },
    { name: 'the history of the repository', there: !never && !has('rewrite') },
    { name: 'the copies on five laptops', there: !never },
    { name: 'a fork that nobody remembers', there: !never },
    { name: 'the collection of a stranger’s robot', there: !never },
  ]
  const works = !has('rotate')
  // Robots look through new commits all day long. The first one needs about four minutes.
  const use = never ? 0 : works ? Infinity : Math.max(0, minutes - 4)
  return { places, copies: places.filter((p) => p.there).length, works, use, never }
}

// ——— Who gets a key that melts? The robot shows a letter, and the cloud compares it with a rule.
export type Repo = 'any' | 'ours' | 'lift'
export type Spot = 'any' | 'main' | 'production'
export const letters = [
  {
    key: 'deploy',
    name: 'The release to the summit',
    repo: 'arven/lift',
    spot: 'environment:production',
    want: true,
  },
  {
    key: 'pull',
    name: 'A pull request with new tests',
    repo: 'arven/lift',
    spot: 'pull_request',
    want: false,
  },
  {
    key: 'branch',
    name: 'Emre tries something on a branch',
    repo: 'arven/lift',
    spot: 'ref:refs/heads/try',
    want: false,
  },
  {
    key: 'other',
    name: 'Another project of the team',
    repo: 'arven/snow-report',
    spot: 'environment:production',
    want: false,
  },
  {
    key: 'stranger',
    name: 'Somebody with an account',
    repo: 'eve/lift',
    spot: 'environment:production',
    want: false,
  },
] as const
export function letterRule(repo: Repo, spot: Spot) {
  const a = { any: '*', ours: 'arven/*', lift: 'arven/lift' }[repo],
    b = { any: '*', main: 'ref:refs/heads/main', production: 'environment:production' }[spot]
  return `repo:${a}:${b}`
}
export function melt(repo: Repo, spot: Spot, hours: number, may: 'all' | 'up') {
  const list = letters.map((l) => {
    const a =
        repo === 'any' || (repo === 'ours' ? l.repo.startsWith('arven/') : l.repo === 'arven/lift'),
      b = spot === 'any' || (spot === 'production' && l.spot === 'environment:production')
    return {
      ...l,
      sub: `repo:${l.repo}:${l.spot}`,
      repoFits: a,
      spotFits: b,
      in: a && b,
      right: (a && b) === l.want,
    }
  })
  return {
    list,
    wrong: list.filter((l) => !l.right).length,
    // Hours in which a stolen key would be useful, times what it opens (of ten doors)
    harm: hours * (may === 'all' ? 10 : 1),
  }
}

// ——— Twenty-four cabins, and a hole in one of the parts
export const partNames = ['maps', 'mail', 'pay', 'knot'] as const
export type Part = (typeof partNames)[number]
// maps and pay bring knot with them. Nobody has ordered it.
const brings: Partial<Record<Part, Part>> = { maps: 'knot', pay: 'knot' }
export const fleet24 = Array.from({ length: 24 }, (_, i) => {
  const own: Part[] = []
  if (i % 3 === 0) own.push('maps')
  if (i % 4 === 1) own.push('mail')
  if (i % 5 === 2) own.push('pay')
  if (i % 11 === 6) own.push('knot')
  const deep = own.flatMap((p) => (brings[p] ? [brings[p]!] : []))
  return { no: i + 1, own, deep: [...new Set(deep)].filter((p) => !own.includes(p)) }
})
export const FAKE = 14
export function hold(part: Part, list: 'none' | 'own' | 'deep', seal: boolean, check: boolean) {
  const has = fleet24.map((c) => c.own.includes(part) || c.deep.includes(part)),
    found = fleet24.map((c, i) =>
      list === 'none' ? has[i] : c.own.includes(part) || (list === 'deep' && c.deep.includes(part)),
    )
  return {
    has,
    found,
    missed: has.filter((h, i) => h && !found[i]).length,
    // Without a list, somebody has to open each cabin.
    hours: list === 'none' ? 24 * 1.5 : 0.1,
    fake: seal && check ? 0 : 1,
  }
}
