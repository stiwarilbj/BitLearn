import { apart, roundTrip, type City } from '../read/world.ts'

// Models for “Names”. The views are in Names.tsx.

// ——— Reading an address
export const goods = [
  { kind: 'lamps', name: 'Desk lamp', color: 'blue', price: 39 },
  { kind: 'lamps', name: 'Moon lamp', color: 'red', price: 24 },
  { kind: 'lamps', name: 'Reading lamp', color: 'blue', price: 58 },
  { kind: 'lamps', name: 'Floor lamp', color: 'green', price: 89 },
  { kind: 'chairs', name: 'Kitchen chair', color: 'red', price: 45 },
  { kind: 'chairs', name: 'Armchair', color: 'blue', price: 210 },
]
export const sections = ['prices', 'reviews', 'shipping']
export function read(text: string) {
  let url: URL
  try {
    url = new URL(text)
  } catch {
    return undefined
  }
  const kind = url.pathname.slice(1),
    color = url.searchParams.get('color'),
    max = Number(url.searchParams.get('max') ?? Infinity)
  const known = url.hostname === 'shop.example',
    page = known && ['', 'lamps', 'chairs'].includes(kind)
  const list = goods.filter(
    (g) => (!kind || g.kind === kind) && (!color || g.color === color) && !(g.price > max),
  )
  return {
    scheme: url.protocol,
    host: url.hostname,
    port: url.port,
    path: url.pathname,
    query: url.search,
    hash: url.hash,
    sent: url.pathname + url.search,
    known,
    page,
    list,
    jump: sections.includes(url.hash.slice(1)) ? url.hash.slice(1) : '',
    color,
  }
}
// The pieces of an address in the order in which they’re written
export function pieces(text: string) {
  const m = text.match(/^([a-z][a-z0-9+.-]*:)(\/\/)([^/?#:]*)(:\d+)?([^?#]*)(\?[^#]*)?(#.*)?$/i)
  if (!m) return []
  const [, scheme, slashes, host, port, path, query, hash] = m
  return [
    ['scheme', scheme],
    ['', slashes],
    ['host', host],
    ['port', port],
    ['path', path],
    ['query', query],
    ['hash', hash],
  ].filter(([, t]) => t) as [string, string][]
}

// ——— Asking your way down
export const sites: Record<string, string> = {
  'shop.example': '203.0.113.10',
  'mail.shop.example': '203.0.113.25',
  'tea.example': '198.51.100.7',
  'news.test': '192.0.2.44',
}
export const spells = { zone: 172800, servers: 86400, number: 300 }
export type Memo = { key: string; until: number }
export type Ask = { to: 'root' | 'zone' | 'shop'; name: string; ms: number; answer: string }
const costs = { root: 18, zone: 24, shop: 41 }
export function find(name: string, memos: Memo[], now: number) {
  const live = memos.filter((m) => m.until > now),
    has = (k: string) => live.some((m) => m.key === k)
  const last = name.split('.').at(-1)!,
    own = name.split('.').slice(-2).join('.')
  if (has(name + ' A')) return { asks: [] as Ask[], memos: live, ms: 1, number: sites[name] }
  const asks: Ask[] = [],
    more: Memo[] = []
  if (!has(own + ' NS')) {
    if (!has(last + ' NS')) {
      asks.push({ to: 'root', name, ms: costs.root, answer: `Ask the servers for .${last}` })
      more.push({ key: last + ' NS', until: now + spells.zone })
    }
    asks.push({ to: 'zone', name, ms: costs.zone, answer: `Ask ns1.${own}` })
    more.push({ key: own + ' NS', until: now + spells.servers })
  }
  asks.push({ to: 'shop', name, ms: costs.shop, answer: `It’s ${sites[name]}` })
  more.push({ key: name + ' A', until: now + spells.number })
  return {
    asks,
    memos: [...live, ...more],
    ms: 1 + asks.reduce((s, a) => s + a.ms, 0),
    number: sites[name],
  }
}

// ——— Answers that expire
export const watchers = ['Home router', 'Office', 'Phone network', 'School', 'Café', 'Provider A', 'Provider B', 'Data center'] // prettier-ignore
const phase = [0.93, 0.12, 0.55, 0.78, 0.31, 0.99, 0.44, 0.67]
export const lives = [1, 5, 10, 60, 240, 1440]
// Each of them fetched the old number at some moment before the change and keeps it for its whole life.
export const switchAt = (ttl: number) => phase.map((p) => Math.max(1, Math.round(p * ttl)))
export const perHour = (ttl: number) => Math.round((watchers.length * 60) / ttl)
export const long = (m: number) =>
  m < 60
    ? Math.round(m) + ' min'
    : m < 1440
      ? +(m / 60).toFixed(1) + ' h'
      : +(m / 1440).toFixed(1) + ' day'

// ——— More than one kind of answer
export const rows = {
  root: { ask: 'shop.example A', options: ['', '203.0.113.10', '203.0.113.99'] },
  www: { ask: 'www.shop.example CNAME', options: ['', 'shpo.example', 'shop.example'] },
  mail: { ask: 'shop.example MX', options: ['', '203.0.113.25', 'mail.shop.example'] },
  post: { ask: 'mail.shop.example A', options: ['', '203.0.113.25'] },
  proof: { ask: 'shop.example TXT', options: ['', 'v=spf1 a:mail.shop.example -all'] },
} as const
export type RowName = keyof typeof rows
export type Zone = Record<RowName, string>
export const broken: Zone = {
  root: '203.0.113.99',
  www: 'shpo.example',
  mail: '203.0.113.25',
  post: '',
  proof: '',
}
export function testers(z: Zone) {
  const site = z.root === '203.0.113.10'
  const letter = z.mail === 'mail.shop.example' && z.post !== ''
  return [
    {
      who: 'A visitor types shop.example',
      ok: site,
      say: site
        ? 'The shop opens.'
        : z.root
          ? 'Nobody answers at that number.'
          : 'There’s no number for this name.',
    },
    {
      who: 'Another one types www.shop.example',
      ok: site && z.www === 'shop.example',
      say:
        z.www === 'shop.example'
          ? site
            ? 'It’s a nickname, and it leads to the shop.'
            : 'The nickname works, but the shop’s own number is wrong.'
          : z.www
            ? `It points to ${z.www}. Somebody made a typo.`
            : 'Nobody knows a www here.',
    },
    {
      who: 'A customer writes a letter',
      ok: letter,
      say: letter
        ? 'It arrives at mail.shop.example.'
        : !z.mail
          ? 'No mailbox is listed for this name.'
          : z.mail[0] === '2'
            ? 'An MX record needs a name. A number isn’t allowed here.'
            : 'The mailbox has a name, but that name has no number.',
    },
    {
      who: 'The shop sends a receipt',
      ok: letter && z.proof !== '',
      say: !z.proof
        ? 'It lands in the spam folder. Nothing says which machine may write for the shop.'
        : letter
          ? 'The note says that this machine may write for the shop. It’s in the inbox.'
          : 'The note names a machine that can’t be found.',
    },
  ]
}

// ——— Moving out without closing
// The time to live is a day at first. It can be cut to five minutes some hours before the move.
export type Move = { lead: number; keep: number }
export function oldShare({ lead }: Move, t: number) {
  if (t < 0) return 1
  const short = 5 / 60
  // Those who asked before the time was cut still hold a note for a full day.
  const early = Math.max(0, 24 - lead - t) / 24
  const late = Math.min(1, Math.max(0, lead) / 24) * Math.max(0, 1 - t / short)
  return Math.min(1, early + (lead > 0 ? late : 0))
}
export function move(m: Move, visitors = 400) {
  let lost = 0
  const steps = 24 * 12
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / 12
    if (t > m.keep) lost += (oldShare(m, t) * visitors) / 12
  }
  return Math.round(lost)
}

// ——— Same question, other answer
export type Guide = 'one' | 'turns' | 'near'
export const centers: City[] = ['New York', 'Frankfurt', 'Singapore']
export const crowd: City[] = [
  'Los Angeles',
  'Chicago',
  'São Paulo',
  'London',
  'Lagos',
  'Dubai',
  'Mumbai',
  'Tokyo',
  'Sydney',
]
export function answers(policy: Guide, down: City[], checks: boolean) {
  const known = checks ? centers.filter((c) => !down.includes(c)) : centers
  const goes = crowd.map((from, i) => {
    const near = known.toSorted((a, b) => apart(from, a) - apart(from, b))[0]
    const to =
      policy === 'one'
        ? (known[Math.min(1, known.length - 1)] ?? near)
        : policy === 'turns'
          ? known[i % known.length]
          : near
    const ok = !!to && !down.includes(to)
    return { from, to, ok, ms: ok ? Math.round(roundTrip(apart(from, to)) * 1.25 + 8) : 0 }
  })
  const fine = goes.filter((g) => g.ok)
  return {
    goes,
    failed: goes.length - fine.length,
    ping: fine.length ? Math.round(fine.reduce((s, g) => s + g.ms, 0) / fine.length) : 999,
  }
}

// ——— Names that look right
const doubles = ['co.uk', 'com.br', 'com.au', 'co.jp', 'co.in']
export function owner(text: string) {
  let host: string
  try {
    host = new URL('https://' + text.trim()).hostname
  } catch {
    return undefined
  }
  const parts = host.split('.')
  if (parts.length < 2 || parts.some((p) => !p)) return undefined
  const n = doubles.includes(parts.slice(-2).join('.')) ? 3 : 2
  const shown = text.trim().split(/[/?#]/)[0].toLowerCase()
  const odd = [...shown].filter((c) => c.charCodeAt(0) > 127)
  return {
    host,
    owner: parts.slice(-n).join('.'),
    front: shown.split('.').slice(0, -n).join('.'),
    back: shown.split('.').slice(-n).join('.'),
    odd,
    looks: shown,
  }
}

// ——— The shop that vanished
export type Fault = 'gone' | 'typo' | 'stale' | 'lock'
export const faults: Record<Fault, { shop: string; seen: string; why: string }> = {
  gone: {
    shop: 'lamp.example',
    seen: 'Can’t find the server',
    why: 'The name ran out on December 20, and nobody paid for another year.',
  },
  typo: {
    shop: 'book.example',
    seen: 'Can’t find the server',
    why: 'The www name pointed to “bok.example”, with a letter missing.',
  },
  stale: {
    shop: 'tea.example',
    seen: 'This took too long',
    why: 'The shop had moved, and this name server still handed out the old number.',
  },
  lock: {
    shop: 'bike.example',
    seen: 'Not private',
    why: 'The certificate had expired two days ago.',
  },
}
export const cures = { renew: 'gone', letter: 'typo', wait: 'stale', paper: 'lock' } as const
export type Cure = keyof typeof cures
export function ground(fixed: Fault[]) {
  const ok = (f: Fault) => fixed.includes(f)
  return [
    ok('gone') ? '@name lamp.example A 203.0.113.10 300' : '',
    '@ns lamp.example ns1.names.example',
    `@whois lamp.example Name: lamp.example|Paid until: ${ok('gone') ? '2027-12-20' : '2026-12-20'}|Status: ${ok('gone') ? 'ok' : 'expired, on hold'}`,
    '@name book.example A 203.0.113.20 300',
    `@name www.book.example CNAME ${ok('typo') ? 'book.example' : 'bok.example'} 300`,
    '@ns book.example ns1.names.example',
    '@whois book.example Name: book.example|Paid until: 2028-03-01|Status: ok',
    '@name tea.example A 198.51.100.7 3600',
    ok('stale') ? '' : '@cached tea.example A 203.0.113.30 2940',
    '@ns tea.example ns1.names.example',
    '@dead 203.0.113.30',
    '@whois tea.example Name: tea.example|Paid until: 2027-08-14|Status: ok',
    '@name bike.example A 203.0.113.40 300',
    '@ns bike.example ns1.names.example',
    `@cert bike.example ${ok('lock') ? '2027-06-30' : '2026-12-22'}`,
    '@whois bike.example Name: bike.example|Paid until: 2027-01-31|Status: ok',
    '@web https://lamp.example/ 200 Lamps for every room',
    '@web https://book.example/ 200 Books, new and old',
    '@web https://www.book.example/ 200 Books, new and old',
    '@web https://tea.example/ 200 Tea from nine countries',
    '@web https://bike.example/ 200 Bikes and repairs',
  ]
    .filter(Boolean)
    .join('\n')
}
