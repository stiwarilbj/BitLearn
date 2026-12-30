const ink = '#18223a',
  blue = '#79bbff',
  mint = '#42ceac',
  sun = '#ffce56',
  coral = '#ff8d7e',
  fog = '#dbe4f6',
  violet = '#ad9aff'
const fmt = (x: number) => +x.toFixed(3)
const each = (n: number) => Array.from({ length: n }, (_, i) => i)
const text = (x: number, y: number, s: string | number, size = 13) => (
  <text x={x} y={y} fontSize={size} textAnchor="middle" fill={ink} fontWeight="bold">
    {s}
  </text>
)
const box = (x: number, y: number, w: number, h: number, c = blue, r = 4) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={c} />
)
const dot = (x: number, y: number, c = sun, r = 6) => (
  <circle cx={x} cy={y} r={r} fill={c} stroke={ink} strokeWidth="1.8" />
)
const link = (x: number, y: number, u: number, v: number, c = ink, w = 2) => (
  <line x1={x} y1={y} x2={u} y2={v} stroke={c} strokeWidth={w} strokeLinecap="round" />
)
const track = (top: number, vs: [number, string][], total: number) => {
  let start = 0
  return (
    <>
      {box(22, top, 316, 24, fog)}
      {vs.map(([v, c], i) => {
        const x = start
        start += v
        return <g key={i}>{box(22 + (316 * x) / total, top, (316 * v) / total, 24, c, 3)}</g>
      })}
    </>
  )
}
function strip(
  y: number,
  count: number,
  color: (i: number) => string,
  value: (i: number) => number | string = (i) => i + 1,
) {
  const w = Math.min(38, 316 / count)
  return each(count).map((i) => (
    <g key={i}>
      {box(180 - (w * count) / 2 + w * i + 1, y, w - 2, 24, color(i))}
      {text(180 - (w * count) / 2 + w * (i + 0.5), y + 17, value(i), 12)}
    </g>
  ))
}
export { ink, blue, mint, sun, coral, fog, violet, fmt, each, text, box, dot, link, track, strip }
