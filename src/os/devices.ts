import {
  p,
  path,
  tune,
  nums,
  line,
  gauges,
  order,
  tracks,
  bars,
  swap,
  budget,
  fmt,
  pick,
} from './tools.ts'
export const devices = [
  p(
    'Behind a Device Driver',
    'Which component translates a generic block request into controller-specific commands?',
    'A driver implements device operations behind a stable kernel interface. This lets filesystem logic work with different controllers.',
    path(
      'Layer',
      'Application|Filesystem|Block queue|Driver|Controller',
      'Read bytes|Resolve blocks|Queue request|Encode command|Operate hardware',
      3,
    ),
    'Stop where the queued request becomes a device-specific command.',
    'The driver prepares controller commands and arranges completion handling. Queueing and filesystem translation happen earlier.',
  ),
  p(
    'Polling for Completion',
    'How does polling discover that a device has finished?',
    'Polling can give low latency for fast operations but spends processor cycles even when nothing has changed.',
    tune(
      'Poll interval',
      8,
      3,
      (x) =>
        line(
          'Ticks',
          nums(12)
            .map((i) => (x && (i + 1) % x === 0 ? 'P' : '·'))
            .join(' '),
          'Checks in twelve ticks · ' + (x ? Math.floor(12 / x) : 0),
        ),
      1,
    ),
    'Choose the shortest positive integer interval giving at most four checks in twelve ticks.',
    'Polling at 3, 6, 9 and 12 meets the budget. Longer gaps can increase detection delay.',
  ),
  p(
    'Interrupt Moderation',
    'Why might a device group several completions into one interrupt?',
    'Coalescing amortizes handler overhead but the first arrival in a group may wait for others or a timeout.',
    gauges(
      'Events per interrupt',
      8,
      4,
      'Interrupts|First wait',
      (x) => (x ? [Math.ceil(16 / x), x - 1] : [0, 0]),
      '16 evenly spaced events · positive batch sizes',
      1,
    ),
    'Use the smallest positive batch that limits the run to four interrupts.',
    'Four events per notification give four interrupts. The first event waits three arrival intervals in a full batch.',
  ),
  p(
    'Direct Memory Access',
    'Who moves the payload during a DMA transfer after the CPU configures it?',
    'Direct memory access lets hardware transfer data to or from memory. Software provides valid mappings and observes ownership and synchronization rules.',
    order(
      'Handle completion|Prepare buffer|Start DMA|Consume received bytes',
      '1203',
      tracks(
        'CPU|Device',
        ['Map Start Work Finish Use', '· · DMA Done ·'],
        'Device writes a receive buffer',
      ),
    ),
    'Order a receive with CPU access after completion handling.',
    'The driver makes the buffer available, starts the engine and waits for completion. It synchronizes for CPU access before consuming the data.',
  ),
  p(
    'Keep Transfers in Flight',
    'A device handles four independent requests simultaneously. How many waves do twelve equal requests need at full utilization?',
    'Queue depth can expose device parallelism. Beyond saturation additional outstanding work may raise queueing delay without increasing throughput.',
    tune(
      'Outstanding requests',
      8,
      4,
      (x) =>
        bars(
          'Waves',
          [x ? Math.ceil(12 / Math.min(x, 4)) : 0],
          x ? 'Device parallelism capped at four' : 'No requests submitted',
        ),
      1,
    ),
    'Find the smallest positive depth that completes twelve requests in three waves.',
    'Four requests in flight fill all lanes. A fifth waits for an available lane.',
  ),
  p(
    'Overlap with Double Buffering',
    'A device fills one buffer while a CPU processes another. What must be prevented?',
    'Double buffering separates producer and consumer ownership. After startup, the slower stage often sets throughput.',
    swap('Same buffer|Ping-pong|Fully serial', 1, (x) =>
      tracks(
        'Device|CPU',
        [
          ['A A A ·', '· A A A'],
          ['A B A ·', '· A B A'],
          ['A · B ·', '· A · B'],
        ][x],
        'A and B are buffers · one column per tick',
      ),
    ),
    'Overlap the stages without both touching the same buffer in a tick.',
    'Alternating buffers lets the CPU consume the previous result during the next transfer. Both stages must agree before reusing a buffer.',
  ),
  p(
    'Latency Versus Bandwidth',
    'A device transfers 8 MiB in four seconds. What is its average throughput?',
    'Throughput measures a rate over an interval. Latency follows one operation from issue to completion, including queueing.',
    tune('Transfers', 10, 6, (x) =>
      bars('MiB/s', [x * 2], 'Each transfer is 4 MiB · two-second window'),
    ),
    'Complete enough transfers for exactly twelve MiB per second.',
    'Six transfers move 24 MiB in two seconds. Aggregate bandwidth alone cannot tell us which request waited longest.',
  ),
  p(
    'Put it together · Follow the Completion',
    'A disk interrupt signals a completed read. Does the interrupted process have to be the reader?',
    'The controller can finish while unrelated code runs. The driver matches a completion to its request and can wake the waiting thread.',
    order(
      'Dispatch reader|Match request|Reader resumes|Signal completion|Wake reader',
      '31402',
      line('CPU', 'B IRQ OS B Reader', 'One blocked reader · deferred dispatch'),
    ),
    'Order the completion path from device signal to resumed execution.',
    'A wakeup marks the reader eligible. Scheduling determines when the saved execution context is restored.',
  ),
  p(
    'Seek, Rotate, Transfer',
    'A disk spends 4 ms seeking, 3 rotating and 1 transferring. What is total service time without queueing?',
    'Magnetic drives move a head, wait for the target sector and transfer data. Random access can spend most of its time positioning.',
    tune('Seek ms', 10, 5, (x) =>
      budget('Seek|Rotate|Transfer', [x, 3, 2], 10, 'Ten millisecond service target'),
    ),
    'Find the maximum seek that meets this target.',
    'The other phases consume five milliseconds. Reducing seek distance can matter more than increasing transfer bandwidth for small requests.',
  ),
  p(
    'Shortest Seek First',
    'The head is at track 50. Requests wait at 12, 44 and 71. Which is nearest?',
    'Shortest seek time first greedily minimizes the next movement in a distance model. Far requests may wait while nearby requests keep arriving.',
    swap('Track 5|Track 45|Track 80', 1, (x) =>
      bars('Distance', [Math.abs([5, 45, 80][x] - 40)], 'Head starts at 40', ' tracks', 40),
    ),
    'Choose the next request that minimizes movement from track 40.',
    'Track 45 is only five tracks away. A shortest immediate move need not give a globally shortest route.',
  ),
  p(
    'Sweep with LOOK',
    'A head moves upward from 40. Requests are at 10, 55 and 90. Which does LOOK serve first?',
    'LOOK reverses at the final pending request in a direction. SCAN goes to the device boundary under the classic definition.',
    order('20|85|10|50', '3102', line('Tracks', '10 20 40 50 85', 'Start 40 · sweep right first', 2)),
    'Serve all requests with one LOOK sweep and return.',
    'Serve 50 then 85 before reversing to 20 and 10. Direction can be more important than nearest distance.',
  ),
  p(
    'Flash Writes Out of Place',
    'Why might an SSD write an updated logical page to a different physical location?',
    'Flash translation maps logical addresses to physical pages. An overwrite can program a fresh page, update the mapping and mark the old copy stale.',
    path(
      'Update',
      'Old|New data|Remap|Stale|Reclaim',
      'L maps to P2|P7 programmed|L now maps to P7|P2 obsolete|Erase after preserving other live pages',
      2,
    ),
    'Find the first step where a logical read is routed to P7.',
    'Programming alone leaves the old mapping active. The translation update makes the replacement visible in this simplified model.',
  ),
  p(
    'Garbage Collection',
    'An erase block has eight pages, three still live. How many must be preserved before erasing?',
    'Flash garbage collection relocates valid pages then erases a whole block. Copying live data adds internal writes.',
    swap('Block A|Block B|Block C', 1, (x) =>
      line(
        'Flash',
        ['L L L L · · · ·', 'L · · · · · · ·', 'L L · · · · · ·'][x],
        'L live · dots stale · equal block sizes',
      ),
    ),
    'Choose the block that needs the fewest copied pages.',
    'B needs just one copy and yields seven net free page slots. Real controllers also consider wear.',
  ),
  p(
    'Write Amplification',
    'The host writes four pages while flash programs six. What is write amplification?',
    'Internal copying and metadata can increase physical traffic. More spare capacity can make it easier to reclaim sparsely populated blocks.',
    tune('Extra pages', 10, 4, (x) =>
      bars('Host|Physical', [8, 8 + x], fmt((8 + x) / 8) + '× amplification'),
    ),
    'Maximize extra writes under a 1.5× limit for eight host pages.',
    'Twelve physical pages divided by eight logical pages is 1.5. Four are overhead.',
  ),
  p(
    'Mirrors and Stripes',
    'Two equal disks store identical copies of every block. What is usable capacity relative to one disk?',
    'Mirroring stores redundant copies. Striping alone spreads different blocks across devices for capacity and parallelism without redundancy.',
    pick(
      'Disk 0 fails|Disks 0 and 2 fail|Disks 0 and 1 fail|Disks 2 and 3 fail',
      '01',
      tracks('Mirror A|Mirror B', ['D0 D1', 'D2 D3'], 'Copies within a row · both rows needed'),
    ),
    'Select all listed failures that preserve a copy in both mirror pairs.',
    'Losing one drive from each pair is survivable. Losing both copies of either pair removes some data.',
  ),
  p(
    'Put it together · Parity Recovery',
    'A stripe stores data bits 1 and 0 plus their XOR parity. What is parity?',
    'Single parity allows reconstruction of one missing member of a stripe. The surviving data and parity jointly constrain the missing value.',
    swap('Missing 0|Missing 1', 1, (x) =>
      line('Stripe', '1 1 ' + x + ' 1', 'Three data bits then parity · computed XOR ' + (1 ^ 1 ^ x)),
    ),
    'Choose the missing third bit so the data XOR matches stored parity one.',
    'The first two ones cancel. The missing bit must be one. A second missing data member would leave the result ambiguous.',
  ),
]
