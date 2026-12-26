// The calculations behind the sixth unit of Cloud Computing: who may do what

// ——— A badge instead of a key
export const lives = [15, 30, 60, 240, 720] // minutes
export type Entry = { badge: boolean; life: number; early: boolean; narrow: boolean }
export const day = 24 * 60
export const theft = 10 * 60 + 20 // somebody copies it at 10:20
export const pause = [14 * 60 - 5, 14 * 60 + 15] // the badge desk is closed for 20 minutes
export const found = day // The key turns up in a stranger’s hands. Nobody notices on this day.
export function shift({ badge, life, early, narrow }: Entry) {
  if (!badge)
    return {
      spans: [{ from: 0, to: day }],
      thief: day - theft,
      broken: 0,
      gaps: [] as number[][],
      doors: narrow ? 1 : 6,
      fresh: 0,
    }
  const spans: { from: number; to: number }[] = [],
    gaps: number[][] = [],
    // A new badge comes when the old one has run out, or already at half-time.
    step = early ? life / 2 : life
  let at = 0
  while (at < day) {
    spans.push({ from: at, to: Math.min(day, at + life) })
    let next = at + step
    if (next >= pause[0] && next < pause[1]) next = pause[1]
    if (next > at + life) gaps.push([at + life, next])
    at = next
  }
  const stolen = spans.filter((s) => s.from <= theft).at(-1)!
  return {
    spans,
    thief: stolen.to - theft,
    broken: gaps.reduce((n, [a, b]) => n + b - a, 0),
    gaps,
    doors: narrow ? 1 : 6,
    fresh: spans.length,
  }
}

// ——— How to read a policy
export const asks = [
  { act: 'read', what: 'photos/eva.jpg', want: true },
  { act: 'write', what: 'pages/eva.pdf', want: true },
  { act: 'delete', what: 'photos/eva.jpg', want: false },
  { act: 'read', what: 'photos/private/ida.jpg', want: false },
  { act: 'read', what: 'bills/2026.csv', want: false },
  { act: 'read', what: 'pages/eva.pdf', want: true },
] as const
const like = (rule: string, s: string) =>
  new RegExp('^' + rule.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*') + '$').test(s)
export function parse(line: string) {
  const m = line.trim().match(/^(allow|deny)\s+(\S+)\s+(\S+)$/)
  return m ? { effect: m[1] as 'allow' | 'deny', acts: m[2].split(','), what: m[3] } : null
}
export function judge(lines: readonly string[]) {
  const rules = lines.map(parse),
    rows = asks.map((a) => {
      const hits = rules.flatMap((r, i) =>
          r && r.acts.some((x) => like(x, a.act)) && like(r.what, a.what) ? [i] : [],
        ),
        no = hits.find((i) => rules[i]!.effect === 'deny'),
        yes = hits.find((i) => rules[i]!.effect === 'allow'),
        may = no === undefined && yes !== undefined
      return { ...a, may, by: no ?? yes, right: may === a.want }
    })
  return {
    rows,
    right: rows.filter((r) => r.right).length,
    broken: lines.map((l, i) => (l.trim() && !rules[i] ? i : -1)).filter((i) => i >= 0),
  }
}

// ——— The star that opened everything
export const places = ['Photos', 'Pages', 'Orders', 'Bills', 'Backups', 'Keys'] as const
export const verbs = ['read', 'write', 'delete', 'share'] as const
// [place, verb, days since the last use, uses in a year, what for]
export const uses: readonly [number, number, number, number, string][] = [
  [0, 0, 0, 90000, 'load photos for a book'],
  [1, 1, 0, 30000, 'save finished pages'],
  [2, 0, 0, 30000, 'read the order'],
  [2, 1, 1, 30000, 'write “pages ready”'],
  [3, 0, 71, 4, 'the report for each quarter'],
  [4, 1, 340, 1, 'the archive at the end of the year'],
]
export const all = places.length * verbs.length
export const used = (i: number) => uses.find(([p, v]) => p * verbs.length + v === i)
export const unused = (days: number) =>
  Array.from({ length: all }, (_, i) => i).filter((i) => {
    const u = used(i)
    return !u || u[2] > days
  })
export function trimmed(gone: readonly number[]) {
  const broken = uses.filter(([p, v]) => gone.includes(p * verbs.length + v))
  return {
    left: all - gone.length,
    broken,
    // What would hurt the most in the wrong hands
    sharp: Array.from({ length: all }, (_, i) => i).filter(
      (i) => !gone.includes(i) && (i % 4 >= 2 || i >= 20),
    ).length,
  }
}

// ——— A visitor from another account
export type Trust = 'nobody' | 'counter' | 'everybody'
export const visitors = [
  {
    name: 'Countwell, for Owlbook',
    say: 'does the books, as agreed',
    from: 'counter',
    number: true,
    want: true,
  },
  {
    name: 'Countwell, sent by a crook',
    say: 'a customer typed in Owlbook’s account',
    from: 'counter',
    number: false,
    want: false,
  },
  { name: 'A stranger', say: 'has an account of their own', from: 'other', number: false, want: false },
] as const
export function visit(trust: Trust, sent: boolean, number: boolean) {
  const rows = visitors.map((v) => {
    const here = trust === 'everybody' || (trust === 'counter' && v.from === 'counter'),
      there = v.from === 'counter' ? sent : true,
      knows = !number || v.number,
      why = !there
        ? 'may not leave home'
        : !here
          ? 'isn’t trusted here'
          : !knows
            ? 'doesn’t know the number'
            : 'comes in'
    return { ...v, in: here && there && knows, why }
  })
  return { rows, right: rows.filter((r) => r.in === r.want).length }
}

// ——— The box on the sidewalk
export type Locks = { all: boolean; rule: boolean; own: boolean; door: boolean }
export const files = ['Catalog picture', 'Eva’s photos', 'Backup of the orders'] as const
export function open({ all, rule, own, door }: Locks) {
  // The rule “everybody may read” counts for the bucket that the catalog is in.
  const pub = (i: number) => rule && !all && (own ? i === 0 : true)
  const rows = files.map((name, i) => ({
    name,
    bucket: own && i === 0 ? 'Catalog' : 'Everything',
    direct: pub(i),
    // A door in front serves only the catalog folder.
    door: door && i === 0,
  }))
  return {
    rows,
    shown: rows[0].direct || rows[0].door,
    leaked: rows.filter((r, i) => i && r.direct).length,
  }
}

// ——— Not all eggs in one account
export const eggs = [
  { name: 'Live shop', hue: 'cool' },
  { name: 'Orders', hue: 'cool' },
  { name: 'Playground', hue: 'warm' },
  { name: 'Test data', hue: 'warm' },
  { name: 'Diaries', hue: 'violet' },
  { name: 'Backups', hue: 'good' },
] as const
export const rails = [
  'Nobody may delete diaries',
  'Only cities in Europe',
  'No machines above $500 a month',
] as const
export function blast(at: readonly number[]) {
  const with_ = (i: number) => eggs.map((_, k) => k).filter((k) => at[k] === at[i]),
    play = with_(2),
    shop = with_(0)
  return {
    accounts: new Set(at).size,
    // The key of the playground has been leaked: what else is gone?
    play,
    shop,
    playHurts: play.filter((k) => k !== 2 && k !== 3).length,
    // Someone breaks into the shop. Whoever has diaries and backups elsewhere can find out and start over.
    shopHurts: shop.filter((k) => k === 4 || k === 5).length,
    // Together, diaries and backups can both be wiped by the same person.
    calm: at[4] !== at[5],
  }
}

// ——— Change the lock while people walk through
export type Lock = {
  has: string[]
  uses: string[]
  seen: boolean
  errors: number
  log: { say: string; ok: boolean }[]
}
export const crew = ['Shop', 'Printer', 'Mail', 'Night report'] as const
export const lock = (): Lock => ({
  has: ['old'],
  uses: crew.map(() => 'old'),
  seen: false,
  errors: 0,
  log: [],
})
export function act(s: Lock, what: 'replace' | 'add' | 'remove' | 'look' | number): Lock {
  let t: Lock = { ...s, log: [...s.log] }
  let say = ''
  if (what === 'replace') {
    t.has = ['new']
    say = 'The password is changed, from one second to the next'
  } else if (what === 'add') {
    t.has = [...new Set([...s.has, 'new'])]
    say = 'The database now accepts both passwords'
  } else if (what === 'remove') {
    t.has = s.has.filter((x) => x !== 'old')
    say = 'The old password is deleted'
  } else if (what === 'look') {
    t.seen = true
    const old = crew.filter((_, i) => s.uses[i] === 'old')
    say = old.length
      ? 'The old one was last used by: ' + old.join(', ')
      : 'Nobody has used the old one lately'
  } else {
    t.uses = s.uses.map((u, i) => (i === what ? 'new' : u))
    say = crew[what] + ' has the new password'
  }
  // Each step takes a minute. Whoever has the wrong password hears “no” in that time.
  const out = crew.filter((_, i) => !t.has.includes(t.uses[i]))
  t = { ...t, errors: s.errors + out.length * 60 }
  t.log.push({ say, ok: !out.length })
  if (out.length)
    t.log.push({ say: out.join(', ') + (out.length > 1 ? ' are' : ' is') + ' locked out', ok: false })
  return t
}

// ——— The last day at work
export const ways = [
  { key: 'login', name: 'Main login', say: 'mail, chat, calendar', under: '' },
  { key: 'console', name: 'Cloud console', say: 'through the main login', under: 'login' },
  { key: 'session', name: 'Open session on the phone', say: 'still valid for 12 hours', under: '' },
  { key: 'key', name: 'Key from two years ago', say: 'in a file on the laptop', under: '' },
  { key: 'shared', name: 'Newsletter tool', say: 'one password for everybody', under: '' },
  { key: 'root', name: 'Second factor of the root user', say: 'on a private phone', under: '' },
  { key: 'guest', name: 'Guest at the print shop', say: 'invited by the partner', under: '' },
] as const
export type Way = (typeof ways)[number]['key']
export function leave(done: readonly Way[], moved: boolean) {
  const left = ways.filter((w) => !done.includes(w.key) && !(w.under && done.includes(w.under as Way)))
  return {
    left,
    // Every night, a backup runs with the old key.
    broken: done.includes('key') && !moved,
  }
}
