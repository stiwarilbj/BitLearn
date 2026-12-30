import { page, hands, cheat, compare, choose, flip, walk, type Taught } from '../read/model.ts'
import { python } from '../run/model.ts'
import { picksLessons, type PicksLesson } from './course.ts'
import { examples, experiment, frame, plot, name } from './experiments.ts'

export const terms: Record<string, string> = {
  impression: 'One presentation of a title to a reader under a stated visibility rule.',
  exposure: 'An opportunity for the reader to see an item.',
  profile: 'A summary of a reader’s preferences or recent activity.',
  similarity: 'A numerical comparison where larger values indicate a closer match.',
  vector: 'An ordered list of numbers representing a reader, item or context.',
  feature: 'A measured input to a model, such as the frequency of a tag.',
  candidate: 'An eligible option considered for inclusion on a shelf.',
  baseline: 'The starting estimate or policy used as a reference.',
  residual: 'An observation minus its prediction.',
  gradient: 'The direction of steepest local increase in the objective.',
  confidence: 'Here a weight on training error. It controls the influence of an observation.',
  recall: 'The share of relevant titles found by a system.',
  precision: 'The share of displayed titles judged relevant.',
  logit: 'A real-valued score before conversion to probability.',
  temperature: 'A positive scale controlling how sharply probabilities separate.',
  'logging probability': 'The chance the old policy would choose this action in this context.',
  'standard error': 'A measure of how an estimate varies across repeated samples.',
}
const mark = (s: string) =>
  s.replace(new RegExp('\\b(' + Object.keys(terms).join('|') + ')\\b', 'i'), '[[$1]]')
const num = (n: number) => Number(n.toFixed(5))
const delta = (x: number) => (x > 0 ? '+' + num(x) : String(num(x)))
function compose(l: PicksLesson, index: number): Taught {
  const e = examples[index],
    { i, j, k, xs, ys, metric: m, grid } = e
  const x = name(e.x),
    y = name(e.y),
    row = grid[j],
    a = row[i],
    b = row[k]
  const shift = grid.map((r) => r[i]),
    high = shift.indexOf(Math.max(...shift)),
    low = shift.indexOf(Math.min(...shift))
  const order = [0, 2, 4, 6, 8]
  const sentence = (q: number) => 'With ' + x + ' at ' + xs[i] + ', ' + m + ' is ' + shift[q] + '.'
  const view = (q: number) => plot(e, q, i, j)
  const pick = order.map((q) => ys[q]).join('|')
  const second = [
    () =>
      flip(
        y + ' ' + ys[low] + '=' + sentence(low),
        y + ' ' + ys[high] + '=' + sentence(high),
        view(low),
        view(high),
      ),
    () =>
      walk(order.map((q) => y + ' ' + ys[q] + '=' + sentence(q)).join('|'), (n) => view(order[n])),
    () =>
      choose(
        pick,
        order.map(
          (q) =>
            'Set ' +
            y +
            ' to {}. ' +
            sentence(q) +
            ' Change from baseline is ' +
            delta(shift[q] - a) +
            '.',
        ),
        (n) => view(order[n]),
      ),
  ][l.step % 3]()
  const [left, right] = e.comparison
  const title = l.title
  const alt = grid[high][k] - grid[low][k]
  const diff = shift[high] - shift[low]
  const insight =
    Math.abs(alt - diff) < 0.00001
      ? 'The same change at ' +
        x +
        ' ' +
        xs[k] +
        ' gives an equal shift at the displayed precision. Check whether that pattern continues across the plot.'
      : 'At ' +
        x +
        ' ' +
        xs[k] +
        ', that change gives ' +
        delta(alt) +
        ' instead. The effect of one control depends on where you set the other.'
  const text =
    'At ' +
    x +
    ' ' +
    xs[i] +
    ', moving ' +
    y +
    ' from ' +
    ys[low] +
    ' to ' +
    ys[high] +
    ' changes ' +
    m +
    ' by ' +
    delta(diff) +
    '. ' +
    insight
  const task = 'Set `' + e.x + '` to ' + xs[k] + ' and run again to see the change in ' + m + '.'
  const answers = Array.from(
    new Set(
      [-0.00001, 0, 0.00001].map((offset) =>
        Number((b + offset).toFixed(4))
          .toString()
          .replace('.', '\\.'),
      ),
    ),
  )
  const code = python(e.source, task, e.fix, '/^(?:' + answers.join('|') + ')(?:\\.0+)?$/')
  return {
    before: [
      page(title, mark(l.prompt), frame(index, j, i)),
      page('Trace · ' + title, mark(e.why), {
        touch: 'dial',
        label: x,
        values: xs.map(String),
        start: i,
        say: row.map(
          (v, n) =>
            'At ' +
            x +
            ' {}, ' +
            m +
            ' is ' +
            v +
            '. ' +
            (n
              ? 'One step changed it by ' + delta(v - row[n - 1]) + '.'
              : 'This is the first sample.'),
        ),
        view: (n) => frame(index, j, n),
      }),
    ],
    tries: [
      hands(
        'Run · ' + title,
        'Run the calculation in Python. Edit `' +
          e.x +
          '` to compare ' +
          m +
          ' at a second setting while `' +
          e.y +
          '` stays fixed.',
        code,
        e.probe,
      ),
      hands(
        'Lab · ' + title,
        [
          'In Shelf lab, save a few books and watch what the next shelf learns about your taste.',
          'Compare the tags of books promoted by your saves in Shelf lab. Try a different reader profile.',
          'In Neighbors, change one saved book and watch its influence travel to unseen titles.',
          'In Factor lab, take one gradient step and watch the missing ratings move too.',
          'In Shelf lab, change the candidate pool. Inspect which books the ranker can still reach.',
          'In Shelf lab, adjust the diversity weight. Compare the new order with pure relevance.',
          'In Shelf lab, compare the first four predictions with the hidden reader preferences.',
          'In Explore, replay a sequence of visits with two different exploration policies.',
        ][l.unit] + ' Pin a sample on the map to compare settings.',
        experiment(index),
      ),
    ],
    between: [
      page(
        'Inside · ' + title,
        mark(e.worked),
        compare(
          ':A: ' + left.heading + '=' + left.note,
          ':B: ' + right.heading + '=' + right.note,
          frame(index, left.row, left.column),
          frame(index, right.row, right.column),
        ),
      ),
      page('Vary · ' + title, text, second),
    ],
    after: [
      page(
        'Remember · ' + title,
        mark(e.risk),
        cheat(
          title,
          'Input: ' +
            x +
            ' from ' +
            xs[0] +
            ' to ' +
            xs[8] +
            '|Control: ' +
            y +
            ' from ' +
            ys[0] +
            ' to ' +
            ys[8] +
            '|Readout: ' +
            m +
            '|Last step: `' +
            e.expression +
            '`',
        ),
      ),
    ],
  }
}
export const taught = Object.fromEntries(picksLessons.map((l, i) => [l.id, compose(l, i)]))
