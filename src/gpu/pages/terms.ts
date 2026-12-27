export const terms: Record<string, string> = {
  pixel: 'One point of a picture on a screen. A 4K screen has about 8.3 million of them.',
  gpu: 'Graphics processing unit: a chip with thousands of places that calculate. It was built for pictures and is used for everything that can be shared out.',
  'embarrassingly parallel':
    'Work that consists of many separate pieces, none of which needs the result of another one.',
  latency: 'How long one single thing takes, from the start to the end.',
  throughput: 'How many things get done per second, no matter how long each one takes.',
  'cuda core':
    'NVIDIA’s name for one place that calculates, such as an adder and multiplier. It can’t fetch instructions on its own.',
  shader:
    'A small program that runs on a graphics chip once for each corner or each pixel of a picture.',
  cuda: 'NVIDIA’s system for writing programs for its GPUs, mostly in C++. The first version came out in 2007.',
  'pure function':
    'A recipe that only depends on what you give it. The same input always gives the same result, and nothing else changes.',
  dependency: 'One step needs the result of another one, so it can’t start before that one is done.',
  'double buffer':
    'Two copies of the same data. Everybody reads from the old one and writes to the new one, and then they’re swapped.',
  'amdahl’s law':
    'The part of a program that doesn’t get quicker sets the limit for the whole. With 20% left behind, you never get beyond five times.',
  pcie: 'The connection between the processor and cards such as a GPU. Generation 5 carries up to 63 GB per second in one direction.',
  'unified memory':
    'CPU and GPU use the same memory, or it looks to the program as if they did, so nothing has to be copied by hand.',
  kernel:
    'The function that every thread of a GPU runs. In CUDA, it has __global__ in front of it, and the CPU starts it.',
  'gpu thread':
    'One worker on the GPU: it follows the kernel with its own number and its own variables.',
  block:
    'A group of up to 1,024 threads that work in one room: they share a small, quick memory and can wait for each other.',
  grid: 'All blocks of one kernel start together.',
  'out of bounds':
    'A place before the beginning or behind the end of an array. Whoever writes there changes something that belongs to somebody else.',
  'host memory': 'The memory of the CPU, which is called the host in CUDA.',
  'device memory': 'The memory on the graphics card, which is called the device in CUDA.',
  pointer: 'A variable that holds an address in memory instead of a value.',
  'segmentation fault':
    'The operating system stops a program because it has used an address that doesn’t belong to it.',
  'managed memory':
    'Memory with one address for CPU and GPU. The system moves the pieces to wherever they’re used.',
  asynchronous: 'Something is started, and the program goes on without waiting for the end.',
  'row-major order':
    'A table is stored row by row, so neighbors in a row are next to each other in memory.',
  pitch:
    'The length of a row in memory, including the empty places at its end. It’s also called stride.',
  blur: 'Every point becomes an average of itself and its neighbors, so that hard edges get soft.',
  'convolution kernel':
    'A small table of weights that says how much each neighbor counts. It’s used in image filters and neural networks.',
  warp: 'A crew of 32 threads that get their instructions together. On AMD cards, it’s called a wavefront and often has 64.',
  simd: 'Single instruction, multiple data: one command works on several numbers at once.',
  simt: 'Single instruction, multiple threads: you write for one thread, and the hardware runs 32 of them in step.',
  divergence:
    'Threads of the same warp take different branches, so the branches have to run one after the other.',
  'vector instruction': 'A command of a normal processor that works on 4, 8 or 16 numbers at once.',
  mask: 'A list of ones and zeros that says for which places a result counts.',
  register:
    'The smallest and quickest memory of a chip. A calculation takes its numbers from there and puts the result back.',
  occupancy: 'How many warps are in a core, compared with the largest possible number.',
  'shared memory':
    'A small, quick memory inside a core that all threads of a block can use together. In OpenCL, it’s called local memory.',
  'global memory':
    'The large memory next to the chip. All threads can use it, and the CPU can copy into it.',
  'cache line': 'The amount that’s always moved together, 128 bytes on an NVIDIA GPU.',
  coalescing: 'The memory requests of a warp are combined into as few transfers as possible.',
  aos: 'Array of structures: all facts about one thing lie together, then the next thing follows.',
  soa: 'Structure of arrays: one long list for each fact, so that equal facts lie side by side.',
  halo: 'The edge around a tile that belongs to the neighbors but is needed for the calculation.',
  bandwidth: 'How much data can arrive per second.',
  hbm: 'High-bandwidth memory: stacked memory chips right next to the processor, with thousands of wires.',
  cache: 'A small, quick memory that keeps what was used lately, without your doing.',
  blocking:
    'Cutting the work into pieces that fit into the cache and finishing one before starting the next.',
  transpose: 'Swapping the rows and columns of a table.',
  barrier: 'A line in the program where everybody of a group waits until the last one has arrived.',
  'race condition':
    'The result depends on who’s quicker, because several threads use the same place and at least one writes.',
  atomic: 'An operation that reads, changes and writes a value in one step that nobody can interrupt.',
  contention: 'Many threads want the same place at the same time and have to stand in line.',
  shuffle: 'A command that lets the threads of a warp read each other’s variables directly.',
  lock: 'A kind of key: only the thread that has it may continue, and all others wait.',
  'compare and swap':
    'An atomic command that writes a new value only if the old one is still what you expect.',
  float: 'A number with a decimal point that takes 4 bytes and keeps about seven digits.',
  histogram: 'A count of how many things belong to each kind, such as pixels per brightness.',
  reduction: 'Many numbers become one, for example their sum. The groups may be chosen freely.',
  associative: 'It doesn’t matter how you set the brackets: (a + b) + c is the same as a + (b + c).',
  scan: 'For every place in a list, the sum of everything before it, worked out by a crowd in a few rounds.',
  compaction: 'Keep some entries of a list and close the gaps between them.',
  'radix sort': 'A sort that never compares two numbers. It splits the list digit by digit.',
  stencil: 'A fixed pattern of neighbors that every point looks at to work out its next value.',
  'ping-pong': 'Two copies of the data take turns: read from one, write to the other, then swap.',
  'sorting network':
    'A fixed plan of comparisons that sorts any list, no matter which numbers are in it.',
  sparse: 'A table in which nearly all fields are zero, so that only the others are stored.',
  csr: 'Compressed sparse row: the numbers row by row, their columns, and where each row starts.',
  frontier: 'All places that a search has reached in its last step.',
  roofline:
    'A drawing that shows the best speed a kernel can reach: either the memory or the sums set the limit.',
  fusion: 'Joining several small kernels into one, so that the data is only fetched once.',
  'matrix multiplication':
    'Two tables become a third one: each of its fields is a row of the first times a column of the second.',
  'systolic array':
    'A square of small calculators that pass numbers on to their neighbors in every beat.',
  'tensor core': 'A unit in a GPU that multiplies two small tables in one step.',
  weight: 'A number in a network that says how much one input counts. Learning means changing these.',
  relu: 'A step between two layers: everything below zero becomes zero, and the rest stays as it is.',
  attention:
    'A part of language models that works out how much each word should listen to each of the others.',
  'gradient checkpointing':
    'Keeping only some of the results in between and working the others out again when they’re needed.',
  lora: 'Low-rank adaptation: the large tables stay fixed, and only small extra ones are trained.',
  quantization: 'Storing numbers with fewer bits, for example 4 instead of 16.',
  'loss scaling':
    'Multiplying the error by a large factor, so that tiny slopes don’t become zero with 16 bits.',
  'mixed precision':
    'Short numbers for the large multiplications, and exact ones where small steps are added up.',
  batch: 'Several inputs that go through the model together.',
  padding: 'Filling short inputs up with nothing, so that all of them have the same length.',
  'kv cache': 'The notes that a language model keeps about all earlier words of a conversation.',
  token: 'A piece of text that a language model works with, often a word or a part of one.',
  'continuous batching':
    'A new question gets a seat as soon as one is free, while the other answers are still being written.',
  stream:
    'A line of jobs for the GPU. Within a line, everything stays in order. Different lines may overlap.',
  'pinned memory':
    'Memory of the CPU whose pages stay in one place, so that the GPU can fetch from there on its own.',
  event: 'A flag in a stream. Others can wait for it, and it remembers when it was reached.',
  nvlink: 'A direct connection between GPUs, several times as wide as the way through the CPU.',
  'all-reduce': 'Everybody has a list of numbers, and in the end, everybody has the sum of all lists.',
  mps: 'Multi-Process Service: lets the kernels of several programs run on one GPU at the same time.',
  mig: 'Multi-Instance GPU: divides one large GPU into up to seven small ones with fixed walls.',
  checkpoint: 'A saved copy of everything that a training run would need to go on from this point.',
}
