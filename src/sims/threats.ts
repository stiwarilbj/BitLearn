// The calculations behind the sixth unit of Scalability, Security and Reliability: thinking like a
// burglar. Everything here is pretend.

// ——— What’s worth stealing?
export const ways = [
  { key: 'folder', name: 'Open the forgotten backup', cost: 20 },
  { key: 'reuse', name: 'Try leaked passwords', cost: 50 },
  { key: 'mail', name: 'Trick an employee by mail', cost: 300 },
  { key: 'hole', name: 'Use a known hole', cost: 500 },
  { key: 'inside', name: 'Bribe somebody inside', cost: 9000 },
  { key: 'crack', name: 'Crack the encryption', cost: 1e12 },
] as const
export const locks = [
  { key: 'close', name: 'Lock the backup folder', price: 50, raise: { folder: 20000 } },
  { key: 'keys', name: 'Security keys for everyone', price: 900, raise: { reuse: 15000, mail: 12000 } },
  { key: 'code', name: 'Codes by text message', price: 300, raise: { reuse: 4000, mail: 1500 } },
  { key: 'patch', name: 'Updates every week', price: 400, raise: { hole: 15000 } },
  { key: 'less', name: 'Fewer rights for each person', price: 500, raise: { inside: 20000 } },
  { key: 'longer', name: 'Encryption twice as strong', price: 800, raise: { crack: 1e24 } },
] as const
export type Lock = (typeof locks)[number]['key']
export function burgle(on: readonly Lock[], loot: number) {
  const costs = ways.map((w) =>
      Math.max(
        w.cost,
        ...locks
          .filter((l) => on.includes(l.key))
          .map((l) => (l.raise as Record<string, number>)[w.key] ?? 0),
      ),
    ),
    best = costs.indexOf(Math.min(...costs))
  return {
    costs,
    best,
    cheapest: costs[best],
    comes: costs[best] < loot,
    spent: locks.reduce((n, l) => n + (on.includes(l.key) ? l.price : 0), 0),
  }
}

// ——— Every door you open
export type Open = 'all' | 'inside' | 'shut'
export const doors = [
  { name: 'Shop', port: '443', risk: 2, needs: 'all', say: 'Everybody needs it.' },
  {
    name: 'Partner interface',
    port: 'v2',
    risk: 3,
    needs: 'all',
    say: 'Four partners use it every day.',
  },
  { name: 'Old partner interface', port: 'v1', risk: 12, needs: 'shut', say: 'Last used in 2023.' },
  { name: 'Test page', port: 'test.', risk: 25, needs: 'shut', say: 'Nobody remembers it.' },
  { name: 'Database', port: '5432', risk: 30, needs: 'inside', say: 'Only the shop talks to it.' },
  { name: 'Admin page', port: '/admin', risk: 8, needs: 'inside', say: 'Three employees use it.' },
  {
    name: 'Backup storage',
    port: 'files',
    risk: 40,
    needs: 'inside',
    say: 'Public “just for a moment”.',
  },
  {
    name: 'Office camera',
    port: '8080',
    risk: 15,
    needs: 'shut',
    say: 'It came with a public address.',
  },
] as const
const reach = { shut: 0, inside: 1, all: 2 }
export function walkRound(state: readonly Open[]) {
  const risk = state.map((s, i) =>
    s === 'all' ? doors[i].risk : s === 'inside' ? doors[i].risk / 40 : 0,
  )
  return {
    risk,
    year: 100 * (1 - risk.reduce((n, r) => n * (1 - r / 100), 1)),
    broken: state.flatMap((s, i) => (reach[s] < reach[doors[i].needs] ? [doors[i].name] : [])),
    open: state.filter((s) => s === 'all').length,
  }
}

// ——— Where trust ends
export const price = 40
export type Check = 'price' | 'amount' | 'code'
export function order(
  q: { amount: number; price: number; code: string; used: boolean },
  on: readonly Check[],
  byHand: boolean,
) {
  // The form itself only allows sensible things. Whoever writes the message by hand skips the form.
  const amount = byHand ? q.amount : Math.max(1, Math.min(8, q.amount)),
    asked = byHand ? q.price : price
  if (on.includes('amount') && (amount < 1 || amount > 8))
    return { ok: false, total: 0, wrong: false, say: `“${amount} tickets? Between 1 and 8, please.”` }
  const off = q.code === 'HALF' && !(on.includes('code') && q.used) ? 0.5 : 1,
    each = on.includes('price') ? price : asked,
    total = amount * each * off,
    right = amount >= 1 && amount <= 8 && each === price && !(q.code === 'HALF' && q.used && off < 1)
  return {
    ok: true,
    total,
    wrong: !right,
    say: right
      ? 'A normal order.'
      : total < 0
        ? 'The shop pays the visitor.'
        : 'The shop believes it, and loses money.',
  }
}

// ——— As little as possible
export const people = [
  'Shop program',
  'Mail sender',
  'Report job',
  'Support',
  'Intern',
  'Backup job',
] as const
export const rooms = ['Shows', 'Orders', 'Customers', 'Payments', 'Backups', 'Settings'] as const
// Days since a key was last used. 999 stands for never.
export const lastUse = [
  [0, 0, 0, 0, 999, 0],
  [999, 1, 1, 999, 999, 999],
  [1, 1, 999, 62, 999, 999],
  [999, 0, 0, 24, 999, 310],
  [2, 999, 999, 999, 999, 999],
  [999, 1, 1, 999, 1, 999],
]
export const everything = () => people.map(() => rooms.map(() => true))
export const sweep = (days: number) => lastUse.map((r) => r.map((d) => d <= days))
export function lose(keys: readonly (readonly boolean[])[], who: number) {
  const counts = keys.map((r) => r.filter(Boolean).length)
  return {
    counts,
    mean: counts.reduce((a, b) => a + b, 0) / counts.length,
    lost: counts[who],
    blocked: keys.flatMap((r, i) =>
      r.flatMap((k, j) =>
        !k && lastUse[i][j] < 999 ? [`${people[i]}: ${rooms[j].toLowerCase()}`] : [],
      ),
    ),
  }
}

// ——— Walls behind walls
export const walls = [
  { key: 'door', name: 'Filter', stops: 0.7 },
  { key: 'patch', name: 'Updates', stops: 0.85 },
  { key: 'login', name: 'Sign-in', stops: 0.9 },
  { key: 'rights', name: 'Rights', stops: 0.8 },
  { key: 'alarm', name: 'Alarm', stops: 0.75 },
] as const
export type Wall = (typeof walls)[number]['key']
export const rays = 40
const hash = (a: number, b: number) => {
  const x = Math.sin(a * 91.7 + b * 47.3 + 11) * 43758.5453
  return x - Math.floor(x)
}
// Every wall has holes in some rows. If they all rely on the same password, the holes are in the same place.
export const hole = (wall: number, row: number, same: boolean) => {
  const order = Array.from({ length: rays }, (_, r) => r).sort(
    (a, b) => hash(a, same ? 3 : wall + 5) - hash(b, same ? 3 : wall + 5),
  )
  return order.indexOf(row) < Math.round(rays * (1 - walls[wall].stops))
}
export function siege(on: readonly Wall[], same: boolean) {
  const use = walls.map((w, i) => ({ ...w, i })).filter((w) => on.includes(w.key)),
    ends = Array.from({ length: rays }, (_, r) => {
      const k = use.findIndex((w) => !hole(w.i, r, same))
      return k < 0 ? use.length : k
    })
  const leak = use.map((w) => 1 - w.stops)
  return {
    use,
    ends,
    through: 1000 * (use.length ? (same ? Math.min(...leak) : leak.reduce((a, b) => a * b, 1)) : 1),
  }
}

// ——— Which way does it fall?
export const things = [
  {
    key: 'exit',
    name: 'Emergency exit',
    open: { danger: 0, say: 'People get out.' },
    shut: { danger: 1, say: 'People are trapped.' },
  },
  {
    key: 'vault',
    name: 'Vault',
    open: { danger: 1, say: 'Anyone can take the money.' },
    shut: { danger: 0, say: 'Nobody gets in, not even you.' },
  },
  {
    key: 'signin',
    name: 'Sign-in',
    open: { danger: 1, say: 'Everybody is let in as anyone.' },
    shut: { danger: 0, say: 'People have to wait.' },
  },
  {
    key: 'words',
    name: 'Comment filter',
    open: { danger: 0, say: '300 ads appear below the shows.' },
    shut: { danger: 0, say: 'Comments appear an hour later.' },
  },
] as const
export type Thing = (typeof things)[number]['key']
// Orders that nobody can check for an hour. Small ones are nearly always honest, large ones less so.
export function unchecked(limit: number) {
  let fraud = 0,
    lost = 0,
    through = 0
  for (let a = 10; a <= 600; a += 10) {
    const n = 1000 * (Math.exp(-(a - 10) / 80) - Math.exp(-a / 80))
    if (a <= limit) {
      through += n
      fraud += n * a * (0.01 + a / 2200)
    } else lost += n * a * 0.12
  }
  return { fraud, lost, cost: fraud + lost, through }
}

// ——— Six ways to go wrong
export const questions = [
  { key: 'pretend', name: 'Pretend', ask: 'Can somebody pretend to be someone else?' },
  { key: 'change', name: 'Change', ask: 'Can somebody change something secretly?' },
  { key: 'deny', name: 'Deny', ask: 'Can somebody say “that wasn’t me”?' },
  { key: 'read', name: 'Read along', ask: 'Can somebody see what they shouldn’t?' },
  { key: 'block', name: 'Block', ask: 'Can somebody stop it for everyone?' },
  { key: 'climb', name: 'Climb', ask: 'Can somebody get more rights?' },
] as const
export const places = ['Sign-in', 'Program', 'Database', 'Mail', 'Admin page'] as const
// An exclamation mark stands for a gap.
export const found: string[][] = [
  [
    '!Employees sign in with just a password.',
    'It only accepts complete forms.',
    'Each sign-in is written down.',
    'Everything is encrypted on the way.',
    '!Unlimited tries. A robot can keep it busy all day.',
    'A sign-in doesn’t change any rights.',
  ],
  [
    'It asks who you are, each time.',
    '!It takes the price from the browser.',
    'Every order gets a number and a time.',
    'It only shows your own orders.',
    'More servers start when it gets busy.',
    'It has no rights to hand out.',
  ],
  [
    'Only the program knows the password.',
    'Only the program may write.',
    'Changes are kept in a journal.',
    '!Last night’s backup isn’t encrypted.',
    'It has a limit for connections.',
    'The program’s account can’t create others.',
  ],
  [
    '!Anyone can send mail that looks like yours.',
    'Links in it are signed.',
    'The mail service keeps a list.',
    'There are no prices or names in it.',
    'If it’s down, mail goes out later.',
    'Mail can’t do anything by itself.',
  ],
  [
    'It’s only reachable from the office.',
    'Changes need a second person.',
    '!Refunds aren’t written down anywhere.',
    'Card numbers are never shown.',
    'The shop works without it.',
    '!Support staff can make themselves administrators.',
  ],
]
export const gaps = found.flat().filter((x) => x.startsWith('!')).length

// ——— The app for the dentist
export const dangers = [
  { name: 'Files locked for ransom', loss: 12000 },
  { name: 'Password given away', loss: 9000 },
  { name: 'Break-in at the server', loss: 6000 },
  { name: 'Laptop left on the train', loss: 4000 },
  { name: 'Wrong person sees a file', loss: 3000 },
] as const
export const measures = [
  {
    key: 'disk',
    name: 'Encrypt the laptops',
    price: 0,
    cut: [1, 1, 1, 0.1, 1],
    say: 'A switch in the settings.',
  },
  {
    key: 'keys',
    name: 'Second factor for everyone',
    price: 200,
    cut: [0.7, 0.15, 0.8, 1, 1],
    say: 'Seven small keys.',
  },
  {
    key: 'backup',
    name: 'Backup that’s kept offline',
    price: 300,
    cut: [0.25, 1, 1, 1, 1],
    say: 'And a restore, twice a year.',
  },
  {
    key: 'update',
    name: 'Automatic updates',
    price: 0,
    cut: [0.6, 1, 0.7, 1, 1],
    say: 'Another switch.',
  },
  {
    key: 'rent',
    name: 'Rent finished software',
    price: 1300,
    cut: [1, 1, 0.3, 1, 0.7],
    say: 'Somebody else looks after the server.',
  },
  {
    key: 'roles',
    name: 'Reception sees no X-rays',
    price: 0,
    cut: [1, 0.9, 1, 1, 0.3],
    say: 'An afternoon of work.',
  },
  {
    key: 'box',
    name: 'A big firewall',
    price: 2500,
    cut: [0.95, 1, 0.8, 1, 1],
    say: 'With blinking lights.',
  },
  {
    key: 'test',
    name: 'Hire people to break in',
    price: 4000,
    cut: [0.9, 0.9, 0.5, 1, 0.9],
    say: 'Once a year.',
  },
] as const
export type Measure = (typeof measures)[number]['key']
export function practice(on: readonly Measure[]) {
  const left = dangers.map((d, i) =>
    measures.reduce<number>((n, m) => n * (on.includes(m.key) ? m.cut[i] : 1), d.loss),
  )
  return {
    left,
    sum: left.reduce((a, b) => a + b, 0),
    price: measures.reduce<number>((n, m) => n + (on.includes(m.key) ? m.price : 0), 0),
  }
}
