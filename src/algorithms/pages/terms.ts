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
  'big o': 'A way to say how fast the steps grow with the input, without numbers in front and without small parts. O(n²) means: at most like n².',
  logarithm: 'How often you can halve a number until 1 is left. For 1,024, it’s 10.',
  'linear search': 'Looking at one item after the other until the right one turns up. It works for any list, in any order.',
  sentinel: 'An extra item at the end of a list that stops the search for sure. So the loop doesn’t have to check for the end.',
  'binary search': 'Searching in a sorted list by looking into the middle and throwing away the half that can’t have it.',
  'off-by-one error': 'A mistake by exactly one place: one round too many, one too few, or the card next to the right one.',
  monotonic: 'Once it has changed, it never changes back. First every answer is no, and from some point on, every answer is yes.',
  'local maximum': 'A place that’s at least as high as its direct neighbors. Somewhere else, there may be a higher one.',
  galloping: 'Searching with strides that double each time, and then halving the last stretch. It’s quick for things near the start.',
  'interpolation search': 'Searching in a sorted list by estimating the place from the value, as with names in a phone book.',
  'lower bound': 'A number of steps that no algorithm can get below, however clever it is. It’s a statement about the problem.',
  'total order': 'An order in which any two things can be compared, the answers never contradict each other, and there are no circles.',
  'sort key': 'The part of an item that decides about its place, such as the number on a card or the last name of a guest.',
  'selection sort': 'Sorting by looking for the smallest item of the rest and putting it next, again and again.',
  'insertion sort': 'Sorting by sliding each new item to the left until it fits in between the ones that are already in order.',
  adaptive: 'Getting faster when the input is easier, such as a list that’s nearly in order already.',
  'bubble sort': 'Sorting by comparing neighbors and swapping them if they’re the wrong way around, round after round.',
  inversion: 'Two items that are the wrong way around: the larger one comes first. They don’t have to be neighbors.',
  shellsort: 'A sort that first compares items far apart, then closer and closer ones, and neighbors last.',
  stable: 'A sort that leaves equal items in the order in which they were before.',
  recursion: 'A function that solves a problem by calling itself with a smaller version of the same problem.',
  'base case': 'The smallest problem, for which a recursion knows the answer right away and doesn’t call itself anymore.',
  'call stack': 'The pile of function calls that haven’t finished yet. Only the one on top is at work, and the others wait.',
  'stack overflow': 'What happens when too many calls wait for each other and the memory for them is full.',
  induction: 'A proof in two steps: it’s true for the smallest case, and if it’s true for one size, it’s true for the next.',
  memoization: 'Writing down each answer of a function, so that the same question never has to be worked out twice.',
  permutation: 'One possible order of some things. Three things have six of them, and ten have 3.6 million.',
  subset: 'Some of the things from a collection, in no particular order. It can also be empty, or have them all.',
  'tail call': 'A call that’s the very last thing a function does. Nothing has to be remembered, so a loop can do the same.',
}
