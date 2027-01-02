// AES for the programs in JavaScript. It runs before the reader’s own lines.
export const aes = `
const double = (a) => ((a << 1) ^ (a & 128 ? 27 : 0)) & 255
const times = (a, b) => { let o = 0; for (; b; b >>= 1, a = double(a)) if (b & 1) o ^= a; return o }
const table = Array.from({ length: 256 }, (_, a) => {
  let one = 0
  if (a) while (times(a, one) !== 1) one++
  let o = 99
  for (let i = 0; i < 5; i++) o ^= ((one << i) | (one >> (8 - i))) & 255
  return o
})
function roundKeys(key) {
  const w = [0, 1, 2, 3].map((i) => key.slice(4 * i, 4 * i + 4))
  for (let i = 4, r = 1; i < 44; i++) {
    let x = w[i - 1]
    if (i % 4 === 0) {
      x = [x[1], x[2], x[3], x[0]].map((b) => table[b])
      x[0] ^= r
      r = double(r)
    }
    w.push(w[i - 4].map((b, k) => b ^ x[k]))
  }
  return w
}
const letters = (text) => Array.from({ length: 16 }, (_, i) => String(text).charCodeAt(i) || 0)
function aes(block, key) {
  const w = roundKeys(key)
  let s = block.map((b, i) => b ^ w[i >> 2][i % 4])
  for (let r = 1; r <= 10; r++) {
    s = s.map((_, i) => table[s[(i + 4 * (i % 4)) % 16]])
    if (r < 10) s = s.map((_, i) => {
      const c = i - (i % 4), a = s[c + ((i + 1) % 4)]
      return double(s[i]) ^ double(a) ^ a ^ s[c + ((i + 2) % 4)] ^ s[c + ((i + 3) % 4)]
    })
    s = s.map((b, i) => b ^ w[4 * r + (i >> 2)][i % 4])
  }
  return s
}
const hex = (bytes) => bytes.map((b) => b.toString(16).padStart(2, '0')).join('')
`
