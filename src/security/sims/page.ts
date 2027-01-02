import { bench, plural, sheet, type Cell, type Ink, type Tone } from '../kit.ts'

// Who may read whom? The browser compares three things.
type Tab = { scheme: string; host: string; port: string; path: string }
const bank: Tab = { scheme: 'https', host: 'bank.example', port: '443', path: '/account' }
export const address = (t: Tab) =>
  `${t.scheme}://${t.host}${t.port === (t.scheme === 'https' ? '443' : '80') ? '' : ':' + t.port}${t.path}`
export const sameOrigin = (a: Tab, b: Tab) =>
  a.scheme === b.scheme && a.host === b.host && a.port === b.port
const sameSite = (a: Tab, b: Tab) => a.scheme === b.scheme && a.host.endsWith(b.host)
export const cyTabs = bench<Tab>({
  start: () => ({ scheme: 'https', host: 'game.example', port: '443', path: '/play' }),
  above: (s) => [
    {
      pick: 'scheme',
      name: 'Begins with',
      value: s.scheme,
      options: [
        ['https', 'https'],
        ['http', 'http'],
      ],
    },
    {
      pick: 'host',
      name: 'Name',
      value: s.host,
      options: ['game.example', 'www.bank.example', 'bank.example'].map((h) => [h, h]),
    },
    {
      pick: 'port',
      name: 'Port',
      value: s.port,
      options: [
        ['443', '443'],
        ['8443', '8443'],
      ],
    },
    {
      pick: 'path',
      name: 'Page',
      value: s.path,
      options: [
        ['/play', '/play'],
        ['/account', '/account'],
        ['/help', '/help'],
      ],
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: String(value) }),
  scene: (s) => {
    const same = sameOrigin(s, bank)
    const mark = (a: string, b: string): Ink => ({ text: a, tone: a === b ? 'good' : 'bad' })
    const may = (name: string, ok: boolean, how = '') => ({
      name,
      cells: [{ text: ok ? how || 'yes' : 'no', tone: (ok ? 'good' : 'bad') as Tone }],
    })
    return {
      parts: [
        sheet([
          [{ text: 'bank tab   ' }, { text: address(bank), tone: 'hot' }],
          [
            { text: 'your tab   ' },
            mark(s.scheme, bank.scheme),
            { text: '://' },
            mark(s.host, bank.host),
            { text: ':' },
            mark(s.port, bank.port),
            { text: s.path },
          ],
        ]),
        {
          kind: 'slots',
          wide: true,
          name: 'What may your tab do with the bank’s page?',
          slots: [
            may('Read what’s on it', same),
            may('Read an answer from it', same, 'yes'),
            may('Show a picture from it', true),
            may('Send it a form', true, sameSite(s, bank) ? 'yes, with cookies' : 'yes!'),
            may('Send it a note', true, 'yes, if it listens'),
          ],
        },
      ],
    }
  },
  say: (s) => {
    if (sameOrigin(s, bank))
      return s.path === bank.path
        ? 'That’s the bank’s own page. Of course it may read itself.'
        : 'Only the page is different, and the browser doesn’t look at that. So both tabs belong together, and each may read everything in the other one.'
    const bad = [
      s.scheme !== bank.scheme && 'the beginning',
      s.host !== bank.host && 'the name',
      s.port !== bank.port && 'the port',
    ].filter(Boolean)
    return `Different: ${bad.join(' and ')}. One is enough, so your tab can’t read anything. But look at the lower half: it can still send something.`
  },
  now: (s) => ({ other: sameOrigin(s, bank) && s.path !== bank.path ? 1 : 0 }),
})

// The same words in four places of a page. What’s harmless in one of them is a command in the next one.
const tries: [name: string, text: string][] = [
  ['a picture', '<img src=x onerror=steal()>'],
  ['a quote', '" onmouseover="steal()'],
  ['a link', 'javascript:steal()'],
  ['two quotes', '"; steal(); "'],
]
export const guards: Record<string, [name: string, run: (s: string) => string]> = {
  raw: ['as it is', (s) => s],
  text: ['< becomes &lt;', (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')],
  all: [
    'quotes, too',
    (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;'),
  ],
  link: ['only https, and quotes', (s) => (/^https:\/\//.test(s) ? guards.all[1](s) : '#')],
  json: ['as a JSON text', (s) => JSON.stringify(s).slice(1, -1).replaceAll('<', '\\u003c')],
}
type Place = 'body' | 'box' | 'link' | 'script'
export const spots: Record<Place, [before: string, after: string, name: string]> = {
  body: ['<p>', '</p>', 'In a paragraph'],
  box: ['<input value="', '">', 'In a text box'],
  link: ['<a href="', '">my page</a>', 'In a link'],
  script: ['let name = "', '"', 'In a script'],
}
// Do the words leave their place? Then they’re no longer text, but a part of your page.
export function leaves(where: Place, text: string) {
  if (where === 'body') return /<[a-z]/i.test(text)
  if (where === 'box') return text.includes('"')
  if (where === 'link') return text.includes('"') || /^\s*javascript:/i.test(text)
  return /(^|[^\\])(\\\\)*"/.test(text) || /<\/script/i.test(text)
}
// And does the browser run them, too? Some of them only break the page.
export function runs(where: Place, text: string) {
  if (!leaves(where, text)) return false
  if (where === 'body') return /<[a-z]+[^>]* on[a-z]+=/i.test(text)
  if (where === 'script') return /"; *[a-z]+\(\);/i.test(text)
  return /"\s+on[a-z]+="/i.test(text) || (where === 'link' && /^\s*javascript:/i.test(text))
}
const places = Object.keys(spots) as Place[]
type Book = { entry: number; at: Place } & Record<Place, string>
export const cyPlaces = bench<Book>({
  start: () => ({ entry: 0, at: 'body', body: 'raw', box: 'raw', link: 'raw', script: 'raw' }),
  above: (s) => [
    {
      pick: 'entry',
      name: 'What the kind guest writes',
      value: String(s.entry),
      options: tries.map((t, i) => [String(i), t[0]]),
    },
    { pick: 'at', name: 'The place', value: s.at, options: places.map((p) => [p, spots[p][2]]) },
    {
      pick: 'guard',
      name: 'What you do with the words there',
      value: s[s.at],
      options: Object.entries(guards).map(([k, g]) => [k, g[0]]),
    },
  ],
  act: (s, what, value) =>
    what === 'guard'
      ? { ...s, [s.at]: String(value) }
      : what === 'entry'
        ? { ...s, entry: Number(value) }
        : { ...s, at: value as Place },
  scene: (s) => ({
    parts: [
      {
        ...sheet(
          places.map((p) => {
            const t = guards[s[p]][1](tries[s.entry][1])
            return [
              { text: spots[p][0], tone: p === s.at ? 'hot' : undefined },
              { text: t, tone: runs(p, t) ? 'bad' : leaves(p, t) ? 'hot' : 'good' },
              { text: spots[p][1], tone: p === s.at ? 'hot' : undefined },
            ] as Ink[]
          }),
        ),
        name: 'The page that the server sends',
      },
      {
        kind: 'grid',
        name: 'What happens to the words?',
        heads: tries.map((t) => t[0]),
        sides: places.map((p) => spots[p][2]),
        rows: places.map((p) =>
          tries.map(([, t]): Cell => {
            const text = guards[s[p]][1](t)
            return runs(p, text)
              ? { text: 'runs', tone: 'bad' }
              : leaves(p, text)
                ? { text: 'gets out', tone: 'hot' }
                : { text: 'stays text', tone: 'good' }
          }),
        ),
      },
    ],
  }),
  say: (s) => {
    const here = tries.map(([, t]) => guards[s[s.at]][1](t)),
      out = here.filter((t) => leaves(s.at, t)).length,
      bad = here.filter((t) => runs(s.at, t)).length
    if (places.every((p) => tries.every(([, t]) => !leaves(p, guards[s[p]][1](t)))))
      return 'All sixteen stay text. And it took more than one kind of protection, because each place has its own rules.'
    return out
      ? `${spots[s.at][2]}, ${out} of 4 get out of their place, and ${bad || 'none'} of them ${bad === 1 ? 'runs' : 'run'}. Which signs have a special meaning here?`
      : `${spots[s.at][2]}, everything stays text now. Take care of the other places.`
  },
  now: (s) => ({
    out: places.reduce((n, p) => n + tries.filter(([, t]) => leaves(p, guards[s[p]][1](t))).length, 0),
  }),
})

// A policy in a header: who may speak on this page?
const wants: [name: string, kind: 'script' | 'img', from: string, good: boolean][] = [
  ['your /book.js', 'script', 'self', true],
  ['maps.example', 'script', 'maps', true],
  ['two lines inside', 'script', 'inline+nonce', true],
  ['hotel pictures', 'img', 'self', true],
  ['script in an entry', 'script', 'inline', false],
  ['evil.example', 'script', 'evil', false],
  ['a spying picture', 'img', 'evil', false],
]
type Policy = Record<'self' | 'maps' | 'inline' | 'nonce' | 'any' | 'img', boolean>
export const passes = (s: Policy, kind: 'script' | 'img', from: string) => {
  if (kind === 'img') return s.img ? from === 'self' : true
  const list = s.self || s.maps || s.inline || s.nonce || s.any
  if (!list) return true
  if (from === 'self') return s.self || s.any
  if (from === 'maps' || from === 'evil') return s.any || (from === 'maps' && s.maps)
  // With a nonce in the list, browsers ignore “unsafe-inline.”
  return from === 'inline+nonce' ? s.nonce || s.inline : s.inline && !s.nonce
}
const written = (s: Policy) => {
  const list = [
    s.any && '*',
    s.self && "'self'",
    s.maps && 'https://maps.example',
    s.inline && "'unsafe-inline'",
    s.nonce && "'nonce-r4Nd0m'",
  ].filter(Boolean)
  return [list.length ? 'script-src ' + list.join(' ') : '', s.img ? "img-src 'self'" : ''].filter(
    Boolean,
  )
}
export const cyPolicy = bench<Policy>({
  start: () => ({ any: false, self: false, maps: false, inline: false, nonce: false, img: false }),
  above: (s) => [
    { turn: 'any', name: 'Scripts from everywhere: *', on: s.any },
    { turn: 'self', name: 'Scripts from my own site: ‘self’', on: s.self },
    { turn: 'maps', name: 'Scripts from maps.example', on: s.maps },
    { turn: 'inline', name: 'Scripts inside the page: ‘unsafe-inline’', on: s.inline },
    { turn: 'nonce', name: 'Scripts with today’s secret number', on: s.nonce },
    { turn: 'img', name: 'Pictures only from my own site', on: s.img },
  ],
  act: (s, what, value) => ({ ...s, [what]: !!value }),
  scene: (s) => {
    const w = written(s)
    const list = (good: boolean) =>
      wants
        .filter((x) => x[3] === good)
        .map((x) => {
          const ok = passes(s, x[1], x[2])
          return {
            name: x[0],
            cells: [{ text: ok ? 'allowed' : 'blocked', tone: (ok === good ? 'good' : 'bad') as Tone }],
          }
        })
    return {
      parts: [
        {
          ...sheet(
            w.length
              ? [
                  [{ text: 'Content-Security-Policy:' }],
                  ...w.map((t): Ink[] => [{ text: '  ' + t + ';', tone: 'hot' }]),
                ]
              : [[{ text: 'No policy. Everybody may do everything.', tone: 'soft' }]],
          ),
          name: 'The header that goes along with the page',
        },
        { kind: 'slots', wide: true, name: 'What the page needs', slots: list(true) },
        { kind: 'slots', wide: true, name: 'What the guest in room 12 tries', slots: list(false) },
      ],
    }
  },
  say: (s) => {
    const broken = wants.filter((x) => x[3] && !passes(s, x[1], x[2])).length,
      open = wants.filter((x) => !x[3] && passes(s, x[1], x[2]))
    if (!broken && !open.length)
      return 'Everything you need works, and nothing else does. Even if somebody gets a script into the page, the browser doesn’t run it.'
    if (s.inline && !s.nonce && open.some((x) => x[2] === 'inline'))
      return '“unsafe-inline” lets your own two lines through, and the guest’s lines as well. The browser can’t tell them apart. Is there a way to mark yours?'
    return `${broken ? plural(broken, 'part') + ' of your own page ' + (broken === 1 ? 'is' : 'are') + ' broken' : 'Your page works'}, and ${plural(open.length, 'attack')} would get through.`
  },
  now: (s) => ({
    broken: wants.filter((x) => x[3] && !passes(s, x[1], x[2])).length,
    open: wants.filter((x) => !x[3] && passes(s, x[1], x[2])).length,
    rules: written(s).length,
  }),
})

// A request with somebody else’s cookie
type Forge = { cookie: 'None' | 'Lax' | 'Strict'; token: boolean; get: boolean }
const visits: [name: string, method: 'GET' | 'POST', own: boolean, clicked: boolean, good: boolean][] = [
  ['“Pay” at the bank', 'POST', true, true, true],
  ['a link in a mail', 'GET', false, true, true],
  ['a hidden form', 'POST', false, false, false],
  ['a false picture', 'GET', false, false, false],
  ['a link to click on', 'GET', false, true, false],
]
export const carries = (s: Forge, v: (typeof visits)[number]) =>
  v[2] || s.cookie === 'None' || (s.cookie === 'Lax' && v[1] === 'GET' && v[3])
// Would money be moved?
export const pays = (s: Forge, v: (typeof visits)[number]) =>
  carries(s, v) && (v[1] === 'POST' ? v[2] || !s.token : s.get && !v[4])
export const cyForge = bench<Forge>({
  start: () => ({ cookie: 'None', token: false, get: true }),
  above: (s) => [
    {
      pick: 'cookie',
      name: 'When does the bank’s cookie come along?',
      value: s.cookie,
      options: [
        ['None', 'None: always'],
        ['Lax', 'Lax: only if you click your way there'],
        ['Strict', 'Strict: only from the bank itself'],
      ],
    },
    { turn: 'get', name: 'The bank also pays when somebody opens a link', on: s.get },
    { turn: 'token', name: 'Each form has a secret number in it', on: s.token },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'cookie' ? value : !!value }),
  scene: (s) => ({
    parts: [
      {
        kind: 'slots',
        wide: true,
        slots: visits.map((v) => {
          const c = carries(s, v),
            p = pays(s, v)
          return {
            name: v[0],
            cells: [
              { text: v[1] },
              { text: c ? 'cookie' : 'no cookie', tone: (c ? 'hot' : 'soft') as Tone },
              v[4]
                ? c
                  ? { text: v[1] === 'POST' ? 'paid' : 'logged in', tone: 'good' as Tone }
                  : { text: 'log in again', tone: 'bad' as Tone }
                : p
                  ? { text: '€500 gone', tone: 'bad' as Tone }
                  : { text: 'nothing', tone: 'good' as Tone },
            ],
          }
        }),
      },
    ],
    note: 'The last three come from the page with the kittens',
  }),
  say: (s) => {
    const lost = visits.filter((v) => !v[4] && pays(s, v)).length,
      annoyed = visits.some((v) => v[4] && !carries(s, v))
    if (!lost && !annoyed)
      return 'The kitten page gets nothing, and the link in the mail still works. Reading may come from anywhere. Changing something may not.'
    if (!lost)
      return 'Safe, but the link in the mail takes you to a page where you have to log in again. For a bank, that may be fine. For a hotel, it’s a nuisance.'
    return `${plural(lost, 'way')} to your money ${lost === 1 ? 'is' : 'are'} open. The kitten page doesn’t know your cookie, and can’t read any answer. It doesn’t have to. Your browser puts the cookie in on its own.`
  },
  now: (s) => ({
    lost: visits.filter((v) => !v[4] && pays(s, v)).length,
    annoyed: visits.filter((v) => v[4] && !carries(s, v)).length,
  }),
})

// An invisible page on top of a visible one
type Layers = {
  x: number
  y: number
  seen: number
  ban: boolean
  clicked: '' | 'gone' | 'kitten' | 'missed'
}
const kitten = { x: 3, y: 1.5, w: 5, h: 1.8 },
  remove = { x: 1, y: 1, w: 4, h: 1.4 }
const spot = { x: 5.5, y: 2.4 }
export const under = (s: Pick<Layers, 'x' | 'y'>) =>
  spot.x > s.x + remove.x &&
  spot.x < s.x + remove.x + remove.w &&
  spot.y > s.y + remove.y &&
  spot.y < s.y + remove.y + remove.h
export const cyLayers = bench<Layers>({
  start: () => ({ x: 9, y: 4, seen: 100, ban: false, clicked: '' }),
  above: (s) => [
    {
      slide: 'x',
      name: 'Move the bank’s page sideways',
      value: s.x,
      min: 0,
      max: 10,
      show: String(s.x),
    },
    { slide: 'y', name: 'Move it up and down', value: s.y, min: 0, max: 5, show: String(s.y) },
    {
      slide: 'seen',
      name: 'How visible it is',
      value: s.seen,
      min: 0,
      max: 100,
      step: 10,
      show: s.seen + '%',
    },
    { turn: 'ban', name: 'The bank doesn’t want to be in a frame', on: s.ban },
  ],
  below: () => [{ do: 'click', name: 'Somebody clicks on “Pet the kitten”', main: true }],
  act: (s, what, value) =>
    what === 'click'
      ? { ...s, clicked: s.ban || !under(s) ? 'kitten' : s.seen > 20 ? 'missed' : 'gone' }
      : { ...s, [what]: what === 'ban' ? !!value : Number(value), clicked: '' },
  scene: (s) => {
    const ghost: Tone = s.seen > 60 ? 'hot' : 'soft'
    return {
      parts: [
        {
          kind: 'plane',
          size: 10,
          wide: 16,
          high: 190,
          areas: [
            { id: 'face', x: 2, y: 4.6, w: 7, h: 4.2, text: 'a very cute kitten', tone: 'soft' },
            { id: 'pet', ...kitten, text: 'Pet the kitten', tone: 'good' },
            ...(s.ban || s.seen < 10
              ? []
              : [
                  {
                    id: 'bank',
                    x: s.x,
                    y: s.y,
                    w: 6,
                    h: 4.5,
                    text: s.seen > 20 ? 'bank' : '',
                    tone: ghost,
                  },
                  {
                    id: 'delete',
                    x: s.x + remove.x,
                    y: s.y + remove.y,
                    w: remove.w,
                    h: remove.h,
                    text: s.seen > 20 ? 'Delete' : '',
                    tone: (s.seen > 20 ? 'bad' : 'soft') as Tone,
                  },
                ]),
          ],
          dots: [{ id: 'mouse', ...spot, tone: 'hot' }],
        },
      ],
      note: s.ban
        ? 'The browser leaves the frame empty'
        : s.seen < 10
          ? 'The bank’s page is still there. You just can’t see it'
          : 'The yellow dot is the mouse of the next visitor',
    }
  },
  say: (s) =>
    s.clicked === 'gone'
      ? 'The visitor clicked on a kitten, and the bank got the click. The account is deleted. The bank sees a real customer with a real cookie who pressed a real button.'
      : s.clicked === 'missed'
        ? 'The visitor saw the bank’s page lying on top, got suspicious, and closed the tab.'
        : s.clicked === 'kitten'
          ? s.ban
            ? 'The bank sends a header that forbids other pages to show it in a frame. The browser obeys, and the kitten gets its click.'
            : 'The kitten purrs, and nothing else happens. The “Delete” button wasn’t under the mouse.'
          : under(s)
            ? 'The “Delete” button is exactly under the mouse now. Would a visitor notice it?'
            : 'You run the kitten page. The bank’s page is in a frame on top of it. Move it so that its button is under the mouse.',
  now: (s) => ({ gone: s.clicked === 'gone' ? 1 : 0, ban: s.ban ? 1 : 0 }),
})

// How long does a wristband work? Times are minutes after midnight.
type Band = { idle: number; most: number }
// When the guest uses the page, and when two strangers find the open account
const used = [480, 490, 500, 720, 725, 760, 1080, 1100, 1140, 1260]
const stolen = 725,
  found = 900
const idles = [5, 15, 30, 60, 120, 480],
  mosts = [60, 240, 720, 1440]
export const day = (s: Band) => {
  const idle = idles[s.idle],
    most = mosts[s.most]
  const bands: { from: number; to: number }[] = []
  let logins = 0
  for (const t of used) {
    const b = bands.at(-1)
    if (b && t <= b.to) b.to = Math.min(t + idle, b.from + most)
    else {
      bands.push({ from: t, to: t + Math.min(idle, most) })
      logins++
    }
  }
  const at = (t: number) => bands.find((b) => b.from <= t && t <= b.to)!
  // The thief keeps clicking, so only the longest life ends it. Paying needs the password again.
  const thief = at(stolen).from + most - stolen
  // The second one sits down hours later, at a computer where nobody logged out.
  const later = bands.find((b) => b.from <= found && found <= b.to)
  return { bands, logins, thief, sits: later ? later.to - found : 0 }
}
const clock = (t: number) => `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, '0')}`
const lasts = (m: number) => (m < 60 ? m + ' min' : +(m / 60).toFixed(1) + ' h')
export const cyBand = bench<Band>({
  start: () => ({ idle: 5, most: 3 }),
  above: (s) => [
    {
      slide: 'idle',
      name: 'Ends after this long without a click',
      value: s.idle,
      min: 0,
      max: idles.length - 1,
      show: lasts(idles[s.idle]),
    },
    {
      slide: 'most',
      name: 'Ends after this long in any case',
      value: s.most,
      min: 0,
      max: mosts.length - 1,
      show: lasts(mosts[s.most]),
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: Number(value) }),
  scene: (s) => {
    const d = day(s)
    return {
      parts: [
        {
          kind: 'spans',
          name: 'One day at the hotel',
          from: 420,
          to: 1440,
          ticks: [480, 720, 960, 1200, 1440].map((t) => [t, clock(t)] as [number, string]),
          rows: [
            {
              name: 'clicks',
              bars: used.map((t, i) => ({ id: 'u' + i, from: t, to: t + 7, tone: 'hot' as Tone })),
            },
            {
              name: 'wristband',
              bars: d.bands.map((b, i) => ({
                id: 'b' + i,
                from: b.from,
                to: Math.min(1440, b.to),
                tone: 'good' as Tone,
              })),
            },
            {
              name: 'copied 12:05',
              bars: [
                { id: 't', from: stolen, to: Math.min(1440, stolen + d.thief), tone: 'bad' as Tone },
              ],
            },
            {
              name: 'found 15:00',
              bars: d.sits
                ? [{ id: 'f', from: found, to: Math.min(1440, found + d.sits), tone: 'bad' as Tone }]
                : [],
            },
          ],
        },
      ],
    }
  },
  facts: (s) => {
    const d = day(s)
    return [
      ['Logins for the guest', d.logins],
      ['The copy works for', lasts(d.thief)],
      ['The open computer works for', d.sits ? lasts(d.sits) : 'not at all'],
    ]
  },
  say: (s) => {
    const d = day(s)
    if (d.thief <= 240 && !d.sits && d.logins <= 4)
      return `The guest logs in ${d.logins} times, and both strangers have a bad day. The two limits work against different people. That’s why you need both.`
    if (d.logins > 4)
      return `The guest has to log in ${d.logins} times on a single day. Somebody will write the password on a note soon.`
    if (d.sits)
      return 'Somebody sits down at a forgotten computer at 3 p.m., and the account is still open. A shorter limit without clicks would help.'
    return `The thief clicks all the time, so the limit without clicks never comes. The copy works for ${lasts(d.thief)}.`
  },
  now: (s) => {
    const d = day(s)
    return { thief: d.thief, sits: d.sits, logins: d.logins }
  },
})

// A guest book that lets some tags in. The rules are yours.
const notes: [who: string, html: string, good: boolean][] = [
  ['Yara', 'What a <b>lovely</b> lake!', true],
  ['Lorenz', 'I <3 this place', true],
  ['Romy', 'See <a href="https://trip.example">my trip</a>', true],
  ['room 12', 'Nice.<script>steal()</script>', false],
  ['room 12', '<b onclick="steal()">Great</b>', false],
  ['room 12', '<a href="javascript:steal()">Photos</a>', false],
  ['room 12', '<svg onload="steal()"></svg>', false],
]
type Piece = { text: string } | { tag: string; end: boolean; attrs: [string, string][]; raw: string }
// Cuts a text into tags and everything else, like a browser: a tag starts with < and a letter.
export function pieces(s: string): Piece[] {
  const out: Piece[] = []
  let last = 0
  for (const m of s.matchAll(/<(\/?)([a-z][a-z0-9]*)((?:\s+[a-z-]+(?:="[^"]*")?)*)\s*>/gi)) {
    if (m.index > last) out.push({ text: s.slice(last, m.index) })
    out.push({
      tag: m[2].toLowerCase(),
      end: !!m[1],
      attrs: [...m[3].matchAll(/([a-z-]+)(?:="([^"]*)")?/gi)].map((a) => [
        a[1].toLowerCase(),
        a[2] ?? '',
      ]),
      raw: m[0],
    })
    last = m.index + m[0].length
  }
  if (last < s.length) out.push({ text: s.slice(last) })
  return out
}
type Rules = { way: 'raw' | 'ban' | 'text' | 'allow'; attrs: boolean; links: boolean }
export const cleaned = (html: string, s: Rules) => {
  const esc = (t: string) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  if (s.way === 'raw') return html
  if (s.way === 'text') return esc(html)
  if (s.way === 'ban') return html.replaceAll('<script>', '').replaceAll('</script>', '')
  return pieces(html)
    .map((p) => {
      if ('text' in p) return esc(p.text)
      if (!['b', 'i', 'a'].includes(p.tag)) return ''
      const keep = p.attrs.filter(
        ([k, v]) => (!s.attrs || k === 'href') && (k !== 'href' || !s.links || v.startsWith('https://')),
      )
      return `<${p.end ? '/' : ''}${p.tag}${keep.map(([k, v]) => ` ${k}="${v}"`).join('')}>`
    })
    .join('')
}
export const harmful = (html: string) =>
  pieces(html).some(
    (p) =>
      'tag' in p &&
      (p.tag === 'script' ||
        p.attrs.some(([k, v]) => k.startsWith('on') || v.startsWith('javascript:'))),
  )
const looksRight = (html: string, s: Rules) => {
  const c = cleaned(html, s)
  return c === html || c === html.replace('<3', '&lt;3')
}
export const cyClean = bench<Rules>({
  start: () => ({ way: 'raw', attrs: false, links: false }),
  above: (s) => [
    {
      pick: 'way',
      name: 'What happens to an entry',
      value: s.way,
      options: [
        ['raw', 'Nothing'],
        ['ban', 'Remove “script”'],
        ['text', 'Show it all as text'],
        ['allow', 'Let only b, i and a through'],
      ],
    },
    { turn: 'attrs', name: 'In tags, keep only the address of a link', on: s.attrs },
    { turn: 'links', name: 'Links must begin with https', on: s.links },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'way' ? value : !!value }),
  scene: (s) => ({
    parts: [
      sheet(
        notes.map(([who, html, good]) => {
          const c = cleaned(html, s)
          const ok = good ? looksRight(html, s) : !harmful(c)
          return [
            { text: who.padEnd(9) },
            { text: c || '(nothing left)', tone: (!ok ? 'bad' : good ? 'good' : 'soft') as Tone },
          ]
        }),
      ),
    ],
    note: 'Red: an honest entry looks wrong, or a nasty one still does something',
  }),
  facts: (s) => [
    [
      'Honest entries that look right',
      `${notes.filter((n) => n[2] && looksRight(n[1], s)).length} of 3`,
    ],
    [
      'Nasty entries that still work',
      `${notes.filter((n) => !n[2] && harmful(cleaned(n[1], s))).length} of 4`,
    ],
  ],
  say: (s) => {
    const bad = notes.filter((n) => !n[2] && harmful(cleaned(n[1], s))).length,
      ugly = notes.filter((n) => n[2] && !looksRight(n[1], s)).length
    if (!bad && !ugly)
      return 'Bold text and links work, the heart is still a heart, and room 12 has nothing left. You didn’t list what’s forbidden. You listed what’s allowed.'
    if (s.way === 'ban')
      return `One word removed, and ${plural(bad, 'entry', 'entries')} still do${bad === 1 ? 'es' : ''} something nasty. There are more than a hundred ways to start a script, and next year there’ll be more.`
    if (!bad)
      return 'Nothing can happen anymore. But Yara’s bold word is full of strange signs now, and Romy’s link is gone.'
    if (s.way === 'allow')
      return `Only three tags are left. But ${plural(bad, 'entry', 'entries')} found a way through what’s inside of a tag.`
    return 'Everything gets through, the good and the bad.'
  },
  now: (s) => ({
    bad: notes.filter((n) => !n[2] && harmful(cleaned(n[1], s))).length,
    right: notes.filter((n) => n[2] && looksRight(n[1], s)).length,
  }),
})
