// Words that a lesson uses with a special meaning. Tapping one shows its definition.
export const terms: Record<string, string> = {
  capacity:
    'How much a system can do in a given time, such as 200 requests per second. More than that has to wait or gets lost.',
  bottleneck: 'The part of a system that can do the least, and so decides what the whole system can do.',
  percentile:
    'A place in a sorted row. If the 99th percentile is 800 ms, 99 out of 100 answers were at least that fast.',
  'tail latency':
    'The time that the slowest few percent of answers take. They hang behind the rest like a tail.',
  'amdahl’s law':
    'The part of the work that can’t be shared sets a limit to how much faster it gets with more helpers.',
  'universal scalability law':
    'A formula by Neil Gunther. It says that more helpers first bring less and less, and then even slow things down, because they have to agree with each other.',
  'vertical scaling':
    'Making one machine stronger, with more processors, memory or faster disks. Also called scaling up.',
  'horizontal scaling':
    'Putting more machines next to each other and sharing the work. Also called scaling out.',
  'n + 1': 'As many machines as you need, and one more. So one may always be broken.',
  'load test': 'Pretend visitors that a program sends to a system, to see how much it can take.',
  'waiting room':
    'A simple page in front of a busy site. It shows people their place in line and lets them in a few at a time.',
  stateless:
    'Remembering nothing between two requests. Whatever has to be kept lives in a shared place, so any server can take over.',
  'load balancer': 'A program in front of several servers that decides who gets the next request.',
  'the power of two choices':
    'Pick two servers by chance and take the emptier one. That avoids most of the long lines, with only two questions.',
  affinity:
    'Sending the same visitor to the same server, because it still has their data in memory. Also called a sticky session.',
  'rendezvous hashing':
    'A rule that finds a server for a name. Every server makes a bid calculated from both names, and the highest one wins. Also called highest random weight.',
  autoscaling: 'A rule that adds servers when it gets busy and removes them when it’s quiet.',
  serverless:
    'You hand over a piece of a program, and the provider starts it when somebody needs it. You pay for the time it works.',
  'cold start':
    'The time before a sleeping program can answer, because it has to be fetched and started first.',
  queue: 'A list of jobs that wait to be done. One program adds to it, and another works through it.',
  batching: 'Doing many small things in one trip, because the trip costs more than the things.',
  cache:
    'A place close by for answers that were already fetched or calculated, so the next one gets them faster.',
  'hit rate': 'How many of 100 questions find their answer in the cache.',
  lru: 'Least recently used. When the cache is full, whatever wasn’t asked for the longest time has to go.',
  ttl: 'Time to live. After this time, a copy is thrown away and fetched again.',
  'cache stampede':
    'A popular copy expires, and everybody asks the database for the same answer at once.',
  lease: 'A ticket for fetching something. It loses its value if the data changes in the meantime.',
  'hot key': 'A single entry that’s asked for so often that the server it lives on can’t keep up.',
  'metastable failure':
    'A failure that keeps itself alive, even after its cause is gone. It ends when somebody takes off load.',
  'n+1 problem':
    'A page asks for a list, and then once more for each line in it. 50 lines mean 51 questions.',
  'read replica':
    'A copy of a database that only answers questions. All changes go to the main one first.',
  'replication lag': 'The time by which a copy is behind the main database.',
  shard: 'One of the pieces that a large set of data was cut into. Each piece lives on one machine.',
  'connection pool': 'A few open lines to a database that are lent out again and again.',
  'fan-out':
    'One event is written to many places at once, such as a new post to the feed of every follower.',
  partitions: 'Parts of one large table that are stored separately, for example one for each month.',
  monolith: 'A program in which all parts live together and call each other directly.',
  'hedged request':
    'If an answer takes unusually long, ask a second helper and use whichever answer comes first.',
  'noisy neighbor': 'A customer who uses so much of a shared system that it gets slow for the others.',
  cdn: 'Content delivery network. Servers near many cities that keep copies of pictures, videos and code.',
  'attack tree': 'A drawing with a thief’s goal at the top, and below it every way to get there.',
  'attack surface':
    'Everything through which somebody could try to get in: addresses, accounts, programs and people.',
  'trust boundary':
    'The line around everything that only you can change. Whatever crosses it gets checked.',
  'least privilege': 'Everybody gets only the rights they need for their work, and no others.',
  'defense in depth': 'Several different protections behind each other, so that one hole isn’t enough.',
  stride:
    'Six questions for finding gaps: spoofing, tampering, repudiation, information disclosure, denial of service and elevation of privilege.',
  hash: 'A fingerprint of some data: easy to calculate, and impossible to turn back.',
  salt: 'A few random characters, different for everyone, mixed in before the fingerprint is taken.',
  'credential stuffing': 'Trying names and passwords stolen from one site on many others.',
  totp: 'Time-based one-time password: six digits that two devices calculate from a shared secret and the time.',
  passkey:
    'A key pair for signing in. The secret half stays on your device, and only answers to the right address.',
  session:
    'What a site remembers about you after you’ve signed in, so that it doesn’t have to ask with each click.',
  scope: 'What an app may do with the access it has been given, such as reading your name.',
  rbac: 'Role-based access control: rights belong to a job, and people get the job.',
  abac: 'Attribute-based access control: a rule that asks for facts, such as the ward, the time or the owner.',
  injection: 'Text from a visitor that ends up in a command, and is obeyed as one.',
  ssrf: 'Server-side request forgery: getting a server to fetch something that only the server can reach.',
  'audit log': 'A record of who did what and when, kept so that nobody can change it later.',
  'hash chain': 'A list in which each entry is sealed together with the seal of the one before.',
  nonce:
    'A number used once. It makes sure that the same text never turns into the same scramble twice.',
  mac: 'Message authentication code: a seal made from a message and a shared key.',
  'envelope encryption':
    'Locking data with small keys, and the small keys with one big key that never leaves its vault.',
  sbom: 'Software bill of materials: a complete list of all parts in a program.',
  'rate limit': 'How often someone may ask in a certain time, so that something’s left for the others.',
  'token bucket':
    'A limit in which tokens drip into a bucket. Each request takes one, and a full bucket allows a short burst.',
  'base rate':
    'How common something is in the first place. If it’s rare, even a good test is mostly wrong.',
  canary: 'A decoy that nobody has any business touching. If someone does, an alarm goes off.',
  'bug bounty': 'A reward for people who find a gap in a system and report it.',
  sli: 'Service level indicator: the share of visits that went well, as you’ve defined “well”.',
  slo: 'Service level objective: the target you set for yourself, such as 99.9 percent.',
  sla: 'Service level agreement: a promise to customers, with something they get if you break it.',
  'error budget':
    'What may go wrong before you miss your target. At 99.9 percent, that’s 43 minutes a month.',
  'burn rate': 'How fast the budget for mistakes is being used up, compared with the plan.',
  'golden signals':
    'The four numbers that show how a service is doing: traffic, errors, waiting time and how full it is.',
  trace: 'The path of a single request through all parts of a system, with the time each one took.',
  cardinality:
    'How many different values something can have. A yes-or-no label has two, a customer number has millions.',
  runbook: 'A page that says what to try first when a certain alarm goes off.',
  timeout: 'A limit for how long you wait for an answer. After that, you give up and do something else.',
  jitter: 'A bit of chance added to a waiting time, so that not everyone comes back at the same moment.',
  'circuit breaker': 'A fuse for calls to others. After several failures, it stops asking for a while.',
  'graceful degradation':
    'If something small breaks, the page gets a little worse, but it keeps working.',
  outbox:
    'A table with messages that still have to be sent. It’s saved together with the order, so nothing gets lost.',
  'canary release':
    'Giving a new version to a few people first, and to everyone else only if nothing breaks.',
  'blue-green deployment':
    'Two sets of servers side by side, one old and one new. A switch in front decides which one people get.',
  'feature flag': 'A switch in the code. It decides who sees a new feature, without a new release.',
  rpo: 'Recovery point objective: how much data may be missing after a disaster, measured in time.',
  rto: 'Recovery time objective: how long it may take after a disaster until everything runs again.',
}
