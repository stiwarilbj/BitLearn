import { bars, shares, steps, flow, grid } from '../sims/figures'
import type { Art } from '../read/model'
import {
  ink,
  blue,
  mint,
  sun,
  coral,
  fog,
  violet,
  each,
  text,
  box,
  dot,
  link,
  strip,
} from '../sims/diagram'
type Props = Extract<Art, { art: 'qaFrame' }>
function comparison(title: string, left: string, right: string, x: number, y: number) {
  return (
    <>
      {text(180, 24, title, 14)}
      {[left, right].map((s, i) => (
        <g key={i}>
          {box(13 + i * 175, 43, 159, 106, i && x !== y ? coral : i ? mint : blue, 12)}
          {text(92 + i * 175, 68, s)}
          {link(26 + i * 175, 80, 158 + i * 175, 80, ink, 1)}
          {text(92 + i * 175, 123, i ? y : x, 28)}
          {[0, 1].map((k) => (
            <circle key={k} cx={13 + i * 175 + k * 159} cy={80} r={6} fill="#f1f4ff" />
          ))}
        </g>
      ))}
    </>
  )
}
function slots(
  title: string,
  count: number,
  color: (i: number) => string,
  key: string,
  value?: (i: number) => string | number,
) {
  return (
    <>
      {text(180, 26, title, 14)}
      {strip(78, count, color, value)}
      {text(180, 143, key, 12)}
    </>
  )
}
function scene({ index, a, b, result: r }: Props) {
  switch (index) {
    case 0:
      return comparison(
        r ? 'A birthday changes the fare' : 'Both prices agree',
        'Tariff · coins',
        'Machine · coins',
        a <= b ? 4 : 8,
        (a <= b ? 4 : 8) + r,
      )
    case 1:
      return slots(
        'Seats before the booking',
        b,
        (i) => (i < a ? blue : mint),
        'Blue sold · green free · ' + r + ' still waiting',
      )
    case 2:
      return bars(
        'A positive amount passes either way',
        ['Expected', 8 * a + b],
        ['Charged', a * (8 + b)],
        ['Extra', r],
      )
    case 3:
      return grid(
        'One discount per matched pair',
        a,
        b,
        (i, j) => i === j,
        'Returns across · singles down · green matches',
      )
    case 4:
      return bars('Ten checks · seconds', ['Local', 10 - a], ['Browser', a * b], ['Total', r])
    case 5:
      return slots(
        'Where should acceptance stop?',
        9,
        (i) => (i + 1 === a ? sun : i + 1 <= b ? mint : fog),
        'Gold request · last legal ' + b + ' · kiosk stops at ' + (b - 1),
      )
    case 6:
      return flow(
        'Apply the disruption override last',
        ['Hours left', a],
        ['Base', a >= 4 ? '80%' : '0%'],
        ['Final', r + '%'],
      )
    case 7:
      return bars(
        'Pairs that must appear',
        ['Device × loc', a * b],
        ['Device × pay', 4 * a],
        ['Loc × pay', 4 * b],
      )
    case 8:
      return slots(
        'Ticket numbers in scan order',
        a,
        (i) => (i >= b ? coral : mint),
        'Green admitted · red already boarded',
        (i) => 1 + (i % b),
      )
    case 9:
      return flow(
        'Scale the incident rate to five thousand',
        ['Per 1,000', a],
        ['Events', 5 * a],
        ['Loss', r],
      )
    case 10:
      return slots(
        'Coach inherited by the next test',
        b,
        (i) => (i < a ? coral : mint),
        'Red missing · green still available',
      )
    case 11:
      return steps(
        'Minutes left on the hold',
        each(9).map((i) => Math.max(0, b - i)),
        'Elapsed minutes · gold marks now',
        a,
      )
    case 12:
      return slots(
        'Scripted responses in call order',
        b,
        (i) => (i < a ? coral : i === a ? mint : fog),
        'Red temporary error · green accepted · gray unused',
        (i) => (i < a ? 503 : i === a ? 200 : '·'),
      )
    case 13:
      return grid(
        'One column per order',
        a,
        1 + b,
        (_, j) => j === 0,
        'Green intended sends · gray repeats',
      )
    case 14:
      return comparison('Rows after insertion', 'Unique index', 'Append only', Math.min(a, b), a)
    case 15:
      return slots(
        'Two probes around the limit',
        9,
        (i) => (i === a ? sun : i === 0 || i === b ? blue : fog),
        'Blue probes · gold limit ' + (r ? 'hit' : 'missed'),
        (i) => 10 - a + i,
      )
    case 16:
      return grid(
        'Rows with one fact × both facts',
        8,
        8,
        (i, j) => i < Math.abs(a - b) && j < Math.min(a, b),
        'Green pairs isolate ' + (a === b ? 'neither input' : a > b ? 'validity' : 'membership'),
      )
    case 17:
      return slots(
        'One mutant per zone',
        b,
        (i) => (i < a ? mint : coral),
        'Green caught · red survives',
      )
    case 18:
      return bars(
        'Eighteen seeded changes',
        ['Killed', a],
        ['Equivalent', b],
        ['Unresolved', 18 - a - b],
      )
    case 19:
      return slots(
        'Distinct fault identifiers',
        Math.max(a, b),
        (i) => (i < a ? blue : mint),
        'Blue already caught · green new to the suite',
        (i) => i,
      )
    case 20:
      return flow(
        'Encode and read back',
        ['Original', a],
        ['Digits', (Math.floor(a / b) % b) + ' , ' + (a % b)],
        ['Decoded', a - r],
      )
    case 21:
      return shares('Probability across repeated runs', 'Missed', 'Reached', r / 100)
    case 22:
      return flow(
        'Preserve two copies of ID 99',
        ['Original', a + b],
        ['Deleted', r],
        ['Left', a + b - r],
      )
    case 23:
      return comparison(
        'Same two tickets · coins charged',
        'Cheap first',
        'Premium first',
        a + b - Math.floor(a / 2),
        a + b - Math.floor(b / 2),
      )
    case 24:
      return slots(
        'One cell per mile · numbered by block',
        a,
        (i) => (i >= Math.floor(a / b) * b ? coral : Math.floor(i / b) % 2 ? blue : mint),
        'Red miles dropped by the shortcut',
        (i) => 1 + Math.floor(i / b),
      )
    case 25:
      return slots(
        'Message keys in schema order',
        Math.max(a, b),
        (i) => (i >= a ? coral : i >= b ? violet : mint),
        'Green required · red missing · purple extra',
      )
    case 26:
      return grid(
        'Readers down × writers across',
        8,
        8,
        (i, j) => i >= a || j < b,
        'Green compatible · gray broken',
      )
    case 27:
      return slots(
        'One order · keys in delivery order',
        a,
        (i) => (i === 0 ? mint : i < b ? coral : fog),
        'Green first · red new charge · gray replay',
        (i) => (i % b) + 1,
      )
    case 28:
      return slots(
        'Abort after write ' + a,
        8,
        (i) => (i >= a ? fog : i < b ? mint : coral),
        'Green undone · red leaked · gray pending',
      )
    case 29:
      return comparison('All readers saw the same stock', 'Available', 'Confirmed', b, a)
    case 30:
      return steps(
        'First observation time in milliseconds',
        each(10).map((i) => Math.ceil(i / b) * b),
        'Receipt ready at · ms',
        a,
      )
    case 31:
      return shares('Build outcome if the product is healthy', 'Red', 'Green', r / 100)
    case 32:
      return (
        <>
          {text(180, 27, 'Twenty responses sorted by latency', 14)}
          {each(20).map((i) => (
            <g key={i}>
              {box(
                21 + i * 16,
                i < 20 - a ? 116 : 116 - b,
                13,
                i < 20 - a ? 10 : 10 + b,
                i === 18 ? sun : i < 20 - a ? blue : violet,
                2,
              )}
            </g>
          ))}
          {text(180, 151, 'Gold rank 19 · slowest ' + (a ? 10 + b : 10) + ' ms', 13)}
        </>
      )
    case 33:
      return slots(
        'Checks in dependency order',
        Math.max(a, b),
        (i) => (i >= b ? coral : i >= a ? blue : mint),
        'Green needed and run · red missed · blue extra',
      )
    case 34:
      return grid(
        'One row per worker',
        Math.ceil(a / b),
        b,
        (i, j) => i * b + j < a,
        'Each column takes six seconds after setup',
      )
    case 35:
      return bars(
        'Outcomes per hundred runs',
        ['First pass', 100 - b],
        ['Recovered', r],
        ['Stay red', b - r],
      )
    case 36:
      return flow(
        'Two checks before expansion',
        ['Traffic', b < 5 ? 'Wait' : 'Ready'],
        ['Budget', Math.floor(b / 2)],
        ['Decision', b < 5 ? 'Wait' : r ? 'Stop' : 'Expand'],
      )
  }
}
export function QaFrame(p: Props) {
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
