import type { LanguageLesson } from './model.ts'
import { prediction, tokens } from './text.ts'
import { vectors, position } from './vectors.ts'
import { attention, blocks } from './attention.ts'
import { decoding, training } from './learning.ts'
import { scale, adaptation } from './scale.ts'
import { feedback, serving } from './inference.ts'
import { advanced, retrieval } from './retrieval.ts'
import { evaluation, cases } from './evaluation.ts'
export const languageUnits = [
  'Predicting the Next Token',
  'Tokenization and Vocabulary',
  'Embeddings and Vector Math',
  'Position and Context',
  'Attention from Scratch',
  'Inside a Transformer Block',
  'Logits and Decoding',
  'Learning from Loss',
  'Pretraining at Scale',
  'Adapting a Base Model',
  'Learning from Feedback',
  'Efficient Inference',
  'Long Context and Sparse Models',
  'Retrieval and Tools',
  'Evaluating Model Behavior',
  'Trace and Repair',
]
export const languageLinks = [
  [1, 2, 6, 7],
  [2, 3, 8],
  [3, 4, 5],
  [4, 12],
  [5, 11, 12],
  [6, 7, 9],
  [10, 11, 14],
  [8, 9, 10],
  [9, 11, 14],
  [10, 13],
  [14],
  [12, 15],
  [13, 15],
  [14, 15],
  [15],
  [],
]
export const languageLessons: LanguageLesson[] = [
  prediction,
  tokens,
  vectors,
  position,
  attention,
  blocks,
  decoding,
  training,
  scale,
  adaptation,
  feedback,
  serving,
  advanced,
  retrieval,
  evaluation,
  cases,
]
  .flat()
  .map(({ title, prompt, choices, hint, why, demo, goal, reason }, i) => ({
    id: i + 273,
    title,
    unit: Math.floor(i / 8),
    minutes: [7, 8, 8, 9, 9, 10, 10, 12][i % 8],
    prompt,
    choices,
    hint,
    why,
    demo,
    display: demo.label,
    task: [goal, 'language', demo.key, reason],
  }))
export const labMenu = [
  [
    'decoder',
    'Inside a tiny decoder',
    'Inspect a full forward pass, from embeddings through masked attention to the next token.',
  ],
  ['merges', 'Build a tokenizer', 'Learn merge rules from a tiny corpus and replay them on a new word.'],
  [
    'heads',
    'Attention microscope',
    'Edit queries, compare heads and remove the causal mask to see future information leak.',
  ],
  [
    'sampler',
    'Sampling studio',
    'Hold a draw fixed while changing logits, temperature, top-k and top-p.',
  ],
  [
    'loss',
    'Train a tiny model',
    'Fit a next-token table with gradient descent. Watch the distribution and loss change.',
  ],
  [
    'memory',
    'KV cache planner',
    'Trade prompt length and concurrent requests against the memory needed to cache keys and values.',
  ],
  [
    'copy',
    'Train an attention head',
    'Teach a head to copy the value under a requested key. Then change every value and test it again.',
  ],
] as const
export const labByUnit = [0, 1, 0, 2, 2, 0, 3, 4, 4, 6, 4, 5, 5, 0, 3, 6]
export const labPath = (i: number) => '#labs/' + labMenu[i][0]
