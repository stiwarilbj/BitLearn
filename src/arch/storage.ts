import {
  p,
  swap,
  bars,
  tune,
  nums,
  curve,
  heat,
  tracks,
  order,
  ribbon,
  word,
  field,
  signal,
  budget,
  line,
} from './tools.ts'
export const storage = [
  p(
    'Why Memory Has Layers',
    'Why put a small SRAM cache beside a large DRAM memory?',
    'An SRAM cell uses a feedback circuit to retain state under power. A DRAM cell stores charge more densely but requires sensing and refresh.',
    swap('SRAM only|DRAM only|Both', 2, (x) =>
      bars(
        'Area|Mean wait',
        [
          [90, 2],
          [12, 40],
          [24, 6],
        ][x],
        'Illustrative units · both limits are 30.',
      ),
    ),
    'Meet both the area limit and mean wait limit in this example.',
    'A small fast layer catches enough requests to keep average wait low, while the dense layer holds the full working set.',
  ),
  p(
    'Charge Leaks Away',
    'A DRAM cell holds a bit as charge on a tiny capacitor. Why refresh it even while power stays on?',
    'Refresh periodically senses and restores rows. It takes time and energy and can briefly prevent ordinary accesses.',
    tune('Ticks', 10, 6, (x) =>
      curve(
        nums(11).map((i) => 10 - i),
        x,
        'Illustrative charge units · reliable at 4 or above.',
        'Elapsed ticks',
      ),
    ),
    'Refresh at the last modeled tick with at least four charge units remaining.',
    'At tick 6 the cell retains four units. The next tick crosses the teaching threshold.',
  ),
  p(
    'Open a Row',
    'A DRAM bank is precharged. What does an ACTIVATE command select?',
    'The wordline connects a row of cells to bitlines. Sense amplifiers detect small voltage differences and restore the cell charges while holding the row open.',
    tune('Row', 3, 2, (x) =>
      heat(
        '0|1|2|3',
        '0|1|2|3',
        nums(4).map((r) => nums(4).map((c) => (r === x ? 4 * r + c : null))),
        'Open row contains bytes ' + 4 * x + ' through ' + (4 * x + 3) + '.',
      ),
    ),
    'Open the row containing byte 11.',
    'In a four-byte row, integer division by four selects row 2 and the remainder selects column 3.',
  ),
  p(
    'A Row Buffer Hit',
    'A bank already holds row 5 open. Which request avoids another activation?',
    'A row hit can read the sense amplifiers directly. A different row in the same bank normally requires closing the old row first.',
    swap('Row 6|Row 5|Row 2', 1, (x) =>
      bars(
        'Precharge|Activate|Read',
        x === 1 ? [0, 0, 3] : [3, 4, 3],
        'Open row 5 · illustrative cycles.',
      ),
    ),
    'Obtain a read in three cycles with the existing open row.',
    'Row 5 avoids seven cycles of close and activate work in this model.',
  ),
  p(
    'Banks in Parallel',
    'Two requests need different rows. Which placement lets their activations overlap most easily?',
    'Independent banks can overlap internal work. A shared channel still serializes data bursts and imposes command timing constraints.',
    swap('Same bank|Split banks', 1, (x) =>
      tracks(
        'Bank A|Bank B|Bus',
        x
          ? ['A A R · ·', '· A A R ·', '· · A B ·']
          : ['A A R P A A R', '· · · · · · ·', '· · A · · · A'],
        'A activate · R read · P precharge. Last row names the bus owner.',
      ),
    ),
    'Finish both reads by the fourth slot without overlapping bus transfers.',
    'The second bank activates before the first read finishes. Its data uses the next bus slot.',
  ),
  p(
    'Bandwidth from Bursts',
    'A channel transfers eight bytes per beat and issues two beats per clock. How many bytes move in four clocks?',
    'Burst transfers pay setup once and use consecutive data beats. Advertised transfer rate already counts the beats per second.',
    tune('Beats', 12, 8, (x) => bars('Transferred|Line', [8 * x, 64], 'Eight data bytes per beat.')),
    'Transfer one 64-byte cache line with no excess beats.',
    'Eight beats supply 64 bytes. At two beats per clock the burst occupies four clocks.',
  ),
  p(
    'Keep Requests in Flight',
    'A link delivers one byte per ns after a latency of 64 ns. How many bytes must be outstanding to cover that latency?',
    'The bandwidth-delay product estimates concurrency needed to keep the path busy. Independent misses can overlap when enough tracking entries exist.',
    tune('Outstanding lines', 10, 4, (x) =>
      bars('In flight|Needed', [x * 64, 256], '64 ns latency · 4 bytes per ns · 64 bytes per line.'),
    ),
    'Find the minimum line count for full utilization in the ideal model.',
    'The path needs 256 bytes outstanding. Four independent cache lines supply that much.',
  ),
  p(
    'Put it together · Change the Open Row',
    'A bank has row A open but needs row B. Which command closes the old row?',
    'Precharge equalizes bitlines after the previous row has been restored. The next activation can then sense another row safely.',
    order(
      'Read column|Precharge A|Transfer data|Activate B',
      '1302',
      ribbon(
        'Bank transition',
        'Row A|Ready|Row B',
        'Assume all required command delays are respected.',
        [0],
        true,
      ),
    ),
    'Construct the command and data sequence for the row conflict.',
    'Close A, activate B, issue the column read and receive the burst. A row hit could skip the first two steps.',
  ),
  p(
    'Split a Virtual Address',
    'With 4096-byte pages, how many bits form the byte offset?',
    'Translation replaces the virtual page number while preserving the offset. Page size determines where to split the address.',
    tune('Virtual byte', 63, 37, (x) =>
      word(
        [field(x >> 4, 2, 'Page'), field(x, 4, 'Offset')],
        'Tiny 16-byte pages · page ' + (x >> 4) + ' · offset ' + (x & 15),
        true,
      ),
    ),
    'Form page 2, offset 5 in this smaller system.',
    'Two pages take 32 bytes. Adding five gives virtual address 37.',
  ),
  p(
    'Cache a Translation',
    'A TLB contains a valid translation granting read access. What work can the CPU usually skip on a matching read?',
    'A translation lookaside buffer maps a virtual page to a physical frame and permissions. A hit still needs the actual data access.',
    swap('Page 0|Page 1|Page 2', 2, (x) =>
      signal(
        'Virtual page|TLB|Frame',
        [String(x), x ? 'Hit' : 'Miss', x ? String(x + 3) : 'Walk'],
        1,
        'Cached pages · 1 → 4 and 2 → 5.',
      ),
    ),
    'Use a cached translation to reach frame 5.',
    'Page 2 has the required entry. Every offset on that page shares the mapping.',
  ),
  p(
    'Walking Tables',
    'A three-level page table needs one memory lookup per level. With no TLB hit or caching, how many total reads including the final data read?',
    'Each entry points to the next table until a leaf supplies the frame. A TLB miss can be resolved without a page fault when the mapping exists.',
    tune('Levels', 5, 4, (x) =>
      bars(
        'Table reads|Data read',
        [x, 1],
        'Serial accesses · ' + (x + 1) + '. Zero levels models a TLB hit.',
      ),
    ),
    'Make a load require five serial reads including its data.',
    'Four table entries precede the data access. A cached translation could avoid all four.',
  ),
  p(
    'Overlap Translation and Lookup',
    'A virtually indexed, physically tagged cache can start selecting a set early. Where should its set bits lie for a simple alias-free design?',
    'Offset-based indexing starts array access alongside TLB lookup. The physical tag then validates the candidate line, so aliases reach the same set.',
    tune('Index bits', 9, 6, (x) =>
      budget('Byte offset|Set index', [6, x], 12, '4 KiB pages · 64-byte lines.'),
    ),
    'Use the most set bits that still fit inside the page offset.',
    'Six line-offset bits leave six set bits, allowing 64 sets per way.',
  ),
  p(
    'An Address for a Device',
    'A store to one special address starts a device transfer. What makes this possible?',
    'A mapped device register responds to loads or stores with device-specific behavior. Access widths, ordering and caching rules can differ from ordinary RAM.',
    tune('Address', 7, 6, (x) =>
      line('Target', 'RAM RAM RAM RAM RAM RAM Go Ack', 'The last two addresses control a device.', x),
    ),
    'Select the address that starts a transfer without acknowledging it.',
    'Address 6 selects Go. Address 7 has a different side effect.',
  ),
  p(
    'Direct Memory Access',
    'A device must place a block in RAM. With DMA, who issues the bulk data transfers after setup?',
    'The CPU prepares descriptors. A device can issue memory transactions within its allowed address space, and the CPU later checks completion and data visibility.',
    tune('Blocks', 8, 4, (x) =>
      bars(
        'CPU copy|DMA setup',
        [4 * x, 4],
        'CPU cycles only · four cycles per copied block or four to set up one batch.',
      ),
    ),
    'Make CPU copying cost exactly four times the fixed setup cost.',
    'Four blocks consume sixteen CPU cycles. Actual transfer latency is separate from CPU time spent issuing work.',
  ),
  p(
    'Polling or Interrupts?',
    'A sensor rarely produces data. What allows the core to do unrelated work without repeatedly reading status?',
    'Interrupts trade continuous polling for event handling overhead. Very frequent events may benefit from batching or polling instead.',
    tune('Events', 10, 5, (x) =>
      bars('Polling|Interrupts', [30, 6 * x], 'CPU cycles in one interval · six per handler.'),
    ),
    'Find the rate where both strategies cost the same CPU time.',
    'Five events cost thirty handler cycles. Above this point fixed polling costs less in this simplified interval.',
  ),
  p(
    'Put it together · Receive a Packet',
    'A device signals a completed DMA receive. Why must software follow the platform’s synchronization rules before reading the payload?',
    'Device ownership, memory ordering and cache maintenance belong to the DMA contract. Here the driver synchronizes after observing completion and before reading data.',
    order(
      'Handle completion|Publish buffer|Read payload|Synchronize for CPU|Device writes bytes',
      '14032',
      ribbon(
        'Receive queue',
        'Driver|Device|Driver',
        'Ownership crosses the device boundary twice.',
        [1],
        true,
      ),
    ),
    'Trace a receive operation from an already prepared buffer through its first CPU read.',
    'Publish the buffer, let DMA fill it, observe completion, perform the required visibility step and then consume the payload.',
  ),
]
