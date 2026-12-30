import type { Art } from '../read/model'
type Props = Extract<Art, { art: 'pickFrame' }>
const ink = '#20233e',
  blue = '#799ff7',
  mint = '#39caa6',
  yellow = '#ffc749',
  red = '#ff896f',
  dim = '#dce3f4'
const fmt = (x: number) => Number(x.toFixed(3))
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const label = (
  x: number,
  y: number,
  t: string | number,
  size = 13,
  anchor: 'middle' | 'start' | 'end' = 'middle',
) => (
  <text x={x} y={y} fill={ink} fontWeight={700} fontSize={size} textAnchor={anchor}>
    {t}
  </text>
)
const rect = (x: number, y: number, w: number, h: number, c = blue, r = 4) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={c} />
)
const line = (x: number, y: number, x2: number, y2: number, c = ink, width = 2) => (
  <line x1={x} y1={y} x2={x2} y2={y2} stroke={c} strokeWidth={width} strokeLinecap="round" />
)
const dot = (x: number, y: number, c = yellow, r = 6) => (
  <circle cx={x} cy={y} r={r} fill={c} stroke={ink} strokeWidth={1.6} />
)
type Bar = [string, number, string?]
// Signed bars keep one common zero and scale for quantities with the same units.
function bars(title: string, rows: Bar[], floor = 0) {
  const min = Math.min(0, ...rows.map((r) => r[1])),
    max = Math.max(0, floor, ...rows.map((r) => r[1]))
  const scale = 166 / (max - min || 1),
    base = 119 - min * scale
  return (
    <>
      {label(180, 24, title, 14)}
      {rows.map(([name, value, color], i) => {
        const y = 34 + (106 / rows.length) * (i + 0.5)
        return (
          <g key={name}>
            {label(16, y + 4, name, 12, 'start')}
            {rect(119, y - 9, 166, 18, dim)}
            {rect(
              Math.min(base, base + value * scale),
              y - 9,
              Math.abs(value * scale),
              18,
              color ?? [blue, mint, yellow][i],
            )}
            {line(base, y - 11, base, y + 11, ink, 1.3)}
            {label(345, y + 4, fmt(value), 12, 'end')}
          </g>
        )
      })}
    </>
  )
}
function parts(title: string, a: string, v: number, b: string, w: number) {
  const split = (304 * v) / (v + w || 1)
  return (
    <>
      {label(180, 28, title, 14)}
      {rect(28, 46, split, 35, mint)}
      {rect(28 + split, 46, 304 - split, 35, v + w === 0 ? dim : blue)}
      {range(19).map((i) => (
        <g key={i}>{line(28 + (i + 1) * 15.2, 46, 28 + (i + 1) * 15.2, 81, '#ffffff88', 1)}</g>
      ))}
      {line(28 + split, 42, 28 + split, 86)}
      {dot(94, 104, mint)}
      {dot(264, 104, blue)}
      {label(94, 128, a + ' · ' + fmt(v))}
      {label(264, 128, b + ' · ' + fmt(w))}
    </>
  )
}
function shelf(title: string, good: number, count: number, caption: string) {
  const w = Math.min(39, 314 / count)
  return (
    <>
      {label(180, 25, title, 14)}
      {range(count).map((i) => (
        <g key={i} transform={'translate(' + (180 - (count * w) / 2 + i * w + 2) + ' 38)'}>
          {rect(0, 0, w - 4, 65, i < good ? mint : dim)}
          {line(4, 8, w - 8, 8, '#fff')}
          {line(4, 56, w - 8, 56, '#fff')}
          {label((w - 4) / 2, 37, i < good ? '✓' : '·', 14)}
        </g>
      ))}
      {line(18, 105, 342, 105)}
      {label(180, 131, caption)}
    </>
  )
}
function vector(x: number, y: number, u: number, v: number, title: string) {
  const scale = 47 / Math.max(Math.abs(x), Math.abs(y), Math.abs(u), Math.abs(v), 1)
  return (
    <>
      {label(245, 30, title, 14)}
      {line(23, 77, 151, 77, dim)}
      {line(87, 13, 87, 141, dim)}
      {line(87, 77, 87 + u * scale, 77 - v * scale, blue, 6)}
      {dot(87 + u * scale, 77 - v * scale, blue, 8)}
      {line(87, 77, 87 + x * scale, 77 - y * scale, red, 3)}
      {dot(87 + x * scale, 77 - y * scale, red, 5)}
      {dot(87, 77, ink, 2)}
      {dot(189, 65, blue)}
      {label(256, 70, 'Reader (' + u + ', ' + v + ')')}
      {dot(189, 103, red)}
      {label(256, 108, 'Other (' + x + ', ' + y + ')')}
    </>
  )
}
function timeline(title: string, values: number[], note: string) {
  const top = Math.max(...values, 1),
    width = 300 / (values.length - 1)
  return (
    <>
      {label(180, 25, title, 14)}
      {line(30, 110, 330, 110, dim)}
      {values.map((v, i) => (
        <g key={i}>
          {i > 0 &&
            line(
              30 + (i - 1) * width,
              110 - (63 * values[i - 1]) / top,
              30 + i * width,
              110 - (63 * v) / top,
              blue,
              3,
            )}
          {dot(30 + i * width, 110 - (63 * v) / top, i === values.length - 1 ? yellow : mint, 4)}
        </g>
      ))}
      {label(180, 137, note)}
    </>
  )
}
function scene({ a, b, index: n, result: r }: Props) {
  switch (n) {
    case 0:
      return (
        <>
          {label(180, 24, 'One tile per visible cover', 14)}
          {range(b).map((i) => (
            <g key={i}>
              {rect(
                32 + 15 * (i % 20),
                35 + 16 * Math.floor(i / 20),
                12,
                14,
                i < a ? mint : dim,
                2,
              )}
            </g>
          ))}
          {dot(88, 131, mint)}
          {label(137, 135, a + ' opened')}
          {dot(205, 131, dim)}
          {label(266, 135, b - a + ' passed')}
        </>
      )
    case 1:
      return bars(
        'Separate exposure from intent',
        [
          ['Opened', a - 6],
          ['Skipped', 6, red],
          ['Unseen', r, yellow],
        ],
        b,
      )
    case 2:
      return bars(
        'From opening to finishing',
        [
          ['Opens', a],
          ['Finishes', r],
          ['Unfinished', a - r, red],
        ],
        50,
      )
    case 3:
      return parts('Influence on squared error', 'Base', 1, 'From reads', a * b)
    case 4:
      return timeline(
        'One event fades over time',
        range(9).map((i) => 0.5 ** ((i * a) / 8 / b)),
        'Today → day ' + a + ' · ' + fmt(100 * r) + '% left',
      )
    case 5:
      return bars(
        'Observed and smoothed rates',
        [
          ['Prior', 0.2, blue],
          ['Observed', a / 10],
          ['Adjusted', r, yellow],
        ],
        1,
      )
    case 6:
      return bars(
        'Exposure share over two rounds',
        [
          ['Before', a],
          ['New views %', 80, yellow],
          ['Combined', r, mint],
        ],
        100,
      )
    case 7:
      return parts('A profile built from saved books', 'Mystery', a, 'Nature', b)
    case 8:
      return bars('Weight per word and per blurb', [
        ['One mention', Math.log(100 / b)],
        ['All mentions', r],
      ])
    case 9:
      return parts('Contributions to the score', 'Travel', a * 0.8, 'History', b * 0.2)
    case 10:
      return vector(a, b, 3, 1, 'Angle between profiles')
    case 11:
      return bars(
        'Stable and immediate interest',
        [
          ['Durable', 6],
          ['Session', b],
          ['Blend', r, yellow],
        ],
        10,
      )
    case 12:
      return bars('A deliberate hide pulls harder', [
        ['Saves', a * 0.6],
        ['Hides', -b * 0.9, red],
        ['Net', r, mint],
      ])
    case 13:
      return parts(
        'Influence as evidence arrives',
        'Behavior %',
        (100 * a) / (a + 10),
        'Content %',
        1000 / (a + 10),
      )
    case 14:
      return parts('Union of two reading histories', 'Both', a, 'Only one', b)
    case 15:
      return bars(
        'Comparing audiences',
        [
          ['Book A', 25],
          ['Book B', b],
          ['Shared', a, yellow],
        ],
        100,
      )
    case 16:
      return bars(
        'How far above a typical rating?',
        [
          ['This review', a],
          ['Usual', b],
          ['Difference', r, r < 0 ? red : mint],
        ],
        5,
      )
    case 17:
      return vector(a, b, 1, -1, 'Rating deviations')
    case 18:
      return bars(
        'The estimate sits between votes',
        [
          ['Vote A', b],
          ['Vote B', 4],
          ['Weighted', r, yellow],
        ],
        5,
      )
    case 19:
      return bars(
        'Less trust in small samples',
        [
          ['Raw', 0.9],
          ['After shrink', r],
        ],
        1,
      )
    case 20:
      return (
        <>
          {label(180, 23, 'One reader, then one eligible title', 14)}
          {range(10).map((i) => (
            <g key={i}>
              {line(48, 80, 180, 35 + 10 * i, i < a ? blue : dim)}
              {i < a && line(180, 35 + 10 * i, 311, 80, mint, 1 + 40 / b)}
              {dot(180, 35 + 10 * i, i < a ? yellow : dim, 4)}
            </g>
          ))}
          {dot(48, 80, blue, 13)}
          {dot(311, 80, mint, 13)}
          {label(48, 111, 'Seed')}
          {label(311, 111, 'Next')}
        </>
      )
    case 21:
      return bars(
        'Reader and title offsets',
        [
          ['Global', 3.5],
          ['With reader', 3.5 + a],
          ['Both', r, yellow],
        ],
        5.5,
      )
    case 22:
      return bars(
        'Matching signs raise the prediction',
        [
          ['Base', 3],
          ['Product', a * b, red],
          ['Together', r, mint],
        ],
        4,
      )
    case 23:
      return bars('Numbers held in memory', [
        ['Dense table', a * 500],
        ['Reader rows', a * b],
        ['Book rows', 500 * b, yellow],
      ])
    case 24:
      return bars(
        'Did the update overshoot?',
        [
          ['Before', b],
          ['Target', 3, yellow],
          ['After', r * b, mint],
        ],
        4,
      )
    case 25:
      return timeline(
        'Repeated decay without data',
        range(b + 1).map((i) => 2 * (1 - 0.25 * a) ** i),
        'Step 0 → ' + b + ' · initial weight 2',
      )
    case 26:
      return bars(
        'One fitted reader, two books',
        [
          ['Target A', 1, yellow],
          ['Predicted A', 2 * r],
          ['Predicted B', r, red],
        ],
        1,
      )
    case 27:
      return bars('Only the score gap enters the loss', [
        ['Saved', a],
        ['Comparison', b],
        ['Margin', a - b, yellow],
      ])
    case 28:
      return (
        <>
          {label(180, 23, 'Encode separately, score together', 14)}
          {['Reader', a + ' books'].map((t, i) => (
            <g key={i}>
              {label(56, 57 + 53 * i, t, 12)}
              {range(9).map((k) => (
                <g key={k}>
                  {rect(100 + 15 * k, 40 + i * 53, 12, 24, k < b / 8 ? (i ? mint : blue) : dim, 2)}
                </g>
              ))}
              {line(241, 52 + i * 53, 276, 78)}
            </g>
          ))}
          {dot(291, 78, yellow, 17)}
          {label(291, 84, '×', 19)}
          {label(180, 139, 'One colored block = 8 coordinates')}
        </>
      )
    case 29:
      return (
        <>
          {label(180, 23, 'Search the highlighted partitions', 14)}
          {range(b).map((i) => (
            <g key={i}>
              {rect(
                37 + 29 * (i % 10),
                34 + 15 * Math.floor(i / 10),
                25,
                12,
                i < a ? mint : dim,
                2,
              )}
            </g>
          ))}
          {label(180, 135, 'Equal groups · ' + fmt(r) + '% scanned')}
        </>
      )
    case 30:
      return bars(
        'Total slots versus distinct titles',
        [
          ['Nominated', a + 20],
          ['Duplicate IDs', b, red],
          ['Unique', r, mint],
        ],
        120,
      )
    case 31:
      return shelf(
        'Ten relevant titles',
        Math.min(a, b),
        10,
        'At most ' + Math.min(a, b) + ' can reach this shelf',
      )
    case 32:
      return parts('Sigmoid splits a binary outcome', 'Open %', 100 * r, 'Skip %', 100 * (1 - r))
    case 33:
      return parts('Before dividing by the total', 'Lead mass', Math.exp(a), 'Other mass', b)
    case 34:
      return bars(
        'Minutes per open and per view',
        [
          ['If opened', b],
          ['Per view', r],
        ],
        18,
      )
    case 35:
      return bars('Similarity reduces marginal value', [
        ['Relevance', 0.65 * a],
        ['Redundancy', -0.35 * b, red],
        ['Next score', r, mint],
      ])
    case 36:
      return (
        <>
          {label(180, 25, 'Five books make ten pairs', 14)}
          {range(10).map((i) => (
            <g key={i}>
              {rect(30 + i * 30, 40, 26, 66, dim)}
              {rect(
                30 + i * 30,
                106 - 66 * (i < a ? b : 0.1),
                26,
                66 * (i < a ? b : 0.1),
                i < a ? yellow : blue,
              )}
            </g>
          ))}
          {label(180, 132, 'Height = similarity · ' + a + ' close pairs')}
        </>
      )
    case 37:
      return bars(
        'Raw and relevance-weighted bits',
        [
          ['Rarity', -Math.log2(a / 100)],
          ['Weighted', r],
        ],
        3.4,
      )
    case 38:
      return shelf(
        'Six places on the shelf',
        r,
        6,
        '✓ Same author · other places open to alternatives',
      )
    case 39:
      return bars(
        'History share out of ten',
        [
          ['Profile', a / 10],
          ['Shelf', b / 10],
          ['Gap', 10 * r, red],
        ],
        10,
      )
    case 40:
      return bars(
        'First-slot equivalents',
        [
          ['Raw count', b],
          ['Rank ' + a, r],
        ],
        90,
      )
    case 41:
      return bars(
        'Will the release win the slot?',
        [
          ['Base', 0.4],
          ['Rival', 0.65, yellow],
          ['With bonus', r, mint],
        ],
        1.2,
      )
    case 42:
      return (
        <>
          {label(180, 24, 'Which labels have matured?', 14)}
          {range(11).map((i) => (
            <g key={i}>
              {rect(19 + 29.5 * i, 49, 26, 43, i <= r ? mint : i <= a ? yellow : dim)}
              {label(32 + 29.5 * i, 76, i)}
            </g>
          ))}
          {line(46 + 29.5 * a, 40, 46 + 29.5 * a, 99, ink, 2)}
          {label(180, 126, 'Green = ready · amber = pending · line = cutoff')}
        </>
      )
    case 43:
      return shelf('Every position counts', a, b, a + ' relevant · ' + (b - a) + ' irrelevant')
    case 44:
      return parts('All relevant titles', 'Found', a, 'Missing', b - a)
    case 45:
      return (
        <>
          {label(180, 26, 'Read from the first slot', 14)}
          {range(9).map((i) => (
            <g key={i}>
              {rect(21 + 36 * i, 44, 30, 54, i === a - 1 ? mint : dim)}
              {label(36 + 36 * i, 76, i + 1)}
            </g>
          ))}
          {label(180, 126, 'First hit at ' + a + ' · ' + b + ' sessions without a hit')}
        </>
      )
    case 46:
      return bars(
        'Discount the second slot',
        [
          ['First gain', a],
          ['Second gain', b / Math.log2(3)],
          ['Total', a + b / Math.log2(3), yellow],
        ],
        6.6,
      )
    case 47:
      return parts('One count per eligible title', 'Surfaced', a, 'Never shown', b - a)
    case 48:
      return bars('Lift in percentage points', [
        ['New', b, b < 0 ? red : blue],
        ['Returning', 2],
        ['Overall', r, yellow],
      ])
    case 49:
      return parts('Two paths to a leader win', 'Exploit %', 100 - a, 'Random win %', a / b)
    case 50:
      return parts(
        'Optimism adds to observed reward',
        'Average',
        b / 100,
        'Bonus',
        Math.sqrt((2 * Math.log(100)) / a),
      )
    case 51:
      return bars(
        'Same action under two policies',
        [
          ['Logged %', a],
          ['Target %', b],
        ],
        100,
      )
    case 52:
      return bars(
        'Compare lift to sampling noise',
        [
          ['Lift in points', b],
          ['Std. error', b / r],
        ],
        9,
      )
    case 53:
      return parts('End-to-end budget in milliseconds', 'Fixed', 18, 'Batches', r - 18)
    case 54:
      return bars(
        'Expected saves per thousand',
        [
          ['Healthy path', 2 * (100 - a)],
          ['Backup', (a * b) / 10],
          ['Total', r, yellow],
        ],
        200,
      )
  }
}
export function PickFrame(p: Props) {
  const note = p.x + ' ' + p.a + ' · ' + p.y + ' ' + p.b
  return (
    <svg
      role="img"
      aria-label={note + ' · ' + p.metric + ' ' + p.result}
      viewBox="0 0 360 210"
      style={{
        display: 'block',
        maxWidth: 540,
        width: '100%',
        marginInline: 'auto',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {rect(1, 1, 358, 208, '#f1f4ff', 18)}
      {scene(p)}
      {label(180, 164, note, 13)}
      {label(180, 190, p.metric + ' · ' + p.result, 16)}
    </svg>
  )
}
