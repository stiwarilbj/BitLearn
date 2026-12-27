// SHA-1 and SHA-256, so that commits, artifacts and lock files get their real fingerprints
const utf8 = (s: string) => new TextEncoder().encode(s)
const whole = (parts: (string | Uint8Array)[]) => {
  const all = parts.map((p) => (typeof p === 'string' ? utf8(p) : p)),
    out = new Uint8Array(all.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of all) {
    out.set(p, at)
    at += p.length
  }
  return out
}
// Both hashes read blocks of 64 bytes, with the length of the whole text at the end.
function blocks(data: Uint8Array): DataView {
  const size = Math.ceil((data.length + 9) / 64) * 64,
    out = new Uint8Array(size)
  out.set(data)
  out[data.length] = 0x80
  const view = new DataView(out.buffer)
  view.setUint32(size - 4, data.length * 8)
  view.setUint32(size - 8, Math.floor(data.length / 0x20000000))
  return view
}
const left = (x: number, n: number) => (x << n) | (x >>> (32 - n)),
  right = (x: number, n: number) => (x >>> n) | (x << (32 - n))
export const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
const out = (words: number[]) => {
  const b = new Uint8Array(words.length * 4),
    v = new DataView(b.buffer)
  words.forEach((w, i) => v.setUint32(i * 4, w >>> 0))
  return b
}
export function sha1(...parts: (string | Uint8Array)[]): Uint8Array {
  const v = blocks(whole(parts)),
    h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0],
    w: number[] = []
  for (let at = 0; at < v.byteLength; at += 64) {
    for (let i = 0; i < 80; i++)
      w[i] = i < 16 ? v.getInt32(at + i * 4) : left(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1)
    let [a, b, c, d, e] = h
    for (let i = 0; i < 80; i++) {
      const [f, k] =
        i < 20
          ? [(b & c) | (~b & d), 0x5a827999]
          : i < 40
            ? [b ^ c ^ d, 0x6ed9eba1]
            : i < 60
              ? [(b & c) | (b & d) | (c & d), 0x8f1bbcdc]
              : [b ^ c ^ d, 0xca62c1d6]
      const t = (left(a, 5) + f + e + k + w[i]) | 0
      e = d
      d = c
      c = left(b, 30)
      b = a
      a = t
    }
    ;[a, b, c, d, e].forEach((x, i) => (h[i] = (h[i] + x) | 0))
  }
  return out(h)
}
// The first bits of the roots of the first prime numbers
const primes: number[] = []
for (let n = 2; primes.length < 64; n++) if (primes.every((p) => n % p)) primes.push(n)
const bits = (x: number) => ((x - Math.floor(x)) * 2 ** 32) | 0
const rounds = primes.map((p) => bits(Math.cbrt(p)))
export function sha256(...parts: (string | Uint8Array)[]): Uint8Array {
  const v = blocks(whole(parts)),
    h = primes.slice(0, 8).map((p) => bits(Math.sqrt(p))),
    w: number[] = []
  for (let at = 0; at < v.byteLength; at += 64) {
    for (let i = 0; i < 64; i++) {
      if (i < 16) {
        w[i] = v.getInt32(at + i * 4)
        continue
      }
      const [x, y] = [w[i - 15], w[i - 2]]
      w[i] =
        (w[i - 16] +
          (right(x, 7) ^ right(x, 18) ^ (x >>> 3)) +
          w[i - 7] +
          (right(y, 17) ^ right(y, 19) ^ (y >>> 10))) |
        0
    }
    let [a, b, c, d, e, f, g, i] = h
    for (let k = 0; k < 64; k++) {
      const t =
          (i + (right(e, 6) ^ right(e, 11) ^ right(e, 25)) + ((e & f) ^ (~e & g)) + rounds[k] + w[k]) |
          0,
        u = ((right(a, 2) ^ right(a, 13) ^ right(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0
      i = g
      g = f
      f = e
      e = (d + t) | 0
      d = c
      c = b
      b = a
      a = (t + u) | 0
    }
    ;[a, b, c, d, e, f, g, i].forEach((x, k) => (h[k] = (h[k] + x) | 0))
  }
  return out(h)
}
export const digest = (...parts: (string | Uint8Array)[]) => hex(sha256(...parts))
