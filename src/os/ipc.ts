import {
  p,
  tune,
  line,
  swap,
  bars,
  budget,
  nums,
  gauges,
  compare,
  ribbon,
  pick,
  flow,
  order,
  tracks,
} from './tools.ts'
export const ipc = [
  p(
    'Free Space in Pieces',
    'Holes of 3, 4 and 3 KiB remain. Can a contiguous 6 KiB request fit?',
    'External fragmentation leaves enough aggregate space but no suitable contiguous run. Virtual contiguity can hide this when scattered frames are allowed.',
    tune('Request KiB', 9, 4, (x) =>
      line('Memory', '· · · A · · · · B · · ·', x <= 4 ? 'Fits a hole' : 'No contiguous fit'),
    ),
    'Find the largest contiguous request these free cells can hold, one KiB each.',
    'The middle four cells form the longest free run. Allocated blocks prevent combining separated holes.',
  ),
  p(
    'First Fit or Best Fit?',
    'A request for four units sees holes 8, 5 and 6. Which does first fit choose?',
    'First fit stops at the first sufficient hole. Best fit searches for the tightest adequate space and can leave very small fragments.',
    swap('First fit|Best fit|Last fit', 1, (x) =>
      bars(
        'Hole A|Hole B|Hole C',
        [
          [4, 5, 6],
          [8, 1, 6],
          [8, 5, 2],
        ][x],
        'Remaining after allocating four',
      ),
    ),
    'Preserve the eight-unit hole and leave the smallest possible remainder in the chosen hole.',
    'Best fit takes five and leaves one. A tight fit can preserve larger runs for future requests.',
  ),
  p(
    'Merge Adjacent Holes',
    'Two free blocks touch in address order. What can coalescing do?',
    'Allocators can merge neighboring free blocks to reduce external fragmentation. Boundary metadata helps find physical neighbors efficiently.',
    swap('Release A|Release B|Release C', 1, (x) =>
      line(
        'Heap',
        ['· · · · B · · C', 'A · · · · · · C', 'A · · · B · · ·'][x],
        'Initially A · · · B · · C',
      ),
    ),
    'Release one block to create a six-cell hole.',
    'B separates two free runs of three and two. Freeing it joins both runs and its own cell.',
  ),
  p(
    'Buddy Blocks',
    'A buddy allocator rounds a five-unit request up to which power of two?',
    'Buddy allocation recursively halves larger blocks. Only the original matching pair of free buddies can merge at a given size.',
    tune(
      'Requested units',
      16,
      9,
      (x) =>
        budget(
          'Used|Slack',
          [x, x ? 2 ** Math.ceil(Math.log2(x)) - x : 0],
          16,
          'Block size · ' + (x ? 2 ** Math.ceil(Math.log2(x)) : 0),
        ),
      4,
    ),
    'Find the smallest request that consumes a sixteen-unit block.',
    'Eight still fits a smaller order. Nine needs sixteen and leaves seven unused units inside the block.',
  ),
  p(
    'Internal Fragmentation',
    'A 10 KiB allocation occupies three 4 KiB pages. How much internal slack remains?',
    'Internal fragmentation is unused space inside allocated units. It differs from holes between allocations.',
    tune(
      'Request KiB',
      16,
      13,
      (x) =>
        budget(
          'Payload|Slack',
          [x, 4 * Math.ceil(x / 4) - x],
          16,
          'Pages reserved · ' + Math.ceil(x / 4),
        ),
      1,
    ),
    'Reserve exactly four pages while leaving three KiB unused.',
    'Four pages reserve sixteen KiB. A thirteen-KiB payload uses one KiB of the last page.',
  ),
  p(
    'Slabs of Objects',
    'Why cache equal-sized kernel objects in a slab?',
    'A slab maintains slots for objects of a given type or size class. Reusing a free slot avoids a general search for every request.',
    tune('Live objects', 12, 8, (x) =>
      line(
        'Slab',
        nums(12)
          .map((i) => (i < x ? 'Used' : '·'))
          .join(' '),
        'Twelve slots · ' + (12 - x) + ' free',
      ),
    ),
    'Keep a reserve of four slots while admitting the most live objects.',
    'Eight occupied slots leave four ready for a burst. Empty slabs may be returned to a lower-level allocator.',
  ),
  p(
    'Reserve Versus Commit',
    'A process maps a huge anonymous range but touches one page. Must the full range already occupy RAM?',
    'A virtual reservation can precede physical allocation. Residency depends on pages actually faulted in, reclaim and the system’s commitment policy.',
    gauges(
      'Pages touched',
      10,
      3,
      'Virtual KiB|Resident KiB',
      (x) => [40, 4 * x],
      'Ten reserved pages · distinct first writes · no eviction',
    ),
    'Make exactly 12 KiB resident without shrinking the mapping.',
    'Three first writes need three frames. The forty-KiB virtual span remains intact.',
  ),
  p(
    'Put it together · Choose a Heap Layout',
    'Three objects are six units each. What is their total payload?',
    'Size classes trade simplicity against slack. A design must consider the full mix of allocation sizes.',
    compare(
      '8-unit|6-unit|10-unit',
      1,
      'Payload|Slack',
      [
        [18, 6],
        [18, 0],
        [18, 12],
      ],
      'Three six-unit objects · one slot each',
    ),
    'Fit all objects in twenty units with the listed fixed slot sizes.',
    'Six-unit slots fit exactly. Eight-unit slots require 24 and ten-unit slots require 30 before metadata.',
  ),
  p(
    'Descriptors Are Handles',
    'Two processes both call read on descriptor 3. Are they guaranteed to refer to the same file?',
    'A descriptor is a small process-local index. The referenced open file description contains information such as the current file offset.',
    tune('Descriptor', 4, 3, (x) =>
      ribbon(
        'Lookup',
        ['FD ' + x, ['input', 'log', 'errors', 'notes', 'data'][x]],
        'Process P descriptor table',
        [],
        true,
      ),
    ),
    'Find the descriptor in P that currently refers to notes.',
    'Entry three points to notes. Closing it could let a later open reuse the same integer for a different file.',
  ),
  p(
    'Duplicate the Handle',
    'A process duplicates a regular file descriptor using dup. What do the two descriptors share?',
    'A read through one descriptor advances the offset seen through its duplicate. Two independent opens normally create separate offsets.',
    tune('Bytes read by B', 8, 5, (x) =>
      bars('A offset|B offset', [3 + x, 3 + x], 'A read 3 from offset zero · B is a duplicate'),
    ),
    'Advance both views to byte offset eight using B.',
    'B must read five more bytes. Both handles reference the same underlying open file state.',
  ),
  p(
    'A Pipe Has Two Ends',
    'A blocking read encounters an empty pipe with a live writer. What normally happens?',
    'A pipe transports a byte stream through a kernel buffer. A reader can block until bytes arrive or the final writer closes.',
    swap('Empty, writer open|Data waiting|Empty, writers closed', 2, (x) =>
      line(
        'Pipe',
        x === 1 ? 'A B · ·' : '· · · ·',
        ['Reader blocks', 'Read two bytes', 'Read returns zero'][x],
      ),
    ),
    'Make a positive-length blocking read report end of file.',
    'Buffered bytes must be drained and every write descriptor closed. A forgotten duplicate keeps the reader waiting.',
  ),
  p(
    'Pressure Travels Upstream',
    'A producer writes faster than a consumer drains a bounded pipe. What eventually limits the producer?',
    'Blocking writes can stall when the pipe lacks capacity. This backpressure bounds queued data and couples the producer’s speed to its consumer.',
    tune('Rounds', 6, 4, (x) =>
      budget('Queued', [Math.min(8, x * 2)], 8, 'Net gain 2 bytes per round · excess waits'),
    ),
    'Find the first round that fills an initially empty eight-byte buffer.',
    'Four rounds add eight bytes. Beyond that, sustained production must slow or data must queue elsewhere.',
  ),
  p(
    'Connect a Pipeline',
    'To send a producer’s normal output into a pipe, which standard descriptor should it redirect?',
    'A Unix shell can use dup2 to install a pipe endpoint under a standard descriptor. The consumer receives its input through descriptor zero.',
    pick(
      'Producer keeps read end|Producer keeps write end|Consumer keeps read end|Parent keeps write end',
      '12',
      flow('Producer|Pipe|Consumer', 1, 'After setup · parent only waits'),
    ),
    'Select exactly the endpoints that should stay open after redirection.',
    'The producer writes and consumer reads. Closing unused duplicates lets the reader eventually observe EOF.',
  ),
  p(
    'Shared Memory Messages',
    'After two processes map the same buffer, what additional mechanism protects concurrent changes?',
    'Shared memory avoids copying each message through a pipe. Locks or release and acquire operations coordinate access to initialized data.',
    order(
      'Observe ready with acquire|Write payload|Read payload|Publish ready with release',
      '1302',
      tracks(
        'Sender|Receiver',
        ['Write Publish · ·', '· · Observe Read'],
        'Receiver sees the published flag',
      ),
    ),
    'Order this single-message exchange so the receiver sees initialized bytes.',
    'The release publishes earlier writes. An acquire observing that release orders the later payload read after initialization.',
  ),
  p(
    'Readiness Notifications',
    'A readiness API reports that a socket is readable. Does that reserve its bytes for this worker?',
    'Readiness can change before a worker runs. Nonblocking reads let an event loop handle a stale event without getting stuck.',
    swap('Block indefinitely|Return to polling|Treat as EOF', 1, (x) =>
      line(
        'Worker',
        ['Event Wait Wait', 'Event Retry Poll', 'Event Close ·'][x],
        'Read found no bytes and returned EAGAIN',
      ),
    ),
    'Keep the connection open and serve other clients after a stale notification.',
    'EAGAIN means the operation would currently block. Return to the readiness loop instead of treating temporary emptiness as EOF.',
  ),
  p(
    'Put it together · End the Pipeline',
    'A consumer has drained the buffer. The producer exited, but the parent still holds a write descriptor. Why is the consumer stuck?',
    'Kernel pipe lifetime depends on open endpoints, including inherited duplicates. Process exit closes only that process’s descriptors.',
    order(
      'Reader sees EOF|Drain buffered bytes|Close parent duplicate|Producer writes|Producer closes',
      '34210',
      line(
        'Events',
        'Send Exit Cleanup Drain EOF',
        'Assume parent cleans up after producer exits and before reader runs',
      ),
    ),
    'Order this specific trace through EOF.',
    'The writer closes after sending. Parent cleanup removes the final writer. The consumer still receives all queued data before a later read returns zero.',
  ),
]
