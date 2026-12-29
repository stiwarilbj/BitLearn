export const presets = {
  Blur: [1, 2, 1, 2, 4, 2, 1, 2, 1],
  Sharpen: [0, -1, 0, -1, 5, -1, 0, -1, 0],
  Emboss: [-2, -1, 0, -1, 1, 1, 0, 1, 2],
  Identity: [0, 0, 0, 0, 1, 0, 0, 0, 0],
}
export const filters = ['Kernel', 'Edges', 'Mask', 'Dilate', 'Erode', 'Sample', 'Posterize'] as const
export type Filter = (typeof filters)[number]
export function processFrame(
  src: Uint8ClampedArray,
  width: number,
  mode: Filter,
  kernel: number[],
  cutoff: number,
  size: number,
) {
  const out = new Uint8ClampedArray(src.length),
    height = src.length / width / 4
  const loc = (x: number, y: number) =>
    4 * (Math.min(width - 1, Math.max(x, 0)) + Math.min(height - 1, Math.max(0, y)) * width)
  const sum = kernel.reduce((v, w) => v + w, 0) || 1
  const gray = (i: number) => 0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const at = loc(x, y)
      out[at + 3] = 255
      if (mode === 'Sample' || mode === 'Posterize') {
        const sample = loc(x - (x % size), y - (y % size))
        for (let c = 0; c < 3; c++)
          out[at + c] =
            mode === 'Sample' ? src[sample + c] : (Math.round((src[at + c] * size) / 255) * 255) / size
      } else if (mode === 'Kernel') {
        for (let c = 0; c < 3; c++) {
          let val = 0
          for (let k = 0; k < 9; k++)
            val += kernel[k] * src[loc(x + (k % 3) - 1, y + Math.floor(k / 3) - 1) + c]
          out[at + c] = val / sum
        }
      } else {
        let v = gray(at)
        if (mode === 'Edges') {
          let dx = 0,
            dy = 0
          for (let j = -1; j <= 1; j++)
            for (let i = -1; i <= 1; i++) {
              const t = gray(loc(x + i, y + j))
              dx += i * (j === 0 ? 2 : 1) * t
              dy += j * (i === 0 ? 2 : 1) * t
            }
          v = Math.sqrt(dx * dx + dy * dy)
        } else if (mode !== 'Mask') {
          for (let j = -size; j <= size; j++)
            for (let i = -size; i <= size; i++) {
              const t = gray(loc(x + i, y + j))
              v = mode === 'Dilate' ? Math.max(v, t) : Math.min(v, t)
            }
        }
        out[at] = out[at + 1] = out[at + 2] = v >= cutoff ? 255 : 0
      }
    }
  return out
}
