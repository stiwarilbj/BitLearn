import { sims } from './sims/model'
import { DesignArt } from './design/Art'
import { rounds, designLinks, labIndex } from './design/cases'
import { conceptLabs, conceptLinks } from './concepts/course'
import { ConceptArt } from './concepts/Art'
import { archLabs, archLinks } from './arch/course'
import { ArchArt } from './arch/Art'
import { osLabs, osLinks } from './os/course'
import { OSArt } from './os/Art'
import { labMenu, labPath, languageLinks } from './llm/course'
import { LanguageArt } from './llm/Art'
import { useState, lazy, Suspense } from 'react'
import { CodeXml, ChevronRight, Network, ArrowLeft, ArrowRight, SlidersHorizontal } from 'lucide-react'
import {
  systems,
  dsa,
  language,
  operating,
  architecture,
  concepts,
  design,
  agents,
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
  databases,
  type Course,
} from './courses'
import { SystemIcon } from './Systems'
import { systemLabs } from './SystemLabs'
import { Art } from './Library'
import { Sandbox } from './Plot'
import { Neural } from './Neural'
import { Gallery, isSim } from './sims/Gallery'
import './read/read.css'
import { agentLinks } from './agents/course'
import { aiLinks } from './ai/course'
import { AiIcon } from './ai/Art'
import { uxLinks } from './ux/course'
import { hciLinks } from './hci/course'
import { HciIcon } from './hci/Art'
import { scaleLinks } from './scale/course'
import { webLinks } from './webapp/course'
import { cloudLinks } from './cloud/course'
import { harborLinks } from './docker/course'
import { WebIcon } from './webapp/Art'
import { CloudIcon } from './cloud/Art'
import { HarborIcon } from './docker/Art'
import { nativeLinks } from './native/course'
import { NativeIcon } from './native/Art'
import { compilerLinks } from './compiler/course'
import { CompilerIcon } from './compiler/Art'
import { concurrencyLinks } from './concurrency/course'
import { ConcurrencyIcon } from './concurrency/Art'
import { gpuLinks } from './gpu/course'
import { GpuIcon } from './gpu/Art'
import { cicdLinks } from './cicd/course'
import { CicdIcon } from './cicd/Art'
import { gitLinks } from './git/course'
import { GitIcon } from './git/Art'
import { blueprintLinks } from './blueprint/course'
import { BlueprintIcon } from './blueprint/Art'
import { softwareLinks } from './software/course'
import { SoftwareIcon } from './software/Art'
import { neuralLinks } from './neural/course'
import { NeuralIcon } from './neural/Art'
import { visionLinks } from './vision/course'
import { picksLinks } from './picks/course'
import { vectorsLinks } from './vectors/course'
import { retrievalLinks } from './retrieval/course'
import { nlpLinks } from './nlp/course'
import { rlLinks } from './rl/course'
import { qaLinks } from './qa/course'
import { unixLinks } from './unix/course'
import { robotLinks } from './robot/course'
import { structuresLinks } from './structures/course'
import { algorithmsLinks } from './algorithms/course'
import { securityLinks } from './security/course'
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
import { ScaleIcon } from './scale/Art'
import { networkLinks } from './networking/course'
import { NetworkIcon } from './networking/Art'
import { netLinks } from './net/course'
import { NetIcon } from './net/Art'
import { terminalLinks } from './terminal/course'
import { TerminalIcon } from './terminal/Art'
import { UxIcon } from './ux/Art'
import { AgentIcon } from './agents/Art'
import { databaseLinks } from './db/course'
import { DbIcon } from './db/Art'
const DatabaseStudio = lazy(() => import('./db/Studio'))
const AgentStudio = lazy(() => import('./agents/Studio'))
const AiStudio = lazy(() => import('./ai/Studio'))
const UxStudio = lazy(() => import('./ux/Studio'))
const HciStudio = lazy(() => import('./hci/Studio'))
const WebStudio = lazy(() => import('./webapp/Studio'))
const CloudStudio = lazy(() => import('./cloud/Studio'))
const HarborStudio = lazy(() => import('./docker/Studio'))
const NativeStudio = lazy(() => import('./native/Studio'))
const CompilerStudio = lazy(() => import('./compiler/Studio'))
const ConcurrencyStudio = lazy(() => import('./concurrency/Studio'))
const GpuStudio = lazy(() => import('./gpu/Studio'))
const CicdStudio = lazy(() => import('./cicd/Studio'))
const GitStudio = lazy(() => import('./git/Studio'))
const BlueprintStudio = lazy(() => import('./blueprint/Studio'))
const SoftwareStudio = lazy(() => import('./software/Studio'))
const NeuralStudio = lazy(() => import('./neural/Studio'))
const VisionStudio = lazy(() => import('./vision/Studio'))
const PicksStudio = lazy(() => import('./picks/Studio'))
const VectorsStudio = lazy(() => import('./vectors/Studio'))
const RetrievalStudio = lazy(() => import('./retrieval/Studio'))
const NlpStudio = lazy(() => import('./nlp/Studio'))
const RlStudio = lazy(() => import('./rl/Studio'))
const QaStudio = lazy(() => import('./qa/Studio'))
const UnixStudio = lazy(() => import('./unix/Studio'))
const RobotStudio = lazy(() => import('./robot/Studio'))
const StructureStudio = lazy(() => import('./structures/Studio'))
const AlgorithmStudio = lazy(() => import('./algorithms/Studio'))
const SecurityStudio = lazy(() => import('./security/Studio'))
const SystemsStudio = lazy(() => import('./systems/Studio'))
const ScaleStudio = lazy(() => import('./scale/Studio'))
const NetworkStudio = lazy(() => import('./networking/Studio'))
const NetStudio = lazy(() => import('./net/Studio'))
const TerminalStudio = lazy(() => import('./terminal/Studio'))
const Studio = lazy(() => import('./design/Studio'))
const ConceptLabs = lazy(() => import('./concepts/Labs'))
const ArchitectureLabs = lazy(() => import('./arch/Labs'))
const OperatingLabs = lazy(() => import('./os/Labs'))
const LanguageLabs = lazy(() => import('./llm/Labs'))
const Python = lazy(() => import('./Python').then((m) => ({ default: m.Python })))
const Playground = lazy(() => import('./run/Playground'))
const labs = [
  [
    'Linear regression',
    'line:3:2',
    'Change the slope of the green line. Can it pass through all four observations?',
    3,
  ],
  [
    'Decision boundary',
    'boundary',
    'Move the cutoff. Blue circles should fall to its left and triangles to its right.',
    4,
  ],
  [
    'Training and validation',
    'capacity:5',
    'Compare training error in orange with validation error in blue as complexity rises.',
    2,
  ],
  [
    'Gradient descent',
    'rate:7:4:2',
    'Choose a learning rate and inspect one update from 7. Aim for the minimum at 4.',
    8,
  ],
  [
    'Nearest neighbors',
    'votes:0',
    'Change the number of voters. See how the predicted class can change as the neighborhood grows.',
    6,
  ],
  [
    'Threshold and recall',
    'cut:0',
    'Select every positive while keeping false alarms low. Positive scores at the cutoff count.',
    5,
  ],
  [
    'Neural network',
    'network',
    'Train a tiny network on four points. Change the task, input and training speed.',
    0,
  ],
  [
    'Code playground',
    'code',
    'Edit and run examples in Python, JavaScript, SQL, HTML, C, the shell and CUDA, or experiment with a Dockerfile, a Kubernetes manifest or a GitHub Actions workflow',
    8,
  ],
] as const
export function Labs({ slug }: { slug?: string }) {
  const index = Number(slug),
    lab = labs[index]
  const sim = systemLabs.find((s) => s.slug === slug)
  const [exercise, pickExercise] = useState(0)
  const unit = labIndex(slug)
  if (slug && /^db-[0-9]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening database…</p>}>
        <DatabaseStudio key={slug} unit={Number(slug.slice(-1))} />
      </Suspense>
    )
  if (slug && /^agent-(\d|1[01])$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <AgentStudio key={slug} unit={Number(slug.slice(6))} />
      </Suspense>
    )
  if (slug && /^blueprint-(\d|1[0-3])$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <BlueprintStudio key={slug} unit={Number(slug.slice(10))} />
      </Suspense>
    )
  if (slug && /^software-(\d|1[0-6])$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <SoftwareStudio key={slug} unit={Number(slug.slice(9))} />
      </Suspense>
    )
  if (slug && /^neural-(\d|1[0-4])$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <NeuralStudio key={slug} unit={Number(slug.slice(7))} />
      </Suspense>
    )
  if (slug && /^vision-\d$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <VisionStudio key={slug} unit={Number(slug.slice(7))} />
      </Suspense>
    )
  if (slug && /^picks-[0-7]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <PicksStudio key={slug} unit={Number(slug.slice(6))} />
      </Suspense>
    )
  if (slug && /^vectors-[0-4]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <VectorsStudio key={slug} unit={Number(slug.slice(8))} />
      </Suspense>
    )
  if (slug && /^retrieval-[0-4]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <RetrievalStudio key={slug} unit={Number(slug.slice(10))} />
      </Suspense>
    )
  if (slug && /^nlp-[0-9]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <NlpStudio key={slug} unit={Number(slug.slice(4))} />
      </Suspense>
    )
  if (slug && /^rl-[0-9]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <RlStudio key={slug} unit={Number(slug.slice(3))} />
      </Suspense>
    )
  if (slug && /^qa-[0-7]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <QaStudio key={slug} unit={Number(slug.slice(3))} />
      </Suspense>
    )
  if (slug && /^unix-[0-9]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <UnixStudio key={slug} unit={Number(slug.slice(5))} />
      </Suspense>
    )
  if (slug && /^structures-(\d|1[0-4])$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <StructureStudio key={slug} unit={Number(slug.slice(11))} />
      </Suspense>
    )
  if (slug && /^algorithms-(\d|1[0-3])$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <AlgorithmStudio key={slug} unit={Number(slug.slice(11))} />
      </Suspense>
    )
  if (slug && /^security-[0-8]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <SecurityStudio key={slug} unit={Number(slug.slice(9))} />
      </Suspense>
    )
  if (slug && /^robot-(?:[0-9]|10)$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <RobotStudio key={slug} unit={Number(slug.slice(6))} />
      </Suspense>
    )
  if (slug && /^systems-(\d|1[0-3])$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <SystemsStudio key={slug} unit={Number(slug.slice(8))} />
      </Suspense>
    )
  if (slug && /^git-[0-5]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <GitStudio key={slug} unit={Number(slug.slice(4))} />
      </Suspense>
    )
  if (slug && /^cicd-[0-5]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <CicdStudio key={slug} unit={Number(slug.slice(5))} />
      </Suspense>
    )
  if (slug && /^gpu-[0-8]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <GpuStudio key={slug} unit={Number(slug.slice(4))} />
      </Suspense>
    )
  if (slug && /^concurrency-[0-7]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <ConcurrencyStudio key={slug} unit={Number(slug.slice(12))} />
      </Suspense>
    )
  if (slug && /^compiler-(\d|1[0-3])$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <CompilerStudio key={slug} unit={Number(slug.slice(9))} />
      </Suspense>
    )
  if (slug && /^native-[0-6]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <NativeStudio key={slug} unit={Number(slug.slice(7))} />
      </Suspense>
    )
  if (slug && /^docker-[0-5]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <HarborStudio key={slug} unit={Number(slug.slice(7))} />
      </Suspense>
    )
  if (slug && /^cloud-[0-9]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <CloudStudio key={slug} unit={Number(slug.slice(6))} />
      </Suspense>
    )
  if (slug && /^web-[0-5]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <WebStudio key={slug} unit={Number(slug.slice(4))} />
      </Suspense>
    )
  if (slug && /^scale-(\d|1[0-4])$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <ScaleStudio key={slug} unit={Number(slug.slice(6))} />
      </Suspense>
    )
  if (slug && /^networking-[0-8]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <NetworkStudio key={slug} unit={Number(slug.slice(11))} />
      </Suspense>
    )
  if (slug && /^net-[0-6]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <NetStudio key={slug} unit={Number(slug.slice(4))} />
      </Suspense>
    )
  if (slug && /^hci-[0-6]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <HciStudio key={slug} unit={Number(slug.slice(4))} />
      </Suspense>
    )
  if (slug && /^terminal-[0-3]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <TerminalStudio key={slug} unit={Number(slug.slice(9))} />
      </Suspense>
    )
  if (slug && /^ux-[0-4]$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <UxStudio key={slug} unit={Number(slug.slice(3))} />
      </Suspense>
    )
  if (slug && /^ai-(\d|1[01])$/.test(slug))
    return (
      <Suspense fallback={<p>Opening interview…</p>}>
        <AiStudio key={slug} unit={Number(slug.slice(3))} />
      </Suspense>
    )
  if (unit >= 0)
    return (
      <Suspense fallback={<p>Opening studio…</p>}>
        <Studio unit={unit} key={slug} />
      </Suspense>
    )
  if (slug === 'simulators' || isSim(slug)) return <Gallery slug={slug} />
  const conceptLab = conceptLabs.findIndex((l) => l[0] === slug)
  if (conceptLab >= 0)
    return (
      <Suspense fallback={<p>Preparing the lab…</p>}>
        <ConceptLabs index={conceptLab} key={slug} />
      </Suspense>
    )
  const archLab = archLabs.findIndex((l) => l[0] === slug)
  if (archLab >= 0)
    return (
      <Suspense fallback={<p>Preparing the lab…</p>}>
        <ArchitectureLabs index={archLab} key={slug} />
      </Suspense>
    )
  const osLab = osLabs.findIndex((l) => l[0] === slug)
  if (osLab >= 0)
    return (
      <Suspense fallback={<p>Preparing the lab…</p>}>
        <OperatingLabs index={osLab} key={slug} />
      </Suspense>
    )
  const languageLab = labMenu.findIndex((l) => l[0] === slug)
  if (languageLab >= 0)
    return (
      <Suspense fallback={<p>Preparing the lab…</p>}>
        <LanguageLabs key={slug} index={languageLab} />
      </Suspense>
    )
  if (slug === 'interviews') {
    const l = dsa.lessons[exercise]
    return (
      <section className="page labpage">
        <button className="maplink" onClick={() => (location.hash = 'labs')}>
          <ArrowLeft />
          All labs
        </button>
        <h1>Interview playground</h1>
        <select
          aria-label="Choose a Python example"
          value={exercise}
          onChange={(e) => pickExercise(+e.target.value)}
        >
          {dsa.units.map((name, i) => (
            <optgroup label={name} key={name}>
              {dsa.lessons.slice(i * 8, i * 8 + 8).map((l, j) => (
                <option key={l.id} value={i * 8 + j}>
                  {i * 8 + j + 1}. {l.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <p>{l.why}</p>
        <Suspense fallback={<p>Preparing Python…</p>}>
          <Python key={l.id} lesson={l} />
        </Suspense>
        <a className="maplink" href={'#lesson/' + l.id}>
          Open lesson
          <ArrowRight />
        </a>
      </section>
    )
  }
  if (sim)
    return (
      <section className="page labpage">
        <button className="maplink" onClick={() => (location.hash = 'labs')}>
          <ArrowLeft />
          All labs
        </button>
        <h1>{sim.name}</h1>
        <p>{sim.intro}</p>
        <sim.Experiment />
      </section>
    )
  if (lab)
    return (
      <section className="page labpage">
        <button className="maplink" onClick={() => (location.hash = 'labs')}>
          <ArrowLeft />
          All labs
        </button>
        <h1>{lab[0]}</h1>
        <p>{lab[2]}</p>
        {lab[1] === 'code' ? (
          <Suspense fallback={<p>Preparing the editor…</p>}>
            <Playground />
          </Suspense>
        ) : lab[1] === 'network' ? (
          <Neural />
        ) : (
          <Sandbox key={index} code={lab[1]} />
        )}
      </section>
    )
  return (
    <section className="page">
      <h1>Labs</h1>
      <p>Try different inputs, inspect the results and rewind without affecting your course progress</p>
      <button className="listitem" onClick={() => (location.hash = 'labs/simulators')}>
        <SystemIcon index={2} icon={SlidersHorizontal} />
        Explore all {Object.keys(sims).length} simulators
        <ChevronRight />
      </button>
      <h2>{databases.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/db-0')}>
        <DbIcon unit={0} /> SQL lab and interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + databases.path)}>
        <Network /> Database concept map <ArrowRight />
      </button>
      <h2>{pipelines.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/cicd-0')}>
        <CicdIcon unit={0} job /> CI/CD interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + pipelines.path)}>
        <Network /> CI/CD concept map <ArrowRight />
      </button>
      <h2>{blueprints.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/blueprint-0')}>
        <BlueprintIcon unit={0} job /> System architecture interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + blueprints.path)}>
        <Network /> System architecture concept map <ArrowRight />
      </button>
      <h2>{software.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/software-0')}>
        <SoftwareIcon unit={0} job /> Software architecture interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + software.path)}>
        <Network /> Software architecture concept map <ArrowRight />
      </button>
      <h2>{neural.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/neural-0')}>
        <NeuralIcon unit={0} job /> Neural networks interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + neural.path)}>
        <Network /> Neural networks concept map <ArrowRight />
      </button>
      <h2>{vision.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/vision-0')}>
        <VisionIcon unit={0} job /> Computer vision interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + vision.path)}>
        <Network /> Computer vision concept map <ArrowRight />
      </button>
      <h2>{picks.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/picks-0')}>
        <PicksIcon unit={0} job /> Recommendation systems interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + picks.path)}>
        <Network /> Recommendation systems concept map <ArrowRight />
      </button>
      <h2>{vectors.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/vectors-0')}>
        <VectorsIcon unit={0} job /> Vector databases interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + vectors.path)}>
        <Network /> Vector databases concept map <ArrowRight />
      </button>
      <h2>{retrieval.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/retrieval-0')}>
        <RetrievalIcon unit={0} job /> Information retrieval interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + retrieval.path)}>
        <Network /> Information retrieval concept map <ArrowRight />
      </button>
      <h2>{nlp.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/nlp-0')}>
        <NlpIcon unit={0} job /> NLP interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + nlp.path)}>
        <Network /> NLP concept map <ArrowRight />
      </button>
      <h2>{rl.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/rl-0')}>
        <RlIcon unit={0} job /> RL interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + rl.path)}>
        <Network /> RL concept map <ArrowRight />
      </button>
      <h2>{qa.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/qa-0')}>
        <QaIcon unit={0} job /> Testing interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + qa.path)}>
        <Network /> Testing concept map <ArrowRight />
      </button>
      <h2>{unix.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/unix-0')}>
        <UnixIcon unit={0} job /> Unix interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + unix.path)}>
        <Network /> Unix concept map <ArrowRight />
      </button>
      <h2>{robot.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/robot-0')}>
        <RobotIcon unit={0} job /> Robot interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + robot.path)}>
        <Network /> Robot concept map <ArrowRight />
      </button>
      <h2>{structures.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/structures-0')}>
        <StructureIcon unit={0} job /> Data structures interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + structures.path)}>
        <Network /> Data structures concept map <ArrowRight />
      </button>
      <h2>{algorithms.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/algorithms-0')}>
        <AlgorithmIcon unit={0} job /> Algorithms interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + algorithms.path)}>
        <Network /> Algorithms 1 concept map <ArrowRight />
      </button>
      <h2>{security.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/security-0')}>
        <SecurityIcon unit={0} job /> Security and privacy interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + security.path)}>
        <Network /> Cybersecurity and Privacy concept map <ArrowRight />
      </button>
      <h2>{versions.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/git-0')}>
        <GitIcon unit={0} job /> Version control interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + versions.path)}>
        <Network /> Version control concept map <ArrowRight />
      </button>
      <h2>{gpu.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/gpu-0')}>
        <GpuIcon unit={0} job /> GPU interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + gpu.path)}>
        <Network /> GPU concept map <ArrowRight />
      </button>
      <h2>{concurrency.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/concurrency-0')}>
        <ConcurrencyIcon unit={0} job /> Concurrency interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + concurrency.path)}>
        <Network /> Concurrency concept map <ArrowRight />
      </button>
      <h2>{compiler.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/compiler-0')}>
        <CompilerIcon unit={0} job /> Compiler interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + compiler.path)}>
        <Network /> Compiler Design concept map <ArrowRight />
      </button>
      <h2>{native.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/native-0')}>
        <NativeIcon unit={0} job /> Cloud-native interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + native.path)}>
        <Network /> Cloud-Native Architecture concept map <ArrowRight />
      </button>
      <h2>{harbor.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/docker-0')}>
        <HarborIcon unit={0} job /> Docker and Kubernetes interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + harbor.path)}>
        <Network /> Docker and Kubernetes concept map <ArrowRight />
      </button>
      <h2>{clouds.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/cloud-0')}>
        <CloudIcon unit={0} job /> Cloud interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + clouds.path)}>
        <Network /> Cloud concept map <ArrowRight />
      </button>
      <h2>{webapps.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/web-0')}>
        <WebIcon unit={0} job /> Web interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + webapps.path)}>
        <Network /> Web concept map <ArrowRight />
      </button>
      <h2>{scale.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/scale-0')}>
        <ScaleIcon unit={0} job /> Scalability interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + scale.path)}>
        <Network /> Scalability concept map <ArrowRight />
      </button>
      <h2>{networks.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/networking-0')}>
        <NetworkIcon unit={0} job /> Networking interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + networks.path)}>
        <Network /> Networking concept map <ArrowRight />
      </button>
      <h2>{internet.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/net-0')}>
        <NetIcon unit={0} job /> Internet interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + internet.path)}>
        <Network /> Internet concept map <ArrowRight />
      </button>
      <h2>{people.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/hci-0')}>
        <HciIcon unit={0} job /> HCI interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + people.path)}>
        <Network /> HCI concept map <ArrowRight />
      </button>
      <h2>{commands.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/terminal-0')}>
        <TerminalIcon unit={0} job={0} /> Terminal interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + commands.path)}>
        <Network /> Terminal concept map <ArrowRight />
      </button>
      <h2>{interfaces.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/ux-0')}>
        <UxIcon unit={0} /> Design interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + interfaces.path)}>
        <Network /> UI/UX concept map <ArrowRight />
      </button>
      <h2>{intelligence.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/ai-0')}>
        <AiIcon unit={0} /> AI interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + intelligence.path)}>
        <Network /> AI concept map <ArrowRight />
      </button>
      <h2>{agents.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/agent-0')}>
        <AgentIcon unit={0} /> Agent interview guide <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + agents.path)}>
        <Network /> Agent concept map <ArrowRight />
      </button>
      <h2>{design.title}</h2>
      {rounds.map((r, unit) => (
        <button key={r.slug} className="listitem" onClick={() => (location.hash = 'labs/' + r.slug)}>
          <DesignArt unit={unit} />
          {r.title}
          <ChevronRight />
        </button>
      ))}
      <button className="maplink" onClick={() => (location.hash = 'map/' + design.path)}>
        <Network />
        System design concept map
        <ArrowRight />
      </button>
      <h2>{concepts.title}</h2>
      {conceptLabs.map(([slug, name], i) => (
        <button key={slug} className="listitem" onClick={() => (location.hash = 'labs/' + slug)}>
          <ConceptArt index={i} />
          {name}
          <ChevronRight />
        </button>
      ))}
      <button className="maplink" onClick={() => (location.hash = 'map/' + concepts.path)}>
        <Network />
        Interview concept map
        <ArrowRight />
      </button>
      <h2>{architecture.title}</h2>
      {archLabs.map(([slug, name], i) => (
        <button key={slug} className="listitem" onClick={() => (location.hash = 'labs/' + slug)}>
          <ArchArt index={i} />
          {name}
          <ChevronRight />
        </button>
      ))}
      <button className="maplink" onClick={() => (location.hash = 'map/' + architecture.path)}>
        <Network />
        Architecture concept map
        <ArrowRight />
      </button>
      <h2>{operating.title}</h2>
      {osLabs.map(([slug, name], i) => (
        <button key={slug} className="listitem" onClick={() => (location.hash = 'labs/' + slug)}>
          <OSArt index={i} />
          {name}
          <ChevronRight />
        </button>
      ))}
      <button className="maplink" onClick={() => (location.hash = 'map/' + operating.path)}>
        <Network />
        OS concept map
        <ArrowRight />
      </button>
      <h2>{language.title}</h2>
      {labMenu.map(([slug, name], i) => (
        <button key={slug} className="listitem" onClick={() => (location.hash = labPath(i))}>
          <LanguageArt index={i} />
          {name}
          <ChevronRight />
        </button>
      ))}
      <button className="maplink" onClick={() => (location.hash = 'map/' + language.path)}>
        <Network />
        LLM concept map
        <ArrowRight />
      </button>
      <h2>{dsa.title}</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/interviews')}>
        <SystemIcon index={1} icon={CodeXml} />
        Interview playground
        <ChevronRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'map/' + dsa.path)}>
        <Network />
        DSA concept map
        <ArrowRight />
      </button>
      <h2>Distributed Systems</h2>
      <button className="listitem" onClick={() => (location.hash = 'labs/systems-0')}>
        <SystemIcon index={6} /> Distributed systems interview guide <ChevronRight />
      </button>
      {systemLabs.map((s, i) => (
        <button key={s.slug} className="listitem" onClick={() => (location.hash = 'labs/' + s.slug)}>
          <SystemIcon index={i} icon={s.icon} />
          {s.name}
          <ChevronRight />
        </button>
      ))}
      <button className="maplink" onClick={() => (location.hash = 'map/' + systems.path)}>
        <Network />
        Distributed Systems concept map
        <ArrowRight />
      </button>
      <h2>Machine Learning</h2>
      {labs.map(([name, , , art], i) => (
        <button key={name} className="listitem" onClick={() => (location.hash = 'labs/' + i)}>
          <Art i={art} />
          {name}
          <ChevronRight />
        </button>
      ))}
      <button className="maplink" onClick={() => (location.hash = 'map')}>
        <Network />
        Concept map
        <ArrowRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'studio')}>
        Make your own page
        <ArrowRight />
      </button>
    </section>
  )
}
const machineLinks = [
  [1, 2, 4],
  [5, 9],
  [3, 5],
  [4, 5],
  [6, 7, 9],
  [6, 7, 8, 9],
  [9, 10],
  [8, 9],
  [10],
  [10],
  [],
]
const interviewLinks = [
  [1, 3, 4],
  [2, 3, 6, 9],
  [3, 4, 10],
  [6, 9, 10],
  [5, 7],
  [6, 7, 8],
  [7, 9, 10],
  [8, 9, 10],
  [9, 10],
  [10],
  [],
]
const systemsLinks = [
  [1, 2, 8, 12],
  [3, 9, 10],
  [3, 5],
  [5, 7, 9],
  [5, 12],
  [6, 13],
  [7, 11, 13],
  [8, 13],
  [9, 12],
  [10, 13],
  [11, 12],
  [13],
  [13],
  [],
]
export function ConceptMap({ begin, course }: { begin: (id: number) => void; course: Course }) {
  const { units, lessons } = course
  const links =
    course === databases
      ? databaseLinks
      : course === versions
        ? gitLinks
        : course === blueprints
          ? blueprintLinks
          : course === software
            ? softwareLinks
            : course === neural
              ? neuralLinks
              : course === vision
                ? visionLinks
                : course === pipelines
                  ? cicdLinks
                  : course === gpu
                    ? gpuLinks
                    : course === concurrency
                      ? concurrencyLinks
                      : course === compiler
                        ? compilerLinks
                        : course === native
                          ? nativeLinks
                          : course === harbor
                            ? harborLinks
                            : course === clouds
                              ? cloudLinks
                              : course === webapps
                                ? webLinks
                                : course === scale
                                  ? scaleLinks
                                  : course === networks
                                    ? networkLinks
                                    : course === internet
                                      ? netLinks
                                      : course === people
                                        ? hciLinks
                                        : course === commands
                                          ? terminalLinks
                                          : course === interfaces
                                            ? uxLinks
                                            : course === intelligence
                                              ? aiLinks
                                              : course === agents
                                                ? agentLinks
                                                : course === design
                                                  ? designLinks
                                                  : course === concepts
                                                    ? conceptLinks
                                                    : course === architecture
                                                      ? archLinks
                                                      : course === operating
                                                        ? osLinks
                                                        : course === language
                                                          ? languageLinks
                                                          : course === dsa
                                                            ? interviewLinks
                                                            : course === systems
                                                              ? systemsLinks
                                                              : course === picks
                                                                ? picksLinks
                                                                : course === vectors
                                                                  ? vectorsLinks
                                                                  : course === retrieval
                                                                    ? retrievalLinks
                                                                    : course === nlp
                                                                      ? nlpLinks
                                                                      : course === rl
                                                                        ? rlLinks
                                                                        : course === qa
                                                                          ? qaLinks
                                                                          : course === unix
                                                                            ? unixLinks
                                                                            : course === robot
                                                                              ? robotLinks
                                                                              : course === structures
                                                                                ? structuresLinks
                                                                                : course === algorithms
                                                                                  ? algorithmsLinks
                                                                                  : course === security
                                                                                    ? securityLinks
                                                                                    : machineLinks
  const [focus, pick] = useState(0)
  const node = (i: number) => (
    <button key={i} onClick={() => pick(i)}>
      {units[i]}
    </button>
  )
  return (
    <section className="page">
      <h1>Concept map</h1>
      <p>Follow the connections between {course.title} units</p>
      <select aria-label="Choose a concept" value={focus} onChange={(e) => pick(+e.target.value)}>
        {units.map((u, i) => (
          <option value={i} key={u}>
            {u}
          </option>
        ))}
      </select>
      <div className="tree">
        {!!focus && (
          <>
            <small>Builds on</small>
            <div>{links.flatMap((targets, i) => (targets.includes(focus) ? [node(i)] : []))}</div>
            <span />
          </>
        )}
        <button className="pill" onClick={() => begin(lessons.find((l) => l.unit === focus)!.id)}>
          {units[focus]}
          <ArrowRight />
        </button>
        {links[focus].length > 0 && (
          <>
            <span />
            <div>{links[focus].map(node)}</div>
            <small>Leads to</small>
          </>
        )}
      </div>
    </section>
  )
}
