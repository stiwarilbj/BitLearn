import { page, hands, cheat, compare, choose, flip, walk, type Taught } from '../read/model.ts'
import { python } from '../run/model.ts'
import { vectorsLessons, type VectorsLesson } from './course.ts'
import { examples, experiment, frame, plot, name } from './experiments.ts'

export const terms: Record<string, string> = {
  embedding: 'A model’s numeric representation of an input, often used to compare meaning.',
  vector:
    'An ordered sequence of numbers. Use the same coordinate convention for both sides of a comparison.',
  metadata: 'Attributes stored alongside the embedding, such as a source, access group or date.',
  norm: 'Vector length. The L2 norm is the square root of the sum of squared coordinates.',
  cosine: 'The dot product divided by the product of the two nonzero lengths.',
  ivf: 'Inverted file. Each representative center has a list of records assigned to it.',
  hnsw: 'Hierarchical navigable small world. Search descends from sparse shortcut layers to a denser proximity graph.',
  recall: 'Here, the fraction of exact neighbors recovered by the candidate search.',
  watermark: 'A position through which all relevant events are known to have been applied.',
  tombstone: 'A versioned deletion marker that suppresses a previous record.',
}
const mark = (s: string) =>
  s.replace(new RegExp('\\b(' + Object.keys(terms).join('|') + ')\\b', 'i'), '[[$1]]')

// Each entry supplies a reading cue, two lines of pocket notes and a related lab investigation.
const notes =
  `Look for jumps when a window no longer reaches the last token. A smaller stride can turn one source into many search hits.|Keep stable source IDs and offsets|Stride is width minus overlap|In Hybrid, collapse repeated sources to see how extra chunks compete for slots.
Compare the steepness near zero with the far end. A large vertical gap can hide the effect of a tiny sideways move.|Subtract coordinates before squaring|Square a radius for squared L2|In Search, move the query until a new record takes first place.
Every curve crosses zero when the arrows are perpendicular. Longer arrows make both the reward and the penalty steeper.|Sum coordinate products|Length can change the winner|Switch Search from L2 to Dot without moving the query. Look for a distant winner.
A zero vertical coordinate leaves a horizontal arrow. Once it tilts, moving farther east gradually restores agreement.|Divide each nonzero vector by its norm|Unit squared L2 is 2 − 2 × cosine|Compare Cosine with Dot in Search and explain one reversal using the lengths.
Increasing k moves the boundary outward. Several adjacent queries can share the same cutoff because the database has gaps.|Order by distance and stable ID|A bounded heap can keep k winners|In Search, increase the top count while keeping the query fixed.
The wider the rows, the steeper the scan-cost line. The number of results returned never enters this calculation.|Float32 uses four bytes per coordinate|Budget metadata and headroom separately|In Search, compare the scored count for all lists and a single probe.
As the right record moves, watch the spike near the routing border. It can disappear even while the border stays fixed.|A centroid chooses a list|The record across the border may win|In Search, use the Border preset and probe a second list to recover a miss.
A larger first list lifts the whole line. Later probes each add the same cost in this model.|nprobe counts lists|Sum actual list sizes for scan work|In Search, raise probes one at a time. Compare extra scores with extra hits.
Look for a valley around the landing point. When the target is near the start, the direct walk can be shorter.|Long edges cross regions|Local edges refine a result|In Graph, enable the upper layer and compare the entry path.
Watch the link share shrink as vectors widen. Reducing bytes per coordinate reverses that effect.|M influences link capacity|efSearch controls search breadth|In Graph, widen the retained set and check the number of distances evaluated.
The same shift removes a larger fraction of a short list. The curve stays at zero until k exceeds the shift.|Count shared IDs once|Use the same eligibility and snapshot|In Search, compare the exact row with the probed row and count shared letters.
A finer grid can move a particular value away from a previously exact level. Compare the maximum error across the sampled coordinates.|b bits represent 2 to the power b levels|Decode the nearest level before scoring|In Rounding, reduce the bits and find the first ranking change.
Moving to a new byte can leave unused bits. Compare four and eight bits to see when two codes share a byte.|One dictionary ID per block|Sum query-to-codeword distances|In Rounding, inspect decoded points. This lab uses scalar levels instead of learned block dictionaries.
The step marks the moment the true winner enters the pool. Beyond that point, more fetches cannot improve first place.|Retrieve a broad prefix|Rescore with originals before the final cut|In Rounding, grow the exact rescore pool until the correct leader returns.
The jump always occurs at six slow requests. Increasing their duration only raises the height of that jump.|Sort 100 values and read position 95|Benchmark under the same offered load|In Graph, move between entry points and watch how much search work varies.
Every delay to the first eligible row shifts the staircase right. A full prefix can still yield zero usable records.|Search inside eligible records when possible|Recheck permissions before returning content|In Hybrid, switch from filtering after retrieval to filtering first.
Each extra batch multiplies the remaining failure chance by a factor below one. A displayed zero can be a rounding effect.|Independent survival is an assumption|Cap expansion by work and deadline|In Hybrid, narrow the audience and expand the retrieval depth.
A large saturation parameter keeps rewarding repeats longer. Every curve agrees at the first mention.|Lexical retrieval preserves literal terms|Keep document length and rarity in mind|In Hybrid, look for the error code in the lexical list and compare its dense position.
The earliest ranks buy the most credit. Moving from first to second costs more than moving from eighth to ninth.|Sum reciprocal offset ranks by ID|Missing list entries contribute zero|In Hybrid, change the rank offset and compare the two contributions.
The curve is flat once every candidate belongs to one parent. A larger pool moves the first plateau farther right.|Keep one winner per parent|Fetch context around its source offsets|In Hybrid, toggle one result per guide and watch a new source move up.
The coordinator receives more candidates as local depth grows. Concentrating winners on one shard is the worst case for a shallow limit.|Local top k suffices for exact disjoint shards|A partial response needs a clear signal|In Search, compare the full scan with the first list alone. Here lists are partitions inside one index.
The queue stays flat at zero until arrivals exceed service. Past that bend, every extra write per second adds thirty waiting rows.|Acceptance and visibility can differ|Track age and the applied watermark|In Updates, accept two writes and apply just one. Compare the two versions.
Reclaimable bytes depend on the amount of dead data, while peak space depends on live bytes copied during the rewrite.|Hide withdrawn IDs first|Retire files only after readers release them|In Updates, delete the manual, apply the event and compact the segment.
At a fixed event rate, twice the snapshot age means twice the replay work. Catching up also requires keeping pace with new writes.|Pair each snapshot with an offset|Replay later events in version order|In Updates, take a snapshot and replay subsequent changes after a restore.
The lines flatten as spare capacity grows. A small throughput gain matters most when live traffic consumes almost every worker.|Version both encoder and index|Validate before switching the read alias|In Updates, compare accepted and visible revisions before deciding whether the new copy is ready.`
    .split('\n')
    .map((s) => s.split('|'))

function compose(l: VectorsLesson, index: number): Taught {
  const e = examples[index],
    { xs, ys, i, j, k, grid, metric } = e
  const x = name(e.x),
    y = name(e.y),
    [cue, rule, check, tryIt] = notes[index]
  const [left, right] = e.comparison
  const points = [0, 2, 4, 6, 8]
  const sentence = (q: number) =>
    'With ' + x + ' at ' + xs[i] + ', ' + metric + ' is ' + grid[q][i] + '.'
  const view = (q: number) => plot(e, q, i, j)
  const varied = [
    () =>
      flip(y + ' ' + ys[0] + '=' + sentence(0), y + ' ' + ys[8] + '=' + sentence(8), view(0), view(8)),
    () =>
      walk(points.map((q) => y + ' ' + ys[q] + '=' + sentence(q)).join('|'), (n) => view(points[n])),
    () =>
      choose(
        points.map((q) => ys[q]).join('|'),
        points.map((q) => 'At ' + y + ' {}, ' + sentence(q)),
        (n) => view(points[n]),
      ),
  ][index % 3]()
  const answers = Array.from(
    new Set(
      [-0.00001, 0, 0.00001].map((delta) =>
        String(+(grid[j][k] + delta).toFixed(4)).replace('.', '\\.'),
      ),
    ),
  )
  const code = python(
    e.source,
    'Set `' + e.x + '` to ' + xs[k] + ' and compare ' + metric + ' with the first run.',
    e.fix,
    '/^(?:' + answers.join('|') + ')(?:\\.0+)?$/',
  )
  return {
    before: [
      page(l.title, mark(l.prompt), frame(index, j, i)),
      page('Trace · ' + l.title, mark(e.why), {
        touch: 'dial',
        label: x,
        values: xs.map(String),
        start: i,
        say: xs.map(
          (_, n) =>
            'For ' + x + ' {} and ' + y + ' ' + ys[j] + ', ' + metric + ' is ' + grid[j][n] + '.',
        ),
        view: (n) => frame(index, j, n),
      }),
    ],
    tries: [
      hands(
        'Run · ' + l.title,
        'Calculate ' +
          metric +
          ' in Python. Vary `' +
          e.x +
          '` while `' +
          e.y +
          '` stays at ' +
          ys[j] +
          '.',
        code,
        e.probe,
      ),
      hands(
        'Lab · ' + l.title,
        'Pin a result on the map and move either slider. ' + tryIt,
        experiment(index),
      ),
    ],
    between: [
      page(
        'Inside · ' + l.title,
        mark(e.worked),
        compare(
          ':A: ' + left.heading + '=' + left.note,
          ':B: ' + right.heading + '=' + right.note,
          frame(index, left.row, left.column),
          frame(index, right.row, right.column),
        ),
      ),
      page('Vary · ' + l.title, cue + ' The dashed line keeps ' + y + ' at ' + ys[j] + '.', varied),
    ],
    after: [
      page(
        'Remember · ' + l.title,
        mark(e.risk),
        cheat(
          l.title,
          'Rule: ' +
            rule +
            '|Check: ' +
            check +
            '|Measure: ' +
            metric +
            '|Calculation: `' +
            e.expression +
            '`',
        ),
      ),
    ],
  }
}
export const taught = Object.fromEntries(vectorsLessons.map((l, i) => [l.id, compose(l, i)]))
