import { build, fill, match, place, primer, rank, sketch, sort, spot, type Play } from './model.ts'

export const dsa: Record<number, Play> = {
  // Reading the Question
  185: primer(
    'Before you write any code, find out what counts as “different”. Two equal values in different places are usually still two items.',
    sort(
      'Find two different positions whose values add to 8. Which lists have such a pair?',
      'Has a pair|No pair',
      '[4, 1, 4]>0|[3, 9, 5]>0|[4, 1, 9]>1|[8, 1, 2]>1',
      'You may not use the same position twice. Equal values are fine.',
      'In [4, 1, 9], the lone 4 would need to pair with itself. Saving a number only after you’ve checked for its partner avoids that trap.',
    ),
  ),
  186: primer(
    'Edge cases break more solutions than hard logic does. An empty list and an all-negative list are two classics.',
    spot(
      'This code should return the largest number, or None for an empty list. Tap the line with the bug.',
      'def largest(nums):|    best = 0|    for n in nums:|        best = max(best, n)|    return best',
      '1',
      1,
      'Try it with [−5, −2].',
      'For [−5, −2] it returns 0, which isn’t even in the list. Start with the first number, and deal with the empty list before that.',
    ),
  ),
  187: primer(
    'If A with B is the same as B with A, each item needs to be paired only with those after it.',
    sketch(
      'Sketch the number of pairs as the list grows from 1 to 6 items.',
      '1|2|3|4|5|6',
      '012469',
      ['Items', 'Pairs'],
      'The counts are 0, 1, 3, 6, 10 and 15.',
      'Each new item can pair with everyone already there, so the curve gets steeper. Double the items and you have about four times the pairs.',
      1,
    ),
  ),
  188: primer(
    'Big O asks one question: if the input gets bigger, how much more work is it?',
    match(
      'The input doubles. Match each kind of algorithm with what happens to its work.',
      'log n=One extra step|n=Twice the work|n²=Four times the work|2ⁿ=The work squares itself',
      'Put 2n in place of n.',
      'Doubling hardly matters to a binary search. For the exponential one, even a single extra item doubles everything.',
    ),
  ),
  189: primer(
    'You scan prices from left to right. To know the best sale today, you need just one fact about the past.',
    fill(
      'Prices so far: 7, 3, 5. Today’s price is 8.',
      'The cheapest earlier price is [3], so selling today earns [5]. For tomorrow, remember [3] and the best profit so far.',
      '7|8|1',
      'Which earlier day would you like to have bought on?',
      'The other earlier prices can never beat 3, today or later. That’s why a single pass is enough.',
    ),
  ),
  // Arrays, Strings and Maps
  193: primer(
    'A dictionary of counts is like a tally sheet: one line for each different thing, however often it shows up.',
    match(
      'Count the letters in “banana”. Match each letter with its tally.',
      'a=3|n=2|b=1|c=Not on the sheet',
      'Go through the word once and add a mark each time.',
      'Six letters, three lines on the sheet. Memory depends on how many different things there are, not on how long the text is.',
    ),
  ),
  194: primer(
    'You can’t call a letter unique the first time you see it. You need to know the whole word first.',
    spot(
      'Tap the first letter that appears only once.',
      's|w|i|s|s|e|w|e|b',
      '2',
      9,
      'Count first, then go through the word again from the left.',
      's and w come back later, so i wins. b is unique as well, but it comes last.',
    ),
  ),
  195: primer(
    'A prefix sum is a running total. Write it down once, and you can answer many questions about ranges later.',
    fill(
      'The list is [1, 2, 3, 4]. Fill in its running totals, starting from an empty prefix.',
      'Totals so far: 0, then 1, then [3], then [6], then [10].',
      '4|5|9',
      'Each entry is the one before it plus the next number.',
      'Five entries for four numbers. The zero at the front stands for “nothing yet”, and it saves you from a special case.',
    ),
  ),
  196: primer(
    'To get the sum of a stretch, take the total up to its end and subtract the total before its start.',
    build(
      'Running totals are 0, 2, 5, 9, 14, 20. Pick the two pieces that give the sum from index 1 up to, but not including, 4.',
      'P[4]:14|minus P[1]:-2|P[5]:20|minus P[2]:-5',
      12,
      '',
      'Up to the end, minus everything before the start.',
      '14 − 2 = 12, without adding up a single element of the list. That’s just as quick for a range of a million.',
    ),
  ),
  198: primer(
    'Anagrams use the same letters the same number of times. If you find a label that depends only on that, they will group themselves.',
    sort(
      'Sort the letters of each word to get its label. Which group does each word join?',
      'aet|ant|Its own group',
      'eat>0|tea>0|tan>1|nat>1|tat>2',
      'Write the letters of each word in alphabetical order.',
      '“tat” becomes “att”, which nobody else has. A plain set of letters would have mixed it up with “at”.',
    ),
  ),
  // Pointers and Windows
  201: primer(
    'In a sorted list, one comparison can rule out a number for good.',
    spot(
      'Find two numbers that add to 17. The outer pair, 1 and 12, gives 13. Tap the number you can now rule out completely.',
      '1|3|5|9|12',
      '0',
      5,
      '13 is too small. Which of the two already has its best possible partner?',
      '1 was paired with the largest number there is and still fell short. No other partner could help it, so it’s out.',
    ),
  ),
  202: primer(
    'To see whether a word reads the same backward, put a finger on each end and walk inward.',
    sort(
      'Compare the ends and move inward. What does each word turn out to be?',
      'Palindrome|Fails',
      'level>0|noon>0|a>0|hello>1|abca>1',
      'A single letter in the middle has nothing to disagree with.',
      '“abca” passes the first check and fails the second. One match at the edges proves nothing about the inside.',
    ),
  ),
  205: primer(
    'When a window slides by one, nearly everything in it stays the same. Only the edges change.',
    fill(
      'The list is 4, 2, 5, 7, 1. The window of three has the sum 4 + 2 + 5 = 11. Slide it by one.',
      '11 + [7] − [4] = [14]',
      '2|5|13|1',
      'Which number comes in, and which one drops out?',
      'Two small sums, however wide the window is. For a window of a thousand, that saves 998 additions at every step.',
    ),
  ),
  207: primer(
    'You are looking for the shortest stretch that reaches a total. Once a window is big enough, try to make it smaller.',
    place(
      'All numbers are positive: 2, 3, 1, 2, 4, 3. How long is the shortest stretch that adds up to at least 7?',
      [1, 6, 2],
      ' numbers',
      'Look near the end of the list.',
      '4 + 3 is enough. The first window that works, 2 + 3 + 1 + 2, has four numbers, so stopping there would have been too early.',
    ),
  ),
  208: primer(
    'Two walls hold water only up to the shorter one. The wider the gap, the more fits in.',
    match(
      'The outer walls are 2 and 7. Which wall do you move, and why?',
      'Move the wall of 2=A higher wall could raise the water|Move the wall of 7=Narrower, and still capped at 2',
      'What limits the water right now?',
      'Moving the higher wall can only make things worse. So the short wall has seen its best tank, and you can let it go.',
    ),
  ),
  // Binary Search and Boundaries
  209: primer(
    'Each step of a binary search throws away half of what is left. That adds up faster than it sounds.',
    sketch(
      'You search 64 sorted items. Sketch how many candidates remain after each step.',
      'Start|1|2|3|4|5',
      '942100',
      ['Steps', 'Candidates left'],
      'Half of 64, then half of that.',
      '64, 32, 16, 8, 4, 2. One more step and you’re done. A million items would take about twenty steps.',
      1,
    ),
  ),
  210: primer(
    'To find the first item that fits, keep a middle that fits. An earlier one might fit as well, but don’t throw this one away.',
    match(
      'You want the first value of at least 3. What do you do with the range after looking at the middle?',
      'Middle is 5=Keep it and drop everything after|Middle is 3=Keep it, an earlier 3 may exist|Middle is 1=Drop it and everything before',
      'Could the middle itself be the answer?',
      'Dropping the middle when it fits is the classic mistake. You might just have thrown away the only answer.',
    ),
  ),
  212: primer(
    'In a sorted list, equal values stand side by side. Find where the group starts and where it ends, then subtract.',
    build(
      'The list is 1, 2, 2, 2, 2, 5, 8. Which pieces give the number of twos?',
      'First index above 2:5|minus first index of 2:-1|Length of the list:7|minus index of 8:-6',
      4,
      '',
      'Count positions from zero.',
      '5 − 1 = 4. Two binary searches replace the walk through the group, which could be a million items long.',
    ),
  ),
  213: primer(
    'Cut a sorted list and swap the two halves. It’s nearly sorted, with one sudden drop.',
    spot(
      'This list was sorted and then rotated. Tap the smallest value, where the drop happens.',
      '6|7|9|1|2|4',
      '3',
      6,
      'Where does a number come after a larger one?',
      'If the middle is larger than the last item, the drop is to its right. One comparison, half of the list gone.',
    ),
  ),
  216: primer(
    'You can binary search more than lists. It works on any question whose answer changes from no to yes just once.',
    sort(
      'Piles of 3, 6 and 7 bananas, 8 hours. You finish one pile before starting the next. Is each speed fast enough?',
      'Too slow|Fast enough',
      '2 per hour>0|3 per hour>1|4 per hour>1|7 per hour>1',
      'At 3 per hour: 1 + 2 + 3 hours. At 2 per hour: 2 + 3 + 4 hours.',
      'Once a speed works, every higher one works as well. So you can search for the point where no turns into yes.',
    ),
  ),
  // Stacks, Queues and Linked Structures
  217: primer(
    'Brackets close in reverse order: the last one opened must be the first one closed.',
    sort(
      'Which of these are properly nested?',
      'Valid|Broken',
      '( [ ] )>0|{ } [ ]>0|( [ ) ]>1|( ( )>1|] [>1',
      'Each closing bracket must match the latest one still open.',
      '( [ ) ] has the right number of each and is still wrong. Counting isn’t enough, so you need a stack that remembers the order.',
    ),
  ),
  218: primer(
    'A stack makes undo easy. The last thing you added is the first thing you take away.',
    fill(
      'You type a, b, backspace, c, d, backspace.',
      'After the first backspace, the screen shows [a]. In the end, it shows [ac].',
      'ab|cd|acd|b',
      'Follow it one key at a time.',
      'Each backspace removes the newest letter still there. The stack always holds exactly what you see on the screen.',
    ),
  ),
  219: primer(
    'Days are waiting for a warmer one. When it arrives, it can answer several of them at once.',
    spot(
      'Temperatures by day. Tap every day that finds out on Friday that a warmer day has come.',
      'Mon 71|Tue 69|Wed 65|Thu 68|Fri 70|Sat 72',
      '13',
      3,
      'Which days are colder than 70 and haven’t yet had a warmer day?',
      'Wednesday was already answered by Thursday, and Monday has to wait until Saturday. The stack holds only days that are still waiting.',
    ),
  ),
  222: primer(
    'To reverse a linked list, you turn each arrow around. Let go of the next node too early and the rest of the list is gone.',
    rank(
      'You stand at B in A → B → C. Put the steps for turning B around in order.',
      'Remember C|Point B back at A|Step to B with one finger|Step to C with the other',
      ['First', 'Last'],
      'What will you lose if B lets go of C?',
      'As soon as B points back, nothing leads to C any more. That’s why remembering it has to come first.',
    ),
  ),
  223: primer(
    'Send two runners through a list, one twice as fast. When the fast one is done, the slow one is halfway.',
    place(
      'A list has 9 nodes, numbered from 1. Both start at node 1, slow takes one step and fast takes two. Where is slow when fast reaches the end?',
      [1, 9, 5],
      '',
      'How many moves does fast need to get from 1 to 9?',
      'Four moves of two for the fast one, four moves of one for the slow one. You found the middle without knowing the length.',
    ),
  ),
  // Trees and Recursion
  225: primer(
    'The height of a tree is easy to state in terms of smaller trees: one more than the taller child.',
    fill(
      'A node’s left subtree has height 2. Its right subtree is empty.',
      'An empty tree has height [0]. This node has height 1 + max(2, 0) = [3].',
      '2|1|4',
      'Take the taller child and add the node itself.',
      'That one line, applied at every node, measures a tree of any shape. The empty tree is what makes it stop.',
    ),
  ),
  226: primer(
    'Preorder means: visit the node first, then everything on the left, then everything on the right.',
    rank(
      'A is the root with children B and C. B has a child D, and C has a child E. Order the visits in preorder.',
      'A|B|D|C|E',
      ['First', 'Last'],
      'Finish everything under B before going to C.',
      'D comes before C, although C is higher up. The traversal goes deep first and comes back later.',
    ),
  ),
  228: primer(
    'Reading a tree level by level needs a queue, and a way to tell where one level ends.',
    match(
      'The root is 5. Its children are 2 and 7. 2 has the children 1 and 3. Match each level with its size.',
      'Level 0=1 node|Level 1=2 nodes|Level 2=Also 2, both under one parent',
      'Count nodes, not parents.',
      'Note the size of the queue before you begin a level. Children join while you work, and the number tells you where to stop.',
    ),
  ),
  229: primer(
    'In a search tree, a node must fit between limits set by all its ancestors, not just by its parent.',
    spot(
      'Smaller goes left, larger goes right. The root is 8, 3 is on its left and 10 on its right. Tap the node that breaks the rule.',
      '8, the root|3, left of 8|10, right of 8|1, left of 3|9, right of 3',
      '4',
      1,
      'Everything on the left of 8 has to be smaller than 8.',
      '9 is right of 3, so its parent is satisfied. But it lives in the left half of 8, where nothing above 8 belongs.',
    ),
  ),
  231: primer(
    'Two nodes in a tree always share some ancestors. The lowest one is where their paths split.',
    match(
      'A has children B and C. B has children D and E. Find the lowest common ancestor of each pair.',
      'D and E=B|D and C=A|E and B, where a node may be its own ancestor=B itself',
      'Walk up from both nodes until you meet.',
      'A is above D and E too, but B is closer. In the last pair, one node is already the ancestor of the other.',
    ),
  ),
  // Heaps, Intervals and Greedy Choices
  233: primer(
    'In a min-heap, every parent is at most as large as its children. If the top is too big, it sinks.',
    spot(
      'The parent 10 is too large for its place. Tap the child it should swap with.',
      '5, left child|4, right child',
      '1',
      2,
      'The new parent must be no larger than the other child.',
      'Swap with 5, and 5 would sit above 4, which is wrong again. The smaller child is the only one that can go up.',
    ),
  ),
  234: primer(
    'To keep the best three of a million scores, you need to remember only three, and know which of them is the weakest.',
    sort(
      'You hold the top three so far: 3, 6 and 8. What happens to each new score if it comes next?',
      'Gets in, 3 goes out|Ignored',
      '5>0|9>0|2>1|1>1',
      'Compare it with the weakest score you hold.',
      'Only the weakest one matters for the decision. That’s why you keep them in a min-heap, with the weakest on top.',
    ),
  ),
  237: primer(
    'Sort the time spans by their start. Then a new one either touches the current block or begins another.',
    fill(
      'Merge [1, 4], [3, 7], [5, 6] and [9, 10].',
      'The first three become one block, from 1 to [7]. The last one stays alone, so there are [2] blocks in the end.',
      '6|4|3|10',
      'Keep the furthest end you have seen.',
      '[5, 6] is the trap. It ends earlier than the block it joins, so taking the latest end instead of the largest would shrink the block.',
    ),
  ),
  238: primer(
    'The number of rooms you need is the largest number of meetings going on at one time.',
    sketch(
      'Meetings run 1–4, 2–6, 3–5 and 7–8. Sketch how many are running in each hour. The top of the chart means three.',
      '1–2|2–3|3–4|4–5|5–6|6–7|7–8',
      '3696303',
      ['Hour', 'Meetings running'],
      'Add one when a meeting starts and take one away when it ends.',
      'It peaks at 3, so three rooms are enough for all four meetings. Whoever comes later moves into a room that has become free.',
      1,
    ),
  ),
  239: primer(
    'You want to attend as many talks as possible. What matters is not when a talk begins, but how soon it lets you go.',
    rank(
      'Which talk should you pick first? Rank these from best first choice to worst.',
      'Runs 3 to 4|Runs 2 to 6|Runs 1 to 7|Runs 0 to 9',
      ['Best first pick', 'Worst'],
      'After which talk do you have the most time left?',
      'The one that begins first turns out to be the worst choice. Finishing early keeps every later talk open.',
    ),
  ),
  // Graphs and Grids
  241: primer(
    'Breadth-first search spreads out like a ripple: everything one step away, then everything two steps away.',
    match(
      'A links to B and C. Both link to D, and D links to E. How many steps is each from A?',
      'B=1|D=2|E=3|A=0',
      'Count the links on the shortest way.',
      'D can be reached in two ways but is counted once. Mark it when you first see it, or it will be in the queue twice.',
    ),
  ),
  242: primer(
    'Depth-first search follows one path until it is stuck, then goes back to the last junction.',
    rank(
      'A links to B and C, B links to D, and C links to E. Order the visits, taking neighbors alphabetically.',
      'A|B|D|C|E',
      ['First', 'Last'],
      'From B, go on before you go back.',
      'C is right next to A and still has to wait. If you need the nearest things first, use breadth-first search instead.',
    ),
  ),
  243: primer(
    'Start anywhere and mark all you can reach. If something is left over, it belongs to another group.',
    place(
      'Seven people. Friendships: 1–2, 2–3, 4–5. How many separate groups are there?',
      [1, 7, 4],
      ' groups',
      'People without friends count as groups too.',
      '{1, 2, 3}, {4, 5}, {6} and {7}. The last two are easy to forget, since no line in the list mentions them.',
    ),
  ),
  245: primer(
    'A task can start once everything it depends on is done. Keep removing finished tasks, and more become free.',
    sort(
      'Shoes need socks. The coat needs a shirt. You are standing there in nothing at all. What can you put on now?',
      'Ready now|Has to wait',
      'Socks>0|Shirt>0|Shoes>1|Coat>1',
      'Which items need nothing before them?',
      'Socks and shirt can go in either order. If shoes needed socks and socks needed shoes, nothing would ever be ready. That is a cycle.',
    ),
  ),
  247: primer(
    'On a map with distances, the direct road isn’t always the shortest. Dijkstra always continues from the closest place it knows.',
    build(
      'From A to B, the direct road is 8 km. Which pieces make the best route, 3 km long?',
      'A to C:2|C to B:1|A to D:4|D to B:5',
      3,
      ' km',
      'Try going through another town.',
      'Two short hops beat the direct road. That’s why B must stay open after you first find it at 8.',
    ),
  ),
  // Backtracking
  249: primer(
    'For every item, you decide: take it or leave it. The choices multiply.',
    sketch(
      'Sketch how the number of subsets grows with the number of items.',
      '0|1|2|3|4|5',
      '011259',
      ['Items', 'Subsets'],
      'It doubles with each new item: 1, 2, 4, 8, 16, 32.',
      'Each new item can be left out of, or added to, every subset you already had. Twenty items give over a million.',
      1,
    ),
  ),
  250: primer(
    'When you arrange things, each choice leaves one fewer for the next place.',
    fill(
      'Arrange A, B, C and D in a row.',
      'First place: 4 choices. Second place: [3]. Third: [2]. Altogether: 4 × 3 × 2 × 1 = [24].',
      '4|16|10',
      'Whatever stands in the first place is no longer available.',
      'That is 4 factorial. Ten items already have 3.6 million orders, so listing them all is only for short lists.',
    ),
  ),
  251: primer(
    'Backtracking explores a maze with a single notebook. When you go back, you cross out what you wrote.',
    spot(
      'This code collects all paths, but its answers come out wrong. Tap the line to blame.',
      'path.append(choice)|explore(path)|# go on to the next choice|if done: answers.append(copy of path)',
      '2',
      1,
      'What should happen after you come back from a choice?',
      'A path.pop() is missing there. Without it, each branch inherits the choices of the branch before.',
    ),
  ),
  252: primer(
    'If the options are sorted and one is already too big, all those after it are too big as well.',
    sort(
      'You still need 5. The options are 2, 3, 6, 7. Which ones are worth trying?',
      'Try it|Skip it',
      '2>0|3>0|6>1|7>1',
      'Would it go over the target?',
      'You don’t even look at 7. Once 6 is too big, you can leave the loop. This is called pruning, and it is what makes backtracking usable.',
    ),
  ),
  254: primer(
    'You can build valid brackets one at a time, as long as you never close more than you have opened.',
    match(
      'You need three pairs in total. Which moves are allowed after each start?',
      '( (=Open or close|( )=Only open|( ( (=Only close',
      'Count how many are open, and how many you have left to open.',
      'With these two rules, you never build an invalid string, so there’s nothing to check at the end.',
    ),
  ),
  // Dynamic Programming
  257: primer(
    'You climb one or two steps at a time. The last move came from one step below, or from two.',
    fill(
      'There is 1 way to reach step 1 and there are 2 ways to reach step 2.',
      'Step 3 has 2 + 1 = [3] ways. Step 4 has 3 + 2 = [5]. Step 5 has [8].',
      '4|6|10',
      'Add the two numbers before it.',
      'Each answer is built from two smaller ones. Saving them turns an enormous tree of choices into one short pass.',
    ),
  ),
  258: primer(
    'You can’t take two neighbors. Grabbing the biggest prize first may cost you both of the ones beside it.',
    build(
      'The prizes are 4, 5, 4 in a row, and you can’t take neighbors. Collect as much as possible.',
      'Left prize:4|Middle prize:5|Right prize:4',
      8,
      ' points',
      'What happens if you take the 5?',
      'The two outer prizes make 8 and the biggest one alone makes 5. The greedy choice looks good right up to the moment you count.',
    ),
  ),
  259: primer(
    'Taking the biggest coin first feels right. With some sets of coins, it isn’t.',
    build(
      'The coins are 1, 3 and 4. Pay exactly 6 with as few coins as you can.',
      'A 4:4|A 3:3|Another 3:3|A 1:1',
      6,
      '',
      'Start without the 4.',
      'Two threes. Starting with the 4 leads to 4 + 1 + 1, which takes three coins. Trying every last coin finds the better way.',
    ),
  ),
  261: primer(
    'You are building a rising sequence. The smaller its last number, the more room for others to follow.',
    rank(
      'Four rising sequences of the same length. Rank them by how much room their endings leave.',
      '1, 2, 4|1, 3, 7|2, 5, 9|6, 8, 20',
      ['Most room', 'Least room'],
      'Look only at the last number.',
      'Anything that can follow 9 can also follow 4. So for each length, you need to remember only the smallest ending.',
    ),
  ),
  262: primer(
    'A common subsequence keeps the order and may skip letters.',
    spot(
      'Tap the letters of ABCD that form the longest sequence also found in order in “BAD”.',
      'A|B|C|D',
      '03',
      4,
      'Try to start with A.',
      'A, D works. So would B, D, as it’s just as long. C appears nowhere in BAD, and A and B stand in the opposite order there.',
    ),
  ),
  // Mixed Interview Rounds
  265: primer(
    'You flag a request if the same key came less than 10 seconds ago. The question is what you need to remember.',
    match(
      'Key K arrives at 0, 4, 20 and 25 seconds, with a limit of 10. Match each arrival.',
      'At 0=Fine, the first one|At 4=Flagged, 4 seconds later|At 20=Fine, 16 seconds later|At 25=Flagged, 5 seconds later',
      'Compare each arrival with the latest one before it.',
      'One number per key is enough: the most recent time. Anything older is further away and can never matter more.',
    ),
  ),
  267: primer(
    'Groups board shuttles in order and never split up. What is the smallest shuttle that gets by with a given number of trips?',
    sort(
      'Groups of 4, 3, 5 and 2 must travel in at most 2 trips. Would each capacity do?',
      'Too small|Enough',
      '4 seats>0|6 seats>0|7 seats>1|9 seats>1',
      'With 7 seats: 4 + 3, then 5 + 2.',
      '4 seats can’t even hold the group of five. From 7 on, everything works, so a binary search can find the turning point.',
    ),
  ),
  268: primer(
    'A new booking can use any room that is free by then. To find out, look at the room that becomes free first.',
    fill(
      'Room 1 is busy until 5 and room 2 until 8. A booking arrives for 6 o’clock.',
      'The earliest finish is [5]. That’s before 6, so the booking gets room [1], which is busy again from [6].',
      '8|2|3',
      'Which room finishes first?',
      'If the earliest room isn’t free, no other room can be either. One look decides, and a heap keeps that room on top.',
    ),
  ),
  270: primer(
    'A task starts when the last thing it is waiting for has finished.',
    place(
      'A takes 2 days and B takes 5. They run side by side. C needs both and takes 3 days. On which day is C finished?',
      [0, 12, 8],
      '',
      'When can C start?',
      'C waits for the slower one, until day 5, and takes 3 more. Making A faster would change nothing at all.',
    ),
  ),
  271: primer(
    'A is 1, B is 2, and so on up to Z, which is 26. Some numbers can be read in more than one way.',
    sort(
      'In how many ways can each message be decoded?',
      'One way|Two ways|No way',
      '27>0|120>0|12>1|26>1|30>2',
      '0 has no letter of its own. It needs a 1 or a 2 in front.',
      '12 can be AB or L. 120 has to be 1, 20, because the zero needs the 2. And nothing can rescue 30.',
    ),
  ),
}
