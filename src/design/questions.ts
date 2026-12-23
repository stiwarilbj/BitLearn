import { cards } from './course.ts'
import { fill, match, primer, rank, spot, type Play } from '../play/model.ts'
import type { Card } from './model.ts'

function challenge([, prompt, how, points, question]: Card): Play {
  const rows = points.split('|').map((p) => p.split('='))
  const hint = rows[0].join(' → ')
  const why = how.replaceAll(/\[\[|\]\]/g, '')
  if (question === 'm') return match('Match each label to its role in this design.', points, hint, why)
  if (question === 'r')
    return rank(
      'Put these steps in the order you would explain them.',
      rows.map((p) => p[0]).join('|'),
      ['First', 'Last'],
      hint,
      why,
    )
  const [lead, ...pieces] = question.slice(2).split('|')
  if (question.startsWith('f:'))
    return fill(
      'Complete the interviewer’s calculation.',
      lead,
      pieces.join('|'),
      'Check the units and finish the first calculation before using its result.',
      lead.replaceAll(/[\[\]]/g, ''),
    )
  if (!question.startsWith('s:')) throw new Error(prompt)
  return spot(
    lead,
    pieces.map((p) => p.replace(/^!/, '')).join('|'),
    pieces.map((p, i) => (p.startsWith('!') ? i : '')).join(''),
    2,
    hint,
    why,
  )
}
export const designQuestions: Record<number, Play> = Object.fromEntries(
  cards.map((c, i) => [
    817 + i,
    primer(
      c[1] + ' Think through the evidence you would need to defend your answer to the interviewer.',
      challenge(c),
    ),
  ]),
)
