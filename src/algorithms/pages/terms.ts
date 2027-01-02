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
  'big o':
    'A way to say how fast the steps grow with the input, without numbers in front and without small parts. O(n²) means: at most like n².',
  logarithm: 'How often you can halve a number until 1 is left. For 1,024, it’s 10.',
  'linear search':
    'Looking at one item after the other until the right one turns up. It works for any list, in any order.',
  sentinel:
    'An extra item at the end of a list that stops the search for sure. So the loop doesn’t have to check for the end.',
  'binary search':
    'Searching in a sorted list by looking into the middle and throwing away the half that can’t have it.',
  'off-by-one error':
    'A mistake by exactly one place: one round too many, one too few, or the card next to the right one.',
  monotonic:
    'Once it has changed, it never changes back. First every answer is no, and from some point on, every answer is yes.',
  'local maximum':
    'A place that’s at least as high as its direct neighbors. Somewhere else, there may be a higher one.',
  galloping:
    'Searching with strides that double each time, and then halving the last stretch. It’s quick for things near the start.',
  'interpolation search':
    'Searching in a sorted list by estimating the place from the value, as with names in a phone book.',
  'lower bound':
    'A number of steps that no algorithm can get below, however clever it is. It’s a statement about the problem.',
  'total order':
    'An order in which any two things can be compared, the answers never contradict each other, and there are no circles.',
  'sort key':
    'The part of an item that decides about its place, such as the number on a card or the last name of a guest.',
  'selection sort':
    'Sorting by looking for the smallest item of the rest and putting it next, again and again.',
  'insertion sort':
    'Sorting by sliding each new item to the left until it fits in between the ones that are already in order.',
  adaptive: 'Getting faster when the input is easier, such as a list that’s nearly in order already.',
  'bubble sort':
    'Sorting by comparing neighbors and swapping them if they’re the wrong way around, round after round.',
  inversion:
    'Two items that are the wrong way around: the larger one comes first. They don’t have to be neighbors.',
  shellsort:
    'A sort that first compares items far apart, then closer and closer ones, and neighbors last.',
  stable: 'A sort that leaves equal items in the order in which they were before.',
  recursion:
    'A function that solves a problem by calling itself with a smaller version of the same problem.',
  'base case':
    'The smallest problem, for which a recursion knows the answer right away and doesn’t call itself anymore.',
  'call stack':
    'The pile of function calls that haven’t finished yet. Only the one on top is at work, and the others wait.',
  'stack overflow':
    'What happens when too many calls wait for each other and the memory for them is full.',
  induction:
    'A proof in two steps: it’s true for the smallest case, and if it’s true for one size, it’s true for the next.',
  memoization:
    'Writing down each answer of a function, so that the same question never has to be worked out twice.',
  permutation:
    'One possible order of some things. Three things have six of them, and ten have 3.6 million.',
  subset:
    'Some of the things from a collection, in no particular order. It can also be empty, or have them all.',
  'tail call':
    'A call that’s the very last thing a function does. Nothing has to be remembered, so a loop can do the same.',
  merge:
    'Making one sorted list out of two sorted lists, by always taking the smaller one of the two front items.',
  'merge sort':
    'Sorting by cutting a list in half, sorting both halves in the same way, and merging them.',
  'divide and conquer':
    'Cutting a problem into smaller ones of the same kind, solving those, and building the answer out of their answers.',
  'recursion tree':
    'A picture of all calls of a recursion, floor by floor, to add up how much work each floor has.',
  recurrence:
    'A formula that describes the time for a problem with the time for smaller ones, such as T(n) = 2 · T(n/2) + n.',
  'bottom-up':
    'Starting with the smallest pieces and putting them together, instead of starting at the top and cutting.',
  run: 'A part of a list that’s in order already. Sorts like Timsort look for them before they do any work.',
  'master theorem':
    'A rule that tells how fast a recursion with equal parts is, by comparing the work on neighboring floors.',
  pivot:
    'The item that everything else gets compared with in a split. Smaller ones go to one side, larger ones to the other.',
  partition:
    'Splitting a list into two sides with one question, such as “smaller than the pivot?”. It takes one walk and no extra space.',
  quicksort: 'Sorting by splitting a list around a pivot, and then doing the same with both sides.',
  'fisher–yates shuffle':
    'A fair way to shuffle: go through the places, and for each, draw one of the cards that aren’t placed yet.',
  'dutch national flag problem':
    'Sorting a row of three colors in one walk, with swaps and three markers.',
  quickselect:
    'Finding the item in one place of the order by splitting around pivots and going on with one side only.',
  'median of medians':
    'A way to find a pivot that’s never bad: the middle of the middles of groups of five.',
  introsort:
    'A sort that starts as quicksort, counts its floors, and switches to heapsort if it goes too deep.',
  'lower limit':
    'A proof that no algorithm of a certain kind can do with fewer steps, not even one that nobody has invented yet.',
  'counting sort':
    'Sorting by counting how many times each value comes up, and working out the places from that.',
  'radix sort':
    'Sorting numbers or words one digit or letter at a time, with a few piles in each round.',
  'bucket sort':
    'Putting each item into a box for its size, and then sorting the few items inside each box.',
  'external sort':
    'Sorting more data than fits into memory: sort parts of it, write them to disk, and then merge them.',
  'two pointers':
    'Two markers on a sorted list that only move in one direction each, and rule out many pairs with every step.',
  'sweep line':
    'An imaginary line that moves across all things from left to right and only stops where something begins or ends.',
  'merging intervals':
    'Turning overlapping stretches into as few separate ones as possible, going through them by their start.',
  'sliding window':
    'A stretch of a list that moves on step by step. What comes in gets added, and what drops out gets taken away.',
  'convex hull':
    'The tightest outline around a set of points that only bends outward, like a rubber band around lamps.',
  median:
    'The value in the middle when everything’s in order. Half of the others are smaller, and half are larger.',
  state: 'Everything you need to know about a position to go on from there, and nothing more.',
  'breadth-first search':
    'A search in rings. It sees everything one step away first, then two steps, and so it finds the fewest steps.',
  'depth-first search':
    'A search that goes through one door after another as far as it can, and turns around at dead ends.',
  cycle: 'A way along arrows or doors that leads back to where it began.',
  bipartite:
    'Can be split into two groups so that connections only go between the groups and never stay inside one.',
  'topological order':
    'A line in which everything comes after the things it has to wait for, so no arrow points backward.',
  weight:
    'The price of a door, a road or an arrow: minutes, distance, money, or whatever should add up to as little as possible.',
  'dijkstra’s algorithm':
    'Finds the cheapest ways from one start by always settling the nearest place that’s left. It needs prices that are never below zero.',
  'bellman–ford algorithm':
    'Looks at all arrows round after round and improves what it can. It works with prices below zero and finds circles that pay.',
  'floyd–warshall algorithm':
    'Finds the cheapest way for all pairs by opening one place after the other for changing.',
  'a-star':
    'A search that adds a guess for the rest of the way. If the guess is never too high, it still finds a shortest way.',
  'strongly connected component':
    'A group of places where each one can be reached from every other one, and back.',
  greedy:
    'A method that always takes the piece that looks best right now, and never takes a decision back.',
  'exchange argument':
    'A proof that turns any perfect solution into yours, swap by swap, without ever making it worse.',
  'minimum spanning tree':
    'The cheapest set of connections that joins everything. It never has a circle.',
  'union–find':
    'A structure for groups in which each group has a leader. It answers quickly whether two things are in the same group.',
  'prim’s algorithm':
    'Builds the cheapest net from one starting point by always adding the closest thing that isn’t connected yet.',
  'huffman coding':
    'Gives short codes to common signs and long ones to rare signs, by joining the two rarest again and again.',
  'knapsack problem':
    'Choosing things with a weight and a value so that they fit into a bag and are worth as much as possible.',
  'search space':
    'Everything that could be a solution. Its size tells you whether you can simply try it all.',
  backtracking:
    'Building a solution piece by piece, and undoing the last piece as soon as it can’t go on.',
  pruning: 'Cutting off a branch of the search because nothing behind it can be a solution.',
  heuristic: 'A rule of thumb that usually makes things faster or better, without a guarantee.',
  'branch and bound':
    'A search for the best solution that skips a branch if even its most hopeful estimate can’t beat the best so far.',
  'meet in the middle':
    'Splitting a search into two halves, listing each one, and looking for a pair that fits together.',
  'local search':
    'Starting with any solution and improving it with small changes until none of them helps anymore.',
  'dynamic programming':
    'Answering a large question with smaller ones that repeat, and writing each answer down so that it’s only worked out once.',
  'optimal substructure':
    'The best solution is made of best solutions to smaller questions of the same kind.',
  'edit distance':
    'The smallest number of letters you have to change, put in or take out to turn one word into another.',
  subsequence: 'Some things from a row in their old order. They don’t have to be neighbors.',
  'patience sorting':
    'Dealing cards onto the first pile that fits. The number of piles is the length of the longest climb.',
}
