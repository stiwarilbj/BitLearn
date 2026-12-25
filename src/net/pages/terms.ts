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
  'ip address':
    'The number that says where a machine is. The older kind has 32 bits, the newer one 128.',
  prefix: 'The front part of an address, which names the network. Its length is written after a slash.',
  subnet: 'A part of a network with a block of addresses of its own, often separated by a router.',
  'default gateway': 'The router that gets every packet for an address outside your own network.',
  dhcp: 'The way a device asks for an address when it joins a network, and gets one on loan.',
  lease: 'The time for which a device may keep its address. It’s usually renewed at half time.',
  nat: 'Network address translation: a router swaps private addresses for its own public one and back.',
  port: 'A number that tells which program or connection on a machine a packet is meant for.',
  'routing table': 'A router’s list of address blocks, with the neighbor to use for each of them.',
  'longest prefix match':
    'If several rows of a routing table fit an address, the one with the most matching bits is used.',
  bgp: 'The language in which networks tell each other which addresses can be reached through them.',
  dns: 'The system that turns names such as shop.example into numbers. No single machine knows all of them.',
  resolver: 'The machine that finds the number for a name on your behalf and remembers it for a while.',
  ttl: 'Time to live: the number of seconds for which an answer may be used again without asking.',
  cname: 'A record that makes one name a nickname for another one.',
  mx: 'A record that names the machine which takes the mail for a name.',
  'health check':
    'A small question that’s asked every few seconds to find out whether a machine still works.',
  anycast:
    'Several places that announce the same address, so that routers lead everybody to the closest one.',
  firewall: 'A guard that compares every packet with a list of rules and lets it pass or drops it.',
  handshake:
    'A short exchange before the real talk, in which two machines make sure they hear each other.',
  tcp: 'Rules for delivery with greeting, numbers and receipts. Everything arrives, and in the right order.',
  udp: 'A way to send single packets without greeting, receipts or order. Quick, and nothing is promised.',
  'round trip': 'The time for a question to arrive and for its answer to come back.',
  receipt:
    'A note from the receiver that says up to which byte everything has arrived. Also called an ACK.',
  window: 'The amount of data that may be on the way before the first receipt is back.',
  'congestion control':
    'The habit of sending less when packets get lost, so that everybody on a shared line gets through.',
  'head-of-line blocking': 'Finished pieces have to wait because one piece in front of them is missing.',
  quic: 'A newer way of delivery on top of UDP, with the lock built in and a separate row for each file.',
  http: 'The rules for requests and answers on the web. A first line, some notes, an empty line, then the contents.',
  safe: 'A request that changes nothing on the server, such as reading a page. Anybody may send it at any time.',
  idempotent: 'Doing it twice has the same effect as doing it once, such as setting an address.',
  header: 'One of the notes in a request or an answer: a name, a colon and a value.',
  redirect:
    'An answer that says “it’s over there” and gives the new address. The browser goes there by itself.',
  api: 'An entrance for programs. You send requests and get back plain data instead of a page.',
  json: 'A simple way to write down data as names and values, in curly brackets. Nearly every language reads it.',
  'idempotency key':
    'A random number that stays the same for every try of one wish, so that it’s only carried out once.',
  tls: 'The lock on a connection. It keeps others from reading or changing what passes, and it checks the name.',
  vpn: 'A tunnel to another machine that sends your traffic on from there. The café sees nothing, and the owner of that machine sees more.',
  'forward secrecy':
    'Each connection gets a key of its own that’s thrown away. A key stolen later opens nothing that was recorded.',
  certificate:
    'A small file that ties a name to a key for a limited time, signed by an authority your computer trusts.',
  passkey:
    'A login with a pair of keys. The secret half stays on your device and only answers to the right site.',
  cookie:
    'A short note that a site gives your browser. The browser shows it with every later request to that site.',
  csrf: 'A strange page makes your browser send a request to a site where you’re logged in.',
  origin:
    'Scheme, host and port of an address. Two pages belong together only if all three are the same.',
  cors: 'Notes in an answer that say which other origins may read it. The browser enforces them.',
  xss: 'A stranger’s text runs as a script in your page, because the page didn’t treat it as text.',
  'content security policy':
    'A header in which a page says which scripts may run. Everything else is ignored.',
  'threat model': 'A list of what could go wrong, how likely it is and how bad it would be.',
  'largest contentful paint':
    'The moment when the largest picture or block of text on the first screen is there. LCP for short.',
  cache: 'A store of copies close to where they’re needed, so that nobody has to fetch them again.',
  etag: 'A short mark for one version of a file. With it, a browser can ask whether its copy is still right.',
  cdn: 'A network of machines around the world that keep copies of a site and answer people nearby.',
  'hit ratio': 'Out of all requests, the part that a cache can answer by itself.',
  polling:
    'Asking again and again whether there’s something new, because the server can’t start talking.',
  'service worker':
    'A small program that a site leaves in your browser. It answers requests from its own store, even without a line.',
}
