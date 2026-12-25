// Words that a lesson uses with a special meaning. Tapping one shows its definition.
export const terms: Record<string, string> = {
  capacity:
    'How much a system can do in a given time, such as 200 requests per second. More than that has to wait or gets lost.',
  bottleneck: 'The part of a system that can do the least, and so decides what the whole system can do.',
  percentile:
    'A place in a sorted row. If the 99th percentile is 800 ms, 99 out of 100 answers were at least that fast.',
  'tail latency':
    'The time that the slowest few percent of answers take. They hang behind the rest like a tail.',
  'amdahl’s law':
    'The part of the work that can’t be shared sets a limit to how much faster it gets with more helpers.',
  'universal scalability law':
    'A formula by Neil Gunther. It says that more helpers first bring less and less, and then even slow things down, because they have to agree with each other.',
  'vertical scaling':
    'Making one machine stronger, with more processors, memory or faster disks. Also called scaling up.',
  'horizontal scaling':
    'Putting more machines next to each other and sharing the work. Also called scaling out.',
  'n + 1': 'As many machines as you need, and one more. So one may always be broken.',
  'load test': 'Pretend visitors that a program sends to a system, to see how much it can take.',
  'waiting room':
    'A simple page in front of a busy site. It shows people their place in line and lets them in a few at a time.',
}
