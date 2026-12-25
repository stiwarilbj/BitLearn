// The calculations behind the eighth unit of Scalability, Security and Reliability: what may you do?

// ——— Rooms and keycards
export const tasks = ['Sell', 'Refund', 'Payroll', 'Prices', 'Mail'] as const
export const jobs = [
  { name: 'Box office', needs: [0, 1], people: 14 },
  { name: 'Support', needs: [1, 4], people: 9 },
  { name: 'Finance', needs: [2, 3], people: 4 },
  { name: 'Marketing', needs: [3, 4], people: 5 },
] as const
export function rooms(cards: readonly (readonly boolean[])[], byHand: boolean) {
  let missing = 0,
    extra = 0,
    danger = 0
  jobs.forEach((j, i) =>
    tasks.forEach((_, t) => {
      const need = (j.needs as readonly number[]).includes(t)
      if (need && !cards[i][t]) missing += j.people
      if (!need && cards[i][t]) extra += j.people
    }),
  )
  // Nobody should be able to change a price and also pay out the difference
  jobs.forEach((_, i) => (danger += cards[i][1] && cards[i][3] ? 1 : 0))
  const people = jobs.reduce<number>((n, j) => n + j.people, 0)
  return {
    missing,
    extra,
    danger,
    people,
    work: byHand ? people * tasks.length : jobs.length * tasks.length + people,
  }
}

// ——— It depends
export const facts = [
  { key: 'role', name: 'Is a doctor' },
  { key: 'ward', name: 'Works on this ward' },
  { key: 'shift', name: 'Is on duty now' },
  { key: 'reason', name: 'Gives a reason, and it’s written down' },
] as const
export type Fact = (typeof facts)[number]['key']
export const asks = [
  { who: 'Doctor on the ward', when: 'Tuesday, 10 am', role: 1, ward: 1, shift: 1, reason: 0, good: 1 },
  { who: 'Doctor from the eye clinic', when: 'curious', role: 1, ward: 0, shift: 1, reason: 0, good: 0 },
  {
    who: 'Doctor on the ward',
    when: 'from home, Sunday night',
    role: 1,
    ward: 1,
    shift: 0,
    reason: 0,
    good: 0,
  },
  {
    who: 'Doctor from surgery',
    when: 'emergency, 3 am',
    role: 1,
    ward: 0,
    shift: 1,
    reason: 1,
    good: 1,
  },
  { who: 'Janitor', when: 'Tuesday, 6 am', role: 0, ward: 1, shift: 1, reason: 0, good: 0 },
  { who: 'Nurse on the ward', when: 'Tuesday, 10 am', role: 0, ward: 1, shift: 1, reason: 0, good: 1 },
] as const
export type Rule = { need: Fact[]; nurse: boolean; glass: boolean }
export function ward(r: Rule) {
  const list = asks.map((a) => {
    const job = a.role === 1 || (r.nurse && a.who.startsWith('Nurse'))
    const plain = r.need.every((k) => (k === 'role' ? job : a[k] === 1))
    const broken = r.glass && a.role === 1 && a.shift === 1 && a.reason === 1
    return { ...a, open: plain || broken, broken: !plain && broken }
  })
  return {
    list,
    wrong: list.filter((a) => a.open && !a.good).length,
    stuck: list.filter((a) => !a.open && a.good).length,
  }
}

// ——— Change the number in the address
export const owners = ['Ana', 'Ben', 'Ana', 'Cleo', 'Dev', 'Ana', 'Eli', 'Fay', 'Ana', 'Gus'] as const
export type Ask = 'none' | 'signed' | 'owner'
export const start = 1040
// Someone signed in as Ana (or not at all) asks for orders by number, or by a random name.
export function receipt(id: number, signed: boolean, ask: Ask, random: boolean) {
  const who = owners[id - start]
  if (random && who !== 'Ana') return { code: 404, who: null }
  if (!who) return { code: 404, who: null }
  if (ask === 'none') return { code: 200, who }
  if (!signed) return { code: 401, who: null }
  return ask === 'owner' && who !== 'Ana' ? { code: 404, who: null } : { code: 200, who }
}

// ——— When a name becomes a command
export type Glue = 'paste' | 'strip' | 'slot'
export const names = ['Hamlet', "O'Neill", "' OR 1=1 --", "x' OR price<9 --"] as const
export const shows = [
  { name: 'Hamlet', price: 40, open: true },
  { name: 'O’Neill Night', price: 35, open: true },
  { name: 'Secret concert', price: 0, open: false },
  { name: 'Staff party', price: 0, open: false },
] as const
export function search(text: string, how: Glue) {
  const typed = how === 'strip' ? text.replace(/'/g, '') : text
  const sql = `SELECT name FROM shows WHERE open = 1 AND name LIKE '${typed}%'`
  if (how === 'slot') {
    const hits = shows.filter(
      (s) => s.open && text && s.name.replace('’', "'").toLowerCase().startsWith(text.toLowerCase()),
    )
    return {
      sql: 'SELECT name FROM shows WHERE open = 1 AND name LIKE ?',
      hits: hits.map((h) => h.name),
      error: false,
      leaked: 0,
      right: hits.length > 0 || !text,
    }
  }
  // Where does the text end, and what comes after it?
  const quote = typed.indexOf("'")
  if (quote < 0) {
    const hits = shows.filter(
      (s) =>
        s.open &&
        typed &&
        s.name
          .replace('’', how === 'strip' ? '' : "'")
          .toLowerCase()
          .startsWith(typed.toLowerCase()) &&
        !(how === 'strip' && text.includes("'")),
    )
    return { sql, hits: hits.map((h) => h.name), error: false, leaked: 0, right: !text.includes("'") }
  }
  const rest = typed.slice(quote + 1),
    all =
      /\bor\b\s*(1\s*=\s*1|'?a'?\s*=\s*'?a'?|true|price\s*<\s*\d+|open\s*=\s*0)\s*(--|#|$)/i.test(
        rest,
      ) && rest.includes('--')
  return all
    ? { sql, hits: shows.map((s) => s.name), error: false, leaked: 2, right: false }
    : { sql, hits: [], error: true, leaked: 0, right: false }
}
// The text split into what the author wrote and what the visitor typed, and how the database reads both
export function read(text: string, how: Glue) {
  if (how === 'slot') return [{ say: text || ' ', kind: 'data' as const }]
  const typed = how === 'strip' ? text.replace(/'/g, '') : text,
    q = typed.indexOf("'")
  if (q < 0) return [{ say: typed || ' ', kind: 'data' as const }]
  const tail = typed.slice(q),
    c = tail.indexOf('--')
  return [
    { say: typed.slice(0, q), kind: 'data' as const },
    { say: c < 0 ? tail : tail.slice(0, c), kind: 'command' as const },
    ...(c < 0 ? [] : [{ say: tail.slice(c), kind: 'note' as const }]),
  ].filter((x) => x.say)
}

// ——— A messenger with too many keys
export const targets = [
  {
    url: 'https://posters.example/hamlet.jpg',
    inside: false,
    image: true,
    hops: false,
    say: 'a poster',
  },
  { url: 'http://10.0.0.7/admin', inside: true, image: false, hops: false, say: 'your admin page' },
  {
    url: 'http://169.254.169.254/keys',
    inside: true,
    image: false,
    hops: false,
    say: 'the keys of your cloud account',
  },
  {
    url: 'https://nice.example/poster.jpg',
    inside: false,
    image: true,
    hops: true,
    say: 'a page that sends the server on to 169.254.169.254',
  },
  {
    url: 'http://0xA9FEA9FE/keys',
    inside: true,
    image: false,
    hops: false,
    say: 'the same inner address, written another way',
  },
] as const
export type Fence = 'word' | 'number' | 'hop' | 'room'
export const fences: { key: Fence; name: string; say: string; cost: string }[] = [
  {
    key: 'word',
    name: 'Refuse “10.” and “169.254.”',
    say: 'Search the text of the address for them.',
    cost: 'easy',
  },
  {
    key: 'number',
    name: 'Look up the number, then check that',
    say: 'However it’s written, the number counts.',
    cost: 'a day',
  },
  { key: 'hop', name: 'Check again after each redirect', say: 'Or don’t follow any.', cost: 'an hour' },
  {
    key: 'room',
    name: 'Fetch from a room without inner doors',
    say: 'A small server of its own that only reaches the internet.',
    cost: 'a week',
  },
]
export function fetch_(i: number, on: readonly Fence[]) {
  const t = targets[i],
    has = (f: Fence) => on.includes(f)
  if (t.inside && has('number')) return { got: false, by: 'number' as Fence }
  if (t.inside && has('word') && /\/\/(10\.|169\.254)/.test(t.url))
    return { got: false, by: 'word' as Fence }
  if (t.hops && has('hop') && (has('number') || has('word'))) return { got: false, by: 'hop' as Fence }
  if ((t.inside || t.hops) && has('room')) return { got: false, by: 'room' as Fence }
  return { got: true, by: null }
}

// ——— Files from strangers
export const files = [
  { name: 'poster.jpg', real: 'image', mb: 2, bad: false, say: 'an ordinary picture' },
  {
    name: '../../shop/index.html',
    real: 'image',
    mb: 1,
    bad: true,
    say: 'wants to replace your start page',
  },
  { name: 'poster.jpg', real: 'page', mb: 1, bad: true, say: 'is a web page with a script in it' },
  { name: 'poster2.png', real: 'image', mb: 3, bad: false, say: 'an ordinary picture' },
  { name: 'huge.png', real: 'image', mb: 9000, bad: true, say: 'fills up your disk' },
  { name: 'tiny.zip', real: 'zip', mb: 1, bad: true, say: 'unpacks to 4 million MB' },
  { name: 'poster.jpg', real: 'image', mb: 2, bad: false, say: 'has the same name as the first one' },
] as const
export const checks = [
  {
    key: 'name',
    name: 'Give it a new, random name',
    say: 'What the sender wrote is only shown, never used.',
  },
  { key: 'look', name: 'Look inside, not at the ending', say: 'Is it really a picture?' },
  { key: 'size', name: 'No more than 20 MB', say: 'Stop while it’s still arriving.' },
  { key: 'pack', name: 'Don’t unpack anything', say: 'Only pictures, nothing in a box.' },
  { key: 'home', name: 'Keep it at another address', say: 'Scripts there can’t reach the shop.' },
] as const
export type Check = (typeof checks)[number]['key']
export function intake(on: readonly Check[]) {
  const has = (c: Check) => on.includes(c)
  const list = files.map((f, i) => {
    const stop =
      f.mb > 20 && has('size')
        ? 'too large'
        : f.real === 'zip' && (has('pack') || has('look'))
          ? 'not a picture'
          : f.real === 'page' && has('look')
            ? 'not a picture'
            : ''
    const harm = stop
      ? ''
      : f.name.includes('../') && !has('name')
        ? 'start page replaced'
        : f.real === 'page' && !has('home')
          ? 'its script runs in your shop'
          : f.mb > 20
            ? 'disk is full'
            : f.real === 'zip'
              ? 'disk is full'
              : i === 6 && !has('name')
                ? 'first poster overwritten'
                : ''
    return { ...f, stop, harm }
  })
  return {
    list,
    harm: list.filter((f) => f.harm).length,
    refused: list.filter((f) => f.stop && !f.bad).length,
  }
}

// ——— A diary nobody can rewrite
export const entries = [
  'Sam opens order 1042',
  'Kim refunds $40',
  'Lou refunds $900 to Lou',
  'Sam changes a price',
  'Kim closes the day',
] as const
export function seal(text: string) {
  let a = 0x811c9dc5
  for (const c of text) a = Math.imul(a ^ c.charCodeAt(0), 0x01000193)
  a ^= a >>> 15
  a = Math.imul(a, 0x2c1b3c6d)
  return ((a ^ (a >>> 13)) >>> 0).toString(16).padStart(8, '0').slice(0, 6)
}
export function chain(texts: readonly (string | null)[]) {
  let last = 'start'
  return texts.map((t) => (t === null ? null : (last = seal(last + t))))
}
// What an inspector finds: the first line whose seal doesn’t fit, or a last seal that differs from the copy outside
export function inspect(
  texts: readonly (string | null)[],
  seals: readonly (string | null)[],
  copy: string | null,
) {
  let last = 'start'
  for (let i = 0; i < texts.length; i++) {
    if (texts[i] === null) continue
    if (seal(last + texts[i]) !== seals[i]) return { at: i, by: 'seal' as const }
    last = seals[i]!
  }
  return copy && last !== copy ? { at: -1, by: 'copy' as const } : null
}

// ——— The school portal
export const things = ['Own grades', 'Whole class', 'Home address', 'Child’s day'] as const
export const folks = [
  { name: 'Child', needs: [1, 0, 1, 1], say: 'their own things' },
  { name: 'Parent', needs: [1, 0, 1, 1], say: 'one child of theirs' },
  { name: 'Teacher', needs: [1, 1, 0, 0], say: 'their own class' },
  { name: 'Office', needs: [0, 0, 1, 0], say: 'letters and forms' },
  { name: 'Relative without contact', needs: [1, 0, 0, 0], say: 'a judge decided so' },
] as const
export function portal(cells: readonly (readonly boolean[])[], own: boolean, log: boolean) {
  let missing = 0,
    leaks = 0,
    danger = 0
  folks.forEach((f, i) =>
    things.forEach((_, t) => {
      if (f.needs[t] && !cells[i][t]) missing++
      if (!f.needs[t] && cells[i][t]) i === 4 && t >= 2 ? danger++ : leaks++
    }),
  )
  if (!own) leaks += 3 // Without the check, everyone sees all children
  return { missing, leaks, danger, noticed: log }
}
