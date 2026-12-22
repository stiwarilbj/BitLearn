import { VisualDemo, LabLink } from './llm/Visual'
import { advice, showKey } from './llm/model'
import { useState, useEffect, useRef } from 'react'
import { Bookmark, CheckCircle2, Lightbulb, X, ArrowRight } from 'lucide-react'
import type { Lesson } from './course'
import type { Attempt } from './progress'
import { ModelView } from './Plot'
import { scenario, coaching } from './experiments'
import { ThemeSwitch } from './Theme'
import { Tutor } from './Tutor'
import { Example } from './Example'
import { BoardView, InterviewTask, Explore } from './dsa/Board'
import { guide, solutionText } from './dsa/model'
import { OSLink } from './os/Art'
import { ConceptLink, Followup } from './concepts/Art'
import { ArchLink } from './arch/Art'
import {
  isVisual,
  isArchitecture,
  isConcept,
  isOperating,
  isLanguage,
  isInterview,
  isLast,
  isSystem,
} from './courses'
import { RelatedLab } from './SystemLabs'
import { Trace, SystemExperiment } from './Systems'
import { coach, describe } from './drills'
export function Player({
  lesson,
  w,
  save,
  exit,
  advance,
  starred,
  star,
  practice,
}: {
  lesson: Lesson
  w: Attempt
  save: (p: Partial<Attempt>) => void
  exit: () => void
  advance: () => void
  starred: boolean
  star: () => void
  practice: boolean
}) {
  const { id, prompt, title, task, choices, why, hint } = lesson
  const [status, say] = useState<'idle' | 'hint' | 'retry' | 'explain'>('idle')
  const second = w.step === 1
  const visual = isVisual(lesson)
  const interview = isInterview(lesson)
  const system = isSystem(lesson)
  const lab = second && !task[1].includes('|')
  const pos = id === 1 ? 0 : (id * 7 + Math.floor(id / 3)) % choices.length
  const options = second
    ? task[1].split('|')
    : [...choices.slice(choices.length - pos), ...choices.slice(0, choices.length - pos)]
  const correct = second ? task[2] : String(pos)
  const ok = !!w.passed
  const result = second ? task[3] : why
  const answer = w.answer ?? ''
  const feedback = second
    ? lab
      ? answer === correct
        ? 'This setting meets the goal. Check your answer to see why.'
        : visual
          ? advice(lesson.demo, answer)
          : interview
            ? guide(lesson.action, answer)
            : system
              ? coach(lesson.drill, answer)
              : coaching(task[1], Number(answer || scenario(task[1]).seed))
      : status === 'retry'
        ? [...answer].some((n) => !correct.includes(n))
          ? 'At least one selected answer does not fit. Test each selection against the question.'
          : 'Your selections fit so far. Look for another answer that also works.'
        : 'There are ' +
          correct.length +
          ' correct choices. Try applying the rule from the first example to each one.'
    : hint
  const choose = (val: string) => {
    if (ok) return
    say('idle')
    save({ answer: val })
  }
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id, second])
  const notice = useRef<HTMLElement>(null)
  useEffect(() => {
    notice.current?.scrollIntoView({ block: 'nearest' })
  }, [status, ok])
  function submit() {
    if (ok) {
      if (second) {
        advance()
        return
      }
      save({ step: 1, passed: false, answer: undefined })
      say('idle')
      return
    }
    if (answer !== correct) {
      save({ help: true })
      say('retry')
      return
    }
    const now = Date.now()
    save(
      second
        ? { passed: true, finished: now, interval: w.help ? 1 : Math.min(30, (w.interval ?? 1) * 3) }
        : { passed: true },
    )
    say('idle')
  }
  const showHelp = () => {
    save({ help: true })
    say(status === 'hint' || status === 'retry' ? 'explain' : 'hint')
  }
  return (
    <main className="player">
      <div className="runner">
        <button aria-label="Exit lesson" onClick={exit}>
          <X />
        </button>
        <progress aria-label="Lesson progress" value={ok && second ? 3 : second ? 2 : 1} max="3" />
        <button
          onClick={star}
          aria-label={starred ? 'Remove bookmark' : 'Bookmark lesson'}
          aria-pressed={starred}
        >
          <Bookmark fill={starred ? '#ffce32' : 'none'} />
        </button>
        <ThemeSwitch />
      </div>
      <div
        className={
          visual
            ? 'question dsquestion lm-question'
            : system || interview
              ? 'question dsquestion'
              : 'question'
        }
      >
        <h1>{title}</h1>
        <p>{second ? task[0] : prompt}</p>
        {!second &&
          (visual ? (
            <VisualDemo d={lesson.demo} key="explore" />
          ) : interview ? (
            <BoardView board={lesson.board} />
          ) : system ? (
            <Trace lesson={lesson} />
          ) : (
            <Example lesson={lesson} selected={options[Number(w.answer)]} />
          ))}
        {second && visual ? (
          <VisualDemo key="apply" d={lesson.demo} choose={choose} answer={answer} locked={ok} />
        ) : second && interview ? (
          <InterviewTask action={lesson.action} value={answer} locked={ok} choose={choose} />
        ) : second && system ? (
          <SystemExperiment id={id} d={lesson.drill} value={answer} locked={ok} choose={choose} />
        ) : lab ? (
          <ModelView
            code={task[1]}
            locked={ok}
            value={w.answer !== undefined ? Number(answer) : undefined}
            onChange={(v) => choose(String(v))}
          />
        ) : (
          <>
            {second && id === 44 && <Example lesson={lesson} />}
            {second && id !== 44 && (
              <details className="recap">
                <summary>Review the example</summary>
                <p>{prompt}</p>
                <Example lesson={lesson} />
                <p>{why}</p>
              </details>
            )}
            {second && <p className="small">Select all that apply.</p>}
            <div className={'choices ' + (second ? 'multi' : '')}>
              {options.map((o, i) => {
                const picked = second ? answer.includes(String(i)) : answer === String(i)
                return (
                  <button
                    key={o}
                    className={(picked ? 'picked ' : '') + (ok && picked ? 'pass' : '')}
                    disabled={ok}
                    aria-pressed={picked}
                    onClick={() =>
                      choose(
                        second
                          ? picked
                            ? answer.replace(String(i), '')
                            : [...answer, String(i)].sort().join('')
                          : String(i),
                      )
                    }
                  >
                    {second && <span className="tick">{picked && '✓'}</span>}
                    {o}
                  </button>
                )
              })}
            </div>
          </>
        )}
        {(ok || status !== 'idle') && (
          <aside ref={notice} className={'feedback ' + (ok ? 'good' : '')} role="status">
            <strong>
              {ok ? (
                <>
                  <CheckCircle2 size={22} />
                  {second ? 'Lesson complete' : 'That’s right'}
                </>
              ) : status === 'retry' ? (
                'Try again'
              ) : status === 'hint' ? (
                'A hint'
              ) : (
                'How it works'
              )}
            </strong>
            {ok || status === 'explain' ? (
              <>
                {!ok && (
                  <div>
                    {lab
                      ? visual
                        ? showKey(lesson.demo)
                        : interview
                          ? solutionText(lesson.action)
                          : system
                            ? describe(lesson.drill)
                            : scenario(task[1]).label +
                              ' = ' +
                              (task[1].startsWith('rate') ? Number(correct) / 10 : correct)
                      : second
                        ? [...correct].map((n) => options[+n]).join(' • ')
                        : choices[0]}
                  </div>
                )}
                {result}
              </>
            ) : (
              feedback
            )}
            {second && ok && isConcept(lesson) && <Followup lesson={lesson} />}
            {(ok || status === 'explain') && (
              <Tutor key={w.step} question={second ? task[0] : prompt} why={result} />
            )}
          </aside>
        )}
        {isConcept(lesson) && <ConceptLink unit={lesson.unit} />}
        {isArchitecture(lesson) && <ArchLink unit={lesson.unit} />}
        {isOperating(lesson) && <OSLink unit={lesson.unit} />}
        {isLanguage(lesson) && <LabLink unit={lesson.unit} />}
        {interview && <Explore lesson={lesson} />}
        {second && ok && system && <RelatedLab id={id} />}
      </div>
      <footer className="checkbar">
        <div>
          {ok ? (
            <button onClick={exit}>Back to course</button>
          ) : (
            <button onClick={showHelp}>
              <Lightbulb fill="#ffcf21" />
              {status === 'retry' || status === 'hint' ? 'Show why' : 'Hint'}
            </button>
          )}
          <button className="pill" disabled={!ok && !answer} onClick={submit}>
            {ok
              ? second
                ? practice || isLast(id)
                  ? 'Finish'
                  : 'Next lesson'
                : 'Continue'
              : 'Check answer'}
            {ok && <ArrowRight />}
          </button>
        </div>
      </footer>
    </main>
  )
}
