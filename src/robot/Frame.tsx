import { bars, flow, shares, grid, steps } from '../sims/figures'
import {
  box,
  dot,
  link,
  text,
  each,
  ink,
  mint,
  fog,
  coral,
  sun,
  blue,
  violet,
  fmt,
} from '../sims/diagram'
import { drive, joints, solve, rad } from './models'
import type { Art } from '../read/model'
type Props = Extract<Art, { art: 'robotFrame' }>
const indigo = '#5840c6'
export function Wave({ hz, rate }: { hz: number; rate: number }) {
  const y = (t: number) => 88 - 42 * Math.cos(t * hz * 2 * Math.PI)
  return (
    <>
      {link(20, 88, 340, 88, '#a7b2cc', 1)}
      <polyline
        points={each(321)
          .map((t) => [20 + t, y(t / 320)].join(','))
          .join(' ')}
        fill="none"
        stroke={indigo}
        strokeWidth={2}
      />
      <polyline
        points={each(rate + 1)
          .map((i) => [20 + (i * 320) / rate, y(i / rate)].join(','))
          .join(' ')}
        fill="none"
        stroke={ink}
        strokeDasharray="4 4"
        strokeWidth={1.5}
      />
      {each(rate + 1).map((i) => (
        <g key={i}>{dot(20 + (i * 320) / rate, y(i / rate), sun, 4)}</g>
      ))}
      {text(180, 157, 'One second · gold dots are samples', 12)}
    </>
  )
}
export function ArmPlot({
  pose,
  target,
}: {
  pose: ReturnType<typeof joints> | null
  target?: [number, number]
}) {
  const x = (u: number) => 180 + 7 * u,
    y = (v: number) => 86 - 7 * v
  return (
    <>
      <circle cx="180" cy="86" r="70" fill="#d2eee9" stroke="#579e96" strokeDasharray="4 3" />
      <circle cx="180" cy="86" r="14" fill="#f1f4ff" stroke="#579e96" />
      {link(93, 86, 267, 86, '#94b3bc', 1)}
      {link(180, 8, 180, 164, '#94b3bc', 1)}
      {pose && (
        <>
          {link(180, 86, x(pose.x), y(pose.y), ink, 14)}
          {link(180, 86, x(pose.x), y(pose.y), blue, 10)}
          {link(x(pose.x), y(pose.y), x(pose.tipX), y(pose.tipY), ink, 12)}
          {link(x(pose.x), y(pose.y), x(pose.tipX), y(pose.tipY), sun, 8)}
          {dot(x(pose.x), y(pose.y), 'white', 6)}
          {dot(x(pose.tipX), y(pose.tipY), mint, 5)}
        </>
      )}
      {dot(180, 86, ink, 5)}
      {target && (
        <circle
          cx={x(target[0])}
          cy={y(target[1])}
          r={8}
          fill="none"
          stroke={pose ? indigo : '#b6291c'}
          strokeWidth={2.5}
        />
      )}
      {text(51, 71, 'Links', 12)}
      {text(51, 91, '6 + 4 cm', 13)}
      {text(306, 71, 'Reach', 12)}
      {text(306, 91, pose ? '2–10 cm' : 'Outside', 13)}
    </>
  )
}
export function Trail({
  left,
  right,
  time,
  track = 20,
  horizon = time,
}: {
  left: number
  right: number
  time: number
  track?: number
  horizon?: number
}) {
  const p = drive(left, right, time, track),
    points = each(81).map((i) => drive(left, right, (time * i) / 80, track))
  // Frame the entire run so a straight drive advances against a fixed grid during playback.
  const bounds =
    horizon === time ? points : each(161).map((i) => drive(left, right, (horizon * i) / 160, track))
  const scale =
    60 / Math.max(10, ...bounds.map((q) => Math.max(Math.abs(q.x) * 0.44, Math.abs(q.y))))
  return (
    <>
      {each(15).map((i) => (
        <g key={i}>{link(12 + 24 * i, 10, 12 + 24 * i, 162, fog, 1)}</g>
      ))}
      {each(7).map((i) => (
        <g key={i}>{link(9, 14 + 24 * i, 351, 14 + 24 * i, fog, 1)}</g>
      ))}
      {dot(180, 87, coral, 5)}
      <polyline
        fill="none"
        stroke={indigo}
        strokeWidth={3}
        points={points.map((q) => [180 + scale * q.x, 87 - scale * q.y].join(',')).join(' ')}
      />
      <g
        transform={
          'translate(' +
          (180 + p.x * scale) +
          ',' +
          (87 - p.y * scale) +
          ') rotate(' +
          (-p.angle * 180) / Math.PI +
          ')'
        }
      >
        {box(-14, -11, 28, 22, ink, 7)}
        {box(-12, -9, 24, 18, mint, 5)}
        {box(-9, -15, 18, 6, ink, 2)}
        {box(-9, 9, 18, 6, ink, 2)}
        <path d="M-3 -5L7 0L-3 5Z" fill={ink} />
      </g>
    </>
  )
}
function row(
  title: string,
  n: number,
  color: (i: number) => string,
  note: string,
  content?: (i: number) => string | number,
) {
  const w = Math.min(48, 320 / n)
  return (
    <>
      {text(180, 28, title, 14)}
      {each(n).map((i) => (
        <g key={i}>
          {box(180 + (i - n / 2) * w + 1, 61, w - 2, 47, color(i), 5)}
          {content && text(180 + (i + 0.5 - n / 2) * w, 90, content(i), 13)}
        </g>
      ))}
      {text(180, 144, note, 12)}
    </>
  )
}
function trace(title: string, values: number[], note: string, ref?: number) {
  const lo = Math.min(0, ref ?? 0, ...values),
    hi = Math.max(lo + 0.01, ref ?? 0, ...values)
  const y = (v: number) => 128 - (85 * (v - lo)) / (hi - lo),
    x = (i: number) => (values.length === 1 ? 180 : 24 + (312 * i) / (values.length - 1))
  return (
    <>
      {text(180, 24, title, 14)}
      {link(24, y(0), 336, y(0), '#93a2ba', 1)}
      {ref !== undefined && (
        <path d={'M24 ' + y(ref) + 'h312'} stroke="#bc4031" strokeWidth={2} strokeDasharray="5 4" />
      )}
      {values.map((v, i) => (
        <g key={i}>
          {i > 0 && link(x(i - 1), y(values[i - 1]), x(i), y(v), indigo, 2.5)}
          {dot(x(i), y(v), i === values.length - 1 ? sun : mint, 3.5)}
        </g>
      ))}
      {text(180, 156, note, 12)}
    </>
  )
}
function scene({ index, a, b, result: r }: Props) {
  const t = each(Math.min(20, b + 1))
  switch (index) {
    case 0:
      return (
        <>
          {text(180, 27, 'One timer tick per group of ' + b, 14)}
          {each(2 * b).map((i) => (
            <g key={i}>
              {box(22 + (316 * i) / (2 * b), 50, 316 / (2 * b) - 2, 28, i < b ? blue : violet)}
              {link(23 + (316 * i) / (2 * b), 81, 23 + (316 * i) / (2 * b), 96)}
            </g>
          ))}
          {link(23, 109, 180, 109, indigo, 5)}
          {text(180, 148, 'Two divided ticks · ' + fmt(2 * r) + ' µs')}
        </>
      )
    case 1:
      return trace(
        'Eight-bit counter',
        t.map((i) => (a + i) % 256),
        'From tick zero to tick ' + b,
        255,
      )
    case 2:
      return row(
        'Port bits · high to low',
        9,
        (i) => (i === 8 - b ? sun : (r >> (8 - i)) & 1 ? mint : fog),
        'Gold marks the selected bit',
        (i) => (r >> (8 - i)) & 1,
      )
    case 3:
      return (
        <>
          {text(180, 23, 'Pulse length vs required samples')}
          {[1, 2, a, 1].map((n, i) => (
            <g key={i}>
              {box(44 + 74 * i, 130 - n * 10, 48, n * 10, n >= b ? mint : coral)}
              {text(68 + 74 * i, 150, n)}
            </g>
          ))}
          {link(24, 130 - b * 10, 333, 130 - b * 10, ink, 2)}
        </>
      )
    case 4:
      return row(
        'Two PWM periods',
        b * 2,
        (i) => (i % b < a ? sun : fog),
        'Gold is high · gray is low',
      )
    case 5:
      return row(
        'Possible polling delays in µs',
        b,
        (i) => (i < a ? mint : coral),
        'Mint samples fall inside the pulse',
        (i) => i,
      )
    case 6:
      return bars('Memory at peak nesting', ['Calls', a * b], ['Interrupt', 96], ['Remaining', r])
    case 7:
      return bars(
        'Charge by phase in µC',
        ['Awake', 8 * a * b],
        ['Sleep', 0.2 * (10 - a) * b],
        ['Total', r],
      )
    case 8:
      return flow('From voltage to integer', ['mV', a], ['Bins', 2 ** b], ['Code', r])
    case 9:
      return bars('Calibration in counts', ['Raw', a], ['Zero', b], ['Corrected', a - b])
    case 10:
      return (
        <>
          {text(180, 24, 'Cosine and joined samples')}
          <Wave hz={a} rate={b} />
        </>
      )
    case 11:
      return row(
        'Trailing window',
        b,
        (i) => (i >= b - a ? mint : fog),
        'Mint slots hold the new reading',
        (i) => (i >= b - a ? 1 : 0),
      )
    case 12:
      return row(
        'Sorted samples · center in gold',
        9,
        (i) => (i === 4 ? sun : i < 9 - a ? mint : coral),
        'Spikes cluster at the right',
        (i) => (i < 9 - a ? b : 200),
      )
    case 13:
      return (
        <>
          {text(180, 26, 'Outgoing ping and returning echo')}
          {box(18, 48, 33, 84, blue)}
          {box(84 + r * 0.15, 44, 14, 92, violet)}
          {link(51, 68, 84 + r * 0.15, 68, ink, 2)}
          {link(51, 110, 84 + r * 0.15, 110, ink, 2)}
          {text(67 + r * 0.075, 61, '→', 20)}
          {text(67 + r * 0.075, 104, '←', 20)}
          {text(180, 157, 'Total path · ' + 2 * r + ' mm')}
        </>
      )
    case 14:
      return row(
        'Decoded edges over ' + b + ' ms',
        a,
        () => blue,
        '120 counts represent a full turn',
        (i) => i + 1,
      )
    case 15:
      return (
        <>
          {text(180, 24, 'Image motion during exposure')}
          {each(9).map((i) => (
            <g key={i} opacity={0.16 + i / 12}>
              {box(30 + 32 * i, 56, 29, 56, fog)}
              {dot(45 + (32 * r * i) / 8, 84, violet, 12)}
            </g>
          ))}
          {text(180, 148, 'Each square spans one pixel')}
        </>
      )
    case 16:
      return row(
        'One UART frame · ' + a + ' sent',
        10,
        (i) => (i === 0 ? mint : i === 9 ? coral : blue),
        'Start · eight data bits · stop',
        (i) => (i === 0 ? 'S' : i === 9 ? 'E' : i - 1),
      )
    case 17:
      return row(
        'Nine clocks per slot',
        3 + a,
        (i) => (i < 3 ? sun : mint),
        'Two addresses and a pointer before data',
        (i) => ['W', 'P', 'R'][i] ?? 'D',
      )
    case 18:
      return row(
        'Clocked word slots',
        1 + a + b,
        (i) => (!i ? blue : i <= b ? fog : mint),
        'Command · dummy · useful data',
      )
    case 19:
      return (
        <>
          {text(180, 27, 'Low four ID bits · leading bits match')}
          {[a, b].map((v, j) => (
            <g key={j}>
              {text(64, 71 + 51 * j, 'ID ' + v)}
              {each(4).map((i) => (
                <g key={i}>
                  {box(105 + 55 * i, 45 + 51 * j, 48, 39, v === r ? mint : fog)}
                  {text(129 + 55 * i, 70 + 51 * j, (v >> (3 - i)) & 1)}
                </g>
              ))}
            </g>
          ))}
        </>
      )
    case 20:
      return row(
        'Write from the first slot',
        b,
        (i) => (i === b - 1 ? sun : i < a ? mint : fog),
        'Gold reserves the empty state',
        (i) => (i === b - 1 ? '–' : i < a ? i + 1 : ''),
      )
    case 21:
      return bars('Core cycles', ['CPU copy', a * 3], ['DMA', b + 12], ['Saved', r])
    case 22:
      return row(
        'Packet boundaries change color',
        2 * a + 3,
        (i) => (i >= r * b ? fog : [mint, blue, sun][Math.floor(i / b) % 3]),
        'Gray suffix waits for more bytes',
      )
    case 23:
      return trace(
        'Sample age at delivery',
        each(a).map((i) => r - i * b),
        'Oldest to newest · includes two ms transit',
      )
    case 24:
      return bars(
        'End of round ' + b + ' in ms',
        ['Scheduled', 10 * b],
        ['Actual', (10 + a) * b],
        ['Late', r],
      )
    case 25:
      return bars('Latency breakdown in µs', ['Masked', a], ['Entry', 3], ['Handler', b])
    case 26:
      return bars(
        'Single core demand in percent',
        ['Existing', 40],
        ['New', r - 40],
        ['Capacity', 100],
      )
    case 27:
      return row(
        'Tick-by-tick schedule',
        r,
        (i) => (i % b ? blue : sun),
        'Gold interrupts the blue planner',
      )
    case 28:
      return row(
        'High priority waits through both',
        a + b,
        (i) => (i < b ? coral : mint),
        'Medium runs · lock holder finishes',
      )
    case 29: {
      const n = a * 256 + 252 + b * (a + 1)
      return flow(
        'Stale low byte, current high byte',
        ['Old', a * 256 + 252],
        ['Mixed', Math.floor(n / 256) * 256 + 252],
        ['New', n],
      )
    }
    case 30: {
      const q = [0]
      for (const v of [a, a, 0, a]) q.push(Math.max(0, q[q.length - 1] + v - b))
      return steps('Backlog after each drain', q, 'Interval')
    }
    case 31:
      return bars(
        'Watchdog deadline in ms',
        ['Longest', Math.max(a, 12)],
        ['Timeout', b],
        ['Margin', r],
      )
    case 32:
      return flow('Reduction gearbox', ['Motor', a], ['Divide by', b], ['Wheel', r])
    case 33:
      return (
        <>
          {text(180, 23, 'Wheel radius and rotation count')}
          <circle cx={85} cy={92} r={a} fill={blue} stroke={ink} />
          {link(85, 92, 85 + a, 92)}
          {dot(85, 92)}
          {each(b).map((i) => (
            <g key={i}>{box(164 + i * 19, 75, 16, 35, mint)}</g>
          ))}
          {text(249, 134, 'One bar per turn', 12)}
        </>
      )
    case 34:
      return bars('Wheel and ground distance in cm', ['Wheel', a], ['Ground', a - r], ['Lost', r])
    case 35:
      return bars('Signed velocity in cm/s', ['Left', a], ['Center', r], ['Right', b])
    case 36:
      return <Trail left={10 - a / 2} right={10 + a / 2} time={2} track={b} />
    case 37:
      return <Trail left={a - b} right={a + b} time={4} />
    case 38:
      return bars('Pair scaling in cm/s', ['Fast', a], ['Capped', Math.min(a, 20)], ['Slow', r])
    case 39:
      return trace(
        'Speed after each update',
        each(r + 1).map((i) => Math.min(a, i * b)),
        r + ' steps to cruise',
        a,
      )
    case 40:
    case 41:
    case 64:
    case 77: {
      const angle =
        index === 40
          ? rad(a)
          : index === 41
            ? rad(b + 90)
            : index === 64
              ? rad(b)
              : Math.atan2(a, b)
      const length = index === 40 ? b : index === 41 ? a : index === 64 ? a / 10 : Math.hypot(a, b)
      const x = 180 + 6 * length * Math.cos(angle),
        y = 95 - 6 * length * Math.sin(angle)
      return (
        <>
          {text(
            180,
            21,
            index === 41 ? 'Left offset from x = 10' : 'Local vector and its projections',
          )}
          {link(90, 95, 268, 95, '#a0b1cc')}
          {link(180, 31, 180, 157, '#a0b1cc')}
          {link(180, 95, x, 95, blue, 6)}
          {link(x, 95, x, y, mint, 5)}
          {link(180, 95, x, y, ink, 2)}
          {dot(x, y)}
          {text(295, 100, '+x')}
          {text(157, 42, '+y')}
        </>
      )
    }
    case 42:
      return <ArmPlot pose={joints(rad(a), rad(b))} />
    case 43:
      return (
        <>
          {text(180, 19, 'Possible reach in mint')}
          <circle cx="180" cy="94" r={3 * (a + b)} fill={mint} />
          <circle cx="180" cy="94" r={3 * r} fill="#f1f4ff" />
          {dot(180, 94, ink, 2)}
          {link(180 + 3 * r, 94, 180 + 3 * (a + b), 94)}
        </>
      )
    case 44:
      return <ArmPlot pose={solve(a, b, false)} target={[a, b]} />
    case 45:
      return (
        <>
          {text(180, 24, 'Tip velocity is tangent to the circle')}
          <circle cx="140" cy="95" r={6 * a} stroke={violet} strokeWidth={2} fill="none" />
          {link(140, 95, 140 + 6 * a, 95, ink, 6)}
          {link(140 + 6 * a, 95, 140 + 6 * a, 95 - r * 1.6, coral, 5)}
          {dot(140 + 6 * a, 95)}
          {text(279, 90, 'Speed', 12)}
          {text(279, 112, r + ' cm/s')}
        </>
      )
    case 46:
      return (
        <>
          {text(180, 22, 'Area collapses as the links align')}
          <polygon
            points={
              '165,144 219,144 ' +
              (219 + 9 * b * Math.cos(rad(a))) +
              ',' +
              (144 - 9 * b * Math.sin(rad(a))) +
              ' ' +
              (165 + 9 * b * Math.cos(rad(a))) +
              ',' +
              (144 - 9 * b * Math.sin(rad(a)))
            }
            fill={mint}
            stroke={ink}
            strokeWidth={2}
          />
          {link(165, 144, 219, 144, blue, 6)}
          {link(
            165,
            144,
            165 + 9 * b * Math.cos(rad(a)),
            144 - 9 * b * Math.sin(rad(a)),
            violet,
            6,
          )}
        </>
      )
    case 47:
      return steps(
        'Cubic position in cm',
        each(9).map((i) => b * (3 * (i / 8) ** 2 - 2 * (i / 8) ** 3)),
        'Step',
        a,
      )
    case 48:
      return bars('Signed positions', ['Target', a], ['Actual', b], ['Error', r])
    case 49:
      return trace(
        'Correction over time',
        t.map((i) => 10 - 10 * (1 - a) ** i),
        'Dashed target · ten centimeters',
        10,
      )
    case 50:
      return flow('Balancing a constant load', ['Load', a], ['Gain', b], ['Offset', r])
    case 51:
      return trace(
        'Accumulated effort',
        t.map((i) => i * a * 0.2),
        'Equal time steps',
      )
    case 52:
      return trace(
        'Requested effort',
        t.map((i) => i * a),
        'Dashed output ceiling',
        6,
      )
    case 53:
      return flow('Slope from two observations', ['Change', a], ['Time ms', b], ['Rate', r])
    case 54:
      return bars('Effort components', ['Prediction', a], ['Load', b], ['Residual', r])
    case 55: {
      const v = [0]
      for (let i = 0; i < 8; i++) v.push(v[i] + a * (1 - v[Math.max(0, i - b)]))
      return trace('Position history', v, 'Dashed target · one unit', 1)
    }
    case 56:
      return trace(
        'Angle error in degrees',
        t.map((i) => a * i),
        'Seconds since startup',
      )
    case 57:
      return trace(
        'Position drift in cm',
        t.map((i) => (a * i * i) / 2),
        'Seconds since startup',
      )
    case 58:
      return bars('Tilt estimates in degrees', ['Predicted', a], ['Reference', 20], ['Fused', r])
    case 59:
      return bars('Variance in square cm', ['Initial', 4], ['Added', a * b], ['Current', r])
    case 60:
      return shares('Correction weights', 'Observation', 'Prediction', r)
    case 61:
      return bars('Correction in centimeters', ['Prior', a], ['Beacon', 24], ['Updated', r])
    case 62:
      return bars('Squared distances', ['Residual²', a * a], ['Variance', b])
    case 63:
      return trace(
        'Distance since capture',
        each(9).map((i) => (r * i) / 8),
        'Elapsed time · 0 to ' + b + ' ms',
      )
    case 65:
      return flow(
        'Tile the square room',
        ['Side cm', a * 100],
        ['Cell cm', b],
        ['Per side', Math.sqrt(r)],
      )
    case 66:
      return row(
        'First return along a beam',
        9,
        (i) => (i < r ? mint : i === a - 1 && a <= b ? coral : fog),
        'Clear · obstacle · unobserved',
      )
    case 67:
      return shares('Occupancy belief', 'Occupied', 'Clear', r / 100)
    case 68:
      return shares('After landmark evidence', 'Door A', 'Door B', r / 100)
    case 69:
      return (
        <>
          {text(180, 26, 'Circle area scales with weight')}
          {each(a).map((i) => (
            <g key={i}>{dot(32 + i * 32, 82, i ? blue : sun, i ? 7 : 7 * Math.sqrt(b))}</g>
          ))}
          {text(180, 146, 'Gold has weight ' + b + ' · blue has weight 1')}
        </>
      )
    case 70:
      return (
        <>
          {text(180, 25, 'Landmarks before and after alignment')}
          {[1, 4, 9].map((v) => (
            <g key={v}>
              {link(122 + v * 13, 65, 122 + (v + a - b) * 13, 121, ink)}
              {dot(122 + v * 13, 65, blue)}
              {dot(122 + (v + a - b) * 13, 121, sun)}
            </g>
          ))}
          {text(180, 156, 'Blue reference · gold corrected')}
        </>
      )
    case 71:
      return trace(
        'Cumulative correction in cm',
        t.map((i) => i * r),
        'Start fixed · end adjusted to match',
        a,
      )
    case 72:
      return grid(
        'Shortest cardinal route',
        a + 1,
        b + 1,
        (x, y) => x === a || y === b,
        'Green includes the start and goal',
      )
    case 73:
      return grid(
        'Visited from lower left',
        b,
        b,
        (x, y) => x + b - 1 - y <= a,
        'Green cells are within the wave',
      )
    case 74:
      return bars('Candidate costs', ['Crossing', 2 + 2 * a], ['Detour', 4 + b])
    case 75:
      return bars('Frontier scores', ['Paid', a], ['Candidate', a + b], ['Other', 9])
    case 76:
      return row(
        'Legal center positions',
        a,
        (i) => (i >= b && i < a - b ? mint : coral),
        'Coral positions overlap a wall',
      )
    case 78:
      return row(
        'Arrival in gold · reserved in coral',
        11,
        (i) => (i + 1 === a ? sun : i >= 2 && i < 2 + b ? coral : fog),
        'Release at tick ' + (3 + b),
        (i) => i + 1,
      )
    case 79:
      return grid('Map repair budget', 8, 8, (x, y) => y * 8 + x >= a * b, 'Green visits avoided')
    case 80:
      return flow('Energy during a stop', ['Watts', a], ['Minutes', b], ['Wh', r])
    case 81:
      return bars('Nominal 5 V rail in mV', ['Initial', 5000], ['Loss', r], ['Loaded', 5000 - r])
    case 82:
      return row(
        'Fault latch over nine ticks',
        9,
        (i) => (i >= 9 - r ? coral : i < a ? sun : fog),
        'Gold pending · coral latched',
        (i) => i + 1,
      )
    case 83:
      return bars('Lease lifetime in ms', ['Age', a], ['Valid for', b], ['Left', r])
    case 84:
      return grid('Repeated deliveries', b + 1, a, (x) => x === 0, 'One green original per job')
    case 85:
      return row(
        'Retained events in order',
        Math.min(a, b),
        (i) => (i ? blue : sun),
        'Oldest event in gold',
        (i) => r + i,
      )
    case 86:
      return row(
        'Twelve ticks under observation',
        12,
        (i) => (i < a - 1 ? fog : i < a + b - 1 ? coral : mint),
        'Coral fault · mint detected',
        (i) => i + 1,
      )
    case 87:
      return bars('Return ledger in Wh', ['Available', a], ['Required', b * 2 + 8], ['Surplus', r])
  }
}
export function RobotFrame(p: Props) {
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
