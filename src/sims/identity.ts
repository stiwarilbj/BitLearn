// The calculations behind the seventh unit of Scalability, Security and Reliability: who are you?

// ——— How long does guessing take?
export const sets = [
  { name: 'a–z', size: 26 },
  { name: '+ A–Z, 0–9', size: 62 },
  { name: '+ symbols', size: 95 },
  { name: 'random words', size: 7776 },
] as const
export const speeds = [
  { name: 'At the sign-in page', say: 'limited to 10 tries a minute', rate: 10 / 60 },
  { name: 'Stolen list, slow lock', say: '10,000 tries a second', rate: 1e4 },
  { name: 'Stolen list, fast lock', say: '100 billion tries a second', rate: 1e11 },
] as const
export const secondsToGuess = (set: number, length: number, rate: number) =>
  sets[set].size ** length / 2 / rate
export function span(s: number) {
  const list: [number, string][] = [
    [1, 'second'],
    [60, 'minute'],
    [3600, 'hour'],
    [86400, 'day'],
    [31557600, 'year'],
  ]
  if (s < 1) return 'an instant'
  const [size, name] = [...list].reverse().find(([z]) => s >= z)!,
    n = s / size
  if (n >= 1e15) return 'longer than the universe'
  const words: [number, string][] = [
    [1e12, 'trillion'],
    [1e9, 'billion'],
    [1e6, 'million'],
  ]
  const w = words.find(([z]) => n >= z),
    text = w ? Math.round(n / w[0]) + ' ' + w[1] : Math.round(n).toLocaleString('en-US')
  return `${text} ${name}${text === '1' ? '' : 's'}`
}

// ——— Never write it down
export type Keep = 'plain' | 'print' | 'salt' | 'slow'
export const users = [
  { name: 'ana', word: 'sunshine' },
  { name: 'ben', word: 'dragon22' },
  { name: 'cleo', word: 'sunshine' },
  { name: 'dev', word: 'x7!qLw0pZ' },
] as const
// A small, real fingerprint function. Good enough to look at, not to use.
export function print(s: string, rounds = 1) {
  let a = 0x811c9dc5,
    b = 0x1b873593
  for (let r = 0; r < rounds; r++)
    for (const c of s + r) {
      a = Math.imul(a ^ c.charCodeAt(0), 0x01000193)
      b = Math.imul(b ^ (a >>> 7), 0x5bd1e995)
    }
  return ((a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')).slice(0, 12)
}
const salts = ['k3', 'w8', 'p1', 'z6']
export const stored = (keep: Keep, i: number) =>
  keep === 'plain'
    ? users[i].word
    : keep === 'print'
      ? print(users[i].word)
      : salts[i] + '.' + print(salts[i] + users[i].word, keep === 'slow' ? 40 : 1)
// A thief tries a million common passwords on each of a million accounts.
export function thief(keep: Keep, cost: number) {
  const fast = 1e10,
    slow = 1400 * 2 ** (12 - cost),
    tries = keep === 'print' ? 1e6 : 1e12
  return {
    seconds: keep === 'plain' ? 0 : tries / (keep === 'slow' ? slow : fast),
    signIn: keep === 'slow' ? 250 * 2 ** (cost - 12) : 0.001,
    twins: keep === 'plain' || keep === 'print',
  }
}

// ——— The same key everywhere
export const guards = [
  { key: 'limit', name: 'Five tries a minute per address', say: 'Stops a single computer.' },
  { key: 'known', name: 'Refuse passwords that have leaked', say: 'Checked against a public list.' },
  { key: 'puzzle', name: 'A puzzle for everyone', say: 'Click on all the traffic lights.' },
  { key: 'factor', name: 'A second factor, always', say: 'Every time, for everybody.' },
  { key: 'device', name: 'A second factor on new devices', say: 'Only if the computer is unknown.' },
] as const
export type Guard = (typeof guards)[number]['key']
export function stuffing(reuse: number, robots: number, on: readonly Guard[]) {
  const has = (g: Guard) => on.includes(g),
    pairs = 1e6, // name and password pairs from another shop
    tries = has('limit') ? Math.min(pairs, robots * 5 * 60 * 8) : pairs, // one night
    fit = (reuse / 100) * 0.05 // one in 20 has an account here
  const opened =
    tries *
    fit *
    (has('known') ? 0.04 : 1) *
    (has('puzzle') ? 0.6 : 1) *
    (has('factor') || has('device') ? 0.01 : 1)
  return {
    tries,
    opened,
    annoyed: Math.min(
      100,
      (has('known') ? 3 : 0) + (has('puzzle') ? 30 : 0) + (has('factor') ? 60 : has('device') ? 2 : 0),
    ),
  }
}

// ——— Six digits that expire
function sha1(bytes: number[]) {
  const w = [...bytes, 0x80]
  while (w.length % 64 !== 56) w.push(0)
  const bits = bytes.length * 8
  w.push(0, 0, 0, 0, bits >>> 24, (bits >>> 16) & 255, (bits >>> 8) & 255, bits & 255)
  const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0],
    rol = (x: number, n: number) => (x << n) | (x >>> (32 - n))
  for (let i = 0; i < w.length; i += 64) {
    const x = Array.from(
      { length: 16 },
      (_, k) =>
        (w[i + k * 4] << 24) | (w[i + k * 4 + 1] << 16) | (w[i + k * 4 + 2] << 8) | w[i + k * 4 + 3],
    )
    for (let k = 16; k < 80; k++) x.push(rol(x[k - 3] ^ x[k - 8] ^ x[k - 14] ^ x[k - 16], 1))
    let [a, b, c, d, e] = h
    for (let k = 0; k < 80; k++) {
      const f =
          k < 20
            ? (b & c) | (~b & d)
            : k < 40
              ? b ^ c ^ d
              : k < 60
                ? (b & c) | (b & d) | (c & d)
                : b ^ c ^ d,
        t =
          (rol(a, 5) +
            f +
            e +
            [0x5a827999, 0x6ed9eba1, 0x8f1bbcdc, 0xca62c1d6][Math.floor(k / 20)] +
            x[k]) |
          0
      ;[a, b, c, d, e] = [t, a, rol(b, 30), c, d]
    }
    ;[a, b, c, d, e].forEach((v, k) => (h[k] = (h[k] + v) | 0))
  }
  return h.flatMap((v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255])
}
const bytes = (s: string) => [...s].map((c) => c.charCodeAt(0))
function hmac(key: number[], text: number[]) {
  const k = [...key, ...Array(64 - key.length).fill(0)]
  return sha1([...k.map((x) => x ^ 0x5c), ...sha1([...k.map((x) => x ^ 0x36), ...text])])
}
// The real thing: RFC 6238 with SHA-1 and steps of 30 seconds
export function code(secret: string, seconds: number, digits = 6) {
  const step = Math.floor(seconds / 30),
    t = [0, 0, 0, 0, (step >>> 24) & 255, (step >>> 16) & 255, (step >>> 8) & 255, step & 255],
    h = hmac(bytes(secret), t),
    o = h[19] & 15
  return String(
    (((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 10 ** digits,
  ).padStart(digits, '0')
}
export const accepts = (secret: string, now: number, typed: string, window: number) =>
  Array.from({ length: 2 * window + 1 }, (_, i) => code(secret, now + (i - window) * 30)).includes(typed)

// ——— A key nobody can phish
export type Way = 'word' | 'digits' | 'key'
export function visit(way: Way, fake: boolean) {
  const site = fake ? 'curta1n.example' : 'curtain.example'
  const rows: { who: 'You' | 'Site' | 'Shop' | 'Key'; say: string; hue?: 'good' | 'bad' }[] = [
    { who: 'You', say: `You open ${site}. It looks like it always does.` },
  ]
  if (way === 'key') {
    rows.push({ who: 'Site', say: 'It asks your key to sign a random number.' })
    rows.push(
      fake
        ? {
            who: 'Key',
            say: 'The browser tells it the address: curta1n.example. The key knows no such site, and stays silent.',
            hue: 'good',
          }
        : {
            who: 'Key',
            say: 'The browser tells it the address: curtain.example. It knows this one, and signs.',
            hue: 'good',
          },
    )
    rows.push(
      fake
        ? { who: 'You', say: 'You wonder why it doesn’t work, and look at the address.', hue: 'good' }
        : {
            who: 'Shop',
            say: 'The seal fits. You’re in, and nothing secret has traveled.',
            hue: 'good',
          },
    )
  } else {
    rows.push({ who: 'You', say: 'You type your password.' })
    if (way === 'digits') rows.push({ who: 'You', say: 'You type the six digits from your phone.' })
    if (fake) {
      rows.push({
        who: 'Site',
        say:
          way === 'digits'
            ? 'It passes both on to the real shop, two seconds later. The digits are still valid.'
            : 'It writes down your password.',
        hue: 'bad',
      })
      rows.push({
        who: 'Shop',
        say: 'Everything’s right, so it lets in whoever sent it. That’s the thief.',
        hue: 'bad',
      })
    } else rows.push({ who: 'Shop', say: 'Everything’s right. You’re in.', hue: 'good' })
  }
  return { rows, stolen: fake && way !== 'key', into: !fake }
}

// ——— Still you?
export type Pass = 'list' | 'ticket' | 'pair'
export function session(days: number, kind: Pass, again: boolean) {
  const left = Math.max(2, days * 24 * 0.6) // hours until it would run out by itself
  return {
    signIns: Math.max(1, Math.round(30 / days)), // per month
    thief: kind === 'ticket' ? left : kind === 'list' ? 2 : 2.25, // you notice after two hours
    money: again ? 0 : kind === 'ticket' ? left : 2,
    lookups: kind === 'list' ? 120 : kind === 'pair' ? 4 : 0, // per hour of use
  }
}

// ——— Sign in with somebody else
export const rights = [
  { key: 'name', name: 'Your name', need: true },
  { key: 'mail', name: 'Your mail address', need: true },
  { key: 'people', name: 'All your contacts', need: false },
  { key: 'send', name: 'Send mail for you', need: false },
] as const
export type Right = (typeof rights)[number]['key']
export const hops = [
  { from: 0, to: 1, say: 'You tap “Sign in with Postbox”.' },
  { from: 1, to: 2, say: 'Curtain sends you to Postbox, with a list of what it would like to know.' },
  { from: 0, to: 2, say: 'You sign in at Postbox. Curtain never sees your password.' },
  { from: 0, to: 2, say: 'Postbox asks if that’s all right, and you agree.' },
  { from: 2, to: 1, say: 'Postbox sends you back, with a code that’s good for one minute.' },
  { from: 1, to: 2, say: 'Curtain trades the code for a token, behind the scenes.' },
  { from: 2, to: 1, say: 'With the token, it may read exactly what you agreed to.' },
] as const

// ——— I lost my phone
export const helps = [
  { key: 'birth', name: 'Ask for the birthday', fake: 0.85, hours: 0.1, say: 'It’s on the internet.' },
  {
    key: 'call',
    name: 'Call back on the known number',
    fake: 0.15,
    hours: 1,
    say: 'And never on the one they give you.',
  },
  {
    key: 'boss',
    name: 'A second employee decides',
    fake: 0.4,
    hours: 1.5,
    say: 'Nobody can be talked into it alone.',
  },
  {
    key: 'wait',
    name: 'Wait two days, and tell all devices',
    fake: 0.1,
    hours: 48,
    say: 'The real owner can object.',
  },
  {
    key: 'spare',
    name: 'Spare codes on paper',
    fake: 1,
    hours: 0,
    say: 'Two of three people help themselves.',
  },
] as const
export type Help = (typeof helps)[number]['key']
export function desk(on: readonly Help[]) {
  const use = helps.filter((h) => on.includes(h.key)),
    asks = on.includes('spare') ? 33 : 100 // out of 100 honest people a month, how many call
  return {
    fakes: 5 * use.reduce((n, h) => n * h.fake, 1), // out of five a month
    hours: use.reduce((n, h) => n + h.hours, 0.2),
    asks,
    mean: (use.reduce((n, h) => n + h.hours, 0.2) * asks) / 100,
  }
}
