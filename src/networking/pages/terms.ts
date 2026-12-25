// Words that a lesson uses with a special meaning. Tapping one shows its definition.
export const terms: Record<string, string> = {
  noise: 'Everything on a line that nobody sent: heat, motors, neighbors. It’s always there.',
  'physical layer':
    'The lowest part of every network: cables, plugs, antennas, and the way bits travel on them.',
  constellation:
    'The set of points that two sides agreed on for their signals. Each point stands for several bits.',
  frame: 'A piece of data on one link, with a beginning, an end, and a checksum.',
  'bit stuffing': 'Adding a bit that means nothing, so that the end mark can’t appear inside a message.',
  checksum: 'A short number calculated from a message and sent along, so that damage can be noticed.',
  crc: 'Cyclic redundancy check: a checksum that works like the remainder of a division. It notices nearly all accidents.',
  'forward error correction':
    'Sending extra bits so that the receiver can repair mistakes without asking again.',
  decibel:
    'A unit for how many times stronger or weaker something is. 3 dB are about twice, 10 dB are ten times.',
  'link budget':
    'The sum of everything that makes a signal stronger or weaker on its way, from sender to receiver.',
}
