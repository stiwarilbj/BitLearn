import { p, swap, ribbon, pick, line, order, bars, heat, tune, tracks, path, flow } from './tools.ts'
export const memory = [
  p(
    'Wait for Whom?',
    'A needs a mutex held by B. Where does the arrow point in a wait-for graph?',
    'An edge points to the owner that must make progress. A chain can end at an owner that is still runnable.',
    swap('Chain|Cycle|Independent', 1, (x) =>
      ribbon('Dependencies', ['A → B|B → C', 'A → B|B → A', 'A → B|C → D'][x], 'One owner per mutex'),
    ),
    'Make A and B each depend on the other.',
    'A circular wait on exclusive locks with no outside release leaves both stuck.',
  ),
  p(
    'Conditions for Deadlock',
    'Can ordinary mutex deadlock occur when nobody waits while holding a lock?',
    'Classical resource deadlock requires exclusion, hold-and-wait, no forced release and circular wait. Preventing one can avoid this form of deadlock.',
    pick(
      'Exclusive locks|Hold while waiting|High utilization|No forced release|Circular wait',
      '0134',
      line('Owners', 'A B C A', 'Each waits for the next owner'),
    ),
    'Select all four necessary conditions in this resource model.',
    'CPU utilization can be low during deadlock. The other four describe why no participant can free a required resource.',
  ),
  p(
    'A Global Lock Order',
    'Every thread acquires lower-ranked locks before higher-ranked locks. What becomes impossible?',
    'Consistent acquisition order prevents circular dependencies even when work overlaps. Every code path must obey the same rule.',
    order(
      'Cache|Directory|File|Device',
      '1203',
      bars('Cache|Directory|File|Device', [3, 1, 2, 4], 'Acquire in increasing rank'),
    ),
    'Order the four locks by the global rule.',
    'Ranks 1, 2, 3 and 4 correspond to Directory, File, Cache and Device. A thread holding Device cannot request Directory.',
  ),
  p(
    'A Safe Sequence',
    'A system has a safe completion order. What does that prove under the stated maximum demands?',
    'A safety check simulates granting remaining needs and reclaiming resources. An unsafe state lacks that guarantee even if no current request blocks.',
    order(
      'A|B|C',
      '120',
      heat(
        'A|B|C',
        'Held|Needs',
        [
          [1, 5],
          [2, 1],
          [2, 3],
        ],
        'One free unit · finish one job at a time',
      ),
    ),
    'Find the only feasible completion order with these remaining needs.',
    'B can finish with one free unit and releases two, leaving three. C can then finish, leaving five for A.',
  ),
  p(
    'Starvation Without a Cycle',
    'A low-priority job is always ready but fresh urgent work keeps winning. What is happening?',
    'A scheduler can keep making progress while one job waits indefinitely. Aging raises a waiting job’s effective priority.',
    tune('Ticks waiting', 10, 6, (x) =>
      bars('Waiting|Fresh', [2 + x, 7], 'Higher score wins · fresh wins ties'),
    ),
    'Find the first tick when the waiting job outranks fresh work.',
    'At five ticks the scores tie. The sixth raises the waiting job’s score to eight.',
  ),
  p(
    'Progress Without Completion',
    'Two workers repeatedly release and retry in perfect synchrony. Neither ever finishes. What is this called?',
    'Livelocked workers keep reacting but fail to advance their goal. Different retry delays can break symmetry.',
    swap('Together|Stagger|Both pause', 1, (x) =>
      tracks(
        'A|B',
        [
          ['Try Yield Try Yield', 'Try Yield Try Yield'],
          ['Try Done · ·', 'Wait Wait Try Done'],
          ['Wait Wait Wait Wait', 'Wait Wait Wait Wait'],
        ][x],
        'A successful worker reaches Done',
      ),
    ),
    'Choose a schedule in which both workers complete.',
    'B defers until A finishes. Random backoff can reduce repeated collisions without providing a deterministic guarantee.',
  ),
  p(
    'Priority Inversion',
    'High waits for a lock held by Low. Medium keeps preempting Low. Who needs a temporary boost?',
    'Priority inheritance lends the blocked task’s urgency to the owner. Otherwise unrelated medium work can delay the high-priority task.',
    tune('Owner priority', 9, 6, (x) =>
      bars('Owner|Medium|Blocked', [x, 5, 9], 'Highest runnable wins · Medium wins ties'),
    ),
    'Find the smallest owner priority that lets it run ahead of Medium.',
    'Six suffices here. Full inheritance could raise the owner to nine until it releases the contested lock.',
  ),
  p(
    'Put it together · Find the First Cycle',
    'A waits on B, B waits on C and C is running. Is the chain already deadlocked?',
    'A runnable owner can still unblock the chain. For single-instance nonpreemptible resources, a closed wait cycle prevents progress.',
    path(
      'Edges added',
      'None|A → B|B → C|C → A|D → C',
      'No waiters|A waits|C can run|A, B, C form a cycle|D also waits',
      3,
    ),
    'Stop at the first edge count that creates deadlock. Earlier edges stay in place.',
    'C’s request for A closes the cycle. D is later blocked behind the cycle without being a member.',
  ),
  p(
    'Two Views of Address Zero',
    'Can two processes both use virtual address 100 for different data?',
    'The memory management unit translates addresses under the current address space. Identical numbers can refer to different physical bytes.',
    swap('Process A|Process B|Process C', 1, (x) =>
      ribbon(
        'Translate',
        ['VA 100', 'Base ' + [200, 500, 800][x], 'PA ' + [300, 600, 900][x]],
        'Base plus offset',
        [],
        true,
      ),
    ),
    'Find the process whose virtual address 100 resolves to physical 600.',
    'Process B adds a base of 500. Switching the translation context changes the physical destination.',
  ),
  p(
    'Base and Bounds',
    'A segment starts at 400 and has length 100 bytes. Is offset 100 valid?',
    'A bounds check compares the unsigned offset with the segment length before adding the base. Equality is already outside.',
    tune('Offset', 12, 9, (x) =>
      line('Segment', '0 1 2 3 4 5 6 7 8 9', x < 10 ? 'Physical ' + (400 + x) : 'Bounds fault', x),
    ),
    'Find the last valid offset in this smaller ten-byte segment.',
    'Offsets zero to nine map to physical 400 through 409. Ten would reach another region.',
  ),
  p(
    'Code, Heap and Stack',
    'Which region commonly holds dynamically allocated objects?',
    'A process maps executable code, data and regions for dynamic allocation and stacks. Exact layouts depend on the runtime and platform.',
    pick(
      'Mutable heap|Read-only text|Writable stack|Read-only constants',
      '02',
      ribbon('Virtual layout', 'Text|Data|Heap|Gap|Stack', 'Separate permissions for each region'),
    ),
    'Select the listed regions normally writable here.',
    'Stack frames and mutable objects require write access. Read-only pages can be protected even from accidental writes by their own process.',
  ),
  p(
    'Split an Address',
    'With 16-byte pages, which part of virtual address 37 identifies its byte within a page?',
    'The quotient is the virtual page number. Translation replaces that page number and keeps the low offset bits unchanged.',
    tune('Virtual address', 31, 21, (x) =>
      ribbon(
        'Eight-byte pages',
        ['VA ' + x, 'Page ' + Math.floor(x / 8), 'Offset ' + (x % 8)],
        'VA = page × 8 + offset',
        [],
        true,
      ),
    ),
    'Choose the address on page 2 at offset 5 for eight-byte pages.',
    'Two whole pages use 16 bytes. Adding five gives address 21.',
  ),
  p(
    'From Page to Frame',
    'Page 2 maps to frame 5. With eight bytes per frame, where does offset 3 land?',
    'Physical frames need not follow virtual page order. Hardware combines the mapped frame base with the unchanged offset.',
    tune('Virtual page', 3, 2, (x) =>
      heat(
        '0|1|2|3',
        'Frame|Offset 3',
        [4, 1, 6, 2].map((v) => [v, v * 8 + 3]),
        'Selected physical address · ' + ([4, 1, 6, 2][x] * 8 + 3),
      ),
    ),
    'Find the virtual page that reaches physical byte 51 in this table.',
    'Frame six starts at 48. Page two selects it and offset three reaches 51.',
  ),
  p(
    'Permissions Travel with Mappings',
    'A valid page is marked readable but not writable. What should a store cause?',
    'Page-table attributes restrict operations. A protection fault gives the kernel a chance to handle cases such as copy-on-write or to reject access.',
    pick(
      'Read text|Write text|Execute heap|Write heap',
      '12',
      heat(
        'Text|Heap',
        'Read|Write|Execute',
        [
          [1, 0, 1],
          [1, 1, 0],
        ],
        '1 permits access · 0 denies it',
      ),
    ),
    'Select all operations that would fault under these permissions.',
    'Text lacks write permission and heap lacks execute permission. Both mappings are present.',
  ),
  p(
    'One Frame, Two Mappings',
    'A shared buffer appears at different virtual addresses. Can both processes see updates?',
    'A shared mapping aliases physical storage. Software still needs synchronization to agree on when updates become visible.',
    tune('B frame', 7, 4, (x) =>
      tracks(
        'A|B',
        ['F2 F4 F5', 'F' + x + ' F6 F7'],
        x === 4 ? 'Shared target' : 'Compare A page 1 with B page 0',
      ),
    ),
    'Make B’s first virtual page alias A’s second.',
    'Both entries must point to frame four. Their virtual page numbers can differ.',
  ),
  p(
    'Put it together · Trace a Load',
    'A virtual address is valid but its backing page is on disk. Can the CPU finish the load immediately?',
    'Demand paging lets the kernel fetch data on first access. A restartable instruction can be retried after the mapping is installed.',
    order(
      'Install present mapping|Read backing page|Retry load|Raise page fault|Validate region',
      '34102',
      flow('CPU|Fault|Kernel|Disk|CPU', 1, 'Valid file-backed page · free frame available'),
    ),
    'Order the recovery path after a missing translation reveals a nonresident page.',
    'The fault handler validates the address, fetches the data and installs the mapping before retrying. An invalid region would take a different path.',
  ),
]
