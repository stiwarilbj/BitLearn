export const terms: Record<string, string> = {
  // Where did I put it?
  'data structure': 'A way to keep data so that certain questions about it are quick to answer.',
  byte: 'Eight bits, so a number from 0 to 255. It’s the smallest piece of memory with an address.',
  address: 'The number of a place in memory. A variable that holds one is called a pointer.',
  padding:
    'Empty bytes between two values, so that the next one begins at an address that suits its size.',
  'abstract data type':
    'What a structure can do, without saying how: for example “put”, “get” and “is it there?”.',
  map: 'A structure that keeps a value for each name. Also called a dictionary or an associative array.',
  'worst case': 'The most steps something can take for a given number of things.',
  'cache line':
    'The smallest portion that travels between memory and the processor. It’s 64 bytes on most computers, and 128 on some.',
  locality: 'How close together, in time or in space, a program’s looks into memory are.',
  invariant: 'A sentence about a structure that’s true before and after every change.',
  // One long shelf
  array:
    'Places of the same width, side by side in memory. Each one is found with a single calculation.',
  'dynamic array': 'An array that moves into a larger one when it’s full, so that it seems to grow.',
  amortized:
    'The average cost of a step over a long series of steps, guaranteed even in the worst case.',
  thrashing: 'Going back and forth between two states, so that all the time is spent on switching.',
  hysteresis: 'Two different borders for “on” and “off”, so that a small change doesn’t flip anything.',
  'binary search':
    'Looking in the middle of something sorted, and going on in the half where it must be.',
  generation: 'A counter on a place that goes up when it’s freed. Old tickets can be recognized by it.',
  // Follow the string
  'linked list':
    'Pieces that can be anywhere in memory. Each holds a thing and the address of the next piece.',
  'garbage collector':
    'The part of Python, Java and others that clears away whatever nobody can reach anymore.',
  sentinel: 'An extra piece that holds nothing real. It’s there so that the edges need no special case.',
  'doubly linked list':
    'A linked list whose pieces know the one before them as well as the one after them.',
  recursion: 'A function that solves a smaller version of the same problem by calling itself.',
  'unrolled linked list': 'A linked list whose pieces are small arrays with several things each.',
  'free list': 'The free places, tied into a chain of their own, so that the next one is found at once.',
  // At the counter
  stack: 'A pile. Things are put on top and taken from the top: last in, first out.',
  'call stack':
    'The computer’s own pile. For each function that’s still running, it keeps where to go on afterward.',
  queue: 'A line. Things come in at one end and leave at the other: first in, first out.',
  'ring buffer': 'An array of fixed size in which the place after the last one is the first one.',
  deque: 'A row in which things can come and go at both ends. Short for “double-ended queue”.',
  'littles law':
    'The number of people in a system is the number that arrive per minute times the minutes each one stays.',
  // A locker with a formula
  'hash function':
    'A formula that turns a name, or anything else, into a number. The same name always gives the same number.',
  'hash table':
    'Numbered places and a formula. The formula turns a name into the place where it belongs.',
  collision: 'Two different names that end up with the same place.',
  chaining: 'Everything that belongs to the same place shares it, usually on a linked list.',
  'linear probing': 'If a place is taken, take the next one, and keep going until one is free.',
  tombstone:
    'A note that says “something was here”. A search walks past it, and a new thing may use the place.',
  'load factor': 'How full a hash table is: the number of things divided by the number of places.',
  avalanche: 'When one small change to the input changes about half of the bits in the result.',
  // Lockers at work
  set: 'A group of names without an order and without duplicates. It answers “is it in there?” in one step.',
  'robin hood':
    'In a hash table, a newcomer takes the place of somebody who’s closer to home, and that one moves on.',
  'swiss table':
    'A hash table that keeps one byte for each place and compares a whole group of them at the same time.',
  'cuckoo hashing':
    'Each name has two possible places. A newcomer may push somebody out to their other place.',
  cache: 'A small, quick place for things that will probably be needed again soon.',
  lru: 'Least recently used: when there’s no room, the thing that hasn’t been used for the longest time goes.',
  // A question at every fork
  tree: 'A structure that branches: one root at the top, and below each node any number of others.',
  'binary search tree':
    'A tree in which everything smaller is to the left of a node and everything larger to the right.',
  iterator: 'Something that hands out one element after the other and remembers where it stopped.',
  // Trees that straighten up
  rotation:
    'A small change in a search tree: one node moves up, the one above moves down, and the order stays the same.',
  'avl tree': 'A search tree in which the two sides of any node differ by one floor at most.',
  'red-black tree':
    'A search tree whose nodes are painted red or black, with rules that keep it from getting too high.',
  '2-3 tree':
    'A search tree whose nodes hold one or two numbers, and whose leaves are all on the same floor.',
  treap:
    'A search tree in which every node gets a random number, and higher numbers stay above lower ones.',
  'splay tree': 'A search tree that moves whatever was used last to the top.',
  'skip list': 'A sorted chain with additional, faster chains above it, built with the help of chance.',
  // Most urgent first
  'priority queue':
    'A waiting room in which the most urgent one is always next, no matter who came first.',
  heap: 'A full tree in which nobody has somebody smaller below them. The smallest is always at the top.',
  heapsort: 'A way to sort: put everything into a heap, and then take out the top one again and again.',
  median: 'The value in the middle: half of all values are below it, and half are above.',
  // Letter by letter
  trie: 'A tree in which each step is one letter, so that words with the same beginning share a path.',
  'radix tree': 'A trie in which hallways without a fork are squeezed into a single node.',
  'longest prefix':
    'Of all rules that fit the beginning of an address, the longest one. It’s the most precise.',
  'suffix array': 'The places where all endings of a text begin, sorted by what comes after them.',
  'gap buffer': 'A text with its free space at the cursor, so that typing doesn’t move anything.',
  'piece table': 'A text kept as a list of pieces from the original and from what was added later.',
  // Any stretch of the shelf
  'prefix sums':
    'Running totals: for each place, the sum of everything in front of it. Two of them give you the sum of any stretch.',
  'fenwick tree':
    'A list of sums in which each place looks after as many things as the last 1 in its binary number says.',
  'segment tree':
    'A tree over a shelf: each node knows the answer for its stretch, put together from the two halves below.',
  'lazy propagation':
    'Leaving a note at the top of a branch, and only passing it on when somebody comes by.',
  'sparse table':
    'For each place, the smallest value of the next 2, 4, 8 and so on. Two of them cover any stretch.',
  'interval tree':
    'A search tree of stretches, in which each node also knows the latest end in its branch.',
  // The tram map
  graph:
    'Things and the connections between them: stops and lines, people and friendships, pages and links.',
  'adjacency matrix':
    'A table with a row and a column for each stop. A 1 means that there’s a line between the two.',
  'adjacency list': 'For each stop, a list of its neighbors. Only the lines that exist take up room.',
  'compressed sparse row':
    'All lists of neighbors on one shelf, plus a second shelf that says where each of them begins.',
  'breadth-first search':
    'Visiting a map in circles around the start, with a line as the waiting room. It finds the way with the fewest stops.',
  'depth-first search':
    'Visiting a map by running ahead as far as possible, with a pile as the waiting room.',
  // What belongs together
  'union-find':
    'A structure for groups that grow together. Each thing points at another one, and at the end is the one who speaks for the group.',
  'path compression': 'After a walk to the top, everybody along the way points straight at the top.',
  bitset: 'A set as a row of switches: one bit for each possible member. On means that it’s in the set.',
  popcount: 'How many bits of a number are 1. Most processors have a single instruction for it.',
  // Nearly right is enough
  'bloom filter':
    'A row of bits that remembers which things were put in. It never misses one, but sometimes it says “probably” for something that isn’t there.',
  fingerprint:
    'A short number made from something much longer. Two different things can have the same one, but rarely do.',
  'count-min sketch':
    'A few rows of counters that tell you how often something has come by. The answer may be too high, but never too low.',
  hyperloglog:
    'A way to count how many different things there are, by remembering only the longest run of zeros in each group.',
  'reservoir sampling': 'Keeping a fair choice of a stream without knowing how long it will be.',
  minhash:
    'The smallest hash number of a set. How often two sets agree on it tells you how alike they are.',
  // Cellars, copies, and choices
  page: 'The smallest piece that a disk or a database reads at once, usually 4, 8 or 16 KB.',
  'b-tree':
    'A search tree whose boxes hold hundreds of numbers. It’s very flat, so you need only a few trips to the disk.',
  'lsm tree':
    'New things are collected in memory, written down as sorted piles, and merged later. Writing is cheap, and reading has to look at a few piles.',
  'persistent structure':
    'A structure that keeps all of its old versions. A change makes new boxes and never touches an old one.',
  quadtree: 'A tree for places on a map. Each square that gets too full is cut into four smaller ones.',
}
