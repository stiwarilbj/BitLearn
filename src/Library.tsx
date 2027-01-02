import { TerminalGuides } from './terminal/Guides'
import { DbIcon } from './db/Art'
import { AgentIcon } from './agents/Art'
import { AiIcon } from './ai/Art'
import { UxIcon } from './ux/Art'
import { HciIcon } from './hci/Art'
import { NetIcon } from './net/Art'
import { NetworkIcon } from './networking/Art'
import { ScaleIcon } from './scale/Art'
import { WebIcon } from './webapp/Art'
import { CloudIcon } from './cloud/Art'
import { HarborIcon } from './docker/Art'
import { NativeIcon } from './native/Art'
import { CompilerIcon } from './compiler/Art'
import { ConcurrencyIcon } from './concurrency/Art'
import { GpuIcon } from './gpu/Art'
import { CicdIcon } from './cicd/Art'
import { GitIcon } from './git/Art'
import { BlueprintIcon } from './blueprint/Art'
import { SoftwareIcon } from './software/Art'
import { NeuralIcon } from './neural/Art'
import { VisionIcon } from './vision/Art'
import { PicksIcon } from './picks/Art'
import { VectorsIcon } from './vectors/Art'
import { RetrievalIcon } from './retrieval/Art'
import { NlpIcon } from './nlp/Art'
import { RlIcon } from './rl/Art'
import { QaIcon } from './qa/Art'
import { UnixIcon } from './unix/Art'
import { RobotIcon } from './robot/Art'
import { StructureIcon } from './structures/Art'
import { AlgorithmIcon } from './algorithms/Art'
import { SecurityIcon } from './security/Art'
import { TerminalIcon } from './terminal/Art'
import { DesignArt } from './design/Art'
import { ConceptArt } from './concepts/Art'
import { ArchArt } from './arch/Art'
import { OSArt } from './os/Art'
import { LanguageArt } from './llm/Art'
import { useState } from 'react'
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Check,
  Layers,
  BookOpen,
  Search,
  Bookmark,
  Network,
} from 'lucide-react'
import { catalog, short } from './catalog'
import type { Lesson } from './course'
import {
  courses,
  systems,
  machine,
  dsa,
  language,
  isLanguage,
  isOperating,
  operating,
  architecture,
  isArchitecture,
  design,
  agents,
  intelligence,
  interfaces,
  commands,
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
  networks,
  scale,
  webapps,
  clouds,
  harbor,
  native,
  compiler,
  concurrency,
  gpu,
  pipelines,
  versions,
  blueprints,
  software,
  neural,
  vision,
  picks,
  vectors,
  retrieval,
  nlp,
  rl,
  qa,
  unix,
  robot,
  structures,
  algorithms,
  security,
  isTerminal,
  people,
  internet,
  databases,
  isDatabase,
  isAgent,
  isDesign,
  isConcept,
  concepts,
  isInterview,
  isSystem,
  type Course,
} from './courses'
import { systemsOffset, type SystemsLesson } from './distributed'
// The first 96 lessons have numbers in a row, and the 15 later ones follow
const systemsIcon = (l: SystemsLesson) => (l.id < 1999 ? l.id - systemsOffset - 1 : l.id - 1999 + 96)
import { InterviewArt } from './dsa/Art'
import { SystemArt } from './Systems'
import { reviewAfter, type Progress } from './progress'
type Open = (id: number, practice?: boolean) => void
type Props = { p: Progress; begin: Open }
const go = (to: string) => {
  location.hash = to
}
export function Art({ i }: { i: number }) {
  return <img alt="" className="art" src={'./icon-' + i + '.webp'} />
}
export function Row({
  l,
  p,
  run,
  active = false,
}: {
  l: Lesson
  p: Progress
  run: () => void
  active?: boolean
}) {
  const done = !!p.work[l.id]?.finished
  return (
    <button className={'row ' + (active ? 'current ' : '') + (done ? 'done' : '')} onClick={run}>
      <span className="track">
        <i>{done && <Check size={14} strokeWidth={3} />}</i>
      </span>
      {isSoftware(l) && !l.last ? (
        <SoftwareIcon unit={l.unit} step={l.step} />
      ) : isNeural(l) && !l.last ? (
        <NeuralIcon unit={l.unit} step={l.step} />
      ) : isVision(l) && !l.last ? (
        <VisionIcon unit={l.unit} step={l.step} />
      ) : isPicks(l) && !l.last ? (
        <PicksIcon unit={l.unit} step={l.step} />
      ) : isVectors(l) && !l.last ? (
        <VectorsIcon unit={l.unit} step={l.step} />
      ) : isRetrieval(l) && !l.last ? (
        <RetrievalIcon unit={l.unit} step={l.step} />
      ) : isNlp(l) && !l.last ? (
        <NlpIcon unit={l.unit} step={l.step} />
      ) : isRl(l) && !l.last ? (
        <RlIcon unit={l.unit} step={l.step} />
      ) : isQa(l) && !l.last ? (
        <QaIcon unit={l.unit} step={l.step} />
      ) : isUnix(l) && !l.last ? (
        <UnixIcon unit={l.unit} step={l.step} />
      ) : isRobot(l) && !l.last ? (
        <RobotIcon unit={l.unit} step={l.step} />
      ) : isAlgorithm(l) && !l.last ? (
        <AlgorithmIcon unit={l.unit} step={l.step} />
      ) : isSecurity(l) && !l.last ? (
        <SecurityIcon unit={l.unit} step={l.step} />
      ) : isStructure(l) && !l.last ? (
        <StructureIcon unit={l.unit} step={l.step} />
      ) : isBlueprint(l) && !l.last ? (
        <BlueprintIcon unit={l.unit} step={l.step} />
      ) : isGit(l) && !l.last ? (
        <GitIcon unit={l.unit} step={l.step} />
      ) : isCicd(l) && !l.last ? (
        <CicdIcon unit={l.unit} step={l.step} />
      ) : isGpu(l) && !l.last ? (
        <GpuIcon unit={l.unit} step={l.step} />
      ) : isConcurrency(l) && !l.last ? (
        <ConcurrencyIcon unit={l.unit} step={l.step} />
      ) : isCompiler(l) && !l.last ? (
        <CompilerIcon unit={l.unit} step={l.step} />
      ) : isNative(l) && !l.last ? (
        <NativeIcon unit={l.unit} step={l.step} />
      ) : isHarbor(l) && !l.last ? (
        <HarborIcon unit={l.unit} step={l.step} />
      ) : isCloud(l) && !l.last ? (
        <CloudIcon unit={l.unit} step={l.step} />
      ) : isWebApp(l) && !l.last ? (
        <WebIcon unit={l.unit} step={l.step} />
      ) : isScale(l) && !l.last ? (
        <ScaleIcon unit={l.unit} step={l.step} />
      ) : isNetwork(l) && l.id % 8 !== 0 ? (
        <NetworkIcon unit={l.unit} step={(l.id - 1) % 8} />
      ) : isNet(l) && l.id % 8 !== 0 ? (
        <NetIcon unit={l.unit} step={(l.id - 1) % 8} />
      ) : isHci(l) && l.id % 8 !== 0 ? (
        <HciIcon unit={l.unit} step={(l.id - 1) % 8} />
      ) : isTerminal(l) && l.id % 8 !== 0 ? (
        <TerminalIcon unit={l.unit} step={(l.id - 1) % 8} />
      ) : isUx(l) && l.id % 8 !== 0 ? (
        <UxIcon unit={l.unit} step={(l.id - 1) % 8} />
      ) : isAi(l) && l.id % 8 !== 0 ? (
        <AiIcon unit={l.unit} step={(l.id - 1) % 8} />
      ) : isDatabase(l) && l.id % 8 !== 0 ? (
        <DbIcon unit={l.unit} step={(l.id - 945) % 8} />
      ) : isAgent(l) && l.id % 8 !== 0 ? (
        <AgentIcon unit={l.unit} step={(l.id - 1) % 8} />
      ) : isDesign(l) && l.id % 8 !== 0 ? (
        <DesignArt unit={l.unit} step={(l.id - 817) % 8} />
      ) : isConcept(l) && l.id % 8 !== 0 ? (
        <ConceptArt index={l.id - 705} />
      ) : isArchitecture(l) && l.id % 8 !== 0 ? (
        <ArchArt index={l.id - 545} />
      ) : isOperating(l) && l.id % 8 !== 0 ? (
        <OSArt index={l.id - 401} />
      ) : isLanguage(l) && l.id % 8 !== 0 ? (
        <LanguageArt index={l.id - 273} />
      ) : isInterview(l) && l.id % 8 !== 0 ? (
        <InterviewArt lesson={l} />
      ) : isSystem(l) && !l.last ? (
        <SystemArt index={systemsIcon(l)} />
      ) : (
        <Art
          i={
            isScale(l) ||
            isWebApp(l) ||
            isCloud(l) ||
            isHarbor(l) ||
            isNative(l) ||
            isCompiler(l) ||
            isConcurrency(l) ||
            isGpu(l) ||
            isCicd(l) ||
            isGit(l) ||
            isBlueprint(l) ||
            isSoftware(l) ||
            isNeural(l) ||
            isVision(l) ||
            isPicks(l) ||
            isVectors(l) ||
            isRetrieval(l) ||
            isNlp(l) ||
            isRl(l) ||
            isQa(l) ||
            isUnix(l) ||
            isRobot(l) ||
            isStructure(l) ||
            isAlgorithm(l) ||
            isSecurity(l) ||
            isSystem(l) ||
            l.id % 8 === 0
              ? 7
              : l.unit === 0
                ? l.id - 1
                : (l.id + l.unit * 2) % 8 === 7
                  ? 8
                  : (l.id + l.unit * 2) % 8
          }
        />
      )}
      <span className="rowtext">
        <b>{l.title}</b>
        <small>
          {l.minutes} min{p.stars[l.id] > 0 && <Bookmark size={15} fill="#ffcf21" />}
        </small>
      </span>
      <ChevronRight />
    </button>
  )
}
export function Learn({ p, begin, openUnit, course }: Props & { openUnit?: number; course: Course }) {
  const { lessons, units } = course
  const next = lessons.find((l) => !p.work[l.id]?.finished)
  const last = lessons.filter((l) => p.work[l.id]).sort((a, b) => p.work[b.id].at - p.work[a.id].at)[0]
  const current = last && !p.work[last.id].finished ? last : (next ?? lessons[0])
  const target = current.id
  const [expanded, toggle] = useState<number[] | undefined>()
  const visible = expanded ?? Array.from(new Set([openUnit ?? current.unit, current.unit]))
  return (
    <div className="overview">
      <section
        className={
          [
            concepts,
            databases,
            agents,
            design,
            intelligence,
            interfaces,
            commands,
            people,
            internet,
            networks,
            scale,
            webapps,
            clouds,
            harbor,
            native,
            compiler,
            concurrency,
            gpu,
            pipelines,
            versions,
            blueprints,
            software,
            neural,
            vision,
            picks,
            vectors,
            retrieval,
            nlp,
            rl,
            qa,
            unix,
            robot,
            structures,
            algorithms,
            security,
            systems,
          ].some((c) => c === course)
            ? 'summary concepts'
            : course === systems
              ? 'summary systems'
              : course === dsa || course === architecture || course === language || course === operating
                ? 'summary interviews'
                : 'summary'
        }
      >
        <img className="machine" src={course.art} alt={course.alt} />
        <h1>{course.title}</h1>
        <p>
          {next
            ? course.intro
            : 'You’ve finished all ' +
              lessons.length +
              ' lessons and can run their programs and models again in Practice'}
        </p>
        <div className="meta">
          <span>
            <Layers />
            {units.length} units
          </span>
          <span>
            <BookOpen />
            {lessons.length} lessons
          </span>
        </div>
        <button className="pill" onClick={() => begin(target)}>
          {!next ? 'Review course' : last ? 'Continue course' : 'Start course'} <ArrowRight />
        </button>
        {course === databases && (
          <a className="mock-start" href="#labs/db-0">
            SQL lab and interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === agents && (
          <a className="mock-start" href="#labs/agent-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === interfaces && (
          <a className="mock-start" href="#labs/ux-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === harbor && (
          <a className="mock-start" href="#labs/docker-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === native && (
          <a className="mock-start" href="#labs/native-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === compiler && (
          <a className="mock-start" href="#labs/compiler-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === concurrency && (
          <a className="mock-start" href="#labs/concurrency-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === gpu && (
          <a className="mock-start" href="#labs/gpu-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === versions && (
          <a className="mock-start" href="#labs/git-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === blueprints && (
          <a className="mock-start" href="#labs/blueprint-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === software && (
          <a className="mock-start" href="#labs/software-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === neural && (
          <>
            <a className="mock-start" href="#labs/sim-nnSurface">
              Train a network <ArrowRight size={18} />
            </a>
            <a className="mock-start" href="#labs/neural-0">
              Open the interview guide <ArrowRight size={18} />
            </a>
          </>
        )}
        {course === vision && (
          <>
            <a className="mock-start" href="#labs/sim-cvStudio">
              Open the image lab <ArrowRight size={18} />
            </a>
            <a className="mock-start" href="#labs/vision-0">
              Open the interview guide <ArrowRight size={18} />
            </a>
          </>
        )}
        {course === picks && (
          <>
            <a className="mock-start" href="#labs/sim-recStudio">
              Open the shelf lab <ArrowRight size={18} />
            </a>
            <a className="mock-start" href="#labs/picks-0">
              Open the interview guide <ArrowRight size={18} />
            </a>
          </>
        )}
        {course === vectors && (
          <>
            <a className="mock-start" href="#labs/sim-vecStudio">
              Open the vector lab <ArrowRight size={18} />
            </a>
            <a className="mock-start" href="#labs/vectors-0">
              Open the interview guide <ArrowRight size={18} />
            </a>
          </>
        )}
        {course === retrieval && (
          <>
            <a className="mock-start" href="#labs/sim-irStudio">
              Open the search lab <ArrowRight size={18} />
            </a>
            <a className="mock-start" href="#labs/retrieval-0">
              Open the interview guide <ArrowRight size={18} />
            </a>
          </>
        )}
        {course === nlp && (
          <>
            <a className="mock-start" href="#labs/sim-nlpStudio">
              Open the language lab <ArrowRight size={18} />
            </a>
            <a className="mock-start" href="#labs/nlp-0">
              Open the interview guide <ArrowRight size={18} />
            </a>
          </>
        )}
        {course === rl && (
          <>
            <a className="mock-start" href="#labs/sim-rlStudio">
              Open the rover lab <ArrowRight size={18} />
            </a>
            <a className="mock-start" href="#labs/rl-0">
              Open the interview guide <ArrowRight size={18} />
            </a>
          </>
        )}
        {course === qa && (
          <>
            <a className="mock-start" href="#labs/sim-qaStudio">
              Open the testing lab <ArrowRight size={18} />
            </a>
            <a className="mock-start" href="#labs/qa-0">
              Open the interview guide <ArrowRight size={18} />
            </a>
          </>
        )}
        {course === unix && (
          <>
            <a className="mock-start" href="#labs/sim-unixStudio">
              Open the Unix lab <ArrowRight size={18} />
            </a>
            <a className="mock-start" href="#labs/unix-0">
              Open the interview guide <ArrowRight size={18} />
            </a>
          </>
        )}
        {course === robot && (
          <>
            <a className="mock-start" href="#labs/sim-robotStudio">
              Open the Robot lab <ArrowRight size={18} />
            </a>
            <a className="mock-start" href="#labs/robot-0">
              Open the interview guide <ArrowRight size={18} />
            </a>
          </>
        )}
        {course === structures && (
          <a className="mock-start" href="#labs/structures-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === algorithms && (
          <a className="mock-start" href="#labs/algorithms-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === security && (
          <a className="mock-start" href="#labs/security-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === systems && (
          <a className="mock-start" href="#labs/systems-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === pipelines && (
          <a className="mock-start" href="#labs/cicd-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === clouds && (
          <a className="mock-start" href="#labs/cloud-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === webapps && (
          <a className="mock-start" href="#labs/web-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === scale && (
          <a className="mock-start" href="#labs/scale-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === networks && (
          <a className="mock-start" href="#labs/networking-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === internet && (
          <a className="mock-start" href="#labs/net-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === people && (
          <a className="mock-start" href="#labs/hci-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === commands && (
          <a className="mock-start" href="#labs/terminal-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === intelligence && (
          <a className="mock-start" href="#labs/ai-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
        {course === design && (
          <a className="mock-start" href="#labs/short-links">
            Open design studio <ArrowRight size={18} />
          </a>
        )}
        {course === concepts && (
          <a className="mock-start" href="#labs/mock-interview">
            Open the interview guide <ArrowRight size={18} />
          </a>
        )}
      </section>
      <section className="units">
        {course === commands && <TerminalGuides />}
        {units.map((name, i) => {
          const group = lessons.filter((l) => l.unit === i),
            show = visible.includes(i)
          const part = course === scale ? scale.parts.find((p) => p[1] === i) : undefined
          return (
            <section className={part ? 'unit part' : 'unit'} key={name}>
              {part && (
                <h2 className="section">
                  {part[0]} <small>{part[2]}</small>
                </h2>
              )}
              <button
                className="disclose"
                aria-expanded={show}
                onClick={() => toggle(show ? visible.filter((x) => x !== i) : [...visible, i])}
              >
                <span>
                  <small>Unit {i + 1}</small>
                  <b>{name}</b>
                </span>
                <span className="count">
                  {group.filter((l) => p.work[l.id]?.finished).length} / {group.length}
                </span>
                <ChevronDown />
              </button>
              {show && (
                <div className="path">
                  {group.map((l) => (
                    <Row key={l.id} l={l} p={p} active={target === l.id} run={() => begin(l.id)} />
                  ))}
                </div>
              )}
            </section>
          )
        })}
        <button
          className="maplink"
          onClick={() => go(course !== machine ? 'map/' + course.path : 'map')}
        >
          <Network /> Explore the concept map <ArrowRight />
        </button>
      </section>
    </div>
  )
}
export function Courses({ p, begin }: Props) {
  const [q, search] = useState('')
  const raw = q.trim().toLowerCase()
  const text =
    raw === 'arch' || raw === 'ca'
      ? 'computer architecture'
      : raw === 'os'
        ? 'operating systems'
        : /^llms?$/.test(raw)
          ? 'large language models'
          : raw
  const hits = courses.map((course) => ({
    course,
    items: course.lessons.filter(
      (l) =>
        text &&
        [
          l.title,
          course.units[l.unit],
          l.prompt,
          l.why,
          l.task?.[0] ?? '',
          isConcept(l) ? l.followup : '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(text),
    ),
  }))
  const ready = courses.filter((course) =>
    Object.entries(catalog).some(
      ([category, names]) =>
        names.includes(course.title) && (category + ' ' + course.title).toLowerCase().includes(text),
    ),
  )
  const groups = Object.entries(catalog)
    .map(([category, names]) => ({
      category,
      names: names.filter(
        (name) =>
          !courses.some((c) => c.title === name) && (category + ' ' + name).toLowerCase().includes(text),
      ),
    }))
    .filter((x) => x.names.length)
  return (
    <section className="page">
      <h1>Courses</h1>
      <p>Choose a course or search for a lesson</p>
      <label className="search">
        <Search />
        <input
          type="search"
          aria-label="Search courses and lessons"
          placeholder="Search courses and lessons"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      {ready.length > 0 && (
        <div className="ready">
          {ready.map((c) => (
            <button key={c.path} className="listitem" onClick={() => go(c.path)}>
              <img alt="" src={c.art} />
              <span>
                <b>{c.title}</b>
                <small>
                  {c.units.length} units · {c.lessons.filter((l) => p.work[l.id]?.finished).length} of{' '}
                  {c.lessons.length} lessons complete
                </small>
              </span>
              <ArrowRight />
            </button>
          ))}
        </div>
      )}
      {hits.map(
        ({ course, items }) =>
          items.length > 0 && (
            <div key={course.path}>
              <h2>{course.title} lessons</h2>
              {items.map((l) => (
                <Row key={l.id} l={l} p={p} run={() => begin(l.id)} />
              ))}
            </div>
          ),
      )}
      {groups.map(({ category, names }) => (
        <div key={category}>
          <h2>{category}</h2>
          {names.map((name) => (
            <div key={name} className="listitem">
              {name}
              <small>{short.has(name) ? 'Short · ' : ''}Planned</small>
            </div>
          ))}
        </div>
      ))}
      {!ready.length && !hits.some((h) => h.items.length) && !groups.length && (
        <p>Your search returned no matches, so try “trees” or “gradient”</p>
      )}
    </section>
  )
}
export function Practice({ p, begin, course }: Props & { course: Course }) {
  const { lessons, units } = course
  const [tab, setTab] = useState('Review')
  const due = lessons.filter((l) => p.work[l.id]?.finished && reviewAfter(p.work[l.id]) <= Date.now())
  const saved = lessons.filter((l) => p.stars[l.id] > 0)
  const completed = lessons.filter((l) => p.work[l.id]?.finished)
  const list = tab === 'Review' ? due : tab === 'Bookmarks' ? saved : completed
  return (
    <section className="page">
      <h1>Practice</h1>
      <div className="tabs">
        {courses.map((c) => (
          <button
            key={c.path}
            aria-pressed={course === c}
            onClick={() => go(c !== machine ? 'practice/' + c.path : 'practice')}
          >
            {c.title}
          </button>
        ))}
      </div>
      <p>
        You’ve completed {completed.length} of {lessons.length} lessons, and you can rerun or change
        lesson programs and models here
      </p>
      <div className="tabs">
        {['Review', 'Bookmarks', 'Completed'].map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <p>
          {tab === 'Bookmarks'
            ? 'Bookmark a lesson to save it here'
            : tab === 'Review'
              ? 'You’re up to date until completed lessons are due for review'
              : 'Your completed lessons will appear here'}
        </p>
      ) : (
        list.map((l) => <Row key={l.id} l={l} p={p} run={() => begin(l.id, true)} />)
      )}
      {course === databases && (
        <a className="mock-start" href="#labs/db-0">
          SQL lab and interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === agents && (
        <a className="mock-start" href="#labs/agent-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === interfaces && (
        <a className="mock-start" href="#labs/ux-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === harbor && (
        <a className="mock-start" href="#labs/docker-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === native && (
        <a className="mock-start" href="#labs/native-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === compiler && (
        <a className="mock-start" href="#labs/compiler-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === concurrency && (
        <a className="mock-start" href="#labs/concurrency-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === gpu && (
        <a className="mock-start" href="#labs/gpu-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === versions && (
        <a className="mock-start" href="#labs/git-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === blueprints && (
        <a className="mock-start" href="#labs/blueprint-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === software && (
        <a className="mock-start" href="#labs/software-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === neural && (
        <>
          <a className="mock-start" href="#labs/sim-nnSurface">
            Train a network <ArrowRight size={18} />
          </a>
          <a className="mock-start" href="#labs/neural-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        </>
      )}
      {course === vision && (
        <>
          <a className="mock-start" href="#labs/sim-cvStudio">
            Open the image lab <ArrowRight size={18} />
          </a>
          <a className="mock-start" href="#labs/vision-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        </>
      )}
      {course === picks && (
        <>
          <a className="mock-start" href="#labs/sim-recStudio">
            Open the shelf lab <ArrowRight size={18} />
          </a>
          <a className="mock-start" href="#labs/picks-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        </>
      )}
      {course === vectors && (
        <>
          <a className="mock-start" href="#labs/sim-vecStudio">
            Open the vector lab <ArrowRight size={18} />
          </a>
          <a className="mock-start" href="#labs/vectors-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        </>
      )}
      {course === retrieval && (
        <>
          <a className="mock-start" href="#labs/sim-irStudio">
            Open the search lab <ArrowRight size={18} />
          </a>
          <a className="mock-start" href="#labs/retrieval-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        </>
      )}
      {course === nlp && (
        <>
          <a className="mock-start" href="#labs/sim-nlpStudio">
            Open the language lab <ArrowRight size={18} />
          </a>
          <a className="mock-start" href="#labs/nlp-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        </>
      )}
      {course === rl && (
        <>
          <a className="mock-start" href="#labs/sim-rlStudio">
            Open the rover lab <ArrowRight size={18} />
          </a>
          <a className="mock-start" href="#labs/rl-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        </>
      )}
      {course === qa && (
        <>
          <a className="mock-start" href="#labs/sim-qaStudio">
            Open the testing lab <ArrowRight size={18} />
          </a>
          <a className="mock-start" href="#labs/qa-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        </>
      )}
      {course === unix && (
        <>
          <a className="mock-start" href="#labs/sim-unixStudio">
            Open the Unix lab <ArrowRight size={18} />
          </a>
          <a className="mock-start" href="#labs/unix-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        </>
      )}
      {course === robot && (
        <>
          <a className="mock-start" href="#labs/sim-robotStudio">
            Open the Robot lab <ArrowRight size={18} />
          </a>
          <a className="mock-start" href="#labs/robot-0">
            Open the interview guide <ArrowRight size={18} />
          </a>
        </>
      )}
      {course === structures && (
        <a className="mock-start" href="#labs/structures-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === algorithms && (
        <a className="mock-start" href="#labs/algorithms-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === security && (
        <a className="mock-start" href="#labs/security-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === systems && (
        <a className="mock-start" href="#labs/systems-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === pipelines && (
        <a className="mock-start" href="#labs/cicd-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === clouds && (
        <a className="mock-start" href="#labs/cloud-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === webapps && (
        <a className="mock-start" href="#labs/web-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === scale && (
        <a className="mock-start" href="#labs/scale-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === networks && (
        <a className="mock-start" href="#labs/networking-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === internet && (
        <a className="mock-start" href="#labs/net-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === people && (
        <a className="mock-start" href="#labs/hci-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === commands && (
        <a className="mock-start" href="#labs/terminal-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === intelligence && (
        <a className="mock-start" href="#labs/ai-0">
          Open the interview guide <ArrowRight size={18} />
        </a>
      )}
      {course === design && (
        <a className="mock-start" href="#labs/short-links">
          Open design studio <ArrowRight size={18} />
        </a>
      )}
      {course === concepts && (
        <a className="lm-link" href="#labs/mock-interview">
          Open the interview guide <ArrowRight />
        </a>
      )}
      <h2>The last lesson of each unit</h2>
      {units.map((u, i) => (
        <button
          key={u}
          className="listitem"
          onClick={() => begin(lessons.findLast((l) => l.unit === i)!.id, true)}
        >
          <Art i={7} />
          {u}
          <ChevronRight />
        </button>
      ))}
    </section>
  )
}
