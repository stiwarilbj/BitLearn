// Words that a lesson uses with a special meaning. Tapping one shows its definition.
export const terms: Record<string, string> = {
  thread:
    'One path through a program that’s being followed right now. A program can have several, and each one is at its own line.',
  scheduler:
    'The part of an operating system that decides which thread runs on which core, and when it’s the next one’s turn.',
  concurrency:
    'Several things are in progress during the same time. They may take turns, or they may really run at the same instant.',
  parallelism: 'Several things happen at the very same instant, for example on different cores.',
  'race condition':
    'A mistake that only shows up if things happen in an unlucky order. The result depends on who’s quicker.',
  'lost update':
    'Two threads read the same old value and both write a new one. The second write wipes out the first.',
  heisenbug: 'A bug that changes or disappears as soon as you try to look at it.',
  'check-then-act':
    'Code that first looks whether something is allowed and then does it. In between, the answer can become wrong.',
  stack:
    'The private memory of a thread. The variables that a function creates for itself live there, and no other thread uses them.',
  'data race':
    'Two threads use the same piece of memory, at least one of them writes, and nothing decides who goes first.',
  state:
    'Everything that matters for what can happen next: the shared values, and how far each thread has come.',
}
