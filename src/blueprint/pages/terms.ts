export const terms: Record<string, string> = {
  // Before the first box
  'distributed system':
    'Several computers that work on one task and can only talk to each other by sending messages.',
  safety:
    'A promise that something bad never happens. If you’re in doubt, you can keep it by doing nothing.',
  liveness: 'A promise that something good happens at some point, such as “every picture arrives”.',
  'cap theorem':
    'If a line is cut, a system either refuses some requests, or its parts may give different answers. It can’t avoid both.',
  invariant:
    'A sentence about a system that’s true before and after every step, and never false in between.',
  'back-of-the-envelope calculation':
    'A rough calculation with rounded numbers. It should tell you the size of a problem, not the exact answer.',
  'gray failure':
    'Something is only half broken: too slow, or fine for some and not for others. It’s harder to notice than a crash.',
  'fault model': 'A list of the failures that a system is built to survive, and of those that it isn’t.',
  'round trip':
    'The way to another computer and back. Over long distances, it’s what you mostly wait for.',
  coordination:
    'Everything computers have to tell each other before they may go on. It’s the part that can’t be spread out.',
  adr: 'An architecture decision record: one page that says what was decided, why, and what else there was.',
  // Shapes of a system
  stateless:
    'Forgets everything as soon as the answer is sent. So any copy of the program can take over.',
  stateful: 'Keeps something that would be missed. It can’t simply be replaced by an empty copy.',
  'single leader': 'One server accepts all changes and sets their order. The others copy what it does.',
  'shared nothing':
    'Each server has its own disks and a part of the data, and nobody else can get at it.',
  'control plane':
    'The part that plans: it decides who does what, and notices when something’s missing.',
  'data plane': 'The part that does the work for users, request after request.',
  'static stability':
    'If the planning part fails, everything that’s running keeps running, because it already has all it needs.',
  cell: 'A complete small copy of a system for a part of the users. It shares nothing with the other cells.',
  'blast radius': 'How many people or parts are affected if one thing goes wrong.',
  queue: 'A line of tasks. One program puts them in, another one takes them out when it’s ready.',
  event: 'A note about something that has happened. Whoever is interested can read it.',
  // A store for small things
  'key-value store':
    'A store with three commands: put, get and delete, each for one key. It can’t do much else.',
  tombstone:
    'A line that says something was deleted. It’s needed as long as older values are still lying around.',
  'write-ahead log':
    'A file in which every change is noted before it’s made. After a crash, it’s read again.',
  'lsm tree':
    'A way to store data: collect in memory, write sorted files that never change, and merge them later.',
  'bloom filter':
    'A small field of bits that says “certainly not” or “probably yes” when you ask whether something is in a set.',
  compaction: 'Merging old files into a new one, and dropping everything that’s out of date.',
  'write amplification':
    'How many times a byte is written to the disk over its whole life, because of tidying up.',
  'consistent hashing':
    'Servers and keys sit on a ring. If a server joins, only the keys next to it have to move.',
  'hedged request': 'Asking one more copy than needed, so that a slow one doesn’t hold you up.',
  // A log for everything
  log: 'A list to which you only add at the end. Nothing in it is ever changed.',
  offset: 'The number of a line in the log. A reader remembers it as its bookmark.',
  segment: 'One file of a log. When it’s large or old enough, it’s closed and a new one begins.',
  partition: 'One lane of a log. Order is only guaranteed within a lane.',
  key: 'The part of a message that decides its lane, such as the star. The same key always gets the same lane.',
  'in-sync replicas': 'The copies of a lane that keep up with the leader. Only these are waited for.',
  'high watermark':
    'The line up to which all copies that keep up have everything. Readers see no further.',
  'consumer group': 'Several programs that share the lanes of a log. Each lane belongs to one of them.',
  rebalance: 'Sharing out the lanes again because somebody left or joined the team.',
  'consumer lag': 'How many lines a team is behind the end of the log.',
  'compacted log': 'A log that only keeps the newest line of every key.',
  // Somebody has to decide
  consensus: 'A decision that more than half of a group have agreed on, and that stays decided.',
  'ephemeral node':
    'A note in the council that disappears by itself when the program that wrote it is gone.',
  lease: 'A lock on loan. If nobody extends it, it runs out by itself.',
  'fencing token':
    'A number that goes up with every new lock. Whoever comes with an old number is refused.',
  watch: 'A standing request: tell me when this changes.',
  'thundering herd': 'Many programs wake up at the same moment, although only one of them is needed.',
  // Room for big pictures
  chunk: 'One piece of a large file, often 64 to 256 MB. Each piece can be on a different disk.',
  checksum:
    'A short number computed from the content. If a single bit changes, the number changes, too.',
  metadata: 'Data about data: names, sizes, and where the pieces are.',
  'failure domain': 'Everything that fails for the same reason, such as all servers on one power strip.',
  'erasure coding':
    'Extra pieces are computed from the original ones, so that any of them can replace a missing piece.',
  scrubbing: 'Reading everything now and then, only to find out whether it’s still intact.',
  immutable: 'Never changed after it was written. Something new gets a new name.',
  // Work for a thousand machines
  'data locality': 'Running a program where its data is, so that the data doesn’t have to travel.',
  mapreduce: 'A way to compute on many machines: one function makes notes, the other adds them up.',
  shuffle: 'Moving all notes with the same key to the same machine. Usually the slowest part of a job.',
  straggler: 'A task that takes much longer than all the others, and holds everything up.',
  'backup task': 'A second attempt at a slow task on another machine. The first one to finish counts.',
  deterministic: 'The same input always gives the same result, however often you run it.',
  lineage: 'The recipe of a result: from what and by which steps it was computed.',
  skew: 'The work is spread unevenly, because one key has far more data than the others.',
  'columnar storage': 'Data is stored column by column, so that you only read the columns you need.',
  scheduler: 'The program that decides which job runs on which machine, and when.',
  'fair sharing':
    'Each team has its own line, and they take turns. If others need nothing, you get more.',
  // Answers while it happens
  'event time': 'The moment when something happened, noted by whoever saw it.',
  'processing time': 'The moment when your computer deals with it. It can be much later.',
  window: 'A piece of an endless stream, for example ten minutes, so that you can count something.',
  watermark: 'A mark in the stream that says: I don’t expect anyone older than this anymore.',
  state: 'What a program has in its memory: its counts, its lists, whatever it has learned so far.',
  checkpoint: 'A saved photo of the state, together with the bookmarks that belong to it.',
  backpressure: 'Whoever can’t keep up slows down the one in front, step by step, back to the source.',
  // One database, five mountains
  range:
    'A sorted piece of a table, for example all stars from A to C, with its own copies and its own leader.',
  'commit wait': 'A short pause before “done”, until the stamp of a write is certainly in the past.',
  'external consistency':
    'If one change was finished before another one began, the database puts them in this order, too.',
  'hybrid clock':
    'A stamp made of a time and a small counter. It never goes back behind what it has read.',
  mvcc: 'Several versions of each value are kept, so that you can read the state at a certain moment.',
  snapshot: 'Everything as it was at one single moment.',
  pacelc:
    'If the line is cut: available or consistent? Else: quick or consistent? The second one counts every day.',
  // Close to the reader
  'read model':
    'A table that already looks like the answer to one question, so that nothing has to be computed.',
  'change data capture':
    'Reading along in the log of a database and passing on every change, without touching the database.',
  'local index':
    'Each server has an index of its own rows. Easy to write, but a question goes to everybody.',
  'global index':
    'An index that’s a table of its own, spread by its key. One server knows the answer, but a write visits two.',
  'scatter-gather': 'Ask many machines the same question and put their answers together.',
  'fan-out':
    'One event becomes many: each fan gets a note. Done when writing, or only when somebody reads.',
  cdn: 'Many small data centers all over the world that keep copies of pictures and pages close to people.',
  stampede: 'A cached value expires, and everybody asks for a new one at the same moment.',
  // Long errands
  'idempotency key':
    'A name for one intention. If the same key comes again, the other side doesn’t do it a second time.',
  'durable execution':
    'A program whose steps are all noted. After a crash, it’s played again and goes on where it was.',
  saga: 'A chain of steps in different systems. If one fails, the ones before it are taken back in the opposite order.',
  'fair queueing': 'Everyone has a line of their own, and the helpers take turns between the lines.',
  // Often offline
  'offline-first': 'The program works with its own copy, and the line is only used to compare notes.',
  crdt: 'A data type that can be changed in several places at once and still ends up the same everywhere.',
  uuid: 'A name with 122 random bits. Anyone can make one up, and it practically never comes up twice.',
  // Change it while it runs
  'feature flag': 'A switch that turns something on or off within seconds, without a new version.',
  'shadow traffic':
    'Real questions also go to the new system. Its answers are only compared, never shown.',
  // Would it hold?
  'model checking':
    'A program tries every step from every possible situation and shows the shortest way to break a promise.',
  seed: 'A number from which all the chance in a run is made. The same seed always gives the same run.',
  linearizable:
    'Everything looks as if there were one copy, and each request happened at one moment between question and answer.',
  'metastable failure':
    'The cause is gone, but the system keeps itself down, because the effect feeds itself.',
  'decision record': 'Half a page that says what was decided, why, and what it costs.',
}
