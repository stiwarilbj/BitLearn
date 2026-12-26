// The calculations behind the fifth unit of Web Applications: strangers at the table

// ——— Signed out mid-sentence
export const limits = [5, 10, 15, 30, 60, 120, 480]
// Ada writes, makes a phone call, writes on and sends. Then the computer stands there for a while.
export const evening = {
  writes: [
    [0, 18],
    [30, 40],
  ] as const,
  send: 40,
  leaves: 45,
  guest: 55,
  words: 1200,
}
export function letter(limit: number, renew: boolean, ask: boolean) {
  const spans: { from: number; to: number }[] = []
  if (renew) {
    // Every key counts as a sign of life.
    const end = evening.writes[0][1] + limit
    if (end >= evening.writes[1][0]) spans.push({ from: 0, to: evening.send + limit })
    else spans.push({ from: 0, to: end })
  } else spans.push({ from: 0, to: limit })
  const out = spans[0].to < evening.send
  // Whoever signs in again starts a new round.
  if (out && ask) spans.push({ from: evening.send, to: evening.send + limit })
  const until = spans.at(-1)!.to
  return {
    spans,
    expired: out,
    lost: out && !ask ? evening.words : 0,
    prompts: +(out && ask),
    stranger: +(until > evening.guest),
    alone: Math.max(0, until - evening.leaves),
  }
}

// ——— Somebody else's form
export const cookies = [
  ['none', 'always'],
  ['lax', 'only when I go there myself'],
  ['strict', 'only from its own pages'],
] as const
export type Cookie = (typeof cookies)[number][0]
export const calls = [
  {
    key: 'own',
    from: 'table.example',
    name: 'You press “Order” on table.example',
    wish: true,
    post: true,
    moves: false,
  },
  {
    key: 'mail',
    from: 'mail.example',
    name: 'You follow the link in Ben’s mail',
    wish: true,
    post: false,
    moves: true,
  },
  {
    key: 'form',
    from: 'kittens.example',
    name: 'The kitten page sends a hidden form',
    wish: false,
    post: true,
    moves: false,
  },
  {
    key: 'image',
    from: 'kittens.example',
    name: 'It loads a “picture” from /order?dish=pie',
    wish: false,
    post: false,
    moves: false,
  },
  {
    key: 'link',
    from: 'kittens.example',
    name: '“More kittens” leads to /order?dish=pie',
    wish: false,
    post: false,
    moves: true,
  },
] as const
export function callers(cookie: Cookie, token: boolean, links: boolean) {
  const list = calls.map((c) => {
    const own = c.key === 'own',
      sent = own || cookie === 'none' || (cookie === 'lax' && c.moves)
    // The form of table.example carries a number that no other page can read.
    const through = c.key === 'mail' ? sent : sent && (c.post ? own || !token : links)
    return { ...c, sent, through, fine: through === c.wish }
  })
  return {
    list,
    orders: list.filter((c) => !c.wish && c.through).length,
    works: list.filter((c) => c.wish && c.through).length,
  }
}

// ——— One comment, four places
export const spots = [
  { key: 'text', name: 'In the text', wrap: (s: string) => `<p>${s}</p>` },
  { key: 'attribute', name: 'In a label', wrap: (s: string) => `<img alt="${s}">` },
  { key: 'link', name: 'As a link', wrap: (s: string) => `<a href="${s}">` },
  { key: 'script', name: 'In a program', wrap: (s: string) => `note = ${s}` },
] as const
export type SpotKey = (typeof spots)[number]['key']
const angle = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const quotes = (s: string) => angle(s).replaceAll('"', '&quot;')
export const packings = [
  { key: 'raw', name: 'as it is', run: (s: string) => s },
  { key: 'angle', name: '< becomes &lt;', run: angle },
  { key: 'quotes', name: 'and " becomes &quot;', run: quotes },
  {
    key: 'address',
    name: 'only http and https',
    run: (s: string) => (/^https?:\/\//i.test(s.trim()) ? quotes(s) : '#'),
  },
  { key: 'json', name: 'as JSON', run: (s: string) => JSON.stringify(s).replaceAll('<', '\\u003c') },
] as const
export type Packing = (typeof packings)[number]['key']
export const comments = [
  'I’m bringing a pie',
  'I <3 soup & "real" bread',
  '<h1>I am the headline now</h1>',
  'https://pie.example/?a=1&b=2',
  'javascript:order(99)',
]
const pack = (how: Packing, s: string) => packings.find((p) => p.key === how)!.run(s)
export const written = (spot: SpotKey, how: Packing, comment: string) => {
  const s = pack(how, comment)
  // In a program, only JSON brings its own quotes along.
  return spots.find((x) => x.key === spot)!.wrap(spot === 'script' && how !== 'json' ? `"${s}"` : s)
}
// good: it stays a text. odd: harmless, but it reads wrong. bad: a part of it isn't text anymore.
export function lands(spot: SpotKey, how: Packing, comment: string): 'good' | 'odd' | 'bad' {
  const s = pack(how, comment)
  if (spot === 'text') {
    if (/<[a-z/!]/i.test(s)) return 'bad'
    return how === 'json' || (how === 'address' && s === '#') ? 'odd' : 'good'
  }
  if (spot === 'attribute') {
    if (s.includes('"')) return 'bad'
    return how === 'address' && s === '#' ? 'odd' : 'good'
  }
  if (spot === 'link') {
    if (s.includes('"') || /^\s*javascript:/i.test(s)) return 'bad'
    return 'good'
  }
  if (how === 'json') return 'good'
  // Only the end tag of a script would end the program early. Other tags are just letters there.
  if (s.includes('"') || /<\/script|<!--/i.test(s)) return 'bad'
  return s !== comment ? 'odd' : 'good'
}
export function harvest(plan: Record<SpotKey, Packing>) {
  const cells = spots.map((x) => comments.map((c) => lands(x.key, plan[x.key], c))),
    all = cells.flat()
  return {
    cells,
    bad: all.filter((c) => c === 'bad').length,
    odd: all.filter((c) => c === 'odd').length,
  }
}

// ——— Guests with a script tag
export const ways = [
  ['script', 'as a script in the page'],
  ['frame', 'in a frame of its own'],
  ['box', 'in a locked frame'],
] as const
export type Way = (typeof ways)[number][0]
export const shields = [
  { key: 'http', name: 'The session cookie is HttpOnly', say: 'programs in the page can’t read it' },
  {
    key: 'policy',
    name: 'The page may only talk to table.example',
    say: 'Content-Security-Policy: connect-src',
  },
  { key: 'run', name: 'The locked frame may run programs', say: 'sandbox="allow-scripts"' },
] as const
export type Shield = (typeof shields)[number]['key']
export const deeds = [
  'Show the map',
  'Read what you type',
  'Take the session along',
  'Rewrite the page',
  'Send what it finds to a stranger',
  'Lead you to another page',
] as const
export function guest(way: Way, on: readonly Shield[]) {
  const script = way === 'script',
    can = [
      way !== 'box' || on.includes('run'),
      script,
      script && !on.includes('http'),
      script,
      script && !on.includes('policy'),
      way !== 'box',
    ]
  return { can, map: +can[0], reach: can.slice(1).filter(Boolean).length }
}

// ——— Nothing is secret in the browser
export const drawers = ['Page', 'Network', 'Storage'] as const
export const goods = [
  {
    name: 'The names of the dishes',
    drawer: 0,
    shows: '<li>Pumpkin soup</li>',
    needed: true,
    leak: false,
    why: '',
  },
  {
    name: 'The button “Delete dinner”, hidden for guests',
    drawer: 0,
    shows: '<button hidden>Delete dinner</button>',
    needed: false,
    leak: true,
    why: 'One word deleted, and the button is there',
  },
  {
    name: 'The price in a hidden field',
    drawer: 0,
    shows: '<input type="hidden" name="price" value="12">',
    needed: false,
    leak: true,
    why: 'Anybody can turn 12 into 1',
  },
  {
    name: 'The phone numbers of all guests',
    drawer: 1,
    shows: '{ "name": "Noor", "phone": "555 0142" }',
    needed: false,
    leak: true,
    why: 'The page doesn’t show them. The answer does',
  },
  {
    name: 'The key for the mail service',
    drawer: 1,
    shows: 'app.js: mailKey = "k-49x…"',
    needed: false,
    leak: true,
    why: 'Whoever has it can send mail in your name',
  },
  {
    name: 'The wish for dark colors',
    drawer: 2,
    shows: 'theme: dark',
    needed: true,
    leak: false,
    why: '',
  },
  {
    name: 'The role: guest or host',
    drawer: 2,
    shows: 'role: guest',
    needed: false,
    leak: true,
    why: 'Change it to “host”, and reload',
  },
] as const
export function xray(server: readonly number[]) {
  const here = goods.map((g, i) => ({ ...g, i })).filter((g) => !server.includes(g.i))
  return {
    here,
    leaks: here.filter((g) => g.leak).length,
    missing: goods.filter((g, i) => g.needed && server.includes(i)).length,
  }
}

// ——— "I've paid," says the browser
export type Trust = 'browser' | 'bank'
export const orders = [
  { name: 'Noor pays and comes back', pays: true, back: true, news: 1, forged: false },
  { name: 'Ben pays, and the battery dies', pays: true, back: false, news: 1, forged: false },
  { name: 'Somebody types /thanks?paid=yes', pays: false, back: true, news: 0, forged: false },
  { name: 'Mina pays, and the bank says so twice', pays: true, back: true, news: 2, forged: false },
  {
    name: 'A stranger writes: “This is the bank. Paid.”',
    pays: false,
    back: false,
    news: 1,
    forged: true,
  },
] as const
export function till(trust: Trust, signed: boolean, once: boolean) {
  const list = orders.map((o) => {
    const letters = o.forged && signed ? 0 : o.news,
      tickets = trust === 'browser' ? +o.back : once ? Math.min(1, letters) : letters,
      want = +o.pays
    return {
      ...o,
      tickets,
      ok: tickets === want,
      say:
        tickets === want
          ? want
            ? 'one ticket'
            : 'nothing, and rightly so'
          : tickets > want
            ? want
              ? 'two tickets for one payment'
              : 'a ticket without a payment'
            : 'paid, and no ticket',
    }
  })
  return { list, wrong: list.filter((o) => !o.ok).length }
}

// ——— A stranger at dinner
export const findings = [
  {
    key: 'total',
    name: 'The server believes the total from the form',
    minutes: 15,
    harm: 30,
    spot: 'Order',
  },
  {
    key: 'comment',
    name: 'Comments are put into the page as HTML',
    minutes: 10,
    harm: 30,
    spot: 'Comments',
  },
  {
    key: 'other',
    name: '/dinners/8 shows other people’s dinners',
    minutes: 15,
    harm: 25,
    spot: 'Address',
  },
  { key: 'map', name: 'The map runs as a script in the page', minutes: 10, harm: 8, spot: 'Map' },
  { key: 'session', name: 'A sign-in lasts for a year', minutes: 5, harm: 5, spot: 'Menu' },
  { key: 'click', name: 'Turn off the right mouse button', minutes: 10, harm: 0, spot: 'Page' },
  { key: 'mess', name: 'Make the program text unreadable', minutes: 20, harm: 0, spot: 'Page' },
  { key: 'rebuild', name: 'Write the whole app anew', minutes: 6000, harm: 98, spot: 'Page' },
] as const
export type Finding = (typeof findings)[number]['key']
export function review(on: readonly Finding[]) {
  const done = findings.filter((f) => on.includes(f.key)),
    all = 98
  return {
    minutes: done.reduce((n, f) => n + f.minutes, 0),
    risk: Math.max(0, all - done.reduce((n, f) => n + f.harm, 0)),
  }
}
