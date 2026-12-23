import { sim } from '../../read/model.ts'
import { replay } from '../experiments.ts'
import { scenes } from './scenes.ts'
import { tries } from '../hands/index.ts'
import { cards, designLessons } from '../course.ts'
import { rounds } from '../cases.ts'
import { compute, experiment, fmt, setting, meter, increasing, type Card } from '../model.ts'
import { choose, lesson, page, parts, walk, versus, withHands, type Touch } from '../../read/model.ts'
export { terms } from './terms.ts'
function explain([title, prompt, how, points, challenge, m, basis, trade, follow]: Card, i: number) {
  const l = designLessons[i],
    r = rounds[l.unit]
  const pairs = points.split('|').map((s) => s.split('='))
  const [gain, cost] = trade.split('|')
  const [rule, , , , control, measure] = m
  const labels = pairs.map((p) => p[0])
  const [first, ...rest] = how.split(/(?<=\.) /)
  const x = m[1] === 5 ? 3 : rule === 'power' ? 4 : 5
  const worked = `At a setting of **${setting(m, 2)}**, the estimate is **${fmt(compute(m, 2))} ${measure}**. Move to **${setting(m, x)}** and it becomes **${fmt(compute(m, x))} ${measure}**.`
  const effect = {
    miss: 'Subtract the share that skips this stage before sizing the remaining work.',
    times: 'Hold the cost of one unit fixed and see how the total scales.',
    per: 'Whole-number division drops the remainder, so the program adds one when anything is left over. That last bit of work still needs a slot.',
    queue: 'Once the queue drains, extra workers cannot remove any more jobs.',
    plus: 'Separate the fixed part of the estimate from the cost of each additional step.',
    power:
      'A single extra step multiplies the whole result, which makes small changes surprisingly expensive.',
  }[rule]
  const group = i % 8
  const nonRank = cards.slice(i - group, i).filter((c) => c[4] !== 'r').length % 3
  const interactive: Touch =
    challenge === 'r'
      ? walk(points)
      : nonRank === 0
        ? parts('row', points)
        : nonRank === 1
          ? walk(points)
          : choose(
              labels.join('|'),
              pairs.map(([, meaning]) => '{} · ' + meaning + '.'),
            )
  const route = `${r.name} · ${group + 1}`
  const stem = title.replace('Challenge · ', '')
  const firstPage = page(title, `${scenes[l.unit][group]}\n\n**${prompt}** ${first}`, {
    design: 'path',
    unit: l.unit,
    labels,
    details: pairs.map((p) => p[1]),
    route,
    ordered: challenge === 'r' || i === 0,
  })
  const howPage = page('Inside · ' + stem, how.replace(/\. /, '.\n\n'), interactive)
  if (group === 7) howPage.act = sim('incident', { unit: l.unit }, replay(l.unit, []).goal, 'resolved=1')
  else howPage.show = { design: 'trace', unit: l.unit }
  const numbers = page('Estimate · ' + stem, `${basis}\n\n${worked}`, meter(m, 2, false))
  const code = page(
    'Try it · ' + stem,
    `${effect} Change **${control.toLowerCase()}** in the first line to test another estimate for ${r.name}. ${rule === 'miss' ? 'Enter a percentage from 0 to 100.' : 'Use a positive whole number.'}`,
    experiment(m, r.name),
  )
  const defense = page(
    'Defend · ' + stem,
    follow.replace('? ', '?\n\n'),
    versus('What you gain:' + gain, 'Watch for:' + cost),
  )
  const proof = rest.join(' ') || first
  return lesson(
    [firstPage, howPage],
    [numbers, code],
    [defense],
    [
      `${prompt} Think through the evidence you would need to defend your answer to the interviewer.`,
      basis + ' Use the model to test the boundary.',
    ],
    [
      proof,
      `As ${control.toLowerCase()} increases, the estimate for ${measure} ${increasing(m) ? 'rises' : 'falls or stays level'}.`,
    ],
  )
}
export const taught = withHands(Object.fromEntries(cards.map((c, i) => [817 + i, explain(c, i)])), tries)
