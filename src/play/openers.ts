import { agentQuestions } from '../agents/questions.ts'
import { databaseQuestions } from '../db/questions.ts'
import { designQuestions } from '../design/questions.ts'
import { architecture } from './architecture.ts'
import { concepts } from './concepts.ts'
import { dsa } from './dsa.ts'
import { machine } from './machine.ts'
import type { Play } from './model.ts'
import { operating } from './operating.ts'
import { systems } from './systems.ts'

// New first questions for every course except Large Language Models, keyed by lesson ID.
export const openers: Record<number, Play> = {
  ...machine,
  ...systems,
  ...dsa,
  ...operating,
  ...architecture,
  ...concepts,
  ...designQuestions,
  ...agentQuestions,
  ...databaseQuestions,
}
