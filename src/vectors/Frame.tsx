import type { Art } from '../read/model'
type Props = Extract<Art, { art: 'vectorFrame' }>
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
function scene({ index, a, b, result: r }: Props) {
  switch (index) {
    case 0: {
      const step = 200 - b,
        scale = 310 / a
      return (
        <>
          {text(180, 22, 'Section windows · ' + step + ' tokens per step')}
          {box(25, 34, 310, 10, ink)}
          {each(r).map((i) => (
            <g key={i}>
              {box(
                25 + step * i * scale,
                51 + (i % 4) * 20,
                Math.min(200, a - step * i) * scale,
                15,
                [mint, blue, violet, sun][i % 4],
              )}
            </g>
          ))}
          {text(180, 148, 'Start at 0 · last start ' + (r - 1) * step)}
        </>
      )
    }
    case 1: {
      const x = 132 + 12 * a,
        y = 132 - 12 * b
      return (
        <>
          {text(180, 20, 'Squared gaps · ' + a * a + ' + ' + b * b + ' = ' + (a * a + b * b))}
          {each(9).map((i) => (
            <g key={i}>
              {link(132 + 12 * i, 36, 132 + 12 * i, 132, fog, 1.4)}
              {link(132, 36 + 12 * i, 228, 36 + 12 * i, fog, 1.4)}
            </g>
          ))}
          {link(132, 132, x, 132, blue, 5)}
          {link(x, 132, x, y, coral, 5)}
          {link(132, 132, x, y)}
          {dot(132, 132, mint)}
          {dot(x, y)}
          {text(110, 136, 'Q')}
          {text(x + 23, y + 4, 'D')}
        </>
      )
    }
    case 2:
    case 3: {
      const cosine = index === 2 ? a : r,
        length = index === 2 ? b : Math.hypot(a, b)
      const x = 180 + 11.3 * length * cosine,
        y = 132 - 11.3 * length * Math.sqrt(Math.max(0, 1 - cosine * cosine))
      return (
        <>
          {text(
            180,
            21,
            index === 2
              ? 'Projection · ' + fmt(a * b)
              : 'Length · ' + fmt(length) + '   /   unit projection · ' + fmt(r),
          )}
          <path d="M119 132 A61 61 0 0 1 241 132" fill="none" stroke={fog} strokeWidth={3} />
          {link(30, 132, 330, 132, ink, 1.3)}
          {link(180, 132, 327, 132, blue, 5)}
          <path d={`M${x} ${y}V132`} stroke={ink} strokeDasharray="3 4" strokeWidth={1.4} />
          {link(180, 132, x, 132, mint, 6)}
          {link(180, 132, x, y)}
          {dot(180, 132, ink, 3)}
          {dot(x, y)}
          {dot(180 + 61 * cosine, 132 - 61 * Math.sqrt(Math.max(0, 1 - cosine * cosine)), coral, 4)}
          {text(180, 154, 'Gold · document      Coral · unit direction', 12)}
        </>
      )
    }
    case 4: {
      const points = [0, 1, 2, 4, 5, 7, 8, 10, 12],
        best = points
          .slice()
          .sort((i, j) => Math.abs(i - a) - Math.abs(j - a))
          .slice(0, b)
      return (
        <>
          {text(180, 23, 'Selected positions · ' + best.join('  '))}
          {box(
            30 + 25 * Math.max(0, a - r),
            56,
            25 * (Math.min(12, a + r) - Math.max(0, a - r)),
            61,
            '#c0f0e3',
          )}
          {link(30, 90, 330, 90)}
          {points.map((p) => (
            <g key={p}>
              {dot(30 + 25 * p, 90, best.includes(p) ? mint : 'white', 8)}
              {text(30 + 25 * p, 137, p)}
            </g>
          ))}
          {link(30 + 25 * a, 53, 30 + 25 * a, 80)}
          {text(30 + 25 * a, 47, 'Q')}
        </>
      )
    }
    case 5:
      return (
        <>
          {text(180, 23, 'Each tile · 10,000 rows × 128 floats')}
          {each(a / 10).map((i) => (
            <g key={i}>
              {each(b / 128).map((j) => (
                <g key={j}>{box(55 + 28 * j, 35 + 12 * i, 25, 10, i % 2 ? blue : mint, 2)}</g>
              ))}
            </g>
          ))}
          {text(179, 165, 'One tile holds 5.12 MB', 12)}
        </>
      )
    case 6: {
      const p = (n: number) => 30 + 30 * n
      return (
        <>
          {text(180, 22, a <= 5 ? 'Left list selected' : 'Right list selected')}
          {box(20, 38, 160, 90, a <= 5 ? '#b8e8ff' : fog)}
          {box(180, 38, 160, 90, a > 5 ? '#baefdf' : fog)}
          {link(180, 36, 180, 131)}
          {link(p(1), 98, p(9), 98, ink, 1)}
          {link(p(a), 73, p(a <= 5 ? 1 : b), 98, coral, 4)}
          {dot(p(1), 98, blue)}
          {dot(p(b), 98, mint)}
          {dot(p(a), 73)}
          {text(p(a), 60, 'Q ' + a)}
          {text(p(1), 121, '1')}
          {text(p(b), 121, b)}
          {text(180, 150, 'Centers at 2 and 8 · boundary at 5')}
        </>
      )
    }
    case 7:
      return (
        <>
          {text(180, 21, 'Probed lists · gold first, blue additional')}
          {each(9).map((i) => (
            <g key={i}>
              {box(
                26 + 35 * i,
                136 - (i ? 11 : b * 0.11),
                27,
                i ? 11 : b * 0.11,
                i >= a ? fog : i ? blue : sun,
              )}
              {text(39 + 35 * i, 153, i + 1, 12)}
            </g>
          ))}
          {text(215, 84, b + ' + ' + (a - 1) + ' × 100')}
        </>
      )
    case 8: {
      const x = (n: number) => 30 + 30 * n,
        use = 1 + Math.abs(a - b) < a
      return (
        <>
          {text(180, 21, 'Walk ' + a + ' edges   /   jump path ' + (1 + Math.abs(a - b)))}
          <path
            d={`M30 108 Q${(x(b) + 30) / 2} -32 ${x(b)} 108`}
            fill="none"
            stroke={use ? '#7856cc' : fog}
            strokeWidth={5}
          />
          {link(30, 108, 330, 108)}
          {link(x(use ? b : 0), 108, x(a), 108, mint, 6)}
          {each(11).map((i) => (
            <g key={i}>
              {dot(x(i), 108, i === a ? sun : i === b ? violet : 'white', 7)}
              {text(x(i), 135, i)}
            </g>
          ))}
        </>
      )
    }
    case 9:
      return (
        <>
          {text(180, 26, 'Payload per node')}
          {track(
            52,
            [
              [a, sun],
              [b, blue],
            ],
            a + b,
          )}
          {text(180, 105, 'Gold · ' + a * 4 + ' bytes of links')}
          {text(180, 133, 'Blue · ' + b * 4 + ' bytes of coordinates')}
        </>
      )
    case 10:
      return (
        <>
          {text(180, 22, 'Exact top ' + a)}
          {strip(
            34,
            a,
            (i) => (i >= b ? mint : fog),
            (i) => i,
          )}
          {text(180, 91, 'Index results · shared IDs in green')}
          {strip(
            104,
            a,
            (i) => (i + b < a ? mint : coral),
            (i) => i + b,
          )}
        </>
      )
    case 11: {
      const levels = 2 ** b - 1,
        n = Math.round(a * levels) / levels
      return (
        <>
          {text(180, 22, levels + 1 + ' levels between 0 and 1')}
          {link(30, 90, 330, 90)}
          {each(levels + 1).map((i) => (
            <g key={i}>
              {link(
                30 + (300 * i) / levels,
                83,
                30 + (300 * i) / levels,
                97,
                ink,
                levels > 64 ? 0.45 : 1.5,
              )}
            </g>
          ))}
          {link(30 + 300 * a, 65, 30 + 300 * n, 115, coral, 3)}
          {dot(30 + 300 * a, 65)}
          {dot(30 + 300 * n, 115, mint)}
          {text(180, 49, 'Original · ' + a)}
          {text(180, 144, 'Decoded · ' + fmt(n))}
        </>
      )
    }
    case 12:
      return (
        <>
          {text(180, 21, a + ' subspaces · ' + 2 ** b + ' choices each')}
          {each(a).map((i) => (
            <g key={i}>
              {box(25 + (i * 310) / a, 42, 310 / a - 1, 28, [blue, violet, mint, sun][i % 4], 2)}
            </g>
          ))}
          {text(180, 92, 'One ' + b + '-bit code per block')}
          {each(r).map((i) => (
            <g key={i}>{box(25 + (i * 310) / r, 108, 310 / r - 1, 20, ink, 2)}</g>
          ))}
          {text(180, 151, r * 8 - a * b + ' padding bits')}
        </>
      )
    case 13:
      return (
        <>
          {text(180, 23, 'Approximate order · gold is the true winner')}
          {strip(
            37,
            9,
            (i) => (i + 1 === b ? sun : i < a ? blue : fog),
            (i) => (i + 1 === b ? '★' : i + 1),
          )}
          {text(180, 92, 'After rescoring the first ' + a)}
          {strip(
            106,
            9,
            (i) => (i + 1 === r ? sun : i < a ? mint : fog),
            (i) => (i + 1 === r ? '★' : i + 1),
          )}
        </>
      )
    case 14:
      return (
        <>
          {text(180, 20, 'Sorted requests · last ten of 100')}
          {each(10).map((i) => {
            const h = i >= 10 - a ? b : 8
            return (
              <g key={i}>
                {box(27 + 31 * i, 135 - h, 26, h, i >= 10 - a ? coral : blue)}
                {text(40 + 31 * i, 153, 91 + i, 12)}
              </g>
            )
          })}
          <rect
            x={149}
            y={29}
            width={30}
            height={110}
            fill="none"
            stroke={ink}
            strokeWidth={2}
            rx={6}
          />
          {text(164, 49, '95', 12)}
        </>
      )
    case 15:
      return (
        <>
          {text(180, 22, 'Eligible positions in the full list')}
          {strip(37, 9, (i) => (i + 1 >= b && (i + 1 - b) % 2 === 0 ? mint : fog))}
          {text(180, 92, 'Only the first ' + a + ' are fetched')}
          {strip(106, a, (i) => (i + 1 >= b && (i + 1 - b) % 2 === 0 ? mint : coral))}
        </>
      )
    case 16:
      return (
        <>
          {text(180, 21, 'Chance every candidate fails')}
          {each(9).map((i) => {
            const h = 100 * (1 - b / 100) ** (10 * (i + 1))
            return (
              <g key={i}>
                {box(25 + 35 * i, 126 - h * 2, 28, h * 2, i + 1 === a / 10 ? sun : blue)}
                {text(39 + 35 * i, 146, 10 * (i + 1), 12)}
              </g>
            )
          })}
          {text(180, 48, 'Pool size →')}
        </>
      )
    case 17:
      return (
        <>
          {text(180, 21, 'Credit for each additional mention')}
          {each(9).map((i) => {
            const h = 90 * (((b + 1) * (i + 1)) / (i + 1 + b) - ((b + 1) * i) / (i + b))
            return (
              <g key={i}>
                {box(25 + 35 * i, 132 - h, 28, h, i < a ? mint : fog)}
                {text(39 + 35 * i, 151, i + 1)}
              </g>
            )
          })}
        </>
      )
    case 18:
      return (
        <>
          {text(180, 22, 'Dense · rank ' + a + '      /      Words · rank ' + b)}
          {track(
            37,
            [
              [1 / (10 + a), blue],
              [1 / (10 + b), sun],
            ],
            2 / 11,
          )}
          {text(180, 89, 'Blue · 1 / ' + (10 + a) + ' = ' + fmt(1 / (10 + a)))}
          {text(180, 117, 'Gold · 1 / ' + (10 + b) + ' = ' + fmt(1 / (10 + b)))}
          {text(180, 144, 'Add both credits for the same ID')}
        </>
      )
    case 19: {
      const colors = [mint, sun, violet, blue, coral, '#ffd4b3', '#95ddd9', '#f9a5cc', '#c2da78']
      return (
        <>
          {text(180, 23, 'Passages grouped by manual')}
          {strip(
            38,
            b,
            (i) => colors[Math.floor(i / a)],
            (i) => String.fromCharCode(65 + Math.floor(i / a)),
          )}
          {text(180, 95, 'One passage per manual')}
          {strip(
            109,
            r,
            (i) => colors[i],
            (i) => String.fromCharCode(65 + i),
          )}
        </>
      )
    }
    case 20:
      return (
        <>
          {text(180, 22, 'Each shard sends ' + b + ' candidates')}
          {each(a).map((i) => (
            <g key={i}>
              {link(40 + 35 * i, 86, 180, 129, '#94a6ba', 1.4)}
              {each(b).map((j) => (
                <g key={j}>{box(28 + 35 * i, 80 - j * 6, 24, 5, i % 2 ? mint : blue, 1)}</g>
              ))}
            </g>
          ))}
          {box(115, 119, 130, 30, sun)}
          {text(180, 139, 'Merge ' + r + ' hits')}
        </>
      )
    case 21:
      return (
        <>
          {text(180, 21, 'Queue starts empty · 30 seconds')}
          {track(49, [[a, blue]], 100)}
          {text(180, 66, 'Arrivals · ' + a + ' / s')}
          {track(88, [[b, mint]], 100)}
          {text(180, 105, 'Capacity · ' + b + ' / s')}
          {text(180, 142, 'Net growth · ' + Math.max(0, a - b) + ' rows / s')}
        </>
      )
    case 22:
      return (
        <>
          {text(180, 23, 'Before compaction · coral is dead space')}
          {track(
            39,
            [
              [b * (1 - a / 100), mint],
              [(b * a) / 100, coral],
            ],
            9,
          )}
          {text(180, 97, 'After compaction · ' + (100 * b - r) + ' MB live')}
          {track(111, [[b * (1 - a / 100), mint]], 9)}
        </>
      )
    case 23:
      return (
        <>
          {text(180, 22, 'Snapshot → log replay → present')}
          {link(35, 84, 325, 84)}
          {each(a / 5).map((i) => (
            <g key={i}>
              {box(319 - (i + 1) * 30, 67, 27, 34, blue)}
              {text(304 - i * 30, 89, '5m', 11)}
            </g>
          ))}
          {dot(325, 84, mint)}
          {dot(310 - a * 6, 84, sun)}
          {text(180, 137, 'Every five minutes adds ' + 300 * b + ' events')}
        </>
      )
    case 24:
      return (
        <>
          {text(180, 22, 'Backfill against a five-minute window')}
          {track(
            46,
            [
              [Math.min(r, 300), mint],
              [Math.max(0, r - 300), coral],
            ],
            Math.max(300, r),
          )}
          {link(22 + 316 * Math.min(1, 300 / r), 35, 22 + 316 * Math.min(1, 300 / r), 82)}
          {text(180, 104, fmt(Math.abs(300 - r)) + ' seconds ' + (r <= 300 ? 'left' : 'over'))}
          {text(180, 135, 'Live writes already have reserved capacity')}
        </>
      )
  }
}
export function VectorFrame(p: Props) {
  const note = p.x + ' ' + p.a + ' · ' + p.y + ' ' + p.b
  return (
    <svg
      viewBox="0 0 360 226"
      role="img"
      aria-label={note + ' · ' + p.metric + ' ' + p.result}
      style={{
        display: 'block',
        width: '100%',
        maxWidth: 540,
        marginInline: 'auto',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {box(1, 1, 358, 224, '#f1f4ff', 17)}
      {scene(p)}
      {text(180, 184, note, 13)}
      {text(180, 209, p.metric + ' · ' + p.result, 16)}
    </svg>
  )
}
