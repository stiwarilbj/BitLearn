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
}
