import { p, pick, tracks, tune, budget, swap, line, ribbon, order, gauges, bars, nums } from './tools.ts'
export const threads = [
  p(
    'Threads Inside a Process',
    'Two threads in a conventional process use which common resource?',
    'A thread is an execution stream. Threads in one process share mappings and can communicate through ordinary memory, so unsynchronized writes can interfere.',
    pick(
      'Heap|Instruction pointer|Open file table|Global variables|Register values',
      '023',
      tracks('T1|T2', ['Code Heap Files PC1', 'Code Heap Files PC2'], 'Two threads in one process'),
    ),
    'Select all process-wide resources here.',
    'Heap, globals and descriptors belong to the common process. Threads can be executing different instructions in the same code.',
  ),
  p(
    'Separate Stacks',
    'Why do two threads need distinct active stacks?',
    'A stack holds call frames and local data. Threads normally use separate stack regions, though another thread with a valid pointer can access them.',
    tune('Thread B depth', 6, 4, (x) =>
      budget('A frames|B frames', [3, x], 7, 'One unit per frame · shared reservation of 7'),
    ),
    'Use the deepest B call chain that fits beside A’s three frames.',
    'Four frames remain. Real frames vary in size, and separate stack limits can apply to each thread.',
  ),
  p(
    'Interleaving Instructions',
    'Can two threads race on just one CPU?',
    'A scheduler can interrupt a multi-instruction operation between its parts. Assume individually atomic loads and stores in this simulated machine.',
    swap('A then B|Both read first|B then A', 1, (x) =>
      line(
        'CPU',
        ['AR AW BR BW', 'AR BR AW BW', 'BR BW AR AW'][x],
        'R reads · W writes one more than the saved value',
      ),
    ),
    'Choose an execution where both increments read the same starting value.',
    'Both reads occur before either write. Each thread computes the same successor and the second store overwrites the first.',
  ),
  p(
    'The Missing Increment',
    'A and B both save 4 locally, add one and store. What is the final shared value?',
    'This read-modify-write spans multiple steps. Two stores can complete even when only one increment survives.',
    tune('Executed steps', 6, 5, (x) =>
      tracks(
        'A|B',
        ['Read Add · · Save ·', '· · Read Add · Save'],
        'Shared value · ' + (x < 5 ? 4 : 5),
        x - 1,
      ),
    ),
    'Stop just after the first store becomes visible.',
    'A stores five at step five. B has already computed five and will store the same value at step six.',
  ),
  p(
    'Split Critical Sections',
    'A worker checks for one remaining seat and reserves it later. Where can a competitor intervene?',
    'Even individually protected operations can be wrong when the decision and update must be indivisible. Protect the entire check-and-act sequence.',
    swap('Check only|Reserve only|Both together', 2, (x) =>
      ribbon('Protected work', 'Parse|Check|Reserve|Notify', 'One shared seat', [[1], [2], [1, 2]][x]),
    ),
    'Cover the smallest complete critical section for testing and taking a seat.',
    'A second worker cannot invalidate the check if every reservation uses the same lock for both operations. Notification can happen outside.',
  ),
  p(
    'Joining a Worker',
    'How can a parent thread wait until a worker result is ready at thread termination?',
    'A successful join synchronizes with thread termination. A timed delay can expire before the work finishes.',
    order(
      'Consume result|Start worker|Worker exits|Worker writes|Join returns',
      '13240',
      tracks(
        'Main|Worker',
        ['Start Join Wait Resume Read', '· Work Save Exit ·'],
        'The join may begin early',
      ),
    ),
    'Arrange the events through safe consumption.',
    'The worker publishes its result before exiting. Join cannot return successfully until termination, so the final read follows the write.',
  ),
  p(
    'Worker Pools',
    'Why limit the number of active workers?',
    'Pools reuse workers across jobs and bound concurrency. Unbounded queues can still grow under sustained overload.',
    gauges(
      'Workers',
      10,
      5,
      'Stack MiB|Queued',
      (x) => [2 * x, 10 - x],
      'Ten jobs · each worker starts one job',
    ),
    'Start as many jobs as possible using at most 10 MiB of worker stacks.',
    'Five two-MiB stacks fit. Five jobs must wait until a worker finishes, even if additional work is available.',
  ),
  p(
    'Put it together · Parallel Counting',
    'How can eight threads count events without touching a shared counter on every event?',
    'Private accumulation avoids contention on one shared location. A final reduction must still see every worker’s completed subtotal.',
    order(
      'Sum subtotals|Publish result|Count locally|Join all workers|Split input',
      '42301',
      bars('A|B|C|D', [7, 3, 6, 4], 'Illustrative worker subtotals'),
    ),
    'Build the parallel count so no partial result is read early.',
    'Split the input, count, then join. The coordinator can now add 7 + 3 + 6 + 4 and publish 20 once.',
  ),
  p(
    'Atomic Test and Set',
    'Two cores atomically exchange a lock bit with 1. Initially it is zero. How many can observe the old value zero before release?',
    'The first exchange sets the bit and receives zero. Later attempts receive one until the owner releases. A real lock also needs suitable memory ordering.',
    swap('A wins|B wins|No release', 1, (x) =>
      line(
        'Lock',
        ['A A Free B', 'B B Free A', 'A A A A'][x],
        'Timeline begins with the first successful acquisition',
      ),
    ),
    'Give B the first turn and A a later successful acquisition.',
    'Only the holder may release this lock. B’s release creates an opportunity for A.',
  ),
  p(
    'Compare and Swap',
    'A compare-and-swap expects 5, proposes 8 and finds 6. What happens to memory?',
    'An atomic conditional update succeeds only when the observed value matches the expectation. Retry loops recompute from fresh state.',
    tune('Expected value', 9, 6, (x) =>
      ribbon(
        'Atomic attempt',
        ['Expect ' + x, 'Found 6', 'Result ' + (x === 6 ? 8 : 6)],
        x === 6 ? 'Swap succeeds' : 'Compare fails',
        [],
        true,
      ),
    ),
    'Make the update from six to eight succeed.',
    'The expected operand must equal the current six. The comparison and write are one operation.',
  ),
  p(
    'Spin or Sleep?',
    'A lock owner will sleep for a long I/O operation. What usually saves waiting CPU time?',
    'Spinning avoids a sleep and wakeup on short waits. Blocking frees the processor, but requires parking and waking a thread.',
    gauges(
      'Wait ticks',
      10,
      4,
      'Spin cost|Park cost',
      (x) => [x, 3],
      'Simplified CPU cost · park plus wake costs 3',
    ),
    'Find the first integer wait for which parking costs strictly less CPU time.',
    'At three the costs tie. From four onward the sleeping option saves CPU under these assumptions.',
  ),
  p(
    'Counting Semaphores',
    'A semaphore starts with three permits. Two successful waits consume how many remaining permits?',
    'A counting semaphore limits simultaneous access to a pool. A post returns capacity and may wake a blocked waiter.',
    tune('Arrivals', 8, 6, (x) =>
      bars('Using|Waiting', [Math.min(x, 4), Math.max(0, x - 4)], 'Four permits · no departures yet'),
    ),
    'Create exactly two waiting requests with all four permits in use.',
    'Requests one through four acquire permits. The fifth and sixth wait for releases.',
  ),
  p(
    'Conditions and Predicates',
    'A waiter wakes up after a condition signal. Why check its predicate again?',
    'A condition wait atomically releases its mutex and waits. On return it has reacquired the mutex. The predicate can still be false.',
    order(
      'Recheck predicate|Lock mutex|Consume if ready|Wait and release|Find queue empty',
      '14302',
      line('Queue', 'Empty Item Empty Item', 'A different consumer may win the race'),
    ),
    'Order a consumer’s path through an empty queue and a wakeup, with reacquisition part of wait.',
    'Checking under the mutex closes the gap between observing empty and sleeping. If the predicate remains false, repeat the wait.',
  ),
  p(
    'Bounded Buffer',
    'A queue of capacity five contains three messages. How many more can enter without a removal?',
    'Consumers need an available item and producers need a free slot. Separate counts track these conditions while a lock protects the data structure.',
    tune(
      'Items removed',
      5,
      3,
      (x) => budget('Existing|Incoming', [5 - x, 3], 6, 'Six slots · incoming batch needs three spaces'),
      1,
    ),
    'Remove the fewest items from a five-item queue to admit all three new items in six slots, then leave one slot free.',
    'The batch and reserve together require four free slots. Removing three from five leaves two, then three arrivals make five.',
  ),
  p(
    'Readers and Writers',
    'What concurrency does a reader-writer lock permit while no writer holds it?',
    'Shared acquisitions can overlap. Exclusive access requires all readers to leave. Admission policy determines whether waiting writers can starve.',
    pick(
      'R1 and R2|R1 and W1|W1 and W2|R1 and R2 and R3',
      '03',
      ribbon('Requests', 'R1|W1|R2|R3|W2', 'R reads · W writes'),
    ),
    'Select all groups that may hold this lock simultaneously.',
    'Any group made solely of readers is compatible here. A writer would need exclusive ownership.',
  ),
  p(
    'Put it together · Build a Barrier',
    'When may a four-worker barrier release its first phase?',
    'A barrier makes every participating worker finish one phase before workers cross to the next. Reusable barriers also distinguish generations.',
    tune('Time', 9, 7, (x) =>
      tracks(
        'A|B|C|D',
        [2, 7, 3, 5].map((n) =>
          nums(9)
            .map((i) => (i < n ? 'Run' : i < 7 ? 'Wait' : 'Next'))
            .join(' '),
        ),
        'Arrivals · ' + [2, 7, 3, 5].filter((n) => n <= x).length + ' of 4',
        x - 1,
      ),
    ),
    'Stop at the earliest release time if arrivals occur at 2, 7, 3 and 5.',
    'The maximum arrival is seven. Faster workers wait for B even though they have no more work in the first phase.',
  ),
]
