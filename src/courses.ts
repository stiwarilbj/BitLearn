import { designLessons, type DesignLesson } from './design/course.ts'
import { designUnits } from './design/cases.ts'
import { conceptUnits, conceptLessons, type ConceptLesson } from './concepts/course.ts'
import { archUnits, archLessons, type ArchLesson } from './arch/course.ts'
import { osUnits, osLessons, type OperatingLesson } from './os/course.ts'
import { languageUnits, languageLessons } from './llm/course.ts'
import type { LanguageLesson } from './llm/model.ts'
import { interviews, interviewUnits } from './dsa/course.ts'
import type { Interview } from './dsa/model.ts'
import { lessons, units, type Lesson } from './course.ts'
import { systemsLessons, systemsUnits, type SystemsLesson } from './distributed.ts'
export const machine = {
  path: 'learn',
  title: 'Machine Learning',
  lessons,
  units,
  art: './machine.webp',
  alt: 'A machine sorting blue spheres, golden cubes and coral pyramids',
  intro: 'Learn how machines find patterns in data and make predictions',
}
export const systems = {
  path: 'distributed-systems',
  title: 'Distributed Systems',
  lessons: systemsLessons,
  units: systemsUnits,
  art: './servers.webp',
  alt: 'Three colorful servers exchanging messages over a network',
  intro: 'Explore how computers work together when messages arrive late or go missing',
}
export const dsa = {
  path: 'dsa-to-pass-interviews',
  title: 'DSA to Pass Interviews',
  lessons: interviews,
  units: interviewUnits,
  art: './interviews.webp',
  alt: 'A magnifying glass inspecting a colorful binary search tree',
  intro:
    'Solve interview problems visually, trace Python step by step and explain why your solution works',
}
export const language = {
  path: 'large-language-models',
  title: 'Large Language Models',
  lessons: languageLessons,
  units: languageUnits,
  art: './language.webp',
  alt: 'A purple speech bubble with connected neural layers and colorful tokens',
  intro:
    'Follow a token through a transformer, train a tiny model and see how a prompt becomes an answer',
}
export const operating = {
  path: 'operating-systems',
  title: 'Operating Systems',
  lessons: osLessons,
  units: osUnits,
  art: './operating.webp',
  alt: 'A mint desktop computer with two open windows and a golden gear',
  intro:
    'Follow a keystroke through the kernel, schedule tasks, map memory and recover files after a crash',
}
export const architecture = {
  path: 'computer-architecture',
  title: 'Computer Architecture',
  lessons: archLessons,
  units: archUnits,
  art: './architecture.webp',
  alt: 'A blue processor with four colorful cores and golden pins',
  intro: 'Flip bits, build an adder and step through a processor to see what makes a computer fast',
}
export const concepts = {
  path: 'cs-concepts-for-technical-interviews',
  title: 'CS Concepts for Technical Interviews',
  lessons: conceptLessons,
  units: conceptUnits,
  art: './concepts.webp',
  alt: 'A golden question bubble and a mint bubble with a branching diagram',
  intro:
    'See how software works, from threads to security, and how to explain it when somebody asks in an interview',
}
export function isConcept(l: Lesson): l is ConceptLesson {
  return 'followup' in l
}
export const design = {
  path: 'system-design-interviews',
  title: 'System Design Interviews',
  lessons: designLessons,
  units: designUnits,
  art: './design.webp',
  alt: 'A system diagram on a whiteboard with a database and pencil',
  intro:
    'Design eight real-world systems by tracing requests, estimating capacity and defending your choices as requirements change',
}
export function isDesign(l: Lesson): l is DesignLesson {
  return 'design' in l
}
import { agentLessons, agentUnits, type AgentLesson } from './agents/course.ts'
export const agents = {
  path: 'ai-agents-and-agentic-systems',
  title: 'AI Agents and Agentic Systems',
  lessons: agentLessons,
  units: agentUnits,
  art: './agents.webp',
  alt: 'A mint robot with a gold wrench and a purple checklist',
  intro:
    'Run an agent loop, give it tools and memory, break it on purpose and design twelve real systems like in an interview',
}
export function isAgent(l: Lesson): l is AgentLesson {
  return 'agent' in l
}
import { databaseLessons, databaseUnits, type DatabaseLesson } from './db/course.ts'
export const databases = {
  path: 'databases-and-management',
  title: 'Databases & Management',
  lessons: databaseLessons,
  units: databaseUnits,
  art: './database.webp',
  alt: 'Three blue and mint database pages with a golden key and a violet table',
  intro:
    'Query a real shop database as you trace an index lookup, race two buyers and restore a ledger after a crash',
}
export function isDatabase(l: Lesson): l is DatabaseLesson {
  return 'database' in l
}
import { aiLessons, aiUnits, type AiLesson } from './ai/course.ts'
export const intelligence = {
  path: 'artificial-intelligence',
  title: 'Artificial Intelligence',
  lessons: aiLessons,
  units: aiUnits,
  art: './ai.webp',
  alt: 'A violet chess knight on a board with a glowing path through a maze',
  intro:
    'Build methods that find routes, win games, fit timetables, weigh clues and learn from rewards, then see where they fail',
}
export function isAi(l: Lesson): l is AiLesson {
  return 'ai' in l
}
import { uxLessons, uxUnits, type UxLesson } from './ux/course.ts'
export const interfaces = {
  path: 'ui-ux-principles',
  title: 'UI/UX Principles',
  lessons: uxLessons,
  units: uxUnits,
  art: './ux.webp',
  alt: 'A tilted orange phone with floating buttons, a slider and a large blue cursor',
  intro:
    'See where the eye lands, watch buyers give up on a form, listen to a page, and repair screens until they work for everyone',
}
export function isUx(l: Lesson): l is UxLesson {
  return 'ux' in l
}
import { terminalLessons, terminalUnits, type TerminalLesson } from './terminal/course.ts'
export const commands = {
  path: 'terminal-commands',
  title: 'Terminal Commands',
  lessons: terminalLessons,
  units: terminalUnits,
  art: './terminal.webp',
  alt: 'A dark terminal window with a glowing prompt, next to a yellow folder and a green pipe',
  intro:
    'Type real commands in a safe Linux shell to explore folders, connect tools with pipes and write scripts',
}
export function isTerminal(l: Lesson): l is TerminalLesson {
  return 'terminal' in l
}
import { hciLessons, hciUnits, type HciLesson } from './hci/course.ts'
export const people = {
  path: 'human-computer-interaction',
  title: 'Human–Computer Interaction',
  lessons: hciLessons,
  units: hciUnits,
  art: './hci.webp',
  alt: 'A head in profile with a glowing brain, an eye that looks at a button, and a hand that presses it',
  intro:
    'Test your own eyes, attention and memory, predict how long a task takes, make a drug pump safe, and run studies you can trust',
}
export function isHci(l: Lesson): l is HciLesson {
  return 'hci' in l
}
import { netLessons, netUnits, type NetLesson } from './net/course.ts'
export const internet = {
  path: 'internet-fundamentals',
  title: 'Internet Fundamentals',
  lessons: netLessons,
  units: netUnits,
  art: './internet.webp',
  alt: 'A globe with glowing cables between cities, a small router, and an envelope on its way',
  intro:
    'Follow one click through cables, addresses, names and locks, talk to servers by hand, and make a page that opens in a tunnel',
}
export function isNet(l: Lesson): l is NetLesson {
  return 'net' in l
}
import { networkLessons, networkUnits, type NetworkLesson } from './networking/course.ts'
export const networks = {
  path: 'networking',
  title: 'Networking',
  lessons: networkLessons,
  units: networkUnits,
  art: './networking.webp',
  alt: 'Two network switches with colorful cables, and small parcels traveling along them',
  intro:
    'Build and break parts of a network to see how signals, switches, routes, queues and data centers work together',
}
export function isNetwork(l: Lesson): l is NetworkLesson {
  return 'network' in l
}
import { scaleLessons, scaleParts, scaleUnits, type ScaleLesson } from './scale/course.ts'
export const scale = {
  path: 'scalability-security-and-reliability',
  title: 'Scalability, Security and Reliability',
  lessons: scaleLessons,
  units: scaleUnits,
  parts: scaleParts,
  art: './scale.webp',
  alt: 'Three growing towers of servers, a purple shield with a keyhole and an orange life ring',
  intro:
    'Learn to keep services fast under load, protect them from attackers and recover when they break',
}
export function isScale(l: Lesson): l is ScaleLesson {
  return 'scale' in l
}
import { webLessons, webUnits, type WebLesson } from './webapp/course.ts'
export const webapps = {
  path: 'web-applications',
  title: 'Web Applications',
  lessons: webLessons,
  units: webUnits,
  art: './webapp.webp',
  alt: 'A browser window with a small table set for dinner, a mouse pointer and a stack of colored boxes',
  intro:
    'Build pages that respond to clicks, remember your choices and talk to a server while staying quick on an old phone',
}
export function isWebApp(l: Lesson): l is WebLesson {
  return 'webapp' in l
}
import { cloudLessons, cloudUnits, type CloudLesson } from './cloud/course.ts'
import { harborLessons, harborUnits, type HarborLesson } from './docker/course.ts'
import { nativeLessons, nativeUnits, type NativeLesson } from './native/course.ts'
import { compilerLessons, compilerUnits, type CompilerLesson } from './compiler/course.ts'
import { concurrencyLessons, concurrencyUnits, type ConcurrencyLesson } from './concurrency/course.ts'
import { gpuLessons, gpuUnits, type GpuLesson } from './gpu/course.ts'
import { cicdLessons, cicdUnits, type CicdLesson } from './cicd/course.ts'
import { gitLessons, gitUnits, type GitLesson } from './git/course.ts'
import { blueprintLessons, blueprintUnits, type BlueprintLesson } from './blueprint/course.ts'
import { softwareLessons, softwareUnits, type SoftwareLesson } from './software/course.ts'
import { neuralLessons, neuralUnits, type NeuralLesson } from './neural/course.ts'
import { visionLessons, visionUnits, type VisionLesson } from './vision/course.ts'
import { picksLessons, picksUnits, type PicksLesson } from './picks/course.ts'
import { vectorsLessons, vectorsUnits, type VectorsLesson } from './vectors/course.ts'
import { retrievalLessons, retrievalUnits, type RetrievalLesson } from './retrieval/course.ts'
import { nlpLessons, nlpUnits, type NlpLesson } from './nlp/course.ts'
import { rlLessons, rlUnits, type RlLesson } from './rl/course.ts'
import { qaLessons, qaUnits, type QaLesson } from './qa/course.ts'
import { unixLessons, unixUnits, type UnixLesson } from './unix/course.ts'
import { robotLessons, robotUnits, type RobotLesson } from './robot/course.ts'
import { structuresLessons, structuresUnits, type StructureLesson } from './structures/course.ts'
import { algorithmsLessons, algorithmsUnits, type AlgorithmLesson } from './algorithms/course.ts'
import { securityLessons, securityUnits, type SecurityLesson } from './security/course.ts'
export const clouds = {
  path: 'cloud-computing',
  title: 'Cloud Computing',
  lessons: cloudLessons,
  units: cloudUnits,
  art: './cloud.webp',
  alt: 'A friendly cloud with three small houses full of servers, a price tag and a key',
  intro:
    'Rent compute by the second, store files safely and read the bill to see what the cloud handles and what you still need to manage',
}
export const harbor = {
  path: 'docker-and-kubernetes',
  title: 'Docker and Kubernetes',
  lessons: harborLessons,
  units: harborUnits,
  art: './docker.webp',
  alt: 'A small harbor with colorful shipping containers, a friendly crane and a beehive on the dock',
  intro:
    'Type real commands and read real errors as you pack a program into a container and keep it running across machines',
}
export const native = {
  path: 'cloud-native-architecture',
  title: 'Cloud-Native Architecture',
  lessons: nativeLessons,
  units: nativeUnits,
  art: './native.webp',
  alt: 'A flower stand whose colorful pots are connected by one green vine, with a small cloud watering them',
  intro:
    'Keep bouquets moving on a flower shop’s busiest night by splitting it into parts that can fail, grow and communicate independently',
}
export function isNative(l: Lesson): l is NativeLesson {
  return 'native' in l
}
export const compiler = {
  path: 'compiler-design',
  title: 'Compiler Design',
  lessons: compilerLessons,
  units: compilerUnits,
  art: './compiler.webp',
  alt: 'A friendly lighthouse whose beam turns a small tree of code into light, with a fish jumping out of the sea',
  intro:
    'Build a lighthouse compiler that turns letters into words, words into trees and trees into machine code, then watch the code speed up without changing a single flash',
}
export function isCompiler(l: Lesson): l is CompilerLesson {
  return 'compiler' in l
}
export const concurrency = {
  path: 'concurrency',
  title: 'Concurrency',
  lessons: concurrencyLessons,
  units: concurrencyUnits,
  art: './concurrency.webp',
  alt: 'A small puppet theater with a fox and a king on strings, held by two hands from above',
  intro:
    'Run a puppet show in every possible order to find what goes wrong and fix it with locks, cues, messages and a performer juggling several roles',
}
export function isConcurrency(l: Lesson): l is ConcurrencyLesson {
  return 'concurrency' in l
}
export const gpu = {
  path: 'gpu',
  title: 'GPU Architecture and Parallel Computing',
  lessons: gpuLessons,
  units: gpuUnits,
  art: './gpu.webp',
  alt: 'A fish made of colorful mosaic stones, and small robot arms that lay the last ones together',
  intro:
    'Write CUDA C kernels and watch warps and memory in action as a crew of thousands assembles a mosaic of eight million stones',
}
export function isGpu(l: Lesson): l is GpuLesson {
  return 'gpu' in l
}
export const pipelines = {
  path: 'ci-cd',
  title: 'CI/CD',
  lessons: cicdLessons,
  units: cicdUnits,
  art: './cicd.webp',
  alt: 'Three colorful cable car cabins on their way up a snowy mountain, one of them with a package',
  intro:
    'Write workflow files, watch every job run, and bring small changes safely up a mountain, from the first test to the last guest',
}
export function isCicd(l: Lesson): l is CicdLesson {
  return 'cicd' in l
}
export const versions = {
  path: 'git',
  title: 'Version Control — Git and GitHub',
  lessons: gitLessons,
  units: gitUnits,
  art: './git.webp',
  alt: 'A smiling cassette, and above it two versions of a song that split up and come back together',
  intro: 'Get lost work back, bring two versions together, and share your songs without losing a line',
}
export function isGit(l: Lesson): l is GitLesson {
  return 'git' in l
}
export const blueprints = {
  path: 'distributed-systems-architecture-and-design',
  title: 'Distributed Systems Architecture and Design',
  lessons: blueprintLessons,
  units: blueprintUnits,
  art: './blueprint.webp',
  alt: 'Observatories on five mountains, and light that travels between them at night',
  intro: 'Build the stores, logs and schedulers behind large systems, and know why they hold',
}
export function isBlueprint(l: Lesson): l is BlueprintLesson {
  return 'blueprint' in l
}
export const software = {
  path: 'software-architecture',
  title: 'Software Architecture',
  lessons: softwareLessons,
  units: softwareUnits,
  art: './software.svg',
  alt: 'Three colorful modules snap together into a smiling workshop',
  intro: 'Decide where code belongs, make change cheaper and defend your design in a review',
}
export function isSoftware(l: Lesson): l is SoftwareLesson {
  return 'software' in l
}
export const neural = {
  path: 'neural-networks',
  title: 'Neural Networks',
  lessons: neuralLessons,
  units: neuralUnits,
  art: './neural.svg',
  alt: 'Two light signals travel through a row of smiling neurons',
  intro:
    'Wire a network, trace gradients through it and train it to recognize patterns in pictures, words and signals',
}
export function isNeural(l: Lesson): l is NeuralLesson {
  return 'neural' in l
}
export const vision = {
  path: 'computer-vision',
  title: 'Computer Vision',
  lessons: visionLessons,
  units: visionUnits,
  art: './vision.svg',
  alt: 'A smiling camera framing a mountain sunrise',
  intro:
    'Turn light into pixels, measure depth with two cameras and follow objects through a moving scene',
}
export function isVision(l: Lesson): l is VisionLesson {
  return 'vision' in l
}
export const picks = {
  path: 'recommendation-systems',
  title: 'Recommendation Systems',
  lessons: picksLessons,
  units: picksUnits,
  art: './picks.svg',
  alt: 'A smiling stack of illustrated books with a heart bookmark',
  intro:
    'Build a personalized bookshelf, discover hidden tastes and test whether a ranking change helps readers',
}
export function isPicks(l: Lesson): l is PicksLesson {
  return 'picks' in l
}
export const vectors = {
  path: 'vector-databases',
  title: 'Vector Databases',
  lessons: vectorsLessons,
  units: vectorsUnits,
  art: './vectors.svg',
  alt: 'A smiling database tracing the closest points through a magnifying glass',
  intro:
    'Find the nearest match, follow a graph search and tune a live index for speed, accuracy and freshness',
}
export function isVectors(l: Lesson): l is VectorsLesson {
  return 'vectors' in l
}
export const retrieval = {
  path: 'information-retrieval-and-search-engines',
  title: 'Information Retrieval and Search Engines',
  lessons: retrievalLessons,
  units: retrievalUnits,
  art: './retrieval.svg',
  alt: 'A bright search window with a smiling magnifying glass and a star',
  intro:
    'Build a search engine for a night sky archive, trace the matches and measure what readers find',
}
export function isRetrieval(l: Lesson): l is RetrievalLesson {
  return 'retrieval' in l
}
export const nlp = {
  path: 'natural-language-processing',
  title: 'Natural Language Processing',
  lessons: nlpLessons,
  units: nlpUnits,
  art: './nlp.svg',
  alt: 'Two smiling speech bubbles sharing a small yellow spark',
  intro: 'Follow a message from raw text to meaning, train a tagger and decode a translation',
}
export function isNlp(l: Lesson): l is NlpLesson {
  return 'nlp' in l
}
export const rl = {
  path: 'reinforcement-learning',
  title: 'Reinforcement Learning',
  lessons: rlLessons,
  units: rlUnits,
  art: './rl.svg',
  alt: 'A yellow rover following a path to a checkered flag',
  intro: 'Guide a rover across a crater, learn from rewards and decide when to trust a policy',
}
export function isRl(l: Lesson): l is RlLesson {
  return 'rl' in l
}
export const qa = {
  path: 'software-testing',
  title: 'Software Testing',
  lessons: qaLessons,
  units: qaUnits,
  art: './qa.svg',
  alt: 'A magnifying glass finding a bug on a train ticket',
  intro: 'Test a railway booking system, reproduce failures and decide when to ship',
}
export function isQa(l: Lesson): l is QaLesson {
  return 'qa' in l
}
export const unix = {
  path: 'linux-and-unix-internals',
  title: 'Linux and Unix Internals',
  lessons: unixLessons,
  units: unixUnits,
  art: './unix.svg',
  alt: 'A penguin peeking over a terminal with colorful pipes',
  intro: 'Trace a system call, connect processes and debug a stalled service',
}
export function isUnix(l: Lesson): l is UnixLesson {
  return 'unix' in l
}
export const robot = {
  path: 'robotics-and-embedded-systems',
  title: 'Robotics and Embedded Systems',
  lessons: robotLessons,
  units: robotUnits,
  art: './robot.svg',
  alt: 'A turquoise rover lifting a gold cube with an articulated arm',
  intro: 'Turn sensor readings into motion, steer a rover and debug its control loop',
}
export function isRobot(l: Lesson): l is RobotLesson {
  return 'robot' in l
}
export const structures = {
  path: 'data-structures',
  title: 'Data Structures',
  lessons: structuresLessons,
  units: structuresUnits,
  art: './structures.svg',
  alt: 'A teddy bear peeking out of a cabinet with colorful drawers, next to a red umbrella',
  intro: 'Build shelves, chains, lockers and trees that find anything again in a few steps',
}
export function isStructure(l: Lesson): l is StructureLesson {
  return 'structure' in l
}
export const algorithms = {
  path: 'algorithms-1',
  title: 'Algorithms 1',
  lessons: algorithmsLessons,
  units: algorithmsUnits,
  art: './algorithms.svg',
  alt: 'A white rabbit in a top hat on a small stage, between two playing cards and a magic wand',
  intro: 'Learn tricks that always work, see why, and count what each of them costs',
}
export function isAlgorithm(l: Lesson): l is AlgorithmLesson {
  return 'algorithm' in l
}
export const security = {
  path: 'cybersecurity-and-privacy',
  title: 'Cybersecurity and Privacy',
  lessons: securityLessons,
  units: securityUnits,
  art: './security.svg',
  alt: 'A marabou stork by a lake, with the key to a hotel room hanging from its large beak',
  intro: 'Keep secrets, notice break-ins, and build things that don’t need to know everything',
}
export function isSecurity(l: Lesson): l is SecurityLesson {
  return 'security' in l
}
export function isHarbor(l: Lesson): l is HarborLesson {
  return 'harbor' in l
}
export function isCloud(l: Lesson): l is CloudLesson {
  return 'cloud' in l
}
export const courses = [
  machine,
  systems,
  dsa,
  language,
  operating,
  architecture,
  concepts,
  design,
  agents,
  databases,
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
]
export type Course = (typeof courses)[number]
export const allLessons = [
  ...lessons,
  ...systemsLessons,
  ...interviews,
  ...languageLessons,
  ...osLessons,
  ...archLessons,
  ...conceptLessons,
  ...designLessons,
  ...agentLessons,
  ...databaseLessons,
  ...aiLessons,
  ...uxLessons,
  ...terminalLessons,
  ...hciLessons,
  ...netLessons,
  ...networkLessons,
  ...scaleLessons,
  ...webLessons,
  ...cloudLessons,
  ...harborLessons,
  ...nativeLessons,
  ...compilerLessons,
  ...concurrencyLessons,
  ...gpuLessons,
  ...cicdLessons,
  ...gitLessons,
  ...blueprintLessons,
  ...softwareLessons,
  ...neuralLessons,
  ...visionLessons,
  ...picksLessons,
  ...vectorsLessons,
  ...retrievalLessons,
  ...nlpLessons,
  ...rlLessons,
  ...qaLessons,
  ...unixLessons,
  ...robotLessons,
  ...structuresLessons,
  ...algorithmsLessons,
  ...securityLessons,
  // Courses can grow, so new lessons may have higher numbers than the next course.
].sort((a, b) => a.id - b.id)
export function isSystem(l: Lesson): l is SystemsLesson {
  return 'drill' in l
}
export function isInterview(l: Lesson): l is Interview {
  return 'action' in l
}
export function isLanguage(l: Lesson): l is LanguageLesson {
  return isVisual(l) && !isOperating(l) && !isArchitecture(l) && !isConcept(l) && !isDesign(l)
}
export function isVisual(l: Lesson): l is LanguageLesson {
  return 'demo' in l
}
export function isArchitecture(l: Lesson): l is ArchLesson {
  return 'arch' in l
}
export function isOperating(l: Lesson): l is OperatingLesson {
  return 'os' in l
}
export function courseOf(id?: number) {
  const lesson = id ? allLessons[id - 1] : undefined
  if (!lesson) return machine
  if (isCloud(lesson)) return clouds
  if (isHarbor(lesson)) return harbor
  if (isNative(lesson)) return native
  if (isCompiler(lesson)) return compiler
  if (isConcurrency(lesson)) return concurrency
  if (isGpu(lesson)) return gpu
  if (isCicd(lesson)) return pipelines
  if (isGit(lesson)) return versions
  if (isBlueprint(lesson)) return blueprints
  if (isSoftware(lesson)) return software
  if (isNeural(lesson)) return neural
  if (isVision(lesson)) return vision
  if (isPicks(lesson)) return picks
  if (isVectors(lesson)) return vectors
  if (isRetrieval(lesson)) return retrieval
  if (isNlp(lesson)) return nlp
  if (isRl(lesson)) return rl
  if (isQa(lesson)) return qa
  if (isUnix(lesson)) return unix
  if (isRobot(lesson)) return robot
  if (isStructure(lesson)) return structures
  if (isAlgorithm(lesson)) return algorithms
  if (isSecurity(lesson)) return security
  if (isWebApp(lesson)) return webapps
  if (isScale(lesson)) return scale
  if (isNetwork(lesson)) return networks
  if (isNet(lesson)) return internet
  if (isHci(lesson)) return people
  if (isTerminal(lesson)) return commands
  if (isUx(lesson)) return interfaces
  if (isAi(lesson)) return intelligence
  if (isDatabase(lesson)) return databases
  if (isAgent(lesson)) return agents
  return isDesign(lesson)
    ? design
    : isConcept(lesson)
      ? concepts
      : isArchitecture(lesson)
        ? architecture
        : isOperating(lesson)
          ? operating
          : isLanguage(lesson)
            ? language
            : isInterview(lesson)
              ? dsa
              : isSystem(lesson)
                ? systems
                : machine
}
export function isLast(id: number) {
  return courseOf(id).lessons.at(-1)?.id === id
}
