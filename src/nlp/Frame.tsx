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
type Props = Extract<Art, { art: 'nlpFrame' }>
const pct = (v: number) => fmt(100 * v) + '%'
function pair(top: string, one: number, bottom: string, two: number, max = Math.max(one, two, 1)) {
  return (
    <>
      {text(180, 26, top + ' · ' + fmt(one))}
      {track(38, [[one, blue]], max)}
      {text(180, 99, bottom + ' · ' + fmt(two))}
      {track(111, [[two, violet]], max)}
    </>
  )
}
function parts(title: string, slices: [number, string, string][]) {
  const sum = slices.reduce((total, [v]) => total + v, 0)
  let start = 0
  return (
    <>
      {text(180, 24, title, 14)}
      {track(
        47,
        slices.map(([n, c]) => [n, c]),
        sum,
      )}
      {slices.map(([n, c, label], i) => {
        const x = ((i + 0.5) * 360) / slices.length
        const from = 22 + (316 * (start + n / 2)) / sum
        start += n
        return (
          <g key={i}>
            {link(from, 73, x, 97, ink, 1)}
            {dot(x, 99, c, 6)}
            {text(x, 124, label, 12)}
            {text(x, 146, fmt(n) + ' · ' + fmt((n / sum) * 100) + '%', 12)}
          </g>
        )
      })}
    </>
  )
}
function cells(
  title: string,
  w: number,
  h: number,
  caption: string,
  color: (i: number, j: number) => string = (i: number, j: number) => ((i + j) % 2 ? blue : mint),
) {
  const dx = Math.min(31, 285 / w),
    dy = Math.min(24, 104 / h)
  return (
    <>
      {text(180, 19, title)}
      {each(h).map((j) => (
        <g key={j}>
          {each(w).map((i) => (
            <g key={i}>
              {box(181 + (i - w / 2) * dx, 85 + (j - h / 2) * dy, dx - 2, dy - 2, color(i, j), 2)}
            </g>
          ))}
        </g>
      ))}
      {text(180, 156, caption)}
    </>
  )
}
function tree(root: string, branches: [string, string], weights: number[], tip: string) {
  return (
    <>
      {box(102, 9, 156, 30, sun, 10)}
      {text(180, 29, root)}
      {branches.map((s, i) => {
        const x = 96 + 168 * i
        return (
          <g key={i}>
            {link(180, 39, x, 84, i ? violet : blue, 3 + (10 * weights[i]) / Math.max(1, ...weights))}
            {box(x - 72, 79, 144, 47, i ? violet : blue, 10)}
            {text(x, 98, s)}
            {text(x, 117, fmt(weights[i]), 14)}
          </g>
        )
      })}
      {text(180, 153, tip)}
    </>
  )
}
function trace(title: string, n: number, value: (k: number) => number, note: string) {
  const points = each(n + 1).map(value)
  const max = Math.max(...points, 1)
  const x = (i: number) => 30 + (300 * i) / n
  const y = (i: number) => 123 - (83 * points[i]) / max
  return (
    <>
      {text(180, 20, title)}
      {link(24, 123, 336, 123, fog)}
      {points.map((_, i) => (
        <g key={i}>
          {i > 0 && link(x(i - 1), y(i - 1), x(i), y(i), violet, 4)}
          {dot(x(i), y(i), i === n ? sun : mint, 5)}
        </g>
      ))}
      {text(180, 153, note)}
    </>
  )
}
const fmtShort = (v: number) => +v.toFixed(1)
function scene({ index, a, b, result: r }: Props) {
  switch (index) {
    case 0:
    case 1: {
      const count = a + b
      const bytes = index === 0
      return (
        <>
          {text(180, 22, bytes ? 'Each é occupies two UTF-8 bytes' : 'One mark joins the e before it')}
          {strip(
            34,
            count,
            (i) => (i < a ? blue : mint),
            (i) => (i < a ? (bytes ? 'a' : 'x') : 'é'),
          )}
          {text(180, 83, count + ' visible letters')}
          {each(r).map((i) => (
            <g key={i}>
              {box(23 + (i * 316) / r, 98, 316 / r - 2, 24, i < a ? blue : (i - a) % 2 ? sun : mint, 2)}
            </g>
          ))}
          {text(
            180,
            148,
            bytes
              ? r + ' bytes before the next word'
              : r + ' code points before NFC · ' + count + ' after',
          )}
        </>
      )
    }
    case 2:
      return (
        <>
          {text(180, 24, 'Slice from word ' + (a % 4) + ' · zero based')}
          {['meet', 'at', 'gate', 'seven'].map((s, i) => (
            <g key={i}>
              {box(25 + 78 * i, 51, 74, 39, i >= a % 4 && i < (a % 4) + b ? mint : fog, 9)}
              {text(62 + 78 * i, 76, s, 16)}
              {text(62 + 78 * i, 113, s.length + ' letters')}
            </g>
          ))}
          {text(180, 151, 'Green words contribute ' + r + ' letters')}
        </>
      )
    case 3:
      return (
        <>
          {text(180, 29, 'Dr. Lee arrives at 6.30.')}
          {strip(
            54,
            a,
            (i) => (i < b ? coral : mint),
            (i) => (i < b ? '×' : '•'),
          )}
          {text(180, 108, Math.min(a, b) + ' protected · ' + r + ' possible endings')}
          {text(180, 144, 'Red marks dots inside a title or number')}
        </>
      )
    case 4:
      return pair('Plain verbs · one position each', a, 're + book · two each', 2 * b, 18)
    case 5:
      return tree(
        'Merge one pair',
        ['l + o', 'e + s'],
        [a, b],
        a === b ? 'Tie · apply a stable order' : (a > b ? 'lo' : 'es') + ' saves ' + r + ' positions',
      )
    case 6: {
      const unit = 310 / (a + 2 * b)
      return (
        <>
          {text(180, 22, 'Read ' + 3 * a + ' positions · keep ' + r + ' distinct')}
          {[blue, violet, mint].map((c, j) => (
            <g key={c}>
              {each(a).map((i) => (
                <g key={i}>{box(25 + (i + j * b) * unit, 36 + j * 31, unit - 1, 26, c)}</g>
              ))}
            </g>
          ))}
          {text(180, 152, b > a ? b - a + ' skipped at each join' : a - b + ' shared at each join')}
        </>
      )
    }
    case 7:
      return pair('Distinct spellings', 3 + b, 'All occurrences', 3 * a + b)
    case 8:
      return (
        <>
          {text(180, 24, 'Windows of ' + b + ' characters')}
          {strip(
            38,
            a,
            () => blue,
            (i) => 'connection'[i],
          )}
          {each(r).map((i) => (
            <g key={i}>
              {box(
                181 + (i - a / 2) * Math.min(38, 316 / a),
                72 + i * 7,
                b * Math.min(38, 316 / a) - 2,
                5,
                i % 2 ? mint : violet,
              )}
            </g>
          ))}
          {text(180, 156, r ? r + ' complete windows' : 'No complete window fits')}
        </>
      )
    case 9:
      return parts('After next · ' + (a + b) + ' continuations', [
        [a, blue, 'train'],
        [b, mint, 'stop'],
      ])
    case 10:
      return parts('Twelve observations plus prior counts', [
        [12, blue, 'seen data'],
        [a, sun, 'ferry'],
        [a * (b - 1), violet, 'other priors'],
      ])
    case 11:
      return parts('Trust allocated to each history', [
        [8 - a, blue, 'evening · 0.3'],
        [a, mint, 'last evening · ' + b / 10],
      ])
    case 12:
      return trace(
        'Accumulated cost · ' + fmt(-Math.log2(a / 10)) + ' bits each',
        b,
        (k) => -k * Math.log2(a / 10),
        'After ' + b + ' events · ' + fmt(r) + ' bits',
      )
    case 13:
      return (
        <>
          {text(180, 26, a + ' bits spread evenly')}
          {strip(
            41,
            b,
            () => blue,
            () => fmtShort(a / b),
          )}
          {text(180, 97, fmt(a / b) + ' bits per prediction')}
          {box(63, 113, 234, 39, sun, 10)}
          {text(180, 138, '2 to the power ' + fmt(a / b) + ' ≈ ' + fmt(r), 14)}
        </>
      )
    case 14:
      return pair('Refund votes · twice the count', 2 * a, 'Update votes', b, 18)
    case 15:
      return tree(
        'Word weight',
        ['1 + log count', 'log rarity'],
        [1 + Math.log(a), Math.log(10 / b)],
        'Multiply both factors for ' + fmt(r),
      )
    case 16:
      return pair('Damaged given return', (a + 1) / 12, 'Damaged given sale', (b + 1) / 12, 1)
    case 17:
      return parts('After multiplying return odds by ' + b, [
        [a * b, mint, 'return weight'],
        [100 - a, blue, 'sale weight'],
      ])
    case 18:
    case 26:
    case 38:
    case 53: {
      const labels = [
        ['Return', 'Sale'],
        ['First path', 'Rival'],
        ['River', 'Finance'],
        ['First token', 'Second token'],
      ][[18, 26, 38, 53].indexOf(index)]
      return parts(
        'Log odds · ' +
          fmt(index === 18 || index === 38 ? a - b : index === 26 ? a + b - 9 : (a * 5) / b),
        [
          [r, blue, labels[0]],
          [1 - r, mint, labels[1]],
        ],
      )
    }
    case 19:
      return (
        <>
          {text(180, 23, 'How far does not reach?')}
          {strip(
            46,
            10,
            (i) => (i === 0 ? sun : i === b ? (i <= a ? coral : mint) : i <= a ? blue : fog),
            (i) => (!i ? 'not' : i === b ? 'adj' : '·'),
          )}
          {box(23, 84, a * 31.6 + 30, 5, blue)}
          {text(
            180,
            117,
            a >= b ? 'Negative · adjective inside scope' : 'Positive · adjective outside scope',
          )}
          {text(180, 148, 'Distance penalty · ' + fmt(b / 10))}
        </>
      )
    case 20:
      return (
        <>
          {text(180, 25, 'Review the first ' + a + ' messages')}
          {strip(
            43,
            9,
            (i) => (i >= a ? fog : i < b ? sun : mint),
            (i) => (i < b ? 'R' : i - b + 1),
          )}
          {text(180, 106, 'R · refunds     Numbers · different topics')}
          {text(180, 142, a - r + ' repeated reviews in this budget')}
        </>
      )
    case 21:
      return cells(
        'One cell per possible form',
        b,
        a,
        a + ' stems + ' + b + ' endings · ' + (a + b) + ' parts',
      )
    case 22:
      return parts('How does book follow to?', [
        [a, mint, 'as a verb'],
        [b, violet, 'as a noun'],
      ])
    case 23:
      return tree(
        'Previous state',
        ['Move to verb', 'Emit book'],
        [a / 10, b / 10],
        'Follow both steps · ' + pct(r) + ' joint mass',
      )
    case 24:
      return tree(
        'Best way to verb',
        ['Noun × 0.3', 'Verb × 0.6'],
        [a * 0.03, b * 0.06],
        (a === 2 * b ? 'Tie' : a > 2 * b ? 'Noun wins' : 'Verb wins') + ' · then multiply by 0.5',
      )
    case 25:
      return (
        <>
          {text(180, 25, 'Red I follows O without a beginning')}
          {strip(
            43,
            2 * a,
            (i) => (i >= 2 * b ? fog : i % 2 ? coral : blue),
            (i) => (i % 2 ? 'I' : 'O'),
          )}
          {text(180, 103, 'Inspect ' + r + ' pairs · ' + (a - r) + ' out of scope')}
          {text(180, 143, 'Repair each O I into O B')}
        </>
      )
    case 27:
      return (
        <>
          {text(180, 25, 'Gold span above · proposed span below')}
          {strip(
            40,
            16,
            (i) => (i >= 3 && i < 7 ? mint : fog),
            (i) => i,
          )}
          {strip(
            78,
            16,
            (i) => (i >= a && i < a + b ? (i >= 3 && i < 7 ? mint : coral) : fog),
            (i) => i,
          )}
          {text(180, 140, 'Shared tokens · ' + Math.max(0, Math.min(a + b, 7) - Math.max(a, 3)))}
        </>
      )
    case 28:
      return cells(
        'Start across · final position down',
        a,
        a,
        'Colored cells span at least ' + b + ' words',
        (i, j) => (i > j ? '#f1f4ff' : j - i + 1 >= b ? mint : fog),
      )
    case 29:
    case 30: {
      const x = (p: number) => 20 + 32 * p
      const arc = (l: number, h: number, c: string) =>
        l !== h && (
          <path
            d={
              `M` +
              x(l) +
              ' 116 Q' +
              (x(l) + x(h)) / 2 +
              ' ' +
              (116 - 17 * Math.abs(l - h)) +
              ' ' +
              x(h) +
              ' 116'
            }
            fill="none"
            stroke={c}
            strokeWidth={4}
          />
        )
      return (
        <>
          {text(
            180,
            22,
            index === 30 ? 'Blue anchor · orange candidate' : 'Head in yellow · dependent in green',
          )}
          {index === 30 && arc(3, 7, blue)}
          {arc(a, b, index === 30 ? coral : violet)}
          {each(10).map((i) => (
            <g key={i}>
              {dot(x(i + 1), 117, i + 1 === a ? sun : i + 1 === b ? mint : fog, 12)}
              {text(x(i + 1), 121, i + 1, 11)}
            </g>
          ))}
          {text(
            180,
            156,
            index === 30
              ? r
                ? 'Interleaving endpoints'
                : 'No strict crossing'
              : r
                ? r + ' gaps between words'
                : 'Invalid self-link',
          )}
        </>
      )
    }
    case 31:
      return tree(
        'with the camera',
        ['saw · tool', 'passenger · item'],
        [a, b],
        pct(r) + ' favor the instrument reading',
      )
    case 32:
      return cells('One column per cut · one row per rule', a - 1, b, a - 1 + ' cuts × ' + b + ' rules')
    case 33:
      return tree(
        'Root · ' + a / 10,
        ['Branch one', 'Branch two'],
        [b / 10, b / 10],
        'Both children required · multiply all three',
      )
    case 34:
      return cells(
        'One cell per pair of child parses',
        a,
        b,
        a * b + ' combinations + 2 from another split',
      )

    case 35:
      return (
        <>
          {text(180, 23, 'Yellow center · green context')}
          {strip(
            47,
            9,
            (i) => (i + 1 === b ? sun : Math.abs(i + 1 - b) <= a ? mint : fog),
            (i) => i + 1,
          )}
          {text(180, 104, 'we sat by the bank near the old bridge')}
          {text(180, 143, 'Center · ' + 'we sat by the bank near the old bridge'.split(' ')[b - 1])}
        </>
      )
    case 36:
      return pair('Seen together', a, 'Expected by chance', b, 9)
    case 37:
      return (
        <>
          {text(180, 20, 'Bank · direction of the context vector')}
          {link(116, 137, 251, 137)}
          {link(116, 137, 116, 31)}
          {link(116, 137, 116 + 11 * a, 137 - 11 * b, violet, 4)}
          {dot(116 + 11 * a, 137 - 11 * b, sun, 6)}
          {link(116 + 11 * a, 137 - 11 * b, 116 + 11 * a, 137, blue, 2)}
          {text(77, 46, 'money')}
          {text(280, 142, 'water')}
          {text(180, 161, 'Projection · ' + fmt(r))}
        </>
      )
    case 39:
      return pair('Earlier evidence', a, 'Recent score + distance cost', 3 + b / 2, 9)
    case 40:
      return tree(
        'Who called whom?',
        ['Mia called Leo', 'Leo called Mia'],
        [a + b, 20 - a - b],
        'Compare both roles at once',
      )
    case 41:
      return parts('Evidence for three readings', [
        [a, mint, 'Support'],
        [4, sun, 'Neutral'],
        [b, coral, 'Conflict'],
      ])
    case 42:
      return cells(
        'Rows are words · columns are features',
        b,
        a,
        'One lookup reads ' + b + ' values',
        (i, j) => (j === 0 ? sun : fog),
      )
    case 43:
      return (
        <>
          {text(180, 25, 'Pad the message with zeros')}
          {strip(
            42,
            a + b,
            (i) => (i < a ? blue : fog),
            (i) => (i < a ? 2 : 0),
          )}
          {text(180, 103, 'Keep only blue · mean 2')}
          {track(116, [[r, mint]], 2)}
          {text(180, 157, 'Keep all positions · mean ' + fmt(r))}
        </>
      )
    case 44:
    case 45:
      return trace(
        index === 44 ? 'An earlier signal travels forward' : 'A derivative travels backward',
        a,
        (k) => (b / 10) ** k,
        'Start at one · multiply by ' + b / 10 + ' each step',
      )
    case 46:
      return pair('Raw compatibility', a, 'Scaled by √' + b, r, 9)
    case 47:
      return cells('Query rows · key columns', b, 9, 'Yellow is visible to query ' + a, (i, j) =>
        j === a - 1 ? (i <= j ? sun : coral) : i <= j ? blue : fog,
      )
    case 48:
      return (
        <>
          {text(180, 25, 'Earlier words                 Later words')}
          {box(22, 45, 112, 34, blue)}
          {box(226, 45, 112, 34, violet)}
          {text(78, 67, a / 10)}
          {text(282, 67, b / 10)}
          {link(78, 79, 180, 116)}
          {link(282, 79, 180, 116)}
          {box(121, 110, 118, 36, mint)}
          {text(180, 133, 'Mean · ' + fmt(r))}
        </>
      )
    case 49:
      return cells(
        'One row per translated token',
        a,
        b,
        'Every row can look at ' + a + ' source tokens',
      )
    case 50:
      return tree(
        'Two completions',
        ['A × ' + b / 10, 'B × 0.8'],
        [(a * b) / 100, (10 - a) * 0.08],
        'Greedy · ' +
          (a === 5 ? 'tie' : a > 5 ? 'A' : 'B') +
          '     Best path · ' +
          (r === 0 ? 'tie' : r > 0 ? 'A' : 'B'),
      )
    case 51:
      return cells('Rows are live paths · columns are moves', b, a, 'Score all children before pruning')
    case 52:
      return pair('Raw cost', a + 2, 'Adjusted by length to power ' + b / 4, r)
    case 54:
      return (
        <>
          {text(180, 24, 'Each candidate has mass 1 / ' + b)}
          {strip(46, b, (i) => (i < r ? mint : fog))}
          {track(99, [[r / b, mint]], 1)}
          {link(22 + a * 3.16, 91, 22 + a * 3.16, 130, ink, 3)}
          {text(180, 152, 'Cut at ' + a + '% · retain ' + pct(r / b))}
        </>
      )
    case 55:
      return (
        <>
          {text(180, 27, 'Reference allowance')}
          {strip(
            40,
            b,
            () => blue,
            () => 'T',
          )}
          {strip(
            88,
            a,
            (i) => (i < b ? mint : coral),
            () => 'T',
          )}
          {text(180, 146, 'Candidate · ' + Math.max(0, a - b) + ' excess copies of train')}
        </>
      )
    case 56:
      return parts('Distinct terms in the union', [
        [a, mint, 'shared'],
        [10 - a, blue, 'question only'],
        [b, violet, 'passage only'],
      ])
    case 57:
      return (
        <>
          {text(180, 24, 'Blue · valid ends     Yellow · best end')}
          {[1, 4, 2, 8, 3, 6, 5, 9, 2].map((v, i) => (
            <g key={i}>
              {box(
                23 + 35 * i,
                124 - v * 10,
                31,
                v * 10,
                i + 1 === r ? sun : i + 1 >= a && i < a + b - 1 ? blue : fog,
              )}
              {text(38 + 35 * i, 117 - v * 10, v, 11)}
              {text(38 + 35 * i, 144, i + 1)}
            </g>
          ))}
        </>
      )
    case 58:
      return pair('Proposed answer', a, 'Empty score plus two', b + 2, 11)
    case 59:
      return pair('Keep · relevance × 0.6', a * 0.6, 'Subtract · similarity × 0.4', b * 0.4, 6)
    case 60:
      return parts('One check per factual statement', [
        [a, mint, 'supported'],
        [b, coral, 'missing'],
      ])
    case 61:
      return (
        <>
          {text(180, 28, 'Platform stored after each turn')}
          {strip(
            48,
            9,
            (i) => (i >= a ? fog : i + 1 < b ? blue : mint),
            (i) => (i >= a ? '·' : i + 1 < b ? 2 : 7),
          )}
          {text(180, 107, 'Correction scheduled for turn ' + b)}
          {text(180, 144, a < b ? 'Original value retained' : 'New value committed')}
        </>
      )
    case 62:
      return pair('Expected loss from a mistake', (a * b) / 100, 'Cost of asking', 2)
    case 63:
      return parts('Agreement out of one hundred', [
        [b, blue, 'expected'],
        [a - b, mint, 'extra'],
        [100 - a, coral, 'disagree'],
      ])
    case 64:
      return trace(
        'Chance of at least one training copy',
        a,
        (k) => 1 - (1 - b / 100) ** k,
        pct(r) + ' after ' + a + ' other copies',
      )
    case 65:
      return (
        <>
          {text(180, 25, 'Gold · hits and misses')}
          {track(
            37,
            [
              [a, mint],
              [10 - a, coral],
            ],
            18,
          )}
          {text(180, 94, 'Predicted · hits and false alarms')}
          {track(
            105,
            [
              [a, mint],
              [b, sun],
            ],
            18,
          )}
          {text(180, 154, 'Count the green hits twice · ' + 2 * a + ' / ' + (10 + a + b))}
        </>
      )
    case 66:
      return pair('Rare label F1 (%)', a, 'Common label F1 (%)', b, 100)
    case 67:
      return (
        <>
          {text(180, 22, 'Forecast · ' + a + '%')}
          {strip(
            39,
            10,
            (i) => (i < a / 10 ? blue : fog),
            () => '',
          )}
          {strip(
            87,
            10,
            (i) => (i < b ? mint : fog),
            () => '',
          )}
          {text(180, 142, 'Observed · ' + b * 10 + '%')}
        </>
      )
    case 68:
      return parts('Expected error count by source', [
        [(100 - a) / 10, blue, 'old'],
        [(a * b) / 10, coral, 'new'],
      ])
    case 69:
      return pair('Arrivals across six intervals', a * 6, 'Hourly capacity', b * 3)
  }
}

export function NlpFrame(p: Props) {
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
