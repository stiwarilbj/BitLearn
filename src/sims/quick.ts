// The models of the seventh unit: how fast a page appears, and what happens without a line.
import { apart, roundTrip, type City } from '../read/world.ts'

// What a browser waits for. Sizes are in kilobytes, times in milliseconds.
export type Page = {
  script: 'block' | 'defer'
  hero: 'script' | 'plain' | 'first'
  photo: 'huge' | 'fit'
  rest: 'all' | 'lazy'
  widget: 'early' | 'late'
}
export const lines = [
  ['weak phone', 300, 50],
  ['phone', 150, 200],
  ['home', 40, 2500],
] as const
export type File = {
  name: string
  size: number
  found: number
  from: number
  till: number
  weight: number
  tone: string
}
export function waterfall(p: Page, line: number) {
  const [, trip, speed] = lines[line]
  const files: File[] = [],
    done = new Map<string, number>()
  const add = (name: string, size: number, at: number, weight: number, tone: string) =>
    files.push({ name, size, found: at, from: at + trip, till: Infinity, weight, tone })
  // The page itself comes after three trips: name, connection, lock. The fourth brings the page.
  const html = 3 * trip
  add('page', 30, html, 4, 'page')
  const photo = p.photo === 'huge' ? 900 : 120
  const heavy = p.hero === 'first' ? 12 : 1
  let t = html + trip
  const step = 5
  const has = (n: string) => done.has(n)
  const once = (n: string) => files.some((f) => f.name === n)
  while (files.some((f) => f.till === Infinity) && t < 120000) {
    const on = files.filter((f) => f.till === Infinity && f.from <= t)
    const sum = on.reduce((s, f) => s + f.weight, 0)
    // The line is shared. Important files get a larger part of it.
    for (const f of on) {
      const left = (f.size - (got.get(f) ?? 0)) as number
      const more = (speed * step * f.weight) / sum / 1000
      if (more >= left) {
        f.till = t + step
        done.set(f.name, t + step)
        got.delete(f)
      } else got.set(f, (got.get(f) ?? 0) + more)
    }
    t += step
    if (has('page') && !once('style')) {
      const at = done.get('page')!
      add('style', 40, at, 8, 'style')
      add('script', 300, at, p.script === 'block' ? 6 : 1.5, 'script')
      if (p.hero !== 'script') add('big picture', photo, at, heavy, 'photo')
      if (p.rest === 'all')
        for (const n of [1, 2, 3]) add('picture ' + n, Math.round(photo * 0.7), at, 1, 'photo')
      if (p.widget === 'early') add('chat window', 400, at, 1.5, 'script')
    }
    if (has('script') && p.hero === 'script' && !once('big picture'))
      add('big picture', photo, done.get('script')!, 1, 'photo')
  }
  got.clear()
  const at = (n: string) => done.get(n) ?? 0
  // Nothing is drawn before the style is there. A script that blocks holds everything up as well.
  const words = Math.max(at('style'), p.script === 'block' ? at('script') : 0)
  const picture = Math.max(words, at('big picture'))
  if (p.widget === 'late')
    files.push({
      name: 'chat window',
      size: 400,
      found: picture,
      from: picture,
      till: picture + (400 / speed) * 1000,
      weight: 1,
      tone: 'late',
    })
  return {
    files,
    words,
    picture,
    end: Math.max(...files.map((f) => f.till)),
    kb: files.reduce((s, f) => s + f.size, 0),
  }
}
const got = new Map<File, number>()

// What a browser keeps. A week of visits, in hours. The shop changes its style on day three.
export type Keep = 'never' | 'ask' | 'day' | 'year'
export const spans: Record<Keep, number> = { never: 0, ask: 0, day: 24, year: 8760 }
export const calls = [0, 5, 26, 50, 64, 80, 122, 168]
export const changed = 60
export function cached(page: Keep, style: Keep, stamp: boolean) {
  type Kept = { at: number; made: number; name: string }
  const shelf = new Map<string, Kept>()
  const version = (h: number) => +(h >= changed)
  let kb = 0,
    big = 0,
    asks = 0
  const load = (name: string, file: string, rule: Keep, h: number, size: number) => {
    const kept = shelf.get(file)
    if (kept && rule !== 'never' && h - kept.at < spans[rule]) return ['kept', kept.made] as const
    if (kept && rule !== 'never' && kept.made === version(h)) {
      asks++
      kb += 0.3
      shelf.set(file, { ...kept, at: h })
      return ['asked', kept.made] as const
    }
    kb += size
    if (name === 'style') big++
    if (rule !== 'never') shelf.set(file, { at: h, made: version(h), name })
    return ['loaded', version(h)] as const
  }
  const visits = calls.map((h) => {
    const [p, seen] = load('page', 'index.html', page, h, 30)
    // With a stamp in the name, an old page asks for the old file, and a new page for a new one.
    const file = stamp ? 'style.' + seen : 'style'
    const [s, made] =
      stamp && seen !== version(h) && !shelf.has(file)
        ? (['loaded', seen] as const)
        : load('style', file, style, h, 400)
    return { h, page: p, style: s, old: seen !== version(h) || made !== version(h), torn: seen !== made }
  })
  return {
    visits,
    old: visits.filter((v) => v.old).length,
    torn: visits.filter((v) => v.torn).length,
    kb: Math.round(kb),
    big,
    asks,
  }
}

// Copies around the world. Every trip takes the time that light needs, and a third more for detours.
export const home: City = 'Frankfurt'
export const sites: City[] = [
  'New York',
  'Los Angeles',
  'São Paulo',
  'Lagos',
  'Dubai',
  'Mumbai',
  'Singapore',
  'Tokyo',
  'Sydney',
]
export const readers: City[] = [
  'London',
  'New York',
  'Los Angeles',
  'Miami',
  'Buenos Aires',
  'Cape Town',
  'Nairobi',
  'Dubai',
  'Mumbai',
  'Hong Kong',
  'Tokyo',
  'Sydney',
]
export const trip = (a: City, b: City) => Math.round(roundTrip(apart(a, b)) * 1.33 + 6)
export function edges(copies: City[], personal: boolean) {
  const all = [home, ...copies]
  const rows = readers.map((who) => {
    const near = all.reduce((a, b) => (trip(who, b) < trip(who, a) ? b : a))
    // Connecting and locking take two trips. The third one asks for the page.
    const ms =
      near === home
        ? 3 * trip(who, home)
        : personal
          ? 3 * trip(who, near) + trip(near, home)
          : 3 * trip(who, near)
    return { who, near, ms }
  })
  const list = rows.map((r) => r.ms)
  return {
    rows,
    slowest: Math.max(...list),
    mean: Math.round(list.reduce((s, n) => s + n, 0) / list.length),
  }
}

// Repeats become short notes: “go back 12 signs, take 9”. A note costs as much as three signs.
export type Token = { text: string; back: number }
export const note = 3
export function squeeze(text: string, reach: number) {
  const out: Token[] = []
  let at = 0,
    plain = ''
  const flush = () => {
    if (plain) out.push({ text: plain, back: 0 })
    plain = ''
  }
  while (at < text.length) {
    let best = 0,
      back = 0
    for (let d = 1; d <= Math.min(at, reach); d++) {
      let n = 0
      while (at + n < text.length && text[at + n] === text[at + n - d]) n++
      if (n > best) [best, back] = [n, d]
    }
    if (best > note) {
      flush()
      out.push({ text: text.slice(at, at + best), back })
      at += best
    } else plain += text[at++]
  }
  flush()
  const size = out.reduce((s, t) => s + (t.back ? note : t.text.length), 0)
  return { tokens: out, before: text.length, after: size, notes: out.filter((t) => t.back).length }
}
// The notes and the plain signs, written out as one new text
export const packed = (tokens: Token[]) =>
  tokens
    .map((t) =>
      t.back
        ? '~' + String.fromCharCode(97 + (t.back % 26)) + String.fromCharCode(97 + (t.text.length % 26))
        : t.text,
    )
    .join('')

// Many files over one line. The old way sends one file after another on each of a few lines.
export type Pack = { files: number; kb: number; trip: number; doors: number }
const bandwidth = 1 // kilobytes per millisecond, so 8 Mbps
export function multiplex({ files, kb, trip: rtt, doors }: Pack) {
  // Old: each door is a connection. It asks, waits a round trip, gets the file, and asks again.
  type Bar = { file: number; door: number; ask: number; from: number; till: number }
  const old: Bar[] = []
  const step = 1,
    lanes = Array.from({ length: Math.min(doors, files) }, () => ({ file: -1, ask: 0, left: 0 }))
  let next = 0,
    t = 0
  for (const l of lanes) Object.assign(l, { file: next++, ask: 0, left: kb })
  while (lanes.some((l) => l.file >= 0) && t < 60000) {
    const busy = lanes.filter((l) => l.file >= 0 && t >= l.ask + rtt)
    for (const l of busy) {
      l.left -= (bandwidth * step) / busy.length
      if (l.left <= 1e-9) {
        old.push({ file: l.file, door: lanes.indexOf(l), ask: l.ask, from: l.ask + rtt, till: t + step })
        l.file = next < files ? next++ : -1
        l.ask = t + step
        l.left = kb
      }
    }
    t += step
  }
  // New: all questions go out at once, and the answers share the line.
  const till = rtt + (files * kb) / bandwidth
  return { old, slow: Math.max(...old.map((b) => b.till)), fast: Math.round(till) }
}
// How much of file i has arrived at time t
export const oldShare = (bars: ReturnType<typeof multiplex>['old'], i: number, t: number) => {
  const b = bars.find((x) => x.file === i)
  return !b || t <= b.from ? 0 : Math.min(1, (t - b.from) / (b.till - b.from))
}
export const newShare = (p: Pack, t: number) =>
  Math.max(0, Math.min(1, ((t - p.trip) * bandwidth) / (p.files * p.kb)))

// Four ways to hear news from a server, over thirty seconds
export type Bell = 'poll' | 'long' | 'stream' | 'socket'
export const news = [3.4, 4.8, 11.2, 14.4, 15.6, 22.6, 27.8]
export const cut = [13, 16] as const
export type Post = {
  from: 0 | 1
  at: number
  till: number
  text: string
  tone: 'ask' | 'back' | 'data' | 'lost'
}
export function doorbell(bell: Bell, every: number, drop: boolean, recall: boolean) {
  const hop = 0.15,
    end = 30,
    posts: Post[] = [],
    got = new Map<number, number>(),
    open: [number, number][] = []
  const down = (t: number) => drop && t >= cut[0] && t < cut[1]
  let asks = 0,
    empty = 0
  const say = (from: 0 | 1, at: number, text: string, tone: Post['tone']) => {
    const lost = down(at) || down(at + hop)
    posts.push({ from, at, till: at + hop, text, tone: lost ? 'lost' : tone })
    return !lost
  }
  // What the server still has for us at that time. Without a memory, it only knows what's new.
  const fresh = (since: number, till: number) =>
    news.filter((n) => n > since && n <= till && !got.has(n))
  if (bell === 'poll') {
    let since = 0
    for (let t = every; t <= end; t += every) {
      asks++
      if (!say(0, t, 'Anything new?', 'ask')) continue
      const list = fresh(since, t + hop)
      say(
        1,
        t + hop,
        list.length ? 'News ' + list.map((n) => news.indexOf(n) + 1).join(', ') : 'No',
        list.length ? 'data' : 'back',
      )
      if (!list.length) empty++
      list.forEach((n) => got.set(n, t + 2 * hop))
      since = t + hop
    }
  } else {
    // One question stays open, or one line does.
    let t = 0.2,
      last = 0,
      tries = 0
    while (t < end && tries++ < 40) {
      asks++
      const opened = say(
        0,
        t,
        bell === 'long'
          ? 'Tell me when…'
          : tries > 1
            ? recall
              ? 'I’m back. I have up to ' + (last || 0)
              : 'I’m back'
            : 'Stay on the line',
        'ask',
      )
      if (!opened) {
        t += 1
        continue
      }
      const here = t + hop
      // What was missed while nobody was listening
      const missed = recall ? news.filter((n) => n <= here && !got.has(n)) : []
      if (missed.length) {
        say(1, here, 'News ' + missed.map((n) => news.indexOf(n) + 1).join(', '), 'data')
        missed.forEach((n) => got.set(n, here + hop))
        last = news.indexOf(missed.at(-1)!) + 1
        if (bell === 'long') {
          open.push([here, here])
          t = here + hop + 0.05
          continue
        }
      }
      let broke = false
      for (const n of news.filter((n) => n > here && n < end)) {
        if (drop && here < cut[0] && n >= cut[0]) {
          broke = true
          break
        }
        say(1, n, 'News ' + (news.indexOf(n) + 1), 'data')
        got.set(n, n + hop)
        last = news.indexOf(n) + 1
        if (bell === 'long') {
          t = n + hop + 0.05
          broke = true
          break
        }
      }
      if (!broke) {
        if (drop && here < cut[0]) broke = true
        else break
      }
      open.push([here, broke ? (bell === 'long' ? t - hop - 0.05 : cut[0]) : end])
      // The phone notices the silence and calls again.
      if (bell !== 'long' || (drop && here < cut[0] && !news.some((n) => n > here && n < cut[0])))
        t = Math.max(t, cut[0] + 1)
    }
  }
  const waits = [...got].map(([n, at]) => at - n)
  return {
    posts,
    open,
    asks,
    empty,
    got,
    missed: news.length - got.size,
    wait: waits.length ? Math.max(...waits) : 0,
    talks: bell === 'socket',
  }
}

// A train ride with a tunnel. The app keeps itself, its news and a tray for letters, or it doesn't.
export type Kit = { shell: boolean; tray: boolean; number: boolean }
export const track = { from: 34, till: 72, end: 100 }
export const dark = (x: number) => x >= track.from && x < track.till
export type Order = {
  n: number
  at: number
  state: 'sent' | 'waiting' | 'lost'
  tries: number
  copies: number
}
export type Ride = { x: number; orders: Order[]; open: boolean; loaded: number }
export const board: Ride = { x: 8, orders: [], open: true, loaded: 8 }
export function send(r: Ride, kit: Kit): Ride {
  const off = dark(r.x)
  // Right at the mouth of the tunnel, the order gets through and the answer doesn't.
  const edge = !off && dark(r.x + 6)
  const state = off ? (kit.tray ? 'waiting' : 'lost') : edge ? (kit.tray ? 'waiting' : 'sent') : 'sent'
  const o: Order = { n: r.orders.length + 1, at: r.x, state, tries: 1, copies: off ? 0 : 1 }
  return { ...r, orders: [...r.orders, o] }
}
export function ride(r: Ride, kit: Kit): Ride {
  const x = Math.min(track.end, r.x + 2)
  if (dark(x)) return { ...r, x }
  const orders = r.orders.map((o) =>
    o.state === 'waiting'
      ? {
          ...o,
          state: 'sent' as const,
          tries: o.tries + 1,
          copies: kit.number ? Math.max(1, o.copies) : o.copies + 1,
        }
      : o,
  )
  return { ...r, x, orders, open: true, loaded: x }
}
// Close the app and open it again. Without its own files, it needs the line even to appear.
export const reopen = (r: Ride, kit: Kit): Ride => ({
  ...r,
  open: !dark(r.x) || kit.shell,
  loaded: dark(r.x) ? r.loaded : r.x,
})

// Everything together: one visit, one form, one more visit
export type Boost = 'quic' | 'edge' | 'squeeze' | 'cache' | 'photo'
export const boosts: Record<Boost, string> = {
  quic: 'HTTP/3',
  edge: 'A copy nearby',
  squeeze: 'Fewer bytes',
  cache: 'Keep files with a stamp',
  photo: 'Pictures that fit',
}
export type Leg = { name: string; ms: number; tone: string }
export function journey(from: City, on: Boost[], speed = 1500) {
  const has = (b: Boost) => on.includes(b)
  const far = trip(from, home)
  const near = has('edge') ? Math.min(far, ...sites.map((c) => trip(from, c))) : far
  const pull = (kb: number) => (kb / speed) * 1000
  const words = has('squeeze') ? 0.3 : 1,
    style = 300 * words,
    photo = has('photo') ? 90 : 900
  const legs = (list: [string, number, string][]): Leg[] =>
    list.filter(([, ms]) => ms > 0.5).map(([name, ms, tone]) => ({ name, ms: Math.round(ms), tone }))
  const first = legs([
    ['name', Math.min(near, 25), 'name'],
    ['connect', has('quic') ? near : 2 * near, 'shake'],
    ['page', near + pull(60 * words), 'page'],
    ['style and script', near + pull(style), 'style'],
    ['big picture', pull(photo), 'photo'],
  ])
  // The order itself always has to reach the shop. The line is still open.
  const form = legs([
    ['order to the shop', far + 30, 'page'],
    ['thank-you page', pull(20 * words), 'style'],
  ])
  const again = legs([
    ['connect', has('quic') ? 0 : 2 * near, 'shake'],
    ['ask about the page', near, 'page'],
    ['style and script', has('cache') ? 0 : near + pull(style), 'style'],
    ['big picture', has('cache') ? 0 : pull(photo), 'photo'],
  ])
  const sum = (l: Leg[]) => l.reduce((s, x) => s + x.ms, 0)
  return { first, form, again, total: [sum(first), sum(form), sum(again)] as const, far, near }
}
