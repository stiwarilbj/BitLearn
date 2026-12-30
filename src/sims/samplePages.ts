import { page, hands, cheat, compare, choose, flip, walk, type Taught } from '../read/model.ts'
import { python } from '../run/model.ts'
import { plot, name, type samples } from './samples.ts'
import type { Lesson } from '../course.ts'

export function samplePages(
  lessons: Lesson[],
  { examples, frame, experiment }: ReturnType<typeof samples>,
  terms: Record<string, string>,
  notes: string[][],
  introductions?: string[],
) {
  const mark = (s: string) =>
    s.replace(new RegExp('\\b(' + Object.keys(terms).join('|') + ')\\b', 'i'), '[[$1]]')

  function compose(l: Lesson, index: number): Taught {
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
        flip(
          y + ' ' + ys[0] + '=' + sentence(0),
          y + ' ' + ys[8] + '=' + sentence(8),
          view(0),
          view(8),
        ),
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
          introductions?.[index] ??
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
  return Object.fromEntries(lessons.map((l, i) => [l.id, compose(l, i)]))
}
