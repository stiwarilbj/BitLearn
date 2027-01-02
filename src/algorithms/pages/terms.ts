// Words with a dotted line under them, and what they mean
export const terms: Record<string, string> = {
  algorithm:
    'A list of clear moves that leads from a question to its answer, for every allowed question, and that comes to an end.',
  specification:
    'The exact promise of an algorithm: what comes in, what comes out, and what happens in the odd cases.',
  'edge case':
    'An input at the border of what’s allowed, such as an empty list, a single item, or only equal ones.',
  invariant:
    'A sentence that’s true before the first round of a loop, and after each round. At the end, it says why the result is right.',
  'greatest common divisor':
    'The largest whole number that divides two numbers without a rest. For 18 and 12, it’s 6.',
  counterexample:
    'A single case in which a promise isn’t kept. One is enough to prove that “always” is wrong.',
  'brute force': 'Trying every possible case. It’s often slow, easy to write, and hard to get wrong.',
}
