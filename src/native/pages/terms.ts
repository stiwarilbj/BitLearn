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
}
