import type { Taught } from './model.ts'

// The explanation pages of one course, and definitions for the terms marked in them.
export type Shelf = { taught: Record<number, Taught>; terms: Record<string, string> }
// Courses by path. Each one downloads when its first lesson opens.
const shelves: Record<string, () => Promise<Shelf>> = {
  'cloud-computing': () => import('../cloud/pages/index.ts'),
  'docker-and-kubernetes': () => import('../docker/pages/index.ts'),
  'cloud-native-architecture': () => import('../native/pages/index.ts'),
  'compiler-design': () => import('../compiler/pages/index.ts'),
  concurrency: () => import('../concurrency/pages/index.ts'),
  gpu: () => import('../gpu/pages/index.ts'),
  'ci-cd': () => import('../cicd/pages/index.ts'),
  git: () => import('../git/pages/index.ts'),
  'distributed-systems-architecture-and-design': () => import('../blueprint/pages/index.ts'),
  'software-architecture': () => import('../software/pages/index.ts'),
  'neural-networks': () => import('../neural/pages.ts'),
  'computer-vision': () => import('../vision/pages.ts'),
  'recommendation-systems': () => import('../picks/pages.ts'),
  'vector-databases': () => import('../vectors/pages.ts'),
  'information-retrieval-and-search-engines': () => import('../retrieval/pages.ts'),
  'natural-language-processing': () => import('../nlp/pages.ts'),
  'reinforcement-learning': () => import('../rl/pages.ts'),
  'software-testing': () => import('../qa/pages.ts'),
  'linux-and-unix-internals': () => import('../unix/pages.ts'),
  'robotics-and-embedded-systems': () => import('../robot/pages.ts'),
  'data-structures': () => import('../structures/pages/index.ts'),
  'algorithms-1': () => import('../algorithms/pages/index.ts'),
  'cybersecurity-and-privacy': () => import('../security/pages/index.ts'),
  'web-applications': () => import('../webapp/pages/index.ts'),
  'scalability-security-and-reliability': () => import('../scale/pages/index.ts'),
  networking: () => import('../networking/pages/index.ts'),
  'internet-fundamentals': () => import('../net/pages/index.ts'),
  'human-computer-interaction': () => import('../hci/pages/index.ts'),
  'terminal-commands': () => import('../terminal/pages/index.ts'),
  'ui-ux-principles': () => import('../ux/pages/index.ts'),
  'artificial-intelligence': () => import('../ai/pages/index.ts'),
  'databases-and-management': () => import('../db/pages/index.ts'),
  'ai-agents-and-agentic-systems': () => import('../agents/pages/index.ts'),
  'system-design-interviews': () => import('../design/pages/index.ts'),
  learn: () => import('../ml/pages/index.ts'),
  'distributed-systems': () => import('../systems/pages/index.ts'),
  'dsa-to-pass-interviews': () => import('../dsa/pages/index.ts'),
  'operating-systems': () => import('../os/pages/index.ts'),
  'computer-architecture': () => import('../arch/pages/index.ts'),
  'cs-concepts-for-technical-interviews': () => import('../concepts/pages/index.ts'),
  'large-language-models': () => import('../llm/pages/index.ts'),
}
const none: Promise<Shelf> = Promise.resolve({ taught: {}, terms: {} })
const opened = new Map<string, Promise<Shelf>>()
export function shelf(path: string) {
  let books = opened.get(path)
  if (!books) {
    books = shelves[path]?.() ?? none
    opened.set(path, books)
    // A failed download is tried again the next time.
    books.catch(() => opened.delete(path))
  }
  return books
}
