import { TerminalGuides } from './terminal/Guides'
import { use, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Bookmark, X } from 'lucide-react'
import type { Lesson } from './course'
import type { Attempt } from './progress'
import { BoardView, Explore } from './dsa/Board'
import { VisualDemo, LabLink } from './llm/Visual'
import { ArchLink } from './arch/Art'
import { ConceptLink } from './concepts/Art'
import {
  courseOf,
  isAgent,
  isAi,
  isUx,
  isHci,
  isNet,
  isNetwork,
  isScale,
  isWebApp,
  isCloud,
  isHarbor,
  isNative,
  isCompiler,
  isConcurrency,
  isGpu,
  isCicd,
  isBlueprint,
  isSoftware,
  isNeural,
  isVision,
  isPicks,
  isVectors,
  isRetrieval,
  isNlp,
  isRl,
  isQa,
  isUnix,
  isRobot,
  isStructure,
  isAlgorithm,
  isSecurity,
  isGit,
  isTerminal,
  isArchitecture,
  isConcept,
  isDatabase,
  isDesign,
  isInterview,
  isLanguage,
  isLast,
  isOperating,
  isSystem,
  isVisual,
} from './courses'
import { rounds } from './design/cases'
import { Example } from './Example'
import { OSLink } from './os/Art'
import { Trace } from './Systems'
import { RelatedLab } from './SystemLabs'
import { ThemeSwitch } from './Theme'
import { Tutor } from './Tutor'
import { OwnLab } from './read/Lab'
import { shelf } from './read/library'
import { words } from './read/model'
import { Own } from './read/Picture'
import { Reading } from './read/Read'
import { leave, pagesOf, place } from './read/screens'
import { Terms } from './read/Text'

type Props = {
  lesson: Lesson
  w: Attempt
  save: (p: Partial<Attempt>) => void
  exit: () => void
  advance: () => void
  starred: boolean
  star: () => void
  practice: boolean
}
export function Player(props: Props) {
  const { taught, terms } = use(shelf(courseOf(props.lesson.id).path))
  return (
    <Terms value={terms}>
      <Walk {...props} all={pagesOf(taught[props.lesson.id])} />
    </Terms>
  )
}
// A lesson is a row of pages. Nothing is locked, checked or graded.
function Walk({
  lesson,
  w,
  save,
  exit,
  advance,
  starred,
  star,
  practice,
  all,
}: Props & { all: ReturnType<typeof pagesOf> }) {
  const { id } = lesson
  const list = practice ? all.filter((p) => p.hands) : all
  const at = place(list, w)
  const page = list[at]
  const last = at === list.length - 1
  const [reread, open] = useState(false)
  useEffect(() => {
    // Newer browsers return a promise here, which React would take for a cleanup function.
    window.scrollTo(0, 0)
  }, [id, at])
  const diagram = isVisual(lesson) ? (
    <VisualDemo d={lesson.demo} key="explore" />
  ) : isInterview(lesson) ? (
    <BoardView board={lesson.board} />
  ) : isSystem(lesson) && lesson.display ? (
    <Trace lesson={lesson} />
  ) : (
    <Example lesson={lesson} />
  )
  const next = () => {
    save(leave(list, at, w))
    if (last) advance()
  }
  return (
    <Own value={diagram}>
      <main className="player">
        <div className="runner">
          <button aria-label="Exit lesson" onClick={exit}>
            <X />
          </button>
          <progress aria-label="Lesson progress" value={at + 1} max={list.length} />
          <button
            onClick={star}
            aria-label={starred ? 'Remove bookmark' : 'Bookmark lesson'}
            aria-pressed={starred}
          >
            <Bookmark fill={starred ? '#ffce32' : 'none'} />
          </button>
          <ThemeSwitch />
        </div>
        <div key={at} className={page.hands ? 'question reading hands' : 'question reading'}>
          {isTerminal(lesson) && <TerminalGuides lesson={id} />}
          <OwnLab value={lesson}>
            <Reading page={page} />
          </OwnLab>
          {isSystem(lesson) && lesson.replay && last && !practice && (
            <details className="recap">
              <summary>Replay the key steps</summary>
              {diagram}
            </details>
          )}
          {page.hands && (
            <>
              <Tutor question={page.title} why={words(page.text) ? page.text : lesson.why} />
              {practice && (
                <details className="recap reread" onToggle={(e) => open(e.currentTarget.open)}>
                  <summary>Reread the explanation</summary>
                  {reread &&
                    all.filter((p) => !p.hands).map((p) => <Reading key={p.title} page={p} level={2} />)}
                </details>
              )}
              {page === all.findLast((p) => p.hands) && <Links lesson={lesson} />}
            </>
          )}
        </div>
        <footer className="checkbar">
          <div>
            <div className="steps">
              {at > 0 && (
                <button aria-label="Previous page" onClick={() => save({ page: at - 1 })}>
                  <ArrowLeft />
                </button>
              )}
              {at === 0 && <button onClick={exit}>Back to course</button>}
            </div>
            <button className="pill" onClick={next}>
              {last ? (practice || isLast(id) ? 'Finish' : 'Next lesson') : 'Continue'}
              <ArrowRight />
            </button>
          </div>
        </footer>
      </main>
    </Own>
  )
}
// Where to go for more of the same: the lab, studio or editor that belongs to this unit
function Links({ lesson }: { lesson: Lesson }) {
  const { id, unit } = lesson
  const to = (href: string, text: string) => (
    <a className="lm-link" href={'#labs/' + href}>
      {text} <ArrowRight />
    </a>
  )
  return (
    <>
      {isDatabase(lesson) && to('db-' + unit, 'Open the database room')}
      {isAgent(lesson) && to('agent-' + unit, 'Open the agent room')}
      {isUx(lesson) && to('ux-' + unit, 'Open the interview for this unit')}
      {isHarbor(lesson) && to('docker-' + unit * 2, 'Open an interview for this unit')}
      {isNative(lesson) && to('native-' + unit, 'Open the interview for this unit')}
      {isCompiler(lesson) && to('compiler-' + unit, 'Open the interview for this unit')}
      {isConcurrency(lesson) && to('concurrency-' + unit, 'Open the interview for this unit')}
      {isGpu(lesson) && to('gpu-' + unit, 'Open the interview for this unit')}
      {isCicd(lesson) && to('cicd-' + unit, 'Open the interview for this unit')}
      {isGit(lesson) && to('git-' + unit * 2, 'Open an interview for this unit')}
      {isBlueprint(lesson) && to('blueprint-' + unit, 'Open the interview for this unit')}
      {isSoftware(lesson) && to('software-' + unit, 'Open the interview for this unit')}
      {isNeural(lesson) && to('neural-' + unit, 'Open the interview for this unit')}
      {isVision(lesson) && to('vision-' + unit, 'Open the interview for this unit')}
      {isPicks(lesson) && to('picks-' + unit, 'Open the interview for this unit')}
      {isVectors(lesson) && to('vectors-' + unit, 'Open the interview for this unit')}
      {isRetrieval(lesson) && to('retrieval-' + unit, 'Open the interview for this unit')}
      {isNlp(lesson) && to('nlp-' + unit, 'Open the interview for this unit')}
      {isRl(lesson) && to('rl-' + unit, 'Open the interview for this unit')}
      {isQa(lesson) && to('qa-' + unit, 'Open the interview for this unit')}
      {isUnix(lesson) && to('unix-' + unit, 'Open the interview for this unit')}
      {isRobot(lesson) && to('robot-' + unit, 'Open the interview for this unit')}
      {isStructure(lesson) && to('structures-' + unit, 'Open the interview for this unit')}
      {isAlgorithm(lesson) && to('algorithms-' + unit, 'Open the interview for this unit')}
      {isSecurity(lesson) && to('security-' + unit, 'Open the interview for this unit')}
      {isCloud(lesson) && to('cloud-' + unit, 'Open the interview for this unit')}
      {isWebApp(lesson) && to('web-' + unit, 'Open the interview for this unit')}
      {isScale(lesson) && to('scale-' + unit, 'Open the interview for this unit')}
      {isNetwork(lesson) && to('networking-' + unit, 'Open the interview for this unit')}
      {isNet(lesson) && to('net-' + unit, 'Open the interview for this unit')}
      {isHci(lesson) && to('hci-' + unit, 'Open the interview for this unit')}
      {isTerminal(lesson) &&
        (unit === 2
          ? to('terminal-3', 'Practice the backup interview')
          : to('terminal-' + 2 * unit, 'Open the interviews for this unit'))}
      {isAi(lesson) && to('ai-' + unit, 'Open the interview for this unit')}
      {isDesign(lesson) && to(rounds[unit].slug, `Open the ${rounds[unit].name} design studio`)}
      {isConcept(lesson) && <ConceptLink unit={unit} />}
      {isArchitecture(lesson) && <ArchLink unit={unit} />}
      {isOperating(lesson) && <OSLink unit={unit} />}
      {isLanguage(lesson) && <LabLink unit={unit} />}
      {isInterview(lesson) && <Explore lesson={lesson} />}
      {isSystem(lesson) && to('systems-' + unit, 'Open the interview for this unit')}
      {isSystem(lesson) && <RelatedLab id={id} />}
    </>
  )
}
