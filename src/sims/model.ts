import type { Act, Cloud } from './net.ts'

// What each simulator can be told to start with. Lessons pass this as plain data.
export type Sims = {
  dispatch: { index: number }
  contract: { index: number }
  planner: { index: number }
  pack: { index: number }
  approval: { index: number }
  retry: { index: number }
  council: { index: number }
  evaluator: { index: number }
  enroll: { index: number }
  pipelineRows: { index: number }
  pairing: { index: number }
  report: { index: number }
  pool: { index: number }
  leaves: { index: number }
  costs: { index: number }
  checkout: { index: number }
  restore: { index: number }
  routing: { index: number }
  incident: { unit: number }
  net: {
    data?: Cloud
    layers?: number[]
    inputs?: number[]
    act?: Act
    rate?: number
    trained?: number
  }
  code: { code: string; objects?: boolean }
  hill: { land?: 'bowl' | 'valley' | 'two'; rate?: number; push?: number; noise?: number; at?: number[] }
  curve: {
    points: string
    degree?: number
    penalty?: number
    loss?: 'square' | 'absolute'
    hold?: boolean
    hand?: number[]
    fixed?: boolean
  }
  groups: { mode: 'means' | 'near'; k?: number; stretch?: number; bad?: boolean }
  cuts: { noisy?: boolean; start?: number }
  piles: { cut?: number; gap?: number; rare?: number; miss?: number; curve?: boolean }
  shadow: { angle?: number }
  attend: {
    words: string
    keys: number[][]
    query?: number[]
    at?: number
    mask?: boolean
    sharp?: number
  }
  babble: { text?: number; order?: number; heat?: number; top?: number }
  build: {
    width?: number
    layers?: number
    heads?: number
    share?: number
    bits?: number
    context?: number
    users?: number
  }
  // `want` is the word that a task on the word map asks for.
  vectors: { arrows?: string; mode?: 'pair' | 'words' | 'turn'; want?: string }
  raft: { nodes?: number; ready?: boolean }
  ring: { servers?: number; copies?: number; plain?: boolean }
  quorum: { n?: number; w?: number; r?: number }
  clocks: { kind?: 'lamport' | 'vector'; start?: string }
  queue: { rate?: number; time?: number; servers?: number; room?: number; vary?: boolean }
  merge: { kind?: 'plain' | 'counter' | 'last' | 'set' }
  storm: { clients?: number; able?: number; wait?: 'fixed' | 'double' | 'spread' }
  sorts: { a?: Sort; b?: Sort; n?: number; shape?: Shape }
  maze: { way?: Way; map?: number; mud?: boolean }
  tree: { kind?: 'search' | 'balanced' | 'heap'; keys: number[] }
  hash: { buckets?: number; how?: 'length' | 'letter' | 'good'; keys?: string; grow?: boolean }
  calls: { kind?: 'fib' | 'stairs' | 'coins'; n?: number; memo?: boolean }
  queens: { n?: number }
  sched: { jobs: number[][]; policy?: Policy; slice?: number; cost?: number; edit?: boolean }
  paging: { refs: string; frames?: number; policy?: Evict }
  threads: { program: Program; buffer?: boolean }
  dine: { n?: number; rule?: 'left' | 'order' | 'waiter' }
  heap: { fit?: 'first' | 'best' | 'worst' | 'buddy'; blocks?: string }
  disk: { head?: number; asks: number[]; rule?: 'fcfs' | 'near' | 'look' | 'loop' }
  translate: { levels?: 1 | 2; address?: number; tlb?: boolean }
  gates: { circuit: Circuit; blank?: boolean; miss?: string }
  cpu: { code: string; memory?: string }
  pipe: { code: string; forward?: boolean; guess?: boolean }
  cache: { size?: number; ways?: number; block?: number; walk?: Walk }
  bits: { kind: 'plain' | 'signed' | 'hex' | 'fixed' | 'float'; value?: number }
  cohere: { split?: boolean }
  predict: { pattern: string; kind?: 'taken' | 'one' | 'two' | 'history' }
  sql: { query: string }
  tcp: { loss?: number; delay?: number; window?: number }
  tx: { story: Story; level?: 0 | 1 | 2 | 3 }
  robot: { rules?: string; low?: number; fixed?: boolean }
  loop: { tools?: string; limit?: number; hits?: 1 | 2; scan?: 'delivered' | 'in a van' | 'error' }
  ideas: { numbers: number[]; width?: number }
  repair: { project?: 'discount' | 'initials'; tests?: number[] }
  web: { how?: 'spots' | 'names'; look?: boolean; banner?: boolean; renamed?: boolean }
  // `done` is how many of the ready-made rules are already in the definition.
  form: { tool?: 'room' | 'refund'; done?: number }
  mcp: { listed?: boolean; allow?: boolean }
  window: { limit?: number; keep?: 'all' | 'trim' | 'sum'; notes?: boolean }
  search: {
    query: string
    how?: 'words' | 'meaning' | 'both'
    guard?: boolean
    top?: number
    want?: string
  }
  // One letter for each power: r runs, a asks, b is blocked.
  permit: { rules: string }
  attack: { legs?: string; walls?: string; aim?: 'leak' | 'delete' }
  durable: { journal?: boolean; keys?: boolean; undo?: boolean; fails?: 'card' | 'ticket' }
  plan: { plan?: 'trip' | 'dinner' | 'release'; workers?: number; edit?: boolean }
  team: { size?: number; shape?: 'solo' | 'chain' | 'lead' | 'all' }
  spans: {
    turns?: number
    cache?: boolean
    clock?: boolean
    side?: boolean
    short?: boolean
    small?: boolean
  }
  // With `k`, it shows tries in a row. Without it, two versions are compared.
  trials: { rates?: [number, number]; n?: number; k?: number; rate?: number; spread?: boolean }
}
export type Sort = 'bubble' | 'insertion' | 'selection' | 'merge' | 'quick' | 'heap'
export type Shape = 'mixed' | 'sorted' | 'nearly' | 'backward' | 'few'
export type Way = 'bfs' | 'dfs' | 'dijkstra' | 'astar'
export type Policy = 'fifo' | 'short' | 'left' | 'turns' | 'levels'
export type Evict = 'fifo' | 'lru' | 'clock' | 'best'
export type Program = 'count' | 'locked' | 'atomic' | 'flags' | 'fenced' | 'seat' | 'sure' | 'swap'
export type Circuit = 'free' | 'half' | 'full' | 'xor' | 'pick' | 'latch' | 'ripple' | 'nand'
export type Walk = 'rows' | 'columns' | 'blocks' | 'random' | 'pair'
export type Story = 'dirty' | 'report' | 'phantom' | 'lost' | 'doctors'
export type SimName = keyof Sims

// The name of each simulator, what it does, and the numbers its goals can use.
export const sims: Record<SimName, { name: string; about: string; course: string; numbers: string }> = {
  dispatch: {
    name: 'Dispatch loop',
    about: 'Trace lookups and stop a runaway agent.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  contract: {
    name: 'Tool contract',
    about: 'Check a room, hold a slot and authorize a booking.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  planner: {
    name: 'Travel planner',
    about: 'Schedule dependent tasks across workers.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  pack: {
    name: 'Context packer',
    about: 'Fit evidence and answer space into a token budget.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  approval: {
    name: 'Approval desk',
    about: 'Bind consent to a specific transfer.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  retry: {
    name: 'Retry timeline',
    about: 'Lose a reply and recover a receipt.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  council: {
    name: 'Evidence council',
    about: 'Count independent sources behind a vote.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  evaluator: {
    name: 'Release evaluator',
    about: 'Compare automation policies on shifting tickets.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  enroll: {
    name: 'Enrollment desk',
    about: 'Design a key and test a candidate row.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  pipelineRows: {
    name: 'Query pipeline',
    about: 'Filter and sort receipts one stage at a time.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  pairing: {
    name: 'Join workshop',
    about: 'Watch outer joins preserve unmatched buyers.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  report: {
    name: 'Report builder',
    about: 'Compare grouped and running totals.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  pool: {
    name: 'Buffer pool',
    about: 'Play a page trace through LRU and FIFO.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  leaves: {
    name: 'B+ tree explorer',
    about: 'Trace leaf scans and covering indexes.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  costs: {
    name: 'Plan cost lab',
    about: 'Test plan estimates against observed costs.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  checkout: {
    name: 'Checkout race',
    about: 'Interleave writes from two clients.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  restore: {
    name: 'Recovery log',
    about: 'Restore stock to a chosen commit boundary.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  routing: {
    name: 'Replica router',
    about: 'Find a fast copy after a regional outage.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  incident: {
    name: 'System design incidents',
    about: 'Undo a late charge, recover a missing post or try any of eight incident drills.',
    course: 'System Design Interviews',
    numbers: 'resolved',
  },
  net: {
    name: 'Neural network builder',
    about: 'Add layers and neurons, cut connections, change weights and watch it learn.',
    course: 'Machine Learning',
    numbers: 'accuracy loss epochs cuts layers neurons',
  },
  hill: {
    name: 'Downhill',
    about: 'Drop a ball on a landscape and let gradient descent roll it.',
    course: 'Machine Learning',
    numbers: 'height steps lost',
  },
  curve: {
    name: 'Curve fitter',
    about: 'Place points and bend a curve through them. New data shows if it learned too much.',
    course: 'Machine Learning',
    numbers: 'known fresh degree loss points',
  },
  groups: {
    name: 'Neighbors and groups',
    about: 'Move centers, place points and see who belongs together.',
    course: 'Machine Learning',
    numbers: 'k moves spread settled votes',
  },
  cuts: {
    name: 'Grow a decision tree',
    about: 'Cut the map into boxes, one question at a time.',
    course: 'Machine Learning',
    numbers: 'boxes mixed known fresh',
  },
  piles: {
    name: 'Move the cutoff',
    about: 'Slide a cutoff through two piles and see what you catch and what you miss.',
    course: 'Machine Learning',
    numbers: 'precision recall f1 accuracy misses alarms cost',
  },
  shadow: {
    name: 'Cast a shadow',
    about: 'Turn a line until the shadows of the points spread out the most.',
    course: 'Machine Learning',
    numbers: 'kept',
  },
  attend: {
    name: 'Attention mixer',
    about: 'Point a question at some words and see how their colors blend.',
    course: 'Large Language Models',
    numbers: 'top first last',
  },
  babble: {
    name: 'Train a tiny writer',
    about: 'Give it a text of your own and let it write. Change its memory and its temperature.',
    course: 'Large Language Models',
    numbers: 'words order copied heat',
  },
  build: {
    name: 'Build a language model',
    about: 'Choose layers, width and heads, and see what they cost in memory.',
    course: 'Large Language Models',
    numbers: 'params weights cache total heads bits users',
  },
  vectors: {
    name: 'Arrow lab',
    about: 'Move arrows and see their dot product, their angle and their nearest words.',
    course: 'Large Language Models',
    numbers: 'dot cosine angle found place',
  },
  raft: {
    name: 'Elect a leader',
    about: 'Crash servers, split the network and watch Raft recover.',
    course: 'Distributed Systems',
    numbers: 'leader leaders term saved down behind',
  },
  ring: {
    name: 'Ring of servers',
    about: 'Add and remove servers and see which keys have to move.',
    course: 'Distributed Systems',
    numbers: 'servers copies moved most',
  },
  quorum: {
    name: 'Copies that vote',
    about: 'Write to some copies, read from others and turn a few off.',
    course: 'Distributed Systems',
    numbers: 'n w r writes reads old failed down',
  },
  clocks: {
    name: 'Draw a history',
    about: 'Send messages between three servers and let their clocks count.',
    course: 'Distributed Systems',
    numbers: 'events sends together top',
  },
  queue: {
    name: 'Waiting line',
    about: 'Change arrivals, workers and room, and watch the line grow or shrink.',
    course: 'Distributed Systems',
    numbers: 'busy wait slow dropped line servers served',
  },
  merge: {
    name: 'Two phones offline',
    about: 'Change the same thing on two phones, then let them meet.',
    course: 'Distributed Systems',
    numbers: 'same lost changes merges',
  },
  storm: {
    name: 'Retry storm',
    about: 'A thousand clients try again. Choose how they wait.',
    course: 'Distributed Systems',
    numbers: 'peak calls finished',
  },
  code: {
    name: 'Code simulator',
    about: 'Edit real Python and step through it, forward and backward.',
    course: 'DSA to Pass Interviews',
    numbers: 'ended failed steps answer edited',
  },
  sorts: {
    name: 'Sorting race',
    about: 'Two algorithms sort the same bars, step by step.',
    course: 'DSA to Pass Interviews',
    numbers: 'left right done',
  },
  maze: {
    name: 'Find the way',
    about: 'Build walls and mud, and see how four searches explore the map.',
    course: 'DSA to Pass Interviews',
    numbers: 'seen cost found walls',
  },
  tree: {
    name: 'Tree builder',
    about: 'Insert and remove keys, and watch the tree take shape.',
    course: 'DSA to Pass Interviews',
    numbers: 'height keys steps',
  },
  hash: {
    name: 'Hash table',
    about: 'Type keys, choose a hash and see where they land.',
    course: 'DSA to Pass Interviews',
    numbers: 'keys buckets longest load',
  },
  calls: {
    name: 'Tree of calls',
    about: 'See a recursion unfold, with and without a memory.',
    course: 'DSA to Pass Interviews',
    numbers: 'calls n saved',
  },
  queens: {
    name: 'Safe queens',
    about: 'Place queens yourself, or watch the search try and step back.',
    course: 'DSA to Pass Interviews',
    numbers: 'queens clashes tries solved',
  },
  sched: {
    name: 'Run the scheduler',
    about: 'Change jobs, rules and time slices, and compare the waiting times.',
    course: 'Operating Systems',
    numbers: 'wait response turnaround switches worst',
  },
  paging: {
    name: 'Too few frames',
    about: 'Ask for pages in any order and see which one has to go.',
    course: 'Operating Systems',
    numbers: 'faults hits frames asks',
  },
  threads: {
    name: 'You are the scheduler',
    about: 'Decide which thread moves next, and find the order that breaks it.',
    course: 'Operating Systems',
    numbers: 'done wrong tried broken',
  },
  dine: {
    name: 'Dinner with too few forks',
    about: 'Everyone needs two forks. Find a rule that never gets stuck.',
    course: 'Operating Systems',
    numbers: 'stuck meals least',
  },
  heap: {
    name: 'Memory blocks',
    about: 'Hand out and free memory, and see the holes appear.',
    course: 'Operating Systems',
    numbers: 'free largest holes failed blocks wasted',
  },
  disk: {
    name: 'Move the disk head',
    about: 'Place requests on the tracks and pick the order in which they’re served.',
    course: 'Operating Systems',
    numbers: 'travel asks longest',
  },
  translate: {
    name: 'Address translator',
    about: 'Flip the bits of an address and follow it through the page table.',
    course: 'Operating Systems',
    numbers: 'fault hits asked frame stored',
  },
  gates: {
    name: 'Circuit board',
    about: 'Wire up logic gates and flip the switches.',
    course: 'Computer Architecture',
    numbers: 'gates wires match lit on',
  },
  cpu: {
    name: 'Tiny processor',
    about: 'Write assembly and watch registers and memory change.',
    course: 'Computer Architecture',
    numbers: 'halted steps r1 r2 r3 edited failed',
  },
  pipe: {
    name: 'Pipeline',
    about: 'Send instructions through five stages and see where they get stuck.',
    course: 'Computer Architecture',
    numbers: 'cycles stalls flushed count',
  },
  cache: {
    name: 'Cache map',
    about: 'Walk through a matrix and watch each access hit or miss.',
    course: 'Computer Architecture',
    numbers: 'hits misses rate size ways block',
  },
  bits: {
    name: 'Bit board',
    about: 'Flip bits and read the same pattern in different ways.',
    course: 'Computer Architecture',
    numbers: 'value ones',
  },
  cohere: {
    name: 'Three cores, one line',
    about: 'Let three cores read and write, and follow the state of each copy.',
    course: 'Computer Architecture',
    numbers: 'messages owners sharers actions free',
  },
  predict: {
    name: 'Guess the branch',
    about: 'Draw a pattern of branches and see how well a predictor learns it.',
    course: 'Computer Architecture',
    numbers: 'right wrong rate',
  },
  sql: {
    name: 'Query in slow motion',
    about: 'Edit a query and see the table after every stage.',
    course: 'CS Concepts for Technical Interviews',
    numbers: 'rows edited failed answer',
  },
  tcp: {
    name: 'Lossy network',
    about: 'Send packets, lose a few and watch TCP repair the gap.',
    course: 'CS Concepts for Technical Interviews',
    numbers: 'time sent lost window arrived',
  },
  tx: {
    name: 'Two transactions',
    about: 'Mix the steps of two transactions and change the isolation level.',
    course: 'CS Concepts for Technical Interviews',
    numbers: 'wrong done aborted level',
  },
  robot: {
    name: 'Robot with rules',
    about: 'Put three rules in order and see how far a delivery robot gets.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'delivered steps stranded bumps boxes inway done',
  },
  loop: {
    name: 'Agent loop',
    about: 'Choose the tools, step through the messages and hide one of them.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'steps sent proof person unsure limit repeats tools asked',
  },
  ideas: {
    name: 'Search for an idea',
    about: 'Make 24 from four numbers, with one idea at a time or several.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'solved width tried depth',
  },
  repair: {
    name: 'Coding agent',
    about: 'Decide which tests an agent sees, and find out what it does with them.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'tries shown accepted hidden trap',
  },
  web: {
    name: 'Agent in the browser',
    about: 'Let an agent fill in a page that changes while it works.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'booked wrong deleted lost looks seconds',
  },
  form: {
    name: 'Tool definition',
    about: 'Write the rules for a tool until every bad call is sent back.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'blocked kept rules',
  },
  mcp: {
    name: 'MCP on the wire',
    about: 'List tools, call them and read each message.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'sent booked errors refused fresh known asked',
  },
  window: {
    name: 'Context window',
    about: 'Plan a trip in a limited window and see what gets forgotten.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'turn over peak sent knows lost finished',
  },
  search: {
    name: 'Search for an agent',
    about: 'Compare search by words and by meaning, and keep closed files out.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'place found leaks shown noise',
  },
  permit: {
    name: 'Permission desk',
    about: 'Decide what an agent may do alone, and live with it for a day.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'asks harm stopped done waved',
  },
  attack: {
    name: 'Injection range',
    about: 'Send a hundred attacks at an assistant and build the walls.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'hits work hard walls legs',
  },
  durable: {
    name: 'Pull the plug',
    about: 'Crash a booking halfway through and see who paid twice.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'charges mails seats crashes redone done undone broken',
  },
  plan: {
    name: 'Plan board',
    about: 'Link jobs, add workers and find the chain that decides.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'minutes workers links longest stuck idle',
  },
  team: {
    name: 'Team of agents',
    about: 'Connect agents and see what the talking costs.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'minutes tokens messages team share alone lost links',
  },
  spans: {
    name: 'Trace of a run',
    about: 'Find out where the seconds and the cents go.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'seconds cents kept turns changes',
  },
  trials: {
    name: 'Test it again',
    about: 'Compare two versions, or ask for the same result many times.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'tests n sure wrong rate k all',
  },
}
export type Sim<K extends SimName = SimName> = {
  [N in K]: { touch: 'sim'; sim: N; set: Sims[N]; task?: string; reach?: string }
}[K]
