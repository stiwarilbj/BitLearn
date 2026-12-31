import type { Art } from '../read/model'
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
  strip,
} from '../sims/diagram'
type Props = Extract<Art, { art: 'rlFrame' }>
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
function fork(title: string, labels: string[], scores: number[], picked?: number) {
  return (
    <>
      {text(180, 23, title, 14)}
      {[0, 1].map((i) => (
        <g key={i}>
          {link(95, 91, 185, 56 + 70 * i, i === picked ? ink : '#8d9cbd', i === picked ? 5 : 2)}
          {box(
            174,
            33 + i * 70,
            170,
            51,
            i === picked ? mint : picked === undefined ? [blue, violet][i] : fog,
            10,
          )}
          {text(259, 54 + i * 70, labels[i])}
          {text(259, 72 + i * 70, fmt(scores[i]), 14)}
        </g>
      ))}
      {box(15, 69, 92, 44, sun, 12)}
      {text(61, 96, 'At fork')}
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
function memory(label: string, count: number, n: number, lead: string, tail: string) {
  return (
    <>
      {text(180, 25, label, 14)}
      {strip(65, count, (i) => (i < n ? blue : violet))}
      {text(180, 126, lead + ' · ' + n + '     /     ' + tail + ' · ' + (count - n), 14)}
    </>
  )
}
function scene({ index, a, b, result: r }: Props) {
  switch (index) {
    case 0: {
      const x = 36 + 32 * r,
        goal = 36 + 32 * b
      return (
        <>
          {text(180, 23, 'How far can one command take us?', 14)}
          {box(15, 33, 330, 97, '#d9e3ff', 12)}
          <path fill="#b7c8eb" d="M15 93L66 62L108 81L167 51L234 82L268 69L314 79L345 52V112H15Z" />
          {dot(47, 53, '#fff4ca', 11)}
          {link(goal, 53, goal, 99, ink, 2)}
          <path
            d={'M' + goal + ' 51h21l-5 7 5 7h-21Z'}
            stroke={ink}
            strokeWidth="2"
            fill={r === b ? mint : coral}
          />
          {each(b + 1).map((i) => (
            <g key={i}>
              {box(22 + i * 32, 99, 28, 24, i === 0 ? sun : i <= r ? mint : '#fff', 5)}
              {text(36 + i * 32, 115, i, 11)}
            </g>
          ))}
          {box(x - 16, 74, 32, 18, sun, 6)}
          {box(x - 11, 77, 22, 10, ink, 4)}
          {dot(x - 5, 82, mint, 2.7)}
          {dot(x + 5, 82, mint, 2.7)}
          {[-9, 9].map((i) => (
            <g key={i}>{dot(x + i, 92, ink, 5)}</g>
          ))}
          {text(
            180,
            151,
            (r === b ? 'Arrived' : 'Short by ' + (b - r)) + ' · ' + (a - r) + ' charge left',
            13,
          )}
        </>
      )
    }
    case 1:
      return bars('A delivery ledger', ['Step costs', -a], ['On arrival', b], ['Net', r])
    case 2:
      return steps(
        'Ten points after a delay',
        each(9).map((i) => 10 * (b / 10) ** i),
        'Steps before payment',
        a,
      )
    case 3:
      return fork('How the last record ends', ['Terminal reward', 'Paused target'], [-1, r - 1])
    case 4:
      return steps(
        'Reward without another delivery',
        each(a + 1).map((i) => i * (b - 2)),
        'Circuits completed',
      )
    case 5:
      return steps(
        'The cost of another visit',
        each(a + 1).map((i) => (i * b) / 10),
        'Suboptimal pulls',
      )
    case 6:
      return flow('The sample mean moves', ['Old mean', 4], ['Surprise', b - 4], ['New mean', r])
    case 7:
      return shares('Probability of the next choice', 'Favorite', 'Other arms', r)
    case 8:
      return bars('Why a bed looks promising', ['Mean', 0.4], ['Bonus', r - 0.4], ['UCB', r])
    case 9:
      return shares('Influence after the last update', 'Original', 'Recent samples', r)
    case 10:
      return grid(
        'One key per tile and charge pair',
        a,
        b,
        () => true,
        'Columns are tiles · rows are levels',
      )
    case 11:
      return fork(
        'Mean payoff by landing branch',
        ['Safe · ' + (100 - 10 * a) + '%', 'Slip · ' + a * 10 + '%'],
        [(1 - a / 10) * b, (-4 * a) / 10],
      )
    case 12:
      return fork(
        'Contribution to the policy value',
        ['Fast · ' + a * 10 + '%', 'Safe · ' + (100 - 10 * a) + '%'],
        [(a * b) / 10, (1 - a / 10) * 5],
      )
    case 13:
      return bars('What the valley is worth now', ['Toll', -a], ['Future', b * 0.8], ['Together', r])
    case 14:
      return shares('After observing blue', 'Ice', 'Rock', r)
    case 15:
      return steps(
        'Each backup adds another orbit',
        each(a + 1).map((i) => 2 * b * (1 - 0.5 ** i)),
        'Sweeps from zero',
      )
    case 16:
      return fork('Keep the better estimate', ['Current', 'Alternative'], [b, a], a > b ? 1 : 0)
    case 17:
      return (
        <>
          {text(180, 23, 'Value travels back from the goal', 14)}
          {strip(
            71,
            b,
            (i) => (i >= b - a ? mint : fog),
            (i) => (i >= b - a ? +(10 * 0.8 ** (b - 1 - i)).toFixed(1) : 0),
          )}
          {text(55, 53, 'Start')}
          {text(301, 53, 'Goal →')}
          {text(180, 132, 'Updated tiles · ' + Math.min(a, b) + ' of ' + b)}
        </>
      )
    case 18:
      return bars(
        'From one pass to the full bound',
        ['Residual', a / 100],
        ['Tail', r - a / 100],
        ['Bound', r],
      )
    case 19:
      return fork(
        'Best reachable prize',
        ['At base', a >= b ? 'On arrival' : 'Too late'],
        [3, a >= b ? 9 : 0],
        a >= b ? 1 : 0,
      )
    case 20:
      return bars(
        'Trip outcomes before averaging',
        ['Deliveries', 8 * a],
        ['Failed trips', -2 * b],
        ['Sum', 8 * a - 2 * b],
      )
    case 21:
      return steps(
        'Returns from each visit to base',
        each(a + 1).map((i) => b - a + i),
        'First visit at zero · last at ' + a,
      )
    case 22:
      return bars(
        'Is the target above the estimate?',
        ['Prediction', a],
        ['Target', b * 0.8 - 1],
        ['Error', r],
      )
    case 23:
      return steps(
        'Folding rewards in reverse',
        each(a + 1).map((i) => (b + 5) * 0.8 ** i - 5),
        'Observed steps folded in',
      )
    case 24:
      return steps(
        'Credit after a single visit',
        each(9).map((i) => (0.09 * b) ** i),
        'Lag since the visit',
        a,
      )
    case 25:
      return flow('One entry changes', ['Old Q', 4], ['Correction', r - 4], ['New Q', r])
    case 26:
      return bars('A sampled continuation', ['Cost', -b], ['Next move', 0.9 * a], ['Target', r])
    case 27:
      return fork('Choose the larger estimate', ['North', 'East'], [a, b], a >= b ? 0 : 1)
    case 28:
      return fork(
        'Expected contribution by exit',
        ['Safe · ' + (100 - 5 * a) + '%', 'Danger · ' + 5 * a + '%'],
        [6 * (1 - a / 20), (-b * a) / 20],
      )
    case 29:
      return bars(
        'One risky crossing',
        ['Time saved', 2],
        ['Rescue', (-a * b) / 100],
        ['Difference', r],
      )
    case 30:
      return bars('Weighted readings', ['Energy', 2 * a], ['Slope', -3 * b], ['Prediction', r])
    case 31:
      return flow(
        'One parameter affects both tiles',
        ['Signal', a],
        ['Weight shift', 0.2 * a],
        ['Next shift', r],
      )
    case 32:
      return steps(
        'A threshold changes the slope',
        each(10).map((i) => Math.max(0, i - b)),
        'Input level',
        a,
      )
    case 33:
      return bars(
        'The effect of a large miss',
        ['Squared / 2', 0.5 * a * a],
        ['Huber', r],
        ['Reduction', 0.5 * a * a - r],
      )
    case 34:
      return steps(
        'How errors feed back',
        each(b + 1).map((i) => (a / 10) ** i),
        'Updates from a unit error',
      )
    case 35:
      return memory('Oldest to newest', b, r, 'Retained', 'Fresh')
    case 36:
      return shares('Sampling a transition', 'Rescue', 'Both routine', r)
    case 37:
      return bars(
        'Parameter before and after mixing',
        ['Old target', 4],
        ['Online', b],
        ['New target', r],
      )
    case 38:
      return (
        <>
          {text(180, 23, 'Select above · evaluate below', 14)}
          {['Online', 'Frozen'].map((label, i) => (
            <g key={label}>
              {text(54, 87 + i * 54, label)}
              {[0, 1].map((j) => (
                <g key={j}>
                  {box(
                    103 + 120 * j,
                    60 + i * 54,
                    110,
                    40,
                    (a > 5 ? 1 : 0) === j ? (i ? mint : sun) : fog,
                    8,
                  )}
                  {text(
                    158 + 120 * j,
                    86 + i * 54,
                    [
                      [5, a],
                      [3, b],
                    ][i][j],
                    16,
                  )}
                </g>
              ))}
            </g>
          ))}
          {text(158, 49, 'North')}
          {text(278, 49, 'East')}
        </>
      )
    case 39:
      return grid(
        'One square per sample drawn',
        a,
        b,
        () => true,
        'Each row is a batch · ' + a * b + ' draws',
      )
    case 40:
      return shares('Two normalized scores', 'East', 'West', r)
    case 41:
      return flow('A sampled gradient', ['Reward', b], ['1 − p', 1 - a / 10], ['Product', r])
    case 42:
      return bars('Compare against the critic', ['Return', a], ['Baseline', b], ['Advantage', r])
    case 43:
      return bars(
        'Each error after discounting',
        ['Now', -2],
        ['Next', 0],
        ['Two later', b * (0.09 * a) ** 2],
      )
    case 44:
      return bars(
        'Credit on a positive sample',
        ['Raw', a * 0.4],
        ['Ceiling', 4 + b * 0.2],
        ['Credited', r],
      )
    case 45:
      return memory('Candidate actions in the log', b, b - r, 'Observed', 'Unknown')
    case 46:
      return bars('Probability of the recorded action', ['Candidate', a / 10], ['Logger', b / 10])
    case 47:
      return (
        <>
          {text(180, 25, 'Influence of each record', 14)}
          {track(
            65,
            [[a, sun], ...each(b).map((i): [number, string] => [1, i % 2 ? blue : mint])],
            a + b,
          )}
          {text(180, 122, 'Yellow record · ' + fmt((100 * a) / (a + b)) + '% of weight')}
          {text(180, 147, b + 1 + ' observations in total')}
        </>
      )
    case 48:
      return flow(
        'Correction to the model estimate',
        ['Average', 5],
        ['Correction', b * (a - 4)],
        ['Adjusted', r],
      )
    case 49:
      return flow(
        'From fleet to expected stalls',
        ['Missions', 1000],
        ['Exposed', a * 10],
        ['Expected', r],
      )
  }
}
export function RlFrame(p: Props) {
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
