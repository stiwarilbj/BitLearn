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
  intro: 'Learn how machines find patterns in data and make predictions.',
}
export const systems = {
  path: 'distributed-systems',
  title: 'Distributed Systems',
  lessons: systemsLessons,
  units: systemsUnits,
  art: './servers.webp',
  alt: 'Three colorful servers exchanging messages over a network',
  intro: 'Explore how computers work together when messages arrive late or go missing.',
}
export const dsa = {
  path: 'dsa-to-pass-interviews',
  title: 'DSA to Pass Interviews',
  lessons: interviews,
  units: interviewUnits,
  art: './interviews.webp',
  alt: 'A magnifying glass inspecting a colorful binary search tree',
  intro:
    'Solve interview problems visually, trace Python step by step and explain why your solution works.',
}
export const language = {
  path: 'large-language-models',
  title: 'Large Language Models',
  lessons: languageLessons,
  units: languageUnits,
  art: './language.webp',
  alt: 'A purple speech bubble with connected neural layers and colorful tokens',
  intro:
    'Follow a token through a transformer, train a tiny model and see how a prompt becomes an answer.',
}
export const operating = {
  path: 'operating-systems',
  title: 'Operating Systems',
  lessons: osLessons,
  units: osUnits,
  art: './operating.webp',
  alt: 'A mint desktop computer with two open windows and a golden gear',
  intro:
    'Follow a keystroke through the kernel. Schedule tasks, map memory and recover files after a crash.',
}
export const architecture = {
  path: 'computer-architecture',
  title: 'Computer Architecture',
  lessons: archLessons,
  units: archUnits,
  art: './architecture.webp',
  alt: 'A blue processor with four colorful cores and golden pins',
  intro: 'Flip bits, build an adder and step through a processor. Find out what makes a computer fast.',
}
export const concepts = {
  path: 'cs-concepts-for-technical-interviews',
  title: 'CS Concepts for Technical Interviews',
  lessons: conceptLessons,
  units: conceptUnits,
  art: './concepts.webp',
  alt: 'A golden question bubble and a mint bubble with a branching diagram',
  intro:
    'See how software works, from threads to security, and how to explain it when somebody asks in an interview.',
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
    'Design eight real-world systems. Trace requests, estimate capacity and defend your choices when requirements change.',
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
    'Run an agent loop, give it tools and memory, break it on purpose and design twelve real systems like in an interview.',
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
    'Query a real shop database. Follow a lookup through an index, race two buyers and restore a ledger after a crash.',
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
    'Find ways, win games, fit timetables, weigh clues and learn from rewards. Build each method, then find out where it fails.',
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
    'See where the eye lands, watch buyers give up on a form, listen to a page, and repair screens until they work for everyone.',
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
    'Type real commands into a Linux shell that can’t break anything. Walk through folders, join small tools with pipes, and write scripts that work for you.',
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
    'Test your own eyes, attention and memory, predict how long a task takes, make a drug pump safe, and run studies you can trust.',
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
    'Follow one click through cables, addresses, names and locks, talk to servers by hand, and make a page that opens in a tunnel.',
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
    'Look inside the network: signals, switches, routes, queues and data centers. Build each one, break it, and find the fault.',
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
    'Stay fast in a crowd, keep burglars out, and keep going when something breaks. Three skills that every running service needs.',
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
    'See what happens between a click and a picture. Build pages that listen, remember, talk to a server, and stay quick on an old phone.',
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
export const clouds = {
  path: 'cloud-computing',
  title: 'Cloud Computing',
  lessons: cloudLessons,
  units: cloudUnits,
  art: './cloud.webp',
  alt: 'A friendly cloud with three small houses full of servers, a price tag and a key',
  intro:
    'Rent a computer by the second, keep files where nothing gets lost, and read the bill. Learn what the cloud does for you, and what it leaves to you.',
}
export const harbor = {
  path: 'docker-and-kubernetes',
  title: 'Docker and Kubernetes',
  lessons: harborLessons,
  units: harborUnits,
  art: './docker.webp',
  alt: 'A small harbor with colorful shipping containers, a friendly crane and a beehive on the dock',
  intro:
    'Pack a program into a box that runs anywhere, then let a crew of machines keep it alive. You’ll type the real commands and read the real errors.',
}
export const native = {
  path: 'cloud-native-architecture',
  title: 'Cloud-Native Architecture',
  lessons: nativeLessons,
  units: nativeUnits,
  art: './native.webp',
  alt: 'A flower stand whose colorful pots are connected by one green vine, with a small cloud watering them',
  intro:
    'Split a flower shop into parts that can fail, grow and change on their own. Draw the borders, let the parts talk, and keep the bouquets moving on the busiest night of the year.',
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
    'Build a compiler for a lighthouse. Cut letters into words, words into trees and trees into machine code, make it all faster without changing a single flash, and watch every step while it happens.',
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
    'Two hands, one stage, and nobody has said who goes first. Play every possible show of a small puppet theater, find the ones that go wrong, and fix them with locks, cues, letters and one person with many puppets.',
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
    'Eight million stones for the wall of a new station, and a crew of thousands that all follow the same recipe. Write real kernels, watch every lane of a warp, fill the trolleys from the warehouse, and find out why a GPU is quick, and when it isn’t.',
}
export function isGpu(l: Lesson): l is GpuLesson {
  return 'gpu' in l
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
