import { editTable, replay, trace } from './models'
import type { Art } from '../read/model'
type Props = Extract<Art, { art: 'retrievalFrame' }>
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
function scene({ index, a, b, result: r }: Props) {
  switch (index) {
    case 0:
      return (
        <>
          {text(180, 21, '100 readers · same query, different needs')}
          {track(
            39,
            [
              [a, blue],
              [100 - a, violet],
            ],
            100,
          )}
          {text(180, 82, a + ' planet searches · ' + (100 - a) + ' map searches')}
          {track(
            94,
            [
              [(a * b) / 10, blue],
              [(100 - a) * 0.4, violet],
            ],
            100,
          )}
          {text(180, 144, (a * b) / 10 + ' planet + ' + fmt((100 - a) * 0.4) + ' map readers helped')}
        </>
      )
    case 1: {
      const per = Math.ceil(60 / b)
      return (
        <>
          {text(180, 21, 'Starts in a minute · one row per host')}
          {each(a).map((i) => (
            <g key={i}>
              {box(30, 34 + i * 10, 300, 7, fog)}
              {each(per).map((j) => (
                <g key={j}>
                  {box(30 + j * b * 5, 34 + i * 10, 4, 7, j * a + i < 120 ? mint : coral, 1)}
                </g>
              ))}
            </g>
          ))}
          {text(180, 146, a + ' × ' + per + ' slots · ' + (a * per - r) + ' above the worker limit')}
        </>
      )
    }
    case 2:
      return (
        <>
          {text(180, 21, 'Prefix of ' + b + ' · minimum length ' + a)}
          {'a map of M 31 and bright blue night stars'.split(' ').map((word, i) => {
            const x = 20 + (i % 5) * 64,
              y = 34 + Math.floor(i / 5) * 47
            return (
              <g key={i} opacity={i >= b ? 0.38 : 1}>
                {box(x, y, 60, 39, i >= b ? fog : word.length >= a ? mint : coral)}
                {text(x + 30, y + 16, word)}
                {text(x + 30, y + 32, word.length, 11)}
              </g>
            )
          })}
          {text(180, 146, 'Green kept · red too short · faded unread')}
        </>
      )
    case 3:
      return (
        <>
          {text(180, 21, 'Distinct windows on pages A and B')}
          {text(180, 44, 'A only · ' + b + '      Shared · ' + a + '      B only · ' + b)}
          {track(
            57,
            [
              [b, sun],
              [a, mint],
              [b, violet],
            ],
            a + 2 * b,
          )}
          {each(a + 2 * b - 1).map((i) => (
            <g key={i}>
              {link(
                22 + (316 * (i + 1)) / (a + 2 * b),
                57,
                22 + (316 * (i + 1)) / (a + 2 * b),
                81,
                'white',
                1,
              )}
            </g>
          ))}
          {text(180, 109, 'Union · ' + (a + 2 * b) + ' distinct windows')}
          {text(180, 145, a + ' shared ÷ ' + (a + 2 * b) + ' in either page')}
        </>
      )
    case 4:
      return (
        <>
          {text(180, 21, 'Postings for comet')}
          {each(a).map((i) => {
            const x = 180 + (i - (a - 1) / 2) * 35
            return (
              <g key={i}>
                {box(x - 15, 33, 30, 21, blue)}
                {text(x, 48, 'P' + (i + 1), 11)}
                {each(b).map((j) => (
                  <g key={j}>{box(x - 13, 58 + j * 7, 26, 5, sun)}</g>
                ))}
              </g>
            )
          })}
          {text(180, 145, a + ' blue IDs + ' + a * b + ' gold position entries')}
        </>
      )
    case 5:
      return (
        <>
          {text(180, 21, 'First ID and successive gaps')}
          {strip(
            35,
            b,
            (i) => (i ? blue : violet),
            (i) => (i ? a : 1000),
          )}
          {text(180, 81, 'Bytes used by each number')}
          {strip(
            92,
            b,
            (i) => (i && a < 128 ? mint : sun),
            (i) => (i && a < 128 ? 1 : 2),
          )}
          {text(180, 145, 'Decoded last ID · ' + (1000 + (b - 1) * a))}
        </>
      )
    case 6:
      return (
        <>
          {text(180, 21, 'Moon · even IDs')}
          {strip(
            32,
            a,
            (i) => ((i + 1) % 2 ? fog : (i + 1) % b ? blue : mint),
            (i) => ((i + 1) % 2 ? '' : i + 1),
          )}
          {text(180, 80, 'Blue · every ' + b)}
          {strip(
            92,
            a,
            (i) => ((i + 1) % b ? fog : (i + 1) % 2 ? violet : mint),
            (i) => ((i + 1) % b ? '' : i + 1),
          )}
          {text(180, 145, 'Green IDs appear in both lists')}
        </>
      )
    case 7:
      return (
        <>
          {text(180, 21, 'Blue at 1, 4 and 7 · moon at ' + a)}
          {strip(35, 10, (i) => ([0, 3, 6].includes(i) ? blue : fog))}
          {strip(
            77,
            10,
            (i) => (i + 1 === a ? sun : i + 1 < a && i + 1 >= a - b - 1 ? mint : fog),
            (i) => (i + 1 === a ? 'M' : i + 1),
          )}
          {text(180, 128, 'Green · allowed starts before M')}
          {text(
            180,
            149,
            'Qualifying positions · ' +
              ([1, 4, 7].filter((p) => p < a && p >= a - 1 - b).join(', ') || 'none'),
          )}
        </>
      )
    case 8: {
      const typed = 'telesocpe'.slice(0, a),
        target = 'telescope'.slice(0, b)
      const costs = editTable(typed, target)
      return (
        <>
          {text(180, 20, 'Edit costs · prefixes grow down and right')}
          {target.split('').map((c, j) => (
            <g key={j}>{text(64 + j * 33, 37, c, 11)}</g>
          ))}
          {typed.split('').map((c, i) => (
            <g key={i}>
              {text(26, 50 + i * 13, c, 11)}
              {costs[i + 1].slice(1).map((v, j) => (
                <g key={j}>
                  {box(
                    49 + j * 33,
                    40 + i * 13,
                    30,
                    12,
                    i === a - 1 && j === b - 1 ? sun : v === 0 ? mint : v <= 2 ? blue : fog,
                    2,
                  )}
                  {text(64 + j * 33, 50 + i * 13, v, 10)}
                </g>
              ))}
            </g>
          ))}
        </>
      )
    }
    case 9:
      return (
        <>
          {text(180, 20, 'Each row holds ten documents')}
          {each(b).map((i) => (
            <g key={i}>
              {box(39 + (i % 10) * 29, 31 + Math.floor(i / 10) * 10, 22, 8, i < a ? mint : fog, 2)}
            </g>
          ))}
          {text(180, 145, a + ' contain the term · ' + (b - a) + ' do not')}
        </>
      )
    case 10: {
      const scale = 1.2 * (0.25 + (0.75 * b) / 100)
      return (
        <>
          {text(180, 21, 'Term weight · length ' + b + ' vs average 100')}
          {link(26, 34, 334, 34, coral)}
          {each(9).map((i) => {
            const h = (84 * (i + 1)) / (i + 1 + scale)
            return (
              <g key={i}>
                {box(30 + i * 34, 118 - h, 27, h, i === a - 1 ? sun : blue)}
                {text(43 + i * 34, 134, i + 1, 11)}
              </g>
            )
          })}
          {text(180, 155, 'Frequency · red ceiling at 2.2')}
        </>
      )
    }
    case 11:
      return (
        <>
          {text(180, 22, 'Title + body · ' + a + ' + 1')}
          {track(
            34,
            [
              [a, blue],
              [1, mint],
            ],
            6,
          )}
          {text(180, 84, b + ' body mentions · ' + fmt((5 * b) / (b + 2)))}
          {track(95, [[(5 * b) / (b + 2), mint]], 6)}
          {text(
            180,
            146,
            r === 0 ? 'Tie' : (r > 0 ? 'Article' : 'Index') + ' leads by ' + fmt(Math.abs(r)),
          )}
        </>
      )
    case 12:
      return (
        <>
          {text(180, 21, 'One source · 40% of all visits')}
          {each(a).map((i) => (
            <g key={i}>
              {link(180, 46, 180 + (i - (a - 1) / 2) * 34, 91, i === 0 ? ink : blue)}
              {dot(180 + (i - (a - 1) / 2) * 34, 91, i === 0 ? sun : blue, 10)}
            </g>
          ))}
          {box(146, 34, 68, 25, mint)}
          {text(180, 51, '40%')}
          {text(180, 125, 'Gold destination · ' + fmt(40 / a) + '% before damping')}
          {text(180, 148, fmt((b * 0.4) / a) + '% via links + ' + fmt((100 - b) / 10) + '% by jump')}
        </>
      )
    case 13:
      return (
        <>
          {text(180, 21, 'Bound by block · red line is the cutoff')}
          {[1, 2, 4, 6, 8].map((v, i) => (
            <g key={i} opacity={v + b < a ? 0.35 : 1}>
              {box(42 + i * 59, 124 - v * 5, 40, v * 5, blue)}
              {box(42 + i * 59, 124 - (v + b) * 5, 40, b * 5, sun)}
              {text(62 + i * 59, 145, v + b < a ? 'skip' : v + b)}
            </g>
          ))}
          {link(27, 124 - 5 * a, 332, 124 - 5 * a, coral, 3)}
        </>
      )
    case 14: {
      const known = [1, 3, 6, 8],
        hits = known.filter((n) => n <= a).length
      return (
        <>
          {text(180, 22, 'Shown above the cutoff · ' + a)}
          {strip(38, 9, (i) => (known.includes(i + 1) ? (i < a ? mint : violet) : i < a ? sun : fog))}
          {link(22 + (316 * a) / 9, 32, 22 + (316 * a) / 9, 69, ink, 2)}
          {text(180, 92, 'Precision ' + hits + '/' + a + '       Recall ' + hits + '/' + (4 + b))}
          {track(
            102,
            [
              [hits, mint],
              [4 - hits, violet],
              [b, coral],
            ],
            4 + b,
          )}
          {text(180, 149, 'Found · below cutoff · beyond this list')}
        </>
      )
    }
    case 15:
      return (
        <>
          {text(180, 21, 'First hit · rank ' + a + '     Next · rank ' + (a + b))}
          {strip(
            38,
            18,
            (i) => (i + 1 === a ? mint : i + 1 === a + b ? sun : fog),
            (i) => (i + 1 === a || i + 1 === a + b ? '✓' : ''),
          )}
          {text(180, 88, 'Precision at each hit · 1/' + a + ' and 2/' + (a + b))}
          {track(
            100,
            [
              [0.5 / a, mint],
              [1 / (a + b), sun],
            ],
            1,
          )}
          {text(180, 147, 'Each hit contributes half its precision')}
        </>
      )
    case 16: {
      const gain = 2 ** b - 1,
        ideal = gain + 1 / Math.log2(3)
      return (
        <>
          {text(180, 21, 'Shown · summary first, report at ' + a)}
          {track(
            34,
            [
              [1, blue],
              [gain / Math.log2(a + 1), mint],
            ],
            ideal,
          )}
          {text(180, 86, 'Ideal · report first, summary second')}
          {track(
            97,
            [
              [gain, mint],
              [1 / Math.log2(3), blue],
            ],
            ideal,
          )}
          {text(180, 147, 'Blue summary · green report at grade ' + b)}
        </>
      )
    }
    case 17:
      return (
        <>
          {text(180, 21, '1,000 impressions')}
          {[1000, 10 * a, r].map((v, i) => (
            <g key={i}>
              {box(180 - v * 0.153, 32 + i * 31, v * 0.306, 24, [blue, sun, mint][i])}
              {text(180, 49 + i * 31, v + ' ' + ['shown', 'examined', 'clicks'][i])}
            </g>
          ))}
          {text(180, 147, a + '% seen × ' + b + '% appeal')}
        </>
      )
    case 18:
      return (
        <>
          {text(180, 20, 'Each column is one shard')}
          {[9, 6, 1, 4, 8, 3, 5, 2, 7, 9].slice(0, a).map((v, i) => (
            <g key={i}>
              {each(v).map((j) => (
                <g key={j}>{box(31 + i * 30, 112 - j * 9, 25, 7, j < b ? mint : fog, 2)}</g>
              ))}
              {text(43 + i * 30, 135, Math.min(b, v), 11)}
            </g>
          ))}
          {text(180, 157, 'Green scores travel to the coordinator')}
        </>
      )
    case 19:
      return (
        <>
          {text(180, 22, 'Each shard meets its deadline ' + (100 - b) + '% of the time')}
          {strip(
            38,
            a,
            () => blue,
            () => '✓',
          )}
          {text(180, 89, 'All on time · ' + fmt(100 - r) + '%')}
          {track(
            102,
            [
              [100 - r, mint],
              [r, coral],
            ],
            100,
          )}
          {text(180, 151, 'Red · one or more replies late')}
        </>
      )
    case 20: {
      const history = replay(trace.slice(0, b), a),
        queue = history[b - 1].queue
      return (
        <>
          {text(180, 21, 'Request history · green hits, gold misses')}
          {strip(
            33,
            b,
            (i) => (history[i].hit ? mint : sun),
            (i) => trace[i],
          )}
          {text(180, 86, 'Cache after request ' + b)}
          {strip(
            98,
            a,
            (i) => (queue[i] ? blue : fog),
            (i) => queue[i] ?? '·',
          )}
          {text(180, 151, 'Oldest → newest')}
        </>
      )
    }
    case 21: {
      const end = a + r,
        x = (t: number) => 26 + (t * 308) / Math.max(10, end)
      return (
        <>
          {text(180, 21, 'Write arrives at ' + a + ' s · publish at ' + end + ' s')}
          {link(26, 84, 334, 84, ink)}
          {each(Math.max(10, end) + 1).map((t) => (
            <g key={t}>
              {link(x(t), 76, x(t), 92, t % b === 0 ? ink : blue)}
              {t % b === 0 && text(x(t), 111, t)}
            </g>
          ))}
          {link(x(a), 57, x(end), 57, coral, 6)}
          {link(x(a), 57, x(a), 82, coral)}
          {dot(x(a), 57, coral, 7)}
          {dot(x(end), 84, mint, 7)}
          {text(180, 145, 'Red write · green first searchable snapshot')}
        </>
      )
    }
  }
}
export function RetrievalFrame(p: Props) {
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
