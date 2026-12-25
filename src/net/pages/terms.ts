// Words that a lesson uses with a special meaning. Tapping one shows its definition.
export const terms: Record<string, string> = {
  router:
    'A box that connects networks. It reads the address on each packet and passes it on in the right direction.',
  'name server': 'A machine that knows which number belongs to a name such as shop.example.',
  server: 'A computer, or a program on one, that waits for questions and answers them.',
  packet: 'A small piece of data with an address on it, usually no more than 1,500 bytes.',
  queue: 'Packets that wait in a router because the line is busy. When it’s full, new ones are dropped.',
  bandwidth: 'How much data a line carries per second, usually counted in megabits.',
  latency: 'The time a message needs. It’s usually measured there and back, in milliseconds.',
  overhead: 'Everything that’s sent in addition to the message itself, such as addresses and receipts.',
  transit: 'A deal in which one network pays another to reach the entire internet.',
  peering:
    'A deal in which two networks swap traffic for their own customers directly, usually for free.',
  'internet exchange': 'A place where many networks connect to one shared switch and swap traffic.',
  jitter:
    'How uneven the travel times of packets are. Calls suffer from it more than from a steady delay.',
  bufferbloat:
    'Long delays caused by queues that are too large. Often a single upload fills the queue of a home router.',
}
