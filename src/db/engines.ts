// Deliberately small cost and state models, separate from the real SQLite engine.
export type Cell = number | string
export type Frame = { title: string; cols: string[]; rows: Cell[][]; paint: number[][] }
type Measures = Record<string, number>
export type Trace = {
  frames: Frame[]
  values: Measures
  stats: [string, Cell][]
  note: string
  bars?: [string, number][]
}
type Control = [string, string[]]
export type Engine = {
  name: string
  about: string
  controls: Control[]
  run: (settings: number[]) => Trace
}
const knob = (label: string, options: string): Control => [label, options.split('|')]
const toggle = (label: string) => knob(label, 'Off|On')
const view = (title: string, labels: string, rows: Cell[][], paint: number[][] = []): Frame => ({
  title,
  cols: labels.split('|'),
  rows,
  paint,
})
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
const color = (flags: boolean[]) => flags.map((x) => (x ? [2] : [3]))
const orders: [number, number | null, number | null, string][] = [
  [101, 1, 30, 'paid'],
  [102, 1, 50, 'paid'],
  [103, 2, 20, 'open'],
  [104, 3, 50, 'paid'],
  [105, 3, null, 'open'],
  [106, null, 10, 'paid'],
]
const clean = (row: (number | string | null)[]) => row.map((x) => x ?? 'NULL')
const names = ['Ada', 'Bo', 'Cy', 'Dee']
export const engines: Engine[] = [
  {
    name: 'Enrollment desk',
    about:
      'Students 1 and 2 can join Art or CS. Start with student 1 in Art. Test a second row against the key, student directory and seat limit of two.',
    controls: [
      knob('Key', 'None|Student|Student + class'),
      knob('New row', '1 · Art|1 · CS|2 · Art|9 · Art'),
      toggle('Foreign key'),
      knob('Seats', '1|2|3'),
    ],
    run: ([key, row, fk, n]) => {
      const id = [1, 1, 2, 9][row],
        subject = row === 1 ? 'CS' : 'Art',
        seats = n + 1
      const clash = key === 1 ? id === 1 : key === 2 && row === 0,
        missing = !!fk && id === 9,
        overflow = seats > 2
      const accepted = !(clash || missing || overflow)
      const flags = [!clash, !missing, !overflow]
      return {
        frames: [
          view(
            'Two tables',
            'Student|Name|Exists',
            [
              [1, 'Ada', 'Yes'],
              [2, 'Bo', 'Yes'],
              [id, 'Candidate', id === 9 ? 'No' : 'Yes'],
            ],
            [[1], [1], [id === 9 ? 3 : 0]],
          ),
          view(
            'Write path',
            'Rule|Check|Outcome',
            [
              [
                'Unique key',
                key === 0 ? 'Disabled' : key === 1 ? 'Student' : 'Pair',
                clash ? 'Duplicate' : 'Pass',
              ],
              ['Reference', fk ? 'Directory' : 'Disabled', missing ? 'Unknown' : 'Pass'],
              ['Seats', seats + ' of 2', overflow ? 'Too many' : 'Pass'],
            ],
            color(flags),
          ),
          view(
            'Enrollment register',
            'Student|Class|Seats|State',
            [
              [1, 'Art', 1, 'Stored'],
              [id, subject, seats, accepted ? 'Inserted' : 'Rejected'],
            ],
            [[1], [accepted ? 2 : 3]],
          ),
        ],
        values: {
          key,
          row,
          fk,
          seats,
          accepted: +accepted,
          duplicate: +(accepted && row === 0),
          orphan: +(accepted && id === 9),
          conflict: +clash,
        },
        stats: [
          ['Rows', 1 + Number(accepted)],
          ['Rules failed', flags.filter((x) => !x).length],
          ['Write', accepted ? 'Accepted' : 'Blocked'],
        ],
        note: clash
          ? 'The candidate repeats an existing key. Check whether distinct classes should be allowed.'
          : missing
            ? 'Student 9 has no parent record. The foreign key blocks this write.'
            : overflow
              ? 'The seat check failed even though the identity checks passed.'
              : row === 0
                ? 'The same enrollment appears twice. There is no effective uniqueness guard.'
                : id === 9
                  ? 'The row has no matching student. Enabling the reference check would prevent this.'
                  : 'Every enabled constraint passes. Both rows remain addressable.',
      }
    },
  },
  {
    name: 'Query pipeline',
    about:
      'Six receipts enter the filter. A numeric comparison skips NULL. All keeps every total. Sort by total with NULL last and use order ID to break ties.',
    controls: [
      knob('Status', 'Any|Paid|Open'),
      knob('Total filter', 'All|At least 20|At least 40|Only NULL'),
      knob('Order by', 'ID|Total ↓|Total ↑'),
      knob('Limit', 'All|1|2|3'),
    ],
    run: ([status, filter, sort, limit]) => {
      const pass = orders.filter(
        ([, , v, s]) =>
          (!status || s === (status === 1 ? 'paid' : 'open')) &&
          (!filter || (filter === 3 ? v === null : v !== null && v >= (filter === 1 ? 20 : 40))),
      )
      const sorted = pass
        .slice()
        .sort(([a, , x], [b, , y]) =>
          !sort ? a - b : x === null ? 1 : y === null ? -1 : (sort === 1 ? y - x : x - y) || a - b,
        )
      const rows = sorted.slice(0, limit || 6),
        ids = rows.map((r) => r[0])
      return {
        frames: [
          view(
            'WHERE · qualifying rows',
            'Order|Buyer|Total|Status',
            orders.map(clean),
            color(orders.map((r) => pass.includes(r))),
          ),
          view(
            'ORDER BY · ranked stream',
            'Rank|ID|Total',
            sorted.map(([id, , total], j) => [j + 1, id, total ?? 'NULL']),
            sorted.map((r) => [rows.includes(r) ? 2 : 0]),
          ),
          view(
            'LIMIT · result',
            'Order|Buyer|Total|Status',
            rows.map(clean),
            rows.map(() => [2]),
          ),
        ],
        values: {
          status,
          filter,
          sort,
          limit,
          kept: pass.length,
          count: rows.length,
          first: ids[0] ?? 0,
          last: ids.at(-1) ?? 0,
          total: sum(rows.map((r) => r[2] ?? 0)),
          nulls: +ids.includes(105),
        },
        stats: [
          ['In', 6],
          ['After filter', pass.length],
          ['Returned', rows.length],
          ['First ID', ids[0] ?? 'None'],
        ],
        note: !rows.length
          ? 'No receipt satisfies both conditions. Remove one predicate to isolate the mismatch.'
          : ids.includes(105)
            ? 'Order 105 survives with an unknown amount. Comparing it with a number would yield unknown.'
            : 'IDs ' +
              ids.join(', ') +
              ' reach the client. Filtering removes candidates before the limit takes effect.',
      }
    },
  },
  {
    name: 'Join workshop',
    about:
      'Four customers have five linked orders and one guest order has no customer. A payment test in ON changes matching. The same test in WHERE filters the joined output.',
    controls: [
      knob('Join', 'Inner|Left|Full|Cross'),
      knob('Paid test', 'None|In ON|In WHERE'),
      knob('Buyer', 'All|Ada|Dee'),
      toggle('Distinct names'),
    ],
    run: ([join, test, buyer, distinct]) => {
      const people = names
        .map((name, i) => ({ name, id: i + 1 }))
        .filter((p) => !buyer || p.id === (buyer === 1 ? 1 : 4))
      const matches = new Set<number>()
      const pairs: [string, number | string, string][] = []
      const mapping = people.map((p) => {
        const hits = orders.filter(
          (r) => (join === 3 || r[1] === p.id) && (test !== 1 || r[3] === 'paid'),
        )
        for (const r of hits) {
          pairs.push([p.name, r[0], r[3]])
          matches.add(r[0])
        }
        if (!hits.length && (join === 1 || join === 2)) pairs.push([p.name, 'NULL', 'NULL'])
        return [p.name, p.id, hits.map((r) => r[0]).join(' · ') || 'No partner']
      })
      if (join === 2) for (const r of orders) if (!matches.has(r[0])) pairs.push(['NULL', r[0], r[3]])
      const kept = pairs.filter((p) => test !== 2 || p[2] === 'paid'),
        unique = [...new Set(kept.map((p) => p[0]))]
      const unpaired = kept.filter((p) => p[0] === 'NULL' || p[1] === 'NULL').length
      const count = distinct ? unique.length : kept.length
      return {
        frames: [
          view('Pair each left row', 'Buyer|ID|Matching order IDs', mapping),
          view(
            'Join output · before WHERE',
            'Name|Order|Status',
            pairs,
            pairs.map((p) => [test === 2 && p[2] !== 'paid' ? 3 : p.includes('NULL') ? 0 : 2]),
          ),
          view(
            'Projected rows',
            distinct ? 'Name' : 'Name|Order|Status',
            distinct ? unique.map((n) => [n]) : kept,
          ),
        ],
        values: {
          join,
          test,
          buyer,
          distinct,
          count,
          unpaired,
          matched: matches.size,
          names: unique.length,
          dee: +unique.includes('Dee'),
        },
        stats: [
          ['Pairs or pads', pairs.length],
          ['After WHERE', kept.length],
          ['Output', count],
        ],
        note:
          join === 3
            ? 'A Cartesian product pairs every selected buyer with every qualifying order. The key is ignored.'
            : test === 2
              ? 'WHERE discards padded rows because NULL fails the paid test.'
              : unpaired
                ? 'The outer join preserves unmatched rows with NULL padding. Inspect those rows before projecting names.'
                : 'Only matching rows survive here. Multiple orders can repeat one buyer.',
      }
    },
  },
  {
    name: 'Report builder',
    about:
      'Amounts are grouped by buyer, status or the whole shop. COUNT(total) ignores missing values. A running sum keeps individual rows in ID order within each group.',
    controls: [
      knob('Partition', 'All|Buyer|Status'),
      knob('Measure', 'Count rows|Count totals|Sum|Running sum'),
      toggle('Paid only'),
      knob('Minimum group', '1|2|3|4'),
    ],
    run: ([part, mode, paid, min]) => {
      const input = orders.filter((r) => !paid || r[3] === 'paid')
      const by = new Map<string, typeof orders>()
      for (const row of input) {
        const key = part === 1 ? (names[(row[1] ?? 0) - 1] ?? 'Guest') : part === 2 ? row[3] : 'Shop'
        if (!by.has(key)) by.set(key, [])
        by.get(key)!.push(row)
      }
      const output: Cell[][] = [],
        bins: Cell[][] = []
      let included = 0
      for (const [name, rows] of by) {
        const ok = rows.length > min,
          n = rows.filter((r) => r[2] !== null).length,
          total = sum(rows.map((r) => r[2] ?? 0))
        bins.push([name, rows.length, n, total])
        if (!ok) continue
        included++
        if (mode === 3) {
          let soFar = 0
          for (const r of rows) {
            soFar += r[2] ?? 0
            output.push([name, r[0], soFar])
          }
        } else output.push([name, [rows.length, n, total][mode]])
      }
      const peak = Math.max(0, ...output.map((r) => Number(r.at(-1))))
      return {
        frames: [
          view('Receipt book · after status filter', 'Order|Buyer|Total|Status', input.map(clean)),
          view(
            'Groups before size test',
            'Group|Rows|Known|Sum',
            bins,
            color(bins.map((r) => Number(r[1]) > min)),
          ),
          view(
            'Report',
            mode === 3 ? 'Group|Order|Running' : 'Group|Value',
            output,
            output.map(() => [2]),
          ),
        ],
        values: { part, mode, paid, min: min + 1, groups: included, count: output.length, peak },
        stats: [
          ['Source rows', input.length],
          ['Groups', included],
          ['Output', output.length],
          ['Peak', peak],
        ],
        note: !output.length
          ? 'The group size requirement removes every group.'
          : mode === 3
            ? 'Each amount contributes to the running balance for its partition. The aggregate restarts at the next boundary.'
            : 'One row survives per qualifying group. Compare the number of known amounts with the number of receipts.',
      }
    },
  },
  {
    name: 'Buffer pool',
    about:
      'Read six page requests into an empty pool. On a miss load one page. On eviction write back a dirty page once. Writes mark page A dirty whenever it is requested.',
    controls: [
      knob('Frames', '1|2|3|4'),
      knob('Requests', 'ABACAB|ABCABC|AABBAA|ABCADE'),
      knob('Evict', 'LRU|FIFO'),
      toggle('Write A'),
    ],
    run: ([slots, pattern, fifo, write]) => {
      const pages: string[] = [],
        dirty = new Set<string>(),
        rows: Cell[][] = []
      let hits = 0,
        writes = 0
      const trace = [...'ABACAB|ABCABC|AABBAA|ABCADE'.split('|')[pattern]]
      for (const page of trace) {
        const found = pages.indexOf(page)
        let removed = '–'
        if (found >= 0) {
          hits++
          if (!fifo) {
            pages.splice(found, 1)
            pages.push(page)
          }
        } else {
          if (pages.length === slots + 1) {
            removed = pages.shift()!
            if (dirty.delete(removed)) {
              writes++
              removed += ' ↗'
            }
          }
          pages.push(page)
        }
        if (write && page === 'A') dirty.add(page)
        rows.push([
          page,
          found >= 0 ? 'Hit' : 'Read',
          pages.map((x) => x + (dirty.has(x) ? '*' : '')).join('  '),
          removed,
        ])
      }
      const misses = 6 - hits
      return {
        frames: rows.map((_, j) =>
          view(
            'Request ' + (j + 1) + ' · oldest on left',
            'Page|Access|Pool|Out',
            rows.slice(0, j + 1),
            rows
              .slice(0, j + 1)
              .map((r) => [1, r[1] === 'Hit' ? 2 : 0, 5, String(r[3]).includes('↗') ? 3 : 5]),
          ),
        ),
        values: { slots: slots + 1, pattern, fifo, write, hits, misses, writes, io: misses + writes },
        stats: [
          ['Hits', hits],
          ['Reads', misses],
          ['Writebacks', writes],
          ['Total I/O', misses + writes],
        ],
        note:
          'Each request lists frames from oldest to newest. A star marks a dirty page. An arrow marks a writeback on eviction. ' +
          (fifo
            ? 'FIFO keeps arrival order after a hit.'
            : 'LRU makes the page just read the newest entry.'),
      }
    },
  },

  {
    name: 'B+ tree explorer',
    about:
      'A two-level tree indexes keys 1 through 12. A root lookup costs one read unless cached. Each visited leaf costs one more. An uncovered match fetches a separate data page.',
    controls: [
      knob('Leaf capacity', '2|3|4|6'),
      knob('Key range', '5|3–6|5–10|1–12'),
      toggle('Cover query'),
      toggle('Warm root'),
    ],
    run: ([size, range, cover, warm]) => {
      const cap = [2, 3, 4, 6][size],
        [lo, hi] = [
          [5, 5],
          [3, 6],
          [5, 10],
          [1, 12],
        ][range]
      const keys = Array.from({ length: 12 }, (_, j) => j + 1)
      const leaves = Array.from({ length: 12 / cap }, (_, j) => keys.slice(j * cap, (j + 1) * cap))
      const hit = (k: number) => lo <= k && k <= hi
      const visited = leaves.filter((l) => l.some(hit)).length,
        fetch = cover ? 0 : hi - lo + 1,
        reads = 1 - warm + visited + fetch
      const blocks = leaves.map((l, i) => ['L' + (i + 1), ...l])
      return {
        frames: [
          view(
            'Root · first key in each leaf',
            'Pointer|Lower bound|Route',
            leaves.map((l, i) => ['L' + (i + 1), l[0], l.includes(lo) ? 'Start here' : '–']),
            leaves.map((l) => [l.includes(lo) ? 1 : 5]),
          ),
          view(
            'Leaf chain · scan from the first match',
            'Leaf|' + Array.from({ length: cap }, (_, j) => 'K' + (j + 1)).join('|'),
            blocks,
            leaves.map((l) => [l.some(hit) ? 1 : 5, ...l.map((k) => (hit(k) ? 2 : 5))]),
          ),
        ],
        bars: [
          ['Root', 1 - warm],
          ['Leaves', visited],
          ['Data', fetch],
        ],
        values: { cap, range, cover, warm, visited, fetch, reads },
        stats: [
          ['Leaves', visited],
          ['Matches', hi - lo + 1],
          ['Data reads', fetch],
          ['Total reads', reads],
        ],
        note:
          'Green keys match. Blue leaves must be visited. ' +
          (cover
            ? 'Every requested field is already in the index.'
            : 'The extra data fetches can dominate a wide range.'),
      }
    },
  },
  {
    name: 'Plan cost lab',
    about:
      'A scan costs 24 units. An index costs 3 plus one per match. A hash plan costs 12 plus 12 if it spills. Auto chooses the cheapest estimate, breaking ties in favor of a scan.',
    controls: [
      knob('Estimate', '1|6|16|30'),
      knob('Actual rows', '1|6|16|30'),
      knob('Strategy', 'Auto|Scan|Index|Hash'),
      toggle('Spill'),
    ],
    run: ([e, a, strategy, spill]) => {
      const counts = [1, 6, 16, 30],
        estimate = counts[e],
        actual = counts[a]
      const cost = (n: number) => [24, 3 + n, 12 + 12 * spill],
        expected = cost(estimate),
        measured = cost(actual)
      const choice = strategy ? strategy - 1 : expected.indexOf(Math.min(...expected)),
        best = Math.min(...measured)
      const labels = ['Scan', 'Index', 'Hash'],
        spent = measured[choice],
        gap = spent - best
      return {
        frames: [
          view(
            'Optimizer estimates',
            'Plan|Estimated cost|Decision',
            labels.map((l, j) => [l, expected[j], choice === j ? 'Chosen' : '–']),
            labels.map((_, j) => [j === choice ? 1 : 5]),
          ),
          view(
            'Observed work',
            'Plan|Estimate|Actual|Extra',
            labels.map((l, j) => [l, expected[j], measured[j], measured[j] - best]),
            labels.map((_, j) => [j === choice ? 1 : 5, 5, measured[j] === best ? 2 : 3, 5]),
          ),
        ],
        bars: labels.map((l, j) => [l, measured[j]]),
        values: { estimate, actual, strategy, spill, chosen: choice + 1, spent, gap },
        stats: [
          ['Plan', labels[choice]],
          ['Spent', spent],
          ['Best', best],
          ['Waste', gap],
        ],
        note: gap
          ? 'The chosen plan spends ' +
            gap +
            ' extra units. Compare predicted and actual counts before changing the strategy.'
          : 'No cheaper alternative exists under these assumptions. The numbers are cost units from this model.',
      }
    },
  },
  {
    name: 'Checkout race',
    about:
      'Two buyers each request one unit. A stale writer calculates from its earlier read. A locked writer waits and rereads. Version checks reject stale writes and allow one fresh retry.',
    controls: [
      knob('Units', '1|2|3'),
      knob('Schedule', 'Overlap|Serial'),
      knob('Guard', 'None|Row lock|Version'),
      toggle('Retry conflict'),
    ],
    run: ([n, serial, guard, retry]) => {
      const units = n + 1,
        overlap = !serial && guard !== 1,
        conflict = overlap && guard === 2
      const seen = overlap ? units : units - 1,
        second = conflict ? !!retry && units > 1 : seen > 0
      const stale = overlap && guard === 0,
        left = units - 1 - Number(second && !stale),
        sales = 1 + Number(second),
        lost = Number(stale && second)
      const rows: Cell[][] = [
        ['Read A', units, '–', units],
        [
          overlap ? 'Read B' : serial ? 'Run A' : 'Lock A',
          '–',
          overlap ? seen : serial ? 'Later' : 'Wait',
          units,
        ],
        ['Commit A', units - 1, '–', units - 1],
      ]
      if (!overlap) rows.push(['Read B', '–', seen, units - 1])
      if (conflict) rows.push(['Check B', '–', 'Conflict', units - 1])
      if (conflict && retry) rows.push(['Retry B', '–', units - 1, units - 1])
      rows.push(['Finish B', '–', second ? 'Sold' : 'No sale', left])
      return {
        frames: rows.map((r, j) =>
          view(
            'Step ' + (j + 1) + ' · ' + r[0],
            'Action|A|B|Stock',
            rows.slice(0, j + 1),
            rows
              .slice(0, j + 1)
              .map((_, i) => [i === j ? (j === rows.length - 1 ? (lost ? 3 : 2) : 1) : 5]),
          ),
        ),
        values: {
          units,
          serial,
          guard,
          retry,
          left,
          sales,
          lost,
          conflict: +conflict,
          over: +(sales > units),
        },
        stats: [
          ['Start', units],
          ['Sales', sales],
          ['Remaining', left],
          ['Lost updates', lost],
        ],
        note: lost
          ? 'Both buyers wrote the same remaining count. Sales plus stock exceeds the starting supply.'
          : conflict && !retry
            ? 'B observes a changed version and stops. Nothing in the rejected operation commits.'
            : 'The inventory equation balances. Sales plus remaining units equal the starting stock.',
      }
    },
  },
  {
    name: 'Recovery log',
    about:
      'Stock starts at five. A subtracts two and commits at record 2. B subtracts one without committing. C adds three and commits at 5. Replay only committed writes in this simplified log.',
    controls: [
      knob('Durable log', '1|2|3|4|5'),
      knob('Checkpoint', 'Start|After A'),
      knob('Restore target', 'Latest|Record 2|Record 4'),
      toggle('Archive missing'),
    ],
    run: ([durable, base, goal, gap]) => {
      const end = durable + 1,
        target = [end, 2, 4][goal],
        start = base ? 2 : 0
      const ready = end >= target && end >= start && (!gap || target <= start)
      const value = 5 - 2 * Number(target >= 2) + 3 * Number(target >= 5),
        applied = Number(target >= 2 && !base) + Number(target >= 5)
      const rows: Cell[][] = [
        ['1', 'A', '−2'],
        ['2', 'A', 'Commit'],
        ['3', 'B', '−1'],
        ['4', 'C', '+3'],
        ['5', 'C', 'Commit'],
      ]
      const flags = rows.map((_, j) =>
        j < start
          ? 1
          : j >= end
            ? 5
            : j >= target
              ? 5
              : gap
                ? 3
                : j === 2 || (j === 0 && target < 2) || (j === 3 && target < 5)
                  ? 0
                  : 2,
      )
      return {
        frames: [
          view(
            'Recovery inputs',
            'Source|Record|State',
            [
              ['Checkpoint', start, base ? '3 units' : '5 units'],
              ['Log tail', end, 'Durable'],
              ['Requested', target, ready ? 'Available' : 'Blocked'],
            ],
            [[1], [2], [ready ? 2 : 3]],
          ),
          view(
            'Point in time · log scan',
            'Seq|Tx|Event|Recovery',
            rows.map((r, j) => [...r, ['Skip', 'In base', 'Use', 'Missing', '', 'Outside'][flags[j]]]),
            flags.map((x) => [x]),
          ),
        ],
        values: {
          end,
          base,
          goal,
          gap,
          ready: +ready,
          stock: ready ? value : -1,
          redo: ready ? applied : 0,
          scan: ready ? target - start : 0,
        },
        stats: [
          ['Target', target],
          ['Scan', ready ? target - start : '–'],
          ['Redo', ready ? applied : '–'],
          ['Stock', ready ? value : 'Blocked'],
        ],
        note: !ready
          ? 'The target needs records beyond the durable log or across a gap. A checkpoint cannot be newer than the durable log.'
          : 'The checkpoint includes all committed changes through its position. B has no commit record and never contributes.',
      }
    },
  },
  {
    name: 'Replica router',
    about:
      'East holds version 100 at 40 ms. West serves 98 at 8 ms and North serves 95 at 4 ms. Each catch-up tick advances both followers by one version, capped at 100.',
    controls: [
      knob('Route', 'Fastest|East|West|North'),
      knob('Minimum', '95|98|99|100'),
      knob('Catch-up ticks', '0|1|2|3|4|5'),
      toggle('East offline'),
    ],
    run: ([route, level, ticks, down]) => {
      const floor = [95, 98, 99, 100][level],
        versions = [100, Math.min(100, 98 + ticks), Math.min(100, 95 + ticks)],
        lat = [40, 8, 4],
        sites = ['East', 'West', 'North']
      const allowed = versions.map((v, j) => v >= floor && !(j === 0 && down))
      const pick = route ? (allowed[route - 1] ? route - 1 : -1) : allowed.lastIndexOf(true)
      const lag = pick === -1 ? -1 : 100 - versions[pick],
        ms = lat[pick] ?? 0
      return {
        frames: Array.from({ length: ticks + 1 }, (_, t) =>
          view(
            'Replication · tick ' + t,
            'Site|Version|Latency|Status',
            sites.map((label, j) => {
              const version = Math.min(100, [100, 98, 95][j] + t)
              return [
                label,
                version,
                lat[j] + ' ms',
                !j && down
                  ? 'Down'
                  : version < floor
                    ? 'Behind'
                    : t === ticks && pick === j
                      ? 'Serving'
                      : 'Ready',
              ]
            }),
            sites.map((_, j) => [
              !j && down
                ? 3
                : Math.min(100, [100, 98, 95][j] + t) < floor
                  ? 0
                  : t === ticks && j === pick
                    ? 2
                    : 1,
            ]),
          ),
        ),
        bars: sites.map((l, j) => [l, 100 - versions[j]]),
        values: { route, floor, ticks, down, site: pick + 1, lag, ms, served: +(pick >= 0) },
        stats: [
          ['Serving', sites[pick] ?? 'None'],
          ['Lag', pick < 0 ? '–' : lag],
          ['Read', pick < 0 ? 'Blocked' : ms + ' ms'],
        ],
        note:
          (pick < 0
            ? 'No permitted destination can serve this read.'
            : 'The selected site has version ' + versions[pick] + '.') +
          ' Bars show versions behind East. Catch-up uses an available log archive even during an East outage.',
      }
    },
  },
]
