import { page, hands, cheat, compare, choose, flip, walk, type Taught } from '../read/model.ts'
import { python } from '../run/model.ts'
import { visionLessons, type VisionLesson } from './course.ts'
import { examples, experiment, frame, plot, name } from './experiments.ts'

export const terms: Record<string, string> = {
  pixel: 'One sampled position in an image. It can hold several channel values.',
  exposure: 'The light collected during a capture. Time and aperture both affect it.',
  sensor: 'The array that measures incident light and produces electrical signals.',
  threshold: 'A cutoff used to separate responses into groups.',
  kernel: 'A small array of weights applied to a neighborhood of samples.',
  gradient: 'A vector pointing in the direction of fastest increase, here often a change in brightness.',
  mask: 'An array recording membership or a weight at each location.',
  disparity: 'The position difference between corresponding projections in two images.',
  centroid: 'The average location, optionally weighted by mass or intensity.',
  stride: 'The distance between consecutive applications of a sliding window.',
  variance: 'The average squared distance from the mean.',
  logit: 'A raw score before a sigmoid or softmax.',
  precision: 'The share of positive predictions that are correct.',
  recall: 'The share of actual positives found.',
  homography: 'A projective transformation that maps points on one plane to another.',
}
const mark = (s: string) =>
  s.replace(new RegExp('\\b(' + Object.keys(terms).join('|') + ')\\b', 'i'), '[[$1]]')
const num = (n: number) => Number(n.toFixed(5))
const delta = (x: number) => (x > 0 ? '+' + num(x) : String(num(x)))
function compose(l: VisionLesson, index: number): Taught {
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
    ' while comparing these two samples from nine settings. ' +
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
            (n ? 'One step changed it by ' + delta(v - row[n - 1]) + '.' : 'This is the first sample.'),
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
        'Pin a measurement, then change either setting. The dashed line keeps the pinned ' +
          y +
          ' for comparison. ' +
          [
            'Try the split preview in Image lab.',
            'Edit a kernel in Image lab to see the neighborhood weights at work.',
            'Compare Erode and Dilate on the same mask in Image lab.',
            'Change the focal length in Stereo rig.',
            'Compare the two pixel values in Image lab.',
            'Take the same idea into Stereo rig and adjust the match error.',
            'Try moving a proposal in Box lab.',
            'Build a custom kernel in Image lab.',
            'Drag the proposals in Box lab.',
            'Use Box lab to check what counts as a duplicate.',
          ][l.unit],
        experiment(index),
      ),
    ],
    between: [
      page(
        'Inside · ' + title,
        how,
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
          frame(index, j, i),
          frame(index, j, k),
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
export const taught = Object.fromEntries(visionLessons.map((l, i) => [l.id, compose(l, i)]))
