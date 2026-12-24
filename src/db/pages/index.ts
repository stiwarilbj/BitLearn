import { cards, probes, keys, unitOf } from '../cards.ts'
import { run } from '../missions.ts'
import { engines } from '../engines.ts'
import { tries } from '../hands/index.ts'
import { page, lesson, sim, walk, parts, choose, versus, words, withHands } from '../../read/model.ts'
export const terms: Record<string, string> = {
  grain: 'The precise meaning of a single row in a relation.',
  'candidate key': 'A minimal set of columns that uniquely identifies a row.',
  'foreign key': 'A rule linking a reference to a key in another or the same table.',
  'functional dependency': 'Equal values of one set of attributes imply equal values of another.',
  projection: 'Choosing output expressions or columns from a relation.',
  predicate: 'An expression that tests a condition for a row or a group.',
  null: 'A marker for absent or unknown data in SQL.',
  'inner join': 'Combine each left row with every matching right row.',
  fanout: 'How many outputs one input produces, or how many children a tree node can address.',
  'partition by': 'Divides the rows seen by a window function into independent groups.',
  'buffer frame': 'A memory slot which can hold a database page.',
  'dirty page': 'A page with changes that have not yet reached its stored copy.',
  'covering index': 'An index containing every value a particular query needs.',
  cardinality: 'The number of rows in a relation or operator result.',
  atomicity: 'The changes in a transaction succeed together or are rolled back.',
  'write skew': 'Concurrent decisions update separate rows and jointly violate a shared invariant.',
  deadlock: 'A cycle of conflicting waits that cannot resolve on its own.',
  checkpoint: 'A recorded recovery position used to limit restart work.',
  lag: 'How far a replica trails the source of updates.',
}
const mark = (s: string) =>
  s.replace(new RegExp('\\b(' + Object.keys(terms).join('|') + ')\\b', 'i'), '[[$&]]')
export const taught = withHands(
  Object.fromEntries(
    cards.map(([title, brief, how, points, , trade, defense, intro], i) => {
      const unit = unitOf(i),
        stem = title.replace('Challenge · ', '')
      const pairs = points.split('|').map((v) => v.split('='))
      const [gain, cost] = trade.split('|'),
        [question, ...answer] = defense.split('? ')
      const detail =
        i % 8 === 7
          ? sim(keys[unit], { index: 80 + unit }, probes[unit][0], 'resolved=1')
          : i % 4 === 0
            ? parts('row', points)
            : i % 4 === 1
              ? walk(points)
              : i % 4 === 2
                ? choose(
                    pairs.map((r) => r[0]).join('|'),
                    pairs.map((r) => '{} · ' + r[1] + '.'),
                  )
                : walk(points)
      const engine = engines[unit],
        trace = run(i, '')
      const [first, ...rest] = how.split(/(?<=\.) /)
      return [
        i + 945,
        lesson(
          [
            page(title, brief + (words(brief) < 25 ? '\n\n' + first : ''), {
              database: 'flow',
              index: i,
            }),
            page('Inside · ' + stem, mark(how).replace('. ', '.\n\n'), detail),
          ],
          [
            page('Trace · ' + stem, engine.about + '\n\n' + trace.note, { database: 'trace', index: i }),
            page(
              'SQL · ' + stem,
              intro +
                (words(intro) < 25
                  ? ' Inspect the source rows above the editor before changing the statement.'
                  : ''),
              { database: 'sql', index: i },
            ),
          ],
          [
            page(
              'Interview · ' + stem,
              '**' + question + '?**\n\n' + answer.join('? '),
              versus('Benefit:' + gain, 'Tradeoff:' + cost),
            ),
          ],
          [brief, engine.about],
          [rest.join(' '), answer.join('? ')],
        ),
      ]
    }),
  ),
  tries,
)
