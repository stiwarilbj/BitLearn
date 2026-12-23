import { cards, keys } from '../course.ts'
import { tries } from '../hands/index.ts'
import { missions, run } from '../missions.ts'
import { engines } from '../engines.ts'
import { snippets } from './code.ts'
import { python } from '../../run/model.ts'
import { page, lesson, sim, walk, parts, choose, versus, words, withHands } from '../../read/model.ts'
export const terms: Record<string, string> = {
  agent: 'A system that chooses actions in response to observations while pursuing a goal.',
  policy: 'The rule or model that selects an action from the current state.',
  'stopping condition': 'A test that determines when a run should end.',
  'json schema': 'A machine readable description of the structure and constraints of a JSON value.',
  'model context protocol':
    'An open protocol for connecting AI applications with tools and contextual information.',
  'critical path': 'A chain of dependencies whose total duration limits the earliest finish.',
  'fan out': 'Start multiple independent jobs from one request.',
  'working context': 'The input visible to the model in a particular call.',
  provenance: 'The source and transformation history of a record.',
  'least privilege': 'Giving a component only the permissions needed for its task.',
  'idempotency key':
    'A stable identifier the service uses to recognize retries of one intended operation.',
  jitter: 'A random variation in waiting time that spreads simultaneous retries.',
  'distribution shift': 'A change in the examples or relationships a system encounters.',
  precision: 'The share of automatic closures that were correct.',
  recall: 'The share of eligible tickets that were closed automatically.',
  trace: 'An ordered record of events from one run, including actions, observations and outcomes.',
}
const mark = (s: string) =>
  s.replace(new RegExp('\\b(' + Object.keys(terms).join('|') + ')\\b', 'i'), '[[$&]]')
export const taught = withHands(
  Object.fromEntries(
    cards.map(([title, brief, how, points, exercise, comparison, defense], i) => {
      const unit = Math.floor(i / 8),
        engine = engines[unit],
        stem = title.replace('Challenge · ', '')
      const pairs = points.split('|').map((x) => x.split('='))
      const [gain, risk] = comparison.split('|')
      const detail =
        exercise === 'r'
          ? walk(points)
          : i % 3 === 0
            ? parts('row', points)
            : i % 3 === 1
              ? walk(points)
              : choose(
                  pairs.map((p) => p[0]).join('|'),
                  pairs.map((p) => '{} · ' + p[1] + '.'),
                )
      const [intro, code, , ...task] = snippets[Math.floor(i / 2)]
      const probe = 64 + Math.floor(i / 2)
      const trial =
        i % 2
          ? page(
              'Try · ' + stem,
              engine.about +
                '\n\nChange one input at a time. Watch how the result moves before you try the next case.',
              sim(keys[unit], { index: probe }, missions[probe][1], 'resolved=1'),
            )
          : page('Python · ' + stem, intro, python(code, ...task))
      const [question, answer] = defense.split('? ')
      const [first, ...extra] = how.split(/(?<=\.) /)
      return [
        881 + i,
        lesson(
          [
            page(title, brief + (words(brief) < 25 ? '\n\n' + first : ''), { agent: 'flow', index: i }),
            page('Inside · ' + stem, mark(how).replace('. ', '.\n\n'), detail),
          ],
          [
            page('Trace · ' + stem, engine.about + '\n\n' + run(i, '').note, {
              agent: 'snapshot',
              index: i,
            }),
            trial,
          ],
          [
            page(
              'Interview · ' + stem,
              '**' + question + '?**\n\n' + answer,
              versus('Benefit:' + gain, 'Tradeoff:' + risk),
            ),
          ],
          [brief, engine.about],
          [extra.join(' '), answer],
        ),
      ]
    }),
  ),
  tries,
)
