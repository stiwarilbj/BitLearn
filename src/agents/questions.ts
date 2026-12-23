import { cards } from './course.ts'
import { primer, type Play } from '../play/model.ts'
import { challenge } from '../play/cases.ts'
export const agentQuestions: Record<number, Play> = Object.fromEntries(
  cards.map((c, i) => [881 + i, primer(c[1], challenge(c))]),
)
