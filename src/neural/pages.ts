import { probes } from './probes.ts'
import { pictures } from './pictures.ts'
import { page, hands, cheat, compare, choose, flip, walk, machine, type Taught } from '../read/model.ts'
import { python } from '../run/model.ts'
import { neuralLessons, type NeuralLesson } from './course.ts'
import { examples, experiment, plot, name } from './experiments.ts'

export const terms: Record<string, string> = {
  neuron:
    'A computational unit that combines inputs with weights, adds a bias and applies an activation function.',
  weight: 'An adjustable coefficient controlling the contribution of one connection.',
  bias: 'An additive parameter that shifts a response without changing its incoming weights.',
  logit: 'An unnormalized score used to compute a probability.',
  gradient: 'The vector of partial derivatives of an objective with respect to its parameters.',
  epoch: 'One pass through a training dataset.',
  batch: 'A group of examples processed together.',
  variance: 'The average squared deviation from the mean of a distribution.',
  stride: 'How far a sliding operation moves from one position to the next.',
  embedding: 'A learned vector used to represent an item such as a token.',
  softmax: 'A transformation that divides each exponential score by the sum of all exponential scores.',
  recall: 'The fraction of actual positives the detector finds.',
  precision: 'The fraction of positive predictions that are correct.',
  sigmoid: 'A smooth S-shaped function that maps real numbers into the interval between zero and one.',
  activation: 'A feature value passed on by a unit after its transformation.',
}
const mark = (s: string) =>
  s.replace(new RegExp('\\b(' + Object.keys(terms).join('|') + ')\\b', 'i'), '[[$1]]')
const num = (n: number) => Number(n.toFixed(5))
const delta = (x: number) => (x > 0 ? '+' + num(x) : String(num(x)))
const labNotes = [
  'In Network, disconnect a signal. Watch which corners change sides.',
  'In Network, train XOR without hidden layers. Add one layer, reset and train again.',
  'In Network, widen a hidden layer. Count the new wires entering the output.',
  'In Network, compare the loss after one update with the number of corners classified correctly.',
  'In Network, choose a link. Check its predicted next weight against one training step.',
  'In Network, train from the same start at two learning rates. Compare the loss histories.',
  'In Network, stack three hidden layers and inspect a gradient near the input.',
  'In Network, disconnect one trained weight. Compare predictions at the corners and between them.',
  'Open Image filter and change one pixel. Find every output window that touches it.',
  'Use Image filter to follow a boundary across the output. Switch between horizontal and vertical edges.',
  'Open Attention and move the visible prefix back one word. Inspect which signals disappear.',
  'In Attention, raise the last score with the causal mask on, then remove the mask.',
  'Pin one observation. Look for different inputs that produce nearly the same output.',
  'Pin a baseline and explore its neighbors. Find a change that moves the metric most.',
  'Pin a candidate setting. Compare nearby alternatives before committing to a resource budget.',
]
function compose(l: NeuralLesson, index: number): Taught {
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
  const overview = machine(x + ' ' + xs[i] + '|' + y + ' ' + ys[j], m, String(a))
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
    () => walk(order.map((q) => y + ' ' + ys[q] + '=' + sentence(q)).join('|'), (n) => view(order[n])),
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
  const step = xs[k] - xs[i]
  const lo = Math.min(...row),
    hi = Math.max(...row)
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
  const how =
    'Hold ' +
    y +
    ' at ' +
    ys[j] +
    ' and follow the dots. ' +
    (lo === hi
      ? 'These samples all agree. Try a smaller step in the editor to check what happens between them.'
      : 'The lowest sampled ' +
        m +
        ' is ' +
        lo +
        ' at ' +
        x +
        ' ' +
        xs[row.indexOf(lo)] +
        '. The highest is ' +
        hi +
        ' at ' +
        xs[row.indexOf(hi)] +
        '.')
  return {
    before: [
      page(title, mark(l.prompt), pictures[index] ?? (l.step % 2 ? plot(e, j, i) : overview)),
      page('Trace · ' + title, how, {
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
            (n ? 'One step changed it by ' + delta(v - row[n - 1]) + '.' : 'This is the first sample.'),
        ),
        view: (n) => plot(e, j, n),
      }),
    ],
    tries: [
      hands(
        'Run · ' + title,
        'Recreate the highlighted point in Python. Edit `' +
          e.x +
          '` to compare ' +
          m +
          ' at a second setting while `' +
          e.y +
          '` stays fixed.',
        code,
        probes[index],
      ),
      hands(
        'Lab · ' + title,
        'Move across for ' + x + ' and up for ' + y + '. ' + labNotes[l.unit],
        experiment(index),
      ),
    ],
    between: [
      page(
        'Inside · ' + title,
        mark(e.why),
        compare(
          ':A: ' + x + ' ' + xs[i] + '=' + m + ' starts at ' + a + '.',
          ':B: ' +
            x +
            ' ' +
            xs[k] +
            '=' +
            m +
            ' changes by ' +
            delta(b - a) +
            ' over ' +
            delta(step) +
            ' input units.',
          plot(e, j, i),
          plot(e, j, k),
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
export const taught = Object.fromEntries(neuralLessons.map((l, i) => [l.id, compose(l, i)]))
