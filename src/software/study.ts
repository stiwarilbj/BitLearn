import {
  walk,
  parts,
  chips,
  cheat,
  code,
  compare,
  dial,
  flip,
  hands,
  page,
  sim,
  table,
  type Taught,
} from '../read/model.ts'
import { python } from '../run/model.ts'
import { outline, type SoftwareLesson } from './course.ts'
import { labFor, evaluate, start, type Lab, type Roles } from './models.ts'
export type Study = {
  concept: string
  flow: Roles
  example: Roles
  probe: string
  rule: string
  risk: string
  question: string
  code: string
  fix: string
  task: string
  expected: string
  roles: Roles
  lab: Lab
}

const lenses: Record<Lab, [string, string, string, string]> = {
  saPath: [
    'Work in series',
    'Pay for every step in turn.',
    'Fork and join',
    'Wait only for the slower independent branch, then finish.',
  ],
  saCosts: [
    'Pay as you go',
    'Change little now and accept recurring work.',
    'Invest early',
    'Accept setup costs to reduce repeating work.',
  ],
  saRipple: [
    'Leaky detail',
    'Each user must understand the underlying change.',
    'Stable boundary',
    'Translate a private change once at a public entry point.',
  ],
  saMatrix: [
    'One version',
    'Every consumer must move when the writer changes.',
    'Mixed fleet',
    'Keep a reader that understands both formats during rollout.',
  ],
  saLedger: [
    'Arrival order',
    'A duplicate can apply the same change twice.',
    'Ordered effects',
    'Remember identities and hold premature work.',
  ],
  saQueue: [
    'Short buffer',
    'Least waiting space, but overflow turns into refusals.',
    'Extra capacity',
    'Spend on workers that can drain the next burst.',
  ],
  saReserve: [
    'Shared pool',
    'The first workload can occupy every slot.',
    'Protected lane',
    'Some slots can sit idle when priority demand is low.',
  ],
  saCanary: [
    'Global view',
    'A small trial gets diluted by the stable population.',
    'Trial view',
    'Failures in a new group show up separately.',
  ],
  saAccess: [
    'Broad role',
    'One grant can reach unrelated records.',
    'Scoped role',
    'Check ownership and scope at the point of use.',
  ],
  saTests: [
    'Full rehearsal',
    'One costly run exercises every named risk.',
    'Focused checks',
    'Combine narrower checks and look for gaps.',
  ],
}
const firstSentence = (s: string) => s.split(/(?<=\.) /)[0]
export function experiment(s: Study, variant: number) {
  const m = labFor(s.lab),
    set = { names: s.roles, variant }
  const goal = m.target(variant)
  const { value, cost } = evaluate(m, set, goal)
  const larger = s.lab === 'saCosts' || s.lab === 'saCanary'
  const fixed = m.controls[0][1] > 1
  const aims: Record<Lab, string> = {
    saPath: 'Finish within ' + value + ' ms using at most one extra lane.',
    saCosts: 'Save at least ' + value + ' units with an initial investment of at most ' + cost + '.',
    saRipple: 'Keep the patch to ' + value + ' edits or fewer using at most ' + cost + ' boundaries.',
    saMatrix: 'Keep all sixteen routes working through the upgrade.',
    saLedger: 'Rebuild the exact history. Hold at most one early event at a time.',
    saQueue: 'Drain the burst by turn eight without rejecting any jobs.',
    saReserve: 'Serve every urgent job and leave no slots idle.',
    saCanary: 'Trigger the alarm before exposing more than ' + cost + ' attempts.',
    saAccess: 'Give everyone the rights they need without a single extra grant.',
    saTests: 'Cover all three risks in ' + cost + ' minutes or less.',
  }
  const task =
    (fixed ? 'Set ' + m.controls[0][0].toLowerCase() + ' to ' + goal[0] + '. ' : '') + aims[s.lab]
  return sim(
    s.lab,
    set,
    task,
    (fixed ? 'input=' + goal[0] + ' ' : '') +
      'value' +
      (larger ? '>=' : '<=') +
      value +
      ' cost<=' +
      cost,
  )
}

export function compose(l: SoftwareLesson, s: Study): Taught {
  const { concept, lab, roles, flow, question, rule, risk, task, fix, expected } = s
  const { unit, step, id } = l
  const { project, term, definition } = outline[unit]
  const m = labFor(lab),
    set = { names: roles, variant: id },
    base = start(m, id)
  const [left, whyLeft, right, whyRight] = lenses[lab]
  const [from, to] = fix.split(' ~> ')
  const hot = s.code.split('\n').findIndex((line) => line.includes(from))
  const lines = s.code.split('\n')
  const cue =
    lines[hot].length + task.length < 62
      ? '  # Try: ' + task[0].toLowerCase() + task.slice(1)
      : '  # Change here'
  lines[hot] += cue
  const stops = flow.map((name, i) => name + '=' + s.example[i]).join('|')
  const encounter =
    step % 3 === 0
      ? walk(stops, (i) => chips(flow.join('|'), [i]))
      : step % 3 === 1
        ? flip(
            'Starting point=' + s.example[0] + ' ' + s.example[1],
            'One change=' + s.example[2],
            code(s.code, [hot], 'Original path'),
            code(
              s.code.replace(from, () => to),
              [hot],
              flow[2],
            ),
          )
        : parts(unit % 2 ? 'stack' : 'row', stops)
  const trial = (n: number) => evaluate(m, set, base.with(0, n))
  const [label, max, initial, min = 0] = m.controls[0]
  const knob = dial(
    label,
    [min, max, base[0] ?? initial],
    (n) => {
      const res = trial(n)
      return (
        label +
        ' at {}. ' +
        m.metric +
        ' = ' +
        res.value +
        '. ' +
        m.expense +
        ' = ' +
        res.cost +
        '. ' +
        res.why
      )
    },
    (n) => {
      const r = trial(n)
      return table(
        'Measure,Starting,Now/' +
          m.metric +
          ',' +
          trial(base[0]).value +
          ',' +
          r.value +
          '/' +
          m.expense +
          ',' +
          trial(base[0]).cost +
          ',' +
          r.cost,
      )
    },
  )
  const [a, b, c] = roles
  const intro: Record<Lab, string> = {
    saPath:
      'For a timing rehearsal, suppose ' +
      a +
      ' and ' +
      b +
      ' can start independently. ' +
      c +
      ' needs both results.',
    saRipple:
      'Model a change in ' +
      a +
      '. Follow the cost through ' +
      b +
      ' to ' +
      c +
      ' in a small dependency tree.',
    saQueue:
      'Replay a burst through ' +
      a +
      ', ' +
      b +
      ' and ' +
      c +
      '. Watch how much work leaves the queue successfully.',
    saMatrix:
      'Treat ' +
      a +
      ' as the source and ' +
      b +
      ' and ' +
      c +
      ' as readers of its records during an upgrade.',
    saLedger:
      'Track one ordered history across ' +
      a +
      ', ' +
      b +
      ' and ' +
      c +
      '. The numbers stand for consecutive changes to that history.',
    saReserve:
      'Give ' +
      a +
      ' first access to a finite pool. Protect ' +
      b +
      ' from the burst, then inspect the spare capacity.',
    saCosts:
      'Compare the recurring cost of ' +
      a +
      ' with the up-front cost of ' +
      b +
      '. The lines cross when the savings cover the setup cost.',
    saCanary:
      'Take ' +
      a +
      ' as the reference and ' +
      b +
      ' as a new trial. Look for differences that the population average hides.',
    saAccess:
      'Use ' +
      a +
      ', ' +
      b +
      ' and ' +
      c +
      ' as three sample actors. Give them progressively wider duties within a single organization.',
    saTests:
      'Plan a rehearsal for ' +
      a +
      ', ' +
      b +
      ' and ' +
      c +
      '. Track which risks each check would actually expose.',
  }
  const title = (prefix: string) => prefix + ' · ' + concept
  const review = l.last ? 'Bring this decision into the unit interview. ' : ''
  return {
    before: [
      page(concept, l.prompt, { art: 'journey', unit, flow, kind: Object.keys(lenses).indexOf(lab) }),
      page(title('Decision'), rule + '\n\n' + question, encounter),
    ],
    tries: [
      hands(
        title('In Python'),
        s.example[0] +
          ' ' +
          task +
          '. Edit the highlighted line, run the program and compare the output.',
        python(
          lines.join('\n'),
          task + '. Aim for `' + expected + '`.',
          fix,
          '/^' + expected.replace(/[.*+?^$(){}[\]\\]/g, '\\$&') + '$/',
        ),
      ),
      hands(
        title('Workbench'),
        m.about + ' Pin a run with Compare and watch what changes as you adjust the controls.',
        experiment(s, id),
      ),
    ],
    between: [
      page(
        title('Tradeoff'),
        risk + '\n\n' + intro[lab],
        compare(left + '=' + whyLeft, right + '=' + whyRight),
      ),
      page(title('Sensitivity'), s.probe + '\n\n' + m.limit, knob),
    ],
    after: [
      page(
        title('Field notes'),
        review + s.example[2] + '\n\n' + '**Unit reference** · [[' + term + ']]\n\n' + definition,
        cheat(
          project,
          'Decision: ' +
            firstSentence(rule) +
            '|Risk: ' +
            firstSentence(risk) +
            '|Rehearse: ' +
            task +
            '.|Watch: ' +
            m.metric +
            ' and ' +
            m.expense.toLowerCase() +
            '.',
        ),
      ),
    ],
  }
}
