export type Box = { x: number; y: number; w: number; h: number; score: number }
export function overlap(a: Box, b: Box) {
  const width = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x))
  const height = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
  const common = width * height
  return common / (a.w * a.h + b.w * b.h - common)
}
// Keep indices stable so suppressed proposals can still be moved in the drawing.
export function suppress(boxes: Box[], limit: number) {
  const kept: number[] = []
  return boxes
    .map((_, i) => i)
    .sort((i, j) => boxes[j].score - boxes[i].score)
    .map((i) => {
      const by = kept.find((j) => overlap(boxes[i], boxes[j]) > limit)
      if (by === undefined) kept.push(i)
      return { i, by }
    })
}
export function stereo(baseline: number, depth: number, focal: number, error: number) {
  const disparity = (focal * baseline) / depth
  const matched = Math.round(disparity + error)
  return { disparity, matched, estimate: matched <= 0 ? null : (focal * baseline) / matched }
}
