import { cards } from './cards.ts'
import { primer, type Play } from '../play/model.ts'
import { challenge } from '../play/cases.ts'
export const databaseQuestions: Record<number, Play> = Object.fromEntries(
  cards.map((c, i) => [945 + i, primer(c[1], challenge(c))]),
)
