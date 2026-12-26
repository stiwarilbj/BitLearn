// Words that a lesson uses with a special meaning. Tapping one shows its definition.
export const terms: Record<string, string> = {
  'cloud native':
    'A way of building programs from loosely coupled parts that can fail, grow and be replaced on their own. It’s about how something is built, not where it runs.',
  'conway’s law':
    'An observation from 1968: the parts of a system end up looking like the groups that built it, and the links between the parts like the talks between the groups.',
  'bounded context':
    'An area in which every word has exactly one meaning, such as the shop, the florists or the couriers. A good candidate for a program of its own.',
  'anti-corruption layer':
    'A thin layer at the border that translates a neighbor’s words into your own, so that a change over there doesn’t spread through your program.',
  coupling:
    'How strongly two parts hang together. If one often has to change because the other did, they’re tightly coupled.',
  cohesion:
    'How well the things inside one part belong together. High cohesion means that they change for the same reasons.',
  'modular monolith':
    'One program with firm walls inside. Each module has its own data, and the others may only use a few functions that it offers.',
  'strangler fig':
    'A way to replace an old program piece by piece. A door in front of it sends more and more paths to the new one, until nobody asks the old one anymore.',
  'architecture decision record':
    'A short note about one decision: the situation, what was decided, what speaks against it, and when to look at it again. Often called an ADR.',
  'backward compatible':
    'A change is backward compatible if everybody who used the old version can carry on without changing anything.',
  'tolerant reader':
    'A program that only takes what it needs from a message, and looks past everything else. That lets others add fields without asking.',
  'protocol buffers':
    'A compact format for messages, made by Google. Fields have numbers instead of names, and both sides know the list. Often called protobuf.',
  grpc: 'A way to call functions in another program over HTTP/2, usually with messages in protocol buffers. One connection carries many calls at once.',
  'service discovery':
    'Finding out at which addresses a service can be reached right now. The list is kept by a registry, by DNS or by Kubernetes.',
  lease: 'A promise with an expiry date. Whoever wants to stay on the list has to renew it in time.',
  'health check':
    'A small question that’s asked every few seconds, to find out whether a copy should get visitors.',
  'fail open':
    'If the check itself gives a strange result, let everybody through. With health checks: if nearly all copies look ill, trust none of the answers.',
  sidecar:
    'A second program that runs next to each copy of a service and handles its calls. The service itself doesn’t know about it.',
  'service mesh':
    'All the assistants of all services together, plus one place that tells them what to do. Istio and Linkerd are examples.',
  deadline:
    'The moment after which nobody needs the answer anymore. It travels along with a request, unlike a timeout, which each program sets for itself.',
  'backend for frontend':
    'A small service that belongs to one screen or one app. It asks all the others and puts together exactly what that screen needs.',
  event:
    'A message that says what has happened, such as “bouquet ordered”. Whoever sends it doesn’t say what should be done about it.',
  cloudevents:
    'A standard for the outside of an envelope: every event says its type, its source, a number and which version of the rules it follows.',
  log: 'A list of events that only grows at the end. Readers don’t take anything out. Each one remembers how far it has read.',
  replay:
    'Letting a reader go through old events again, usually to correct a mistake or to give a new program its history.',
  lag: 'How far a reader is behind the newest event. If it keeps growing, the reader is too slow or stuck.',
  partition:
    'One lane of a log. Events in the same partition are read in order, and different partitions are read independently.',
  'partition key': 'The value that decides which lane an event goes to. Same key, same lane.',
  saga: 'A series of steps in several programs, where each step has an opposite that undoes it if a later one fails.',
  'durable execution':
    'Running a program so that every finished step is saved. After a crash, it continues where it stopped, even weeks later.',
  'dead letter queue':
    'A separate place for messages that couldn’t be handled after several tries, so that they don’t block the others.',
  reconciliation:
    'Comparing two lists that should agree, such as orders and deliveries, to find what’s missing on one side.',
  'shared database':
    'A database that several services read and write directly. Each of its columns becomes a promise to all of them.',
  cqrs: 'Command Query Responsibility Segregation: one model for writing, and one or more others for reading, kept up to date by events.',
  'event sourcing':
    'Storing every change as an event and calculating the current state from them, like the lines of a bank account.',
  snapshot:
    'A saved result up to a certain event, so that you don’t have to read everything from the beginning.',
  'dual write':
    'Writing the same change into two systems one after the other. If something fails in between, they differ from then on.',
  watermark:
    'A mark in a log that says “up to here”. When a table is copied in parts, two of them show what changed during one part.',
  'crypto-shredding':
    'Deleting data by deleting the key it was encrypted with. What’s left can’t be read by anybody.',
  reservation:
    'Holding something for one person for a limited time. If they don’t pay in time, it’s free again.',
  stateless:
    'Without anything of its own that would be missed. A stateless copy can be stopped and replaced at any time.',
  keda: 'A tool that starts and stops copies in Kubernetes depending on events, such as the length of a queue. It can also go down to zero.',
  priority:
    'The rank of a pod. If there’s no room for one with a higher priority, pods with a lower one have to leave.',
  backpressure:
    'A signal that travels backward: if the next station is full, the one before it slows down, all the way to the start.',
  'adaptive concurrency':
    'Letting a program find out by itself how many requests may run at the same time, by watching how long answers take.',
  'metastable failure':
    'An outage that stays after its cause is gone, because something, often repeated tries, keeps the system overloaded.',
  'shuffle sharding':
    'Giving each customer their own small selection of copies. Hardly anybody has exactly the same one, so a problem spreads to very few.',
  'slow start':
    'Giving a copy that has just started only a few requests at first, and then more and more, until it’s warmed up.',
  'control loop':
    'A program that keeps comparing what should be with what is, and takes a small step whenever they differ.',
  'level-triggered':
    'Acting on what’s true right now. The opposite, edge-triggered, acts on the message that something has changed, and misses it if the message gets lost.',
  operator:
    'A control loop for one particular kind of thing, such as databases, written by people who know it well.',
  'golden path':
    'The supported way to build and run a service, with everything included. Leaving it is allowed.',
  guardrail:
    'A rule that a program checks by itself at the entrance. It lets everything good pass without a wait, and says how to fix the rest.',
  'blast radius': 'How much is affected if a certain part fails or a certain mistake is made.',
  mtls: 'TLS in which both sides show a certificate, so each of them knows who the other one is.',
  'request isolation':
    'Sending only certain requests to a test version, with a note that travels along through all services.',
  trace: 'The whole story of one request: which services worked on it, when, and who called whom.',
  span: 'One piece of work inside a trace, with a start, an end, and the one who asked for it.',
  'critical path':
    'The chain of steps that the customer really waited for. Speeding up anything else changes nothing.',
  'tail sampling':
    'Deciding whether to keep a trace only once it’s over, so that errors and slow ones can be kept on purpose.',
  'shadow traffic': 'Copies of real requests for a new version, whose answers no customer ever sees.',
  'can-i-deploy':
    'A question to the table of tested contracts: does this version fit everything that’s live right now?',
}
