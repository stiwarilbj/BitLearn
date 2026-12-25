import { bell, dice } from './goal.ts'

// Models for “Bits on a Wire”. The views are in Wire.tsx.

export const bitsOf = (text: string) =>
  [...text].flatMap((c) => [...c.charCodeAt(0).toString(2).padStart(8, '0')].map(Number))
export const textOf = (bits: number[]) =>
  Array.from({ length: Math.floor(bits.length / 8) }, (_, i) => {
    const n = parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2)
    return n >= 32 && n < 127 ? String.fromCharCode(n) : '\uFFFD'
  }).join('')
// The chance that a bell curve reaches further than z
export function tail(z: number): number {
  if (z < 0) return 1 - tail(-z)
  const t = 1 / (1 + 0.3275911 * (z / Math.SQRT2)),
    poly =
      t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))))
  return Math.max(1e-30, (poly * Math.exp((-z * z) / 2)) / 2)
}

// ——— High or low? Voltages with noise, and a line between them
export function hear(bits: number[], swing: number, noise: number, line: number, seed: number) {
  const roll = dice(seed)
  const volts = bits.map((b) => b * swing + noise * bell(roll)),
    read = volts.map((v) => (v > line * swing ? 1 : 0))
  const low = line * swing,
    high = (1 - line) * swing,
    chance = noise ? (tail(low / noise) + tail(high / noise)) / 2 : swing ? 0 : 0.5
  return { volts, read, wrong: read.filter((r, i) => r !== bits[i]).length, chance }
}
// "1 in 40,000"
export function odds(chance: number) {
  if (chance <= 1e-12) return 'practically never'
  const n = 1 / chance
  if (n < 1000) return '1 in ' + Math.max(2, Math.round(n))
  const unit = 10 ** (Math.floor(Math.log10(n)) - 1)
  const nice = Math.round(n / unit) * unit
  return (
    '1 in ' +
    (nice >= 1e9
      ? +(nice / 1e9).toPrecision(2) + ' billion'
      : nice >= 1e6
        ? +(nice / 1e6).toPrecision(2) + ' million'
        : nice.toLocaleString('en-US'))
  )
}

// ——— When do you look? Two clocks that don’t quite agree
export const four = [
  '11110 01001 10100 10101 01010 01011 01110 01111 10010 10011 10110 10111 11010 11011 11100 11101',
][0].split(' ')
export type Line = 'plain' | 'both' | 'four'
export const quiet = [...'1000000000000001'].map(Number)
export const busy = [...'1011001110100101'].map(Number)
export function encode(bits: number[], how: Line) {
  if (how === 'both') return bits.flatMap((b) => (b ? [0, 1] : [1, 0]))
  if (how === 'four')
    return Array.from({ length: bits.length / 4 }, (_, i) =>
      [...four[parseInt(bits.slice(i * 4, i * 4 + 4).join(''), 2)]].map(Number),
    ).flat()
  return bits
}
// The receiver counts from the last edge it saw. The longer nothing changes, the further it is off.
export function listen(cells: number[], off: number) {
  let edge = 0
  const looks = cells.map((_, i) => {
    if (i && cells[i] !== cells[i - 1]) edge = i
    return edge + (i - edge + 0.5) * (1 + off / 100)
  })
  const read = looks.map((t) => cells[Math.min(cells.length - 1, Math.floor(t))])
  let run = 1,
    longest = 1
  cells.forEach((c, i) => {
    run = i && c === cells[i - 1] ? run + 1 : 1
    longest = Math.max(longest, run)
  })
  const wrong = looks.map((t, i) => Math.floor(t) !== i)
  return { looks, read, wrong, count: wrong.filter(Boolean).length, longest }
}
export const extra = { plain: 0, both: 100, four: 25 }

// ——— Dots on a map: several bits in one signal
export const dense = [2, 4, 6, 8, 10] as const
export const snrAt = (meters: number) => 42 - 30 * Math.log10(Math.max(1, meters) / 2.5)
export function starChance(bits: number, db: number) {
  const m = 2 ** bits,
    snr = 10 ** (db / 10),
    side = 2 * (1 - 1 / Math.sqrt(m)) * tail(Math.sqrt((3 * snr) / (m - 1)))
  return 1 - (1 - side) ** 2
}
// 20 million signals per second, in packets of 1,500 bytes. Error correction repairs up to 1.5% of them.
export function carried(bits: number, db: number) {
  const bad = starChance(bits, db),
    rest = Math.max(0, bad - 0.015),
    lost = 1 - (1 - rest) ** (12000 / bits / 40)
  return { rate: 20 * bits * (1 - lost), lost, bad }
}
export function stars(bits: number, db: number, count: number, seed: number) {
  const side = 2 ** (bits / 2),
    roll = dice(seed),
    unit = Math.sqrt((3 / (2 * (side * side - 1))) * 1),
    sigma = Math.sqrt(1 / (2 * 10 ** (db / 10)))
  return Array.from({ length: count }, () => {
    const [i, j] = [Math.floor(roll() * side), Math.floor(roll() * side)]
    const spot = (k: number) => (2 * k - side + 1) * unit
    const [x, y] = [spot(i) + sigma * bell(roll), spot(j) + sigma * bell(roll)]
    const near = (v: number) => Math.max(0, Math.min(side - 1, Math.round((v / unit + side - 1) / 2)))
    return { x, y, ok: near(x) === i && near(y) === j }
  })
}

// ——— Where does it begin? A mark, and a zero that hides false ones
export const flag = '01111110'
export const stuff = (bits: string) => bits.replace(/11111/g, '111110')
export const unstuff = (bits: string) => bits.replace(/111110/g, '11111')
export function frameUp(bits: string, stuffed: boolean) {
  const inside = stuffed ? stuff(bits) : bits,
    line = flag + inside + flag
  // The receiver knows nothing but the line. Whatever stands between two marks is a message.
  const parts = line
    .split(flag)
    .filter(Boolean)
    .map((p) => (stuffed ? unstuff(p) : p))
  return { line, inside, parts, same: parts.length === 1 && parts[0] === bits }
}
export const markers = (bits: string) => bits.split(flag).length - 1

// ——— Is it still the same? Three ways to notice a change
export const parity = (bytes: number[]) =>
  bytes.reduce((n, b) => n ^ [...b.toString(2)].filter((c) => c === '1').length, 0) & 1
export const sum8 = (bytes: number[]) => {
  let n = bytes.reduce((a, b) => a + b, 0)
  while (n > 255) n = (n & 255) + (n >> 8)
  return n
}
export const crc8 = (bytes: number[]) =>
  bytes.reduce((crc, b) => {
    let c = crc ^ b
    for (let i = 0; i < 8; i++) c = c & 128 ? ((c << 1) ^ 0x07) & 255 : c << 1
    return c
  }, 0)
export const checks = { parity, sum: sum8, crc: crc8 }

// ——— Repair without asking: three circles, seven bits
// Bits 0 to 3 carry the message. Each circle holds four bits, and an even number of them are ones.
export const rings = [
  [0, 1, 3, 4],
  [0, 2, 3, 5],
  [1, 2, 3, 6],
]
export function protect(data: number[]) {
  const bit = (i: number[]) => i.reduce((n, k) => n ^ data[k], 0)
  return [...data, bit([0, 1, 3]), bit([0, 2, 3]), bit([1, 2, 3])]
}
export function mend(bits: number[]) {
  const odd = rings.map((r) => r.reduce((n, k) => n ^ bits[k], 0) === 1)
  const guilty = odd.some(Boolean)
    ? bits.findIndex((_, i) => rings.every((r, k) => r.includes(i) === odd[k]))
    : -1
  return { odd, guilty, fixed: bits.map((b, i) => (i === guilty ? 1 - b : b)) }
}

// ——— How far can it go? A budget in decibels
export type Medium = 'copper' | 'near' | 'far' | 'air'
export const media: Record<Medium, { name: string; km: number; send: number; need: number }> = {
  // Loss per kilometer, power of the sender and what the receiver needs, in dB and dBm
  copper: { name: 'Copper pair', km: 220, send: 4, need: -20 },
  near: { name: 'Fiber, 1,310 nm', km: 0.35, send: 0, need: -24 },
  far: { name: 'Fiber, 1,550 nm', km: 0.2, send: 0, need: -24 },
  air: { name: 'Radio, 5 GHz', km: 0, send: 23, need: -72 },
}
// Two plugs at the ends, and a splice every four kilometers
export function budget(kind: Medium, km: number, plugs = 2, amps = 0) {
  const m = media[kind],
    fiber = kind === 'near' || kind === 'far'
  const lossTo = (x: number) =>
    kind === 'air'
      ? 106.9 + 20 * Math.log10(Math.max(0.01, x)) - 46
      : m.km * x + (fiber ? 0.1 * Math.floor(x / 4) + plugs * 0.5 : plugs * 0.3)
  const gain = (x: number) => {
    let up = 0
    for (let i = 1; i <= amps; i++) if (x >= (km * i) / (amps + 1)) up += 18
    return up
  }
  const level = (x: number) => Math.min(m.send, m.send - lossTo(x) + gain(x))
  return { level, left: level(km), margin: level(km) - m.need, loss: lossTo(km) }
}

// ——— A link across the valley: two kilometers with trees, rain and a budget in dollars
export type Band = 'five' | 'sixty' | 'fiber' | 'mobile'
export const bands: Record<
  Band,
  { name: string; ghz: number; mhz: number; send: number; radio: number }
> = {
  five: { name: '5 GHz radio', ghz: 5.8, mhz: 40, send: 16, radio: 340 },
  sixty: { name: '60 GHz radio', ghz: 60, mhz: 2000, send: 10, radio: 800 },
  fiber: { name: 'Fiber in a trench', ghz: 0, mhz: 0, send: 0, radio: 900 },
  mobile: { name: 'Mobile network', ghz: 0, mhz: 0, send: 0, radio: 250 },
}
export const valley = { km: 2, trees: 8 }
// Rough values for rain in dB per kilometer
const soak = (ghz: number, mm: number) => (ghz > 30 ? 0.75 * mm ** 0.76 : 0.0015 * mm ** 1.1)
export function link(band: Band, dish: number, mast: number, rain: number) {
  const b = bands[band],
    { km, trees } = valley
  if (band === 'fiber') return { rate: 10000, cost: 60000 + 2 * b.radio, clear: 1, need: 0, snr: 60 }
  if (band === 'mobile') return { rate: 45, cost: b.radio, clear: 1, need: 0, snr: 12 }
  // The beam is as thick as a balloon in the middle. Most of it has to pass above the trees.
  const balloon = 8.66 * Math.sqrt(km / b.ghz),
    need = trees + 0.6 * balloon,
    clear = Math.max(0, Math.min(1, (mast - trees + 0.6 * balloon) / (1.2 * balloon)))
  const spread = 92.45 + 20 * Math.log10(b.ghz) + 20 * Math.log10(km),
    aim = 17.8 + 20 * Math.log10(dish / 100) + 20 * Math.log10(b.ghz),
    air = (b.ghz > 30 ? 15 : 0.01) * km + soak(b.ghz, rain) * km
  const got = b.send + 2 * aim - spread - air - 26 * (1 - clear),
    floor = -174 + 10 * Math.log10(b.mhz * 1e6) + 7,
    snr = got - floor
  const perHertz = snr < 3 ? 0 : Math.min(6, 0.6 * Math.log2(1 + 10 ** ((snr - 3) / 10)))
  return {
    rate: Math.min(band === 'sixty' ? 1000 : 1e9, b.mhz * perHertz),
    cost: 2 * (b.radio + 2.2 * dish + 95 * mast),
    clear,
    need,
    snr,
  }
}
