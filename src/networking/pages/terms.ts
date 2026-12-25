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
  backoff: 'Waiting for a random time after a crash, and for longer after each further one.',
  'mac address': 'The address of a network card, 6 bytes long. It only counts inside the local network.',
  switch: 'A box that joins the cables of a local network and sends each frame to the right socket.',
  arp: 'Address Resolution Protocol: the question “Who has this IP address?”, sent to everybody on the local network.',
  vlan: 'A virtual local network: a group of sockets that behave as if they had a switch of their own.',
  trunk:
    'A cable between two switches that carries several networks. Each frame has a tag with its network.',
  'longest match': 'The rule that a router uses if several lines fit: the one with the most bits wins.',
  mtu: 'Maximum transmission unit: the largest packet that a link accepts. On most links, that’s 1,500 bytes.',
  ttl: 'Time to live: a number in every IP packet. Each router takes one off, and at zero the packet is thrown away.',
  'distance vector':
    'A way to find routes: each router only knows distances, and it learns them from its neighbors.',
  'link state':
    'A way to find routes: every router reports its own links to all others, so that each one has the full map.',
  bgp: 'Border Gateway Protocol: how independent networks tell each other what can be reached through them.',
  'route leak':
    'When a network passes on routes that it should have kept to itself, and attracts traffic it can’t carry.',
  bandwidth: 'How many bits fit through a line per second.',
  latency: 'How long it takes until something arrives at the other end.',
  codel:
    'Controlled Delay: a router watches how long packets wait and drops one if the wait doesn’t go away.',
  ecn: 'Explicit Congestion Notification: a router marks a packet to say that it’s getting full, instead of dropping it.',
  jitter: 'How much the delay changes from packet to packet.',
  sack: 'Selective acknowledgment: the receiver lists which pieces have arrived beyond the first gap.',
  'receive window':
    'How much more the receiver has room for. It’s in every receipt, and the sender must not exceed it.',
  'slow start':
    'The first phase of a TCP connection: the sender doubles the amount each round until something gets lost.',
  'bandwidth-delay product':
    'Speed times the time there and back: how much has to be on its way to keep a line full.',
  socket: 'A connection as a program sees it: something you can read from and write to, like a file.',
  'event loop':
    'A program that sleeps until one of its connections has something new, handles that, and sleeps again.',
  'thundering herd':
    'Many programs that wait for the same thing and all start moving at the same moment.',
  'random jitter': 'A pause that’s partly rolled with dice, so that many programs don’t act in step.',
  'network byte order': 'The order of bytes on the Internet: the largest part of a number goes first.',
  multicast: 'Sending something to a group. Only devices that joined the group receive it.',
  'load balancer': 'A machine that shares out requests for one address among several servers.',
  'leaf-spine network':
    'A network from two layers of switches. Each lower one (leaf) has a cable to each upper one (spine).',
  oversubscription: 'How much more the servers could send than the cables upward can carry.',
  'virtual machines':
    'Computers that only exist as programs. Many of them run on one real computer, the host.',
  vxlan:
    'A way to wrap local networks into ordinary packets, with room for 16 million separate networks.',
  overlay: 'A network that exists only as a second envelope on top of another network.',
  vpn: 'Virtual private network: an encrypted tunnel that connects places over the open Internet.',
  'stateful firewall': 'A firewall that remembers allowed conversations and lets the answers through.',
  'software-defined networking':
    'One program decides for the whole network, and the switches only carry out what it wrote into their tables.',
  incast: 'Many computers answer one at the same moment and flood the last cable.',
  microbursts:
    'Spikes in the traffic that last for thousandths or millionths of a second. An average doesn’t show them.',
  percentile:
    'A place in the sorted line. The 99th percentile is the value that 99 out of 100 stay below.',
  'shared risk': 'Something that two seemingly separate parts depend on, so that they fail together.',
  'denial of service': 'Flooding a service with so many requests that real visitors can’t get through.',
  'syn cookies': 'A way to greet guests without writing anything down until they’ve answered.',
}
