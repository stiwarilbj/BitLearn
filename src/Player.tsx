import { VisualDemo, LabLink } from './llm/Visual'
import { advice, showKey } from './llm/model'
import { Fragment, use, useState, useEffect, useRef } from 'react'
import { Bookmark, CheckCircle2, Lightbulb, X, ArrowLeft, ArrowRight } from 'lucide-react'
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
import { Bench } from './agents/Bench'
import { passes, recipe, run } from './agents/missions'
import { DatabaseBench } from './db/Bench'
import * as db from './db/missions'
import { isDatabase, isAgent } from './courses'
import { rounds } from './design/cases'
import { ConceptLink, Followup } from './concepts/Art'
import { ArchLink } from './arch/Art'
import {
  isVisual,
  isArchitecture,
  isDesign,
  isConcept,
  isOperating,
  isLanguage,
  isInterview,
  isLast,
  courseOf,
  isSystem,
} from './courses'
import { RelatedLab } from './SystemLabs'
import { Trace, SystemExperiment } from './Systems'
import { coach, describe } from './drills'
import { answerText, complete, correct as solved, nudge, pieces } from './play/model'
import { openers } from './play/openers'
import { PlayBoard } from './play/Play'
import { shelf } from './read/library'
import { Own } from './read/Picture'
import { Reading } from './read/Read'
import { Prose, Terms } from './read/Text'
import { position, screens } from './read/screens'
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
  const { taught, terms } = use(shelf(courseOf(id).path))
  const lessonPages = taught[id]
  const list = screens(lessonPages, practice)
  const paged = !!lessonPages && !practice
  const at = position(list, practice ? { ...w, page: undefined } : w)
  const screen = list[at]
  const reading = 'page' in screen
  const second = 'ask' in screen && screen.ask === 1
  const play = second ? lessonPages?.two : (lessonPages?.one ?? openers[id])
  const database = isDatabase(lesson)
  const agent = isAgent(lesson)
  const visual = isVisual(lesson)
  const interview = isInterview(lesson)
  const system = isSystem(lesson)
  const lab = second && !play && !task[1].includes('|')
  const pos = id === 1 ? 0 : (id * 7 + Math.floor(id / 3)) % choices.length
  const options = second
    ? task[1].split('|')
    : [...choices.slice(choices.length - pos), ...choices.slice(0, choices.length - pos)]
  const correct = second ? task[2] : String(pos)
  // Stepping back shows the first question solved.
  const earlier = !second && w.step === 1
  const ok = !reading && (earlier || !!w.passed)
  const ask = play?.ask ?? (second ? task[0] : prompt)
  const result = play?.why ?? (second ? task[3] : why)
  const answer = earlier ? correct : (w.answer ?? '')
  const accepted =
    second && database
      ? db.passes(id - 945, answer)
      : second && agent
        ? passes(id - 881, answer)
        : answer === correct
  const draft = earlier ? undefined : w.draft
  const claim = lessonPages?.claims[second ? 1 : 0]
  const primer = lessonPages?.notes?.[second ? 1 : 0] || play?.idea
  const reasons = !second && play && ok ? lessonPages?.reasons : undefined
  const [reread, open] = useState(false)
  const feedback = play
    ? status === 'retry'
      ? nudge(play, draft)
      : (play.hint ?? (second ? 'Look back at the explanation before this question.' : hint))
    : second
      ? lab
        ? accepted
          ? 'This setting meets the goal. Check your answer to see why.'
          : database
            ? db.run(id - 945, answer).note
            : agent
              ? run(id - 881, answer).note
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
    say('idle')
  }, [id, at])
  const notice = useRef<HTMLElement>(null)
  useEffect(() => {
    notice.current?.scrollIntoView({ block: 'nearest' })
  }, [status, ok])
  function submit() {
    if (reading || ok) {
      if (at === list.length - 1) {
        // Without a saved page, opening a finished lesson starts it again.
        if (w.page !== undefined) save({ page: undefined })
        advance()
        return
      }
      const page = paged ? { page: at + 1 } : {}
      save(
        !reading && !second && !earlier
          ? { step: 1, passed: false, answer: undefined, draft: undefined, ...page }
          : page,
      )
      return
    }
    if (play ? !solved(play, draft) : !accepted) {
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
  const ready = reading || ok || (play ? complete(play, draft) : !!answer)
  const showHelp = () => {
    save({ help: true })
    say(status === 'hint' || status === 'retry' ? 'explain' : 'hint')
  }
  const diagram = visual ? (
    <VisualDemo d={lesson.demo} key="explore" />
  ) : interview ? (
    <BoardView board={lesson.board} />
  ) : system ? (
    <Trace lesson={lesson} />
  ) : (
    <Example lesson={lesson} selected={reading ? undefined : options[Number(w.answer)]} />
  )
  const body = (
    <main className="player">
      <div className="runner">
        <button aria-label="Exit lesson" onClick={exit}>
          <X />
        </button>
        <progress
          aria-label="Lesson progress"
          value={paged ? at + 1 : ok && second ? 3 : second ? 2 : 1}
          max={paged ? list.length : 3}
        />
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
        key={at}
        className={
          reading
            ? 'question reading'
            : visual || agent || database
              ? 'question dsquestion lm-question'
              : system || interview
                ? 'question dsquestion'
                : 'question'
        }
      >
        {reading ? (
          <Reading page={screen.page} />
        ) : (
          <>
            <h1>{title}</h1>
            {primer && (
              <div className="primer">
                <Prose text={primer} />
              </div>
            )}
            {practice && lessonPages && !second && (
              <details className="recap reread" onToggle={(e) => open(e.currentTarget.open)}>
                <summary>Reread the explanation</summary>
                {reread &&
                  [...lessonPages.before, ...lessonPages.between].map((p) => (
                    <Reading key={p.title} page={p} level={2} />
                  ))}
              </details>
            )}
            <p>{ask}</p>
            {!second && (!play || play.look) && diagram}
            {play ? (
              <PlayBoard
                key={second ? 'two' : 'one'}
                d={play}
                draft={draft}
                locked={ok}
                change={(draft) => {
                  say('idle')
                  save({ draft })
                }}
              />
            ) : second && database ? (
              <DatabaseBench index={id - 945} answer={answer} change={choose} locked={ok} />
            ) : second && agent ? (
              <Bench index={id - 881} answer={answer} change={choose} locked={ok} />
            ) : second && visual ? (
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
                        {play ? (
                          play.kind === 'run' ? (
                            <pre className="run-answer">{answerText(play)}</pre>
                          ) : (
                            answerText(play)
                          )
                        ) : lab ? (
                          database ? (
                            db.recipe(id - 945)
                          ) : agent ? (
                            recipe(id - 881)
                          ) : visual ? (
                            showKey(lesson.demo)
                          ) : interview ? (
                            solutionText(lesson.action)
                          ) : system ? (
                            describe(lesson.drill)
                          ) : (
                            scenario(task[1]).label +
                            ' = ' +
                            (task[1].startsWith('rate') ? Number(correct) / 10 : correct)
                          )
                        ) : second ? (
                          [...correct].map((n) => options[+n]).join(' • ')
                        ) : (
                          choices[0]
                        )}
                      </div>
                    )}
                    {result}
                    {reasons && play && (
                      <dl className="play-reasons">
                        {pieces(play).map((name, i) => (
                          <Fragment key={i}>
                            <dt>{name}</dt>
                            <dd>{reasons[i]}</dd>
                          </Fragment>
                        ))}
                      </dl>
                    )}
                    {ok && claim && (
                      <p className="proves">
                        <b>What this shows</b> {claim}
                      </p>
                    )}
                  </>
                ) : (
                  feedback
                )}
                {second && ok && isConcept(lesson) && <Followup lesson={lesson} />}
                {(ok || status === 'explain') && <Tutor key={w.step} question={ask} why={result} />}
              </aside>
            )}
            {database && (
              <a className="lm-link" href={'#labs/db-' + lesson.unit}>
                Open database interview →
              </a>
            )}
            {agent && (
              <a className="lm-link" href={'#labs/agent-' + lesson.unit}>
                Open interview room →
              </a>
            )}
            {isDesign(lesson) && (
              <a className="lm-link" href={'#labs/' + rounds[lesson.unit].slug}>
                Open {rounds[lesson.unit].name} design studio →
              </a>
            )}
            {isConcept(lesson) && <ConceptLink unit={lesson.unit} />}
            {isArchitecture(lesson) && <ArchLink unit={lesson.unit} />}
            {isOperating(lesson) && <OSLink unit={lesson.unit} />}
            {isLanguage(lesson) && <LabLink unit={lesson.unit} />}
            {interview && <Explore lesson={lesson} />}
            {second && ok && system && <RelatedLab id={id} />}
          </>
        )}
      </div>
      <footer className="checkbar">
        <div>
          <div className="steps">
            {paged && at > 0 && (
              <button aria-label="Previous page" onClick={() => save({ page: at - 1 })}>
                <ArrowLeft />
              </button>
            )}
            {reading || ok ? (
              (at === 0 || ok) && <button onClick={exit}>Back to course</button>
            ) : (
              <button onClick={showHelp}>
                <Lightbulb fill="#ffcf21" />
                {status === 'retry' || status === 'hint' ? 'Show why' : 'Hint'}
              </button>
            )}
          </div>
          <button className="pill" disabled={!ready} onClick={submit}>
            {reading || ok
              ? at === list.length - 1
                ? practice || isLast(id)
                  ? 'Finish'
                  : 'Next lesson'
                : 'Continue'
              : 'Check answer'}
            {(reading || ok) && <ArrowRight />}
          </button>
        </div>
      </footer>
    </main>
  )
  return (
    <Terms value={terms}>
      <Own value={diagram}>{body}</Own>
    </Terms>
  )
}
