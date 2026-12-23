import type { Lesson } from '../course.ts'
import { missions } from './missions.ts'
import { dispatch } from './pages/dispatch.ts'
import { tools } from './pages/tools.ts'
import { plans } from './pages/plans.ts'
import { memory } from './pages/memory.ts'
import { approval } from './pages/approval.ts'
import { recovery } from './pages/recovery.ts'
import { teams } from './pages/teams.ts'
import { evals } from './pages/evals.ts'
export const cards = [dispatch, tools, plans, memory, approval, recovery, teams, evals].flat()
export const agentUnits = [
  'Inside the Agent Loop',
  'Tools, Schemas and MCP',
  'Planning and Scheduling',
  'Context, Retrieval and Memory',
  'Authority and Human Review',
  'Retries and Durable Execution',
  'Multi-Agent Coordination',
  'Evaluation and Rollout',
]
export const agentLinks = [[1, 2, 3], [2, 4], [5, 6], [6, 7], [5, 7], [7], [7], []]
export const keys = [
  'dispatch',
  'contract',
  'planner',
  'pack',
  'approval',
  'retry',
  'council',
  'evaluator',
] as const
export type AgentLesson = Lesson & { agent: true }
export const agentLessons: AgentLesson[] = cards.map(
  ([title, prompt, why, display, , comparison], i) => {
    const [, goal, , example] = missions[i]
    return {
      id: 881 + i,
      unit: Math.floor(i / 8),
      agent: true,
      title,
      prompt,
      why,
      display,
      choices: comparison.split('|'),
      hint: display.split('|')[0].replace('=', ' → '),
      minutes: i % 8 === 7 ? 10 : 6,
      task: [goal, 'agents', example, why],
    }
  },
)
