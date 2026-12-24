// One way to reach the goal of every simulator in a lesson, by lesson ID and page title. Steps are
// separated by " > ". "Train" presses a button, "Next*3" presses it three times, "Rate=2" sets a
// slider, menu or text, "Code~old~new" changes part of a text, "@0.2,0.7" taps the drawing there,
// and "Right phone/milk" presses the button in the part with that name.
export const moves = {
  '824 Inside · A region goes dark': 'Edit target > Scan link > Purge edge > Scan link',
  '832 Inside · Publish lag': 'Publish > Open feed > Toggle merge > Open feed',
  '840 Inside · Reconnect storm': 'Receive 43 > Receive 43 > Receive 42 > Receive 44',
  '848 Inside · The premiere': 'Fetch 8 Mbps > Switch link > Fetch 2 Mbps',
  '856 Inside · Late payment': 'Hold A > Expire A > Hold B > Charge A > Refund A',
  '864 Inside · A silent provider': 'Lose receipt > Check status',
  '872 Inside · Airport closure': 'Offer driver > Expire first > Offer driver > Accept #1 > Accept #2',
  '20 See it as area': 'Slope=0.5 > Start=2.5',
  '21 The middle doesn’t care about extremes': 'As they are',
  '23 Don’t get carried away': 'Shape=2',
  '26 Level ground isn’t always the bottom': '@0.7,0.4 > Step*25',
  '27 Why multiply by the slope?': 'Step*12',
  '28 Going up instead of down': 'Learning rate=0.6 > Step*24',
  '29 A rough slope is good enough': 'Noise in each step=2 > Step*25',
  '30 Why the zigzag disappears': 'Momentum=0.7 > Step*10',
  '30 It can roll too far': 'Momentum=0.6 > Step*22',
  '33 Halfway is just a habit': 'Cutoff=44',
  '34 The line in two dimensions': 'Train',
  '35 This has a name you’ve heard': 'Train',
  '38 Which way each number moves': 'Cutoff=50',
  '39 Prices depend on who pays': 'Cutoff=29',
  '41 Each problem has its own cure': 'Shape=2',
  '42 Room to bend': 'More: Neurons*2 > Train',
  '43 The tailor who went too far': 'Shape=2',
  '45 Why large weights are suspicious': 'Penalty for bending=4',
  '49 The program picks the questions': 'Best next cut*5',
  '50 Pure and tiny': 'Best next cut*12',
  '52 Try them all': 'Best next cut',
  '53 Cut back the roses': 'Undo*9',
  '57 How many should you ask?': 'Neighbors that vote=7',
  '60 The unit decides': 'Importance of left and right=0.2',
  '63 Bending has a price': 'Fewer: Hidden layers > Fewer: Neurons*4 > Train',
  '63 An island in the sea': 'x² > y² > Train',
  '66 Territories on a map': 'More: Centers > Step',
  '67 Then everybody chooses again': 'Step*14',
  '68 It depends on where you start': 'New starting places > Step*14',
  '69 Why the cost can’t decide': 'More: Centers*5 > Step*24',
  '70 What gets lost': 'Angle of the line=120',
  '71 Turn until it’s widest': 'Angle of the line=30',
  '73 How to read the names': 'Cutoff=42',
  '75 How to cheat at precision': 'Cutoff=70',
  '76 How to cheat at recall': 'Cutoff=20',
  '77 Is equal weight what you want?': 'Cutoff=45',
  '78 One curve for every threshold': 'Distance between the piles=60',
  '23 Bend a curve through your own dots': 'Shape=3',
  '30 Roll through a long valley': 'Momentum=0.7 > Step*40',
  '43 Bend until it breaks': 'Shape=6',
  '50 Cut until every box is pure': 'Best next cut*5',
  '70 Turn the wall': 'Angle of the line=30',
  '95 Break the rhythm': 'A random time up to that',
  '98 Follow the arrows': 'A > Send a message',
  '99 It isn’t about the same moment': 'Event on C*2',
  '100 Watch it catch up': 'Event on A*2 > B > Send a message',
  '102 Watch the lists grow': 'Send a message*2',
  '107 The same question, two answers': 'Write > Read > Let them catch up > Read',
  '111 Making a follower the leader': 'leader. Switch it off > Run',
  '122 The trouble with the remainder': 'Add a server',
  '126 And when one leaves': 'Take one away',
  '127 Many small positions': 'Places per server=40',
  '130 The rule': 'A write waits for=3 > A read asks=3 > Write > Read > Write > Read > Write > Read',
  '136 Put it to the test': 'Copy 1 > Copy 2 > Copy 3 > Write',
  '137 Three roles and how they change': 'Step*32',
  '142 Watch an entry become final': 'Send command 1 > Send command 2 > Run',
  '144 Life goes on elsewhere': 'Cut the network > Run',
  '161 Say what you want, not the result':
    'A count per phone > Left phone/one lap > Right phone/one lap > Let them meet',
  '164 What’s thrown away': 'Left phone/new note > Right phone/new note > Let them meet',
  '166 Why you can’t just add':
    'Left phone/one lap > Right phone/one lap*2 > Let them meet > Left phone/one lap > Let them meet',
  '167 Give every addition a name tag': 'Left phone/milk > Right phone/milk*2 > Let them meet',
  '171 Near the limit, it gets ugly': 'Requests per second=9',
  '173 Spread by chance or by plan': 'A random time up to that',
  '174 The curve that falls off': 'Room in the line=3',
  '185 Watch it find a pair':
    'Edit the code > Python code~[3, 8, 3]~[3, 8] > Python code~if target~seen.add(n)\n    if target > Run this version > Step=999',
  '186 Three ways to begin':
    'Edit the code > Python code~best = 0~best = temps[0] > Run this version > Step=999',
  '188 From steps to seconds': 'Bars=48',
  '190 What the memory costs': 'Buckets=15',
  '191 Read the evidence':
    'Edit the code > Python code~[2, -1, 3]~[-3, -5] > Run this version > Step=999',
  '193 One vote at a time':
    'Edit the code > Python code~"olives"]~"olives", "cheese", "cheese"] > Run this version > Step=999',
  '197 Ask, then write it down':
    'Edit the code > Python code~    seen[total] = seen.get(total, 0) + 1\n    count += seen.get(total - target, 0)~    count += seen.get(total - target, 0)\n    seen[total] = seen.get(total, 0) + 1 > Run this version > Step=999',
  '200 A loop inside a loop':
    'Edit the code > Python code~    if x - 1 in ids:\n        continue\n~ > Run this version > Step=999',
  '201 Watch the fingers':
    'Edit the code > Python code~target = 16~target = 22 > Run this version > Step=999',
  '203 Two of each, please':
    'Edit the code > Python code~keep = 1~keep = 2 > Run this version > Step=999',
  '206 With and without':
    'Edit the code > Python code~left = last[c] + 1~left = max(left, last[c] + 1) > Run this version > Step=999',
  '209 Follow the range':
    'Edit the code > Python code~target = 42~target = 99 > Run this version > Step=999',
  '215 Find it in ten seconds':
    'Edit the code > Python code~(left + right)~(left + right + 1) > Run this version > Step=999',
  '217 Three ways to be wrong':
    'Edit the code > Python code~text = "{[]}"~text = "{[]" > Run this version > Step=999',
  '219 A very hot day':
    'Edit the code > Python code~[6, 4, 3, 5, 7]~[7, 6, 5, 4, 3, 2, 1, 9] > Run this version > Step=999',
  '222 Two lists at any time':
    'Edit the code > Python code~    rest = head.next\n    head.next = done~    head.next = done\n    rest = head.next > Run this version > Step=999',
  '225 Low and wide':
    'Number=30 > Insert > Number=70 > Insert > Number=20 > Insert > Number=40 > Insert > Number=60 > Insert > Number=80 > Insert',
  '227 Looking something up': 'Number=65 > Find',
  '227 When the tree tips over': 'Number=40 > Insert > Number=50 > Insert > Number=60 > Insert',
  '233 A newcomer climbs up': 'Number=1 > Insert',
  '236 Zip them together':
    'Edit the code > Python code~a = [2, 7]~a = [1, 2] > Run this version > Step=999',
  '237 Which end wins?':
    'Edit the code > Python code~last[1] = end~last[1] = max(last[1], end) > Run this version > Step=999',
  '238 If you get it wrong':
    'Edit the code > Python code~key=lambda m: (m[0], -m[1])~ > Run this version > Step=999',
  '239 Three rules that sound good':
    'Edit the code > Python code~lambda s: s[0]~lambda s: s[1] > Run this version > Step=999',
  '240 A strong stone too far away':
    'Edit the code > Python code~[2, 1, 0~[3, 1, 0 > Run this version > Step=999',
  '241 Like a ripple':
    'Row 4, column 8 > Row 5, column 8 > Row 6, column 8 > Row 7, column 8 > Row 8, column 8 > Row 3, column 8 > Row 9, column 8 > Search',
  '242 Same map, different order': 'Breadth first > Search',
  '244 Corners count, or do they?':
    'Edit the code > Python code~(-1, 0)]~(-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)] > Run this version > Step=999',
  '247 The assumption underneath': 'Dijkstra > Search',
  '249 One item at a time':
    'Edit the code > Python code~"boots"]~"boots", "hat", "book", "torch"] > Run this version > Step=999',
  '251 With and without the copy':
    'Edit the code > Python code~found.append(path)~found.append(path[:]) > Run this version > Step=999',
  '256 Row by row':
    'Row 1, column 1 > Row 2, column 3 > Row 3, column 5 > Row 4, column 2 > Row 5, column 4',
  '257 Write it down': 'Remember answers',
  '258 Every other day?':
    'Edit the code > Python code~[3, 7, 4, 6]~[9, 1, 1, 9] > Run this version > Step=999',
  '259 Coins of 1, 5 and 6':
    'Edit the code > Python code~[1, 5, 6]~[1, 6] > Run this version > Step=999',
  '260 One row is enough': 'Edit the code > Python code~3, 4~5, 5 > Run this version > Step=999',
  '263 From which end?':
    'Edit the code > Python code~range(weight, 5)~range(4, weight - 1, -1) > Run this version > Step=999',
  '269 No way through':
    'Row 1, column 9 > Row 2, column 9 > Row 10, column 9 > Row 11, column 9 > Search',
  '271 The trouble with zero': 'Edit the code > Python code~"121"~"100" > Run this version > Step=999',
  '275 Where counting breaks': 'Words it looks back=4 > Keep writing',
  '278 An early slip travels': 'Next word*12',
  '279 A quick way to tell them apart': 'Detective > Keep writing',
  '291 One number from two lists': 'Left and right=-1 > Down and up=3',
  '293 Directions carry meaning too': 'girl > woman > man',
  '301 Test it on your own text': 'Place of the blue word=9 > Place of the yellow word=12',
  '302 What a leak looks like': 'Hide the words after it',
  '305 Listening by degrees': 'Multiply all scores by=3',
  '311 The step in one sentence': '@0.28,0.5',
  '314 Many heads, same bill': 'Attention heads=4',
  '317 A unit that wakes up': 'Connection from layer 2, number 3 to number 1 > Cut this connection',
  '323 It doesn’t make a model smarter': 'Temperature=0.2 > Keep writing',
  '333 Follow the complaint': 'One pass*10',
  '334 One batch is a rough guide': 'Roll',
  '335 Finding a good rate cheaply': 'Learning rate=0.8 > Step*15',
  '341 Why zigzags are wasteful': 'Momentum=0.6 > Step*11',
  '363 Work it out for a real model': 'Chats at the same time=10',
  '364 What the savings buy': 'Heads that share one memory=2',
  '367 Smaller is often faster': '4',
  '418 Who pays for the order?': 'Arrives at=4',
  '420 Step by step': 'Shortest time left',
  '421 The size of the slice': 'Time slice=3',
  '422 A journey downward': 'Levels',
  '424 Measure both sides': 'Shortest time left',
  '435 Two people, one note':
    'Run the next line of thread A > Run the next line of thread B > Run the next line of thread A*2 > Run the next line of thread B*2',
  '437 Half a lock is none':
    'Run the next line of thread A > Run the next line of thread B > Run the next line of thread A*2 > Run the next line of thread B*2',
  '441 Help from the hardware':
    'Run the next line of thread A*5 > Run the next line of thread B*5 > Start over > Run the next line of thread B*5 > Run the next line of thread A*5',
  '449 Two locks are enough': 'Run the next line of thread A > Run the next line of thread B',
  '450 Which one can you do without?': 'Guest 1 > Guest 2 > Guest 3 > Guest 4 > Guest 5',
  '451 Which order?': 'Lower number first > Start dinner',
  '460 Pieces of equal size': 'Bit 7 of > Bit 6 of > Bit 4 of > Look it up',
  '461 If there’s no entry': 'Bit 4 of > Look it up',
  '465 What can you change?': 'Table in two levels > Page 7 is in frame > Page 10 is in frame',
  '468 Hit or miss': 'Look it up > Five further*6',
  '475 Watch it work':
    'Ask for page 4 > Ask for page 1 > Ask for page 2 > Ask for page 3 > Ask for page 4',
  '476 FIFO against LRU': 'Longest unused',
  '479 The cliff': 'Frames=4',
  '480 Your turn to be surprised': 'Frames=4',
  '481 How do holes appear?':
    'Free block 1 > Free block 3 > Free block 5 > Cells to ask for=16 > Ask for 16',
  '482 Three strategies':
    'Smallest that fits > Cells to ask for=7 > Ask for 7 > Cells to ask for=12 > Ask for 12 > Cells to ask for=14 > Ask for 14',
  '483 Take out the wall': 'Free block 1 > Free block 2',
  '484 A request for 3':
    'Cells to ask for=3 > Ask for 3 > Cells to ask for=5 > Ask for 5 > Cells to ask for=9 > Ask for 9',
  '506 Not quite the best': 'Up, then down',
  '507 Ride along': 'Up, then down',
  '545 Try all sixteen': 'Bit worth 64 > Bit worth 8 > Bit worth 2 > Bit worth 1 is',
  '547 Sixteen digits': '@0.4375,0.5 > @0.805,0.5 > @0.9275,0.5',
  '550 The whole circle': '+ 1*3',
  '557 Build one yourself':
    'Add a gate: NOT > Start a wire at AND 1 > Connect AND 1 to the pin of NOT > Start a wire at NOT > Connect NOT to the lower pin of AND 2',
  '558 Build a NOT':
    'Add a gate: NAND > Start a wire at b > Connect b to the upper pin of NAND 3 > Start a wire at b > Connect b to the lower pin of NAND 3 > Start a wire at NAND 3 > Connect NAND 3 to the lower pin of NAND 2',
  '560 A half adder':
    'Add a gate: AND > Start a wire at a > Connect a to the upper pin of AND > Start a wire at b > Connect b to the lower pin of AND > Start a wire at AND > Connect AND to the lamp carry',
  '561 How does a wire remember?': 'Switch reset is off > Switch reset is on',
  '569 Two halves make a whole':
    'Add a gate: OR > Start a wire at AND 1 > Connect AND 1 to the upper pin of OR > Start a wire at AND 2 > Connect AND 2 to the lower pin of OR > Start a wire at OR > Connect OR to the lamp carry',
  '570 Watch it run': 'Switch a0 > Switch b0 > Switch a1',
  '572 How do you get the negative?': 'Flip all > + 1',
  '574 How far would you like to go?': 'Shift left*5',
  '577 The number that never works':
    'Edit the code > Python code~total + 0.1~total + 1 > Python code~print(total == 1)~total = total / 10\nprint(total == 1) > Run this version > Step=999',
  '582 Leave out the 1': 'Shift right*4',
  '584 Taking a number apart': '+ 1*36',
  '589 A single instruction':
    'Edit the program > Program~MOV R2, 1~MOV R2, 4 > Use this program > Step=999',
  '591 The most important line':
    'Edit the program > Program~CMP R2, 3~CMP R2, 10 > Use this program > Step=999',
  '596 Adding up a list':
    'Edit the program > Program~LOAD R2, 2\nADD R1, R1, R2~LOAD R2, 2\nADD R1, R1, R2\nLOAD R2, 3\nADD R1, R1, R2 > Use this program > Step=999',
  '601 Three moments':
    'Edit the program > Program~CALL double~CALL double\nCALL double\nCALL double > Use this program > Step=999',
  '602 Push and pop':
    'Edit the program > Program~POP R2\nPOP R1~POP R1\nPOP R2 > Use this program > Step=999',
  '603 A function that calls itself':
    'Edit the program > Program~MOV R1, 3~MOV R1, 5 > Use this program > Step=999',
  '618 Is it really five times as fast?': 'Add an OR*7',
  '621 Holding on': 'SUB R5, R3, R4 > Move down*2',
  '622 What it saves': 'Hand results over',
  '623 With another one in between': 'OR R6, R1, R2 > Move up',
  '624 A bit of puzzling': 'ADD R3, R1, R2 > Move down*2',
  '625 Guess, then check': 'Guess jumps right',
  '626 How long is the loop?': 'Add a branch*4',
  '627 Too quick to judge': 'Remove a branch*3 > Branch 2 jumps',
  '628 One up, one down': 'Two bits',
  '629 Remember the pattern': 'Two bits and a history',
  '641 What happens on a miss?':
    'Read row 0, column 0 > Read row 0, column 1 > Read row 0, column 2 > Read row 0, column 3 > Read row 0, column 0 > Read row 0, column 1 > Read row 0, column 2',
  '642 Does it pay off?': 'Numbers per line=3 > To the end',
  '648 With two places': 'Places per set=1 > To the end',
  '654 Two loops, swapped': 'Row by row > To the end',
  '666 What if it isn’t there?':
    'Look it up > Bit 4 of > Look it up > Bit 5 of > Look it up > Bit 6 of > Look it up > Bit 7 of > Look it up',
  '674 How they change': 'Core A writes > Core B reads > Core C reads',
  '678 How bad is it?': 'On two lines > Core A writes*5 > Core B writes*5',
  '680 The most expensive pattern':
    'Core A writes > Core B writes > Core A writes > Core B writes > Core A writes > Core B writes > Core A writes > Core B writes',
  '682 Going through all of them':
    'Run the next line of thread A > Run the next line of thread B > Run the next line of thread A*2 > Run the next line of thread B*2 > Start over > Run the next line of thread B > Run the next line of thread A > Run the next line of thread B*2 > Run the next line of thread A*2 > Start over > Run the next line of thread A*3 > Run the next line of thread B*3',
  '684 This used to work':
    'Run the next line of thread A > Run the next line of thread B > Run the next line of thread A > Run the next line of thread B > Buffer holds > Buffer holds',
  '700 What does it bring?':
    'Edit the program > Program~ADD R1, R1, R3\nADD R2, R2, 1~ADD R1, R1, R3\nLOAD R3, [R2 + 1]\nADD R1, R1, R3\nADD R2, R2, 2 > Use this program > Step=999',
  '703 Instruction by instruction':
    'Edit the program > Program~LOAD R2, 0~LOAD R2, 1 > Use this program > Step=999',
  '713 It looks like one step':
    'Run the next line of thread A > Run the next line of thread B > Run the next line of thread A*2 > Run the next line of thread B*2',
  '715 The usual cure': 'Run the next line of thread A > Run the next line of thread B',
  '716 What if the wait gets too long?': 'Room in the line=2',
  '721 What doubling does': 'Bars=48',
  '722 Why double?':
    'Edit the code > Python code~places = places + 4~places = places * 2 > Run this version > Step=999',
  '723 When two get the same hook': 'All letters mixed',
  '725 A stream goes by': 'Edit the code > Python code~3:~2: > Run this version > Step=999',
  '726 A line or a stack?': 'Breadth first > Search',
  '729 “By value or by reference?”':
    'Edit the code > Python code~x.append(4)~x = x + [4] > Run this version > Step=999',
  '730 What does Python do about it?':
    'Edit the code > Python code~place = [3, 4]~place = (3, 4) > Run this version > Step=999',
  '736 Shallow or deep?':
    'Edit the code > Python code~b = a[:]~b = [row[:] for row in a] > Run this version > Step=999',
  '742 How does the sender notice?': 'Packet 12',
  '744 Which one helps?': 'Travel time one way=3',
  '753 The empty list': 'SQL query~, NULL~ > Next stage*9',
  '754 Inner, left, full': 'SQL query~JOIN~FULL JOIN > Next stage*9',
  '755 Too much money': 'SQL query~JOIN items i ON i.order_id = o.id~ > Next stage*9',
  '756 Before or after?': 'SQL query~GROUP BY~WHERE year = 2026 GROUP BY > Next stage*9',
  '762 What’s the harm?': 'Next step of A > Next step of B*2 > Next step of A',
  '763 The four levels': 'Repeatable read > Next step of A > Next step of B*3 > Next step of A*2',
  '764 Same row or new row?': 'Next step of A > Next step of B*2 > Next step of A*2',
  '765 The number does the work': 'Next step of A > Next step of B > Next step of A*2 > Next step of B',
  '766 Why doesn’t the database notice?':
    'Next step of A > Next step of B > Next step of A*2 > Next step of B*2',
  '775 The sequence decides': 'Longest unused',
  '779 The one formula': 'A write waits for=2 > Write > Read > Write > Read > Write > Read',
  '783 Count instead of measuring': 'Send a message > A > C > Send a message',
  '785 When everyone stays longer': 'Time for one request=150',
  '788 A rush or a flood?': 'Workers=2',
  '789 Wait a little longer each time': 'A random time up to that',
  '880 Inside · A noisy tenant': 'Cap tenant at four > Burst of six > Send health',
  '881 A robot that lives by rules': 'Battery counts as low at=7 > Let it work',
  '882 Two orders, one name': 'ask_customer > Run the loop',
  '883 Take away its memory': 'Step > Hide result > Step',
  '886 Where the limit belongs': 'live_scan > Run the loop',
  '887 Pay for the wrong thing': 'Call limit/3 > Stop rule/Use budget',
  '889 Write the rule yourself': 'Require both fields > Only rooms A to C',
  '890 Let the form catch the easy mistakes':
    'Require both fields > Only rooms A to C > 15 to 60 minutes > No other fields',
  '891 Asking for the menu': 'List the tools > Allow book_room > Call book_room > Say yes and ask again',
  '891 The list has changed': 'Add delete_room > List the tools',
  '895 Fix the form of a refund': 'From 1 to 200 > Only known reasons > No other fields',
  '896 Send it into the busy room': 'Start/10:00',
  '897 Too many arrows':
    'Flights > Hotel > Hotel > Visa rules > Dates > Hotel > Flights > Compare > Hotel > Compare',
  '897 A plan that never starts': 'Compare > Dates',
  '898 One more pair of hands': 'More: Workers',
  '899 Shorten the right job': 'Minutes: Bake=4',
  '904 Slow day, tight plan': 'Worker slots/2',
  '905 The desk fills up by itself': 'Plan the trip',
  '906 The same words or the same meaning?': 'The meaning',
  '906 Looking for a number': 'The same words',
  '907 Just enough on the desk': 'Texts to hand over=1',
  '908 Let it overflow once': 'Rule · 25/On > Answer reserve/30',
  '911 Sum up, and keep notes on the side':
    'Sum up the older part > Write important facts into a notes file > Plan the trip',
  '911 What gets lost on the way': 'Write important facts into a notes file > Plan the trip',
  '912 Rights come before the search': 'Leave out what this person may not read',
  '913 Prepare everything, send nothing': 'Send email/Never > Pay refunds/Never > Delete accounts/Never',
  '914 How much does it have to ask?': 'Read documents/Just do it > Write drafts/Just do it',
  '915 Questions nobody needs': 'Delete accounts/Never',
  '920 Three lanes': 'Recipient/Lee',
  '922 Produce the damage on purpose': 'Stable key/Off > Backoff/None',
  '923 The gap between doing and noting':
    'Send a key with every request > Go on*3 > Pull the plug > Power back on > Go on*8',
  '923 Start over, pay twice': 'Go on*4 > Pull the plug > Power back on > Go on*8',
  '925 Backward, in reverse order': 'Undo the earlier steps if one fails > Go on*12',
  '925 Everything in reverse': 'Undo the earlier steps if one fails > Go on*12',
  '927 The scanner is down': 'Not at all > Run the loop',
  '928 Two power cuts, one trip':
    'Write every step into a journal > Send a key with every request > Go on*3 > Pull the plug > Power back on > Go on*2 > Pull the plug > Power back on > Go on*8',
  '929 Twelve pieces of work': 'One lead',
  '931 A chat with everyone in it': 'One lead',
  '932 One helper too many': 'Fewer',
  '934 The majority gets it wrong': 'Cora · C/On > Decision/Majority',
  '935 Pass it on': 'One lead',
  '938 Turn the net': 'Threshold/90',
  '942 Eight times in a row': 'Success rate of one try=95',
  '943 Fooled by chance': 'Test both versions*6',
  '944 Better, or just lucky?': 'Tasks per test=5 > Test both versions',
  '1026 Make 24 out of four numbers': 'Think it through',
  '1026 One idea isn’t enough here': 'Ideas to keep per step=2 > Think it through',
  '1028 A box in the way': '@0.44,0.74 > Looks at every step > Let it work',
  '1031 As little as possible, as much as needed': 'Ideas to keep per step=4 > Think it through',
  '1031 Wide or deep?': 'Ideas to keep per step=4 > Think it through',
  '1034 Take one side away': 'A way out',
  '1034 Leave the work, lose the danger': 'A reader without tools',
  '1035 Four walls, one hole': 'A reader without tools',
  '1035 As good as soft walls get': 'A warning in the prompt > A filter that looks for attacks',
  '1040 Rules for a careful assistant': 'Send email/Ask me > Pay refunds/Ask me > Delete accounts/Never',
  '1042 Give the agent better eyes': 'price(1) > price(10) > Let the agent try*3',
  '1042 Names with a surprise': 'initials("grace hopper") > Let the agent try*3',
  '1045 Two ways of seeing a page': 'Look again before every action > Next action*12',
  '1045 Only the click counts': 'Look again before every action > Next action*4',
  '1046 The button has a new name': 'Look again before every action > Next action*12',
  '1048 Is the new version better?': 'Tasks per test=5 > Test both versions',
  '1048 Be the agent': 'Let the agent try*3',
  '1049 A run under the magnifying glass': 'Reuse what was already read',
  '1050 Eight turns': 'Reuse what was already read',
  '1051 The clock at the top': 'Put the time at the top of the prompt',
  '1052 Look at the stairs':
    'Reuse what was already read > Run tools side by side > Shorten tool results',
  '1053 As cheap as it gets':
    'Reuse what was already read > Run tools side by side > Shorten tool results > Let a small model decide',
  '1054 Throw out what’s old': 'Drop old tool results > Plan the trip',
  '1056 First the bill, then the design': 'Reuse what was already read > Shorten tool results',
  '952 Inside · Campus enrollment': 'Key/Student + class > New row/1 · CS',
  '960 Inside · Receipt search': 'Status/Any > Total filter/At least 20',
  '968 Inside · Reconcile both sides': 'Join/Left > Buyer/All',
  '976 Inside · Revenue review': 'Measure/Count rows > Minimum group/2',
  '984 Inside · Hot checkout': 'Frames/2 > Write A/On',
  '992 Inside · Catalog lookup': 'Leaf capacity/2 > Key range/1–12',
  '1000 Inside · Plan regression': 'Estimate/1 > Strategy/Scan',
  '1008 Inside · Flash sale': 'Units/1 > Guard/None',
  '1016 Inside · Restore the ledger': 'Durable log/3 > Restore target/Record 4',
  '1024 Inside · Regional outage': 'Minimum/100 > Catch-up ticks/0',
}
// The simulators at the end of the agent interviews
export const interviews = {
  'Where’s my parcel?': 'live_scan > ask_customer > Run the loop',
  'Book me a room': 'Require both fields > Only rooms A to C > 15 to 60 minutes > No other fields',
  'Ask your numbers': 'Ideas to keep per step=2 > Think it through',
  'Rome in 60 seconds':
    'Flights > Hotel > Hotel > Visa rules > Dates > Hotel > Flights > Compare > Hotel > Compare',
  'Answers from 40,000 pages': 'The same words',
  'Receipts in, money out': 'Amount/$75 > Recipient/Mina > Approval/Mina $75',
  'An assistant for your inbox': 'A reader without tools',
  'One trip, three bookings':
    'Write every step into a journal > Send a key with every request > Go on*3 > Pull the plug > Power back on > Go on*2 > Pull the plug > Power back on > Go on*8',
  'Facts before print': 'Give Ben source B/On > Decision/Two sources',
  'From bug report to fix': 'initials("grace hopper") > Let the agent try*3',
  'Release on Friday?': 'Tasks per test=5 > Test both versions',
  'A million conversations':
    'Reuse what was already read > Run tools side by side > Shorten tool results',
}
