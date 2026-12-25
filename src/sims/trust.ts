// Models for “Secrets and Trust”. The views are in Trust.tsx.

// ——— What the café can read
export type Cover = { lock: boolean; ask: boolean; hello: boolean; vpn: boolean }
export type Eyes = 'cafe' | 'provider' | 'vpn' | 'site'
export const eyes: [Eyes, string][] = [
  ['cafe', 'the next table'],
  ['provider', 'the provider'],
  ['vpn', 'the VPN'],
  ['site', 'the site itself'],
]
export type Seen = { here: boolean; site: string | null; page: boolean; words: boolean; you: string }
export function see(who: Eyes, c: Cover): Seen {
  // The name can slip out twice: when it’s looked up, and in the first hello to the server.
  const leaks = !c.lock ? 'in everything' : !c.ask ? 'in the question for the number' : !c.hello ? 'in the first hello' : null // prettier-ignore
  if (who === 'site')
    return { here: true, site: 'it’s their own', page: true, words: true, you: c.vpn ? 'the VPN’s address' : 'the café’s address' } // prettier-ignore
  if (who === 'vpn')
    return c.vpn
      ? { here: true, site: leaks, page: !c.lock, words: !c.lock, you: 'your account there' }
      : { here: false, site: null, page: false, words: false, you: '' }
  if (c.vpn)
    return {
      here: true,
      site: null,
      page: false,
      words: false,
      you: who === 'cafe' ? 'your laptop' : 'the café',
    }
  return {
    here: true,
    site: leaks,
    page: !c.lock,
    words: !c.lock,
    you: who === 'cafe' ? 'your laptop' : 'the café',
  }
}

// ——— A secret made in public
export const primes: { digits: number; p: bigint }[] = [
  { digits: 2, p: 23n },
  { digits: 7, p: 1000003n },
  { digits: 16, p: 10n ** 15n + 37n },
  { digits: 25, p: 10n ** 24n + 7n },
  { digits: 664, p: 2n ** 2203n - 1n },
]
export function power(base: bigint, exp: bigint, mod: bigint) {
  let out = 1n,
    b = base % mod
  for (let e = exp; e > 0n; e >>= 1n) {
    if (e & 1n) out = (out * b) % mod
    b = (b * b) % mod
  }
  return out
}
// A slider can’t hold 600 digits, so the secret grows out of the number on it.
export function secret(n: number, p: bigint) {
  if (p < 100n) return BigInt(n)
  let x = BigInt(n)
  while (x < p) x = x * 1000003n + BigInt(n * 7919 + 12345)
  return x % (p - 1n)
}
export function agree(size: number, ana: number, ben: number) {
  const { p, digits } = primes[size],
    g = 5n
  const a = secret(ana, p),
    b = secret(ben, p),
    A = power(g, a, p),
    B = power(g, b, p)
  // A listener who tries a trillion secrets every second needs half of them on average.
  const seconds = Math.pow(10, Math.min(300, digits - 1)) / 2 / 1e12
  return {
    p,
    g,
    a,
    b,
    A,
    B,
    one: power(B, a, p),
    two: power(A, b, p),
    years: seconds / 31557600,
    seconds,
  }
}
export function crack(p: bigint, A: bigint) {
  let x = 1n
  for (let n = 1; n < 200; n++) {
    x = (x * 5n) % p
    if (x === A) return n
  }
  return 0
}

// ——— Who says that’s you?
export const offers = [
  'shop.example',
  'www.shop.example',
  '*.shop.example',
  'eu.pay.shop.example',
] as const
export const visits = [
  'shop.example',
  'www.shop.example',
  'pay.shop.example',
  'eu.pay.shop.example',
] as const
export type Signer = 'self' | 'firm' | 'known'
export type Paper = { names: string[]; signer: Signer; life: number; age: number }
export const longest = 200
export const covers = (pattern: string, name: string) =>
  pattern === name ||
  // The star stands for exactly one word in front, no more and no less.
  (pattern.startsWith('*.') && name.split('.').slice(1).join('.') === pattern.slice(2))
export function inspect(c: Paper, name: string, laptop = false) {
  if (c.signer === 'self' || (c.signer === 'firm' && !laptop)) return 'I don’t know who signed this.'
  if (c.age > c.life) return `It ran out ${c.age - c.life} days ago.`
  if (c.signer === 'known' && c.life > longest)
    return `${c.life} days is longer than anybody may promise.`
  if (!c.names.some((n) => covers(n, name))) return `It isn’t made out to ${name}.`
  return ''
}

// ——— The lock doesn’t mean honest
export type Login = 'word' | 'code' | 'manager' | 'passkey'
export type Trap = { fake: boolean; hurry: boolean; login: Login }
export function trap({ fake, hurry, login }: Trap) {
  if (!fake)
    return {
      inside: true,
      thief: false,
      got: [] as string[],
      says: 'You’re in. The right door, with any key.',
    }
  if (login === 'passkey')
    return {
      inside: false,
      thief: false,
      got: [],
      says: 'Your device looks for a key that belongs to this name and finds none. There’s nothing you could type by mistake.',
    }
  if (login === 'manager' && !hurry)
    return {
      inside: false,
      thief: false,
      got: [],
      says: 'The manager stays silent, because it doesn’t know this name. That silence is the warning.',
    }
  if (login === 'code')
    return {
      inside: false,
      thief: true,
      got: ['your password', 'a code that’s good for 30 seconds'],
      says: 'The thief’s page types both into the real bank at once. 30 seconds are plenty.',
    }
  return {
    inside: false,
    thief: true,
    got: ['your password'],
    says:
      login === 'manager'
        ? 'You copied it over by hand, past the warning. Now they have it.'
        : 'It looked right, so you typed it. Now they have it, for as long as you don’t change it.',
  }
}

// ——— How a site remembers you
export type Cookie = {
  life: 'visit' | 'month'
  secure: boolean
  hidden: boolean
  site: 'Strict' | 'Lax' | 'None'
  wide: boolean
}
export const outings = ['next', 'restart', 'link', 'embed', 'open', 'pay', 'script'] as const
export type Outing = (typeof outings)[number]
export function sends(c: Cookie): Record<Outing, boolean> {
  return {
    next: true,
    restart: c.life === 'month',
    link: c.site !== 'Strict',
    // Browsers ignore “None” unless the cookie is limited to locked connections.
    embed: c.site === 'None' && c.secure,
    open: !c.secure,
    pay: c.wide,
    script: !c.hidden,
  }
}
export const write = (c: Cookie) =>
  ['Set-Cookie: visitor=8f2c41']
    .concat(
      c.life === 'month' ? 'Max-Age=2592000' : [],
      c.secure ? 'Secure' : [],
      c.hidden ? 'HttpOnly' : [],
      `SameSite=${c.site}`,
      c.wide ? 'Domain=shop.example' : [],
    )
    .join('; ')

// ——— Fences between sites
export type Gate = 'none' | 'star' | 'shop' | 'mirror'
export const askers = [
  'https://api.shop.example',
  'https://shop.example',
  'https://game.example',
] as const
export type Asker = (typeof askers)[number]
export type Deed = 'picture' | 'read' | 'form'
export function fence(from: Asker, deed: Deed, gate: Gate, login: boolean) {
  const target = askers[0]
  if (from === target)
    return { goes: true, reads: true, why: 'Same scheme, same host, same port. No fence.' }
  if (deed === 'picture')
    return { goes: true, reads: false, why: 'It may be shown, and the script still can’t look inside.' }
  if (deed === 'form')
    return {
      goes: true,
      reads: false,
      why: 'Forms may go anywhere, as they always could. The page never sees the answer, but the letter has arrived.',
    }
  const says = { none: '', star: '*', shop: 'https://shop.example', mirror: from as string }[gate]
  if (!says)
    return {
      goes: true,
      reads: false,
      why: 'The answer came without permission, so the browser keeps it to itself.',
    }
  if (says === '*' && login)
    return { goes: true, reads: false, why: '“Everybody” isn’t accepted together with your login.' }
  if (says !== '*' && says !== from)
    return { goes: true, reads: false, why: `The answer allows ${says}, and that’s somebody else.` }
  return {
    goes: true,
    reads: true,
    why: `The answer says that ${says === '*' ? 'everybody' : says} may read it.`,
  }
}

// ——— When text becomes code
export type Care = 'raw' | 'filter' | 'escape'
export const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export type Bit = { kind: 'text' | 'bold' | 'broken' | 'run'; text: string }
// Reads a comment the way a browser would, without ever running any of it.
export function render(
  typed: string,
  care: Care,
): { html: string; bits: Bit[]; runs: number; exact: boolean } {
  // The filter crosses out the word “script” once, as so many homemade ones do.
  const html =
    care === 'escape' ? escape(typed) : care === 'filter' ? typed.replace(/<\/?script>/gi, '') : typed
  if (care === 'escape') return { html, bits: [{ kind: 'text', text: typed }], runs: 0, exact: true }
  const bits: Bit[] = []
  let rest = html,
    bold = false
  while (rest) {
    const code = /^<script>([\s\S]*?)(<\/script>|$)/i.exec(rest)
    if (code) {
      bits.push({ kind: 'run', text: code[1] })
      rest = rest.slice(code[0].length)
      continue
    }
    const tag = /^<\/?([a-z][a-z0-9]*)([^>]*)>/i.exec(rest)
    if (tag) {
      const event = /on(?:error|load|click)\s*=\s*"?([^">]+)/i.exec(tag[2])
      if (event) bits.push({ kind: 'run', text: event[1] })
      if (tag[1].toLowerCase() === 'img') bits.push({ kind: 'broken', text: '' })
      if (/^(b|strong)$/i.test(tag[1])) bold = tag[0][1] !== '/'
      rest = rest.slice(tag[0].length)
      continue
    }
    const stop = rest.slice(1).search(/<\/?[a-z]/i),
      text = stop < 0 ? rest : rest.slice(0, stop + 1)
    bits.push({ kind: bold ? 'bold' : 'text', text })
    rest = rest.slice(text.length)
  }
  const shown = bits
    .filter((b) => b.kind !== 'run')
    .map((b) => b.text)
    .join('')
  return { html, bits, runs: bits.filter((b) => b.kind === 'run').length, exact: shown === typed }
}

// ——— The library computer
export const threats = [
  ['tab', 'Forgets to log out', 'The next person sits down and finds the tab open.'],
  ['saved', 'The browser saved it', 'Somebody opens the list of saved passwords.'],
  ['keys', 'A recorder on the keyboard', 'Every key that was pressed is in a file.'],
  ['fake', 'A lookalike page', 'A letter leads to a copy of the login page.'],
  ['guess', 'A robot that guesses', 'It tries ten thousand passwords an hour.'],
  ['cookie', 'A script in a comment', 'It tries to read the login cookie.'],
] as const
export type Threat = (typeof threats)[number][0]
export const shields = {
  idle: { name: 'Log out after 5 minutes of silence', cost: 1, stops: ['tab'] },
  word: { name: 'Demand a longer password', cost: 2, stops: ['guess'] },
  code: { name: 'Ask for a code from the phone', cost: 2, stops: ['saved', 'keys', 'guess'] },
  phone: {
    name: 'Log in with a passkey on the phone',
    cost: 1,
    stops: ['saved', 'keys', 'fake', 'guess'],
  },
  slow: { name: 'Pause after 5 wrong tries', cost: 0, stops: ['guess'] },
  hidden: { name: 'Hide the cookie from scripts', cost: 0, stops: ['cookie'] },
  often: { name: 'Ask for a new password every month', cost: 3, stops: [] },
  minute: { name: 'Log everybody out after one minute', cost: 4, stops: ['tab'] },
} satisfies Record<string, { name: string; cost: number; stops: Threat[] }>
export type Shield = keyof typeof shields
export function fort(on: Shield[]) {
  const stopped = new Set<Threat>(on.flatMap((s) => shields[s].stops as Threat[]))
  return { stopped, bother: on.reduce((sum, s) => sum + shields[s].cost, 0) }
}
