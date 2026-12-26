// The calculations behind the third unit of Cloud Computing: disks, files and objects

// ——— Three kinds of shelves
export type Job = { size: number; bite: number; times: number; users: number }
// size: megabytes in one file, bite: kilobytes that change, times: changes an hour, users: machines
export const shelves = [
  { key: 'block', name: 'A disk', price: 80, ms: 1 },
  { key: 'file', name: 'A shared folder', price: 200, ms: 4 },
  { key: 'object', name: 'Object storage', price: 23, ms: 40 },
] as const
export function store({ size, bite, times, users }: Job) {
  return shelves.map((s) => {
    // Only whole files go into object storage. The others change the piece that’s different.
    const kb = s.key === 'object' ? size * 1000 : Math.min(size * 1000, Math.max(4, bite)),
      moved = (kb * times) / 1000,
      fails = s.key === 'block' && users > 1 ? 'only one machine can use it' : ''
    return {
      ...s,
      moved,
      fails,
      // How many times as much as necessary goes over the line
      amp: times ? kb / Math.min(size * 1000, bite) : 1,
    }
  })
}

// ——— Folders that don’t exist
export const cities = ['graz', 'linz', 'vienna'] as const
const photos = [
  ['2025', 'graz', '11'],
  ['2025', 'vienna', '12'],
  ['2025', 'vienna', '17'],
  ['2025', 'linz', '19'],
  ['2026', 'graz', '23'],
  ['2026', 'linz', '31'],
  ['2026', 'vienna', '34'],
  ['2026', 'vienna', '38'],
  ['2026', 'vienna', '40'],
  ['2026', 'linz', '45'],
] as const
export type Plan = 'year' | 'city' | 'flat'
export const plans: Record<Plan, string> = {
  year: 'Year first',
  city: 'City first',
  flat: 'Number first',
}
export const keys = (plan: Plan) =>
  photos
    .map(([year, city, n]) =>
      plan === 'year'
        ? `${year}/${city}/${n}.jpg`
        : plan === 'city'
          ? `${city}/${year}/${n}.jpg`
          : `${n}-${city}-${year}.jpg`,
    )
    .sort()
export function list(plan: Plan, prefix: string, folders: boolean) {
  const hits = keys(plan).filter((k) => k.startsWith(prefix)),
    groups = new Map<string, number>(),
    files: string[] = []
  for (const k of hits) {
    const cut = folders ? k.indexOf('/', prefix.length) : -1
    if (cut < 0) files.push(k)
    else groups.set(k.slice(0, cut + 1), (groups.get(k.slice(0, cut + 1)) ?? 0) + 1)
  }
  const vienna = hits.filter((k) => k.includes('vienna')).length
  return {
    hits,
    files,
    groups: [...groups],
    vienna,
    extra: hits.length - vienna,
    // A rename copies each file and deletes the old one.
    steps: hits.length * 2,
  }
}

// ——— Eleven nines
export function shards(need: number, spare: number, broken: readonly number[], dark: readonly number[]) {
  const all = need + spare,
    pieces = Array.from({ length: all }, (_, i) => {
      const house = i % 3
      return {
        i,
        house,
        kind: i < need ? 'part' : 'spare',
        gone: broken.includes(i) || dark.includes(house),
      }
    }),
    left = pieces.filter((p) => !p.gone).length
  return {
    pieces,
    left,
    alive: left >= need,
    space: all / need,
    // The largest number of pieces in one house
    house: Math.ceil(all / 3),
    more: left - need,
  }
}

// ——— A movie in a hundred pieces
export const movie = 5000 // megabytes
const lane = 5, // megabytes a second for one connection
  road = 25 // and for all of them together
export function upload(part: number, lanes: number, tunnel: number, at: number) {
  const pieces = Math.ceil(movie / part),
    speed = Math.min(lane, road / lanes),
    each = part / speed + 0.3
  // The connection breaks at the end of every stretch, and half-sent pieces are lost.
  let done = 0,
    time = 0,
    lost = 0,
    finished = Infinity
  const curve: number[] = [0]
  let now = { done: 0, lost: 0 }
  for (let k = 0; k < 40 && done < pieces; k++) {
    const rounds = Math.floor(tunnel / each)
    for (let r = 0; r < rounds && done < pieces; r++) {
      done = Math.min(pieces, done + lanes)
      const t = time + (r + 1) * each
      while (curve.length * 20 <= t) curve.push((100 * Math.max(0, done - lanes)) / pieces)
      if (t <= at) now = { done, lost }
      if (done === pieces) finished = t
    }
    if (done < pieces) {
      lost += lanes * ((tunnel - rounds * each) / each) * part
      time += tunnel + 5
      if (time <= at) now = { done, lost }
    }
  }
  while (curve.length <= 60) curve.push((100 * done) / pieces)
  return { pieces, each, finished, lost, now, curve: curve.slice(0, 61) }
}

// ——— A link for ten minutes
// A toy fingerprint, good enough to see that every letter counts
export function print(text: string) {
  let h = 2166136261
  for (const c of 'owl-secret-7' + text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  return h.toString(16).padStart(8, '0').slice(0, 8)
}
export const link = (path: string, until: number) => `/${path}?until=${until}&sig=${print(path + until)}`
export function door(url: string, now: number) {
  const m = url.trim().match(/^\/([^?]*)\?until=(\d+)&sig=(\w+)$/)
  if (!m) return { ok: false, why: 'shape' as const }
  const [, path, until, sig] = m
  if (print(path + until) !== sig) return { ok: false, why: 'sign' as const }
  if (now > +until) return { ok: false, why: 'late' as const }
  return { ok: true, why: 'open' as const, path }
}

// ——— Nothing is ever gone
export type Version = { id: number; say: string; gone?: boolean; bad?: boolean }
export type Shelf = { name: string; list: Version[] }[]
export const fresh = (): Shelf =>
  ['owl.jpg', 'eva.jpg', 'cover.pdf', 'price.txt'].map((name, i) => ({
    name,
    list: [{ id: i + 1, say: 'original' }],
  }))
const next = (s: Shelf) => 1 + Math.max(...s.flatMap((f) => f.list.map((v) => v.id)))
export function write(s: Shelf, i: number, v: Omit<Version, 'id'>, keep: boolean): Shelf {
  const id = next(s)
  return s.map((f, j) =>
    j !== i ? f : { ...f, list: keep ? [...f.list, { ...v, id }] : v.gone ? [] : [{ ...v, id }] },
  )
}
export const wild = (s: Shelf, keep: boolean): Shelf =>
  s.reduce(
    (x, _f, i) =>
      write(x, i, i % 2 ? { say: 'deleted', gone: true } : { say: 'scrambled', bad: true }, keep),
    s,
  )
export const drop = (s: Shelf, i: number): Shelf =>
  s.map((f, j) => (j === i ? { ...f, list: f.list.slice(0, -1) } : f))
export function look(s: Shelf) {
  const top = s.map((f) => f.list.at(-1))
  return {
    fine: top.filter((v) => v && !v.gone && !v.bad).length,
    space: s.reduce((n, f) => n + f.list.filter((v) => !v.gone).length * 5, 0),
  }
}

// ——— The cold cellar
// Dollars for a terabyte: lying there for a month, and being read once. Invented for this course.
export const colds = [
  { name: 'By the door', keep: 23, read: 0, wait: 'at once', hue: 'warm' },
  { name: 'Back room', keep: 12, read: 10, wait: 'at once', hue: 'cool' },
  { name: 'Cellar', keep: 1, read: 25, wait: 'half a day', hue: 'violet' },
] as const
// How often all photos of a month are looked at, by age in months
const looks = [3, 1.2, 0.6, 0.3, 0.15, 0.1, 0.08, 0.06, 0.05, 0.05, 0.04, 0.04]
export const wanted = (age: number) => looks[age] ?? 0.02
export function shelf(back: number, cellar: number) {
  const months = Array.from({ length: 24 }, (_, age) => {
    const kind = age >= cellar ? 2 : age >= back ? 1 : 0,
      c = colds[kind]
    return { age, kind, keep: c.keep, read: c.read * wanted(age) }
  })
  return {
    months,
    cost: months.reduce((n, m) => n + m.keep + m.read, 0),
    // Photos younger than a year whose owners have to wait half a day
    waits: months.filter((m) => m.kind === 2 && m.age < 12).length,
  }
}

// ——— Two million photos
export const choices = {
  way: [
    { name: 'Through the shop', cost: 300 },
    { name: 'Straight in, with a signed link', cost: 0 },
  ],
  pieces: [
    { name: 'In one go', cost: 0 },
    { name: 'In pieces of 10 MB', cost: 0 },
  ],
  homes: [
    { name: 'One disk', cost: 800 },
    { name: 'Object storage, three houses', cost: 230 },
  ],
  past: [
    { name: 'Overwritten is gone', cost: 0 },
    { name: 'Old versions for 30 days', cost: 25 },
  ],
  age: [
    { name: 'All by the door', cost: 0 },
    { name: 'Back room after 3 months', cost: -80 },
    { name: 'Cellar after a week', cost: -190 },
  ],
  show: [
    { name: 'Originals for everybody', cost: 420 },
    { name: 'Small previews, kept nearby', cost: 45 },
  ],
} as const
export type Part = keyof typeof choices
export type Vault = Record<Part, number>
export function vault(v: Vault) {
  const cost = (Object.keys(choices) as Part[]).reduce((n, k) => n + choices[k][v[k]].cost, 0),
    days = [
      {
        name: 'Sunday evening, 9,000 uploads at once',
        ok: !!v.way,
        say: v.way
          ? 'They go straight into storage. The shop only signs links.'
          : 'Every byte goes through the shop. It’s stuck, and nobody can order.',
      },
      {
        name: 'A 900 MB video from a train',
        ok: !!v.pieces,
        say: v.pieces
          ? 'Three pieces were lost in a tunnel and sent again.'
          : 'It starts over after every tunnel.',
      },
      {
        name: 'A house goes dark',
        ok: !!v.homes,
        say: v.homes ? 'The other two houses have enough pieces.' : 'The disk was in that house.',
      },
      {
        name: 'A new program overwrites 40,000 photos',
        ok: !!v.past,
        say: v.past ? 'The versions from yesterday are still there.' : 'They’re gone, in all copies.',
      },
      {
        name: 'Eva opens her photos from last month',
        ok: v.age < 2,
        say: v.age < 2 ? 'They’re there at once.' : '“Your photo will be ready in 12 hours.”',
      },
    ]
  return { cost, days, ok: days.filter((d) => d.ok).length }
}
