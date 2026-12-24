import { createContext, use, useState } from 'react'
import { Check, Target, WandSparkles } from 'lucide-react'
import { Bench } from '../agents/Bench'
import { passes as agentPasses } from '../agents/missions'
import type { Lesson } from '../course'
import { isAgent, isDatabase, isInterview, isSystem, isVisual } from '../courses'
import { DatabaseBench } from '../db/Bench'
import { passes as databasePasses } from '../db/missions'
import { InterviewTask } from '../dsa/Board'
import { VisualDemo } from '../llm/Visual'
import { ModelView } from '../Plot'
import { SystemExperiment } from '../Systems'
import type { Touch } from './model'
import { Inline } from './Text'

// The lesson whose model a page wants to show
export const OwnLab = createContext<Lesson | null>(null)

// The model that belongs to a lesson. It has something to aim for, but nothing is graded, and
// "Show me" sets it up for readers who’d rather watch.
export function LabPart({ a }: { a: Extract<Touch, { touch: 'lab' }> }) {
  const lesson = use(OwnLab)!
  const { id } = lesson
  const [, code, solution, reason] = lesson.task!
  const [value, set] = useState('')
  const [won, win] = useState(false)
  const change = (next: string) => {
    set(next)
    if (
      isDatabase(lesson)
        ? databasePasses(id - 945, next)
        : isAgent(lesson)
          ? agentPasses(id - 881, next)
          : next === solution
    )
      win(true)
  }
  return (
    <div className="lab">
      {isDatabase(lesson) ? (
        <DatabaseBench index={id - 945} answer={value} change={change} />
      ) : isAgent(lesson) ? (
        <Bench index={id - 881} answer={value} change={change} />
      ) : isVisual(lesson) ? (
        <VisualDemo d={lesson.demo} answer={value} choose={change} />
      ) : isInterview(lesson) ? (
        <InterviewTask action={lesson.action!} value={value} choose={change} />
      ) : isSystem(lesson) ? (
        <SystemExperiment id={id} d={lesson.drill!} value={value} choose={change} />
      ) : (
        <ModelView
          code={code}
          value={value ? Number(value) : undefined}
          onChange={(n) => change(String(n))}
        />
      )}
      <div className={won ? 'sim-goal done' : 'sim-goal'} role={won ? 'status' : undefined}>
        {won ? <Check /> : <Target />}
        <div>
          <p>
            <b>Try this: </b>
            <Inline text={a.goal} />
          </p>
          {won && (
            <p>
              <Inline text={a.done || reason} />
            </p>
          )}
        </div>
        {!won && (
          <button onClick={() => change(solution)}>
            <WandSparkles />
            Show me
          </button>
        )}
      </div>
    </div>
  )
}
