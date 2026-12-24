import {
  p,
  dispatch,
  gauges,
  swap,
  order,
  bars,
  tune,
  nums,
  ribbon,
  budget,
  fmt,
  tracks,
  compare,
} from './tools.ts'
export const cpu = [
  p(
    'Three Clocks for One Job',
    'A job arrives at time 2, first runs at 5 and finishes at 10. What is its response time?',
    'Response measures the initial delay. Turnaround runs until completion. Waiting time adds up all ready intervals, excluding execution and blocking.',
    gauges(
      'First dispatch',
      8,
      4,
      'Response|Turnaround',
      (x) => [x, x + 3],
      'Arrival 0 · runs uninterrupted for 3 ticks',
    ),
    'Give the job a turnaround of seven ticks.',
    'Starting at four and running for three gives a finish at seven. Here response and total waiting coincide.',
  ),
  p(
    'The Convoy Effect',
    'Jobs of length 6, 1 and 1 queue together in that order. Under FIFO, how long does the last job wait?',
    'First come, first served is simple. A long job at the front can delay many short jobs, creating a convoy.',
    swap('ABC|BCA|BAC', 1, (x) =>
      dispatch(
        'Ticks',
        ['A A A A A A B C', 'B C A A A A A A', 'B A A A A A A C'][x],
        'A needs 6 ticks · B and C need 1 each',
      ),
    ),
    'Get both short jobs finished by time 2.',
    'Running B and C before A sharply reduces their delays. Rearranging a fixed workload can change average completion time even with identical throughput.',
  ),
  p(
    'Shortest Job First',
    'With known bursts and simultaneous arrivals, which nonpreemptive order minimizes mean waiting?',
    'Putting the shorter burst first reduces the next job’s wait and leaves all later start times unchanged. Real systems usually estimate future bursts.',
    order('A · 5|B · 2|C · 7|D · 3', '1302', bars('A|B|C|D', [5, 2, 7, 3], 'All arrive at time 0')),
    'Arrange these four jobs for minimum average turnaround.',
    'The order 2, 3, 5, 7 gives completion times 2, 5, 10 and 17. Their mean is 8.5 ticks.',
  ),
  p(
    'Preempt on Arrival',
    'A has three ticks left when B arrives needing two. Which runs under shortest remaining time?',
    'Preemption lets the scheduler react to new short jobs. Repeated arrivals can make a long job wait indefinitely.',
    tune('Arrival of B', 6, 3, (x) =>
      dispatch(
        'Ticks',
        ('A'.repeat(x) + (6 - x > 2 ? 'BB' + 'A'.repeat(6 - x) : 'A'.repeat(6 - x) + 'BB'))
          .split('')
          .join(' '),
        'A needs 6 · B needs 2 · ties keep A',
      ),
    ),
    'Find the latest B arrival that still preempts A.',
    'At time three, A needs three ticks. At four, the tie rule leaves A running.',
  ),
  p(
    'Take Turns with Round Robin',
    'Three CPU-bound tasks rotate with a two-tick quantum. When does C first run if A goes first, then B?',
    'Round robin moves an unfinished task to the back after its quantum. Smaller quanta improve the first response at the expense of more frequent switches.',
    tune(
      'Quantum',
      5,
      3,
      (x) =>
        dispatch(
          'Ticks',
          x
            ? nums(3 * x)
                .map((i) => 'ABC'[Math.floor(i / x)])
                .join(' ')
            : 'Idle',
          'C first runs at ' + (x ? 2 * x : 'no time'),
        ),
      1,
    ),
    'Choose the largest positive quantum giving C its first turn by time 6.',
    'C waits through two slices, so 2q must be at most six. This example ignores switching time.',
  ),
  p(
    'Feedback Queues',
    'A new job repeatedly uses its whole CPU allowance. How can a feedback scheduler protect short interactive work?',
    'A multilevel feedback queue can start new work high, demote tasks that exhaust their allotment and boost waiting jobs periodically.',
    tune('CPU ticks used', 8, 4, (x) =>
      ribbon('Priority', 'High|Middle|Low', 'Two ticks per level · cumulative use', [
        Math.min(2, Math.floor(x / 2)),
      ]),
    ),
    'Stop at the first demotion to Low, even if the task yields between ticks.',
    'Cumulative accounting charges both high ticks and both middle ticks. Yielding just before a quantum expires cannot reset the allowance.',
  ),
  p(
    'Weighted Shares',
    'Two always-ready jobs have weights 1 and 3. What is B’s ideal long-run CPU share?',
    'Proportional scheduling aims to share processor time according to weights. A randomized lottery can vary over short intervals.',
    tune('B tickets', 10, 6, (x) =>
      budget('A|B', [2, x], 2 + x, 'B share · ' + fmt((x * 100) / (2 + x)) + '%'),
    ),
    'A keeps two tickets. Set B’s expected share to three quarters.',
    'Six of eight tickets go to B. This predicts an average over many draws, without guaranteeing a particular deadline.',
  ),
  p(
    'Put it together · Pick a Schedule',
    'An editor cares about its first response, while a nightly batch cares about completion. Which metric captures the editor’s delay?',
    'A scheduling policy must match a workload goal. A good average can hide unacceptable individual latencies.',
    swap('FIFO|One-tick turns|Two-tick turns', 2, (x) =>
      dispatch(
        'Ticks',
        ['A A A A B B C C', 'A B C A B C A A', 'A A B B C C A A'][x],
        'All ready at 0 · count changes of letter',
      ),
    ),
    'Start C by time 4 with at most three task switches.',
    'FIFO starts C at six. One-tick turns switch six times. Two-tick turns start C at four with exactly three switches.',
  ),
  p(
    'Parallel or Interleaved?',
    'Two tasks each need four CPU ticks. What is the best possible elapsed time on two independent cores?',
    'Concurrency allows overlapping lifetimes. Parallel execution makes simultaneous progress using separate execution resources.',
    swap('One core|Two cores|Delayed start', 1, (x) =>
      tracks(
        'Core 0|Core 1',
        [
          ['A A A A B B B B', '· · · · · · · ·'],
          ['A A A A', 'B B B B'],
          ['A A A A ·', '· B B B B'],
        ][x],
        'Each block is one tick',
      ),
    ),
    'Finish both four-tick jobs by time four.',
    'Both must start immediately on different cores. Spare capacity later cannot repair a missed start.',
  ),
  p(
    'The Serial Fraction',
    'One quarter of a program is serial. What speedup limit remains even with unlimited cores?',
    'Amdahl’s law keeps the serial fraction fixed for a given workload. Synchronization and data movement can reduce the achievable speedup further.',
    tune('Extra cores', 7, 3, (x) =>
      budget('Serial|Parallel', [4, 12 / (1 + x)], 16, 'Elapsed · ' + fmt(4 + 12 / (x + 1)) + ' ticks'),
    ),
    'Starting with one core, add the fewest needed to finish in seven ticks under perfect scaling.',
    'Four cores split twelve parallel ticks into three. Four serial ticks still remain.',
  ),
  p(
    'Affinity and Warm Caches',
    'Why might the scheduler prefer a thread’s previous core?',
    'Affinity can reduce cache refills. Pinning every thread to one core can also strand runnable work while other cores sit idle.',
    compare(
      'Stay|Move nearby|Move far',
      1,
      'Queue|Refill',
      [
        [7, 0],
        [1, 2],
        [0, 5],
      ],
      'Delay = queue + refill, in ticks',
    ),
    'Minimize total delay before useful work begins.',
    'A nearby move costs three ticks, beating seven ticks of queueing and five ticks for a distant refill.',
  ),
  p(
    'Balancing Queues',
    'Core 0 has eight equal jobs while core 1 has none. What can an idle worker do under work stealing?',
    'Per-core queues reduce contention on a shared queue. Stealing redistributes waiting tasks but can cost communication and locality.',
    gauges(
      'Jobs moved',
      8,
      4,
      'Core 0|Core 1',
      (x) => [8 - x, x],
      'One tick per job · migrations free here',
    ),
    'Minimize the time when both queues are empty.',
    'The slower queue determines completion. Moving four jobs gives each core four ticks of work.',
  ),
  p(
    'Memory Is Not Equidistant',
    'On a NUMA system, what makes remote memory potentially slower?',
    'Nonuniform memory access gives different latency depending on placement. First-touch allocation may put pages near the thread that initializes them.',
    gauges(
      'Remote reads',
      10,
      3,
      'Local cost|Remote cost',
      (x) => [(10 - x) * 80, x * 140],
      'Ten reads · local 80 ns · remote 140 ns',
    ),
    'Allow the most remote reads while total serial latency stays within 980 ns.',
    'Ten local reads cost 800 ns. Each remote read adds 60 ns, so the remaining budget covers three.',
  ),
  p(
    'Earliest Deadline First',
    'Ready jobs have absolute deadlines at 9, 4 and 6. Which runs next under EDF?',
    'EDF prioritizes the most imminent deadline. Feasibility still depends on execution demand, release times and interference.',
    order(
      'A · due 9|B · due 6|C · due 4',
      '210',
      bars('A|B|C', [9, 6, 4], 'All ready now · each runs for one tick'),
    ),
    'Build the EDF dispatch order without new arrivals.',
    'C has the earliest deadline, followed by B and A. Equal execution times make the deadline comparison especially clear.',
  ),
  p(
    'Admission Control',
    'A periodic job uses two ticks every five ticks. What fraction of one core does it demand?',
    'For independent preemptible periodic tasks with deadlines equal to periods on one ideal core, EDF can meet all deadlines up to total utilization one.',
    tune('New runtime per 10', 8, 4, (x) =>
      budget('Existing|New', [6, x], 10, 'Demand · ' + (6 + x) * 10 + '%'),
    ),
    'Admit the largest new runtime when existing demand is 60%.',
    'The four remaining ticks per ten fit exactly in the ideal bound. Real deployments need margin for overhead.',
  ),
  p(
    'Put it together · Meet Two Deadlines',
    'Two jobs each need three ticks and are due by time four. Can one core run both on time?',
    'An ordering policy cannot create capacity. Even perfect preemption leaves six ticks of demand in a four-tick interval.',
    swap('Serialize|Migrate late|Split now', 2, (x) =>
      tracks(
        'Core 0|Core 1',
        [
          ['A A A B B B', '· · · · · ·'],
          ['A A A · ·', '· · B B B'],
          ['A A A ·', '· B B B'],
        ][x],
        'A and B each need 3 ticks · deadline 4',
      ),
    ),
    'Use two cores to finish both jobs by time four.',
    'B must start by time one. Splitting the jobs early gives both enough uninterrupted service.',
  ),
]
