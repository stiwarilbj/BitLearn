// The ciphers behind the simulators. They're the real ones, written to be read, and the tests compare them
// with Node’s own library. Nothing in here protects anybody’s data.

// ---- AES with a key of 16 bytes
const double = (a: number) => ((a << 1) ^ (a & 0x80 ? 0x1b : 0)) & 255
const times = (a: number, b: number) => {
  let out = 0
  for (; b; b >>= 1, a = double(a)) if (b & 1) out ^= a
  return out
}
// The table that swaps each byte for another: one over the byte, and then some bits are mixed.
export const box = Array.from({ length: 256 }, (_, a) => {
  let one = 0
  if (a) while (times(a, one) !== 1) one++
  let out = 0x63
  for (let i = 0; i < 5; i++) out ^= ((one << i) | (one >> (8 - i))) & 255
  return out
})
export const keysOf = (key: number[]) => {
  const words = [0, 1, 2, 3].map((i) => key.slice(4 * i, 4 * i + 4))
  let round = 1
  for (let i = 4; i < 44; i++) {
    let w = words[i - 1]
    if (i % 4 === 0) {
      w = [...w.slice(1), w[0]].map((b) => box[b])
      w = [w[0] ^ round, ...w.slice(1)]
      round = double(round)
    }
    words.push(words[i - 4].map((b, k) => b ^ w[k]))
  }
  return Array.from({ length: 11 }, (_, r) => words.slice(4 * r, 4 * r + 4).flat())
}
// The 16 bytes stand in columns: byte 1 is below byte 0.
export const swap = (s: number[]) => s.map((b) => box[b])
export const shift = (s: number[]) => s.map((_, i) => s[(i + 4 * (i % 4)) % 16])
export const mix = (s: number[]) =>
  s.map((_, i) => {
    const c = i - (i % 4),
      at = (k: number) => s[c + ((i + k) % 4)]
    return double(at(0)) ^ double(at(1)) ^ at(1) ^ at(2) ^ at(3)
  })
export const add = (s: number[], key: number[]) => s.map((b, i) => b ^ key[i])
// What the 16 bytes look like after every step. `skip` leaves something out.
export type Stir = { round: number; step: 'start' | 'swap' | 'shift' | 'mix' | 'key'; state: number[] }
export const stirs = (block: number[], key: number[], skip: { shift?: boolean; mix?: boolean } = {}) => {
  const keys = keysOf(key),
    out: Stir[] = [{ round: 0, step: 'start', state: block }]
  let s = add(block, keys[0])
  out.push({ round: 0, step: 'key', state: s })
  for (let round = 1; round <= 10; round++) {
    out.push({ round, step: 'swap', state: (s = swap(s)) })
    if (!skip.shift) out.push({ round, step: 'shift', state: (s = shift(s)) })
    // The last round has no mixing. It would add nothing, because anybody could undo it.
    if (!skip.mix && round < 10) out.push({ round, step: 'mix', state: (s = mix(s)) })
    out.push({ round, step: 'key', state: (s = add(s, keys[round])) })
  }
  return out
}
export const aes = (block: number[], key: number[]) => stirs(block, key).at(-1)!.state
// The same 16 bytes always give the same 16 bytes.
export const bookMode = (data: number[], key: number[]) =>
  Array.from({ length: data.length / 16 }, (_, i) => aes(data.slice(16 * i, 16 * i + 16), key)).flat()
// The cipher only scrambles a counter. What comes out is laid over the text like a one-time pad.
export const counterMode = (data: number[], key: number[], start: number[]) =>
  data
    .map((_, i) => i)
    .flatMap((i) => {
      if (i % 16) return []
      const n = i / 16,
        pad = aes([...start, n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255], key)
      return data.slice(i, i + 16).map((b, k) => b ^ pad[k])
    })

// ---- SHA-256
const primes = (n: number) => {
  const out: number[] = []
  for (let c = 2; out.length < n; c++) if (out.every((p) => c % p)) out.push(c)
  return out
}
const rest = (x: number) => Math.floor((x - Math.floor(x)) * 2 ** 32)
const first = primes(64),
  K = first.map((p) => rest(Math.cbrt(p))),
  H = first.slice(0, 8).map((p) => rest(Math.sqrt(p)))
const turn = (x: number, n: number) => (x >>> n) | (x << (32 - n))
export function sha(data: number[]): number[] {
  const long = data.length * 8,
    all = [...data, 128]
  while (all.length % 64 !== 56) all.push(0)
  for (let i = 7; i >= 0; i--) all.push(Math.floor(long / 256 ** i) & 255)
  let h = [...H]
  for (let at = 0; at < all.length; at += 64) {
    const w = Array.from(
      { length: 16 },
      (_, i) =>
        (all[at + 4 * i] << 24) |
        (all[at + 4 * i + 1] << 16) |
        (all[at + 4 * i + 2] << 8) |
        all[at + 4 * i + 3],
    )
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15],
        b = w[i - 2]
      w.push(
        (w[i - 16] +
          (turn(a, 7) ^ turn(a, 18) ^ (a >>> 3)) +
          w[i - 7] +
          (turn(b, 17) ^ turn(b, 19) ^ (b >>> 10))) |
          0,
      )
    }
    let [a, b, c, d, e, f, g, k] = h
    for (let i = 0; i < 64; i++) {
      const t = (k + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0,
        u = ((turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0
      ;[a, b, c, d, e, f, g, k] = [(t + u) | 0, a, b, c, (d + t) | 0, e, f, g]
    }
    h = h.map((x, i) => (x + [a, b, c, d, e, f, g, k][i]) | 0)
  }
  return h.flatMap((x) => [x >>> 24, (x >> 16) & 255, (x >> 8) & 255, x & 255])
}
export const bytes = (s: string) => [...new TextEncoder().encode(s)]
export const hex = (b: number[]) => b.map((x) => x.toString(16).padStart(2, '0')).join('')
export const print = (s: string) => hex(sha(bytes(s)))
export const bitsApart = (a: number[], b: number[]) =>
  a.reduce((n, x, i) => n + (x ^ b[i]).toString(2).replaceAll('0', '').length, 0)

// ---- Numbers on a clock: for secrets that are agreed in public
export const power = (base: number, up: number, clock: number) => {
  let out = 1n,
    b = BigInt(base)
  const m = BigInt(clock)
  for (let n = up; n; n = Math.floor(n / 2)) {
    if (n % 2) out = (out * b) % m
    b = (b * b) % m
  }
  return Number(out)
}
// How often does `a` have to be added until the clock shows 1?
export const undo = (a: number, clock: number) => {
  let [r, s, x, y] = [clock, a % clock, 0, 1]
  while (s) {
    const q = Math.floor(r / s)
    ;[r, s] = [s, r - q * s]
    ;[x, y] = [y, x - q * y]
  }
  return r === 1 ? ((x % clock) + clock) % clock : 0
}

// ---- Letters
export const alphabet = 'abcdefghijklmnopqrstuvwxyz'
export const moved = (text: string, by: number) =>
  text.replace(/[a-z]/g, (c) => alphabet[(alphabet.indexOf(c) + by + 260) % 26])
// How often each letter turns up in a hundred letters of ordinary English
export const usual: Record<string, number> = {
  a: 8.2,
  b: 1.5,
  c: 2.8,
  d: 4.3,
  e: 12.7,
  f: 2.2,
  g: 2,
  h: 6.1,
  i: 7,
  j: 0.15,
  k: 0.8,
  l: 4,
  m: 2.4,
  n: 6.7,
  o: 7.5,
  p: 1.9,
  q: 0.1,
  r: 6,
  s: 6.3,
  t: 9.1,
  u: 2.8,
  v: 1,
  w: 2.4,
  x: 0.15,
  y: 2,
  z: 0.07,
}
export const counted = (text: string) =>
  [...alphabet].map((c) => [...text].filter((x) => x === c).length)
