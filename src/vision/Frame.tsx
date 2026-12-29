import type { Art } from '../read/model'
import type { ReactNode } from 'react'

type Props = Extract<Art, { art: 'cvFrame' }>
const ink = '#192d4c',
  blue = '#558be9',
  mint = '#37c8a7',
  hot = '#ff7758',
  sun = '#ffca47',
  paper = '#ffffff',
  gray = '#cedced'
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const shade = (n: number) => 'rgb(' + [n, n, n].join(',') + ')'
const line = (x: number, y: number, u: number, v: number, color = ink, width = 2, dash = false) => (
  <line
    x1={x}
    y1={y}
    x2={u}
    y2={v}
    stroke={color}
    strokeWidth={width}
    strokeDasharray={dash ? '5 4' : undefined}
    strokeLinecap="round"
  />
)
const dot = (x: number, y: number, r = 5, color = sun) => (
  <circle cx={x} cy={y} r={r} fill={color} stroke={ink} strokeWidth={1.6} />
)
const box = (x: number, y: number, w: number, h: number, color = blue, stroke = 'none') => (
  <rect
    x={x}
    y={y}
    width={w}
    height={h}
    rx={Math.min(w / 4, 3)}
    fill={color}
    stroke={stroke}
    strokeWidth={2}
  />
)
const txt = (x: number, y: number, t: string | number) => (
  <text x={x} y={y} textAnchor="middle" fill={ink} fontSize={12} fontWeight={700}>
    {t}
  </text>
)
function stripe(values: number[], y: number, highlight = -1) {
  const w = 288 / values.length
  return values.map((v, i) => (
    <g key={i}>{box(36 + w * i, y, w - 2, 32, shade(v), highlight === i ? hot : gray)}</g>
  ))
}
function pair(a: number, b: number, first: string, last: string, colors = [blue, mint]) {
  return (
    <>
      {[a, b].map((f, i) => (
        <g key={i}>
          {box(36, 50 + i * 47, 288, 19, gray)}
          {box(36, 50 + i * 47, 288 * f, 19, colors[i])}
          {txt(180, 43 + i * 47, i ? last : first)}
        </g>
      ))}
    </>
  )
}
const aim = (x: number, y: number, u: number, v: number, c = hot) => (
  <>
    {line(x, y, u, v, c, 3)}
    <path
      d="M-9 -5 L1 0 L-9 5Z"
      fill={c}
      transform={`translate(${u} ${v}) rotate(${(Math.atan2(v - y, u - x) * 180) / Math.PI})`}
    />
  </>
)
const curve = (f: (t: number) => number, c = blue) => (
  <polyline
    points={range(101)
      .map((i) => 32 + i * 2.96 + ',' + (119 - 85 * f(i / 100)))
      .join(' ')}
    fill="none"
    stroke={c}
    strokeWidth={2.8}
  />
)
// Every drawing takes its inputs from the same two samples as the Python example.
function scene({ index: n, a, b, result: r }: Props): ReactNode {
  if (n === 0)
    return (
      <>
        {stripe(
          range(12).map((i) => Math.min(255, (a * b * i) / 8)),
          56,
          8,
        )}
        {txt(180, 43, 'Increasing light across the sensor')}
        {txt(180, 111, 'Orange outline · sampled pixel')}
      </>
    )
  if (n === 1)
    return (
      <>
        {range(20).map((i) => (
          <g key={i}>
            {box(30 + i * 15, 120 - a, 10, a, blue)}
            {line(
              35 + i * 15,
              120 - a - Math.sqrt(a + b * b),
              35 + i * 15,
              120 - a + Math.sqrt(a + b * b),
              hot,
              3,
            )}
          </g>
        ))}
        {txt(180, 146, 'Blue · signal     Coral · one σ each way')}
      </>
    )
  if (n === 2)
    return (
      <>
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${40 + 157 * i} 35)`}>
            {box(0, 0, 124, 77, paper, ink)}
            {range(15).map((k) => (
              <g key={k} opacity={i ? 0.115 : 1}>
                {[0, 15, 38, 53, 70].map((x) => (
                  <rect
                    key={x}
                    x={10 + x + (i ? (r * 4 * k) / 14 : 0)}
                    y={9}
                    height={59}
                    width={x % 2 ? 4 : 9}
                    fill={ink}
                  />
                ))}
              </g>
            ))}
            {txt(62, 96, i ? 'Integrated' : 'Instant')}
          </g>
        ))}
      </>
    )
  if (n === 3)
    return (
      <>
        {[60, a, b, 180, r].map((v, i) => {
          const x = [180, 129, 231, 180, 180][i],
            y = [32, 76, 76, 120, 76][i]
          return (
            <g key={i}>
              {box(x - 22, y - 18, 44, 36, 'rgb(20,' + v + ',67)', i === 4 ? hot : ink)}
              <text x={x} y={y + 4} fontWeight={800} fill={v > 155 ? ink : paper} textAnchor="middle">
                {v}
              </text>
            </g>
          )
        })}
      </>
    )
  if (n === 4)
    return (
      <>
        {[a, b, r].map((v, i) => (
          <g key={i}>
            {box(30 + 104 * i, 30, 92, 70, 'rgb(' + v + ',120,120)', ink)}
            {txt(76 + i * 104, 120, ['Scene', 'Gray card', 'Adjusted'][i])}
          </g>
        ))}
      </>
    )
  if (n === 5 || n === 6) {
    const vals = range(13).map((i) =>
      n === 5 ? a + ((b - a) * i) / 12 : Math.min(255, Math.max(0, a + (i - 6) * 10)),
    )
    const fixed = vals.map((v, i) =>
      n === 5
        ? ((a ** 2.2 * (12 - i) + b ** 2.2 * i) / 12) ** (1 / 2.2)
        : (Math.round((v * (2 ** b - 1)) / 255) * 255) / (2 ** b - 1),
    )
    return (
      <>
        {txt(180, 32, n === 5 ? 'Mix codes' : 'Source ramp')}
        {stripe(vals, 38, 6)}
        {stripe(fixed, 80, 6)}
        {txt(180, 130, n === 5 ? 'Mix light' : 'Quantized ramp')}
      </>
    )
  }
  if (n === 7) {
    const wave = (x: number) => 0.5 + 0.46 * Math.cos(x * a * 2 * Math.PI)
    return (
      <>
        {curve(wave, gray)}
        {curve((x) => wave((x * r) / a), blue)}
        {range(b + 1).map((i) => (
          <g key={i}>{dot(32 + (i * 296) / b, 119 - 85 * wave(i / b), 4)}</g>
        ))}
        {txt(180, 141, 'Gray · original     Blue · apparent pattern')}
      </>
    )
  }
  if (n === 8 || n === 9 || n === 13 || n === 14 || n === 38) {
    const before =
      n === 8 ? [40, b] : n === 9 ? [240, 0] : n === 13 ? [0, a] : n === 14 ? [140, a] : [80, 200]
    return (
      <>
        {stripe(before, 29)}
        {n === 9 ? (
          <>
            {box(36, 67, 288, 10, gray)}
            {box(36, 67, 288 * Math.min(1, a / b), 10, sun)}
          </>
        ) : (
          line(180, 65, 180, 83, ink)
        )}
        {stripe([r], 85)}
        {txt(
          180,
          136,
          ['Interpolated', 'Area average'][n - 8] ??
            (n === 13 ? 'Filtered center' : n === 14 ? 'Sharpened center' : 'Feathered seam'),
        )}
      </>
    )
  }
  if (n === 10 || n === 12) {
    const vals = n === 10 ? [30, a, 90] : [70, b, a, 100, 110]
    return (
      <>
        {stripe(vals, 36)}
        {n === 10
          ? [1, b, 1].map((w, i) => <g key={i}>{txt(84 + i * 96, 84, '× ' + w)}</g>)
          : stripe(
              [...vals].sort((x, y) => x - y),
              79,
              2,
            )}
        {n === 10 ? stripe([r], 93) : txt(180, 131, 'Sorted · keep the middle')}
      </>
    )
  }
  if (n === 11)
    return (
      <>
        {curve((t) => Math.exp(-0.5 * ((8 * t) / b) ** 2))}
        {line(32 + a * 37, 119, 32 + a * 37, 119 - 85 * r, ink, 2, true)}
        {dot(32 + a * 37, 119 - 85 * r)}
        {txt(180, 140, 'Distance from the central tap →')}
      </>
    )
  if (n === 15)
    return (
      <>
        {stripe([b, (a + b) / 2, a], 35)}
        {aim(84, 115 - b / 6, 276, 115 - a / 6)}
        {txt(180, 139, 'Left to right · two pixel intervals')}
      </>
    )
  if (n === 16 || n === 33 || n === 37 || n === 49) {
    const angle = ((n === 33 ? r : a) * Math.PI) / 180
    const dx = n === 16 ? a * 1.1 : n === 49 ? a * 6 : 54 * Math.cos(angle),
      dy = n === 16 ? b * 1.1 : n === 49 ? -b * 6 : -54 * Math.sin(angle)
    return (
      <>
        {line(66, 75, 294, 75, gray)}
        {line(180, 18, 180, 133, gray)}
        {n === 37 ? (
          <>
            {line(
              180 + b * 0.9 - 42 * Math.sin(angle),
              48 - 42 * Math.cos(angle),
              180 + b * 0.9 + 42 * Math.sin(angle),
              48 + 42 * Math.cos(angle),
              blue,
              4,
            )}
            {line(
              180 + b * 0.9,
              48,
              180 + 0.9 * r * Math.cos(angle),
              75 - 0.9 * r * Math.sin(angle),
              mint,
              2,
              true,
            )}
            {dot(180 + b * 0.9, 48)}
          </>
        ) : (
          <>
            {line(180, 75, 180 + dx, 75, blue, 3)}
            {line(180 + dx, 75, 180 + dx, 75 + dy, mint, 3)}
          </>
        )}
        {aim(180, 75, 180 + dx, 75 + dy)}
        {dot(180, 75, 4)}
        {txt(
          180,
          150,
          n === 37
            ? 'Line orientation and unit normal'
            : n === 33
              ? 'Angle relative to the reference'
              : 'Combined vector',
        )}
      </>
    )
  }
  if (n === 17 || n === 18 || n === 19 || n === 30) {
    const levels =
      n === 17
        ? [45, a, b]
        : n === 18
          ? [100, a, 55, 45, 15]
          : n === 19
            ? [20, 35, b, 215, 240]
            : [...range(b).map(() => 0.5), a]
    const scale = n === 19 ? 0.36 : n === 30 ? 11 : 0.83,
      w = 290 / levels.length
    return (
      <>
        {levels.map((v, i) => {
          const keep = n === 17 ? i === 1 && r : n === 18 ? i < r : n === 19 ? v <= a : i === b
          return <g key={i}>{box(35 + i * w, 120 - v * scale, w - 4, v * scale, keep ? hot : blue)}</g>
        })}
        {(n === 18 || n === 19) &&
          line(
            27,
            120 - scale * (n === 18 ? b : a),
            333,
            120 - scale * (n === 18 ? b : a),
            ink,
            2,
            true,
          )}
        {txt(
          180,
          142,
          ['Coral · retained peak', 'Coral · connected chain', 'Coral · dark group'][n - 17] ??
            'Coral · test corner',
        )}
      </>
    )
  }
  if (n === 20 || n === 21) {
    const band = (width: number, y: number) => (
      <>
        {box(32, y, 296, 24, n === 20 ? ink : mint)}
        {box(180 - 13 * width, y, width * 26, 24, n === 20 ? mint : ink)}
      </>
    )
    return (
      <>
        {band(a, 25)}
        {band(Math.max(0, a - 2 * b), 64)}
        {band(r, 103)}
        {txt(180, 146, n === 20 ? 'Input → erode → dilate' : 'Input → dilate → erode')}
      </>
    )
  }
  if (n === 22 || n === 46 || n === 53 || n === 68) {
    const l = n === 22 ? 2 : n === 46 ? 100 : n === 53 ? 80 : 10,
      u = n === 22 ? b : n === 46 ? a : n === 53 ? 100 : b
    const pos = (t: number) =>
      n === 22
        ? 25 + t * 25
        : n === 46
          ? 180 + (t - 100) * 6
          : n === 53
            ? 55 + 12 * (t - 80)
            : 45 + t * 3.3
    return (
      <>
        {line(35, 76, 325, 76, ink)}
        {dot(pos(l), 76, n === 22 ? 17 : n === 53 ? 22 - a * 2 : 12, blue)}
        {dot(pos(u), 76, n === 22 ? Math.sqrt(a) * 8 : n === 46 || n === 53 ? 22 - b * 2 : 12, mint)}
        {line(pos(n === 68 ? a : r), 38, pos(n === 68 ? a : r), 114, hot, 4)}
        {txt(180, 136, n === 68 ? 'Coral · test point between seeds' : 'Coral · combined position')}
      </>
    )
  }

  if (n === 23 || n === 25 || n === 45) {
    const z = n === 23 || n === 25 ? b : b * 100
    const span = n === 25 ? a : 0
    const side = n === 23 ? a : n === 45 ? ((a - 160) * z) / 400 : 0
    const scale = Math.min(95 / z, 140 / (Math.abs(side) + span || 1))
    const depth = 120 - z * scale
    const u = 180 + side * scale
    return (
      <>
        {line(180, 12, 180, 120, gray, 2, true)}
        {line(25, 98, 335, 98, gray, 3)}
        {line(180, 120, u, depth, blue, 2)}
        {n === 25 && line(180, 120, u + span * scale, depth, blue, 2)}
        {n === 25 && line(u, depth, u + span * scale, depth, hot, 4)}
        {dot(u, depth)}
        {dot(180, 120, 5, ink)}
        {dot(180 + (22 * side) / z, 98, 4, hot)}
        {n === 25 && dot(180 + (22 * span) / z, 98, 4, hot)}
        {txt(180, 143, 'Coral on gray · virtual image plane')}
      </>
    )
  }
  if (n === 24) {
    const side = (120 * a) / (2 * b)
    return (
      <>
        {line(180 - side, 39, 180 + side, 39, hot, 5)}
        {line(180, 99, 180 - side, 39)}
        {line(180, 99, 180 + side, 39)}
        {dot(180, 99)}
        {txt(180, 132, 'Field of view · horizontal slice')}
      </>
    )
  }
  if (n === 43) return pair(a / 26, b / 26, 'Foreground shift', 'Background shift')
  if (n === 44) return pair(2 / a, 2 / (a + b / 10), 'True distance', 'Estimated distance')
  if (n === 40) {
    const dy = 88,
      dx = (dy * a) / 30
    return (
      <>
        {line(180 - dx, 113, 180, 25, blue, 3)}
        {line(180 + dx, 113, 180, 25, blue, 3)}
        {line(180 - dx, 113, 180 + dx, 113, hot, 3)}
        {dot(180, 25)}
        {dot(180 - dx, 113)}
        {dot(180 + dx, 113)}
        {txt(180, 144, 'Camera spacing ' + b + ' cm · rays exaggerated')}
      </>
    )
  }
  if (n === 26 || n === 29 || n === 32 || n === 39) {
    const width =
      n === 26
        ? ((((320 - a) * b) / 100) * 290) / 320
        : n === 32
          ? Math.min(290, 14 * Math.log2(r + 1))
          : 290
    return (
      <>
        {box(35, 37, 290, 70, paper, ink)}
        {n === 29 ? (
          range(9).map((i) => (
            <g key={i}>
              {line(
                35 + (290 * i) / 8 / (1 + (i * 20 * b) / 1000),
                38,
                35 + (290 * i) / 8 / (1 + (i * 20 * b) / 1000),
                104,
                blue,
              )}
            </g>
          ))
        ) : n === 39 ? (
          <>
            {line(36, 72, 324, 72, gray)}
            {box(36, 72 - 2 * r, 288, 4 * r, '#9ceada')}
            {dot(87, 72)}
            {dot(251, 72 + a * 4)}
          </>
        ) : (
          <>
            {box(35, 38, width, 68, mint)}
            {line(
              35 + (n === 26 ? (r * 290) / 320 : width / 2),
              32,
              35 + (n === 26 ? (r * 290) / 320 : width / 2),
              113,
              hot,
              3,
            )}
          </>
        )}
        {n === 29 && dot(35 + (290 * r) / 160, 73)}
        {txt(
          180,
          135,
          n === 29
            ? 'Uniform steps after projection'
            : n === 39
              ? 'Green · search band'
              : n === 26
                ? 'Coral · new optical center'
                : 'Footprint · logarithmic scale',
        )}
      </>
    )
  }
  if (n === 27 || n === 28) {
    const t = (a * Math.PI) / 180
    return (
      <>
        {range(3).map((i) => (
          <circle key={i} cx={180} cy={75} r={20 + i * 19} stroke={gray} fill="none" />
        ))}
        {n === 28 ? (
          <>
            {line(180, 75, 180 + b * 0.64, 87.8, blue, 3)}
            {aim(180, 75, 180 + (r - 100) * 0.64, 75 + 0.64 * (b * Math.sin(t) + 20 * Math.cos(t)))}
          </>
        ) : (
          <>
            {dot(180 + a * 0.8, 75, 7, blue)}
            {dot(180 + a * 0.8 + 80 * r, 75, 5, hot)}
          </>
        )}
        {txt(
          180,
          148,
          n === 27 ? 'Blue · ideal     Coral · distorted' : 'Blue · initial     Coral · rotated',
        )}
      </>
    )
  }
  if (n === 31)
    return (
      <>
        {box(114, 108 - 9 * a, 28, 9 * a, blue)}
        {box(172, 108 - 9 * b, 28, 9 * b, mint)}
        {txt(128, 125, 'Axis 1')}
        {txt(186, 125, 'Axis 2')}
        {dot(260, 70, 24, r > 0 ? mint : hot)}
        {txt(260, 112, r > 0 ? 'Positive' : 'Nonpositive')}
      </>
    )
  if (n === 34) {
    return (
      <>
        {[a, b, a ^ b].map((v, y) => (
          <g key={y}>
            {range(8).map((i) => (
              <g key={i}>
                {box(43 + i * 35, 20 + y * 37, 29, 29, v & (128 >> i) ? (y === 2 ? hot : blue) : gray)}
              </g>
            ))}
          </g>
        ))}
        {txt(180, 144, 'Last row · bits that disagree')}
      </>
    )
  }
  if (n === 35) return pair(a / 26, b / 26, 'Best match', 'Next closest')
  if (n === 36) return pair((a / 100) ** 4, r, 'One clean sample', 'At least one in ' + b + ' draws')
  if (n === 41 || n === 55) {
    const row =
      n === 41
        ? [10, 20, 30, 80, 120, 70, 90, 30, 80, 110, 60].map((v) => v + b)
        : [0, 20, 40, 60, a, 100, 90, 70, 50, 30, 10]
    return (
      <>
        {stripe(row, 49)}
        {range(n === 41 ? 1 : Math.ceil(9 / b)).map((i) => (
          <g key={i}>{box(35 + (288 / 11) * (n === 41 ? a : i * b), 45, 79, 40, 'none', hot)}</g>
        ))}
        {n === 41 ? stripe([30, 80, 120], 93) : txt(180, 119, 'Coral · sampled windows')}
      </>
    )
  }
  if (n === 42)
    return (
      <>
        {curve((t) => {
          const x = t * 2 - 1
          return (1 + ((a + b - 2) / 2) * x * x + ((b - a) / 2) * x) / 11
        })}
        {dot(180 + r * 148, 119 - (85 * (1 + ((b - a) * r) / 4)) / 11)}
        {txt(180, 144, 'Three costs · fitted minimum')}
      </>
    )

  if (n === 47 || n === 48 || n === 50 || n === 51 || n === 52 || n === 54) {
    const p = n === 54 ? [30, 70] : [n === 52 ? 80 : 50]
    const scale = n === 47 ? 1 : n === 51 ? 1.4 : 2.7
    const end = n === 54 ? [a, b] : [p[0] + (n === 52 ? r - 80 : r)]
    return (
      <>
        {p.map((v, i) => (
          <g key={i}>
            {dot(35 + v * scale, 43, 10, i ? mint : sun)}
            {aim(
              35 + v * scale,
              56,
              35 + end[n === 54 && r > 0 ? 1 - i : i] * scale,
              101,
              i ? mint : blue,
            )}
            {dot(35 + end[i] * scale, 115, 10, hot)}
          </g>
        ))}
        {txt(180, 143, n === 54 ? 'Lower cost assignment · ties stay direct' : 'Earlier → later frame')}
      </>
    )
  }
  if (n === 56) {
    return (
      <>
        {range(a).map((i) => (
          <g key={i}>
            {box(40 + i * 6, 22 + i * 5, 65, 65, '#dfedff', blue)}
            {range(9).map((k) => (
              <g key={k}>
                {box(44 + i * 6 + 19 * (k % 3), 26 + i * 5 + 19 * Math.floor(k / 3), 17, 17, mint)}
              </g>
            ))}
          </g>
        ))}
        {aim(170, 75, 202, 75)}
        {range(b).map((i) => (
          <g key={i}>{box(214 + 14 * (i % 8), 43 + 16 * Math.floor(i / 8), 11, 13, hot)}</g>
        ))}
        {txt(180, 148, 'Input channels → one output per filter')}
      </>
    )
  }
  if (n === 57) {
    const gap = 16 / b
    return (
      <>
        {range(r).map((i) => (
          <g key={i}>
            {dot(180 + (i - (r - 1) / 2) * gap, 95, Math.min(3, gap * 0.4), i % b ? gray : mint)}
          </g>
        ))}
        {range(2 * a + 1).map((i) => (
          <g key={i}>{line(180, 36, 180 + (i - a) * 16, 88, blue, 1.4)}</g>
        ))}
        {dot(180, 36)}
        {txt(180, 131, 'Green · reachable     Gray · skipped')}
      </>
    )
  }
  if (n === 58 || n === 59 || n === 60) {
    const side = n === 59 ? b : a
    const stride = n === 58 || n === 60 ? b : 1
    const count = Math.floor(side / stride),
      unit = (110 * stride) / side
    return (
      <>
        {box(50, 20, 110, 110, gray)}
        {range(count).map((i) => (
          <g key={i}>
            {line(50 + unit * i, 20, 50 + unit * i, 20 + count * unit, blue, 1)}
            {line(50, 20 + unit * i, 50 + count * unit, 20 + unit * i, blue, 1)}
            {n === 59 &&
              range(Math.min(b, Math.max(0, a - i * b))).map((j) => (
                <g key={j}>{box(50 + unit * j, 20 + unit * i, unit, unit, hot)}</g>
              ))}
          </g>
        ))}
        {box(50, 20, unit * count, unit * count, 'none', ink)}
        {aim(174, 74, 213, 74)}
        {dot(270, 68, 23, mint)}
        {txt(
          266,
          119,
          [b + ' filters', 'Spacing ' + b, count + ' per side', a + ' hot', count ** 2 + ' tokens'][
            n - 56
          ],
        )}
      </>
    )
  }
  if (n === 61 || n === 66 || n === 74)
    return pair(
      n === 61 ? r : n === 66 ? 1 / (1 + Math.exp(-a)) : a / 100,
      n === 61 ? 1 - r : n === 66 ? b / 100 : b / 10,
      n === 61 ? 'Target share' : n === 66 ? 'Pixel score' : 'Confidence',
      n === 61 ? 'All rivals' : n === 66 ? 'Cutoff' : 'Observed accuracy',
    )
  if (n === 62 || n === 63 || n === 65) {
    const w = n === 65 ? 200 : b * 1.5,
      left = n === 62 ? 180 - w / 2 : n === 65 ? 80 : 40,
      move = n === 62 ? (r - 120) * 1.5 : n === 65 ? 0 : a * 1.5
    return (
      <>
        {box(left, 31, w, 86, '#d1e6ff', blue)}
        {box(left + move, 31, w, 86, '#ff996577', hot)}
        {n === 65 ? (
          <>
            {box(80, 31, 200, b * 0.5, gray)}
            {line(80, 31 + a * 0.5, 280, 31 + a * 0.5, ink, 3)}
          </>
        ) : (
          dot(left + move + w / 2, 74)
        )}
        {txt(
          180,
          142,
          n === 65 ? 'Gray · padding     Line · observation' : 'Blue · reference     Coral · prediction',
        )}
      </>
    )
  }
  if (n === 64)
    return (
      <>
        {[100, a, 35, 65].map((v, i) => (
          <g key={i}>
            {box(32 + 77 * i, 39, 62, 62, i === 0 ? blue : v > b ? gray : mint, ink)}
            {txt(63 + 77 * i, 74, i === 0 ? 'Top' : v + '%')}
            {i > 0 && v > b && line(32 + 77 * i, 101, 94 + 77 * i, 39, hot, 4)}
          </g>
        ))}
        {txt(180, 128, 'Green · survives this pass')}
      </>
    )
  if (n === 67)
    return (
      <>
        {box(24, 32, 120, 38, blue)}
        {box(144 - 2.4 * a, 70, b * 2.4, 38, mint)}
        {box(144 - 2.4 * a, 32, 2.4 * a, 76, sun)}
        {txt(180, 136, 'Truth above · prediction below · shared in gold')}
      </>
    )
  if (n === 69)
    return (
      <>
        {box(30, 45, 300, b * 9 + 2, gray)}
        {line(30, 45, 330, 45, ink, 3)}
        {[0, 1, 2, 4, a].map((v, i) => (
          <g key={i}>{dot(60 + i * 60, 45 + 9 * v, 8, v > b ? hot : mint)}</g>
        ))}
        {txt(180, 144, 'Gray · tolerance below the contour')}
      </>
    )
  if (n === 70 || n === 71) {
    const count = n === 70 ? 12 - b + a : 18
    return (
      <>
        {range(count).map((i) => (
          <g key={i}>
            {dot(
              50 + 28 * (i % 10),
              52 + 42 * Math.floor(i / 10),
              10,
              (n === 70 ? i >= 12 - b : [a, b].includes(i + 1)) ? hot : mint,
            )}
          </g>
        ))}
        {txt(180, 137, 'Green · hit     Coral · false detection')}
      </>
    )
  }
  if (n === 72) return pair(a / 8, b / 80, 'Small parcel recall', 'Large crate recall')
  if (n === 73)
    return (
      <>
        {box(30, 55, 300, 34, mint)}
        {box(30, 55, 300 * (b / 100) ** a, 34, blue)}
        {box(330 - 300 * (1 - b / 100) ** a, 55, 300 * (1 - b / 100) ** a, 34, sun)}
        {txt(180, 116, 'Train only · shared clip · test only')}
      </>
    )
  if (n === 75)
    return (
      <>
        {range(11).map((i) => (
          <g key={i}>{box(31 + i * 27, 120 - (i * r) / 40, 21, 2 + (i * r) / 40, hot)}</g>
        ))}
        {txt(180, 144, 'Waiting time at successive arrivals')}
      </>
    )
  return pair(a / 8, b / 180, 'Cleanup minutes', 'Review minutes')
}
export function Frame(p: Props) {
  const { x, y, a, b, metric, result } = p
  const label = x + ' ' + a + ' · ' + y + ' ' + b
  return (
    <svg
      role="img"
      aria-label={label + ' · ' + metric + ' ' + result}
      viewBox="0 0 360 204"
      style={{
        width: '100%',
        maxWidth: 540,
        display: 'block',
        marginInline: 'auto',
        fontSize: 13,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <rect
        x={1}
        y={1}
        width={358}
        height={202}
        rx={20}
        fill="#f1f6fe"
        stroke="#bdcfe9"
        strokeWidth={1.5}
      />
      {scene(p)}
      {txt(180, 166, label)}
      <text x={180} y={190} textAnchor="middle" fill={ink} fontSize={16} fontWeight={800}>
        {metric} · {result}
      </text>
    </svg>
  )
}
