// The calculations behind the third unit of Web Applications: one truth

// ——— Write it down once
export const facts = ['Guests', 'Seats free', 'Slices of bread'] as const
export const deeds = [
  'Somebody joins',
  'Somebody leaves',
  'Noor brings a friend',
  'The host fixes the list',
] as const
export type Party = { name: string; seats: number }[]
export const startParty: Party = [
  { name: 'Noor', seats: 1 },
  { name: 'Ben', seats: 1 },
  { name: 'Mina', seats: 2 },
]
export const total = (p: Party) => p.reduce((n, g) => n + g.seats, 0)
export const truth = (p: Party) => [p.length, 8 - total(p), 3 * total(p)]
const more = ['Theo', 'Ada', 'Kim', 'Lee']
export function act(party: Party, deed: number): Party {
  if (deed === 0) {
    const name = more.find((n) => !party.some((g) => g.name === n))
    return name && total(party) < 8 ? [...party, { name, seats: 1 }] : party
  }
  if (deed === 1) {
    // Ben goes first, and after that whoever came last.
    const goes = party.find((g) => g.name === 'Ben') ?? party.at(-1)!
    return party.length > 1 ? party.filter((g) => g !== goes) : party
  }
  if (deed === 2)
    return total(party) < 8
      ? party.map((g) => (g.name === 'Noor' ? { ...g, seats: g.seats + 1 } : g))
      : party
  // Mina was entered with two seats by mistake.
  return party.map((g) => (g.name === 'Mina' ? { ...g, seats: g.seats === 2 ? 1 : 2 } : g))
}
// `notes[fact]` holds the deeds that remember to update it, or `null` if the value is always worked out.
export type Notes = (readonly number[] | null)[]
export function evening(notes: Notes, done: readonly number[]) {
  let party = startParty,
    shown = truth(party)
  const steps = done.map((deed) => {
    party = act(party, deed)
    const real = truth(party)
    shown = shown.map((old, i) => (notes[i] === null || notes[i]!.includes(deed) ? real[i] : old))
    return { deed, shown, real, wrong: shown.filter((x, i) => x !== real[i]).length }
  })
  return {
    party,
    shown,
    real: truth(party),
    steps,
    wrong: shown.filter((x, i) => x !== truth(party)[i]).length,
    notes: notes.reduce((n, x) => n + (x?.length ?? 0), 0),
    copies: notes.filter((x) => x !== null).length,
  }
}

// ——— The page is a picture of the data
export type Dinner = { day: string; seats: number; guests: { name: string; brings?: string }[] }
export const dinner: Dinner = {
  day: 'Saturday',
  seats: 4,
  guests: [
    { name: 'Noor', brings: 'soup' },
    { name: 'Ben', brings: 'bread' },
    { name: 'Mina', brings: 'soup' },
  ],
}
// One guest per line, so that it stays short
export const written = (d: Dinner) =>
  `{ "day": ${JSON.stringify(d.day)}, "seats": ${d.seats},\n  "guests": [\n` +
  d.guests
    .map(
      (g) =>
        `    { "name": ${JSON.stringify(g.name)}${g.brings ? `, "brings": ${JSON.stringify(g.brings)}` : ''} }`,
    )
    .join(',\n') +
  '\n  ] }'
export function readDinner(text: string): { dinner?: Dinner; say?: string } {
  let d: unknown
  try {
    d = JSON.parse(text)
  } catch {
    return { say: 'That isn’t valid data yet. Is there a comma or a quote missing?' }
  }
  const x = d as Partial<Dinner>
  if (!x || typeof x !== 'object' || !Array.isArray(x.guests))
    return { say: 'The page needs a list called “guests”.' }
  if (x.guests.length > 12) return { say: 'More than 12 guests won’t fit into this window.' }
  return {
    dinner: {
      day: String(x.day ?? 'Someday').slice(0, 20),
      seats: Math.max(0, Math.round(Number(x.seats)) || 0),
      guests: x.guests.map((g) => ({
        name: String(g?.name ?? 'Somebody').slice(0, 16),
        brings: g?.brings === undefined || g.brings === null ? undefined : String(g.brings).slice(0, 16),
      })),
    },
  }
}
const wish = ['soup', 'bread', 'salad', 'pie']
export function paint(d: Dinner) {
  const free = d.seats - d.guests.length,
    dishes = d.guests.flatMap((g) => g.brings ?? []),
    twice = [...new Set(dishes)].filter((x) => dishes.filter((y) => y === x).length > 1),
    missing = wish.filter((x) => !dishes.includes(x))
  return {
    free,
    twice,
    missing,
    lines: [
      { key: 'title', say: `Dinner on ${d.day}` },
      { key: 'count', say: `${d.guests.length} of ${d.seats} seats taken` },
      ...d.guests.map((g, i) => ({ key: 'guest' + i, say: `${g.name} · ${g.brings ?? 'nothing yet'}` })),
      {
        key: 'missing',
        say: missing.length ? `Still missing: ${missing.join(', ')}` : 'Everything’s there',
      },
      { key: 'twice', say: twice.length ? `Twice: ${twice.join(', ')}` : 'Nothing comes twice' },
      { key: 'button', say: free > 0 ? 'Count me in' : 'The table is full' },
    ],
  }
}
export const changed = (a: Dinner, b: Dinner) => {
  const old = paint(a).lines,
    now = paint(b).lines
  return [...new Set([...old, ...now].map((l) => l.key))].filter(
    (k) => old.find((l) => l.key === k)?.say !== now.find((l) => l.key === k)?.say,
  )
}

// ——— Spot the difference
export type KeyBy = 'position' | 'name' | 'dice'
export const seated = ['Noor', 'Ben', 'Mina']
export const wants: Record<string, string> = {
  Noor: 'no nuts',
  Ben: 'leaves at ten',
  Mina: 'vegetarian',
  Ada: '',
}

// ——— Where does it live?
export const homes = ['Memory', 'Address', 'Device', 'Server'] as const
export const probes = ['Reload', 'Send the link', 'Others visit'] as const
// Does it come through a reload, travel with the link, and show up for everybody else?
const traits = [
  [false, false, false],
  [true, true, false],
  [true, false, false],
  [true, true, true],
]
export const things = [
  { name: 'The open menu', wish: [false, false, false], short: 'menu open' },
  { name: 'Filter: vegetarian', wish: [true, true, false], short: 'filter on' },
  { name: 'Dark colors', wish: [true, false, false], short: 'dark' },
  { name: 'The guest list', wish: [true, true, true], short: 'guests' },
  { name: 'A half-written note', wish: [true, false, false], short: 'note' },
] as const
const odd: Record<string, string> = {
  '0 0': 'The menu hangs open again after a reload.',
  '0 1': 'Ben opens the link and finds an open menu.',
  '0 2': 'Your open menu opens for everybody.',
  '1 0': 'The filter is gone, and all dishes are back.',
  '1 1': 'Ben gets a link to the vegetarian dishes and sees all of them.',
  '1 2': 'You filter, and the dishes of all the others disappear.',
  '2 0': 'It’s bright again. Every single time.',
  '2 1': 'Ben gets a link and your dark colors along with it.',
  '2 2': 'You like it dark, so it’s dark for everybody.',
  '3 0': 'The guests are gone after a reload.',
  '3 1': 'Ben opens the link and sees an empty table.',
  '3 2': 'Everybody has a list of their own.',
  '4 0': 'Twenty minutes of writing, gone.',
  '4 1': 'The unfinished note stands in the link, for all to read.',
  '4 2': 'Everybody reads what you haven’t finished yet.',
}
export function living(where: readonly number[]) {
  const cells = things.map((t, i) =>
    probes.map((_, j) => {
      const does = traits[where[i]][j],
        ok = does === t.wish[j]
      return { does, ok, say: ok ? '' : odd[`${i} ${j}`] }
    }),
  )
  return { cells, wrong: cells.flat().filter((c) => !c.ok).length }
}

// ——— The back button
export type Way = 'push' | 'replace' | 'none'
export const ways = [
  ['push', 'new page'],
  ['replace', 'swap the address'],
  ['none', 'nothing'],
] as const
export type Entry = { path: string; screen: string; filter: string }
export const strides = ['Typing in the filter', 'Opening a recipe', 'Enlarging the photo'] as const
export function trail(plan: readonly [Way, Way, Way]) {
  const stack: Entry[] = [{ path: 'news.example', screen: 'The page before', filter: '' }]
  let now: Entry = { path: '/dishes', screen: 'list', filter: '' }
  const go = (next: Entry, way: Way) => {
    if (way === 'push') stack.push(next)
    // With “nothing”, the entry keeps its old address, and forgets what only the page knew.
    if (way === 'replace') stack[stack.length - 1] = next
    now = next
  }
  go(now, 'push')
  for (const t of ['v', 've', 'veg'])
    go({ path: '/dishes?show=' + t, screen: 'list', filter: t }, plan[0])
  go({ path: '/dishes/12', screen: 'recipe', filter: '' }, plan[1])
  go({ path: '/dishes/12/photo', screen: 'photo', filter: '' }, plan[2])
  return { stack, now }
}
export const views: Record<string, string> = {
  list: 'The list',
  recipe: 'The recipe',
  photo: 'The large photo',
}
// Mina expects three presses: photo → recipe → vegetarian list → the page before.
export function backward(plan: readonly [Way, Way, Way]) {
  const { stack, now } = trail(plan),
    seen = [now, ...stack.slice(0, -1).reverse()],
    shown = seen.map((e) => (e.screen === 'list' ? 'list ' + (e.filter || 'all') : e.screen)),
    want = ['photo', 'recipe', 'list veg', 'The page before']
  let surprises = 0
  for (let i = 0; i < Math.max(shown.length, want.length); i++) if (shown[i] !== want[i]) surprises++
  return { stack, now, seen, surprises, presses: seen.length - 1 }
}

// ——— Back in time
export type Sheet = number[][]
export type Copying = 'same' | 'all' | 'row'
export const blank = (): Sheet => Array.from({ length: 4 }, () => Array<number>(7).fill(0))
export function dab(sheet: Sheet, y: number, x: number, color: number, how: Copying): Sheet {
  if (how === 'same') {
    // Really written into the old sheet: every note in the history points at this one.
    sheet[y][x] = color
    return sheet
  }
  if (how === 'all') {
    const next = sheet.map((row) => [...row])
    next[y][x] = color
    return next
  }
  return sheet.map((row, j) => (j === y ? row.map((c, i) => (i === x ? color : c)) : row))
}
// How many squares are really kept in memory? Rows that are shared count once.
export const kept = (past: readonly Sheet[]) => new Set(past.flat()).size * 7
export const same = (a: Sheet, b: Sheet) => a.flat().join() === b.flat().join()

// ——— Screens that can't exist
export const calls = ['Search', 'The answer comes', 'It fails', 'Clear'] as const
export type Flags = { loading: boolean; failed: boolean; found: boolean }
export const flagsOf = (n: number): Flags => ({
  loading: !!(n & 1),
  failed: !!(n & 2),
  found: !!(n & 4),
})
export const flagsTo = (f: Flags) => +f.loading + 2 * +f.failed + 4 * +f.found
export const sensible = [0, 1, 2, 4]
// Each function was written on a different day, and each forgets something.
export const flip3 = (f: Flags, call: number): Flags =>
  [
    { ...f, loading: true },
    { ...f, loading: false, found: true },
    { ...f, failed: true },
    { ...f, found: false, loading: false },
  ][call]
export type Word = 'empty' | 'loading' | 'failed' | 'found'
export const words: Word[] = ['empty', 'loading', 'failed', 'found']
const table: Record<Word, Partial<Record<number, Word>>> = {
  empty: { 0: 'loading' },
  loading: { 1: 'found', 2: 'failed', 3: 'empty' },
  failed: { 0: 'loading', 3: 'empty' },
  found: { 0: 'loading', 3: 'empty' },
}
export const nextWord = (w: Word, call: number): Word => table[w][call] ?? w
export const allowed = (w: Word, call: number) => call in table[w]
export const flagsFor: Record<Word, number> = { empty: 0, loading: 1, failed: 2, found: 4 }

// ——— The list that lies
export const cures = [
  { key: 'count', name: 'Work out the number of guests, and don’t store it' },
  { key: 'ids', name: 'Each row gets the guest’s own number as its key' },
  { key: 'address', name: 'The filter goes into the address' },
  { key: 'copy', name: 'Take a new list for each change' },
  { key: 'word', name: 'One word for the state: loading, failed or found' },
  { key: 'reload', name: 'Reload the whole page every ten seconds' },
  { key: 'local', name: 'Keep a copy of the guest list on each phone' },
] as const
export type Cure = (typeof cures)[number]['key']
export function phones(on: readonly Cure[]) {
  const has = (k: Cure) => on.includes(k)
  const list = [
    {
      name: 'Noor',
      did: 'removed a double entry',
      ok: has('count'),
      sees: ['6 guests', 'Noor · Ben · Mina · Theo · Ada'],
      right: ['5 guests', 'Noor · Ben · Mina · Theo · Ada'],
    },
    {
      name: 'Ben',
      did: 'wrote a note next to Theo, then Ada joined at the top',
      ok: has('ids') && !has('reload'),
      sees: has('reload')
        ? ['Theo: (empty)', 'The note is gone']
        : ['Theo: (empty)', 'Mina: “brings a chair”'],
      right: ['Theo: “brings a chair”', 'Mina: (empty)'],
    },
    {
      name: 'Mina',
      did: 'got a link to the vegetarian dishes',
      ok: has('address'),
      sees: ['All dishes', 'Roast · Soup · Salad'],
      right: ['Vegetarian', 'Soup · Salad'],
    },
    {
      name: 'Theo',
      did: 'pressed “Count me in”',
      ok: (has('copy') || has('reload')) && !has('local'),
      sees: has('local')
        ? ['Yesterday’s list', 'without Theo']
        : ['Count me in', 'Theo isn’t on the list'],
      right: ['You’re in', 'Theo is on the list'],
    },
    {
      name: 'Ada',
      did: 'tried again after an error',
      ok: has('word'),
      sees: ['Something went wrong', 'Noor · Ben · Mina · Theo · Ada'],
      right: ['5 guests', 'Noor · Ben · Mina · Theo · Ada'],
    },
  ]
  return { list, right: list.filter((p) => p.ok).length }
}
