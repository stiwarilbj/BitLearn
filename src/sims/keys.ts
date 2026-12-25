// The calculations behind the ninth unit of Scalability, Security and Reliability: keys, seals and strangers

export function mix(...parts: (string | number)[]) {
  let a = 0x811c9dc5
  for (const c of parts.join('|')) a = Math.imul(a ^ c.charCodeAt(0), 0x01000193)
  a ^= a >>> 15
  a = Math.imul(a, 0x2c1b3c6d)
  a ^= a >>> 12
  a = Math.imul(a, 0x297a2d39)
  return (a ^ (a >>> 15)) >>> 0
}

// ——— Scramble it properly
export const pictures = {
  star: [
    '................',
    '.......##.......',
    '.......##.......',
    '......####......',
    '.##############.',
    '..############..',
    '....########....',
    '....########....',
    '...####..####...',
    '...##......##...',
    '................',
    '................',
  ],
  key: [
    '................',
    '..####..........',
    '.##..##.........',
    '.##..##.........',
    '.##..###########',
    '..####....##.##.',
    '..........##.##.',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
} as const
export type Picture = keyof typeof pictures
export type Scramble = 'same' | 'count'
export const bits = (p: Picture) => pictures[p].flatMap((r) => [...r].map((c) => (c === '#' ? 1 : 0)))
// Each square is a small block of the picture. The key turns it into one of 256 shades.
export const scramble = (p: Picture, how: Scramble, start: number): number[] =>
  bits(p).map((b, i) =>
    how === 'same' ? mix('key', b) & 255 : (mix('key', start, i) & 255) ^ (b ? 255 : 0),
  )
export function looks(shades: number[]) {
  return shades.length - new Set(shades).size > shades.length * 0.9
}
// Two pictures scrambled with the same start: what’s left when you subtract one from the other
export const subtract = (a: number[], b: number[]) => a.map((x, i) => x ^ b[i])

// ——— A seal, not a box
export const plain = 'PAY 0040 TO KIM'
const stream = (i: number, day: number) => mix('secret', day, i) & 31
export type Edit = { at: number; from: string; to: string }
export function send(o: {
  boxed: boolean
  sealed: boolean
  numbered: boolean
  edit: Edit | null
  twice: boolean
}) {
  const code = [...plain].map((c, i) => (o.boxed ? c.charCodeAt(0) ^ stream(i, 7) : c.charCodeAt(0)))
  // Whoever changes the message doesn’t need the key. They only need to know which letter was there.
  const sent = code.map((c, i) =>
      o.edit?.at === i ? c ^ o.edit.from.charCodeAt(0) ^ o.edit.to.charCodeAt(0) : c,
    ),
    read = sent.map((c, i) => String.fromCharCode(o.boxed ? c ^ stream(i, 7) : c)).join('')
  const broken = o.sealed && !!o.edit,
    again = o.twice && o.sealed && o.numbered
  const amount = +read.slice(4, 8) || 0
  return {
    sent: sent.map((c) => (c >= 32 && c < 127 ? String.fromCharCode(c) : '·')).join(''),
    read,
    paid: broken ? 0 : amount * (o.twice && !again ? 2 : 1),
    broken,
    again,
  }
}

// ——— Where do the keys live?
export type Home = 'beside' | 'settings' | 'service'
export const thefts = [
  'The database',
  'Last night’s backup',
  'A server’s disk',
  'The running server',
] as const
export function vault(home: Home, each: boolean, tb: number) {
  const reads = thefts.map((_, i) =>
    home === 'beside' ? 1 : home === 'settings' ? (i >= 2 ? 1 : 0) : i === 3 ? (each ? 0.02 : 1) : 0,
  )
  return {
    reads,
    open: reads.filter((r) => r >= 1).length,
    // Changing the key: scramble everything again at 500 MB a second, or only the small keys, 2,000 a second
    hours: each ? 1e6 / 2000 / 3600 : (tb * 1e6) / 500 / 3600,
    log: home === 'service',
  }
}

// ——— A password in the code
export const saves = [
  'First version',
  'Payment works!',
  'Nicer buttons',
  'Fix typo',
  'Add Hamlet',
  'Bigger logo',
] as const
export type Fix = 'delete' | 'private' | 'rewrite' | 'revoke'
export const fixes: { key: Fix; name: string; say: string }[] = [
  { key: 'delete', name: 'Delete the line', say: 'And save it as a new version.' },
  { key: 'private', name: 'Close the project to the public', say: 'From now on.' },
  { key: 'rewrite', name: 'Rewrite the history', say: 'Remove the line from all old versions.' },
  { key: 'revoke', name: 'Make the key worthless', say: 'Get a new one, and cancel this one.' },
]
export function exposed(on: readonly Fix[], minutes: number) {
  const has = (f: Fix) => on.includes(f),
    robot = minutes >= 5
  return {
    places: [
      { name: 'In the newest version', there: !has('delete') && !has('rewrite') && !has('private') },
      { name: 'In the old versions', there: !has('rewrite') && !has('private') },
      { name: 'In copies that others have made', there: true },
      { name: 'In a robot’s list', there: robot },
    ],
    works: !has('revoke'),
    robot,
  }
}

// ——— Parts from strangers
export const features = [
  { name: 'Padding a number', own: 11, lines: 40, people: 1, tricky: false },
  { name: 'Colored text', own: 30, lines: 1800, people: 6, tricky: false },
  { name: 'Date picker', own: 240, lines: 21000, people: 38, tricky: false },
  { name: 'Encryption', own: 900, lines: 64000, people: 22, tricky: true },
  { name: 'Database access', own: 4000, lines: 38000, people: 26, tricky: true },
  { name: 'Charts', own: 1500, lines: 87000, people: 61, tricky: false },
] as const
export function parts(mine: readonly boolean[]) {
  const take = features.filter((_, i) => !mine[i]),
    made = features.filter((_, i) => mine[i]),
    sum = (l: readonly { [k: string]: unknown }[], k: string) =>
      l.reduce<number>((n, f) => n + (f[k] as number), 0)
  return {
    write: sum(made, 'own'),
    days: Math.round(sum(made, 'own') / 40),
    lines: sum(take, 'lines'),
    people: sum(take, 'people'),
    risky: made.filter((f) => f.tricky).length,
  }
}

// ——— Who built this?
export const stations = ['Code', 'Build', 'Store', 'Server'] as const
export const intruders = [
  { name: 'A stolen account changes the code', at: 0 },
  { name: 'The build machine slips something in', at: 1 },
  { name: 'Somebody swaps the finished file', at: 2 },
  { name: 'A trusted helper hides something in the finished package', at: 1 },
] as const
export const guards = [
  { key: 'review', name: 'A second person reads each change', say: 'Before it goes in.' },
  {
    key: 'sign',
    name: 'Seal the finished file, and check the seal',
    say: 'Right after building. The server refuses anything else.',
  },
  {
    key: 'twice',
    name: 'Build it twice, on different machines',
    say: 'From the public code. Both files have to be the same.',
  },
  {
    key: 'virus',
    name: 'Scan the finished file for viruses',
    say: 'With a list of the ones that are known.',
  },
  {
    key: 'odd',
    name: 'Let the server only talk to addresses it needs',
    say: 'Whatever gets in can’t call home.',
  },
] as const
export type Guard = (typeof guards)[number]['key']
export function caught(i: number, on: readonly Guard[]) {
  const by: Record<number, Guard[]> = {
    0: ['review'],
    1: ['twice', 'odd'],
    2: ['sign', 'odd'],
    3: ['twice'],
  }
  return by[i].find((g) => on.includes(g)) ?? null
}

// ——— Patch day
export type Warning = {
  id: number
  score: number
  used: boolean
  open: boolean
  data: boolean
  hit: boolean
}
export const warnings: Warning[] = Array.from({ length: 400 }, (_, id) => {
  const r = (k: string) => (mix('w', id, k) % 1000) / 1000
  const used = r('used') < 0.06,
    open = r('open') < 0.2,
    data = r('data') < 0.3
  return { id, score: Math.round((4 + r('score') * 6) * 10) / 10, used, open, data, hit: used && open }
})
export const attacked = warnings.filter((w) => w.hit).length
export type Sort = 'score' | 'used' | 'open' | 'data'
export function today(by: readonly Sort[], room: number) {
  const rank = (w: Warning) => by.reduce((n, k) => n + (k === 'score' ? w.score / 10 : w[k] ? 2 : 0), 0)
  const list = [...warnings].sort((a, b) => rank(b) - rank(a) || a.id - b.id).slice(0, room)
  return { list, hits: list.filter((w) => w.hit).length }
}

// ——— A key on the internet
export type Act = 'revoke' | 'fresh' | 'log' | 'clean' | 'tell' | 'thief'
export const acts: { key: Act; name: string; takes: number; say: string }[] = [
  {
    key: 'fresh',
    name: 'Make a second key, and give it to the shop',
    takes: 4,
    say: 'The shop then no longer needs the old one.',
  },
  { key: 'revoke', name: 'Cancel the leaked key', takes: 1, say: 'Whoever uses it is out.' },
  {
    key: 'thief',
    name: 'Remove what the thief has set up',
    takes: 15,
    say: 'New accounts, new keys, 40 rented servers.',
  },
  { key: 'log', name: 'Read what the key was used for', takes: 20, say: 'Which data was opened?' },
  {
    key: 'clean',
    name: 'Remove the key from the history',
    takes: 30,
    say: 'And set up a check before each save.',
  },
  { key: 'tell', name: 'Tell the boss, and write it down', takes: 5, say: 'Before somebody else does.' },
]
// It’s 14:02. The key has been public for eight minutes, and a robot has had it for three.
export function night(order: readonly Act[]) {
  const start = 842
  let t = start,
    down = 0,
    canceled = Infinity,
    removed = Infinity
  const rows = order.map((k) => {
    const a = acts.find((x) => x.key === k)!
    t += a.takes
    if (k === 'revoke') canceled = t
    if (k === 'thief') removed = t
    return { key: k, at: t }
  })
  const freshAt = rows.find((r) => r.key === 'fresh')?.at ?? Infinity
  if (canceled < Infinity) down = Math.max(0, Math.min(freshAt, t) - canceled)
  // Until the thief’s own things are gone, the bill goes on, even with the key canceled
  const until = Math.min(removed, t + (removed === Infinity ? 60 : 0)),
    bill = Math.round((Math.max(0, until - (start - 3)) / 60) * 480),
    // If you remove things before the key is canceled, they come back
    back = removed < canceled
  return {
    rows,
    down,
    bill: back ? bill + 900 : bill,
    back,
    data: Math.min(canceled, t + 60) - (start - 3),
    done: order.length === acts.length,
    end: t,
  }
}
export const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
