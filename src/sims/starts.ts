import type { Sims } from './model.ts'

// How each simulator opens in the gallery, away from any lesson.
export const starts: Sims = {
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
} as Partial<Sims> as Sims
