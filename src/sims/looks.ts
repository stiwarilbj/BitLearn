// How a screen looks: what stands out, what belongs together, and which colors can be told apart.
// The weights are simple rules of thumb, chosen so that their effects are easy to see.

// Bigger things draw the eye, and so does a loud color, as long as few others are loud as well.
export function glance(sizes: number[], loud: boolean[], place: number[]) {
  const many = loud.filter(Boolean).length
  const pull = sizes.map((s, i) => s ** 1.7 * (loud[i] ? 1 + 4 / many : 1) * place[i])
  const all = pull.reduce((a, b) => a + b, 0)
  const share = pull.map((p) => (100 * p) / all)
  const order = share.map((_, i) => i).sort((a, b) => share[b] - share[a])
  return { share, order }
}
// Of 20 people, how many connect a label with the right field? It depends on the two distances.
export const matched = (inside: number, between: number, frame: boolean) =>
  frame ? 20 : Math.round(20 / (1 + Math.exp(-5.5 * (Math.log(between / inside) - 0.12))))
// Left edges that differ by less than 3 pixels look the same.
export function edges(at: number[]) {
  const seen: number[] = []
  for (const x of [...at].sort((a, b) => a - b)) if (!seen.some((s) => x - s < 3)) seen.push(x)
  return seen
}
export const wander = (at: number[]) => at.slice(1).reduce((n, x, i) => n + Math.abs(x - at[i]), 0)

export type Color = [hue: number, strength: number, light: number]
export type Rgb = [number, number, number]
export function rgb([h, s, l]: Color): Rgb {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [f(0), f(8), f(4)]
}
const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const curved = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)
export const light = (c: Rgb) => {
  const [r, g, b] = c.map(linear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
// The formula of the accessibility guidelines. Glare adds the same amount of light to both colors.
export function contrast(a: Rgb, b: Rgb, glare = 0) {
  const [x, y] = [light(a), light(b)].sort((p, q) => q - p)
  return (x + 0.05 + glare) / (y + 0.05 + glare)
}
export const hex = (c: Rgb) =>
  '#' +
  c
    .map((v) =>
      Math.round(255 * Math.min(1, Math.max(0, v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
export type Eyes = 'usual' | 'noRed' | 'noGreen' | 'noBlue' | 'gray'
// What is left of a color without one of the three kinds of cones (Machado and others, 2009)
const cones: Record<Exclude<Eyes, 'usual' | 'gray'>, number[]> = {
  noRed: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  noGreen: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  noBlue: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
}
export function seen(c: Rgb, eyes: Eyes): Rgb {
  if (eyes === 'usual') return c
  if (eyes === 'gray') {
    const v = curved(light(c))
    return [v, v, v]
  }
  const v = c.map(linear),
    m = cones[eyes]
  return [0, 3, 6].map((r) =>
    curved(Math.min(1, Math.max(0, m[r] * v[0] + m[r + 1] * v[1] + m[r + 2] * v[2]))),
  ) as Rgb
}
export const parse = (s: string): Rgb =>
  [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as Rgb
// Distance between two colors as people see it, in the Lab color space
export function apart(a: Rgb, b: Rgb) {
  const lab = (c: Rgb) => {
    const [r, g, b] = c.map(linear)
    const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
    const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505),
      y = f(0.2126 * r + 0.7152 * g + 0.0722 * b),
      z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089)
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
  }
  const [p, q] = [lab(a), lab(b)]
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
}
export const palettes = {
  traffic: ['#5a9e2f', '#d98a1f', '#d2452e', '#8c8c8c'],
  blue: ['#1f6fd6', '#f2b134', '#a8320a', '#8f97a3'],
  steps: ['#0b3c8c', '#4d8be0', '#a9c8f5', '#e3e8f0'],
}
export type Palette = keyof typeof palettes
export function alike(name: Palette, eyes: Eyes) {
  const all = palettes[name].map((c) => seen(parse(c), eyes)),
    pairs: number[][] = []
  for (let i = 0; i < all.length; i++)
    for (let j = i + 1; j < all.length; j++) if (apart(all[i], all[j]) < 21) pairs.push([i, j])
  return pairs
}
