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
}
