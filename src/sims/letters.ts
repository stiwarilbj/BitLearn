// Models for “Speaking HTTP”. The views are in Letters.tsx.
export const phrases: Record<number, string> = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  301: 'Moved Permanently',
  304: 'Not Modified',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  411: 'Length Required',
  422: 'Unprocessable Content',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  503: 'Service Unavailable',
}
const bytes = (s: string) => new TextEncoder().encode(s).length

// ——— A letter in plain text
export type Reply = { status: number; heads: string[]; title: string; text: string; body: string }
type Room = { en: [string, string]; es: [string, string] }
const houses: Record<string, Record<string, Room>> = {
  'shop.example': {
    '/': {
      en: ['Good evening', 'We sell lamps. Look around.'],
      es: ['Buenas noches', 'Vendemos lámparas. Pase y mire.'],
    },
    '/lamps': {
      en: ['All lamps', 'Moon lamp, desk lamp, reading lamp.'],
      es: ['Todas las lámparas', 'Lámpara luna, de escritorio y de lectura.'],
    },
  },
  'tea.example': {
    '/': {
      en: ['The kettle is on', 'Tea from nine countries.'],
      es: ['El agua ya hierve', 'Té de nueve países.'],
    },
  },
}
export function answer(letter: string): Reply | { wait: string } {
  const text = letter.replaceAll('\r', ''),
    cut = text.indexOf('\n\n')
  if (cut < 0)
    return { wait: 'An empty line ends the request. Until it comes, the server keeps listening.' }
  const [first, ...rest] = text.slice(0, cut).split('\n'),
    sent = text.slice(cut + 2)
  const say = (status: number, title: string, words: string, extra: string[] = []): Reply => {
    const body = `<h1>${title}</h1>\n<p>${words}</p>`
    return {
      status,
      title,
      text: words,
      body,
      heads: ['Content-Type: text/html; charset=utf-8', `Content-Length: ${bytes(body)}`, ...extra],
    }
  }
  const line = /^(\S+) (\S+) HTTP\/1\.[01]$/.exec(first)
  if (!line) return say(400, 'Pardon?', 'The first line should be a verb, a path and HTTP/1.1.')
  const [, verb, path] = line
  const heads = new Map<string, string>()
  for (const l of rest) {
    const at = l.indexOf(':')
    if (at < 1) return say(400, 'Pardon?', `“${l}” isn’t a name with a colon.`)
    heads.set(l.slice(0, at).toLowerCase(), l.slice(at + 1).trim())
  }
  const host = heads.get('host')
  if (!host) return say(400, 'Which house?', 'Several sites live here. Say which one with a Host line.')
  const house = houses[host]
  if (!house) return say(404, 'Not here', `Nobody called ${host} lives on this machine.`)
  if (!['GET', 'HEAD', 'POST', 'OPTIONS'].includes(verb))
    return say(405, 'Not like that', `“${verb}” isn’t a verb this page understands.`, [
      'Allow: GET, HEAD, POST',
    ])
  if (verb === 'OPTIONS')
    return { status: 204, heads: ['Allow: GET, HEAD, POST'], title: '', text: '', body: '' }
  if (verb === 'POST') {
    const size = heads.get('content-length')
    if (size === undefined)
      return say(411, 'How long is it?', 'A letter with contents needs a Content-Length.')
    const missing = +size - bytes(sent)
    if (missing > 0)
      return { wait: `You announced ${size} bytes. The server is waiting for ${missing} more.` }
    return say(201, 'Thank you', `We got your ${size} bytes: “${sent.slice(0, +size)}”`)
  }
  const room = house[path.split('?')[0]],
    es = /^es\b/.test(heads.get('accept-language') ?? '')
  if (!room) return say(404, 'Nothing here', `There’s no page called ${path}.`)
  const page = say(200, ...room[es ? 'es' : 'en'], [`Content-Language: ${es ? 'es' : 'en'}`])
  return verb === 'HEAD' ? { ...page, body: '', title: '', text: '' } : page
}

// ——— Verbs with a promise
export type Verb = 'GET' | 'POST' | 'PUT' | 'DELETE'
export type Row = { who: 'you' | 'again' | 'crawler'; line: string; note: string; bad?: boolean }
export type Album = {
  photos: boolean[]
  wanted: boolean[]
  likes: number
  mine: boolean
  crawls: number
  repeats: number
  last?: 'like' | 'drop'
  log: Row[]
}
export const album = (): Album => ({
  photos: Array(6).fill(true) as boolean[],
  wanted: Array(6).fill(true) as boolean[],
  likes: 3,
  mine: false,
  crawls: 0,
  repeats: 0,
  log: [],
})
const likeLine = (v: Verb) => (v === 'PUT' ? 'PUT /likes/you' : `${v} /like`)
const dropLine = (v: Verb, n: number) => (v === 'DELETE' ? `DELETE /photos/${n}` : `${v} /delete/${n}`)
export function use(a: Album, what: 'like' | 'drop' | 'again' | 'crawl', like: Verb, drop: Verb): Album {
  const b: Album = { ...a, photos: [...a.photos], wanted: [...a.wanted], log: [...a.log] }
  const note = (who: Row['who'], line: string, text: string, bad = false) =>
    b.log.push({ who, line, note: text, bad })
  if (what === 'like') {
    if (!b.mine || like !== 'PUT') b.likes++
    note('you', likeLine(like), 'liked')
    b.mine = true
    b.last = 'like'
  } else if (what === 'drop') {
    const n = b.photos.lastIndexOf(true)
    if (n < 0) return a
    b.photos[n] = b.wanted[n] = false
    note('you', dropLine(drop, n + 1), 'deleted, as you wanted')
    b.last = 'drop'
  } else if (what === 'again' && b.last) {
    b.repeats++
    if (b.last === 'like') {
      if (like !== 'PUT') b.likes++
      note(
        'again',
        likeLine(like),
        like === 'PUT' ? 'already so, nothing changes' : 'liked once more',
        like !== 'PUT',
      )
    } else {
      const n = b.wanted.lastIndexOf(false) < 0 ? 0 : b.wanted.indexOf(false)
      note('again', dropLine(drop, n + 1), 'already gone, nothing changes')
    }
  } else if (what === 'crawl') {
    b.crawls++
    note('crawler', 'GET /', 'reads the page and follows its links')
    if (like === 'GET') {
      b.likes++
      note('crawler', likeLine('GET'), 'liked, by a machine', true)
    }
    if (drop === 'GET')
      b.photos.forEach((here, i) => {
        if (!here) return
        b.photos[i] = false
        note('crawler', dropLine('GET', i + 1), 'deleted!', true)
      })
  }
  return b
}
export const harm = (a: Album) => ({
  lost: a.wanted.filter((w, i) => w && !a.photos[i]).length,
  extra: a.likes - 3 - +a.mine,
})

// ——— Three digits
export type Scene = {
  path: '/lamps' | '/old-lamps' | '/lamb' | '/orders' | '/staff'
  send: 'read' | 'form' | 'broken'
  known: boolean
  copy: boolean
  often: boolean
  shop: 'fine' | 'bug' | 'full'
}
export function decide(s: Scene) {
  if (s.shop === 'full') return 503
  if (s.often) return 429
  if (s.path === '/old-lamps') return 301
  if (s.path === '/lamb') return 404
  if ((s.path === '/orders' || s.path === '/staff') && !s.known) return 401
  if (s.path === '/staff') return 403
  if (s.send === 'broken') return 400
  if (s.shop === 'bug') return 500
  if (s.send === 'form') return 201
  return s.copy ? 304 : 200
}
// What it means, and what a browser, a program and a search engine do about it
export const meaning: Record<number, [string, string, string, string]> = {
  200: ['Here you are.', 'shows the page', 'is done', 'adds the page'],
  201: ['Saved, and here’s where.', 'shows a thank-you', 'is done', 'never sends forms'],
  301: [
    'It lives over there now.',
    'goes to the new address',
    'follows, or complains',
    'lists the new address',
  ],
  304: ['Your copy is still good.', 'takes it from its own shelf', 'uses its copy', 'keeps what it has'],
  400: ['I can’t make sense of this.', 'shows the error', 'stops, it won’t get better', 'skips it'],
  401: ['Who are you?', 'asks you to log in', 'logs in and tries again', 'skips it'],
  403: ['I know you. No.', 'shows the error', 'stops, it won’t get better', 'skips it'],
  404: [
    'There’s nothing by that name.',
    'shows the error',
    'stops, it won’t get better',
    'forgets the page',
  ],
  429: ['Not so fast!', 'shows the error', 'waits as told, then tries again', 'slows down'],
  500: ['I broke. My mistake.', 'shows the error', 'tries again, but not for long', 'comes back later'],
  503: ['Too busy right now.', 'shows the error', 'waits as told, then tries again', 'comes back later'],
}

// ——— The small print
export type Wish = {
  lang: 'en' | 'es' | 'fr'
  zip: 'none' | 'gzip' | 'br'
  pic: 'jpeg' | 'webp' | 'avif'
  type: 'text/html' | 'text/plain' | 'application/zip'
  save: boolean
}
const textKb = { none: 84, gzip: 21, br: 17 },
  picKb = { jpeg: 140, webp: 92, avif: 58 }
export function agree(w: Wish) {
  // The shop has no French page, so it falls back to English and says so.
  const lang: 'en' | 'es' = w.lang === 'es' ? 'es' : 'en'
  const kb = textKb[w.zip] + picKb[w.pic]
  const shown =
    w.save || w.type === 'application/zip' ? 'saved' : w.type === 'text/plain' ? 'code' : 'page'
  return {
    lang,
    kb,
    shown,
    ask: [
      `Accept-Language: ${w.lang}`,
      `Accept-Encoding: ${w.zip === 'none' ? 'identity' : w.zip}`,
      `Accept: ${w.pic === 'jpeg' ? '*/*' : `image/${w.pic}, */*`}`,
    ],
    back: [
      `Content-Language: ${lang}`,
      w.zip === 'none' ? `Content-Length: ${kb * 1000}` : `Content-Encoding: ${w.zip}`,
      `Content-Type: ${w.type}`,
      ...(w.save ? ['Content-Disposition: attachment'] : []),
    ],
  }
}

// ——— Moved, please follow
export const signs = [
  'http://shop.example',
  'http://www.shop.example',
  'https://www.shop.example',
  'https://shop.example/old',
  'https://shop.example',
] as const
export type Signs = number[] // where each address sends people, or -1 for “shows a page”
export const hop = 120
export function follow(rules: Signs, from: number) {
  const way = [from]
  while (rules[way.at(-1)!] >= 0 && way.length < 20) way.push(rules[way.at(-1)!])
  const loop = way.length >= 20
  return { way, hops: way.length - 1, loop, end: loop ? -1 : way.at(-1)! }
}
export function guide(rules: Signs) {
  const all = signs.map((_, i) => follow(rules, i))
  return {
    worst: Math.max(...all.map((f) => f.hops)),
    lost: all.filter((f) => f.end !== 4).length,
  }
}

// ——— What a form carries
export type Wrap = 'url' | 'parts' | 'json'
export type Form = { name: string; text: string; photo: boolean }
export const photoSize = 48000
const plus = (s: string) => encodeURIComponent(s).replaceAll('%20', '+')
export function wrap(f: Form, how: Wrap) {
  const plain: number = f.photo
    ? wrap({ ...f, photo: false }, how).ratio * (bytes(f.name) + bytes(f.text))
    : 0
  const typed = bytes(f.name) + bytes(f.text),
    letters = [...f.name].length + [...f.text].length
  let type = '',
    body = '',
    size = 0,
    photo: 'none' | 'whole' | 'swollen' | 'name only' = 'none'
  if (how === 'url') {
    type = 'application/x-www-form-urlencoded'
    body = `name=${plus(f.name)}&text=${plus(f.text)}` + (f.photo ? '&photo=lamp.jpg' : '')
    size = bytes(body)
    if (f.photo) photo = 'name only'
  } else if (how === 'parts') {
    const edge = '----7f3a'
    type = `multipart/form-data; boundary=${edge}`
    const part = (n: string, v: string, more = '') =>
      `--${edge}\nContent-Disposition: form-data; name="${n}"${more}\n\n${v}\n`
    body =
      part('name', f.name) +
      part('text', f.text) +
      (f.photo ? part('photo', '(48,000 bytes, just as they are)', '; filename="lamp.jpg"') : '') +
      `--${edge}--`
    size = bytes(body) + (f.photo ? photoSize - 34 : 0)
    if (f.photo) photo = 'whole'
  } else {
    type = 'application/json'
    const all = {
      name: f.name,
      text: f.text,
      ...(f.photo ? { photo: '/9j/4AAQSkZJRgABAQ… (64,000 letters)' } : {}),
    }
    body = JSON.stringify(all, null, 2)
    size = bytes(JSON.stringify(all)) + (f.photo ? Math.ceil(photoSize / 3) * 4 - 36 : 0)
    if (f.photo) photo = 'swollen'
  }
  return { type, body, size, typed, letters, photo, ratio: (plain || size) / Math.max(1, typed) }
}

// ——— When programs do the reading
export type Tea = { id: number; name?: string; country?: string; price?: number }
export const teas: Tea[] = [
  { id: 1, name: 'Assam', country: 'India', price: 4 },
  { id: 2, name: 'Darjeeling', country: 'India', price: 7 },
  { id: 3, name: 'Sencha', country: 'Japan', price: 6 },
  { id: 4, name: 'Matcha', country: 'Japan', price: 12 },
  { id: 5, name: 'Rooibos', country: 'South Africa', price: 3 },
]
export type Ask = { method: string; path: string; body: string; key: boolean }
export function serve(
  list: Tea[],
  ask: Ask,
  left: number,
): { status: number; json?: unknown; list: Tea[] } {
  const no = (status: number, error: string) => ({ status, json: { error }, list })
  if (left <= 0) return no(429, 'Too many calls. Wait a minute.')
  let url: URL
  try {
    url = new URL(ask.path.trim(), 'https://tea.example')
  } catch {
    return no(400, 'I can’t read this path')
  }
  const [, what, which, more] = url.pathname.split('/')
  if (what !== 'teas' || more) return no(404, `Nothing at ${url.pathname}`)
  const change = ask.method !== 'GET'
  if (change && !ask.key) return no(401, 'Changes need a key')
  let sent: Record<string, unknown> = {}
  if (['POST', 'PUT', 'PATCH'].includes(ask.method)) {
    try {
      sent = JSON.parse(ask.body) as Record<string, unknown>
    } catch {
      return no(400, 'The body isn’t valid JSON')
    }
    if (typeof sent !== 'object' || !sent || Array.isArray(sent))
      return no(400, 'The body should be an object')
    if ('price' in sent && !(typeof sent.price === 'number' && sent.price >= 0))
      return no(422, 'price has to be a number')
  }
  const { name, country, price } = sent as Partial<Tea>
  const fresh = Object.fromEntries(
    Object.entries({ name, country, price }).filter(([, v]) => v !== undefined),
  )
  if (!which) {
    if (ask.method === 'POST') {
      if (!name) return no(422, 'name is missing')
      const tea = { id: Math.max(0, ...list.map((t) => t.id)) + 1, ...fresh }
      return { status: 201, json: tea, list: [...list, tea] }
    }
    if (ask.method !== 'GET') return no(405, `${ask.method} needs one tea, such as /teas/3`)
    const q = url.searchParams
    let out = [...list]
    const land = q.get('country')?.toLowerCase()
    if (land) out = out.filter((t) => t.country?.toLowerCase() === land)
    if (q.get('sort') === 'price') out = out.toSorted((a, b) => (a.price ?? 0) - (b.price ?? 0))
    const limit = +(q.get('limit') ?? 0),
      page = Math.max(1, +(q.get('page') ?? 1))
    if (!limit) return { status: 200, json: out, list }
    const next = page * limit < out.length ? `/teas?limit=${limit}&page=${page + 1}` : null
    return { status: 200, json: { teas: out.slice((page - 1) * limit, page * limit), next }, list }
  }
  const old = list.find((t) => String(t.id) === which)
  if (!old) return no(404, `No tea ${which}`)
  if (ask.method === 'GET') return { status: 200, json: old, list }
  if (ask.method === 'DELETE') return { status: 204, list: list.filter((t) => t !== old) }
  if (ask.method === 'POST') return no(405, 'POST goes to /teas')
  // PUT replaces everything. Whatever you leave out is gone. PATCH changes only what you send.
  const tea: Tea = ask.method === 'PUT' ? { id: old.id, ...fresh } : { ...old, ...fresh }
  return { status: 200, json: tea, list: list.map((t) => (t === old ? tea : t)) }
}
export const intact = (list: Tea[]) =>
  teas.filter((t) => {
    const now = list.find((x) => x.id === t.id)
    return (
      !!now && now.name === t.name && now.country === t.country && (t.id === 3 || now.price === t.price)
    )
  }).length

// ——— One click, two orders
export type Snag = 'none' | 'ask' | 'answer' | 'slow'
export type Key = 'none' | 'fresh' | 'same'
export type Leg = { from: number; to: number; at: number; till: number; text: string; tone: 'ask' | 'back' | 'data' | 'lost' } // prettier-ignore
export const patienceMs = 300
export function order(fault: Snag, tries: number, key: Key) {
  const trip = 40,
    legs: Leg[] = []
  let charged = 0,
    knows = Infinity
  // The shop writes down which key belongs to which finished answer.
  let ready = -1
  for (let k = 0; k < tries; k++) {
    const at = k * patienceMs
    if (at >= knows) break
    const name = k ? 'Again: one lamp' : 'One lamp, please'
    if (k === 0 && fault === 'ask') {
      legs.push({ from: 0, to: 1, at, till: at + trip, text: name, tone: 'lost' })
      continue
    }
    legs.push({ from: 0, to: 1, at, till: at + trip, text: name, tone: 'ask' })
    let done: number
    if (key === 'same' && ready >= 0) {
      done = Math.max(at + trip + 10, ready)
    } else {
      const work = k === 0 && fault === 'slow' ? 420 : 90
      charged++
      legs.push({
        from: 1,
        to: 2,
        at: at + trip + 10,
        till: at + trip + 10 + work / 2,
        text: '$39',
        tone: 'data',
      })
      done = at + trip + 20 + work
      legs.push({
        from: 2,
        to: 1,
        at: at + trip + 10 + work / 2,
        till: done - 10,
        text: 'paid',
        tone: 'data',
      })
      if (key === 'same') ready = done
    }
    const gone = k === 0 && fault === 'answer'
    const again = key === 'same' && k > 0 && fault !== 'ask'
    legs.push({
      from: 1,
      to: 0,
      at: done,
      till: done + trip,
      text: again ? 'I know. It’s done' : 'Done',
      tone: gone ? 'lost' : 'back',
    })
    if (!gone) knows = Math.min(knows, done + trip)
  }
  const shown = legs.toSorted((a, b) => a.at - b.at)
  return {
    legs: shown,
    charged,
    knows: knows < Infinity,
    end: Math.max(...shown.map((l) => l.till)) + 20,
    tries: shown.filter((l) => l.from === 0).length,
  }
}
