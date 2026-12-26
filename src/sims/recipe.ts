// The calculations behind the eighth unit of Cloud Computing: infrastructure as text

// ——— Somebody clicked something
export type Setting = {
  key: string
  name: string
  recipe: string
  real: string
  who: string
  keep: boolean
}
export const drifted: Setting[] = [
  {
    key: 'size',
    name: 'Machine size',
    recipe: 'medium',
    real: 'large',
    who: 'Theo, Sunday 8 pm: “too slow”',
    keep: true,
  },
  {
    key: 'port',
    name: 'Door 22 is open for',
    recipe: 'the office',
    real: 'everybody',
    who: 'Kim, in March: “just quickly”',
    keep: false,
  },
  { key: 'copies', name: 'Boxes', recipe: '4', real: '4', who: '', keep: false },
  {
    key: 'backup',
    name: 'Backups are kept for',
    recipe: '30 days',
    real: '3 days',
    who: 'nobody remembers',
    keep: false,
  },
]
export function mend(state: readonly Setting[], key: string, how: 'recipe' | 'real'): Setting[] {
  return state.map((s) =>
    s.key !== key ? s : how === 'recipe' ? { ...s, real: s.recipe } : { ...s, recipe: s.real },
  )
}
export function clean(state: readonly Setting[]) {
  const first = Object.fromEntries(drifted.map((s) => [s.key, s]))
  return {
    apart: state.filter((s) => s.recipe !== s.real).length,
    // The larger machine was needed. The open door and the short backups were accidents.
    wise: state.every(
      (s) =>
        s.recipe === s.real && s.real === (first[s.key].keep ? first[s.key].real : first[s.key].recipe),
    ),
  }
}

// ——— Look before you leap
export const before = `machine shop
  size = medium
  city = frankfurt

database orders
  disk = 200
  city = frankfurt

bucket photos
  public = no`
export type Block = { kind: string; name: string; args: Record<string, string> }
export function read(text: string): Block[] {
  const out: Block[] = []
  for (const line of text.split('\n')) {
    const head = line.match(/^(machine|database|bucket|network)\s+(\S+)\s*$/),
      arg = line.match(/^\s+(\w+)\s*=\s*(\S+)\s*$/)
    if (head) out.push({ kind: head[1], name: head[2], args: {} })
    else if (arg && out.length) out.at(-1)!.args[arg[1]] = arg[2]
  }
  return out
}
// These things can’t be changed on a running machine or database. A new one takes its place.
const fixed: Record<string, string[]> = { machine: ['city'], database: ['city'], bucket: ['city'] }
export type Step = { sign: '+' | '~' | '-' | '±'; what: string; say: string; loses: boolean }
export function plan(text: string): Step[] {
  const old = read(before),
    now = read(text),
    id = (b: Block) => b.kind + ' ' + b.name,
    out: Step[] = []
  for (const b of now) {
    const was = old.find((o) => id(o) === id(b))
    if (!was) {
      out.push({ sign: '+', what: id(b), say: 'is created', loses: false })
      continue
    }
    const keys = [...new Set([...Object.keys(was.args), ...Object.keys(b.args)])].filter(
      (k) => was.args[k] !== b.args[k],
    )
    if (!keys.length) continue
    // A disk can grow while it’s in use. It can’t shrink.
    const shrinks = keys.includes('disk') && +(b.args.disk ?? 0) < +was.args.disk,
      anew = keys.some((k) => fixed[b.kind]?.includes(k)) || shrinks,
      say = keys.map((k) => `${k}: ${was.args[k] ?? 'nothing'} → ${b.args[k] ?? 'nothing'}`).join(', ')
    out.push({
      sign: anew ? '±' : '~',
      what: id(b),
      say: (anew ? 'is replaced, because of ' : '') + say,
      loses: anew && b.kind !== 'machine',
    })
  }
  for (const o of old)
    if (!now.some((b) => id(b) === id(o)))
      out.push({ sign: '-', what: id(o), say: 'is deleted', loses: o.kind !== 'machine' })
  return out
}

// ——— What needs what?
export const things = [
  { key: 'net', name: 'Network', needs: [], time: 1 },
  { key: 'role', name: 'Role', needs: [], time: 1 },
  { key: 'fire', name: 'Firewall', needs: ['net'], time: 1 },
  { key: 'db', name: 'Database', needs: ['net', 'fire'], time: 6 },
  { key: 'bucket', name: 'Bucket', needs: [], time: 1 },
  { key: 'shop', name: 'Shop', needs: ['db', 'role', 'bucket'], time: 2 },
  { key: 'door', name: 'Front door', needs: ['shop'], time: 2 },
] as const
export type Thing = (typeof things)[number]['key']
export function build(waves: readonly (readonly Thing[])[]) {
  const done = new Set<string>(),
    failed: { what: string; missing: string[] }[] = []
  let minutes = 0
  for (const wave of waves) {
    const ok = wave.filter((k) => {
      const missing = things.find((t) => t.key === k)!.needs.filter((n) => !done.has(n))
      if (missing.length)
        failed.push({
          what: things.find((t) => t.key === k)!.name,
          missing: missing.map((n) => things.find((t) => t.key === n)!.name),
        })
      return !missing.length
    })
    minutes += Math.max(0, ...ok.map((k) => things.find((t) => t.key === k)!.time))
    ok.forEach((k) => done.add(k))
  }
  return { done: [...done], failed, minutes }
}
// Everything that can start at the same time, wave by wave
export function order(): Thing[][] {
  const out: Thing[][] = [],
    done = new Set<string>()
  while (done.size < things.length) {
    const wave = things
      .filter((t) => !done.has(t.key) && t.needs.every((n) => done.has(n)))
      .map((t) => t.key)
    out.push(wave)
    wave.forEach((k) => done.add(k))
  }
  return out
}

// ——— The notebook in the kitchen
export type Cook = { read: number | null; wants: number }
export type Notebook = {
  real: number
  book: number
  lock: string
  cooks: Record<'Ida' | 'Theo', Cook>
  log: { say: string; ok: boolean }[]
  lost: number
  done: string[]
}
export const notebook = (): Notebook => ({
  real: 4,
  book: 4,
  lock: '',
  cooks: { Ida: { read: null, wants: 2 }, Theo: { read: null, wants: 3 } },
  log: [],
  lost: 0,
  done: [],
})
// Ida wants two more machines, Theo wants three more. Both first read how many there are.
export function cook(
  s: Notebook,
  who: 'Ida' | 'Theo',
  what: 'read' | 'write',
  locks: boolean,
): Notebook {
  const me = s.cooks[who],
    log = [...s.log],
    say = (t: string, ok = true) => log.push({ say: `${who} ${t}`, ok })
  if (what === 'read') {
    if (locks && s.lock && s.lock !== who) {
      say(`has to wait. ${s.lock} has the notebook`)
      return { ...s, log }
    }
    say(`reads: there are ${s.book} machines`)
    return { ...s, log, lock: locks ? who : '', cooks: { ...s.cooks, [who]: { ...me, read: s.book } } }
  }
  if (me.read === null) return s
  const total = me.read + me.wants,
    old = me.read !== s.book
  say(`writes: from now on, there are ${total}${old ? ', and overwrites the other entry' : ''}`, !old)
  return {
    ...s,
    log,
    lock: '',
    book: total,
    real: total,
    lost: s.lost + (old ? 1 : 0),
    done: [...s.done, who],
    cooks: { ...s.cooks, [who]: { ...me, read: null } },
  }
}

// ——— One recipe, three kitchens
export const kitchens = [
  { key: 'test', name: 'Test', max: 80, visitors: 20, houses: 1 },
  { key: 'stage', name: 'Rehearsal', max: 200, visitors: 200, houses: 2 },
  { key: 'live', name: 'Live', max: 700, visitors: 1500, houses: 2 },
] as const
export type Kitchen = (typeof kitchens)[number]['key']
export type Dose = { size: 'small' | 'large'; count: number; houses: number }
export function serve(k: Kitchen, d: Dose) {
  const goal = kitchens.find((x) => x.key === k)!,
    room = d.count * (d.size === 'large' ? 300 : 75),
    cost = d.count * (d.size === 'large' ? 110 : 30) + (d.houses > 1 ? 40 : 0)
  return {
    room,
    cost,
    crowded: room < goal.visitors,
    fragile: d.houses < goal.houses || (goal.houses > 1 && d.count < 2),
    dear: cost > goal.max,
    good:
      room >= goal.visitors &&
      cost <= goal.max &&
      d.houses >= goal.houses &&
      (goal.houses < 2 || d.count >= 2),
  }
}

// ——— Don’t fix it, replace it
export const notes = [
  { key: 'font', name: 'The font for covers', need: true },
  { key: 'python', name: 'A newer Python', need: true },
  { key: 'job', name: 'The job at 3 am', need: true },
  { key: 'port', name: 'Door 22 open for everybody', need: false },
  { key: 'word', name: 'A test password', need: false },
] as const
export type Note = (typeof notes)[number]['key']
export type Host = { id: number; image: number; has: Note[] }
export type Fleet = {
  image: Note[]
  version: number
  hosts: Host[]
  broken: { id: number; missing: Note[] }[]
}
export const fleet = (): Fleet => ({
  image: [],
  version: 1,
  hosts: [
    { id: 1, image: 0, has: ['font', 'python', 'port'] },
    { id: 2, image: 0, has: ['font', 'word'] },
    { id: 3, image: 0, has: ['font', 'python', 'job'] },
    { id: 4, image: 0, has: ['python'] },
  ],
  broken: [],
})
export const bake = (f: Fleet, k: Note): Fleet => ({
  ...f,
  version: f.version + 1,
  image: f.image.includes(k) ? f.image.filter((x) => x !== k) : [...f.image, k],
})
export function swap(f: Fleet, id: number): Fleet {
  // Whatever a machine could do by hand and the recipe doesn’t know is gone.
  const old = f.hosts.find((h) => h.id === id)!,
    missing = old.has.filter((k) => !f.image.includes(k) && notes.find((n) => n.key === k)!.need)
  return {
    ...f,
    hosts: f.hosts.map((h) => (h.id === id ? { id, image: f.version, has: [...f.image] } : h)),
    broken: [...f.broken.filter((b) => b.id !== id), ...(missing.length ? [{ id, missing }] : [])],
  }
}
export function twins(f: Fleet) {
  const look = (h: Host) => [...h.has].sort().join(),
    all = f.hosts.map(look)
  return {
    kinds: new Set(all).size,
    fresh: f.hosts.filter((h) => h.image > 0).length,
    works: f.hosts.filter((h) => notes.every((n) => !n.need || h.has.includes(n.key))).length,
    junk: f.hosts.filter((h) => h.has.some((k) => !notes.find((n) => n.key === k)!.need)).length,
  }
}

// ——— Rebuild it by Friday
export const inventory = [
  { key: 'net', name: 'Network and firewall', hand: 5, size: 1 },
  { key: 'machines', name: 'Shop machines', hand: 6, size: 1 },
  { key: 'data', name: 'Orders and photos', hand: 0, size: 3 },
  { key: 'names', name: 'Names and certificates', hand: 3, size: 0.5 },
  { key: 'secrets', name: 'Passwords and keys', hand: 4, size: 0.5 },
  { key: 'rights', name: 'Roles and rights', hand: 4, size: 0.5 },
] as const
export type Item = (typeof inventory)[number]['key']
export type Kit = { recipe: readonly Item[]; copy: 'same' | 'other'; tried: number }
export function rebuild({ recipe, copy, tried }: Kit) {
  // Everything that’s not in the recipe has to be remembered and clicked together again.
  const rows = inventory.map((x) => {
      if (x.key === 'data')
        return {
          ...x,
          hours: copy === 'other' ? 3 : Infinity,
          how: copy === 'other' ? 'from the copy' : 'the copy is gone, too',
        }
      const written = recipe.includes(x.key)
      return {
        ...x,
        hours: written ? x.size : x.hand * 3,
        how: written ? 'from the recipe' : 'from memory',
      }
    }),
    // Nobody’s first attempt goes smoothly. Each rehearsal removes surprises.
    surprises = [14, 5, 2, 1][Math.min(3, tried)],
    hours = rows.reduce((n, r) => n + r.hours, 0) + surprises
  // One day for each part that’s written down, one for a copy elsewhere, one for each rehearsal
  return { rows, surprises, hours, days: recipe.length + (copy === 'other' ? 1 : 0) + tried }
}
