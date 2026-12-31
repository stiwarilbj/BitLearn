import {
  ink,
  blue,
  mint,
  sun,
  coral,
  fog,
  violet,
  fmt,
  each,
  text,
  box,
  dot,
  link,
  track,
} from './diagram'
function bars(title: string, ...items: [string, number][]) {
  const scale = Math.max(0.001, ...items.map(([, v]) => Math.abs(v)))
  const signed = items.some(([, v]) => v < 0)
  const start = signed ? 192 : 115
  return (
    <>
      {text(180, 23, title, 14)}
      {items.map(([name, v], i) => {
        const y = 40 + i * (120 / items.length),
          n = (v / scale) * (signed ? 76 : 153)
        return (
          <g key={name}>
            {text(59, y + 17, name, 12)}
            {box(114, y, 156, 24, fog)}
            {box(start + Math.min(n, 0), y, Math.abs(n), 24, v < 0 ? coral : [blue, mint, violet][i])}
            {signed && link(start, y - 2, start, y + 26)}
            {text(313, y + 17, fmt(v))}
          </g>
        )
      })}
    </>
  )
}
function shares(title: string, a: string, b: string, p: number) {
  return (
    <>
      {text(180, 24, title, 14)}
      {track(
        64,
        [
          [p, blue],
          [1 - p, mint],
        ],
        1,
      )}
      {link(22 + p * 316, 48, 22 + p * 316, 99)}
      {dot(22 + p * 316, 48, sun, 5)}
      {[a, b].map((label, i) => (
        <g key={i}>
          {box(22 + 164 * i, 109, 152, 43, i ? mint : blue, 10)}
          {text(98 + 164 * i, 126, label)}
          {text(98 + 164 * i, 143, fmt(100 * (i ? 1 - p : p)) + '%')}
        </g>
      ))}
    </>
  )
}
function steps(title: string, values: number[], label: string, selected = values.length - 1) {
  const max = Math.max(0.00001, ...values),
    min = Math.min(0, ...values),
    w = 306 / Math.max(1, values.length - 1)
  const y = (v: number) => 123 - ((v - min) / (max - min)) * 73
  return (
    <>
      {text(180, 23, title, 14)}
      {link(21, y(0), 339, y(0), '#91a2c4', 1)}
      {values.map((v, i) => (
        <g key={i}>
          {i > 0 && link(27 + (i - 1) * w, y(values[i - 1]), 27 + i * w, y(v), '#6446bd', 3)}
          {dot(27 + i * w, y(v), i === selected ? sun : mint, i === selected ? 7 : 4)}
          {text(27 + i * w, 146, i, 11)}
        </g>
      ))}
      {text(180, 163, label, 11)}
    </>
  )
}
function flow(title: string, ...items: [string, number | string][]) {
  return (
    <>
      {text(180, 24, title, 14)}
      {items.map(([name, v], i) => (
        <g key={name}>
          {i > 0 && (
            <path
              d={'M' + (i * 115 - 10) + ' 95h24m-7 -6l7 6 -7 6'}
              stroke={ink}
              fill="none"
              strokeWidth="2.5"
            />
          )}
          {box(i * 115 + 16, 58, 98, 74, [blue, sun, mint][i], 13)}
          {text(i * 115 + 65, 84, name, 12)}
          {text(i * 115 + 65, 111, typeof v === 'number' ? fmt(v) : v, 16)}
        </g>
      ))}
    </>
  )
}
function grid(
  title: string,
  w: number,
  h: number,
  filled: (i: number, j: number) => boolean,
  note: string,
) {
  const size = Math.min(27, 245 / w, 104 / h)
  return (
    <>
      {text(180, 22, title, 14)}
      {each(h).map((j) =>
        each(w).map((i) => (
          <g key={j * w + i}>
            {box(
              181 + (i - w / 2) * size,
              85 + (j - h / 2) * size,
              size - 2,
              size - 2,
              filled(i, j) ? mint : fog,
              2,
            )}
          </g>
        )),
      )}
      {text(180, 155, note)}
    </>
  )
}
export { bars, shares, steps, flow, grid }
