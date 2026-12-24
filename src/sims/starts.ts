import type { Sims } from './model.ts'

// How each simulator opens in the gallery, away from any lesson.
export const starts: Sims = {
  dispatch: { index: 0 },
  contract: { index: 8 },
  planner: { index: 16 },
  pack: { index: 24 },
  approval: { index: 32 },
  retry: { index: 40 },
  council: { index: 48 },
  evaluator: { index: 56 },
  enroll: { index: 0 },
  pipelineRows: { index: 8 },
  pairing: { index: 16 },
  report: { index: 24 },
  pool: { index: 32 },
  leaves: { index: 40 },
  costs: { index: 48 },
  checkout: { index: 56 },
  restore: { index: 64 },
  routing: { index: 72 },
  incident: { unit: 0 },
  net: { data: 'circle', layers: [3] },
  code: {
    code: `nums = [7, 3, 9, 4]
for i in range(len(nums)):
    low = i
    for j in range(i + 1, len(nums)):
        if nums[j] < nums[low]:
            low = j
    nums[i], nums[low] = nums[low], nums[i]
print(nums)`,
  },
  hill: { land: 'two', rate: 0.2 },
  curve: {
    points:
      '0.5,2.1 1.4,3.6 2.3,4.9 3.2,6.1 4.1,6.9 5,7.2 5.9,6.6 6.8,6.1 7.7,4.4 8.6,3.4 9.5,1.6 2.8,6',
    degree: 2,
    penalty: 0,
    hold: true,
  },
  groups: { mode: 'means', k: 3 },
  cuts: { noisy: true },
  piles: { cut: 50, curve: true },
  shadow: { angle: 100 },
  attend: {
    words: 'the cat sat because it slept',
    keys: [
      [0.4, -0.6],
      [2.6, 1.4],
      [-1.8, 1.6],
      [-1.2, -1.4],
      [1.6, 2.4],
      [-2.6, 0.6],
    ],
    at: 4,
  },
  babble: { order: 2 },
  build: {},
  vectors: { mode: 'pair' },
  raft: { nodes: 5 },
  ring: { servers: 4, copies: 1 },
  quorum: { n: 3, w: 1, r: 1 },
  clocks: { kind: 'vector', start: 'A A>B C B>C' },
  queue: { rate: 8, time: 110 },
  merge: { kind: 'plain' },
  storm: { wait: 'fixed' },
  sorts: { a: 'insertion', b: 'merge', n: 24 },
  maze: { way: 'bfs' },
  tree: { kind: 'search', keys: [50, 30, 70, 20, 40, 60, 80] },
  hash: { how: 'length' },
  calls: { kind: 'fib', n: 6 },
  queens: { n: 6 },
  sched: {
    jobs: [
      [0, 9],
      [1, 3],
      [2, 5],
      [4, 2],
    ],
    policy: 'turns',
    slice: 2,
  },
  paging: { refs: '1 2 3 4 1 2 5 1 2 3 4 5', frames: 3 },
  threads: { program: 'count' },
  dine: { n: 5, rule: 'left' },
  heap: { blocks: '8 6 10 7 9 -2 -4' },
  disk: { head: 53, asks: [98, 183, 37, 122, 14, 124, 65, 67] },
  translate: { address: 0x37 },
  gates: { circuit: 'half' },
  cpu: {
    code: `# Add up the cells 0 to 4
      MOV  R1, 0
      MOV  R2, 0
loop: LOAD R3, [R2]
      ADD  R1, R1, R3
      ADD  R2, R2, 1
      CMP  R2, 5
      BLT  loop
      STORE R1, 8
      HALT`,
    memory: '4 8 15 16 23',
  },
  pipe: {
    code: `LOAD R1, 0
LOAD R2, 1
ADD R3, R1, R2
LOAD R4, 2
LOAD R5, 3
ADD R6, R4, R5`,
    forward: true,
  },
  cache: { walk: 'rows' },
  bits: { kind: 'plain', value: 45 },
  cohere: {},
  predict: { pattern: 'TTTN', kind: 'one' },
  sql: {
    query: `SELECT city, COUNT(*) AS n
FROM customers
WHERE year = 2026
GROUP BY city
HAVING COUNT(*) >= 1
ORDER BY n DESC`,
  },
  tcp: { delay: 5, window: 1 },
  tx: { story: 'lost', level: 1 },
  robot: { low: 4 },
  loop: { hits: 1, scan: 'delivered', limit: 6 },
  ideas: { numbers: [4, 9, 10, 13], width: 1 },
  repair: { tests: [1] },
  web: { how: 'spots', banner: true },
  form: {},
  mcp: {},
  window: { limit: 16000 },
  search: { query: 'can I get a refund', want: 'Returns' },
  permit: { rules: 'rrrrr' },
  attack: { aim: 'leak' },
  durable: {},
  plan: { plan: 'dinner', workers: 1 },
  team: { size: 4, shape: 'lead' },
  spans: { turns: 5, cache: false, clock: false, side: false, short: false, small: false },
  trials: { n: 20 },
  rooms: { mind: 'reflex', cat: false },
  jugs: { a: 5, b: 3, goal: 4, map: true },
  slide: { steps: 20, hint: 'far' },
  atlas: { from: 7, to: 4, way: 1, factor: 0 },
  peaks: { land: 'bumpy', way: 'climb', at: 6 },
  tour: { cities: 12 },
  evolve: { crowd: 40, mix: true, change: 5 },
  branches: { leaves: [3, 9, 8, 2, 4, 6, 7, 5, 1], cut: true, second: 'them' },
  four: { mind: 'ahead', depth: 2, show: true },
  regions: { colors: 3, news: 'none', few: false },
  exams: { slots: 4 },
  truth: { known: 'rain -> wet\nrain or sprinkler\nnot sprinkler', ask: 'wet' },
  rules: { kit: 'bike', way: 'forward' },
  mines: { seed: 3, odds: false },
  blocks: { puzzle: 'trap' },
  screen: { rare: 10, catches: 90, alarms: 9 },
  belief: { net: 'lawn', tool: true },
  locate: { good: 90, slip: 0 },
  swarm: { dots: 300, lights: 3, fresh: false },
  track: { noise: 8, trust: 100, auto: false },
  worth: { plot: 'cliff', slip: 0, price: 2 },
  learner: { plot: 'cliff', explore: 20 },
  slots: { style: 'hand' },
  stencil: { picture: 'house', window: 'upright', tool: true },
  fool: { digit: '7', aim: '3', kind: 'aimed' },
  fair: { bars: [70, 70] },
  glance: { sizes: [2, 2, 2, 2, 2], loud: '00000' },
  gather: { inside: 14, between: 14 },
  align: { guides: true },
  legible: { size: 13, letters: 100, height: 115, gray: 40 },
  tint: { text: [0, 0, 100], back: [24, 95, 55], eyes: 'usual' },
  palette: { colors: 'traffic', eyes: 'noGreen' },
  aim: { size: 20, far: 240, hold: 'thumb' },
  stove: { layout: 'row' },
  menu: { n: 24, order: 'mixed' },
  wait: { seconds: 5, answer: 'none' },
  ease: { push: 'even', ms: 900 },
  oops: { guard: 'ask' },
  sitemap: { words: false },
  cards: { people: 3, cut: 60 },
  seek: { query: 'sneakers' },
  funnel: { surprise: true, stages: 4 },
  nag: { when: 'key' },
  moods: {},
  focus: { skip: false, order: false },
  hear: {},
  widths: { width: 1200, way: 'fixed' },
  thumb: { grip: 'right', large: true },
  locale: { tongue: 'de' },
  repairs: { budget: 8 },
  said: { hours: 8 },
  paper: { ways: [1, -1, -1, 0, -1, -1, -1] },
  testers: { n: 5, rate: 31 },
  versions: { lift: 0, visitors: 500, peek: false },
  tokens: { linked: [0, 2] },
  tricks: {},
}
