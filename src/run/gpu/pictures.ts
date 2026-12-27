// The motifs of the workshop. Each one is a function from a place between 0 and 1 to a color, so it can be
// laid with as many stones as somebody likes.
export type Motif = 'fish' | 'sun' | 'bird'
export const stones = {
  sea: 0x3f7de8,
  deep: 0x2450a8,
  foam: 0xbfe0ff,
  sand: 0xf3d9a4,
  sun: 0xffcf4a,
  glow: 0xffe9a8,
  coral: 0xff7f5c,
  red: 0xd8472f,
  ink: 0x15171b,
  white: 0xfffdf6,
  leaf: 0x2f9e5b,
  sky: 0x9fd4ff,
  plum: 0x8f5bd8,
}
const oval = (x: number, y: number, a: number, b: number, rx: number, ry: number) =>
  ((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 < 1
export const motifs: Record<Motif, (x: number, y: number) => number> = {
  fish: (x, y) => {
    if (oval(x, y, 0.29, 0.44, 0.035, 0.045)) return stones.ink
    if (oval(x, y, 0.3, 0.43, 0.065, 0.085)) return stones.white
    if (oval(x, y, 0.42, 0.5, 0.28, 0.27))
      return Math.floor((x + 0.02) * 9) % 3 === 2 ? stones.sun : stones.coral
    if (x > 0.64 && x < 0.86 && Math.abs(y - 0.5) < (x - 0.62) * 1.15) return stones.red
    if (y > 0.86 + 0.03 * Math.sin(x * 14)) return stones.sand
    if (oval(x, y, 0.13, 0.22, 0.035, 0.05) || oval(x, y, 0.18, 0.09, 0.025, 0.035)) return stones.foam
    return Math.sin(x * 9 + y * 25) > 0.55 ? stones.deep : stones.sea
  },
  sun: (x, y) => {
    const dx = x - 0.5,
      dy = (y - 0.42) * 0.8,
      far = Math.hypot(dx, dy)
    if (y > 0.78) return Math.sin(x * 22 + y * 40) > 0.3 ? stones.deep : stones.sea
    if (far < 0.17) return stones.sun
    if (far < 0.34 && Math.cos(Math.atan2(dy, dx) * 12) > 0.35) return stones.coral
    return far < 0.4 ? stones.glow : stones.sky
  },
  bird: (x, y) => {
    if (oval(x, y, 0.66, 0.33, 0.022, 0.03)) return stones.ink
    if (x > 0.74 && x < 0.86 && Math.abs(y - 0.37) < (0.86 - x) * 0.45) return stones.sun
    if (oval(x, y, 0.65, 0.35, 0.12, 0.14)) return stones.plum
    if (oval(x, y, 0.43, 0.52, 0.2, 0.13) && y > 0.42) return stones.sea
    if (oval(x, y, 0.47, 0.52, 0.27, 0.21)) return stones.plum
    if (x < 0.27 && x > 0.08 && Math.abs(y - 0.55 - (0.27 - x) * 0.5) < 0.07) return stones.sea
    if (y > 0.72 && y < 0.86 && (Math.abs(x - 0.44) < 0.014 || Math.abs(x - 0.54) < 0.014))
      return stones.coral
    if (y > 0.84 && y < 0.92) return 0x8a5a32
    if (oval(x, y, 0.16, 0.8, 0.09, 0.06) || oval(x, y, 0.86, 0.79, 0.08, 0.055)) return stones.leaf
    return stones.glow
  },
}
// One color per stone, row by row
export const lay = (motif: Motif, wide: number, high: number) =>
  Array.from({ length: wide * high }, (_, i) =>
    motifs[motif](((i % wide) + 0.5) / wide, (Math.floor(i / wide) + 0.5) / high),
  )
export const css = (c: number) => '#' + (c & 0xffffff).toString(16).padStart(6, '0')
