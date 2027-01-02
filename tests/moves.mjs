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
  '1058 It sees one square': 'Step*60',
  '1060 The cat doesn’t wait': 'Step*60',
  '1061 Give the robot a map': 'A map of its own > Step*40',
  '1064 A night with the cat': 'Sees everything > Step*150',
  '1065 Four liters without a measuring cup':
    'Fill A > Pour A into B > Empty B > Pour A into B > Fill A > Pour A into B',
  '1066 Watch the ring spread':
    'Row 1, column 9: > Row 2, column 9: > Row 10, column 9: > Row 2, column 6: > Row 3, column 6: > Row 4, column 6: > Row 5, column 6: > Row 6, column 6: > Row 7, column 6: > Row 8, column 6: > Row 9, column 6: > Row 10, column 6: > Row 11, column 6: > Step*170',
  '1067 A long way to a close goal': 'Breadth first > Step*170',
  '1069 Water on a map': 'Step*14',
  '1073 Fast, but not the shortest': 'Elm > Step*14',
  '1074 Way so far plus guess': 'Way + guess > Step*14',
  '1075 Three optimists': 'Distance to go > Search and solve',
  '1078 A bit longer, much less work': 'Way + 2 × guess > Step*14',
  '1079 Shuffle it properly': 'Distance to go > Search and solve',
  '1080 A traffic jam on the route': 'Traffic jam > Road from Knox to Moor > Step*14',
  '1081 One hill, one summit': 'Step*40',
  '1082 Stuck after two steps': '@0.657,0.5 > Step*10',
  '1083 Start again somewhere else': 'Start again elsewhere > Step*80',
  '1084 Cool it slowly': 'Cools by, per step=1 > Run it 100 times',
  '1085 Untangle the trip': 'Keep turning',
  '1086 Walkers with a built-in route': 'Steps changed at random=5 > Evolve',
  '1088 The route for van number three': 'Keep turning',
  '1089 Someone takes the lowest': 'End 9*4 > Step*15',
  '1090 Skip what doesn’t matter': 'End 7*3 > Step*15',
  '1091 Put the best one first': 'Best moves first > Step*15',
  '1092 The network decides what it’s worth': 'More: Neurons*2 > Train',
  '1093 Four against two': 'Move for me*20',
  '1094 Swap the opponent for dice': 'A roll of dice > Step*15',
  '1095 It plays at random and wins': 'Column 4 > Column 3 > Random games per column=200',
  '1096 Tune the level': 'Moves it looks ahead=3 > Column 4 > Column 3 > Column 4 > Column 2',
  '1097 Three colors are enough': '',
  '1097 Three colors are enough':
    'Region A*1 > Region B*3 > Region C*2 > Region D*2 > Region E*3 > Region F*3 > Region G*2 > Region H*3 > Region I*3 > Region J*2 > Region K*1',
  '1098 Watch it erase': 'Search',
  '1099 Tell the neighbors': 'Tell the neighbors > Step*200',
  '1100 The tightest one first': 'Fewest options first > Step*30',
  '1101 This map can’t work': 'Pass it on > Step*40',
  '1102 One exam after another': 'Move the worst one*7',
  '1103 No two in a row, please': 'More: Time slots > Move the worst one*20 > Chem*3 > History',
  '1104 Three slots, says the dean': 'More: Time slots > Move the worst one*20',
  '1105 Which worlds are left?': 'What we know, one sentence per line~car~car\nnot jacket',
  '1106 A bike that won’t go':
    'chain is worn > pedals turn > wheel stands still > Until nothing changes',
  '1107 Is it a tiger?': 'Yes*4',
  '1108 Not a single guess': 'Open one that’s safe*40',
  '1112 Help with the rent': 'Yes*4',
  '1113 B on A, please': 'Place 1 > Place 2 > Place 1 > Place 2',
  '1115 Four towers of work': 'Plan with a guess > Plan the rest',
  '1116 A trap with three blocks': 'Place 1 > Place 3 > Place 2 > Place 3 > Place 1 > Place 3',
  '1117 What can happen at the same time?': 'More: Workers',
  '1119 Halfway there, a jam': 'Traffic jam > Road from Hill to Lund > Road from Lund to Nash > Step*14',
  '1122 A thousand people, one test': 'More: Positive tests in a row',
  '1124 What wet grass tells you': 'Wet lawn',
  '1125 Clear the burglar': 'On the news',
  '1126 Fifty mornings aren’t enough': '20,000',
  '1127 Seeing it and doing it': 'I did it myself > Sprinkler',
  '1128 The car won’t start': 'Lights are off',
  '1130 Where am I in this hallway?':
    'Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move',
  '1131 On a slippery floor':
    'Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look > Move > Look',
  '1133 Smooth out the jumps': 'Trust in the sensor=40',
  '1134 A cloud finds the robot': 'More: Beacons > Step*14',
  '1135 Picked up and carried away':
    'Step*20 > Carry the robot somewhere else > Always keep a few random guesses > Step*20',
  '1136 Ten seconds without GPS': 'Trust in the sensor=50',
  '1138 Would another test change anything?': 'More: Positive tests in a row*2',
  '1139 Make the floor slippery': 'Slips to the side=20 > Until it settles',
  '1140 The smell of bread': 'Until it settles',
  '1141 A table that learns': '100 rounds*3',
  '1142 Four slot machines': 'Curious > 200 pulls',
  '1143 It collects the coin forever': 'The coin pays 6 points, every time > 100 rounds*5',
  '1144 Patience, risk and price': 'Each step costs=30 > Until it settles',
  '1146 Draw a line yourself': 'Train',
  '1147 Fence in the island': 'More: Hidden layers > More: Neurons*2 > Train',
  '1148 Slide the window': 'Outline',
  '1149 Thinking ahead without instinct': 'Column 4 > Column 3 > Random games per column=200',
  '1150 Turn a 7 into something else': 'Aimed > Change per pixel=12',
  '1151 Move the bar': 'Same chance if you’d pay',
  '1152 The plan was perfect yesterday': 'Row 3, column 3 > Until it settles',
  '1153 Turn the button up, or the rest down':
    'The name > More: Size*2 > The photo > Fewer: Size > The date > Fewer: Size > The button > Loud color > The small print > Fewer: Size',
  '1154 Give every label a home': 'Label to its field=5 > To the next label=30',
  '1155 Six parts, one edge':
    'Pick Trip > Line up with > Pick A photo > Line up with > Pick Three days > Line up with > Pick $240 > Line up with',
  '1156 Take the boxes away': 'A frame around each pair > To the next label=32',
  '1157 Make the story readable':
    'Letter size=17 > Letters per line=65 > Line height=150 > How light the gray is=20',
  '1158 Read the bus board with other eyes': 'Add symbols',
  '1160 Eight hours for the front desk':
    'Make the next patient big > Put the others in columns > Drop the file numbers > Red only for real trouble',
  '1161 Rebuild the stove': 'On a curve',
  '1163 Forty presses in the bus': 'Target size=58',
  '1164 Where is “Billing”?': 'In groups',
  '1165 Five seconds of nothing': 'Bar with steps',
  '1166 Let the card land softly': 'Slow end > Duration=300',
  '1167 Three slips in a hundred': 'Undo for 10 seconds > Let 100 days pass',
  '1168 Repair the ticket machine': 'Show the five usual places > Say places instead of zones',
  '1170 Let people sort the cards': 'People who sorted=20',
  '1170 A menu for the city': 'Menus in everyday words > Take Parking permit > Home and street',
  '1171 Ten people at the search box': 'Forgive typos > Know other words > Search while typing',
  '1172 A thousand full carts':
    'Create an account first > Shipping cost only at the end > Company > How did you hear > Type your email twice > Phone number > Date of birth > Fewer: Pages*2',
  '1173 When does the form speak up?': 'When leaving, gone when fixed',
  '1175 Draw the forgotten six':
    'Draw: No signal > Draw: Loading > Draw: First day > Draw: Way too many',
  '1176 Nine hours for the mug shop':
    'Buy without an account > Show shipping in the cart > Drop four fields',
  '1177 The sign on platform 4': 'Text > Lightness=0',
  '1178 Buy a shoe with two keys':
    'A link that skips the menu > Code in reading order > Tab > Enter > Tab*3 > Enter',
  '1179 Close your eyes and listen':
    'Describe the photo > Name the heart button > Make bold lines real headings > Say where the link goes > Label the field',
  '1180 Four times as large': 'As many as fit > Fold the menu > Text size=400',
  '1181 Pull the corner of the window': 'As many as fit > Fold the menu > Window=320',
  '1182 Put three buttons within reach':
    'Row 5, column 3 > Search > Row 3, column 3 > Delete all > Row 1, column 1',
  '1183 Settings in six languages':
    'Buttons grow with the word > Mirror for Arabic > Local dates and numbers',
  '1184 Ten hours for the bus stop':
    'Dark text on white > Large buttons at the bottom > Keep the last known times',
  '1185 Eight hours to find the truth':
    'Read the usage data > Interview five riders > Stand at the stop and watch',
  '1186 Four sheets of paper':
    'Help on Start > Done > Airport on Choose > Pay > Pay now > Done > Change it > Choose > New ticket > Start > Let somebody buy',
  '1187 Watch five people, repair, repeat':
    'Watch 5 people > Repair what they found > Watch 5 people > Repair what they found',
  '1189 Get fooled a hundred times': 'Stop as soon as it looks good > Run it 100 times',
  '1190 Six screens, one button':
    'Link Search > Link Pay > Link Settings > Link Help > Shared hue=140 > Shared lightness=28',
  '1191 Take the tricks out':
    'Hide the link > Two offers > “No, I like paying more” > Make “Stay” > Only by phone',
  '1192 Nine hours for the parking app': 'Say “Paid” > Switch the button off > Refuse the same payment',
  // Terminal Commands
  '1193 Look around, and leave something behind':
    'Command=ls -a > Run > Command=cat notes.txt > Run > Command=mkdir trip > Run',
  '1193 Turn the switches': '-a > -h > -S',
  '1194 Walk to the flag': 'Path=../../../ben/shared',
  '1194 Two places in one command': 'Command=cp /var/log/system.log photos > Run',
  '1195 A downloads folder after a busy month':
    'Command=cd downloads > Run > Command=mkdir photos bills > Run > Command=mv *.jpg photos > Run > Command=mv *.pdf bills > Run > Command=rm *.tmp > Run',
  '1195 What a name is worth': 'ln*2',
  '1196 Watch a log while it grows': 'tail -f > Step*20',
  '1197 Three errors and a false friend': 'Look for=ERROR',
  '1197 The tax is going to change': 'Command=grep -rl 0.19 shop >list.txt > Run',
  '1198 Catch the three reports': 'Pattern=report-[0-9].pdf',
  '1198 What rm gets to see': 'Command line=rm "my notes.txt"',
  '1199 Set nine switches':
    'Ann, the owner may run it > Ben, from the team may run it > A visitor may read it',
  '1199 The logo is missing, and a password isn’t':
    'Command=cd /var/www/shop > Run > Command=chmod 755 images > Run > Command=chmod 640 config/secret.env > Run',
  '1200 Make room without breaking the shop':
    'Empty it > Take app.log.1 > Pack it > Take export.csv > Delete export.csv > Take photos.tar > Pack it',
  '1200 The same job, in a real terminal':
    'Command=truncate -s 0 /var/log/shop/app.log > Run > Command=rm /var/log/shop/app.log.? > Run',
  '1201 Connect the two doors': 'Door 1, the results, leads to/the end of a file > Times it runs/More',
  '1202 Who won the vote?': 'sort > Move command 3 up > sort -rn',
  '1203 Build a question from parts': 'Only paid ones > Add up the prices',
  '1204 Three pythons, one name': 'Move',
  '1204 Give your own tools a home': `Command=PATH="$PATH:$HOME/bin" > Run > Command=echo 'PATH="$PATH:$HOME/bin"' >>.bashrc > Run`,
  '1205 Four programs and a tired machine': 'kill -9 733 > backup photos > kill 840',
  '1205 The port is taken': 'Command=ss -ltnp > Run > Command=kill 812 > Run',
  '1206 Never deploy when a test fails': 'Between test and deploy/&&',
  '1207 Make it safe before it meets a bad day': 'Quotes around $FOLDER > set -eu',
  '1207 When should it run?': 'Schedule=30 18 * * 1-5',
  '1208 The pages that nobody finds': "grep ' 404 ' > cut -d' ' -f3 > sort > uniq -c",
  '1208 Find the cause, and repair it':
    'Command=cp backup/shop.conf shop.conf > Run > Command=sudo systemctl restart shop > Run > Command=curl localhost:8080/checkout > Run',
  '1209 A hundred people and one projector':
    'The word “Start” > A light that goes on > “Warming up, 20 seconds”',
  '1210 Read a board through a keyhole': '@0.46,0.61',
  '1211 Time your own eyes':
    'Show > The odd one > Show > The odd one > Show > The odd one > The only red square > Show > The odd one > Show > The odd one > Show > The odd one',
  '1212 Three traps for your eye': 'Measure > Two grays > Measure > Two dots > Measure',
  '1213 How many more until you see it?':
    'Extra dots on the right=4 > Now I can see it > 40 dots > Extra dots on the right=12 > Now I can see it > 160 dots > Extra dots on the right=44 > Now I can see it',
  '1214 Push, or coincidence?':
    'Play > wait 1400 > Looks like a push > Pause between them=100 > Play > wait 1500 > Looks like a push > Pause between them=300 > Play > wait 1700 > Looks like two events',
  '1215 Three sounds nobody mixes up':
    'Play > Saved > Note 1, height 5 > Note 2, height 3 > Note 3, height 1 > Alarm > Note 1, height 6 > Note 2, height 6 > Note 3, height 5 > Note 4, height 6 > Play',
  '1216 Build the wall': 'Red > Gray > A symbol for each state',
  '1217 Count the light team’s passes': 'Start the film > Pass! > wait 9900 > Point out the cat',
  '1218 Find what changes': 'Start > House > Roof > Another change > Tree',
  '1219 What else can a driver do?':
    'Read a text message > Busy city > Have the message read aloud > Normal traffic',
  '1220 What a switch costs you':
    'Circle 1 > Circle 2 > Circle 3 > Circle 4 > Circle 5 > Circle 6 > Circle A > Circle B > Circle C > Circle D > Circle E > Circle F > Now taking turns > Circle 1 > Circle A > Circle 2 > Circle B > Circle 3 > Circle C > Circle 4 > Circle D > Circle 5 > Circle E > Circle 6 > Circle F',
  '1221 Your own reaction time':
    'Start three tries > wait 1400 > Lamp 1 > wait 1000 > Lamp 1 > wait 1700 > Lamp 1 > 4 lamps > Start three tries > wait 1800 > Lamp 4 > wait 1300 > Lamp 1 > wait 1700 > Lamp 2',
  '1222 The ink and the word':
    'Start eight words > Green > Red > Blue > Red > Blue > Yellow > Red > Blue > Say another color > Start eight words > Red > Blue > Green > Blue > Yellow > Blue > Green > Red',
  '1223 One night, eight patients': 'Ring below=88 > And only if it lasts=15',
  '1224 Give back the day': 'Boss/At a break > Team chat/At a break > Offers/Evening',
  '1225 Measure your own desk':
    'Show a code > wait 2700 > Type the code=67260 > In groups of three > Show a code > wait 2700 > Type the code=92518 > Show a code > wait 3100 > Type the code=321915',
  '1226 Ten words, two ways out':
    'Show me the words > wait 9000 > A word you saw=candle > Write down > A word you saw=tiger > Write down > That’s all I remember > candle > river > tiger > Compare the two ways',
  '1227 Four reviews in two months':
    'Day=5 > Review on day 5 > Day=14 > Review on day 14 > Day=30 > Review on day 30 > Day=60 > Review on day 60',
  '1228 Teach your hand the way':
    'Start twelve taps > Anchor > Key > Camera > Key > Camera > Bike > Camera > Coffee > Bike > Scissors > Key > Scissors > Trade places after each tap > Start twelve taps > Anchor > Key > Camera > Key > Camera > Bike > Camera > Coffee > Bike > Scissors > Key > Scissors',
  '1229 Six people and your rules':
    'Three months later > At least=14 > Only after a leak > Capital, digit and symbol > Refuse common ones > A password manager for everyone',
  '1230 Improve a visit by making it longer': 'Add a minute > Add a minute > Add a minute',
  '1231 The same game, twice':
    'Take 5 > Take 8 > Take 6 > Take 4 > On a board > Take 5 > Take 8 > Take 6 > Take 4',
  '1232 Still working in month ten':
    'Month ten > After brushing the teeth > Ask again/More > Show whether today’s is taken > The box counts, not a tap on “Done”',
  '1233 How many bits does your hand do?':
    '@0.500,0.115 > @0.414,0.855 > @0.661,0.204 > @0.283,0.687 > @0.746,0.430 > @0.254,0.430 > @0.717,0.687 > @0.339,0.204 > @0.586,0.855 > @0.500,0.115 > A mouse > A joystick',
  '1234 Steer without touching the wall':
    'glide 0.1,0.5 > glide 0.4,0.52 > glide 0.7,0.48 > glide 0.9,0.5 > Medium > glide 0.1,0.5 > glide 0.5,0.52 > glide 0.9,0.5',
  '1235 Every action gets a letter':
    'Large > One cup more > Name=Kim > Order > One line to type > Your order=2 L Kim > Order',
  '1236 Predict the operator’s call':
    'New desk: two keys fewer at the start, one more at the end > New desk: two keys fewer at the start, one more at the end > A faster card check > Say “Thank you” during the check',
  '1237 A typing test for you': 'Type the sentence=the train leves in ten minutes > Done',
  '1238 Write with a light and a button':
    'Frequent ones first > Next*3 > Pick > Next > Pick > Pick > Next*2 > Pick > Next > Pick*2 > Pick > Next > Pick > Pick > Next*4 > Pick',
  '1239 Calm and quick at once': 'The 1€ filter > Agile when fast=0.01',
  '1240 Shorten the line at the till':
    'Take the card while the items are scanned > Two hands more for bagging',
  '1241 Fix a mail program': 'Hold each mail > Look for > Say “This',
  '1242 Rewire the watch':
    'Change Set hour > In “Set hour”, B leads to/Time > Change Alarm > In “Alarm”, B leads to/Time > Change Stopwatch > In “Stopwatch”, A leads to/Set hour > In “Stopwatch”, B leads to/Time',
  '1243 Six points for safety':
    'No double shifts > Better training > Better checklist > Better second person > Better alarm',
  '1244 Set the pump yourself':
    'Refuse broken > Stop above > Show the usual > 2 > Point > 5 > Start the pump',
  '1245 A hundred drivers wake up':
    'Plays a game > Once a year > Drive yourself > “Truck ahead > Warning before the truck=8',
  '1246 Rearrange the machine': 'Card back earlier',
  '1247 Eight photos, eight questions':
    'Photo 1 > Open > Photo 2 > Open > Photo 3 > Open > Photo 4 > Open > Photo 5 > Open > Photo 6 > Open > Photo 7 > Open > Photo 8 > Open > Only when > Photo 1 > Photo 2 > Photo 3 > Photo 4 > Photo 5 > Photo 6 > Photo 7 > Delete it > Photo 8',
  '1248 Three changes for the next model': '“That’s four days > Scan the bag > A silenced alarm',
  '1249 Lay the photo into the frame': 'trace 0.4125,0.604 0.32,0.533 > trace 0.5875,0.4125 0.565,0.433',
  '1250 Draw something':
    'trace 0.32,0.52 0.42,0.75 0.69,0.23 > trace 0.5,0.18 0.31,0.77 0.69,0.77 0.5,0.18',
  '1251 Four ways to ask':
    'Note the fastest > Words it mishears=42 > Words you have to say=2 > Note the fastest > Words it mishears=2 > Results it has=1 > Your eyes and hands > Note the fastest > Hear the answer',
  '1252 Look, but don’t open': 'Watch someone > wait 700 > Resting, then > Rest for=0.4',
  '1253 Calm the room': 'Quickly > Turn the head > Guess where > Move the picture',
  '1254 Tune a calendar helper': 'Ask from=55 > Act from=80',
  '1255 Two people in a tunnel':
    'Merge every letter > Cut the connection > Ana=Bring fresh bread and cheese. > Ben=Bring bread, wine and cheese. > Connect again',
  '1256 Six moments, four ways':
    'It repeats numbers > Next step > Wave > Something is burning > By itself > Browse > Touch it > Quiet the alarm > Wave',
  '1257 Rescue an unfair study':
    'The computer/Same for both > The people/Let a coin > The time of day/Let a coin > The hints/Same for both > The tasks/Same for both',
  '1258 Four designs, twelve people': 'People get faster=15 > Everybody shuffled > A Latin square',
  '1259 The same study, again and again': 'Run a study*3 > People in each group=72 > Run 20 more',
  '1260 Shuffle a thousand times': 'Shuffle once > 1,000 times > One person fell asleep > 1,000 times',
  '1261 Read your own log':
    'Books and media > Lending rules > Back > Back > My account > Current transactions > Extend loan > With people’s own words > Renew a book',
  '1262 Twice the same game':
    'As fast as > Q > F > N > G > Y > R > Q > F > 2 > Without a single > Q > F > N > G > Y > R > Q > F > 4',
  '1263 Find Kim in the data': 'Age/10 years > Zip code/3 > Keep how they live',
  '1264 Three weeks, four questions': 'Watch 6 people > Lab test with 40 > Two weeks > Invite people',
  '1265 Send a click and pull a plug': 'Picture server > Click the link > wait 6000',
  '1266 Ten parts, or one shared line': 'Everyone sends packets > Homes=36',
  '1267 Four ways to a friend': 'a film archive',
  '1268 Raise the satellite': 'Height of the satellite=50',
  '1269 Move the router': 'Put it at column 5, row 7',
  '1270 Wrap a message': 'Size of the message=1430',
  '1271 Run a small provider': 'Join the exchange, $700 > Host a video shelf, $150',
  '1272 Break a call, then repair it': 'Plug in a cable > Let calls go first in the router',
  '1273 Flip the switches': 'Part 1, switch worth 16',
  '1274 Give every group a street':
    'Cut it in half > Block 128 > Cut it in half > Block 192 > Cut it in half',
  '1275 Run the café for a day': 'An address is lent for=1',
  '1276 Look over the router’s shoulder':
    'The laptop asks a shop > The phone asks a shop > The shop answers > A friend knocks > Door 25565 always > A friend knocks',
  '1277 Two ways race for a page': 'Open the page > wait 2500 > Race both ways',
  '1278 Read the table like a router': 'A row for the new building > Bits that must match=26',
  '1279 Win the visitors back': 'two even smaller halves > wait 4500',
  '1280 Repair the map': 'Lagos–Fortaleza',
  '1281 Take an address apart': 'Address=https://shop.example/lamps?color=blue#reviews',
  '1282 Send the resolver around': 'Ask > wait 3200 > mail.shop.example > Ask > wait 1500',
  '1283 Change the number and wait': 'Keep an answer for=2',
  '1284 Repair a zone':
    'A record of shop.example=203.0.113.10 > CNAME record of www.shop.example=shop.example > MX record of shop.example=mail.shop.example > A record of mail.shop.example=203.0.113.25 > TXT record of shop.example=v=spf1 a:mail.shop.example -all',
  '1285 Plan the move': 'Cut the keeping time=30 > Leave the old server on for=1',
  '1286 Send nine cities home': 'Stop Frankfurt > the nearest one > Check every 10 seconds',
  '1287 Who does this name belong to?': 'With a tail',
  '1288 Four shops, four reasons':
    'dig +short lamp.example > whois lamp.example > Pay for another year > book.example > Correct the www record > tea.example > Let the old answer expire > bike.example > whois bike.example > Get a new certificate',
  '1289 Close the right doors':
    'Who may use door 443=all > Who may use door 22=office > Who may use door 5432=office > Old printer service is running > Test page is off > Test page is running > Who may use door 8080=none',
  '1290 Count the round trips': 'Round trip to the server=150 > TLS 1.3, been here before',
  '1291 Lose a packet on purpose': 'Packet 3 > Packet 8',
  '1292 Fill the line': 'May be on the way=4',
  '1293 Four downloads, one line': 'The router keeps one queue',
  '1294 Race over a bad line': 'skip it, like UDP',
  '1295 One gap, three files': 'QUIC > Leave the house halfway',
  '1296 Keep the concert running': 'Choose the quality anew > Seconds in reserve=10',
  '1297 Write to a server by hand':
    'Send > Host: tea.example > Accept-Language: es > an empty line > Send',
  '1298 Let a search engine visit':
    'A search engine visits > PUT > DELETE > Like the album > No answer came > Delete a photo > A search engine visits',
  '1299 Collect the codes':
    'You have a copy > You ask 100 times a second > You ask 100 times a second > an old link > a mistyped link > your orders > the staff room > You’re logged in > overrun',
  '1300 Settle the details': 'web page > Spanish > Brotli > AVIF',
  '1301 Straighten the signposts':
    'What http://shop.example does=4 > What http://www.shop.example does=4 > What https://shop.example/old does=4',
  '1302 Pack a form':
    'Message=🌙🌙🌙 é & è > Add a photo > separate parts > JSON > Add a photo > one long line',
  '1303 Run a tea shop by letter':
    'Send > Method=PUT > Body={"price": 5} > Send > Show my key > Send > Start over > Method=PATCH > Body={"price": 5} > Show my key > Send',
  '1304 Order a lamp in a tunnel': 'More: The phone tries at most > one key for the order',
  '1305 Sit at the next table':
    'the site itself > Lock the page > Go through a VPN > the VPN > Go through a VPN > the next table > Lock the questions > Lock the first hello',
  '1306 Stir a secret in public': 'Ana’s secret=9 > Length of the numbers=4 > Length of the numbers=3',
  '1307 Make out a certificate':
    'a known authority > Good for=90 > www.shop.example > shop.example > *.shop.example > eu.pay.shop.example',
  '1308 Walk into the trap': 'password and code > a password manager > You’re in a hurry > a passkey',
  '1309 Write the rules on a slip':
    'for 30 days > only with a click > Only through a lock > Hidden from scripts > For all machines',
  '1310 Open the fence a little':
    'everybody > whoever asks > show a picture > send a form > read with a script > only the shop',
  '1311 Post something nasty':
    'A script > Bold letters > A heart > delete the word script > A split script > A broken picture > The page forbids > disguise the signs',
  '1312 Protect computer 4':
    'Ask for a new password > Ask for a new password > Log out after 5 minutes > Log in with a passkey > Hide the cookie',
  '1313 Rearrange the waiting':
    'runs when the page > stands in the page > as large as the screen > is marked as important > Lower pictures wait > The chat window > Look at=70',
  '1314 Keep the right things':
    'The page, 30 KB/good for a day > The style file, 400 KB/good for a year > The page, 30 KB/keep it, but ask > Each version',
  '1315 Open branches around the world':
    'Put a copy in Tokyo > Everybody gets > Everybody gets > Take away the copy in Tokyo > Put a copy in New York > Put a copy in São Paulo > Put a copy in Singapore',
  '1316 Find the repeats':
    'A finished photo > Prices > It may look back=10 > It may look back=200 > Look at note=2 > Your text=tea tea tea tea tea tea tea tea tea tea tea tea tea tea tea tea tea',
  '1317 Fill two walls':
    'Load both > wait 900 > Pause > Pictures=60 > Round trip=300 > Pictures=1 > Size of each=200 > Step > Step',
  '1318 Hear the news':
    'Ask every=2 > ask and wait > a line for both > The line breaks > Say what > leave the answer open',
  '1319 Order in the dark':
    'Order a book > Drive > wait 5200 > Pause > Start over > The app keeps itself > Orders wait in a tray > Every order has a number > Step*11 > Order a book > Step*6 > Order a book > Close and reopen > Step*30',
  '1320 From Sydney to Frankfurt':
    'London > HTTP > Sydney > HTTP > A copy nearby > Keep files > Pictures that fit',
  '1321 Shake the wire': 'Volts for a one=6 > Where the line is=50',
  '1322 Let the clock run slow': 'Five bits for four',
  '1323 Walk away from the router': 'Distance to the router=20 > 16',
  '1324 Hide the mark': 'With a mark inside > Push in a zero after five ones',
  '1325 Damage a message': 'Swap the first two letters',
  '1326 Three circles find the culprit': 'Message bit 1: 1 > Message bit 2: 0',
  '1327 Spend your decibels': 'Fiber, 1,550 nm > Distance=11',
  '1328 Build it, then let it rain': '5 GHz radio > Height of the masts=11 > Rain=100',
  '1329 Teach them some manners': 'Computers on the cable=10 > Listen and stop',
  '1330 Take a frame apart': 'Everybody > Bytes to send=1500',
  '1331 Watch the switch learn':
    'Send a frame > Move Ana’s cable > From/Printer > To/Ana > Send a frame > From/Ana > To/Printer > Send a frame',
  '1332 Print a document':
    'Somebody lies > The switch checks answers > Next message > Next message > Next message > Next message',
  '1333 Shout once': 'Agree on a tree > Cable between 1 and 2 > Shout once > One hop further*3',
  '1334 Three networks, two floors':
    'Socket of Guest: Office > Socket of Till 1: Office > Socket of Till 1: Guests > Socket of Visitor: Office > Socket of Till 2: Office > Socket of Till 2: Guests > Uplink carries 2 > Uplink carries 3',
  '1335 Two laptops, one router': 'Each one’s distance to the router=8 > Ask before talking',
  '1336 The cupboard with the switch':
    'Socket 4 > New cable > The next morning > Socket 6 > Unplug 6 > The next morning > Socket 5 > Other network',
  '1337 Two addresses, one border': 'Bits for the network=19',
  '1338 Four teams, 256 addresses':
    'Guests: larger block > Guests: place earlier > Office: place earlier*2',
  '1339 Two settings are wrong': 'Ana’s network=24 > Ana’s way out/10.0.0.1',
  '1340 Make the list short': 'Size of the block=21 > Add a line for network 5',
  '1341 Get the file through the tunnel':
    'A firewall drops all error messages > Largest packet=1420 > Send the file',
  '1342 Draw the map with dying packets': 'One life more*7',
  '1343 Can the website recognize you?':
    'Random for each place > Open a website > Café > Open a website > Office > Open a website',
  '1344 Bring the two together':
    '10.8: free > Move which office of the second company?/Lyon > 10.9: free > Move which office of the second company?/Porto > 10.10: free > Move which office of the second company?/Split > 10.11: free',
  '1345 Turn the signs': 'Street B to D > Sign at A > Sign at C*3 > Back to Ana > Sign at E > Sign at C',
  '1346 Six towns, no map': 'Everybody tells*3 > Road Rome to Nice > Everybody tells*4',
  '1347 Watch a rumor grow': 'Don’t tell me > Cut the cable > One round*2',
  '1348 Hand out the map': 'Pass on what’s new*3 > Next nearest place*6',
  '1349 Steer without a steering wheel': 'Road Ulm to Bern',
  '1350 Deal out the connections': 'Connections=300',
  '1351 Decide who hears what':
    'Tell Big A about Friend > Tell Big B about Friend > Tell Friend about Big A > Tell Big B about Big A > Tell Friend about Big B > Tell Big A about Big B',
  '1352 Keep the call alive': 'Say hello every=30 > Work out the detour in advance',
  '1353 Stretch and squeeze a packet': 'Line speed=3',
  '1354 Watch a line get out of hand': 'Load=80',
  '1355 Upload and call at the same time': 'Drop one when the wait gets long > Buffer in the router=5',
  '1356 Three flows, one line': 'Everybody in turn',
  '1357 Fill the bucket': 'Size of the bucket=16 > Somebody who never stops',
  '1358 Twelve senders, one line': 'Mark one early > Begin when it’s=5',
  '1359 Rescue a phone call': 'Hold everything back for=100',
  '1360 Plan the day': 'Backup starts at=19 > The backup lets everybody else',
  '1361 Repair a transfer': 'Send only what’s missing > Pieces on their way at once=8',
  '1362 Set the right limit': 'Average plus wobble',
  '1363 Fill the desk':
    'The sender listens > Pieces read per step=0 > Step*5 > Pieces read per step=4 > Step*14',
  '1364 Make them share': 'Both give up the same share > After a loss, keep=70',
  '1365 Change the driver': 'BBR',
  '1366 Find the 40 milliseconds': 'The program writes head and body separately',
  '1367 Begin and end a connection':
    'Ana calls > Say something > Ana hangs up > The server hangs up > Time passes',
  '1368 Free the ten gigabits': 'Window=6 > A driver that measures > Disks=1500',
  '1369 Run three programs at once': 'Ana’s next line*2 > Next line*3 > Ana’s next line*2 > Next line*4',
  '1370 Cut the stream': 'The length comes first > The second message contains a line break',
  '1371 Hire the right staff': 'The same, plus cooks > Guests at the same time=6',
  '1372 Bring a server back': 'The same, times a dice roll',
  '1373 Send 300, get 738,263,040?': 'Ana writes in network order > Ben reads in network order',
  '1374 Find the printer':
    'Only those who joined the group > The router passes on questions to the group > Is there a printer here?',
  '1375 Share out the guests': 'The least busy one > Ask each server regularly if it’s well',
  '1376 Aim at a ghost': 'Your ping=200 > Updates per second=2 > The server turns back time',
  '1377 Wire a data center': 'More: Switches below*3 > More: Switches above*2',
  '1378 Two companies, one address': 'the right host > Update the list > Send',
  '1379 Write the list for the tunnel': '10.20 > 10.30 > everything',
  '1380 Give each floor its way out':
    'Web: where does everything else go?/Internet > App: where does everything else go?/NAT > Database: where does everything else go?/stays inside > The NAT stands in a subnet',
  '1381 Put the rules in order':
    'Move up: 198.51 > Move down: anyone → anywhere*2 > Remember who was let in',
  '1382 Fill the table wisely':
    'Written in advance, per kind > Conversations=4 > Shut out the loud laptop 1',
  '1383 Rescue forty answers': 'In groups of eight',
  '1384 Move the shop':
    'Web servers=6 > Spread over two buildings > A twin for the database > One front door for all > Port 22 open to the world',
  '1385 Find the five lost seconds': 'Whose packets?/Ana > 53 (names)',
  '1386 Three questions for eight places': 'Test Provider > Test Balancer > Test Firewall',
  '1387 Get to the real number':
    'Over Wi-Fi > Server on another continent > Someone’s watching a film > More: Connections*7 > More: Seconds*7',
  '1388 Zoom in on a second': 'One bar for every=5 > The senders spread their data out',
  '1389 Work on a router far away':
    'Read the new rules once more > Undo by itself in 10 minutes > Switch to the new rules > Am I still in? > Keep it',
  '1390 Build a line that lasts':
    'More: Lines > All in the same trench > All on the same socket > Switches over by itself',
  '1391 Keep the shop open':
    'Each address may ask=1 > Write down only those who answer > The provider filters it far away',
  '1392 Your phone is ringing':
    'Tell everybody > Look up who changed what > Use the side entrance > Undo the last change',
  // Scalability, Security and Reliability
  '1393 Turn up the crowd': 'Visitors per second=300 > More: Cooks in the kitchen*4',
  '1394 Widen the pipe': 'Widen Shop logic*4 > Widen Payment > Remember half > Widen Web page',
  '1395 Open the doors': 'Come in per minute=12 > Minutes they stay=4 > Open the doors > wait 5600',
  '1396 Three ways to look at it': 'The 99th of 100 > Servers that one page asks=40 > Slow answers=0.2',
  '1397 Hire more cooks': 'Cooks=24 > Work that only one can do=6',
  '1398 Build the same strength twice': 'Small > More: How many of them*8 > Machine 3',
  '1399 Put together an honest test': 'Pretend visitors > They open different > A full database',
  '1400 Plan the sale': 'People let in per minute=1000 > Minutes to pay=3 > Servers=12',
  '1401 Where did my book go?': 'In a shared store > Add*4 > Server A > Add',
  '1402 Stand at the door': 'Ask two > Server 3 is three > Play > wait 7200',
  '1403 Add a server, count the arrows': 'The highest bid > Add a server',
  '1404 Write the rule for a day': '15 minutes > Add servers above=70',
  '1405 Eighteen visits in an hour': 'More: Always awake > Keep a sleeping program=2',
  '1406 Put it on the list': 'From a list > Workers at the list=8',
  '1407 Fill the bus': 'Seats on the bus=10 > It leaves after at most=50',
  '1408 Live through the first 20 minutes':
    'A waiting room > Start 12 > Send the mails > Baskets in > 10:00, go! > wait 4900',
  '1409 How big does the shelf have to be?': 'Mostly the hits > Places on the shelf=200',
  '1410 Make room': 'New ones before > A search robot > Play > wait 10400',
  '1411 How long may a copy live?': 'The database tells > Keep the copy for=60',
  '1412 Let it expire': 'Visitors per second=1000 > Only one may > Show the old one',
  '1413 Find the one bad order': 'Reader: > Reader: > Boss: > Boss: > Reader:',
  '1414 Set four time limits':
    'Clear the edge > Browser=30 > Edge server=300 > Shop’s memory=10 > Shared cache=300',
  '1415 Send in the fans': 'Requests for the star=60 > More: Copies*4',
  '1416 Bring it back to life':
    'Load the 500 > Let in at first=24 > More every minute=8 > Restart the cache > wait 4300',
  '1417 Count the trips': 'Everything in one > One trip takes=20',
  '1418 Add a few copies': 'Reads per second=12000 > More: Copies*4 > Copies, but right',
  '1419 Choose the cut': 'By customer > Write the machine',
  '1420 You’re the mover':
    'Write to both > Copy the old > Compare both > Read from the new > Stop writing > Delete the old',
  '1421 Open or close the door': 'Open connections=16',
  '1422 When do you do the math?':
    'Looks per hour=20000 > Sales per hour=20000 > Every few minutes > Every=1',
  '1423 What may go upstairs?': 'Keep on fast disks=10 > A drawer',
  '1424 Build only what’s needed': 'A hundred million > An index > A cache > Read copies',
  '1425 Cut the program into pieces': 'Seats > Cart > Payment > Tickets > Mail > Mail',
  '1426 Outsmart the slowest one': 'Helpers you ask=40 > Ask a second one=50',
  '1427 Throw a party': 'The loud one=2000 > Limit for each=520',
  '1428 Put servers on the map': 'Frankfurt > Tokyo',
  '1429 Follow the money': 'Smaller pictures > Keep 1 of 20',
  '1430 Pack a lighter page': 'Posters > Program > Data > Trackers',
  '1431 Build a stadium':
    'Backups > Grow > Database on > Grow > A cache > Grow > Read copies > Grow > A few services > Data in pieces > Grow',
  '1432 Be the burglar': 'Lock the backup > Security keys > Updates every',
  '1433 Walk around the house':
    'Old partner*2 > Test page*2 > Database > Admin page > Backup storage > Office camera*2',
  '1434 Write your own message':
    'Skip the form > Tickets=-3 > Price in the message=1 > Look up the price > Allow only 1',
  '1435 Clean up the key ring': 'Used within=400 > Take away all',
  '1436 Stack the cheese': 'All of them hang > Updates > Sign-in',
  '1437 Pull the plug': 'Vault > Sign-in > Orders without=250 > Pull the plug',
  '1438 Go through the drawing':
    'Pretend > Block > Program > Change > Database > Read along > Admin page > Deny',
  '1439 Protect the practice':
    'Encrypt the > Second factor > Backup that > Automatic > Rent finished > Reception',
  '1440 Race three thieves': 'a–z > Length=16',
  '1441 Look at the stolen list': 'With salt, and slowly > Work per password=12',
  '1442 Defend the sign-in page':
    'The thief’s computers=4 > Refuse passwords that have leaked > A second factor on new devices',
  '1443 Set the clock wrong': 'Your phone’s clock is off by=42 > Codes before and after also count=1',
  '1444 Fall for it, three times': 'Passkey > You followed a link in a mail > Go on*3',
  '1445 Lose your phone':
    'A ticket for 15 minutes, and a number > Ask again before anything costs money',
  '1446 Walk the seven steps':
    'All your contacts > Send mail for you > Somebody reads the code on its way > The code only works with Curtain’s own secret > Next step*7',
  '1447 Write the rules for the help desk':
    'Ask for the birthday > Call back on the known number > A second employee decides > Spare codes on paper',
  '1448 Take the rights apart':
    'Box office: Payroll > Box office: Prices > Box office: Mail > Support: Sell > Support: Payroll > Support: Prices > Finance: Sell > Finance: Refund > Finance: Mail > Marketing: Sell > Marketing: Refund > Marketing: Payroll > Each job',
  '1449 Guard the singer’s file':
    'Works on this ward > Is on duty now > Nurses count, too > In an emergency, break the glass',
  '1450 Count up': 'Is it your order?',
  '1451 Search for O’Neill': 'Handed over separately',
  '1452 Send the server on an errand': 'Fetch from a room without inner doors',
  '1453 Open the mail':
    'Give it a new, random name > Look inside, not at the ending > No more than 20 MB',
  '1454 Cover your tracks':
    'Seal each line together with the one before > Send the last seal to someone else, daily > Change line 3 > Seal everything again',
  '1455 Set up the portal':
    'Child: Whole class > Parent: Whole class > Teacher: Home address > Teacher: Child’s day > Office: Own grades > Office: Whole class > Office: Child’s day > Relative without contact: Whole class > Relative without contact: Home address > Relative without contact: Child’s day > Only for their own child or class > Write down who looked at what',
  '1456 Hide the picture':
    'With a counter > Send a second picture with the same key > The second one starts counting at=4',
  '1457 Be Kim':
    'Seal it > Put a number inside > Kim changes the first digit into=9 > Kim sends it a second time',
  '1458 Find a place for the key':
    'In a vault that never hands it out > A million small keys, one per customer',
  '1459 Take it back': 'Public for=12 > Make the key worthless',
  '1460 Thin out the strangers':
    'Padding a number: Yourself > Colored text: Yourself > Date picker: Yourself > Charts: Yourself > New versions only when you say so',
  '1461 Guard the factory':
    'A second person reads each change > Seal the finished file, and check the seal > Build it twice, on different machines',
  '1462 Choose ten out of 400':
    'How bad does it sound? > Is anyone using it for attacks already? > Can it be reached from the internet?',
  '1463 Put the evening in order':
    'Earlier: Make a second key*4 > Earlier: Cancel the leaked key*3 > Earlier: Remove what the thief*2',
  '1464 Three partners, one limit': 'A bucket of tokens > Allowed in 30 seconds=60 > The bucket holds=5',
  '1465 Watch over the gate': 'Never been here before > Ask for an account with a phone number',
  '1466 Make the alarm believable': 'Only look at new devices > A second, different check on each alarm',
  '1467 Server 3, 3:20 am':
    'Pull the network cable > Copy the memory and the disk > Save the logs somewhere else > Change all passwords and keys > Build a new server from scratch',
  '1468 Make it not worth stealing':
    'Full name > Date of birth > ZIP code > Gender > Card number > Kept for=12',
  '1469 Set the price': 'For each gap, you pay=1000 > You reply within=5 > Everywhere we have a door',
  '1470 Prepare for Saturday':
    'Who may decide on a weekend? > Logs in a place the thief can’t reach > Alarm for > Practice pulling the cable',
  '1471 What does your robot see?': 'Can it buy a ticket? > Good visits',
  '1472 Close last year’s holes':
    'A spare disk that takes over > Renew it automatically > Move it while it’s running',
  '1473 Repair the chain':
    'Second web server > Second database > Second payment partner > Send the mail later > Put the spares in another building',
  '1474 Spend your 43 minutes': '2 > 10 min',
  '1475 Let Dev sleep': '6 hours > 6 times too fast > And only if',
  '1476 Three who can’t have the same': 'Your target=3 > A blog about theater > Your target=2',
  '1477 Sign the contract': '99.9% > 25% of the month',
  '1478 Spend 20 weeks': '99.9% · 4 weeks > 99.9% · 6 weeks > 99% · 0 weeks',
  '1479 Hang up four curves':
    'Processor of server 2 > Room temperature > Accounts so far > Lines of code > Requests a second > Share of errors > How long the slowest wait > How full the tightest spot is',
  '1480 Write a line for 3 am':
    'Each step, even if all is well > When > Which order > Which customer, as a number > What went wrong, exactly > How long it took',
  '1481 Shorten a purchase':
    'Ask for all seats at once > Keep the show in the cache > Send the mail afterward',
  '1482 Pay for labels': '1: country > 2: country > 2: Went well or not',
  '1483 Make the peak disappear': 'One point stands for=2 > The longest',
  '1484 Clean up the alarms':
    'Processor above 80 percent > Disk above 70 percent > A server has restarted > The certificate runs out in 60 days',
  '1485 Look from somewhere else':
    'Look from the office > Send the partner > Next trouble > Ask robots > Next trouble > Send the partner > Next trouble > Look from the office > Ask robots',
  '1486 Find the Tuesday change': 'Page > Orders so far > Undo: “My orders”',
  '1487 When do you hang up?': 'Give up after=5 > Tonight, the partner',
  '1488 Let the herd come back slowly':
    'The app tries=1 > The payment code tries=1 > Wait longer each time > Add a random wait > At most one retry',
  '1489 Tune the fuse': 'Put in a fuse > It blows after=4 > Then it rests for=5',
  '1490 Build the walls': 'Build walls > Buying=30 > Searching=16 > “You may also like”=6 > Reports=4',
  '1491 Three times too many': 'Full means buyers first > The line may hold=100',
  '1492 Five nights, five broken things':
    'Leave it out > Free seats > Leave it out > Price > Show the last known > Pictures > Show the last known > Reviews > Show the last known',
  '1493 Cut the power halfway':
    'Save the order with a note > The mail service remembers > After sending, before',
  '1494 Save Friday evening':
    'Give up after 3 seconds > A room of its own > Hold the seat > A number for each payment',
  '1495 Sixty changes, three mistakes': 'Changes in one release=0',
  '1496 Watch the bird': 'It goes first to=1 > Then wait for=25 > Compare it with > Version 214',
  '1497 Turn the sign': 'Build a second set > Warm up > Step=4',
  '1498 Who gets to see it?':
    'Main switch > Our own team > Volunteers > Not on old phones > Everyone else=10',
  '1499 Rename a column, live':
    'Add the new column > Write into both > Copy the old rows > Read from the new > Stop writing > Remove the old',
  '1500 Five releases, five mistakes': 'Teach the old version > Send the first 100 > Only hide',
  '1501 Five slips are waiting':
    'A program checks the form > A program checks the sense > A second person > One server first',
  '1502 Your Friday, your buttons':
    'On Monday at 10 > A fix: some people > Now, to one percent > Remove an old column > On Monday at 10 > A fix: strangers > Now, to one percent > One click takes you back',
  '1503 Any one of them may burn': 'Buildings=3 > Servers in each=6 > In three, and two > Building B',
  '1504 Three kinds of data, three nets': 'Every change goes',
  '1505 Rehearse it until it works':
    'Try to bring > Ring if > Try to bring > Keep the key > Try to bring > Keep the latest > Note the version > Try to bring > Count the rows > Try to bring',
  '1506 Pull five plugs':
    '1 percent > At 2 in > Stop on its own > Pull it > Empty the cache > Pull it > Slow down > Pull it > Turn off the main > Pull it > Turn off sugg > Pull it',
  '1507 Calm down the call': 'One leads > One talks > One writes',
  '1508 A hundred tired evenings': 'Give Lou > Make the real > Have people type',
  '1509 Keep the doors open':
    'A waiting room > The start page > Four tickets > Three buildings > Practice > A number for',
  // Web Applications
  '1510 Grow a tree of your own': 'Your text=<ul><li>Soup<li>Bread<li>Pie',
  '1511 Win without shouting': 'Your rule wants green. Whom does it speak to?=.page .card .join',
  '1512 Make room without losing a card':
    'Padding inside=16 > Gap between them=12 > the whole box > 50% minus half the gap',
  '1513 Settle the negotiation': 'More: grow: Search > Fewer: shrink: Join > Width of the row=240',
  '1514 Three screens at the same time': 'A card needs at least=170 > auto-fill: keep them',
  '1515 Fly a flag across a full page': 'transform > Things on the page=2000',
  '1516 Sort the questions': 'All questions first',
  '1517 Repair the invitation':
    'box-sizing: border-box > The button > .card .join > The guests > flex-wrap: wrap > The flag > Animate transform',
  '1518 Say it backward': 'Say A=later > Say B=soon > Say C=promise > Say D=now > Step*9',
  '1519 Throw the pie away, quietly': 'unless a button was hit > Press: Trash',
  '1520 Six hundred photos and one click': 'Work in one go=4',
  '1521 Mina looks for tomato soup': 'after a pause > Length of the pause=300',
  '1522 Teach a box to be a button': 'a real <button> > disabled, while',
  '1523 Six orders at the door':
    'Email has an @: Server > 1 to 8 seats: Server > A seat is still free: Server',
  '1524 Five mishaps, 600 words':
    'On this device > On the server > after each pause > Delete it after sending',
  '1525 Send in the six guests':
    'After the first press > Each field says > Real labels > After a mistake, jump > Keep a draft > Empty the form > No pasting > All six',
  '1526 An evening with three numbers':
    'Always work out: Guests > Always work out: Seats free > Always work out: Slices > A whole evening',
  '1527 Four seats, no soup twice':
    'The data={"day":"Saturday","seats":4,"guests":[{"name":"Noor","brings":"soup"},{"name":"Ben","brings":"bread"},{"name":"Mina","brings":"salad"},{"name":"Theo","brings":"pie"}]}',
  '1528 Ada joins at the top': 'the guest > Ada joins at the top',
  '1529 Find a home for five things':
    'Filter: vegetarian: Address > Dark colors: Device > The guest list: Server > A half-written note: Device',
  '1530 Mina presses Back':
    'Typing in the filter leaves behind/swap the address > Enlarging the photo leaves behind/new page > Back*3',
  '1531 Paint a tablecloth, then change your mind':
    'copy only the row > Row 1, square 1 > Row 1, square 2 > Row 2, square 3 > Row 3, square 4 > Undo*2',
  '1532 Drive the page into nonsense':
    'one word > Search > It fails > Search > The answer comes > Search',
  '1533 Five phones, five stories':
    'Work out the number > Each row gets > The filter goes > Take a new list > One word for',
  '1534 Three apps read the same answer': 'Add “names” > Add “day”',
  '1535 Set the table for ten dishes':
    'Address of a small photo > Name of the cook > The whole recipe > All comments > everything in one request',
  '1536 Read on while somebody writes':
    'go on after the last one > Read the first page > Somebody writes > Next page > Somebody writes > Next page',
  '1537 Who has the last word?': 'cancel the old question',
  '1538 Give Mina’s pie a heart':
    'shows it at once and can take it back > The server takes=100 > Give a heart > wait 300 > The server says no > Take the heart back > wait 300',
  '1539 Look at the list eleven times':
    'Counts as fresh for=2 > show the old list > Ask again after my own change',
  '1540 Three onions and a cup of cream':
    'put both together > More onions > Add cream > Noor: save > Ben: save',
  '1541 Eight o’clock, five phones':
    'Without a signal, keep > Give each action a number > The server tells all > After a gap > Step*8',
  '1542 A letter, a phone call and a next guest': 'A sign-in lasts=2 > Every key counts',
  '1543 Who may order a pie?': 'only when I go there myself > A plain link can place',
  '1544 Pack it for the right place':
    'In the text=angle > In a label=quotes > As a link=address > In a program=json',
  '1545 A map moves in': 'in a locked frame > The locked frame may run programs',
  '1546 Open the drawers':
    'Leave it on the server: The button “Delete > Leave it on the server: The price > Network > Leave it on the server: The phone > Leave it on the server: The key > Storage > Leave it on the server: The role',
  '1547 Five people at the till':
    'the bank sends a message > Check the seal > One ticket per payment > Next customer*5',
  '1548 Knock, before somebody else does':
    'Address > Comments > Order > Map > Menu > The server believes > Comments are put > /dinners/8 shows > The map runs',
  '1549 Four pages, four kitchens':
    'Pumpkin soup, the recipe=static > Who’s bringing what on Saturday=server > My dinners=mixed',
  '1550 Feel the three numbers':
    'Size of the photo=350 > Fetch the photo > Keep the space > Show the heart first > ♥ > wait 700',
  '1551 Unpack the suitcase':
    'Map > load it when > Photo editor > load it when > Emoji picker > use what > Calendar dates > use what > Snow for > leave it out',
  '1552 Cancel, not forty pies':
    'Photo of the soup, after 0.9 s/has space > A notice: “Two seats left”, after 2.0 s/lies at the bottom',
  '1553 Ten thousand real rows':
    '10,000 > only what can be seen > Rows in reserve, above and below=12 > Jump to the end > wait 300',
  '1554 Kim’s tab, Monday to Friday':
    'Old files stay on the server for=1 > The server understands older forms=3 > with the next change',
  '1555 Three keys, no mouse':
    'When the window opens > Esc closes > Afterward, the focus > Tab*2 > Enter > Esc > Tab > Enter > Tab > Enter*2 > Tab > Enter',
  '1556 Seven o’clock, sixty minutes':
    'The first screen comes > Load the map only > Small photos > Give each entry > Count the dishes > Ask again when',
  // Cloud Computing
  '1557 Buy some, rent the rest': 'Machines you buy=5',
  '1558 Ten guests, three hosts':
    'A into host 1 > B into host 2 > C into host 2 > D into host 2 > E into host 1 > F into host 1 > G into host 3 > H into host 3 > I into host 3 > J into host 3',
  '1559 Three programs, one budget':
    'Thinker > 2 cores > Print pictures > Thinker > 16 cores > Order database > Elephant > 8 cores',
  '1560 Three hours of work on a small machine': 'Start at=16',
  '1561 Get dressed before you wake up':
    'Updates of the system > Language and libraries > Your program > Build a new image every=7',
  '1562 Three things, three disks':
    'Photos of the customers, 200 GB/File storage > Database with the orders, 20 GB/Disk on the network > Keep the network disk when the machine is deleted > Delete the machine',
  '1563 A year with seven surprises': 'Functions > Your program > Who may do what > Your data',
  '1564 Move while people are ordering':
    'Shorten the memory of the address > Copy all new orders*2 > Close the shop > Copy all new orders > Turn the sign > Open the shop > Switch off the closet',
  '1565 Turn off a light':
    '3 houses > The houses, with their machines. Turn off a light and see where the visitors go./Light off',
  '1566 Put your finger on the map': 'Your machines are in/Stockholm',
  '1567 Find what’s only in house A': 'Machines > Database > Photos > Address > house A',
  '1568 A copy in another city': 'A small copy that runs > The move has been practiced',
  '1569 A hundred visitors at a dark door':
    'The old address may be remembered for/1 min > Somebody checks the shop every/10 s > More: Failed checks it takes*2',
  '1570 Follow one order': 'Backup, now in > Error messages > Statistics > Help at night',
  '1571 Count what crosses the street': 'The page asks the cart > Answers are packed',
  '1572 Twenty outages and one rule': 'Wait this long, then move=45',
  '1573 Change four kilobytes': 'Database',
  '1574 Search by the first letters': 'City first > Show me all names that begin with=vienna/',
  '1575 Break some disks':
    'Cut the photo into=5 > Computed spare pieces=4 > Three houses with disks. Press a disk to break it, or turn off a house./Light off > Disk 2, fine',
  '1576 Send a movie from a train': 'One piece=4 > More: Pieces at the same time*4',
  '1577 Sign it, wait, cheat':
    'Open the link > Time now=30 > Open the link > The link~until=10~until=60 > Open the link',
  '1578 A program runs wild':
    'Keep old versions > A program runs wild > Take the top off owl.jpg > Take the top off eva.jpg > Take the top off cover.pdf > Take the top off price.txt',
  '1579 When may a photo move?': 'Into the back room=2 > Into the cellar=12',
  '1580 Build the path, then play a year':
    'The way in > Big files > The shelf > Old versions > Growing old > Showing them > Play a year',
  '1581 Change the order of the recipe':
    'Move up: COPY list-of-libraries > Move up: RUN install libraries > Start from the slim > Leave the compiler behind',
  '1582 Fill the host, then break out':
    'Micro-VMs > Programs that want in=120 > One program breaks through',
  '1583 Break it, and watch':
    'Three machines with boxes. Press a box to stop it./Pull the plug > Stop box 2 > Stop box 3 > Somebody keeps comparing',
  '1584 Fit twelve boxes in':
    'Reserve memory=650 > Stop it above=900 > Reserve cores=6 > Slow it down above=20 > Fewer: Machines, 8 GB and 4 cores each',
  '1585 Four minutes in the life of a box':
    '“Are you ready?” > does the program answer? > Leave it alone after a start for=40',
  '1586 Replace eight boxes':
    'Fewer: Fewer than eight, for a while*2 > Step*12 > crashes at the start > Step*4',
  '1587 Take the sick one out': 'The label on box 3=app=sick,version=1 > Keep five of version 1',
  '1588 Repair five boxes':
    'image=owlbook/shop:41 > Open mail > setting DATABASE=orders-db > Open prints > memory limit in MB=800 > Open report > reserved cores=2 > Open cart > port to ask=8080',
  '1589 Drop in a photo and count the helpers': 'a second bucket > Drop in 12 > Let them work',
  '1590 Turn the memory up': 'Memory=6',
  '1591 Three thousand orders at 8 pm': 'Let the orders wait > Ten helpers share one connection',
  '1592 Who has the letter?': 'The letter is hidden for=60 > The first helper crashes',
  '1593 Two broken letters among thirty': 'After some tries > Say exactly which letters',
  '1594 Three listeners, three rules':
    'Printer=kind=order.paid > Customs papers=kind=order.paid and country!=at > Thank-you card=kind=order.paid and total>200',
  '1595 Four steps and three bad days':
    'More: Tries for each step*2 > Give it back > Pay it back > Write down each finished step',
  '1596 Build the way of an order': 'In between > Make the pages > Can’t be read > Print',
  '1597 Somebody copies it at 10:20':
    'a badge that expires > A badge is valid for=2 > Fetch the next badge > It only opens the photos',
  '1598 Three rules for six requests':
    'Rule 1=allow read photos/* > Rule 2=allow read,write pages/* > Rule 3=deny * photos/private/*',
  '1599 Take away what nobody uses': '365 days > Take away what wasn’t used > Let a year go by',
  '1600 Three visitors, one guest': 'Countwell > Only with the number > At Countwell: the program',
  '1601 One picture for everybody': 'A front door that hands out > Main lock for the whole account',
  '1602 Spread six things over four accounts':
    'Playground > Test data > Diaries*2 > Backups*3 > the playground’s key leaks',
  '1603 Change the lock at noon':
    'Add a second one > Give Shop the new > Give Printer the new > Give Mail the new > Who still uses the old one? > Give Night report the new > Delete the old one',
  '1604 Close seven ways in':
    'Give the nightly backup > Main login > Open session > Key from two years > Newsletter tool > Second factor > Guest at the print shop',
  '1605 Find the line that grew': 'Diaries > Covers > Virginia',
  '1606 Four streams, four prices':
    'Send pictures that fit > Let the front door > Put the shop into the same house',
  '1607 Draw the line': 'Promise this many machines=4',
  '1608 Print posters overnight': 'a cheap one > Save the work=2',
  '1609 Turn the lights off, but not on Theo':
    'Lights on at=8 > Lights off at=18 > On weekends, too > A bell: whoever comes',
  '1610 A bell for thirty machines':
    'when a day is unusual > Unusual means this much above the average=100 > Each machine carries the name',
  '1611 Six thousand, please':
    'Take smaller machines > Promise them for a year > Lights off in the playground > Old photos onto cold > Send smaller pictures > Keep diaries for 30 days',
  '1612 Four settings, three surprises':
    'Into the recipe: Machine size > Back to the recipe: Door 22 > Back to the recipe: Backups',
  '1613 Read the plan, then sign it': 'a larger machine > a machine for printing > Carry it out',
  '1614 Seven things, and which goes first?':
    'Network > Role > Bucket > Next round > Firewall > Next round > Database > Next round > Shop > Next round > Front door',
  '1615 Two cooks, one notebook':
    'Only one person at a time > Ida reads > Theo reads > Ida writes > Theo reads > Theo writes',
  '1616 Rehearse in the same play':
    'small, $30 > How many=1 > Spread over two houses > Rehearsal > small, $30 > How many=3 > Live > How many=5',
  '1617 Four machines become twins':
    'The font for covers > A newer Python > The job at 3 am > Replace all four',
  '1618 Prepare for a bad Thursday':
    'Network and firewall > Shop machines > Names and certificates > Passwords and keys > Roles and rights > in another one > Rehearsals=2',
  '1619 The main database goes dark':
    'an understudy next door > They switch over by themselves > 5 seconds > The shop dials again',
  '1620 Newsletter at six': 'in one shared pantry > At most this many=9',
  '1621 Six terabytes for one number':
    'column by column > A separate folder for each month > date, city and price',
  '1622 What do you write on the drawers?': 'the customer > Inside the drawer',
  '1623 Eight times as many visitors':
    'Visitors on sale day=8 > More: machines > More: helpers at once > More: emails a day > Ask this long before the sale=7 > Four boxes share',
  '1624 An afternoon without a control room': 'three > by a switch at the door',
  '1625 Where do ten years belong?':
    'This year: Columns > Years 2 and 3: Main database > Years 2 and 3: Drawers > Years 2 and 3: Columns > Years 4 to 10: Main database > Years 4 to 10: Columns',
  '1626 Five programs in a basement':
    'Fax program=off > Payroll=buy > Card shop=swap > Customer database=swap > Paper cutter=stay',
  '1627 Truck against line': 'by truck, and the rest by line > Boxes with 80 TB each=3',
  '1628 A database in the basement': 'Questions for each page=8 > A second tunnel > Send an excavator',
  '1629 How tightly are you tied?':
    'Boxes: the ordinary > Orders database: the ordinary > Letters: with an adapter > Logins: with an adapter',
  '1630 The knife can’t wait':
    'Stop the knife if there’s a hand: camera > Find crooked pages: box > Only send pictures > Unplug the internet',
  '1631 Find a clean hour': 'Start at=17 > Leave out covers',
  '1632 The best week of the year':
    'a shop that joins in > Machines in Frankfurt=14 > Machines in Virginia=14 > Turn off Frankfurt',
  // Docker and Kubernetes
  '1633 Three boxes from one image':
    'docker run -d --name web > docker run -d -p 8081 > Command=docker run -d -p 8082:3000 bees/hives:1 > Run > docker rm -f $(docker ps -aq)',
  '1634 What does each line cost?':
    'Dockerfile~COPY . .~COPY package.json . > Dockerfile~install~install\nCOPY . . > Build > Change server.js > Build',
  '1635 What’s taking up the space?': 'Alpine > Build in one box, run in another',
  '1636 Look through the sheets':
    'The next box gets a volume for its notes > Throw the box away > Save a note*2 > Throw the box away',
  '1637 Plug them together': 'api:3000 > Door of db > api on back > db on back > db on front',
  '1638 The first 14 seconds':
    'Ask db whether it’s ready > Let api wait until it is > docker compose up -d > wait 6000',
  '1639 Who reads which note?': 'Step*14 > Scheduler > More: Pods you wish for > Step*3',
  '1640 Follow one call':
    'app: web > 3000 > Open the page*3 > Replace all pods > wait 2500 > Open the page*3',
  '1641 One image, two rooms':
    'as a folder > Unit for live/lb > Wait a minute > Wait a minute > Wait a minute',
  '1642 Eight pods, four machines': '0.5 CPU > video may > Spread web > Step*8',
  '1643 Three evenings on film':
    'More: Copies > Ask each > Always keep > Roll the film > wait 4000 > A broken version > Roll the film > wait 4000 > New Linux > Roll the film > wait 4000',
  '1644 Four patients':
    'File~web:11~web:1 > Apply > api > File~DB_HOTS~DB_HOST > Apply > db > File~64Gi~64Mi > Apply > scale > File~8080~3000 > Apply > wait 6000',
  '1645 Whose disk is it?':
    'StatefulSet > Write into db-1*2 > Throw away db-1 > wait 3500 > Fewer: Copies of db*1 > wait 3500 > Fewer: Copies of db > wait 3500 > More: Copies of db > wait 3500',
  '1646 One night, minute by minute': 'Forbid > The controllers are away',
  '1647 Draw the rush yourself': 'The paper writes > 5 s > Add pods above=50',
  '1648 Close the holes':
    'the room > Close all holes > get deployments > patch deployments > list pods > get pods log',
  // Cloud-Native Architecture
  '1651 Follow one bad day': 'Keeps baskets outside > Runs as three copies > Starts in ten seconds',
  '1652 The station on Fridays': 'per team, whenever something is done > Teams=6',
  '1653 One big rose for everybody':
    'Title: Florist > Title: Courier > Price: Florist > Price: Courier > Stem length: Shop > Stem length: Courier > Days in water: Shop > Days in water: Courier > Weight: Shop > Weight: Florist > Has to stand: Shop > Has to stand: Florist',
  '1654 Pull the lines apart': 'Cards*2 > Search > Payment > Refund*2 > Stock*2 > Calendar',
  '1655 Move the prices away': 'another house > for all of them in one question',
  '1656 Which shortcut hurts most?':
    'Basket → Stock > Delivery → Stock > Payment → Stock > Basket → Payment',
  '1657 Six paths, one after the other':
    '/photos: 100% > /search: 100% > /prices: 5% > Repair prices > /prices: 100% > /basket: 100% > /orders: 5% > Repair orders > /orders: 100% > /login: 100%',
  '1658 Eleven jobs, up to five programs':
    'Photos*3 > Prices > Payment > Invoices > Stock*2 > Calendar*2 > Routes*2 > Tracking*2',
  '1659 Three readers, one answer':
    'The app skips fields > Add a field > Send millimeters as well > Take out the grower > Ask for less',
  '1660 Every byte has a job': '1 to 6 > number 3 on a list > a new number',
  '1661 More copies, same queue': 'Copies of Prices=6 > to all copies in turn',
  '1662 Keep the list fresh': 'A copy says “I’m here” every=5 > Callers look at the list every=10',
  '1663 Choose the question': 'Can you answer a small order yourself? > Sent away after=3',
  '1664 Move the chores out': 'in one assistant per machine > Plus two that can read',
  '1665 When the customer has left':
    'Stock needs=2180 > Each call says how much time is left > Florists have a plan B',
  '1666 Set the table for 4,000 people':
    'all at once > “Quick” means within=175 > Delivery day/if it’s quick > For you/load it later > Reviews/if it’s quick > Points/if it’s quick',
  '1667 Ask, or just tell?': 'Mail > Courier > Points > Statistics > Points is down today',
  '1668 Pack the envelope': 'Flowers > Total > Customer number',
  '1669 Read the diary again':
    'Repair the counting > Set the sum to zero > Statistics/Back to page 1 > Statistics/Read to the end',
  '1670 Sort the mail': 'one per order number',
  '1671 The fourth step fails': 'a conductor > Step*7',
  '1672 Pull the plug':
    'Write down each finished step > Put a number on each request > Go on*3 > Pull the plug > Turn the power back on > Go on*10',
  '1673 Eighteen of two thousand':
    'three times > put it into a side box > Ring a bell > Note the news together > Compare the lists each night',
  '1674 Three small changes':
    'Change the column price > Change the column stems > Change the column place > Shop > Invoices > Statistics > Florists',
  '1675 Four facts for one page':
    'Name and photo/copy every hour > Price/copy, and listen > Bouquets left/copy, and listen > Prices is down',
  '1676 Who gets a notebook?': 'My orders > What do I bind today? > Show the new order right away',
  '1677 Find the typo': 'Write a correction=108 > every 10 pages',
  '1678 Copy a moving target': 'the same, with marks > Step*10',
  '1679 Eleven places, one address':
    'Florists > Courier > Points > Search > Mail service > One key per customer > Search all shared drives > after 14 days > Days since=14',
  '1680 Forty roses, three hundred clicks': 'it’s held for a while > Keep a waiting list > Held for=6',
  '1681 Turn out the pockets':
    'Ana’s basket > Who’s logged in > A photo for the card > Remind Ben > Send copy A home > Send copy B home',
  '1682 The relaxed helper': 'when the line gets long > One helper for every=20 > Before sending=3',
  '1683 Ten guests at once': 'Chairs kept warm=6 > whoever only keeps a chair warm',
  '1684 Bouquets on the floor':
    'Box full? The shop waits > Box full? Binding waits > Box full? Wrapping waits > A second person > Step*20',
  '1685 Feel your way': 'the program feels its way > Try this many more=3',
  '1686 Clear the jam': 'From minute 12, let in=60 > For how long?=2',
  '1687 Deal the copies': 'a hand of cards > If one copy doesn’t answer > Customer 10',
  '1688 Ten minutes to midnight':
    'Room in the line=600 > Orders first > Be gentle with the fourth copy > Call more copies',
  '1689 The caretaker oversleeps':
    'goes and looks > The caretaker is asleep > One more on the list for Vienna*2 > Crash one > The caretaker is asleep > Step*3',
  '1690 Five answers':
    'medium > Customers can reach it > It needs a database > The platform team improves the form',
  '1691 Eight at the gate':
    'No “latest” > Nobody runs as root > Everybody says how much memory > At least two copies > Exception > don’t let it in',
  '1692 Build a street':
    'More: Clusters for customers*2 > all services, for a few cities > One more, only for tests > Light off',
  '1693 Five at the door':
    'Does it come from our network? > Does it say > Is the passport from our office? > Is it still valid? > Is the name in it',
  '1694 Follow the note':
    'in the test shop, with a note > Shop/hands it on > Basket/hands it on > Orders/hands it on',
  '1695 Your first quarter':
    'First, watch five teams > One form for a new service > A database in five minutes > A shop of your own > Guardrails > Instructions > Build it',
  '1696 One order, eleven services': 'Basket > Stock > Fraud check',
  '1697 240 orders, nine strange ones':
    'at the end > Also: everything with an error > Also: everything over 2 seconds > Wait for the end=9',
  '1698 The understudy':
    'Copies of orders=50 > The new one may not > Let an hour*3 > Three roses at $4.99, 10% off/Repair the new one > A coupon and points together/Repair the new one > A free card, bought alone/The old one was wrong > Let an hour*5',
  '1699 In which order?':
    'Test App 1 × Stock 2 > Send Stock 2 > Send Shop 2 > Test App 2 × Stock 2 > Send App 2 > Test Shop 2 × Stock 3 > Test App 2 × Stock 3 > Send Stock 3',
  '1700 $21,000, please':
    'Shop=75 > Search=50 > Photo cards=115 > Stock=35 > Payment=25 > Trial from last spring=0',
  '1701 Three companies, seven tools':
    'Tests and releases > Somebody else runs > Posy today > Tests and releases > Somebody else runs > Many services > A cluster > A log > Following > A platform team',
  '1702 The biggest day of the year':
    'Call the copies > A short line > Tell the courier > A notebook > A rehearsal > No changes on Sunday > Open the shop',
  '1649 The robot and the night shift':
    'Commit a new version > Wait three minutes > It repairs > At night > Wait three minutes > Take back > Wait three minutes',
  '1650 Twelve minutes of a Saturday':
    'More: Copies*2 > Add pods > Ask each > The door > Let Saturday begin > wait 7500',
  '1703 Speak Lantern’s language':
    'Add set count > More: start at*4 > Add flash > More: beats > Add dark > Add count − 1 > Add go back if … > More: to line',
  '1704 When is it worth translating?': 'Runs per night=4',
  '1705 Walk from desk to desk':
    'Follow line=1 > 6 Machine > Follow line=0 > Minnow code~let pause~let spare = 3 * 3\nlet pause',
  '1706 Would anybody notice?':
    'Minnow code~while~if > Minnow code~total + 2\n  turns = turns - 1~turns * 2',
  '1707 Draw the lines yourself':
    'More: Languages*3 > More: Machines*3 > Everybody meets at one shared draft',
  '1708 Climb the ladder': 'Translate > Translate > Version 2 > Translate > Translate',
  '1709 Take a wheel out': 'Forget which signs are stronger > Step*5',
  '1710 Cut it yourself': 'Line/a< > Let a program cut',
  '1711 Build a pattern':
    'Numbers with or without a point > Pattern=\\d > Add once or more > Add ( > Add point > Add digit > Add once or more > Add ) > Add maybe',
  '1712 Repair the map': 'point: ok to stop here > From point with a digit*4',
  '1713 Switch on every light': '(a|aa)*b > Text=aaaaaaaaaaaaaa',
  '1714 Name the crowds': 'Pattern=(a|b)*a(a|b)(a|b) > Step*16',
  '1715 Merge what’s the same': 'Circle A > Circle C > Circle B > Circle D > Circle E > Circle F',
  '1716 Who gets the next letters?': 'Whoever can take the longest piece gets it > Move up: the word if',
  '1717 Push lines around': 'Line 5=0 > Line 5=6',
  '1718 Grow a signal':
    '( signal ) signal > ( signal ) signal > ( signal ) signal > flash signal > flash*5',
  '1719 Let a sentence grow': 'Sentence=(2 + 3) * 4 > Step*11 > the rightmost > Step*11',
  '1720 Leaf through the trees': 'Sentence=1 - 2 - 3 - 4 - 5',
  '1721 Set the strengths': 'More: Strength of +*2',
  '1722 Hang up the else': 'only around the inner if',
  '1723 Get the map lost': 'Brackets=(((())))',
  '1724 Write the rules':
    'Rules=program → lines\nlines → line | line lines\nline → name = value | name ( value ) | repeat number { lines }\nvalue → value + one | one\none → name | number',
  '1725 Watch the functions wait': 'Sentence=((2)) > Step=40',
  '1726 Peek as little as you can':
    'Name a value: starts with “let” > Do something: starts with “do” > Name a value: starts with “let” > Do something: starts with “do” > Read the shared beginning first, then decide',
  '1727 Fill the two lists': 'Rules~part → number~part → - part | number > Step*9',
  '1728 Follow the table': 'Sentence=2 + ( 3 ) ) > Step*20',
  '1729 Break both circles':
    'Rules=line → value + line | value\nvalue → one tail | one\ntail → [ number ] tail | [ number ]\none → number | name',
  '1730 Pull a new sign into place': 'Pull to its right=0',
  '1731 Try less often':
    'Rules~number | name | name ( sum )~number | name ( sum ) | name > Sentence=(((((2))))) > Write down every result, and look it up next time',
  '1732 Build a tree by hand':
    'Take the next word > number becomes part > part becomes sum > Take the next word*2 > number becomes part > sum + part becomes sum > One step back > Take the next word*2 > part * number becomes part > sum + part becomes sum',
  '1733 Move the dot': 'sum > + > part > * > number > One step back*5 > number > One step back > part',
  '1734 Draw the whole map': 'Rules=sum → sum + part | part\npart → number | ( sum ) > Step*12',
  '1735 Follow both grids': 'Sentence=2 + ( 3 + ( 4 + 5 ) ) > Step*40',
  '1736 Settle the argument':
    'Sums without levels with LR(1): 4 clashes > Strength of +=1 > Strength of *=2',
  '1737 Find them all':
    'Pretend that a missing word is there > Complain only once per line > go on with the next line',
  '1738 Change as little as you can':
    'Minnow code~flash(9)~flash(8) > Minnow code~flash(8)~flash(9) > Minnow code~  }\n}~  }\n',
  '1739 Bring both trees together':
    'Drop the brackets > Skip parts with a single child > Move the sign up',
  '1740 Calculate it with as few cups as you can':
    '4, part 8 > 5, part 9 > *, part 7 > 3, part 6 > +, part 5 > 2, part 4 > *, part 3 > 1, part 2 > +, part 1 > Parent first > Parent in the middle > Parent last',
  '1741 Make all three agree': 'Minnow code~signal() {~signal(fog) { > Minnow code~signal()~signal(fog)',
  '1742 Search four drawers deep':
    'Minnow code~flash(fog + extra)~repeat extra {\n      flash(fog)\n    } > Step*40',
  '1743 Read it only once': 'Move beam up*4 > Move signal up*3 > Move night down*2 > Announce pong',
  '1744 Fill three backpacks':
    'Next round*3 > a copy of its value > Next round*3 > the variable itself > a new one in each round > Next round*3',
  '1745 Tune the hint':
    'Slips that are allowed=3 > Two swapped letters are one slip > Longer words may have more',
  '1746 Rename it by hand':
    'fog in line 2, number 1 > fog in line 3, number 2 > fog in line 11, number 1 > New name for fog=gap',
  '1747 Send it to sea': 'Nights at sea=10 > Minnow code~7~70',
  '1748 Build something true': 'Your value=fog < size(gaps) && windy && boat == "Ada" > Step*12',
  '1749 Collect the clues':
    'Minnow code~a, b, c~a, b > Minnow code~if a~if b > Minnow code~b + 1~a == "ok" > Minnow code~size(c)~b > Step*8',
  '1750 Solve it like a puzzle':
    'equation 1 > equation 1 > equation 1 > equation 1 > A function that gets itself > equation 1',
  '1751 Copies or boxes?': 'text > bool > real > text > list',
  '1752 Who fits where?':
    'a job that takes one > wants dog, has animal > a list you can also add to > Allow it, like arrays in Java > wants animal, has dog',
  '1753 A silent radio':
    'Minnow code~flash(boat)~if boat != nothing {\n  flash(boat)\n} else {\n  flash(1)\n}',
  '1754 Six rules, ten programs':
    'the same kind twice > two of the same kind > only a bool > number and types > keeps its type > on every way through',
  '1755 One sign, one line': 'Your value=(fog + gap) * (turns - 1) - (boats - gap) * (fog + 1) > Step*9',
  '1756 Follow the arrows':
    'Minnow code~  flash(turns)~  if turns == 2 {\n    flash(2)\n  } else {\n    flash(1)\n  } > Step*60',
  '1757 Cut it into blocks':
    'Cut above line 2 > Cut above line 4 > Cut above line 8 > Fog or not > Cut above line 4 > Cut above line 6 > Cut above line 7',
  '1758 Lock one door': 'Close B1 > Secret passage > Close B2',
  '1759 Which fog do you mean?':
    'line 3 > Minnow code~fog * 3~fog + fog\nfog = fog - 1\nfog = fog * 2 > Minnow code~let fog = 2~let fog = 2\nif fog == 2 {\n  fog = 9\n}',
  '1760 Where do they meet?': 'Write fog in B3 > Step*3 > Take back fog in B3 > Write fog in B6',
  '1761 Two machines, one calculation':
    'Your value=fog + (gap + (turns + boats)) > Step*8 > Your value=fog + gap + turns + boats',
  '1762 Map first, program second':
    'Minnow code~flash(fog)~if fog == 4 {\n  flash(1)\n}\nflash(2) > Two ways, one road > Minnow code~}~} else {\n  dark(1)\n} > Round and round > Minnow code~if fog == 4~while fog == 4 > Minnow code~ else {\n  dark(1)\n}~',
  '1763 Read it backward':
    'Minnow code~let spare = fog * 8\nlet light = fog + gap\nflash(light)\ndark(gap)~let light = fog + gap\nflash(light)\nlet rest = 4\ndark(rest) > Step*12',
  '1764 Where does it come from?':
    'Minnow code~  light = 9~  light = 9\n} else {\n  light = 2\n}\nif fog == 6 {\n  light = 4 > Line 11',
  '1765 Ask around until it’s calm':
    'Visit B3 > Visit B2 > Visit B6 > Visit B1 > Visit B5 > Visit B3 > Visit B2 > Visit B4',
  '1766 May it be used again?': 'Change B2',
  '1767 Only plus, minus and zero':
    'All we know about fog/nothing at all > Your value=fog - fog > Your value=fog * 0',
  '1768 Who points where?':
    'q points to/box A > Step*4 > q points to/box C > r points to/box C > Step*4',
  '1769 Collect warnings':
    'Minnow code~dark(gap)~let spare = 5\nfog = fog\nif 1 == 2 {\n  flash(gap)\n}\ndark(fog + 1)',
  '1770 Do the math before the lamp does':
    'Calculate t1 > Calculate night > Calculate t2 > Calculate if > Calculate light',
  '1771 Pull out one line': 'Minnow code~flash(deep)~let wide = deep * 2\nflash(wide + 1) > flash(t1)',
  '1772 Every value gets a number':
    'a + b is the same as b + a > Minnow code~fog = 5~let more = near * far\nfog = 5 > Step*13',
  '1773 What can wait outside?': 'Move let far > Move let part > Rounds=0 > gap=0',
  '1774 Four beats or fewer':
    'shift by 1 > add x > We need x times/5 > shift by 2 > add x > We need x times/7 > shift by 3 > take x away > We need x times/10 > shift by 2 > add x > shift by 1',
  '1775 Who gets a guest?': 'Line 9 > Line 12 > Line 13',
  '1776 Five desks, five visits': 'Calculate > Throw away > Carry out > Cheaper > Share',
  '1777 Prove Odo wrong':
    'Idea 2 > fog=-7 > Idea 4 > fog=7 > Idea 5 > The largest fog > Idea 7 > Let a robot try',
  '1778 Eight by eight': 'Minnow code~two * 8 + one~one * 8 + two > Step*64',
  '1779 Turn the table':
    'Size of a tile/4 × 4 > Shelves that fit on the desk/4 > Size of a tile/2 × 2 > Shelves that fit on the desk/16 > Size of a tile/8 × 8 > Step*40',
  '1780 Ask less often': 'Rounds in one/4 > A second loop for the rest',
  '1781 Program the lanes': 'Add: b is 5 > Add: m is > Add: a is b > Add: store > Step*9',
  '1782 Arrows between rounds': 'Fewer: reads > Fewer: reads > More: reads*4',
  '1783 Before the fog comes':
    'Minnow code~row * 64 + col] * 10 / 5~col * 64 + row] > Minnow code~show(deepest)~show(deepest * 2)',
  '1784 Tiles on a tree':
    'Always the largest > Line/fog > Always the largest > Line/near > Knot times > Tiles that fit here/shift > Knot plus > Tiles that fit here/times and plus, right',
  '1785 Nine lines, four cups': 'Next line*3 > Take moon away > Next line*7',
  '1786 Paint the names':
    'Color/cup 0 > Paint top > Paint mix > Paint tide > Paint t1 > Color/cup 1 > Paint sum > Paint same > Color/cup 2 > Paint gap > Paint wind > Color/cup 3 > Paint fog',
  '1787 Off to the cellar': 'bright > pause',
  '1788 Walk through the bars':
    'Step*8 > Start over > If no cup is free, send away/who stays longest > Cups/3 > Step*8',
  '1789 Sort the lines': 'load c > Move up > load e > Move up*2 > set g > Move up > dark g > Move up',
  '1790 The pile grows':
    'Minnow code~count(3)~count(5) > To the highest pile > Put cups away > To the end',
  '1791 Your turn, by hand':
    'Machine code~  less r0, r2, 6\n  ifnot r0 jump done\n  mul r0, r2, 2~  shift r0, r2, 1 > Machine code~  jump again\ndone:~  less r0, r2, 6\n  if r0 jump again',
  '1792 Put it together': 'lamp > fog > clock > Leave out what nobody calls',
  '1793 Invent a word': 'Glue get and push > Glue add and put > Glue get · push and less',
  '1794 Follow the strings': 'Cut the string from plan to old > Step*12',
  '1795 Build a nursery': 'Places in the nursery=32 > Moves out after/2 cleanings',
  '1796 Hands on boxes':
    'Lines with boxes~lamp = none~plan.lamp = lamp\nlamp = none > To the end > Lines with boxes~plan.lamp = lamp~plan.lamp = weak lamp > To the end',
  '1797 A note on the line':
    'At this line, remember/the last kind > Sort them > At this line, remember/up to four kinds > Animal 1*3 > Animal 2*4',
  '1798 Is it worth it?':
    'Compile quickly after/10 calls > Compile thoroughly after/100 calls > Look at/a game',
  '1799 What’s your bet?': 'Bet that it’s always/any number',
  '1800 Let the dice do it':
    'Minus > Negative numbers > Divisions > Huge numbers > “if” > Loops > Roll 100 programs > Repair it and go on > Roll 100 programs > Repair it and go on > Roll 100 programs',
  '1801 Prune it':
    'let turns > show(turns) > Try without them > let fog > let wind > let steps > let bright > if bright > Try without them',
  '1802 Who has to do it again?':
    'if the content > something inside > if I’d notice > File lamp > everything is new > Helpers=3',
  '1803 Minnow in your browser': 'Minnow code=repeat 3 { flash(2) }',
  '1804 Five suggestions, one signature':
    'Times 8 with a shift > Something minus itself > Plus nothing > Halve with a shift > Try −10 to 10 > Halve with a shift > Times 8 and back again > Try the extremes > Times 8 and back again',
  '1805 You decide who’s next':
    'Ivo’s move > Ivo’s move > Mara’s move > Mara’s move > Next show > Ivo’s move > Mara’s move > Ivo’s move > Mara’s move > Next show > Ivo’s move > Mara’s move > Mara’s move > Ivo’s move > Next show > Mara’s move > Ivo’s move > Ivo’s move > Mara’s move > Next show > Mara’s move > Ivo’s move > Mara’s move > Ivo’s move > Next show > Mara’s move > Mara’s move > Ivo’s move > Ivo’s move',
  '1806 Lose somebody':
    'Ivo’s move > Mara’s move*4 > Ivo’s move > Mara’s move > Ivo’s move*4 > Mara’s move',
  '1807 Count without counting': 'Ivo’s moves=10 > Mara’s moves=10 > Moves tied together=5',
  '1808 Rehearse a thousand times': 'Gap between reading and writing=1 > Rehearse another 1,000',
  '1809 Find the gap': 'Mara comes at=3.5 > Both in one single move',
  '1810 One for both, or one each?': 'One count for both > One person for both > Both write into total',
  '1811 The map of all shows': 'Ending 1, wrong > Only with the crown on your head',
  '1812 How long do you wear it?':
    'Hang up the coat after writing > Crown off after line=3 > Crown on before line=2',
  '1813 Break the good manners':
    'Ivo’s move > Mara’s move > Back > Search every order > Note first > Search every order > Strict turns > Search every order > Note, then “after you” > Search every order',
  '1814 Only one free sign':
    'Ivo’s move > Mara’s move > Ivo’s move > Mara’s move > Swap signs > Pim’s move > Ivo’s move > Mara’s move > Ivo’s move > Mara’s move',
  '1815 How long do you keep looking?': 'Keep looking for up to=4',
  '1816 How many keys?': 'Stocktakings that need all drawers=6 > Keys for 12 drawers=4',
  '1817 Let them look, but let them paint': 'Lookers always > Nobody passes a painter',
  '1818 Hand out the keys':
    'Key 2 > Sword > Key 3 > Fox mask > Lantern > Map > Key 4 > Rope > Bell > Rose > Fish > Cup',
  '1819 The map with a trap':
    'Ivo’s move*2 > Mara’s move > Show the trap > Mara’s move > Start over > Ivo’s move*5 > Mara’s move*5',
  '1820 Kick out a leg':
    'Buy a second sword*2 > Take both or none*2 > Bo takes something away*2 > Crown first, always',
  '1821 Who takes what first?': 'Mara: swap the order*2 > Ivo: swap the order',
  '1822 Find the circles': 'Bo: send home*2 > Pim: send home > Ben: send home',
  '1823 Two polite people in a corridor':
    'Let them meet > wait 700 > Ivo steps aside=50 > Mara steps aside=50 > Mara steps aside=0 > Ivo steps aside=100',
  '1824 The watchdog barks at 20':
    'The radio talks for=30 > Whoever holds the list borrows the importance of whoever waits for it',
  '1825 Soup for everyone':
    'How many may sit down at once?=4 > Ivo: start with the other hand > How many may sit down at once?=5',
  '1826 Ask, or be told':
    'Look at the curtain every=0 > Look at the curtain every=11 > Let Bo ring a bell instead',
  '1827 Who reaches into an empty box?':
    'Ivo’s move > Bo’s move > Mara’s move > Ivo’s move > while the box is empty: sleep > Ivo’s move > Bo’s move > Mara’s move > Ivo’s move > Bo’s move > Ivo’s move',
  '1828 81 evenings with Ivo': 'Reads the board first > Reads with the crown on',
  '1829 Take one, put one back':
    'Ivo’s move > Mara’s move > Pim’s move > Bo’s move > Put in a lantern that nobody took > Ivo’s move > Bo counts along > Ivo’s move > Mara’s move > Put in a lantern that nobody took',
  '1830 How big should the shelf be?': 'Places on the shelf=5 > Look at minute=40',
  '1831 The last one opens the curtain': 'Sew > Carve*2 > Oil*2',
  '1832 Thirty seconds of darkness':
    'Forest is away > Castle is down > Throne is in → the king > Costume is on > Lanterns are lit*2',
  '1833 Five puppets, one Pim':
    'Fox’s move > King’s move > Dragon’s move > Bear’s move > Owl’s move > Fox’s move > King’s move > Dragon’s move > Bear’s move > Owl’s move',
  '1834 Spell it with three words':
    'Line 1: now > Line 1: next > Line 3: now > Line 4: now > Line 4: next > Line 6: now > Run it > wait 5600',
  '1835 Four lines and three seconds':
    'weather: waits here > Move weather up > Move weather up > photo: waits here > seats: waits here',
  '1836 A speech with little breaks': 'Stop for a moment every=3 > Watch in slow motion',
  '1837 Typing “fox”': 'Answer for “f” takes=1200 > Ignores old ones',
  '1838 The printer has ten slots': 'At the same time=10 > As soon as one is done',
  '1839 Who’s still running?': 'Show falls over > Tied to whoever started them > Show falls over',
  '1840 Three hand-overs, no lock':
    'How does it get from the carver to the painter?/Give it away > How does it get from the painter to the photographer?/Give a copy > How does it get from the photographer to the printer?/Both use it',
  '1841 Letters on a shelf':
    'Mara’s move*3 > The shelf falls over > Places on the shelf=0 > Mara’s move > Ivo’s move > Ivo’s move > Mara’s move',
  '1842 Two doors and a closing bell':
    'Letters at the front door=4 > Either one, front first > Either one, or toss a coin > Also listen for the closing bell',
  '1843 Four rooms, four mailboxes':
    'Ivo writes to the group > Broken letter for Pim > Mara writes to the group > Group opens a letter > Everyone opens one*4',
  '1844 One puppet every two minutes': 'One more for Dress*2 > One more for Carve',
  '1845 Eight seats, many versions':
    'Change seat C > Copy only the way to it > Change seat A > Change seat D > Change seat H > Look at version=1',
  '1846 Design the ticket office': 'Say where the answer goes > Give every wish a number > The window',
  '1847 Two signs on their way':
    'Ivo’s move > Mara’s move > Ivo’s move > Mara’s move > Empty the notepad > Ivo’s move > Ivo’s note’s move > Ivo’s move > Mara’s move > Mara’s note’s move > Mara’s move',
  '1848 Four lines, two drawers':
    'Let the compiler tidy up > Start over > Mark > Move price up > Let the compiler tidy up > Start over > Move stamp up',
  '1849 How do you say “ready”?': 'Phone (ARM) > Fence first > Fence after it > Release > Acquire',
  '1850 Look, then only if it’s still true':
    'Ivo’s move > Ivo’s move > More: People who count*2 > Everyone at once*5 > Start over > One after the other*5',
  '1851 Take the fox, please':
    'Ivo’s move > Mara’s move*3 > Ivo’s move > Count every change > Ivo’s move > Mara’s move*3 > Ivo’s move',
  '1852 Four counters in a row':
    'Everyone on their own > From one note to the next=2 > From one note to the next=4 > From one note to the next=3',
  '1853 A test bench for two threads': 'Two orders > Letter and flag > Ivo, line 2 > Mara, line 2',
  '1854 Thirty costumes, one pair of scissors': 'People who sew=8 > Two > One > Cut with a stencil',
  '1855 Cut the right job in half': 'People=6 > People=3 > Shoes > Beard > Hat > Coat > Shoes > Beard',
  '1856 Whose pile is it?':
    'Look at minute=20 > One pile for all > Help others, take from the top > Help others, take from the bottom > Look at minute=9',
  '1857 Sixteen numbers, four rounds': 'People=1 > People=3 > Subtract > Average > Join letters',
  '1858 How many threads for eight cores?':
    'Threads=8 > Ask another service > The other side > The other side > Threads=11 > Threads=16 > Threads=12',
  '1859 Three shows, three mistakes':
    'Run it 100 times > Shake it 100 times > Look for missing knots > Look, then take > Look for missing knots > Try orders with few switches > Two keys, two hands > Try orders with few switches',
  '1860 Two shelves, three puppets':
    'Ivo’s move*2 > Pim’s move*3 > Ivo’s move*2 > Mara’s move*4 > One crown for everything > The bad night again > Try every night > Pim keeps to the rule > The bad night again > Try every night',
  '1861 How many people for one day?': 'People=11 > Seconds for one stone=20',
  '1862 Who gets there first?': 'People who go to work=6 > Minute=30',
  '1863 Calculate with a triangle': 'Triangle: how wide=16 > Triangle: how high=12',
  '1864 Write a line for your own GPU': 'Pulse > Stones in the picture=4 > Let the time t run',
  '1865 Shake up the order':
    'Another order > Neighbors > Another order > Turn around > Another order > Running total > Another order > Move over > Another order',
  '1866 Get ten times as quick':
    'The GPU computes=6 > Unpack on the GPU as well > Load the next one in the meantime',
  '1867 Load the truck': 'Stones=5 > Rounds before they come back=4',
  '1868 Six orders on the desk': 'Brighten: Crew > Soften: Crew > Tables: Crew',
  '1869 One line, 128 people':
    'Divide i by=2 > Divide i by=16 > Divide i by=1 > Start again after=5 > Slants',
  '1870 Whose stone is this?': 'Stone: x=29 > Stone: y=10',
  '1871 Cut 200 stones into crews': 'Round the number of crews up > Everybody checks i < 200',
  '1872 Four numbers on a trip':
    'Get a room > Truck there > Start the crew > Truck back > Read it in the office',
  '1873 When should the office look?': 'Its other work > Just before it looks',
  '1874 Which number is wrong?': 'Width in the formula=48',
  '1875 The same kernel six times': 'OpenCL > Block > Metal > Warp > WebGPU > Barrier > Shared memory',
  '1876 Soften the edges': 'Rounds=3 > At the edge, only count neighbors that exist',
  '1877 Nuri has one voice':
    '× 2 > + 1 > Two, in 2 calls > rest of ÷ 4 > × 2 > Three, in 3 calls > ÷ 4 > × 4 > + 5',
  '1878 Sort out the colors':
    'Crew 0, place 1: blue > Crew 1, place 1: red > Crew 0, place 4: blue > Crew 1, place 4: red > Crew 0, place 6: blue > Crew 1, place 6: red > Crew 0, place 7: blue > Crew 1, place 7: red',
  '1879 The hardest stone sets the pace': '4 × 8',
  '1880 Tidy up the two branches':
    'Measuring takes 4 calls/Before the if > Mixing glue takes 12 calls/Before the if > Pressing takes 8 calls/After the if',
  '1881 A crew inside the processor': '16 (AVX-512) > Use a mask for the rest',
  '1882 Never a silent moment': 'Crews in the room=6',
  '1883 Fill the room': 'Registers per thread=32',
  '1884 Three ways to hand out work': 'Sorted first > All alike',
  '1885 Where does it belong?':
    'My running total, 4 bytes, used 200 times/In the pocket > A list of 256 weights, 1 KB, used 40 times/On the shelf > A tile of the wall, 16 KB, used 25 times/On the shelf',
  '1886 Send for the trolleys': 'Size of a step=1 > First stone=0',
  '1887 What do you want to know?': 'One box per fact > green > One box per stone > One box per fact',
  '1888 One person or thirty-two?': 'Along the row > Step > A crew of 32 > Down the column > Step',
  '1889 Share what you’ve fetched': '32 × 32 > Bring everything onto the shelf first',
  '1890 An empty highway': 'Threads that wait for a number=18',
  '1891 Four coats of paint': 'Trolleys in one piece=8 > Moment=60',
  '1892 Lay it on its side': 'Size of a tile=3',
  '1893 Somebody reaches too early': 'Before putting > After taking > Between putting and taking',
  '1894 Eight stones, one counted':
    'read the bowl > add 1 in your head > write it down > Bowls on the table=8 > read the bowl > add 1 in your head > write it down',
  '1895 Shorter lines': 'Bowls for the same color=5',
  '1896 Three words are enough':
    'Add the number 4 to the right > Add the number 2 to the right > Add the number 1 to the right',
  '1897 Who has the key?': 'With a key, on a new card > Everybody has a bowl',
  '1898 Six blocks, three rooms': 'the very last block > Make two kernels out of it',
  '1899 Same numbers, other order': 'Shuffle > In pairs > Small ones first',
  '1900 The bill for the supplier':
    'Atomic, one set of bowls for all > Atomic, a set of bowls in each room',
  '1901 Sixteen numbers, one left': 'Subtract > Everybody in pairs > Add up',
  '1902 Ribbons without a gap':
    'Add the sum 1 to the left > Add the sum 2 to the left > Add the sum 4 to the left',
  '1903 Sixteen people close the gaps':
    'Scratches I can live with=40 > Is mine good? > Count up to me > Go to my place',
  '1904 Warm in the middle':
    'How much each neighbor counts=32 > Step*30 > Start over > How much each neighbor counts=20 > Step*20',
  '1905 Eight numbers through a net':
    'Step 3: compare line 1 with line 4 > Step 3: compare line 5 with line 8 > Step 6: compare line 1 with line 8 > Other numbers',
  '1906 Where are the numbers?': 'Look at row=5 > How much isn’t zero=50',
  '1907 Who knows it already?': 'Hall, not reached yet > Only the newest ones ask > Step*4',
  '1908 Four hundred flakes': 'Size of a box=3 > Let it snow > wait 700 > Stop the snow',
  '1909 Hit your head on the roof': 'Sums for each stone=10 > Bytes for each stone=12',
  '1910 Nine out of eighty-two':
    'Only additions, no “times, then plus” > Four of ten seats are empty > Sums per byte=9',
  '1911 What did the clock see?':
    'Wait until the GPU is done > Runs to throw away first=1 > Runs to measure=6 > The one in the middle',
  '1912 Do you see a difference?':
    '4 bits > 8 bits > Prices, up to 90,000 > 16 bits > 16 bits, wide range',
  '1913 Five steps, ten walks':
    'Between Tint and Blur > Between Tint and Blur > Between Brighten and Tint > Between Blur and Darken the edge > Between Darken the edge and Clamp',
  '1914 A hundred percent of what?':
    'Rooms in use=1 > Crews in each room=1 > People at work in each crew=1 > Pause between two kernels=0 > Rooms in use=24 > Crews in each room=16 > People at work in each crew=32',
  '1915 Slower, and no later': 'Mostly fetching > Beats per second=1000',
  '1916 Four suspects':
    'Sort by path > Start over > Leave the wall in the hall > Put neighbors side by side > Sort by path',
  '1917 Four numbers and a fish': 'New across, from across=-1',
  '1918 How large may a tile be?': 'Side of a tile=3 > Room on the shelf=2',
  '1919 Numbers that march': 'Machines per side=4 > Step*10',
  '1920 Is it a plus?':
    'Draw a plus > Draw a ring > Empty > Row 1, column 1 > Row 2, column 2 > Row 3, column 3 > Row 4, column 4 > Row 5, column 5 > Row 1, column 5 > Row 2, column 4',
  '1921 What’s taking up all the space?':
    'Train it > Only train a small add-on > Work some of it out again',
  '1922 The weight that won’t move':
    'Keep an exact copy of the weight in 32 bits > Multiply all slopes by=8',
  '1923 When does the bus leave?': 'Seats on the bus=5 > Leave after at most=50',
  '1924 Who gets the next seat?':
    'A free seat goes to the next one at once > Hand out memory page by page > Cards=2',
  '1925 Six walls, one ramp': 'The office reserves fixed shelves > Lines=3',
  '1926 Which way do the stones go?': 'Direct roads between the halls > Hall A > Hall B',
  '1927 Watch the seam': 'Mark wrong stones > Rows from each neighbor=4 > Fetch them=4',
  '1928 Around in a circle': 'Around in a ring > Halls=8 > Step*14',
  '1929 Copy, floor, or slice?': 'Space for the training=240 > a slice of each',
  '1930 The loud customer':
    'The loud one’s jobs=12 > All at once > Put up walls > Let the loud one crash',
  '1931 How often should you save?': 'The hall next door, 20 s > Save=2',
  '1932 Plan the big hall': 'Cards=3 > Fast, $2.40 per card and hour > Save=1',
  // CI/CD
  '1933 Hand the note to a robot':
    'Write the new version number > Keep a copy of the old version > Sign in to the server > Open the ticket office > Buy a ticket',
  '1934 Three weeks, two pages': 'Days until they put it together=1',
  '1935 Six changes, all of them green': 'Rename price to fare > Tickets for groups',
  '1936 Teach it the order': 'Later: Tell Jonna the result*4 > Later: Run the tests*3',
  '1937 What arrives at the end?': 'Stop at the first line > Listen to the whole pipe',
  '1938 Eight people and one red light': 'Take the change back > Minutes to find and mend it=90',
  '1939 Hunt it down': 'Test the middle*6',
  '1940 Forty changes in one month': 'every day > A robot tests and packs > A way back, in 15 minutes',
  '1941 A day in Arven':
    'only on main > A pull request > A tag like > Every night > A button > Ignore texts',
  '1942 What lies on the floor?':
    'an empty room > Fetch the code > Build a cabin > Upload the cabin > Download the cabin',
  '1943 Cut the arrows':
    'Check the style > Small tests > Small tests > Build the app > Test in a browser > Look for old > Build the app > Look for old > Check the style > Send it up > Small tests > Send it up > Test in a browser > Send it up',
  '1944 Label the boxes': 'the list of packages > If there’s no such box',
  '1945 Twelve kitchens and four mistakes':
    'Linux with 3.11 > Linux with 3.12 > Linux with 3.13 > Windows with 3.12 > Windows with 3.13 > Windows with 3.14 > macOS with 3.11 > macOS with 3.12 > macOS with 3.13 > macOS with 3.14',
  '1946 Four different days':
    'Keep the log/after a failure > Switch off the cable/always > Send Jonna a message/after a failure',
  '1947 Follow the ripple': 'and whoever uses it > money',
  '1948 Forty-one minutes, eight ideas':
    'Split it into jobs > Keep the packages > Keep the layers > Four machines > Rent quicker machines',
  '1949 Hang up the nets': 'Small tests: one=300 > Middle ones=50 > Big ones=20',
  '1950 Sort the turnstiles':
    'Earlier: Check the style*3 > Earlier: Check the types*3 > Later: Click through*2',
  '1951 Three runs of the same commit': 'last cabin > map loads > free seats',
  '1952 Seven little changes':
    'call it for everybody > fare(3, 1) > fare(6, 1) > fare(16, 1) > fare(40, 10)',
  '1953 Give everybody the same': 'the long ones first > Cut the longest > Helpers=6',
  '1954 Let them in': 'through a queue > Tested at the same time=4',
  '1955 The rules of the door':
    'Only through a pull > The tests must > Somebody else has > New commits need > It holds for > The robot answers',
  '1956 Plan your gate':
    'All 300 clicks/at night > A thousand guests at once/at night > A signature from the office/never',
  '1957 Is it still the same cabin?': 'Days from station to station=14 > once, in the valley',
  '1958 Packed twice, byte by byte': 'Sort the files > Write the same time > Leave out who > No clock',
  '1959 Half a year with a library': 'Write down the exact > A robot tries out',
  '1960 The label that moves':
    'the fingerprint > A robot suggests > How long must a box have been there?=4',
  '1961 One cabin, three signs': 'on a sign at the station > refuses to start > Sign: Summit',
  '1962 The key under the mat': 'Make a new key > The old key is switched off after=10',
  '1963 A letter in place of a key':
    'Which project?/arven/lift > the environment production > an hour > only the release',
  '1964 What’s in the cabin?': 'knot > a list of really all parts > The robot seals > The summit checks',
  '1965 Riding along in the dark': 'Guests for whom=50 > The new code sends mails',
  '1966 Swap twelve cabins':
    'Swapped at the same time=3 > Hang up the new > Check the doors > The new version is broken > Step*12',
  '1967 Two cables and a lever':
    'Build a second > Test ride > Pull the lever > Pull the lever > Repair green > Test ride > Pull the lever > Take the idle',
  '1968 How much do two guests tell you?': 'Guests in the new=34 > How long=30',
  '1969 Who gets the new one?': 'from the name and',
  '1970 How far can you go back?': 'Drop the old=6 > Stop writing=4 > Read the new=2',
  '1971 Back or forward?': 'An alarm > Yesterday > Everybody may > The table still',
  '1972 Twelve weeks and five rules': 'The first cabin > If the count',
  '1973 The diary of a month': 'Each change rides > An alarm > A button for',
  '1974 What’s lying on the table?': 'Open at the same=4 > Ride together=1 > The robot does',
  '1975 Somebody has turned a screw':
    'it follows > Summit: more Cabins > Three minutes > Plan: more Cabins*2 > Three minutes*3',
  '1976 Thirty changes and their mountains': 'one for each > as soon as > A small one',
  '1977 Find the line': '“FAILED” > First hit > A bit up > 487',
  '1978 The robot is ill': 'by hand > The robot’s recipe > A sealed > By hand only',
  '1979 The pile in front of the committee': 'a colleague, plus',
  '1980 Build the whole line':
    'Wait for a > Style and > Small tests > Click through > Test station > First cabin > Comes down > Big tests > Send twenty',
  '1981 Draw the missing lines':
    'ferry.txt > ferry_final.txt > ferry_final.txt > ferry_kofi.txt > ferry_final.txt > ferry_final_v2 > ferry_final_v2 > ferry_final_FINAL > ferry_kofi.txt > ferry_new > ferry_new > ferry_final_v3 > ferry_final.txt > ferry_final (1)',
  '1982 Sort one messy evening':
    'And somebody waits > With the light > Commit > not paper goats > Commit > Paper Boats now > Commit',
  '1983 Change one letter in the past': 'Softer drums > Its message~Softer~Louder',
  '1984 Follow a line back in time': 'Look past > So I count the lights',
  '1985 Three mishaps, four commands':
    'git restore > A typo in the message > git commit > A bad idea > git revert',
  '1986 Three days, one wrong command': 'after each commit > A commit every=2 > Days until=40',
  '1987 Move the notes yourself':
    'git branch loud > git commit > git switch loud > git commit > git commit',
  '1988 Find all three endings': 'Louder > A bridge',
  '1989 Two people, one text field each': 'Kofi’s version~missed it, once~missed it once',
  '1990 Somebody already has my branch': 'git rebase > git pull --rebase',
  '1991 Nine steps, two commits':
    'Down: New set list*6 > Down: set list again*4 > wip/fixup > typo/fixup > fix/fixup > now really/fixup > set list again/fixup > just a test/drop > delete the test/drop',
  '1992 What goes to the print shop?': 'the tag > Doors open at eight > Eight on the poster',
  '1993 Two laptops and a server':
    'Tilda/commit > Kofi/commit > Tilda/push > Kofi/pull > Kofi/push > Tilda/pull',
  '1994 Cut it so that June gets to it':
    'Cut after: Put songs > Cut after: A better > Cut after: Chords for the chorus > Cut after: New poster',
  '1995 Which button for which request?':
    'Tilda’s “Second verse”: three commits, two called wip and typo/Squash > June’s “Softer drums”: two clean steps/Rebase',
  '1996 Who gets asked?':
    'CODEOWNERS~*-drums.txt  @june\nsongs/       @tilda\n*            @kofi~* @kofi\nsongs/ @tilda\n*-drums.txt @june\n.github/ @tilda',
  '1997 The clock is running': 'Replace the key > Rewrite the history > Write to GitHub',
  '1998 Ask why': 'Ask Kofi why > The line that goes~it twice~it, twice > Name both',
  '2014 Fill one large server': 'Observatories=5 > Only the spots',
  '2015 Three hours without a line':
    'Alert: a star has exploded/Both sides > Picture from the camera/Put it in a line > Comment by a visitor/Both sides',
  '2016 A sharper camera': 'Line to Palma=2',
  '2017 A calendar with red days': 'Disks=8',
  '2018 Move the catalog around the world': 'Andes > Round trips=1',
  '2019 Eighty workers and a counter': 'Workers=60 > Flashes in one=3',
  '2020 When does another plan win?': 'Little work=5',
  '2021 The first night': '6 hours > 1 Gbit > on the mountain > A second disk > A satellite phone',
  '2022 Switch off a server':
    'In a shared store > Switch off server 1 > Switch off server 2 > Switch off server 3 > Switch off store 1',
  '2023 Three shapes and a power cut': 'Palma has no power > Any three together',
  '2024 Send the servers home':
    'In a shared storage > Servers by day=4 > Found in the server’s cache=80',
  '2025 Let the brain go to lunch':
    'The brain is away for=180 > A plan is valid for=240 > The hands skip',
  '2026 One poisoned request': 'Everyone gets their own',
  '2028 Start from zero': 'Keys needs Login',
  '2029 Three sketches, one bad night':
    'The line to Hilo is cut > Palma is flooded > A new version > New versions go > A cell per mountain',
  '2031 Pull the plug':
    'Write Mira > Write Vega > Write Mira > Write Vega > Pull the plug > Start again',
  '2032 A stack of sorted files': 'Write 4*3 > Look for=Mira',
  '2033 Ten stars in a field of bits': 'Bits per star=10 > Marks for each star=7',
  '2034 Tidy up without a traffic jam': 'No tidying up > Merging may use=200',
  '2035 Make room for a server': 'Places on the ring=6 > Add a server*2',
  '2036 One of the three has a bad day':
    'Copy 3 has a bad day > A read waits for=2 > A write waits for=2 > Always ask all three',
  '2037 Switch it on, piece by piece': 'before every > Copies=3 > Tidy up > Filter bits per star=10',
  '2038 Three bookmarks': 'Finder/Read all > Finder/Back to the start > Finder/Read all',
  '2039 When may a file go?': 'A new file every=3',
  '2040 Fill the lanes evenly': 'star > Lanes=12 > Helpers=12',
  '2041 Count what was confirmed and lost':
    'everyone who keeps up has it > At least so many have to keep up=2 > Copy C hardly gets anything > Send a flash*5 > The leader dies',
  '2043 Send somebody to lunch': 'keep yours, share out the rest > Dee goes for lunch',
  '2045 Let one of them die':
    'Machines=5 > Copies=3 > Lanes=16 > Helpers who look for flashes=16 > Keep everything for=7 > One machine dies at midnight',
  '2046 Give out the seats':
    'One more seat in Andes > One more seat in Cape > One more seat in Hilo > One more seat in Alice',
  '2047 Two people, one plan':
    'Only write if the version is still the same > Pilar/Add a star > Elin/Add a star > Elin/Read > Elin/Add a star > Pilar/Read > Pilar/Add a star > Elin/Read > Elin/Add a star',
  '2048 Set the length of the lock': 'The lock runs out after=12 > It’s extended every=3',
  '2049 Find the worst moment for a nap':
    'and sleeps for=14 > The mirror compares the numbers of the locks',
  '2050 Ask or be told?': 'it gets told, and asks what it missed',
  '2051 Wake up the right one': 'the one in front of it > The leader goes home*5',
  '2052 Clean out the council': 'Signs of life > A counter for flashes > Small pictures > Seats=5',
  '2053 Four accidents in one night': 'The lock runs out after=13 > checks, and sends its number along',
  '2054 How large is a piece?': 'Size of a chunk=4',
  '2055 Through the desk, or past it?':
    'Programs that read=3 > The pictures travel through the index server > Programs remember the addresses for a while',
  '2056 Pull the plug on a rack': 'Server 1B > Server 1C > Server 2A > Server 2B > Rack 1 goes dark',
  '2057 Break three disks': 'Pieces of the original=6 > Extra pieces=3 > Disk 1 > Disk 4 > Disk 8',
  '2058 Win the race': 'Copies of each chunk=3 > Disks that help to repair=3',
  '2059 Count the trips to the disk': 'Small pictures=2 > in boxes, with a list in memory',
  '2061 Everything by eight':
    'Send each picture as soon as it’s taken > Squeeze it first, without losing anything > nine pieces, on five mountains',
  '2062 Twenty terabytes in five minutes':
    'Machines=100 > Start each task where its chunk is > If that machine is busy, wait for a few seconds',
  '2063 Follow the notes': 'Add up at home before anything travels > Map > Shuffle > Reduce',
  '2064 Seven are waiting for one':
    'Cut the work into=4 > At the end, start the last tasks a second time',
  '2066 Cut the Milky Way': 'Heavy keys that get split=2 > Split each into=8',
  '2067 Let the planner think': 'Throw away early > Read three columns of fifty',
  '2068 Pack the machines yourself':
    'Maps > Put it on machine 1 > Match > Put it on machine 1 > Stack > Put it on machine 2 > Cache > Put it on machine 2 > Alerts > Put it on machine 2 > Train > Put it on machine 3 > Index > Put it on machine 3 > Mail > Put it on machine 3',
  '2069 Sixty hours and ten thousand dollars':
    'Machines with 64 cores=150 > Cheap ones that can be taken away=100 > One task takes=3 > Start the last tasks a second time',
  '2070 Cut the line, keep the numbers':
    'The Andes have no line for=8 > when the camera saw it > Set the cameras’ clocks by satellite',
  '2071 Catch the outburst in one piece': 'into overlapping pieces > A new one begins every=5',
  '2072 When do you close?': 'Close the minute after=3 > Correct it for another=3',
  '2073 Let the marker float':
    'Hold back a river after its marker, until the other marker is there > Next moment*2 > Send markers > Next moment*4 > Crash > Next moment*7',
  '2074 How often does it ring?': 'right away, with a number',
  '2075 Ten times too much':
    'Leave the pile in the log > Skip the dim ones for now > Call for more helpers',
  '2076 Let one wait for the other':
    'Just take the newest weather there is > A flash waits for its weather=5 > Weather is kept for=3',
  '2077 From the camera to the phone':
    'on the mountain > Collect flashes for=2 > compare with known satellites > on the phone, and again if nobody answers',
  '2078 Cut the kingdom': 'Cut before D > Cut before Mi > Cut before Mu',
  '2079 Follow the darkness': 'The leader moves to wherever it’s night > Think about it every=1',
  '2080 Admit it, and wait': 'Each one admits=4 > Wait until the stamp is certainly in the past',
  '2081 Three clocks, one conversation':
    'Never behind what you’ve just read > Hilo answers > Palma answers > Hilo answers > Andes answers',
  '2082 How old may it be?': 'Show me Mira, as of=2 > Keep old versions for=2',
  '2083 Crash it at the worst moment':
    'Drafts first, and one record that decides > Open a record > Draft in the Andes > The program crashes > Elin reads both > Start again > Open a record > Draft in the Andes > Draft in Hilo > Record: done > The program crashes > Elin reads both',
  '2084 A year of waiting': 'the nearest copy > a majority of the copies',
  '2085 Five tables, four ways to live':
    'Schedule/each row at home > Star names/copies everywhere > Accounts/copies everywhere > Flash counts/each for itself',
  '2086 Four questions, one table': 'Sorted by star > Counted per night > The 100 brightest',
  '2087 Who has something to do?': 'a table of its own, sorted by team > Ask about the team',
  '2088 Forty answers, please': 'Answer after at most=2 > After 45 ms, ask a second copy as well',
  '2089 Make the cache lie':
    'Every value carries a number, and the cache refuses older ones > Kai’s next step*2 > Elin’s next step*2 > Kai’s next step',
  '2090 Where do you draw the line?': 'Tell all fans at once if a star has at most=3',
  '2091 Who gets the question?':
    'The browser keeps a picture for=1 > The edge keeps it for=3 > Copies of the store on three continents',
  '2092 Ten years, once more':
    'Helpers that read the log=4 > Keep the old view while the new one is being built > when it has caught up',
  '2093 One evening, one million people':
    'Cut the map into tiles beforehand > Keep the tiles near the visitors > Whoever asks for the same tile waits together > Smaller pictures',
  '2094 Twenty-one nights, many restarts': 'Save the state after=2',
  '2095 Turn off the power':
    'Note the result of every step in a diary > Next step*2 > The power goes out > Turn it on again > Next step*2 > The power goes out > Turn it on again > Next step',
  '2096 Find the ones that are due':
    'in a table, sorted by time > Look every=1 > “At 22:00” may also be=5',
  '2097 Let every step fail once':
    'Money > Palma > Andes > “Alert the world” is step=4 > Step 1 fails > Step 2 fails > Step 3 fails > Step 4 fails',
  '2098 A hundred questions to Elin': 'Remind Elin after=8 > Ask Kai in Elin’s place after=20',
  '2099 Four thousand errands on the road':
    'new ones. The old ones keep theirs > Delete the old recipe after=28',
  '2100 Whose turn is it?': 'one line each, in turns > Helpers=100',
  '2101 Pack for nine days':
    'A diary > A key for every booking > Alarms in the database > A deputy > A way back for each step > Send it off',
  '2102 Get the mountain ready':
    'A copy of the catalog > Logins that also work here > The plan for the next month > A block of free numbers > A list of what’s still to be sent > Free disks for=11',
  '2103 A tablet asks what’s new':
    'all changes after number 40 > Palma also remembers what has been deleted',
  '2104 Pack the satellite':
    'The 600 best flashes > Tonight’s entries > Small cuts around each flash > A small version of each picture > Send in small pieces, and go on where the line broke',
  '2105 Put it back together':
    'field by field, and keep both if in doubt > Pilar, no line, 01:10/Brightness > Elin in Palma, 01:40/Brightness',
  '2106 Two keyboards, one sentence':
    '“an X behind letter 4a” > Pilar’s tablet=Today, Mira is bright > Elin’s computer=Mira is very bright > Connect',
  '2107 What do we call it?': 'brought a block along > Numbers in a block=3',
  '2108 The door at home':
    'Is this person still allowed to do that? > Has this one been here before? > Is the value possible?',
  '2109 Eleven days, and then everyone at once':
    'Disks on the mountain=3 > flashes and entries, then pictures > The backlog may use=60',
  '2110 Ten servers, one after the other':
    'The new version can still read the old format > One more server*10 > Switch the format',
  '2111 Which number does the sky get?':
    '“color” is gone. The new field “sky” gets number=5 > “sky” is required',
  '2112 In what order?':
    'Write to both > Copy the old things > Compare > Read from the new one > Stop writing to the old one',
  '2113 Three hidden mistakes':
    'Also ask the new one for=4 > Keep going for=24 > Sort both answers and ignore the time stamp before comparing',
  '2114 How long do you wait?': 'Mountains in the first wave=1 > Wait after each wave=5',
  '2115 Catch up with the writers': 'Copy at=100 > Stop writing for a moment when what’s left is=4',
  '2116 Forty-eight goodbyes':
    'Switch the old way off in=3 > Count who’s still using it > Write to these people personally > Switch it off for an hour, announced',
  '2117 8,000 ranges by spring':
    'Ranges in the first wave=1 > Each wave is larger than the last one=2 > Compare after each wave, and stop at the first difference',
  '2118 Four people, one telescope':
    'Both in one step > People who want it=3 > One of them may lose the connection',
  '2119 Play the bad nights':
    'Nights=4 > How rough is it?=3 > Send it again if there’s no answer > Skip numbers that are already there > Store it first, then say “thanks”',
  '2120 Catch the database': 'Kai saw/9.4 > Thabo saw/9.1',
  '2121 The cellar’s empty': 'Let through to the database at most=900',
  '2122 One goes dark': 'Places=5 > Machines in each=15',
  '2123 Five minutes':
    'What it’s for > Three numbers > Four boxes and their arrows > The way of one flash > What happens when the line’s cut > One decision, and what it costs',
  '2124 Open the domes':
    'A number on each alert > An outbox on each mountain > Three machines that vote > Important ones first > Counters in place of clocks > A second place that’s always ready > New versions in waves > Open the domes',
  '1999 Start a rumor': 'Servers=3 > Each one tells=5 > Messages lost=20 > Until all know it',
  '2000 Watch a thousand':
    'asks one, chosen by chance > No answer? Let others ask, too=3 > Then only suspect it, for=4',
  '2001 One number for both': 'when the doubt is large enough > Doubt needed=6',
  '2002 Break a few rows': 'Row 5 > Row 7',
  '2003 Calls around the circle': 'Servers in the circle=6 > those 1, 2, 4, 8 … places on',
  '2004 Three photos, 300 coins':
    'Photo in Oslo at=80 > Photo in Cairo at=50 > Also count what was on its way',
  '2005 Share the cake': 'Servers, but nobody knows how many=3 > Everyone shares with someone*11',
  '2006 Is it burning?': 'Radio reaches=18 > Each one wakes up every=4 > Pass each message on only once',
  '2007 Will they both ride at six?': 'Riders for each letter=6',
  '2008 Five who can’t agree': 'If it’s two against two, flip a coin > Ten rounds',
  '2009 Blue against Red':
    'Blue asks for promises > Blue proposes “blue” > Red asks for promises > Red proposes “blue”',
  '2010 Dinner with a liar':
    'People at the table=7 > Liars among them=2 > They also tell each other what they were told',
  '2011 Find the number of votes': 'Servers=7 > Liars among them=2 > Votes needed=5',
  '2012 Forge a page': 'A name has to begin with=3 > Block 2=Ben pays Cleo 200 > Dig for a new number*3',
  '2013 Pick a book for four': 'Three rounds with signatures',
  '2861 A day at the office': 'Somebody asks for one tag=0 > Somebody wants a list of 20 tags=60',
  '2862 Boxes with house numbers': 'Take the last one back*4 > Put a letter*2 > Put a number*2',
  '2865 Fill the office': 'Things in the office=5',
  '2866 Eight for one trip':
    'Rows that fit into the cache=8 > Read the numbers/column by column > Step*32',
  '2868 Three drawers, three questions':
    'Umbrellas: 300 come in, 10 are asked for by tag/Lockers > The auction list: 50 lists of 20 tags/A sorted shelf',
  '2870 Who has to move?': 'Put it in front of the wall*2 > Put it in front of the wall',
  '2871 How should it grow?': 'The next shelf has room for/twice as many > Things put in=48',
  '2872 Pay into the jar': 'More: Coins for each new thing*2 > Step*33',
  '2873 In and out, all day': 'a quarter full > In and out, ten times',
  '2874 Throw half of it away':
    'Look for tag/50 > Look at place 7 > Look at place 11 > Look at place 9 > Look at place 10',
  '2875 Fold the shelf': 'Places in a row=8 > Row 2, column 1',
  '2878 Tie the knots yourself':
    'Tie ring to whatever > Tie hat to ring > Put it behind glove > Tie scarf to whatever > Tie glove to scarf > Tie lamp to whatever > Tie glove to lamp',
  '2880 Leave without asking': 'both neighbors > Take out key > Take out teddy > Take out hat',
  '2881 Will they meet?': 'Stops in the ring=9 > Step*9',
  '2883 How many in one piece?': 'Numbers in each piece=6',
  '2884 Free places hold hands': 'Take teddy > Take key',
  '2886 Two piles': 'Add hat > Add key > Add ring > Undo*2 > Add ring > Add key',
  '2888 Around the table': 'One is served*3 > One arrives*6',
  '2889 What does the program know?': 'the marks and a count > One arrives*4',
  '2890 Turn it over': 'One arrives*5 > One is served*5',
  '2891 Grow in both directions': 'In on the right*7 > Out on the left*2 > In on the right*3',
  '2892 The rule at the door': 'only so many get in > Places in the line=50',
  '2893 From letters to a locker':
    'Put it in > A name=key > Put it in > A name=ring > Put it in > A name=lamp > Put it in',
  '2894 The party':
    'Invite until two match > A new party > Invite until two match > A new party > Invite until two match > A new party > Invite until two match > A new party > Invite until two match',
  '2895 Keep the strings short': 'every letter, mixed > Lockers=12 > Things=24',
  '2896 Crowds': 'its own step > Five guests*4',
  '2897 The lamp is right there': 'was taken > Take key out > Take ring out > Look for lamp',
  '2898 When should everybody move?': 'Move at=50',
  '2899 Flip a bit': 'multiply, and fold the top down > Flip this bit',
  '2901 On both lists': 'ask a set > Play > wait 6500',
  '2902 Paint the coat': 'Take it out > blue > Put it in > Look for',
  '2903 Two tables in one':
    'Something new*2 > Take the hat out > Take the ring out > Something new > Close the gaps > Something new',
  '2904 Take from the rich': 'Take from the rich > Seat the next one*9',
  '2905 Two homes': 'Look at both homes > Play > wait 15000',
  '2906 A few at a time': 'a few with each guest > Move with each guest=2',
  '2907 Four on the desk':
    'Ask for lamp > Ask for hat > Ask for key > Ask for phone > Ask for book > Ask for hat*5',
  '2909 Who’s above, who’s below?': 'Look at 43',
  '2910 Four orders': 'left, me, right > Play > wait 5500',
  '2911 Ask the tree': 'Look for=63 > Play > wait 3500',
  '2912 Plant seven tags': '40 > 20 > 60 > 10 > 30 > 50 > 70',
  '2913 Who takes the place?': 'Take 50 out > Take 60 out > Take 65 out',
  '2915 Skip whole branches': 'From=27 > To=41',
  '2916 Crooked or straight?': 'always the middle first > Tags=15',
  '2917 Seven in a row': 'Lift 2 > Lift 4 > Lift 4 > Lift 6',
  '2918 Nobody leans by more than one':
    'Plant*3 > Straighten it up > Plant*2 > Straighten it up > Plant > Straighten it up > Plant > Straighten it up > Plant*2 > Straighten it up > Plant > Straighten it up > Plant > Straighten it up > Plant > Straighten it up',
  '2919 Four times crooked':
    'Turn the top one right > right, then right > Turn the top one left > left, then right > Turn the middle one left > Turn the top one right > right, then left > Turn the middle one right > Turn the top one left',
  '2920 Paint by rules': 'Paint 60 red > Paint 10 red > Paint 70 red > Paint 90 red',
  '2921 Drawers that split': 'Put*8 > Show the same tree in red and black',
  '2922 Roll for your place': 'Everybody rolls the dice > Numbers=12 > Roll again',
  '2923 The tree learns':
    'Use 1 > Use 1 > Use 1 > Use 3 > Use 3 > Use 3 > Use 5 > Use 5 > Use 5 > Use 5',
  '2924 Take the express': '1 in 2 moves up',
  '2925 Who’s in place seven?': 'Who’s in place=9 > Go right > Go right > Go left > It’s this one',
  '2926 Three waiting rooms': 'a heap > Four more arrive*3 > Who’s most urgent?*8',
  '2927 Two pictures of one thing': 'Look at 8',
  '2928 The newcomer climbs': 'The newcomer=3 > Play > wait 3200',
  '2929 Who moves up?':
    'Serve 5 > Let 8 move up > Let 9 move up > Serve 8 > Let 9 move up > Serve 9 > Let 12 move up > Let 14 move up > Serve 12 > Let 14 move up > Let 20 move up',
  '2930 Climb or sink?': 'from the bottom > Play > wait 6500',
  '2931 Old notes, new notes': 'Make Cleo more urgent > Make Dan more urgent > Take the top note*6',
  '2932 Keep the balance':
    '30 arrives > 50 arrives > 10 arrives > 20 arrives > Move one to the right > 80 arrives > Move one to the left > 60 arrives > 90 arrives > Move one to the left > 40 arrives > Move one to the right > 70 arrives > Move one to the left',
  '2933 Only the best get in': 'How many of the best?=10 > A hundred more*20',
  '2934 Words that share a beginning':
    'Add “ham” > Add “harp” > Add “hard” > Add “key” > Add “keys” > A word of your own=harps > Add',
  '2935 Type, and see what’s left': 'Type h > Type e',
  '2936 Squeeze the hallways':
    'Add “keyboard” > Add “keychain” > Add “keyring” > Add “handles” > One node for each hallway',
  '2937 Room or looks?': '4 drawers, and more if needed > Words=2000',
  '2938 Flip the address': 'Flip switch 1 > Flip switch 3 > Flip switch 2 > Flip switch 3',
  '2939 Any piece of any text': 'The text=bananana > Use > Look for=an > Find',
  '2940 Write in the middle': 'at the cursor > Cursor left*3 > Type*8',
  '2941 Write without changing':
    'Write here=small > Insert > Cursor=12 > Delete the next 3 letters > Write here=new > Insert > Undo*3',
  '2942 Yellow minus red': 'To=8 > From=2',
  '2943 Cut out a rectangle': 'First corner at 6, row 1, column 1 > Second corner at 4, row 2, column 4',
  '2944 Jump by the last 1': 'change one day > Day=3 > One more*2 > add up from day 1 > Day=7',
  '2945 As few pieces as possible': 'From=0 > To=4',
  '2946 Who hears about it?':
    'the largest > Two more for the 2 on day 2 > Two more for the 4 on day 2 > Two more for the 6 on day 2',
  '2947 Notes on the doors': 'Ten more > How much > From=4 > How much > From=6 > How much',
  '2948 Two stickers for any stretch': 'To=4 > From=2',
  '2949 Who was here?': 'Hour=17',
  '2950 Build your own network':
    'Start at Depot > Remove the line to Market > Start at Market > Build a line to School > Start at Station > Build a line to Market',
  '2951 The table and the map': 'Build Dock to Hill > Build Mill to Lake > Build Lake to Zoo',
  '2953 Three shelves for a whole city':
    'Who are the neighbors of/Mill > Line to Zoo > Line to Park > Line to Dock',
  '2954 Sixteen minutes to the museum': 'Go to Market > Go to School > Go to Harbor > Go to Museum',
  '2955 Line, pile or heap?': 'a heap > Play > wait 6500',
  '2956 Build a maze':
    'Wall at row 2, column 1 > Wall at row 3, column 1 > Wall at row 1, column 3 > Wall at row 2, column 3 > Wall at row 3, column 3 > Wall at row 4, column 3',
  '2957 Start the day':
    'Do Unlock > Do Lights > Do Bags > Do Coffee > Do Mail > Do Sort > Do Tag > Do Open',
  '2958 What was in the same suitcase?':
    'Take the hat > It belongs to the key > Take the ring > It belongs to the key > Take the lamp > It belongs to the key > Take the drum > It belongs to the book > Take the coin > It belongs to the book > Take the shoe > It belongs to the book',
  '2959 Build the tallest tree you can':
    'Take the hat > Join with the key > Take the ring > Join with the lamp > Take the hat > Join with the ring > Take the drum > Join with the book > Take the coin > Join with the shoe > Take the drum > Join with the coin > Take the hat > Join with the drum',
  '2960 Ask your way up':
    'Point straight at the top on the way back > Ask the shoe > Ask the coin > Ask the book',
  '2961 Six clues, and one can’t be true':
    'Read the next clue*5 > Where is the lamp? > Where is the book? > Read the next clue',
  '2962 Sixteen drivers, two days':
    'only on Monday > Monday, number 0 > Monday, number 3 > Monday, number 6',
  '2963 Turn off the last light': 'Light 13 > Light 10 > Light 6 > Light 4 > Light 3 > Step',
  '2964 Which box is the smallest?': 'How many of 65,536=4096',
  '2965 Let the water rise': 'Water level=4',
  '2966 Do I have to go downstairs?': 'A name=Zoe > A name=Vic',
  '2967 Find the best board': 'Lamps for each name=10 > Fingers=7',
  '2968 In, over, and out again':
    'A name=Tom > Put it in > A name=Rex > Put it in > A name=Ben > Take it out',
  '2969 Sixty calls, and four rows': 'Play > wait 12000 > How often did Dina call?',
  '2970 How large is the crowd?': 'Groups/64 > Other people*2',
  '2971 Is it fair?': 'three chances in n > Step*5 > Do it 10,000 times',
  '2972 Pack the second bag':
    '256 > Take the scarf out > Take the glove out > Take the ball out > Put the hat in > Put the key in',
  '2973 Will K be caught?': 'in the meanest order > Counters=2 > Play > wait 7000',
  '2974 Make the tree wide': 'a billion > Numbers in a drawer=180',
  '2975 Fill it until it splits':
    'A number from 1 to 99=50 > Put it in > A number from 1 to 99=70 > Put it in > A number from 1 to 99=90 > Put it in',
  '2976 From here to there': 'Walk on to the next drawer > From=11 > To=41',
  '2977 When do the piles get merged?': 'when two are the same size > Play > wait 7500',
  '2978 Change it, and keep the old one':
    'Move the hat to another shelf > Move the pen to another shelf > Move the lamp to another shelf > Look at version/1',
  '2979 A city in squares': 'What’s near stop 3?',
  '2980 How many keys?': 'one for each > Play > wait 7500',
  '2981 Let another one win':
    'Everything from one week=0 > Find one by its number=0 > Put one in=0 > Take the most urgent one=50 > Put one in=50 > Take the most urgent one=0',
  '2982 Open the office':
    'a hash table > Who’s been waiting longest? > a queue > What has to go first? > a heap > What came in this week? > a search tree > Names that begin with Um > a letter tree > Play > wait 5500',
  '2983 The card in the middle': 'on top > Think of 7♥ > pile 1 > pile 1 > pile 2',
  '2984 Three helpers, one question': 'Turn the 8',
  '2985 One hand, nine cards':
    'Turn over card 1 > Hold > Turn over card 2 > Put > Turn over card 3 > Hold > Turn over card 4 > Put > Turn over card 5 > Hold > Turn over card 6 > Put > Turn over card 7 > Hold > Turn over card 8 > Put > Turn over card 9 > Put',
  '2986 The sentence that stays true': 'Winter > zero > Step',
  '2987 The largest square': 'Length=21 > Width=13 > Play',
  '2988 Break all three': 'Turn the 4 > Turn the 5 > Turn the 6 > Turn the 7 > Turn the 8',
  '2989 Every pair of acts': 'Also look > Play',
  '2990 Which card is missing?': 'Cards in a full deck=12 > Add > Play',
  '2991 Three runs, three times': 'Run it > Run it > the old one > Run it',
  '2992 A slow start': 'Steps before=600 > Cards=150',
  '2993 The new laptop': '1,000 times',
  '2994 A closed box': 'Double > Double > Double > Double > Double > Double > Double',
  '2995 Squares, triangles and strips': 'Cards=10 > the cards after',
  '2996 From a million to one':
    'half > half > half > half > half > half > half > half > half > half > half > half > half > half > half > half > half > half > half',
  '2997 A hundred evenings': '100 evenings > 100 evenings > 100 evenings > 100 evenings > 100 evenings',
  '2998 Forty minutes to go': 'sort, then > a table with',
  '2999 The deck that learns': 'to the front > 100 guests > 100 guests > 100 guests',
  '3000 Thirty-one cards, face down':
    'Turn over card 16 > Turn over card 24 > Turn over card 20 > Turn over card 22',
  '3001 One sign decides': 'Wanted card=7 > middle > Play',
  '3002 The first of many sevens': 'the first card after > Play',
  '3003 How large a van?':
    'The van=38 > Load it > The van=23 > Load it > The van=15 > Load it > The van=19 > Load it > The van=17 > Load it > The van=18 > Load it',
  '3004 A mountain in the fog': 'places 7 and > places 4 and > places 6 and > places 5 and',
  '3005 Double your stride': 'The card is=40',
  '3006 Against somebody who stalls':
    'Mark card 1 > Mark card 2 > Mark card 3 > Mark card 4 > Mark card 5 > Mark card 6 > Mark card 7 > Mark card 8 > Is it > Mark card 9 > Mark card 10 > Mark card 11 > Mark card 12 > Is it > Mark card 13 > Mark card 14 > Is it > Mark card 15 > Is it',
  '3007 A wish that fits nowhere': 'Turn around Fire and Cards',
  '3008 Take the smallest, every time': 'in order already > Play',
  '3009 The card in your hand':
    'One to the left > Leave it here > Leave it here > Leave it here > One to the left > One to the left > One to the left > Leave it here > One to the left > One to the left > One to the left > One to the left > One to the left > Leave it here > One to the left > Leave it here > One to the left > One to the left > One to the left > One to the left > One to the left > Leave it here',
  '3010 A small card at the very end': 'right, then > Play',
  '3011 Make a mess on purpose':
    'Swap the 1 with the 2 > Swap the 1 with the 3 > Swap the 1 with the 4 > Swap the 1 with the 5 > Swap the 1 with the 6 > Swap the 2 with the 3 > Swap the 2 with the 4 > Swap the 2 with the 5 > Swap the 2 with the 6 > Swap the 3 with the 4',
  '3012 Sixteen poles': '4, then 1 > Play',
  '3013 Two sorts in a row': 'slide > Sort by suit > Sort by number',
  '3014 Trunks that nobody wants to lift':
    'Pick up trunk 4 > Swap it with trunk 8 > Pick up trunk 8 > Swap it with trunk 5 > Pick up trunk 5 > Swap it with trunk 3 > Pick up trunk 3 > Swap it with trunk 1 > Pick up trunk 7 > Swap it with trunk 2',
  '3015 Past the stop sign': 'n − 2 > Start with n=7',
  '3016 Before or after?': 'after the > Play',
  '3017 Two numbers to get right': '0 > add the last card',
  '3018 Move the tower':
    'Take the top disc on the left > Put it on the right > Take the top disc on the left > Put it on the middle > Take the top disc on the right > Put it on the middle > Take the top disc on the left > Put it on the right > Take the top disc on the middle > Put it on the left > Take the top disc on the middle > Put it on the right > Take the top disc on the left > Put it on the right',
  '3019 The same question, again and again': 'Month=7',
  '3020 A tree becomes a branch': 'Write every > Month=10',
  '3021 All six orders':
    'Put down the A > Put down the K > Put down the Q > Take the last > Take the last > Put down the Q > Put down the K > Take the last > Take the last > Take the last > Put down the K > Put down the A > Put down the Q > Take the last > Take the last > Put down the Q > Put down the A > Take the last > Take the last > Take the last > Put down the Q > Put down the A > Put down the K > Take the last > Take the last > Put down the K > Put down the A',
  '3022 Open every box': 'from right > Play',
  '3023 Always one of two cards':
    'Take the 1 > Take the 2 > Take the 3 > Take the 4 > Take the 5 > Take the 6 > Take the 7 > Take the 8 > Take the 9',
  '3024 A deck falls apart': 'in order already > Play',
  '3025 Cut it badly': '90%',
  '3026 Use what’s there': 'pieces that are > Play',
  '3027 Who likes the same songs?': 'Pia > Play',
  '3028 One less on every floor': 'Digits=10 > three halves',
  '3029 Top, bottom, or all of them': 'Calls with half the size=4 > n²',
  '3030 Don’t forget the strip': 'Cut at=50',
  '3031 The one that decides': '5 > Play',
  '3032 Seven cards, ten looks': 'Let the 4 > Let the 2 > Let the 6',
  '3033 The worst deck of all': 'in order already',
  '3034 Nine thousand shuffles': 'its own place > 9,000',
  '3035 The same deck, a hundred times': 'a random card > Sort 100',
  '3036 Two piles or three?': 'three piles > Play',
  '3037 Cards, face down': 'Let card 1 decide > Let card 4 decide',
  '3038 Somebody is watching': 'After eight floors',
  '3039 The least helpful dealer': 'A or B > C or D > A or C > B or D > B or C',
  '3040 One counter for each number': '12 cards > Play',
  '3041 Eight numbers, ten piles': 'the last one > Play',
  '3042 The letters nobody reads': 'all start > Play',
  '3043 How many boxes?': 'Boxes=24',
  '3044 Two trips to the storeroom': 'Room on the table=9',
  '3045 Nearly in order, and who notices': 'in order, with > the one in Python',
  '3046 Whole rows at once': 'Left finger > Right finger > Left finger > Left finger > Right finger',
  '3047 Ask everybody, or ask a neighbor': 'Put them > Play',
  '3048 The fullest moment': 'Time=13',
  '3049 When is anybody there?': 'by their start > Play',
  '3050 Stretch, then shrink': 'Right edge*8 > Left edge*6',
  '3051 Which lamps hold the rope?': 'almost in a circle > Play',
  '3052 Five houses and one table': 'Table at=18',
  '3053 Twelve bookings': 'by their start > Play',
  '3054 Exactly four liters':
    'Fill the large > Pour large > Empty the small > Pour large > Fill the large > Pour large',
  '3055 The room in the middle': 'Start in row 7, column 3 > Play',
  '3056 The room furthest away': 'where you > Way to row 7, column 9',
  '3057 Lucky or unlucky': 'deep, down > Play',
  '3058 A door back to the start': 'Add a secret > Play',
  '3059 One line too many': 'Take Ana > Keep Ben',
  '3060 Dressed in four rounds': 'Put on everything*4',
  '3061 Meet me halfway': 'you and your > Play',
  '3062 Nine minutes to the gate': 'Go to Office > Go to Hall > Go to Yard > Go to Loft > Go to Gate',
  '3063 You are the algorithm':
    'Settle Stage > Settle Office > Settle Hall > Settle Yard > Settle Loft > Settle Cellar > Settle Gate',
  '3064 Break the promise': 'Minutes from B to A=-5',
  '3065 The circle that pays': 'Add an arrow > Play',
  '3066 Four places to change': 'Change in Office > Change in Hall > Change in Yard > Change in Loft',
  '3067 Follow your nose': '+ distance > Play',
  '3068 One street for everybody': 'Start at I > Open I to A',
  '3069 How wide may it be?': 'The piano=115',
  '3070 When the largest coin is a trap': '4, 3, 1 > Pay=6',
  '3071 Four rules for one evening': 'ends first > Play',
  '3072 One swap at a time': 'Swap act 1 > Swap act 2 > Swap act 3 > Swap act 4',
  '3073 One hour late, and not more': 'Mask to > Coat to > Dress to > Vest to > Cape to',
  '3074 Twenty-one meters':
    'Take off EF > Hang up CD > Hang up AC > Hang up DF > Hang up AB > Hang up DE > Hang up EG',
  '3075 Always the closest lamp':
    'Begin at A > Connect C > Connect B > Connect D > Connect E > Connect F > Connect H > Connect I > Connect G',
  '3076 The rarest two':
    'Take bell 3 > Join with rain 5 > Take bell+rain > Join with fog > Take drop 12 > Join with song > Take bell+rain+fog > Join with drop+song > Take light > Join with bell',
  '3077 The best thing stays at home': 'Leave the Cape > Pack the Mask > Pack the Sword',
  '3078 A thousand numbers, and three clues':
    'Each digit > Together > There’s a 7 > Turn to the next one',
  '3079 Six queens, and no fight':
    'Queen in row 1, place 2 > Queen in row 2, place 4 > Queen in row 3, place 6 > Queen in row 4, place 1 > Queen in row 5, place 3 > Queen in row 6, place 5',
  '3080 Cut the tree': 'Stop when it’s too much > Stop when the rest > Heavy things first',
  '3081 Not a single guess':
    'Fill in row 2, place 5 > Fill in row 2, place 3 > Fill in row 2, place 4 > Fill in row 2, place 2 > Fill in row 3, place 4 > Fill in row 3, place 5 > Fill in row 4, place 2 > Fill in row 1, place 2 > Fill in row 4, place 1 > Fill in row 4, place 3 > Fill in row 5, place 6 > Fill in row 5, place 1 > Fill in row 1, place 1 > Fill in row 1, place 3 > Fill in row 6, place 1 > Fill in row 6, place 2 > Fill in row 6, place 3 > Fill in row 6, place 5 > Fill in row 6, place 6',
  '3082 Three doors are enough': 'Open door D > Open door B > Open door G',
  '3083 What’s missing to a hundred?': 'Left side with 51',
  '3084 Until nothing crosses': 'Untie crossing 1*12',
  '3085 Peace at the table':
    'Ask Leo > Swap with Oskar > Ask Rosa > Swap with Zoe > Ask Vesna > Swap with Mara',
  '3086 Break the stairs': 'Break step 1 > Break step 6',
  '3087 One coin more':
    'Last coin 1 > Last coin 1 > Last coin 3 > Last coin 4 > Last coin 4 > Last coin 3 > Last coin 4 > Last coin 4 > Last coin 4 > Last coin 4',
  '3088 The cheapest way through':
    'Go down > Go down > Go right > Go down > Go right > Go down > Go right > Go right',
  '3089 The smallest trunk for twenty dollars': '8 kg > Play',
  '3090 Three changes away': 'Your word=latin > Compare',
  '3091 Four piles, and not one more':
    'Begin a new pile > Begin a new pile > Put the 2 on pile 1 > Put the 7 on pile 2 > Begin a new pile > Put the 3 on pile 2 > Put the 6 on pile 3 > Put the 1 on pile 1 > Put the 4 on pile 3 > Begin a new pile',
  '3092 What’s in the trunk?': 'Take the Coat > Leave the Drum > Take the Books > Leave the Lamp',
  '3093 A thousand things, and one second': '1,000 > A table',
  '3094 Keep all three promises': 'Lock every copy > Seal every copy > More: Copies*2 > More: People',
  '3095 Who gets in where?': 'Long passwords > Collect old keys > Call people back > Two people for',
  '3096 A thief does the math': 'Letters that the filter=99 > A second proof > Most that one=100',
  '3097 Somebody always talks': 'People who know it=30 > Days until=1',
  '3098 Always work on the red branch':
    'Make “Paper bin” harder*3 > Make “Lie” harder*3 > Make “Be alone” harder',
  '3099 Stricter, and less safe': 'A card on a cord > The screen locks after=3',
  '3100 Seven coins for one night': 'Talk only > Call every > Own Wi-Fi > Badges',
  '3101 Turn the alphabet back': 'Turn every letter back=11',
  '3102 A key for every text':
    'Four letters=lake north > Find the key > Four letters=meet henry > Find the key > Four letters=burn paper > Find the key',
  '3103 Two letters, one pad':
    'Push it along=0 > This looks > the boat > Push it along=6 > This looks > twelve > Push it along=23 > This looks',
  '3104 Codes from a clock': 'Check in*2',
  '3105 Ten rounds of AES': 'Shift the rows > Mix the columns > Step*40',
  '3106 A bird that won’t go away': 'With a counter',
  '3107 Change what you can’t read': 'Take byte 5 > Flip bit 4',
  '3108 Take a fingerprint': 'The letter=Dear Ottilie, room 13 is free. > Take its',
  '3109 Two with the same birthday': '65,536 short > Until two',
  '3110 A secret on a clock': '2,147,483,647',
  '3111 A lock for the hallway': 'Ben’s first prime=5 > Ben’s second prime=6',
  '3112 Forge a signature': 'Try 200 endings*6',
  '3113 You in the middle':
    'Swap the half that goes to the bank > Swap the half that goes to Ana > Ana sends',
  '3114 Record now, read later': 'Fresh halves and a new > 2031 > 2040',
  '3115 May this tab read the bank?': 'bank.example',
  '3116 One text in four places':
    '< becomes > In a text box > quotes, too > In a link > only https > In a script > as a JSON',
  '3117 Write a policy': 'Scripts from my own > Scripts from maps > Scripts with today > Pictures only',
  '3118 Kittens with your cookie': 'Lax > The bank also pays',
  '3119 A button under a button':
    'Move the bank’s page sideways=3 > Move it up and down=1 > How visible=0 > Somebody clicks',
  '3120 How long a wristband lasts': 'Ends after this long without=3 > Ends after this long in any=1',
  '3121 Clean the guest book': 'Let only b > In tags > Links must',
  '3122 Nine letters in a box for eight': 'The name of the guest=Bartholomew > Write it into',
  '3123 The note with the way back': 'Put a secret letter > What the guest types=AAAAAAAS > Send it',
  '3124 Guess the address': 'Places where it could be=12 > Somebody looks after 20 > Guess 500 times',
  '3125 Throw nonsense at a program': 'Keep what leads > Throw 5,000',
  '3126 It copies itself': 'Computers with the update=80 > Walls between > Until the evening',
  '3127 Rooms in a browser': 'Move “bank tab” > Move “passwords”*2 > Move “your files”*2',
  '3128 Three bad days': 'A disk that’s unplugged > Old copies are kept=1',
  '3129 An evening through the wall': 'Encrypt what > Hide the names > Fill everything',
  '3130 The quickest answer wins':
    'Secret numbers in the question=2 > False answers per question=2 > Ask 1,000 times',
  '3131 Put the rules in order':
    'Move rule 3 > Move rule 2 > Move rule 3 > Move rule 5 > Move rule 4 > Move rule 5',
  '3132 Who knows both?': 'Three helpers > I log in',
  '3133 Six letters, three of them real':
    'Publish a list > Put the newsletter > Put our seal > Ask others > Mark letters',
  '3134 Is that you?': 'Questions at night=40 > Type the number',
  '3135 48,000 euros, urgent': 'For new accounts > Over €10,000',
  '3136 What belongs in the night book?':
    'The time > Whose key > If it opened > The code that > Each step',
  '3137 An alarm that’s right 99% of the time': 'Only ring if a second > How sure the alarm has to be=2',
  '3138 Three people, two weeks': 'Compare each person > Ring above=6',
  '3139 Doors with nothing behind them': 'Doors with nothing=4 > What’s written on them=2 > 100 thieves',
  '3140 From the kitchen to the guest list':
    'Close office → copies > Close office → admin > Close files → guests > a mail to Hedda',
  '3141 Four diaries, two wrong clocks': 'Move the camera=11 > Move the clock of the Wi-Fi=60',
  '3142 The first hour': 'Wake Hedda > Pull the network > Copy memory > Change the passwords',
  '3143 A day, written down by others': 'Map app > Collect points',
  '3144 Who writes to whom': 'Take away Edda',
  '3145 The same label on every page':
    'A jar for each website > The news > Shoe shop > Dr. Moor > Loans',
  '3146 How many people look like you?': 'language > letter shapes > graphics > screen > version',
  '3147 A list without names': 'The age=2 > The postal code=2 > Show the pet',
  '3148 Two averages too many': 'Ask for the average > Leave out Kaspar > Ask for the average',
  '3149 Where the dots sleep': 'midnight to 6 > Round each place to=2',
  '3150 A shorter form':
    'Photo of the passport > Date of birth > Home address > Reason for the trip > Keep it=1',
  '3151 Ask a thousand people who may lie': 'How often the coin=50 > Guests who are asked=3',
  '3152 With Ben, without Ben': 'Noise=3 > The same question always',
  '3153 The code in pieces': 'Pieces that are handed out=5 > Pieces that are needed=3',
  '3154 The cave with two ways in': 'Ruben says > Five rounds > Ottilie says > Five rounds*2',
  '3155 The key that heals': 'and something fresh',
  '3156 The hotel that forgets':
    'Open the room > Breakfast > Over 18 > How full > Write to the front desk > The invoice',
}
// The simulators at the end of the interviews about agents and artificial intelligence
export const interviews = {
  'Forty thousand fish on one wall': 'Rows that fit into the cache=1 > Step*64',
  'The race car that stops writing': '8 more > Things put in=48',
  'Who’s been silent for five minutes?':
    'both neighbors > Take out key > Take out hat > Take out umbrella',
  'A crackle in the interpreter’s ear': 'One arrives*4',
  'Only the new tools are slow': 'Lockers=12 > Things=24',
  'Two thousand maps in a backpack':
    'Ask for lamp > Ask for hat > Ask for key > Ask for phone > Ask for book > Ask for lamp > Ask for hat > Ask for key > Ask for phone > Ask for book',
  'The next two free hours': 'From=1 > To=60',
  'You’re in place 18,204': 'Who’s in place=4 > Go left > It’s this one',
  'Five hundred diaries become one': 'How many of the best?=15 > A hundred more*20',
  'A dictionary on the wrist': 'only what’s used, in a chain > Words=2000',
  'From Tuesday to Friday, corrected': 'add up from day 1 > Day=8',
  'The elevator is broken again': 'a line > Play > wait 6500',
  'One guest, nineteen spellings':
    'Take the hat > It belongs to the key > Take the ring > It belongs to the key > Take the lamp > It belongs to the key > Take the drum > It belongs to the key > Take the book > It belongs to the key > Take the coin > It belongs to the key > Take the shoe > It belongs to the key',
  'The list that doesn’t fit on the phone': 'Lamps for each name=14 > Fingers=10',
  'Written all day, read once a year': 'never > Play > wait 7500',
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
  'The night shift': 'Sees everything > Step*60',
  'As few changes as possible': 'Dijkstra > Step*170',
  'Directions for a whole country': 'Traffic jam > Road from Dell to Hill > Step*14',
  'Two hundred stops before noon': 'Keep turning',
  'An opponent for the subway': 'Moves it looks ahead=4 > Column 4 > Column 3 > Column 5',
  'Everyone has an exam': 'More: Time slots*2 > Move the worst one*20 > Chem*3 > History',
  'Who gets the benefit?': 'No > Yes*3',
  'Forty robots, one hall': 'Plan the rest',
  'It stopped again': 'Gauge',
  'A dot in the tunnel': 'Trust in the sensor=40',
  'Elevators at nine': 'Tries something random=20 > 100 rounds*2',
  'When everything changes': 'Row 4, column 2 > Until it settles',
  'One red number among eighty': 'Add symbols',
  '64 drinks and a line': 'Most used first',
  'Your flight is canceled': 'Draw: No signal > Draw: Loading > Draw: First day',
  'Pills at eight': 'Lightness=30',
  'Clicks are up, readers are leaving': 'Visitors a day, each=2500 > Run it 100 times',
  'No space left on device': 'Empty it > Take app.log.1 > Pack it > Take export.csv > Delete export.csv',
  'A file for three, open to forty':
    'Ben, from the team may change it > A visitor may read it > A visitor may change it',
  'Many visitors, no customers': "cut -d' ' -f2 > sort > uniq -c > sort -rn > head -1",
  'A backup that nobody watches': 'Schedule=17 3 * * *',
  'The doors are closing':
    'Saved > Note 1, height 5 > Note 2, height 3 > Note 3, height 1 > Alarm > Note 1, height 6 > Note 2, height 6 > Note 3, height 6 > Note 4, height 6 > Play',
  'An order at 15 miles an hour': 'Busy city > Have the message read aloud',
  'The box on the wall':
    'Show me the words > wait 9000 > A word you saw=candle > Write down > That’s all I remember > candle > river > tiger > Compare the two ways',
  'A voice with one button': 'Frequent ones first > Suggest words > Next > Pick*4',
  'The wrong Maria': 'No double shifts > Better training > Better checklist > Better alarm',
  'Hands that may not touch': 'Watch someone > wait 700 > Resting, then > Rest for=0.6',
  'Twenty minutes more sleep': 'People in each group=120 > Run 20 more',
  'The village behind the ridge': 'Everyone sends packets > Homes=25 > How often each one is busy=20',
  'Three hundred guests, no addresses': 'An address is lent=0 > Visitors=200',
  'The shop moves on Thursday': 'Cut the keeping time=12 > Leave the old server on=12',
  'Where’s my bus?': 'skip it > Packets that get lost=15',
  'Charged twice on Friday': 'the bank is slow > More: The phone tries*2 > one key for the order',
  'Computer 4 in the library':
    'until you close > only with a click > Only through a lock > Hidden from scripts',
  'Eight in the evening':
    'runs when the page > is marked as important > as large as the screen > Lower pictures wait > The chat window',
  'A camera on the far barn': '5 GHz radio > Height of the masts=9 > Rain=50',
  'The school with one big network':
    'Agree on a tree > Cable between 1 and 2 > Cable between 4 and 5 > Shout once > One hop further*4',
  'Forty branches, one plan':
    '10.8: free > Move which office of the second company?/Lyon > 10.9: free > Move which office of the second company?/Porto > 10.10: free > Move which office of the second company?/Split > 10.11: free',
  'A detour for the hospital':
    'More: Lines > Each line works=0 > All in the same trench > All on the same socket > Switches over by itself',
  'The backup eats the phone calls': 'The backup lets everybody else',
  'Why is the copy so slow?': 'Window=6 > Connections at once=32',
  'A server for 100 players': 'Your ping=100 > Updates per second=2 > The server turns back time',
  'Three floors of servers': 'More: Switches below > More: Switches above*2',
  'The change that locked us out':
    'Undo by itself in 10 minutes > Switch to the new rules > Wait 5 minutes*2 > Read the new rules once more > Switch to the new rules',
  // Scalability, Security and Reliability
  'One ferry, one summer': 'People let in per minute=800 > Minutes to pay=2 > Servers=8',
  'Two minutes on television': '15 minutes > Add servers above=80',
  'Everybody looks at the sky':
    'Clear the edge > Browser=0 > Edge server=60 > Shop’s memory=30 > Shared cache=60',
  'The chat that forgets nothing': 'Keep on fast disks=6 > A drawer',
  'January second, 6 am': 'The loud one=1500 > Limit for each=510',
  'A visit without a waiting room':
    'Pretend > Block > Program > Change > Database > Read along > Mail > Pretend > Admin page > Deny > Climb',
  'City hall, without the line': 'Call back on the known number > Spare codes on paper',
  'The C that became an A':
    'Box office: Payroll > Box office: Prices > Box office: Mail > Support: Sell > Support: Payroll > Support: Prices > Finance: Sell > Finance: Refund > Finance: Mail > Marketing: Sell > Marketing: Payroll > Each job',
  'The camera above the crib':
    'In a vault that never hands it out > A million small keys, one per customer > Data=100',
  'Twelve digits on a gift card':
    'Clicks very fast > Never been here before > Ask for an account with a phone number',
  'The call that has to get through':
    'Second web server > Second database > Second payment partner > Send the mail later',
  'Friday, seven, and no pizza':
    'Processor of server 2 > Room temperature > Accounts so far > Lines of code > Requests a second > Share of errors > How long the slowest wait',
  'The gate stays down': 'Give up after=5 > Tonight, the partner',
  'Four thousand cash machines': 'It goes first to=1 > Then wait for=25 > Compare it with > Version 214',
  'The station that mustn’t go quiet': 'A copy every hour',
  // Web Applications
  'Two seats next to each other': 'A card needs at least=110 > auto-fill: keep them',
  'A street party in 14 fields': 'A sign-in lasts=2 > If it has run out',
  'Paint, and change your mind':
    'copy only the row > Row 1, square 1 > Row 1, square 2 > Row 2, square 3 > Row 3, square 4 > Row 4, square 1 > Row 4, square 2 > Row 2, square 5 > Row 3, square 6 > Undo*4',
  'The library that searches along': 'after a pause > Length of the pause=200',
  'Three dollars and a kind word': 'only from its own pages',
  'What’s for lunch?':
    'Pumpkin soup, the recipe=static > Who’s bringing what on Saturday=mixed > My dinners=mixed',
  // Cloud Computing
  'The line on opening night':
    'Updates of the system > Language and libraries > Your program > Fill the cache > Build a new image every=3',
  'An X-ray, no matter what': 'A second shop, just as big > The move has been practiced',
  'Two hundred years of newspapers':
    'Cut the photo into=4 > Computed spare pieces=2 > Three houses with disks. Press a disk to break it, or turn off a house./Light off',
  'Sixty bakeries, four in the morning':
    'I want this many=8 > Three machines with boxes. Press a box to stop it./Pull the plug > Somebody keeps comparing > wait 6000',
  'The dawn chorus':
    'Orders at 8 pm=5000 > Helpers at most=400 > Let the orders wait > Ten helpers share one connection',
  'The key on the whiteboard': 'Diaries > Backups*2 > the shop is broken into',
  'The bill after the launch': 'Promise this many machines=6',
  'One vote, once a year':
    'Network and firewall > Shop machines > Passwords and keys > Roles and rights > in another one > Rehearsals=1',
  'Where’s the nearest bike?': 'the order number',
  'The program from 1994':
    'Photos to move=400 > by truck, and the rest by line > Boxes with 80 TB each=6',
  // Docker and Kubernetes
  'Coffee, forty times a day': 'Distroless > Build in one box, run in another > .dockerignore',
  'A till in forty toy shops':
    'The next box gets a volume for its notes > Throw the box away > Save a note*3 > Throw the box away',
  'Thirty tickets a minute':
    'More: Copies > Ask each > Always keep > Roll the film > wait 4000 > A broken version > Roll the film > wait 4000 > New Linux > Roll the film > wait 4000',
  'Twelve teams in one house': 'the room > Close all holes > get deployments > list pods > get pods log',
  'Salt before seven': '15 min > Forbid',
  'Twenty to three, at the clinic':
    'More: Copies > Add pods > The door > Let Saturday begin > wait 7500',
  // Cloud-Native Architecture
  'Twelve hundred schools, four releases':
    '/photos: 100% > /search: 100% > /prices: 5% > Repair prices > /prices: 100% > /basket: 100% > /orders: 5% > Repair orders > /orders: 100% > /login: 100%',
  'The board in the control room':
    'Stock needs=2180 > Each call says how much time is left > Florists have a plan B',
  'Two million parcels a day': 'one per order number',
  'One patient, fourteen places':
    'Florists > Courier > Points > Search > Mail service > One key per customer > Search all shared drives > after 14 days > Days since=14',
  'Results at eight': 'From minute 12, let in=60 > For how long?=2',
  'Two banks become one':
    'No “latest” > Nobody runs as root > Everybody says how much memory > At least two copies > Exception > don’t let it in',
  'Ninety services, twelve people': 'A start-up > Tests and releases > Somebody else runs',
  // Compiler Design
  'The sales team writes its own rules': 'Program/Fog signal, all night > Runs per night=1',
  'One pattern, and the site stood still': '(a|aa)*b > Text=aaaaaaaaaaaaaaa',
  'Diesel or hybrid and under 20,000': 'More: Strength of +*2 > More: Strength of -*2',
  'Files from 8,000 strangers':
    'Sentence=(((((((((2))))))))) > Write down every result, and look it up next time',
  'The colors come later': 'Minnow code~flash(9)~flash(8)',
  'The price without the tax':
    'fog in line 2, number 1 > fog in line 3, number 2 > fog in line 11, number 1',
  'Types for 800,000 lines': 'Minnow code~flash(boat)~if boat != nothing {\n  flash(boat)\n}',
  'One rule, three places':
    'More: Machines*2 > Everybody meets at one shared draft > More: Improvements everybody wants*2',
  'Four hundred warnings a day':
    'Minnow code~dark(gap)~let spare = fog + 1\nfog = fog\nif 1 == 2 {\n  flash(gap)\n}\nif gap<fog {\n  dark(1)\n} else {\n  dark(1)\n}',
  'Twelve minutes for a report': 'flash(deep) > dark(near)',
  'Rain in five minutes': 'Rounds in one/2 > A second loop for the rest',
  'The meter in the basement': 'Line 12 > Line 13',
  'Standing still at eight': 'Places in the nursery=36 > Moves out after/3 cleanings',
  'Nine percent for free':
    'Minus > Negative numbers > Divisions > Huge numbers > “if” > Loops > Roll 100 programs > Repair it and go on > Roll 100 programs > Repair it and go on > Roll 100 programs',
  'A gift card that paid twice': 'Gap between reading and writing=0 > Shows in a season=7',
  'Faster computer and slower shop':
    'Key 1 > Wig > Key 2 > Sword > Key 3 > Fox mask > Lantern > Key 4 > Rope > Cape > Bell > Fish > Cup',
  'It freezes every other Tuesday': 'Ivo’s move*5 > Mara’s move*5',
  'The photo lab before Christmas': 'Places on the shelf=3',
  'Nine thousand prices before breakfast': 'At the same time=8 > As soon as one is done',
  'Three, two, one, sold':
    'Say where the answer goes > Give every wish a number > The window > Windows=8',
  'The counter that stopped the traffic': 'Everyone on their own > From one note to the next=4',
  'Four million bills before six': 'People who sew=10 > Two > Cut with a stencil',
  'Three programs and one shopping list': 'Stones=5 > Rounds before they come back=4',
  'Softer skin for 2,000 wedding photos': 'Rounds=3 > At the edge, only count neighbors that exist',
  'Four thousand microphones in the forest': 'Sorted first > All alike',
  'Tomorrow’s weather, too late': 'Threads that wait for a number=18',
  'Nine hundred million votes': 'Bowls for the same color=5',
  'Two million vans, every minute':
    'Scratches I can live with=40 > Is mine good? > Count up to me > Go to my place',
  'Forty cards at one hundred percent':
    'Leave the wall in the hall > Put neighbors side by side > Sort by path',
  'A helper for 6,000 nurses':
    'A free seat goes to the next one at once > Hand out memory page by page > Cards=2',
  'A thousand cards, and three hundred times faster': 'Around in a ring > Halls=8 > Step*14',
  'One release a month, and a sleepless night':
    'every day > A robot tests and packs > A way back, in 15 minutes',
  'Fifty-two minutes for a comma': 'and whoever uses it > money',
  'The tests that nobody believes': 'last cabin > map loads > free seats',
  'Forty projects and one lost key':
    'Which project?/arven/lift > the environment production > an hour > only the release',
  'A new way to pay for nine million phones': 'Guests in the new=34 > How long=30',
  'Two hundred teams, two hundred pipelines': 'Each change rides > An alarm > A button for',
  'Which of the eleven finals?': 'First words > Its message~First words~New words',
  'Friday, ten to five': 'after each commit > A commit every=4 > Days until=50',
  'A branch that’s three months old':
    'Cut after: Put songs > Cut after: A better > Cut after: Chords for the verse > Cut after: Chords for the chorus > Cut after: New poster',
  'Three versions, and one hole': 'the tag > Doors open at eight',
  'Main looks like last Thursday':
    'Tilda/commit > Kofi/commit > Tilda/push > Kofi/push > Kofi/pull > Kofi/push > Tilda/pull',
  'A key, on Sunday evening': 'Replace the key > Rewrite the history',
  'A million suitcases a day': 'Little work=5',
  'Nine hundred toll gates': 'The brain is away for=180 > A plan is valid for=240 > The hands skip',
  'Sixty million half-full carts':
    'Copy 3 has a bad day > A read waits for=2 > A write waits for=2 > Always ask all three',
  'Forty scripts between twelve systems': 'star > Lanes=12 > Helpers=12',
  'Who prints the paychecks?': 'and sleeps for=14 > The mirror compares the numbers of the locks',
  'The first steps of nine million children':
    'Pieces of the original=6 > Extra pieces=3 > Disk 1 > Disk 4 > Disk 8',
  'The playlist on Monday morning': 'Heavy keys that get split=2 > Split each into=8',
  'Four hundred dollars in Lagos': 'Close the minute after=3 > Correct it for another=3',
  'There can only be one “luna”':
    'Schedule/each row at home > Star names/copies everywhere > Accounts/copies everywhere > Flash counts/each for itself',
  'Eighty million fans and one goal': 'Tell all fans at once if a star has at most=3',
  'A house in sixty-one steps':
    'Money > Palma > Andes > “Alert the world” is step=4 > Step 1 fails > Step 2 fails > Step 3 fails > Step 4 fails',
  'Tickets in the tunnel': 'brought a block along > Numbers in a block=3',
  'Nine billion messages have to move':
    'Write to both > Copy the old things > Compare > Read from the new one > Stop writing to the old one',
  'Somebody else’s plan': 'Let through to the database at most=900',
  'Did the door open?': 'A random time up to that',
  'It was over before it began': 'Send a message*2',
  'I changed it, and it’s back': 'Write > Read > Let them catch up > Read',
  'One goal, three scoreboards': 'Kai saw/9.4 > Thabo saw/9.1',
  'The customer who’s bigger than all the others': 'Places per server=40',
  'Five buildings and one fire':
    'A write waits for=3 > A read asks=3 > Write > Read > Write > Read > Write > Read',
  'A new boss every evening': 'Cut the network > Run',
  'A wedding in one click':
    'Money > Palma > Andes > “Alert the world” is step=4 > Step 1 fails > Step 2 fails > Step 3 fails > Step 4 fails',
  'The same email eleven times': 'right away, with a number',
  'A packing list for thirty scouts': 'Left phone/milk > Right phone/milk*2 > Let them meet',
  'Five thousand servers, and who’s still there?':
    'asks one, chosen by chance > No answer? Let others ask, too=3 > Then only suspect it, for=4',
  'Eight countries and one lake of fish': 'Servers=7 > Liars among them=2 > Votes needed=5',
  'Slow, but only on Mondays at nine': 'Answer after at most=2 > After 45 ms, ask a second copy as well',
  'A wallet for nine million people':
    'Photo in Oslo at=80 > Photo in Cairo at=50 > Also count what was on its way',
  'Bronze for the wrong skier': 'Turn the 4 > Turn the 5 > Turn the 6 > Turn the 7 > Turn the 8',
  'It worked with two hundred guests': 'Cards=10 > the next two',
  'One of nine hundred changes': 'the first one > Play',
  'A scoreboard that can’t sit still':
    'Swap the 1 with the 2 > Swap the 1 with the 3 > Swap the 1 with the 4 > Swap the 1 with the 5 > Swap the 1 with the 6 > Swap the 2 with the 3 > Swap the 2 with the 4 > Swap the 2 with the 5 > Swap the 2 with the 6 > Swap the 3 with the 4 > Swap the 3 with the 5 > Swap the 3 with the 6 > Swap the 4 with the 5 > Swap the 4 with the 6 > Swap the 5 with the 6',
  'The night it never came back': 'the oldest one > Play',
  'Do we like the same music?': 'Ines > Play',
  'The unlucky one percent': 'Let card 1 decide > Let card 4 decide',
  'Two billion numbers before sunrise': 'Room on the table=5',
  'Eighty buses, and how many plugs?': 'Play',
  'The pipe in Mill Street': 'where you > Way to row 7, column 9',
  'Five thousand euros and a vet': 'Letters that the filter=99 > A second proof > Most that one=100',
  'Forty thousand talking thermometers':
    'Push it along=0 > This looks > the boat > Push it along=6 > This looks > twelve > Push it along=23 > This looks',
  'Nineteen thousand tickets, no network': 'Try 200 endings*6',
  'Comments with bold text, please':
    '< becomes > In a text box > quotes, too > In a link > only https > In a script > as a JSON',
  'The wedding video that kills the player':
    'Put a secret letter > What the guest types=AAAAAAAS > Send it',
  'The new bank account':
    'Publish a list > Put the newsletter > Put our seal > Ask others > Mark letters',
  'Three hundred alarms before breakfast': 'Only ring if a second > How sure the alarm has to be=2',
  'A gift for the city: two million bike rides': 'The age=2 > The postal code=2 > Show the pet',
  'A calendar that nobody else may read':
    'Pieces that are needed=2 > Pieces that were stolen=1 > People who can’t come=1',
  'The bridge is up': 'only the distance left > Play',
  'One telescope and forty wishes': 'is the shortest > Play',
  'Two weeks with paper on the floor':
    'Fill in row 2, place 5 > Fill in row 2, place 3 > Fill in row 2, place 4 > Fill in row 2, place 2 > Fill in row 3, place 4 > Fill in row 3, place 5 > Fill in row 4, place 2 > Fill in row 1, place 2 > Fill in row 4, place 1',
  'The holes between the words':
    'Go right > Go right > Go right > Go right > Go down > Go down > Go down > Go down',
}

// Software Architecture rehearsals
Object.assign(moves, {
  '2125 Workbench · End-to-end latency': 'First job (ms)=5 > Overlap (ms)=7 > Join work (ms)=1',
  '2126 Workbench · Tail latency': 'Jobs per turn=5 > Workers=8 > Waiting room=12',
  '2127 Workbench · Hardware adapter': 'Protected users=2 > Stable public API',
  '2128 Workbench · Degraded operation': 'Batch demand=14 > Reserved slots=6',
  '2129 Workbench · Break-even horizon': 'Periods=10 > Setup cost=25 > New cost per period=2',
  '2130 Workbench · Architecture spike': 'First check > Second check > Full rehearsal',
  '2131 Workbench · Decision records': 'Trial groups=2 > Alarm threshold (%)=9 > Watch trial alone',
  '2132 Workbench · Priority guarantee': 'Batch demand=14 > Reserved slots=5 > Urgent demand=5',
  '2133 Workbench · Single source of policy': 'Protected users=2 > Stable public API',
  '2134 Workbench · Information hiding': 'New writers=2 > New readers=4 > Read both formats',
  '2135 Workbench · Cohesion': 'Protected users=2 > Stable public API',
  '2136 Workbench · Dependency cycles': 'Protected users=1 > Stable public API',
  '2137 Workbench · Deep modules': 'First job (ms)=5 > Overlap (ms)=7 > Join work (ms)=1',
  '2138 Workbench · Change amplification': 'First check > Second check > Full rehearsal',
  '2139 Workbench · Accidental similarity': 'Periods=12 > Setup cost=28 > New cost per period=2',
  '2140 Workbench · Explicit units': 'New writers=2 > New readers=4 > Read both formats',
  '2141 Workbench · Deployment boundary': 'Periods=10 > Setup cost=30 > New cost per period=2',
  '2142 Workbench · Layering': 'Protected users=1 > Stable public API',
  '2143 Workbench · Open layers': 'First job (ms)=5 > Overlap (ms)=7 > Join work (ms)=1',
  '2144 Workbench · Vertical slices': 'Protected users=1 > Stable public API',
  '2145 Workbench · Owned schema': 'New writers=1 > New readers=4 > Read both formats',
  '2146 Workbench · Atomicity': 'Duplicate copies=3 > Remember IDs > Wait for gaps',
  '2147 Workbench · Dependency rules': 'Check scope > Check ownership',
  '2148 Workbench · Read and write paths': 'Jobs per turn=3 > Workers=8 > Waiting room=12',
  '2149 Workbench · Outbound port': 'Protected users=2 > Stable public API',
  '2150 Workbench · Inbound adapter': 'New writers=3 > New readers=4 > Read both formats',
  '2151 Workbench · Dependency inversion': 'Protected users=2 > Stable public API',
  '2152 Workbench · Composition root': 'First check > Second check > Full rehearsal',
  '2153 Workbench · Time as an input': 'First check > Second check > Full rehearsal',
  '2154 Workbench · Contract fidelity': 'New writers=1 > New readers=4 > Read both formats',
  '2155 Workbench · Functional core': 'Duplicate copies=4 > Remember IDs > Wait for gaps',
  '2156 Workbench · Side-effect isolation': 'Alarm threshold (%)=9 > Watch trial alone',
  '2157 Workbench · Context identity': 'Protected users=2 > Stable public API',
  '2158 Workbench · Ubiquitous language': 'Periods=11 > Setup cost=26 > New cost per period=2',
  '2159 Workbench · Event storming': 'Duplicate copies=4 > Remember IDs > Wait for gaps',
  '2160 Workbench · Context map': 'New writers=1 > New readers=4 > Read both formats',
  '2161 Workbench · Translation layer': 'Protected users=2 > Stable public API',
  '2162 Workbench · Shared kernel': 'First check > Second check > Full rehearsal',
  '2163 Workbench · Core domain': 'Periods=12 > Setup cost=24 > New cost per period=2',
  '2164 Workbench · Federated search': 'Jobs per turn=3 > Workers=8 > Waiting room=12',
  '2165 Workbench · Entity identity': 'Protected users=2 > Stable public API',
  '2166 Workbench · Value object': 'New writers=1 > New readers=4 > Read both formats',
  '2167 Workbench · Aggregate root': 'Check scope > Check ownership',
  '2168 Workbench · Contention boundary': 'Batch demand=14 > Reserved slots=6',
  '2169 Workbench · Optimistic concurrency': 'Remember IDs > Wait for gaps',
  '2170 Workbench · Domain refusal': 'First check > Second check > Full rehearsal',
  '2171 Workbench · Unit of work': 'Duplicate copies=4 > Remember IDs > Wait for gaps',
  '2172 Workbench · Timed reservation': 'Jobs per turn=3 > Workers=8 > Waiting room=12',
  '2173 Workbench · Task-shaped API': 'First job (ms)=5 > Overlap (ms)=7 > Join work (ms)=1',
  '2174 Workbench · Optional data': 'New writers=3 > New readers=4 > Read both formats',
  '2175 Workbench · Unknown states': 'First check > Second check > Full rehearsal',
  '2176 Workbench · Semantic compatibility': 'Alarm threshold (%)=9 > Watch trial alone',
  '2177 Workbench · Keyset paging': 'Jobs per turn=4 > Workers=8 > Waiting room=12',
  '2178 Workbench · Idempotency': 'Duplicate copies=3 > Remember IDs > Wait for gaps',
  '2179 Workbench · Expand and contract': 'New writers=2 > New readers=4 > Read both formats',
  '2180 Workbench · Rolling compatibility': 'New writers=3 > New readers=4 > Read both formats',
  '2181 Workbench · Source of truth': 'Protected users=2 > Stable public API',
  '2182 Workbench · Materialized view': 'Periods=11 > Setup cost=29 > New cost per period=2',
  '2183 Workbench · Read your writes': 'Jobs per turn=6 > Workers=8 > Waiting room=12',
  '2184 Workbench · Cache scope': 'Check scope > Check ownership',
  '2185 Workbench · Index rebuild': 'Trial groups=2 > Alarm threshold (%)=9 > Watch trial alone',
  '2186 Workbench · Compensation': 'Duplicate copies=3 > Remember IDs > Wait for gaps',
  '2187 Workbench · Reconciliation': 'First check > Second check > Full rehearsal',
  '2188 Workbench · Conditional checkout': 'Overlap (ms)=7 > Join work (ms)=1',
  '2189 Workbench · Commands and facts': 'Protected users=2 > Stable public API',
  '2190 Workbench · Transactional outbox': 'Duplicate copies=3 > Remember IDs > Wait for gaps',
  '2191 Workbench · Idempotent consumer': 'Duplicate copies=4 > Remember IDs > Wait for gaps',
  '2192 Workbench · Event order': 'Jobs per turn=3 > Workers=8 > Waiting room=12',
  '2193 Workbench · Process manager': 'Protected users=2 > Stable public API',
  '2194 Workbench · Safe replay': 'Alarm threshold (%)=9 > Watch trial alone',
  '2195 Workbench · Failure quarantine': 'Batch demand=14 > Reserved slots=3 > Urgent demand=3',
  '2196 Workbench · Recovery capacity': 'Jobs per turn=3 > Workers=8 > Waiting room=12',
  '2197 Workbench · Pipes and filters': 'First job (ms)=5 > Overlap (ms)=7 > Join work (ms)=1',
  '2198 Workbench · Bottleneck rate': 'Jobs per turn=5 > Workers=8 > Waiting room=12',
  '2199 Workbench · Microkernel': 'New writers=1 > New readers=4 > Read both formats',
  '2200 Workbench · Failure isolation': 'Batch demand=14 > Reserved slots=3 > Urgent demand=3',
  '2201 Workbench · Blackboard': 'Remember IDs > Wait for gaps',
  '2202 Workbench · Rendering boundary': 'Periods=11 > Setup cost=28 > New cost per period=2',
  '2203 Workbench · Windowed processing': 'Jobs per turn=6 > Workers=8 > Waiting room=12',
  '2204 Workbench · Hybrid architecture': 'Batch demand=14 > Reserved slots=7 > Urgent demand=7',
  '2205 Workbench · Service extraction': 'Periods=10 > Setup cost=24 > New cost per period=2',
  '2206 Workbench · Remote call semantics': 'First job (ms)=5 > Overlap (ms)=7 > Join work (ms)=1',
  '2207 Workbench · Batch requests': 'Jobs per turn=6 > Workers=8 > Waiting room=12',
  '2208 Workbench · Backend for frontend': 'Protected users=1 > Stable public API',
  '2209 Workbench · Distributed monolith': 'New writers=2 > New readers=4 > Read both formats',
  '2210 Workbench · Job resource': 'Duplicate copies=3 > Remember IDs > Wait for gaps',
  '2211 Workbench · Sidecar overhead': 'Batch demand=14 > Reserved slots=4 > Urgent demand=4',
  '2212 Workbench · Regional configuration': 'Alarm threshold (%)=9 > Watch trial alone',
  '2213 Workbench · Critical path': 'Overlap (ms)=7 > Join work (ms)=1',
  '2214 Workbench · Deadline propagation': 'First job (ms)=4 > Overlap (ms)=7 > Join work (ms)=1',
  '2215 Workbench · Retry amplification': 'Jobs per turn=6 > Workers=8 > Waiting room=12',
  '2216 Workbench · Circuit breaker': 'Batch demand=14 > Reserved slots=4 > Urgent demand=4',
  '2217 Workbench · Capacity isolation': 'Batch demand=14 > Reserved slots=5 > Urgent demand=5',
  '2218 Workbench · Backpressure': 'Jobs per turn=5 > Workers=8 > Waiting room=12',
  '2219 Workbench · Graceful degradation': 'Trial groups=2 > Alarm threshold (%)=9 > Watch trial alone',
  '2220 Workbench · Drain time': 'Jobs per turn=3 > Workers=8 > Waiting room=12',
  '2221 Workbench · Tenant scope': 'Check scope > Check ownership',
  '2222 Workbench · Time-limited permission': 'Check scope > Check ownership',
  '2223 Workbench · Object authorization': 'First check > Second check > Full rehearsal',
  '2224 Workbench · Background identity': 'Duplicate copies=1 > Remember IDs > Wait for gaps',
  '2225 Workbench · Fair sharing': 'Batch demand=14 > Reserved slots=3 > Urgent demand=3',
  '2226 Workbench · Audit trail': 'Check scope > Check ownership',
  '2227 Workbench · Data lifecycle': 'Protected users=2 > Stable public API',
  '2228 Workbench · Controlled sharing': 'Check scope > Check ownership',
  '2229 Workbench · Architecture checks': 'Protected users=2 > Stable public API',
  '2230 Workbench · Consumer contracts': 'New writers=2 > New readers=4 > Read both formats',
  '2231 Workbench · Queue tracing': 'Jobs per turn=6 > Workers=8 > Waiting room=12',
  '2232 Workbench · Metric cardinality': 'Periods=9 > Setup cost=30 > New cost per period=2',
  '2233 Workbench · Error budget': 'Trial groups=2 > Alarm threshold (%)=9 > Watch trial alone',
  '2234 Workbench · Fault rehearsal': 'Batch demand=14 > Reserved slots=7 > Urgent demand=7',
  '2235 Workbench · Evidence coverage': 'First check > Second check > Full rehearsal',
  '2236 Workbench · Strangler migration': 'Protected users=1 > Stable public API',
  '2237 Workbench · Branch by abstraction': 'New writers=3 > New readers=4 > Read both formats',
  '2238 Workbench · Shadow execution': 'Alarm threshold (%)=9 > Watch trial alone',
  '2239 Workbench · Incremental backfill': 'Jobs per turn=6 > Workers=8 > Waiting room=12',
  '2240 Workbench · Write authority': 'Duplicate copies=1 > Remember IDs > Wait for gaps',
  '2241 Workbench · Recoverable releases': 'New writers=1 > New readers=4 > Read both formats',
  '2242 Workbench · Decommissioning': 'First check > Second check > Full rehearsal',
  '2243 Workbench · Conway’s law': 'Protected users=2 > Stable public API',
  '2244 Workbench · End-to-end ownership': 'Batch demand=14 > Reserved slots=7 > Urgent demand=7',
  '2245 Workbench · Platform as product': 'Periods=10 > Setup cost=29 > New cost per period=2',
  '2246 Workbench · Team interaction': 'Jobs per turn=5 > Workers=8 > Waiting room=12',
  '2247 Workbench · Proposal review': 'First job (ms)=4 > Overlap (ms)=7 > Join work (ms)=1',
  '2248 Workbench · Debt interest': 'Periods=9 > Setup cost=25 > New cost per period=2',
  '2249 Workbench · Operational ownership': 'Remember IDs > Wait for gaps',
  '2250 Workbench · Resource constraints': 'First check > Second check > Full rehearsal',
  '2251 Workbench · Architecture views': 'Protected users=2 > Stable public API',
  '2252 Workbench · Escrow allocation': 'Batch demand=14 > Reserved slots=5 > Urgent demand=5',
  '2253 Workbench · Partner boundary': 'New writers=1 > New readers=4 > Read both formats',
  '2254 Workbench · Demand feedback': 'Jobs per turn=5 > Workers=8 > Waiting room=12',
  '2255 Workbench · Risk-based review': 'First check > Second check > Full rehearsal',
  '2256 Workbench · Release criteria': 'Alarm threshold (%)=9 > Watch trial alone',
})
Object.assign(interviews, {
  'Two sailings, one ramp': 'Batch demand=14 > Reserved slots=7 > Urgent demand=7',
  'Trays at the kiosk': 'New writers=3 > New readers=4 > Read both formats',
  'One seat, two box offices': 'Jobs per turn=4 > Workers=8 > Waiting room=12',
  'A second supplier by Friday': 'Trial groups=2 > Alarm threshold (%)=9 > Watch trial alone',
  'Many growers, one search': 'Jobs per turn=4 > Workers=8 > Waiting room=12',
  'The last climbing place': 'Jobs per turn=4 > Workers=8 > Waiting room=12',
  'A fleet stranded halfway': 'New writers=1 > New readers=4 > Read both formats',
  'The exam equipment desk': 'Overlap (ms)=7 > Join work (ms)=1',
  'Bouquets promised by noon': 'Jobs per turn=4 > Workers=8 > Waiting room=12',
  'Radio that stays on air': 'Batch demand=14 > Reserved slots=4 > Urgent demand=4',
  'Two cities, one payment rule': 'Trial groups=2 > Alarm threshold (%)=9 > Watch trial alone',
  'Printing through a failure': 'Jobs per turn=4 > Workers=8 > Waiting room=12',
  'Three schools in one concert': 'Check scope > Check ownership',
  'Green checks, angry customers': 'First check > Second check > Full rehearsal',
  'The final legacy departure': 'First check > Second check > Full rehearsal',
  'Corrections under deadline': 'Duplicate copies=3 > Remember IDs > Wait for gaps',
  'Island routes at dawn': 'Trial groups=2 > Alarm threshold (%)=9 > Watch trial alone',
})

// Neural Networks. Pin a reference point for each comparison.
Object.assign(moves, {
  '2265 Lab · A pixel casts a vote': 'brightness=8 > weight=8 > Pin result',
  '2266 Lab · A second sensor': 'light=2 > noise=4 > Pin result',
  '2267 Lab · The quiet offset': 'evidence=3 > bias=6 > Pin result',
  '2268 Lab · A line through the parts': 'height=6 > tilt=6 > Pin result',
  '2269 Lab · Crossing the threshold': 'score=4 > threshold=5 > Pin result',
  '2270 Lab · Room for sensor error': 'score=7 > label=3 > Pin result',
  '2271 Lab · A correction after a miss': 'feature=8 > rate=2 > Pin result',
  '2272 Lab · Why a diagonal pair wins': 'left=8 > right=0 > Pin result',
  '2273 Lab · Layers that collapse': 'input value=6 > gain=8 > Pin result',
  '2274 Lab · A hinge called ReLU': 'position=6 > hinge=4 > Pin result',
  '2275 Lab · Keeping a small slope': 'signal=0 > leak=2 > Pin result',
  '2276 Lab · Smooth gates': 'logit=5 > gain=0 > Pin result',
  '2277 Lab · A centered signal': 'current=2 > offset=6 > Pin result',
  '2278 Lab · Bending a response twice': 'distance=6 > span=2 > Pin result',
  '2279 Lab · A window of attention': 'hour=3 > center=6 > Pin result',
  '2280 Lab · Folding a line repeatedly': 'coordinate=1 > depth=0 > Pin result',
  '2281 Lab · From pixels to positions': 'row=0 > column=8 > Pin result',
  '2282 Lab · Inside one dot product': 'first=6 > second=2 > Pin result',
  '2283 Lab · Counting dense parameters': 'inputs=1 > outputs=1 > Pin result',
  '2284 Lab · Batch arithmetic': 'examples=0 > width=8 > Pin result',
  '2285 Lab · Sharing a bias': 'row value=6 > bias=2 > Pin result',
  '2286 Lab · A bottleneck in the middle': 'channels=1 > rank=3 > Pin result',
  '2287 Lab · Two paths become one': 'shared=6 > branch=0 > Pin result',
  '2288 Lab · Caching activations': 'batch=2 > layers=1 > Pin result',
  '2289 Lab · A loss with units': 'prediction=2 > target=4 > Pin result',
  '2290 Lab · The cost of an outlier': 'estimate=4 > outlier=8 > Pin result',
  '2291 Lab · A softer transition': 'error=7 > delta=1 > Pin result',
  '2292 Lab · Paying for confidence': 'probability=4 > positive share=4 > Pin result',
  '2293 Lab · Competing scores': 'winner=6 > rival=6 > Pin result',
  '2294 Lab · Keeping exponentials finite': 'base=0 > gap=4 > Pin result',
  '2295 Lab · Soft targets': 'confidence=8 > smoothing=0 > Pin result',
  '2296 Lab · Learning with unequal costs': 'recall=2 > miss cost=0 > Pin result',
  '2297 Lab · A slope from two runs': 'point=6 > step size=0 > Pin result',
  '2298 Lab · A centered gradient check': 'point=6 > epsilon=0 > Pin result',
  '2299 Lab · One link in the chain': 'weight=6 > feature=6 > Pin result',
  '2300 Lab · Back through a sigmoid': 'logit=4 > incoming=8 > Pin result',
  '2301 Lab · When branches meet': 'feature=6 > side weight=0 > Pin result',
  '2302 Lab · Sharing across a batch': 'first error=2 > last error=5 > Pin result',
  '2303 Lab · The softmax shortcut': 'logit=4 > classes=0 > Pin result',
  '2304 Lab · How far a signal travels': 'factor=4 > layers=8 > Pin result',
  '2305 Lab · A step downhill': 'rate=2 > weight=8 > Pin result',
  '2306 Lab · Walking a narrow valley': 'rate=2 > curvature=8 > Pin result',
  '2307 Lab · Momentum remembers': 'gradient=3 > decay=8 > Pin result',
  '2308 Lab · Scaling by past squares': 'gradient=5 > history=0 > Pin result',
  '2309 Lab · Adam starts from zero': 'steps=0 > beta=8 > Pin result',
  '2310 Lab · Weight decay in isolation': 'decay=8 > steps=0 > Pin result',
  '2311 Lab · A gradual warmup': 'step=2 > warmup=1 > Pin result',
  '2312 Lab · Restarting on a cosine': 'step=2 > period=1 > Pin result',
  '2313 Lab · Random beginnings': 'inputs=0 > spread=3 > Pin result',
  '2314 Lab · Balancing both directions': 'fan in=0 > fan out=3 > Pin result',
  '2315 Lab · Starting rectifiers': 'width=3 > leak=0 > Pin result',
  '2316 Lab · A batch sets the scale': 'item=5 > neighbor=0 > Pin result',
  '2317 Lab · Scale within one token': 'feature=6 > gain=2 > Pin result',
  '2318 Lab · A shortcut for gradients': 'branch slope=4 > depth=8 > Pin result',
  '2319 Lab · Clipping one vector': 'horizontal=4 > limit=2 > Pin result',
  '2320 Lab · A moving reference': 'batch mean=2 > momentum=4 > Pin result',
  '2321 Lab · Partition by source': 'photos=0 > train share=4 > Pin result',
  '2322 Lab · Watching the gap': 'epoch=2 > penalty=8 > Pin result',
  '2323 Lab · Saving the best epoch': 'wait=1 > tolerance=0 > Pin result',
  '2324 Lab · Dropping a feature': 'activation=4 > keep=1 > Pin result',
  '2325 Lab · Shrinking a coefficient': 'weight=7 > strength=0 > Pin result',
  '2326 Lab · Mixing two examples': 'fraction=2 > other label=0 > Pin result',
  '2327 Lab · Averaging predictors': 'models=7 > correlation=0 > Pin result',
  '2328 Lab · Rare examples in a batch': 'batch=0 > prevalence=0 > Pin result',
  '2329 Lab · Sliding one filter': 'shift=3 > center=0 > Pin result',
  '2330 Lab · Detecting an edge': 'left=8 > right=0 > Pin result',
  '2331 Lab · Counting valid windows': 'size=0 > stride=1 > Pin result',
  '2332 Lab · Borders and padding': 'size=2 > padding=2 > Pin result',
  '2333 Lab · A wider field of view': 'dilation=1 > taps=1 > Pin result',
  '2334 Lab · Pooling a highlight': 'peak=8 > background=0 > Pin result',
  '2335 Lab · Mixing color channels': 'red=2 > green=2 > Pin result',
  '2336 Lab · Splitting a convolution': 'channels=1 > outputs=1 > Pin result',
  '2337 Lab · Seeing across layers': 'depth=2 > stride=0 > Pin result',
  '2338 Lab · From a map to one vote': 'bright=2 > area=0 > Pin result',
  '2339 Lab · Finding overlap': 'shift=1 > side=2 > Pin result',
  '2340 Lab · Removing duplicates': 'overlap=5 > threshold=4 > Pin result',
  '2341 Lab · Scoring a mask': 'hits=5 > extra=0 > Pin result',
  '2342 Lab · Upsampling between pixels': 'position=2 > right=7 > Pin result',
  '2343 Lab · Freezing a feature extractor': 'blocks=0 > width=3 > Pin result',
  '2344 Lab · Turning an image into tokens': 'patch=1 > side=2 > Pin result',
  '2345 Lab · A running state': 'previous=6 > input value=2 > Pin result',
  '2346 Lab · The echo of a word': 'steps=8 > retention=7 > Pin result',
  '2347 Lab · Order matters': 'first=2 > second=6 > Pin result',
  '2348 Lab · Writing an LSTM cell': 'forget=4 > write=8 > Pin result',
  '2349 Lab · Exposing a stored value': 'memory=8 > gate=0 > Pin result',
  '2350 Lab · A GRU interpolates': 'update=8 > candidate=2 > Pin result',
  '2351 Lab · Cutting the backward path': 'lag=5 > window=3 > Pin result',
  '2352 Lab · Padding variable lengths': 'valid=2 > total=0 > Pin result',
  '2353 Lab · A learned lookup table': 'words=1 > width=3 > Pin result',
  '2354 Lab · Comparing directions': 'horizontal=5 > vertical=1 > Pin result',
  '2355 Lab · Scaling a dot product': 'dot=6 > width=0 > Pin result',
  '2356 Lab · Routing values': 'match=4 > value=8 > Pin result',
  '2357 Lab · Hiding future words': 'position=7 > future score=0 > Pin result',
  '2358 Lab · Separating heads': 'heads=1 > units=7 > Pin result',
  '2359 Lab · Relative position in a rotation': 'distance=1 > frequency=0 > Pin result',
  '2360 Lab · A decoder remembers keys': 'tokens=1 > layers=3 > Pin result',
  '2361 Lab · An encoder and a decoder': 'input value=8 > gain=4 > Pin result',
  '2362 Lab · A denoising objective': 'signal=6 > noise=4 > Pin result',
  '2363 Lab · Sampling through noise': 'mean=6 > deviation=0 > Pin result',
  '2364 Lab · The price of a private code': 'mean=4 > variance=3 > Pin result',
  '2365 Lab · Balancing the latent objective': 'distortion=2 > beta=2 > Pin result',
  '2366 Lab · Learning from a discriminator': 'logit=2 > batch=0 > Pin result',
  '2367 Lab · Adding diffusion noise': 'retained=0 > noise=8 > Pin result',
  '2368 Lab · Recovering a clean estimate': 'retained=0 > estimate=5 > Pin result',
  '2369 Lab · Accuracy hides rare misses': 'missed=8 > false alerts=0 > Pin result',
  '2370 Lab · Who enters the queue': 'hits=7 > false alerts=1 > Pin result',
  '2371 Lab · Coverage of real events': 'hits=8 > unseen=1 > Pin result',
  '2372 Lab · A harmonic compromise': 'precision=1 > recall=7 > Pin result',
  '2373 Lab · Ordering positive pairs': 'positive=6 > offset=4 > Pin result',
  '2374 Lab · Calibrating a bucket': 'predicted=7 > observed=5 > Pin result',
  '2375 Lab · Where the average fails': 'minority=0 > group score=0 > Pin result',
  '2376 Lab · How much evidence is enough': 'samples=0 > rate=4 > Pin result',
  '2377 Lab · Accumulating small batches': 'microbatch=1 > steps=7 > Pin result',
  '2378 Lab · Memory for Adam': 'millions=3 > bytes each=2 > Pin result',
  '2379 Lab · Recomputing a segment': 'layers=7 > segment=1 > Pin result',
  '2380 Lab · Quantizing a weight': 'weight=8 > scale=0 > Pin result',
  '2381 Lab · Pruning for a budget': 'threshold=2 > copies=0 > Pin result',
  '2382 Lab · Teaching a smaller model': 'gap=8 > temperature=0 > Pin result',
  '2383 Lab · Throughput meets latency': 'batch=0 > per item=1 > Pin result',
  '2384 Lab · A second model on standby': 'fraction=1 > slow ms=6 > Pin result',
  '2385 Lab · Watching for drift': 'new share=1 > older error=2 > Pin result',
  '2386 Lab · A release with a fallback': 'traffic=1 > candidate=4 > Pin result',
})
Object.assign(interviews, {
  'The jammed loading dock': 'left=8 > right=0 > Pin result',
  'Rush hour, twice': 'hour=3 > center=6 > Pin result',
  'The tiny recommender': 'channels=1 > rank=3 > Pin result',
  'Parcel triage': 'recall=2 > miss cost=0 > Pin result',
  'A faulty backward pass': 'point=6 > epsilon=0 > Pin result',
  'The runaway trainer': 'rate=2 > curvature=8 > Pin result',
  'Night shift mismatch': 'item=5 > neighbor=0 > Pin result',
  'Wildlife without leakage': 'photos=0 > train share=4 > Pin result',
  'The camera power limit': 'channels=1 > outputs=1 > Pin result',
  'Bicycles at the curb': 'shift=1 > side=2 > Pin result',
  'The disappearing cue': 'lag=5 > window=3 > Pin result',
  'The clairvoyant captioner': 'position=7 > future score=0 > Pin result',
  'Faint details in a restoration': 'retained=0 > estimate=5 > Pin result',
  'Can we trust the score?': 'predicted=7 > observed=5 > Pin result',
  'The Friday launch': 'traffic=1 > candidate=4 > Pin result',
})

Object.assign(moves, {
  '2387 Lab · When white loses detail': 'exposure ms=3 > light=5 > Pin result',
  '2388 Lab · Counting photons in the dark': 'electrons=7 > read noise=1 > Pin result',
  '2389 Lab · How long is the streak?': 'speed px s=4 > shutter ms=1 > Pin result',
  '2390 Lab · Filling the missing green': 'green left=2 > green right=6 > Pin result',
  '2391 Lab · Neutral light and channel gains': 'red=7 > gray red=2 > Pin result',
  '2392 Lab · Averaging light instead of codes': 'dark code=0 > bright code=8 > Pin result',
  '2393 Lab · Stair steps in the sky': 'level=4 > bits=1 > Pin result',
  '2394 Lab · Stripes that reverse direction': 'cycles=6 > samples=4 > Pin result',
  '2395 Lab · A pixel between neighbors': 'offset pct=4 > right=8 > Pin result',
  '2396 Lab · An exact area resize': 'bright width=2 > cell width=5 > Pin result',
  '2397 Lab · A weighted window': 'center=8 > center weight=1 > Pin result',
  '2398 Lab · Gaussian falloff': 'distance=2 > sigma=1 > Pin result',
  '2399 Lab · A median against dust': 'impulse=8 > neighbor=2 > Pin result',
  '2400 Lab · The edge a blur should spare': 'contrast=4 > range sigma=1 > Pin result',
  '2401 Lab · Sharpening without halos': 'strength=2 > pixel=4 > Pin result',
  '2402 Lab · Which way does brightness rise?': 'right=6 > left=1 > Pin result',
  '2403 Lab · Sobel on a slanted contour': 'gradient x=7 > gradient y=8 > Pin result',
  '2404 Lab · Thinning the ridge': 'peak=5 > next sample=6 > Pin result',
  '2405 Lab · Following faint edges': 'weak=4 > low=3 > Pin result',
  '2406 Lab · A valley in the histogram': 'cutoff=3 > middle=4 > Pin result',
  '2407 Lab · Opening a noisy mask': 'width=4 > radius=2 > Pin result',
  '2408 Lab · Closing the broken outline': 'gap=5 > radius=3 > Pin result',
  '2409 Lab · Locating a connected component': 'right area=1 > right x=6 > Pin result',
  '2410 Lab · Projecting through a pinhole': 'offset cm=6 > depth cm=2 > Pin result',
  '2411 Lab · How wide is the view?': 'sensor mm=4 > focal mm=0 > Pin result',
  '2412 Lab · The vanishing ruler': 'height cm=2 > range cm=3 > Pin result',
  '2413 Lab · Moving the principal point': 'crop left=4 > scale pct=3 > Pin result',
  '2414 Lab · Straight lines that bow': 'radius pct=8 > k percent=1 > Pin result',
  '2415 Lab · Rotating around the right pivot': 'degrees=6 > offset=5 > Pin result',
  '2416 Lab · A plane in perspective': 'column=8 > tilt=6 > Pin result',
  '2417 Lab · Judging a calibration': 'corner error=6 > good corners=1 > Pin result',
  '2418 Lab · A corner worth following': 'axis x=8 > axis y=0 > Pin result',
  '2419 Lab · Searching across scales': 'octave=3 > base radius=1 > Pin result',
  '2420 Lab · Orienting a patch': 'gradient deg=1 > reference deg=7 > Pin result',
  '2421 Lab · A descriptor of small comparisons': 'first byte=0 > other byte=0 > Pin result',
  '2422 Lab · A second-best match': 'best=1 > runner up=3 > Pin result',
  '2423 Lab · Consensus amid false matches': 'inliers pct=3 > draws=6 > Pin result',
  '2424 Lab · A vote for a straight line': 'angle=6 > column=2 > Pin result',
  '2425 Lab · Hiding a panorama seam': 'position=2 > overlap=3 > Pin result',
  '2426 Lab · Flattening the search': 'row shift=1 > tolerance=1 > Pin result',
  '2427 Lab · Distance from disparity': 'disparity=3 > baseline cm=4 > Pin result',
  '2428 Lab · Which patch matches?': 'candidate=2 > brightness=0 > Pin result',
  '2429 Lab · Subpixel refinement': 'left cost=1 > right cost=6 > Pin result',
  '2430 Lab · Seeing behind an obstacle': 'near shift=4 > far shift=3 > Pin result',
  '2431 Lab · Depth error at a distance': 'shift px=0 > error tenths=0 > Pin result',
  '2432 Lab · Lifting a pixel into 3D': 'column=2 > depth m=2 > Pin result',
  '2433 Lab · Merging two depth estimates': 'first cm=7 > uncertainty=1 > Pin result',
  '2434 Lab · How far between frames?': 'speed px s=5 > fps=4 > Pin result',
  '2435 Lab · Brightness constancy': 'time change=2 > spatial slope=3 > Pin result',
  '2436 Lab · The aperture problem': 'along edge=0 > across edge=2 > Pin result',
  '2437 Lab · One velocity for a window': 'slope=5 > change=2 > Pin result',
  '2438 Lab · Coarse to fine flow': 'jump=5 > halvings=3 > Pin result',
  '2439 Lab · Predict through a missing frame': 'frames=5 > velocity=1 > Pin result',
  '2440 Lab · A Kalman correction': 'pred var=7 > sensor var=1 > Pin result',
  '2441 Lab · Two tracks cross': 'first=7 > second=1 > Pin result',
  '2442 Lab · One kernel across a row': 'middle=8 > stride=0 > Pin result',
  '2443 Lab · How many parameters fit?': 'channels=2 > filters=3 > Pin result',
  '2444 Lab · How much context reaches a unit?': 'layers=2 > dilation=1 > Pin result',
  '2445 Lab · The cost of early pooling': 'side=3 > pool=1 > Pin result',
  '2446 Lab · A spatial average can hide a clue': 'hot cells=0 > side=1 > Pin result',
  '2447 Lab · Patches become tokens': 'side=2 > patch=3 > Pin result',
  '2448 Lab · Which patch gets attention?': 'key score=6 > rivals=6 > Pin result',
  '2449 Lab · Decoding an anchor box': 'center delta=6 > anchor width=6 > Pin result',
  '2450 Lab · Overlap over union': 'shift=4 > width=6 > Pin result',
  '2451 Lab · Suppressing duplicate detections': 'overlap pct=5 > threshold pct=5 > Pin result',
  '2452 Lab · Where did the padding go?': 'row=4 > padding=2 > Pin result',
  '2453 Lab · A foreground mask from logits': 'score=4 > threshold pct=6 > Pin result',
  '2454 Lab · Did the masks agree?': 'shared=8 > predicted=2 > Pin result',
  '2455 Lab · Splitting touching objects': 'column=3 > right seed=2 > Pin result',
  '2456 Lab · Measuring a boundary miss': 'distance=5 > tolerance=2 > Pin result',
  '2457 Lab · One object, one vote': 'duplicates=4 > missed=0 > Pin result',
  '2458 Lab · The order behind average precision': 'first false=0 > second false=8 > Pin result',
  '2459 Lab · Rare classes and macro averages': 'small hits=8 > large hits=0 > Pin result',
  '2460 Lab · Leakage across adjacent frames': 'frames=8 > train pct=4 > Pin result',
  '2461 Lab · Calibration after sunset': 'confidence=7 > correct=5 > Pin result',
  '2462 Lab · The queue behind a live camera': 'compute ms=6 > frame ms=4 > Pin result',
  '2463 Lab · A release budget for failures': 'misses=1 > false alerts=6 > Pin result',
})

Object.assign(interviews, {
  'The unreadable parcel label': 'speed px s=4 > shutter ms=1 > Pin result',
  'The phantom fence': 'cycles=6 > samples=4 > Pin result',
  'Dust or a missing stroke': 'width=4 > radius=2 > Pin result',
  'A shelf map that bends': 'corner error=6 > good corners=1 > Pin result',
  'The mural panorama': 'inliers pct=3 > draws=6 > Pin result',
  'A depth rig at dusk': 'shift px=0 > error tenths=0 > Pin result',
  'Runners at the finish': 'first=7 > second=1 > Pin result',
  'Scratches versus patch size': 'side=2 > patch=3 > Pin result',
  'Counting fruit in a crate': 'overlap pct=5 > threshold pct=5 > Pin result',
  'A dashboard two seconds late': 'compute ms=6 > frame ms=4 > Pin result',
})

Object.assign(moves, {
  '2464 Lab · The shelf that gets the click': 'opens=2 > views=3 > Pin result',
  '2465 Lab · A blank in the reading log': 'seen=7 > catalog=1 > Pin result',
  '2466 Lab · Beyond the first tap': 'opens=6 > finish pct=2 > Pin result',
  '2467 Lab · Confidence from repeated reads': 'reads=3 > strength=1 > Pin result',
  '2468 Lab · When interests fade': 'days=3 > half life=2 > Pin result',
  '2469 Lab · A fair start for a new book': 'saves=6 > prior size=3 > Pin result',
  '2470 Lab · The popularity feedback loop': 'share pct=1 > extra views=7 > Pin result',
  '2471 Lab · A profile made of tags': 'mystery=6 > nature=2 > Pin result',
  '2472 Lab · A rare clue in a description': 'mentions=2 > documents=1 > Pin result',
  '2473 Lab · Scoring a book with a dot product': 'travel=2 > history=6 > Pin result',
  '2474 Lab · Direction instead of size': 'mystery=5 > science=1 > Pin result',
  '2475 Lab · A session changes the plan': 'recent pct=6 > session=5 > Pin result',
  '2476 Lab · A dislike has a direction': 'likes=3 > dislikes=5 > Pin result',
  '2477 Lab · A title with no readers': 'events=2 > content=4 > Pin result',
  '2478 Lab · Two readers in a sparse catalog': 'shared=3 > unique=2 > Pin result',
  '2479 Lab · Which titles travel together?': 'together=6 > readers b=3 > Pin result',
  '2480 Lab · Taking a generous rater seriously': 'stars=6 > usual=5 > Pin result',
  '2481 Lab · When tastes run opposite': 'first=2 > second=6 > Pin result',
  '2482 Lab · A vote weighted by similarity': 'weight=1 > rating=2 > Pin result',
  '2483 Lab · Shrinking a fragile resemblance': 'overlap=1 > penalty=6 > Pin result',
  '2484 Lab · A two-hop recommendation': 'fans=7 > choices=3 > Pin result',
  '2485 Lab · A baseline before factors': 'reader bias=7 > book bias=1 > Pin result',
  '2486 Lab · Filling a missing rating': 'reader=1 > book=6 > Pin result',
  '2487 Lab · How much space does rank save?': 'readers=6 > factors=4 > Pin result',
  '2488 Lab · One step toward a rating': 'rate=5 > book=4 > Pin result',
  '2489 Lab · Regularization without new evidence': 'penalty=7 > steps=6 > Pin result',
  '2490 Lab · Solving one side exactly': 'confidence=2 > penalty=5 > Pin result',
  '2491 Lab · Prefer one book over another': 'positive=6 > other=2 > Pin result',
  '2492 Lab · Two towers meet at serving time': 'catalog=7 > width=2 > Pin result',
  '2493 Lab · A neighborhood index can miss': 'probes=2 > partitions=6 > Pin result',
  '2494 Lab · Merging candidate sources': 'personal=4 > overlap=6 > Pin result',
  '2495 Lab · The retrieval ceiling': 'found=2 > slots=6 > Pin result',
  '2496 Lab · Turning scores into probabilities': 'score=6 > temperature=2 > Pin result',
  '2497 Lab · Learning from a list': 'lead=7 > rivals=4 > Pin result',
  '2498 Lab · Optimizing for time well spent': 'open pct=2 > minutes=6 > Pin result',
  '2499 Lab · A price for repetition': 'relevance=6 > similarity=8 > Pin result',
  '2500 Lab · How varied is a shelf?': 'same pairs=7 > similarity=3 > Pin result',
  '2501 Lab · Surprising without being random': 'readers=1 > relevance=7 > Pin result',
  '2502 Lab · One author takes every slot': 'available=7 > cap=2 > Pin result',
  '2503 Lab · Matching the reader’s mix': 'profile pct=6 > shelf pct=1 > Pin result',
  '2504 Lab · Attention is unevenly distributed': 'rank=5 > appearances=4 > Pin result',
  '2505 Lab · Freshness costs a slot': 'age days=2 > bonus=8 > Pin result',
  '2506 Lab · A split that respects time': 'cutoff=6 > window=3 > Pin result',
  '2507 Lab · Precision in the first slots': 'hits=6 > slots=2 > Pin result',
  '2508 Lab · Recall and the missing books': 'hits=7 > relevant=1 > Pin result',
  '2509 Lab · How soon is the first good result?': 'rank=2 > misses=3 > Pin result',
  '2510 Lab · An excellent book belongs near the top': 'first=2 > second=7 > Pin result',
  '2511 Lab · How much of the catalog gets seen?': 'distinct=8 > catalog=1 > Pin result',
  '2512 Lab · Why the average hides new readers': 'new pct=3 > new gain=0 > Pin result',
  '2513 Lab · A little room for exploration': 'epsilon pct=4 > choices=6 > Pin result',
  '2514 Lab · A bonus for uncertainty': 'pulls=1 > mean pct=5 > Pin result',
  '2515 Lab · Correcting for who got shown': 'logged pct=0 > target pct=7 > Pin result',
  '2516 Lab · Is the lift bigger than the noise?': 'people=7 > lift pp=1 > Pin result',
  '2517 Lab · A latency budget for ranking': 'candidates=5 > batch ms=5 > Pin result',
  '2518 Lab · When the fresh model goes offline': 'outage pct=8 > fallback pct=2 > Pin result',
})

Object.assign(interviews, {
  'The cover that won and lost': 'opens=6 > finish pct=2 > Pin result',
  'Launch day for an unknown writer': 'events=2 > content=4 > Pin result',
  'The syllabus takes over': 'fans=7 > choices=3 > Pin result',
  'The nightly factor rebuild': 'readers=6 > factors=4 > Pin result',
  'Great ranker, empty shortlist': 'found=2 > slots=6 > Pin result',
  'Four copies of the same mystery': 'relevance=6 > similarity=8 > Pin result',
  'The launch that fails newcomers': 'new pct=3 > new gain=0 > Pin result',
  'The midnight ranking backlog': 'candidates=5 > batch ms=5 > Pin result',
})

Object.assign(moves, {
  '2519 Lab · One guide becomes many vectors': 'tokens=5 > overlap=3 > Pin result',
  '2520 Lab · Distance from a query': 'horizontal=3 > vertical=4 > Pin result',
  '2521 Lab · When a longer vector wins': 'alignment=7 > length=6 > Pin result',
  '2522 Lab · Cosine ignores scale': 'east=2 > north=3 > Pin result',
  '2523 Lab · A reproducible exact top k': 'query=4 > k=3 > Pin result',
  '2524 Lab · How much does a scan read?': 'thousands=5 > dimensions=4 > Pin result',
  '2525 Lab · A missing neighbor across the boundary': 'query=4 > right item=8 > Pin result',
  '2526 Lab · The probe budget': 'probes=2 > hot size=6 > Pin result',
  '2527 Lab · Following a shortcut': 'target=6 > jump=7 > Pin result',
  '2528 Lab · What fits in a graph index?': 'neighbors=7 > dimensions=1 > Pin result',
  '2529 Lab · Measuring what went missing': 'k=7 > shift=2 > Pin result',
  '2530 Lab · Rounding coordinates into bins': 'coordinate=3 > bits=1 > Pin result',
  '2531 Lab · Product quantization and lookup tables': 'blocks=5 > bits=6 > Pin result',
  '2532 Lab · Can rescoring recover the winner?': 'pool=3 > true rank=5 > Pin result',
  '2533 Lab · The slowest five percent': 'slow queries=5 > slow ms=5 > Pin result',
  '2534 Lab · Filters change the neighbors': 'fetch=3 > first match=4 > Pin result',
  '2535 Lab · How many candidates are enough?': 'pool=1 > keep pct=0 > Pin result',
  '2536 Lab · An exact code inside a semantic search': 'frequency=6 > saturation=2 > Pin result',
  '2537 Lab · Two rankings on different scales': 'dense rank=1 > word rank=6 > Pin result',
  '2538 Lab · Five passages from one manual': 'chunks per doc=2 > pool=4 > Pin result',
  '2539 Lab · One answer from many shards': 'shards=6 > local k=2 > Pin result',
  '2540 Lab · Accepted but invisible': 'writes=7 > indexed=3 > Pin result',
  '2541 Lab · Deletes that still take space': 'dead pct=5 > segments=4 > Pin result',
  '2542 Lab · A snapshot needs its log': 'minutes=8 > events sec=5 > Pin result',
  '2543 Lab · Switching embedding models': 'remaining k=7 > spare rate=2 > Pin result',
})

Object.assign(interviews, {
  'The fix split across two pages': 'tokens=5 > overlap=3 > Pin result',
  'The city that fills one list': 'probes=2 > hot size=6 > Pin result',
  'Eight gigabytes for a gallery': 'pool=3 > true rank=5 > Pin result',
  'Error E42 in three languages': 'dense rank=1 > word rank=6 > Pin result',
  'A replacement encoder by Friday': 'remaining k=7 > spare rate=2 > Pin result',
})

Object.assign(moves, {
  '2544 Lab · One query, two readers': 'planet pct=7 > planet hits=6 > Pin result',
  '2545 Lab · A polite crawl frontier': 'hosts=3 > delay=2 > Pin result',
  '2546 Lab · Where a word begins': 'minimum=2 > take=8 > Pin result',
  '2547 Lab · When two pages are almost copies': 'shared=7 > unique each=1 > Pin result',
  '2548 Lab · From documents to postings': 'documents=3 > repeats=5 > Pin result',
  '2549 Lab · Smaller numbers between IDs': 'gap=2 > count=4 > Pin result',
  '2550 Lab · Meeting in two sorted lists': 'limit=8 > step=2 > Pin result',
  '2551 Lab · A phrase needs positions': 'second=4 > extra=1 > Pin result',
  '2552 Lab · Repairing a misspelled query': 'typed=8 > target=8 > Pin result',
  '2553 Lab · The weight of a rare word': 'matching=1 > catalog=4 > Pin result',
  '2554 Lab · Why repetition stops paying': 'frequency=3 > length=4 > Pin result',
  '2555 Lab · A match in the headline': 'boost=2 > body hits=6 > Pin result',
  '2556 Lab · A vote split across links': 'outlinks=2 > follow pct=7 > Pin result',
  '2557 Lab · Can we skip a block safely?': 'threshold=7 > second max=2 > Pin result',
  '2558 Lab · Where to stop the list': 'cutoff=2 > unseen=0 > Pin result',
  '2559 Lab · Early hits earn more credit': 'first=0 > gap=3 > Pin result',
  '2560 Lab · A better answer in second place': 'rank=1 > grade=2 > Pin result',
  '2561 Lab · Position changes the click count': 'seen pct=5 > appeal pct=2 > Pin result',
  '2562 Lab · Collecting winners across shards': 'shards=3 > local depth=2 > Pin result',
  '2563 Lab · The slowest shard answers last': 'shards=8 > slow pct=0 > Pin result',
  '2564 Lab · Which query gets evicted?': 'capacity=1 > prefix=8 > Pin result',
  '2565 Lab · When a new page becomes visible': 'arrival=3 > interval=3 > Pin result',
})

Object.assign(interviews, {
  'An alert before the eclipse': 'hosts=3 > delay=2 > Pin result',
  'A quotation lost in the archive': 'second=4 > extra=1 > Pin result',
  'The manual that never wins': 'frequency=3 > length=4 > Pin result',
  'Clicks up, answers down': 'seen pct=5 > appeal pct=2 > Pin result',
  'The deadline after a split': 'shards=8 > slow pct=0 > Pin result',
})

Object.assign(moves, {
  '2566 Lab · Where a highlight lands': 'letters=7 > accents=6 > Pin result',
  '2567 Lab · Two spellings of café': 'plain=6 > combined=2 > Pin result',
  '2568 Lab · Words inside a message': 'start=2 > width=1 > Pin result',
  '2569 Lab · A period or a full stop': 'dots=3 > exceptions=2 > Pin result',
  '2570 Lab · Pieces that carry meaning': 'whole=5 > split=3 > Pin result',
  '2571 Lab · Learning a pair merge': 'low count=7 > est count=6 > Pin result',
  '2572 Lab · Room for a connecting train': 'window=7 > stride=6 > Pin result',
  '2573 Lab · Counting a vocabulary': 'lines=3 > names=2 > Pin result',
  '2574 Lab · Character clues to a language': 'length=5 > order=2 > Pin result',
  '2575 Lab · After the word next': 'train=8 > stop=2 > Pin result',
  '2576 Lab · A chance for unseen words': 'prior=2 > vocab=1 > Pin result',
  '2577 Lab · Blending long and short histories': 'weight=6 > local=6 > Pin result',
  '2578 Lab · The cost of a surprise': 'hits=7 > repeats=6 > Pin result',
  '2579 Lab · Comparing language models': 'bits=7 > tokens=6 > Pin result',
  '2580 Lab · What a word count forgets': 'refunds=2 > updates=3 > Pin result',
  '2581 Lab · A rare word earns weight': 'mentions=3 > documents=1 > Pin result',
  '2582 Lab · Naive Bayes reads a ticket': 'returns=6 > sales=2 > Pin result',
  '2583 Lab · When base rates change': 'base pct=7 > evidence=6 > Pin result',
  '2584 Lab · A score becomes a probability': 'signal=7 > penalty=6 > Pin result',
  '2585 Lab · Which word does not change': 'reach=2 > gap=2 > Pin result',
  '2586 Lab · Buying useful labels': 'budget=5 > uncertain=3 > Pin result',
  '2587 Lab · Roots and endings': 'verbs=7 > endings=6 > Pin result',
  '2588 Lab · Book as a noun or verb': 'verb hits=8 > noun hits=2 > Pin result',
  '2589 Lab · Hidden labels and visible words': 'transition=7 > emission=6 > Pin result',
  '2590 Lab · The Viterbi shortcut': 'first=7 > second=2 > Pin result',
  '2591 Lab · Keeping entity boundaries legal': 'repeats=5 > limit=2 > Pin result',
  '2592 Lab · Scoring a whole tag sequence': 'local=6 > edge=3 > Pin result',
  '2593 Lab · Exact spans in an address': 'start=3 > length=3 > Pin result',
  '2594 Lab · A phrase has two edges': 'words=3 > minimum=1 > Pin result',
  '2595 Lab · Who depends on whom': 'head=7 > child=6 > Pin result',
  '2596 Lab · When arcs cross': 'left=3 > right=3 > Pin result',
  '2597 Lab · The passenger with the camera': 'verb=8 > noun=2 > Pin result',
  '2598 Lab · Splitting a chart cell': 'span=5 > rules=3 > Pin result',
  '2599 Lab · A probability for a tree': 'root=7 > branch=6 > Pin result',
  '2600 Lab · Ambiguity without copying trees': 'left=5 > right=2 > Pin result',
  '2601 Lab · Words in the neighborhood': 'radius=7 > position=6 > Pin result',
  '2602 Lab · An unexpectedly frequent pair': 'together=7 > expected=3 > Pin result',
  '2603 Lab · Directions in a word space': 'water=5 > money=3 > Pin result',
  '2604 Lab · One spelling with two senses': 'river=7 > credit=6 > Pin result',
  '2605 Lab · Finding a pronoun’s referent': 'agreement=6 > distance=3 > Pin result',
  '2606 Lab · Who did what to whom': 'agent=6 > patient=5 > Pin result',
  '2607 Lab · Contradiction or missing evidence': 'support=8 > conflict=2 > Pin result',
  '2608 Lab · Looking up a word vector': 'vocab=8 > width=3 > Pin result',
  '2609 Lab · Averages that include silence': 'words=7 > padding=6 > Pin result',
  '2610 Lab · A running memory': 'steps=7 > retain=6 > Pin result',
  '2611 Lab · Gradients through time': 'depth=5 > gain=6 > Pin result',
  '2612 Lab · Scaling a query and key': 'dot=7 > width=3 > Pin result',
  '2613 Lab · Making attention causal': 'query=5 > keys=5 > Pin result',
  '2614 Lab · Reading in both directions': 'prefix=5 > suffix=7 > Pin result',
  '2615 Lab · Aligning two sentences': 'source=5 > target=2 > Pin result',
  '2616 Lab · Why greedy can lose': 'first=7 > follow=3 > Pin result',
  '2617 Lab · The beam has a price': 'beam=5 > choices=3 > Pin result',
  '2618 Lab · Short answers win by default': 'length=7 > power=6 > Pin result',
  '2619 Lab · Softening a distribution': 'gap=2 > heat=3 > Pin result',
  '2620 Lab · Keeping the smallest likely set': 'cutoff=7 > choices=7 > Pin result',
  '2621 Lab · Repetition cannot fool clipping': 'copies=3 > allowed=1 > Pin result',
  '2622 Lab · Ranking passages for a question': 'matched=8 > extra=5 > Pin result',
  '2623 Lab · Choosing a valid answer span': 'start=5 > limit=2 > Pin result',
  '2624 Lab · Declining a weak answer': 'span=6 > empty=3 > Pin result',
  '2625 Lab · Selecting a varied summary': 'relevance=7 > duplicate=5 > Pin result',
  '2626 Lab · A citation for each claim': 'supported=7 > missing=2 > Pin result',
  '2627 Lab · Remembering a correction': 'turns=7 > edit=6 > Pin result',
  '2628 Lab · When clarification is worth it': 'error pct=7 > cost=6 > Pin result',
  '2629 Lab · Do annotators agree': 'agree=7 > chance=6 > Pin result',
  '2630 Lab · A split that leaks answers': 'copies=7 > train pct=6 > Pin result',
  '2631 Lab · Precision and recall disagree': 'hits=7 > false calls=3 > Pin result',
  '2632 Lab · Every label gets a voice': 'rare=5 > common=7 > Pin result',
  '2633 Lab · Can confidence be trusted': 'forecast=7 > correct=5 > Pin result',
  '2634 Lab · A changing mix of requests': 'new pct=7 > new errors=6 > Pin result',
  '2635 Lab · A safe handoff': 'arrivals=3 > reviewers=5 > Pin result',
})

Object.assign(interviews, {
  'The disappearing station name': 'letters=7 > accents=6 > Pin result',
  'Replacing station autocomplete': 'bits=7 > tokens=6 > Pin result',
  'Refund routing after a promotion': 'base pct=7 > evidence=6 > Pin result',
  'The missing half of New York': 'start=3 > length=3 > Pin result',
  'Which passenger has the camera?': 'verb=8 > noun=2 > Pin result',
  'A bank at the river crossing': 'water=5 > money=3 > Pin result',
  'Tomorrow’s words in today’s captions': 'query=5 > keys=5 > Pin result',
  'A translation misses the connection': 'first=7 > follow=3 > Pin result',
  'A timetable answer without a time': 'span=6 > empty=3 > Pin result',
  'The review queue after launch': 'arrivals=3 > reviewers=5 > Pin result',
})

Object.assign(moves, {
  '2636 Lab · One move on the moon': 'charge=7 > distance=6 > Pin result',
  '2637 Lab · Paying for a detour': 'tiles=7 > bonus=6 > Pin result',
  '2638 Lab · How long can a reward wait': 'delay=5 > discount=6 > Pin result',
  '2639 Lab · An episode ends or pauses': 'future=7 > gamma pct=6 > Pin result',
  '2640 Lab · A reward for going in circles': 'laps=7 > checkpoint=2 > Pin result',
  '2641 Lab · The price of a missed sample': 'pulls=7 > gap=2 > Pin result',
  '2642 Lab · A mean that fits in memory': 'previous=6 > sample=7 > Pin result',
  '2643 Lab · Exploring by chance': 'explore=7 > arms=2 > Pin result',
  '2644 Lab · A bonus for uncertainty': 'visits=3 > rounds=3 > Pin result',
  '2645 Lab · A deposit starts drying up': 'updates=7 > rate=6 > Pin result',
  '2646 Lab · What a state must remember': 'tiles=6 > levels=2 > Pin result',
  '2647 Lab · One action with two outcomes': 'slip=7 > prize=6 > Pin result',
  '2648 Lab · The value of a policy': 'fast=7 > shortcut=7 > Pin result',
  '2649 Lab · Looking one move ahead': 'toll=7 > next value=8 > Pin result',
  '2650 Lab · An uncertain sensor': 'prior=7 > accuracy=7 > Pin result',
  '2651 Lab · Evaluating a repeating route': 'rounds=2 > income=3 > Pin result',
  '2652 Lab · Replace a route only if it helps': 'alternative=7 > current=6 > Pin result',
  '2653 Lab · A wave from the goal': 'sweeps=3 > distance=3 > Pin result',
  '2654 Lab · When to stop sweeping': 'residual=5 > discount=7 > Pin result',
  '2655 Lab · Time left changes the plan': 'remaining=7 > travel=6 > Pin result',
  '2656 Lab · Learning from complete trips': 'wins=6 > losses=2 > Pin result',
  '2657 Lab · A state visited twice': 'loops=7 > prize=6 > Pin result',
  '2658 Lab · Learning before the finish': 'estimate=7 > future=6 > Pin result',
  '2659 Lab · Several steps before a guess': 'steps=7 > tail=6 > Pin result',
  '2660 Lab · Which earlier actions get credit': 'lag=7 > trace=6 > Pin result',
  '2661 Lab · Updating a single action': 'rate=7 > target=8 > Pin result',
  '2662 Lab · Follow the move actually chosen': 'chosen=7 > cost=2 > Pin result',
  '2663 Lab · Learn the greedy continuation': 'north=7 > east=6 > Pin result',
  '2664 Lab · Taking the expectation': 'explore=7 > danger=3 > Pin result',
  '2665 Lab · Why a longer path can win': 'risk=7 > loss=7 > Pin result',
  '2666 Lab · A value for an unseen tile': 'energy=6 > slope=2 > Pin result',
  '2667 Lab · One update moves many states': 'signal=7 > neighbor=6 > Pin result',
  '2668 Lab · When a hidden unit switches on': 'input level=6 > threshold=3 > Pin result',
  '2669 Lab · A loss for surprising returns': 'error=5 > limit=1 > Pin result',
  '2670 Lab · A feedback loop that grows': 'gain=7 > updates=2 > Pin result',
  '2671 Lab · What survives in replay': 'new=7 > capacity=6 > Pin result',
  '2672 Lab · Favor surprising experiences': 'error=7 > other=1 > Pin result',
  '2673 Lab · A target that moves slowly': 'mix=7 > online=8 > Pin result',
  '2674 Lab · Separate choosing from scoring': 'east=5 > frozen=7 > Pin result',
  '2675 Lab · How often one record trains': 'batch=7 > updates=6 > Pin result',
  '2676 Lab · A probability for each turn': 'east=5 > west=3 > Pin result',
  '2677 Lab · Rewarding a sampled action': 'chance=7 > payoff=6 > Pin result',
  '2678 Lab · Did the actor beat its critic': 'earned=7 > baseline=5 > Pin result',
  '2679 Lab · Mixing short and long signals': 'decay=7 > later=7 > Pin result',
  '2680 Lab · How much change earns credit': 'ratio=8 > margin=1 > Pin result',
  '2681 Lab · When the logs have no answer': 'tried=7 > actions=6 > Pin result',
  '2682 Lab · Correcting a biased log': 'target=7 > behavior=1 > Pin result',
  '2683 Lab · How much evidence survives': 'heavy=7 > ordinary=3 > Pin result',
  '2684 Lab · A prediction plus a correction': 'observed=5 > weight=1 > Pin result',
  '2685 Lab · A release with a limit': 'traffic=7 > failure=6 > Pin result',
})
Object.assign(interviews, {
  'The productive forklift that delivers nothing': 'laps=7 > checkpoint=2 > Pin result',
  'An experiment that favors the leader': 'explore=7 > arms=2 > Pin result',
  'A cautious ice alert': 'prior=7 > accuracy=7 > Pin result',
  'The dark end of the conveyor': 'sweeps=3 > distance=3 > Pin result',
  'The shift boundary penalty': 'steps=7 > tail=6 > Pin result',
  'The express lane looks cheaper': 'risk=7 > loss=7 > Pin result',
  'A model update reaches the wrong depot': 'signal=7 > neighbor=6 > Pin result',
  'The overnight score jump': 'east=5 > frozen=7 > Pin result',
  'A policy update that moved too far': 'ratio=8 > margin=1 > Pin result',
  'A pilot with a hard incident budget': 'traffic=7 > failure=6 > Pin result',
})

Object.assign(moves, {
  '2686 Lab · A ticket at the wrong price': 'age=6 > cutoff=6 > Pin result',
  '2687 Lab · One booking, three steps': 'requested=7 > available=2 > Pin result',
  '2688 Lab · The green test that missed a fee': 'tickets=6 > fee=3 > Pin result',
  '2689 Lab · A receipt that stays fixed': 'returns=1 > singles=1 > Pin result',
  '2690 Lab · How high should the test run?': 'journeys=2 > seconds=7 > Pin result',
  '2691 Lab · Right on the group limit': 'size=7 > limit=7 > Pin result',
  '2692 Lab · When two refund rules overlap': 'hours=2 > delay=4 > Pin result',
  '2693 Lab · Cover pairs without every trip': 'devices=6 > locales=3 > Pin result',
  '2694 Lab · A ticket cannot board twice': 'scans=8 > tickets=1 > Pin result',
  '2695 Lab · Spend the next testing hour': 'incidents=1 > cost=7 > Pin result',
  '2696 Lab · The test that only fails second': 'sold=2 > stock=6 > Pin result',
  '2697 Lab · Freeze the station clock': 'elapsed=5 > lifetime=5 > Pin result',
  '2698 Lab · A bank with scripted replies': 'failures=3 > attempts=6 > Pin result',
  '2699 Lab · Count the calls that matter': 'orders=2 > retries=3 > Pin result',
  '2700 Lab · When a fake accepts duplicates': 'writes=7 > keys=2 > Pin result',
  '2701 Lab · Two branches and a hidden bug': 'radius=7 > offset=7 > Pin result',
  '2702 Lab · Which condition changed the verdict?': 'members=7 > valid=2 > Pin result',
  '2703 Lab · Seed a mistake on purpose': 'tested=2 > mutants=6 > Pin result',
  '2704 Lab · An impossible score': 'killed=2 > equivalent=7 > Pin result',
  '2705 Lab · What a second test adds': 'first=1 > second=7 > Pin result',
  '2706 Lab · A ticket code should come back': 'number=7 > base=1 > Pin result',
  '2707 Lab · Will random inputs reach the bug?': 'draws=8 > rare percent=0 > Pin result',
  '2708 Lab · Shrink the failing basket': 'extras=6 > copies=2 > Pin result',
  '2709 Lab · A fare that depends on order': 'cheap=2 > premium=7 > Pin result',
  '2710 Lab · Two engines, one trip': 'distance=6 > block=4 > Pin result',
  '2711 Lab · A receipt missing a field': 'present=1 > required=6 > Pin result',
  '2712 Lab · Roll out readers before writers': 'writers=6 > readers=2 > Pin result',
  '2713 Lab · A retry without a second charge': 'deliveries=7 > distinct keys=3 > Pin result',
  '2714 Lab · What survives a failed transaction?': 'completed=7 > protected=2 > Pin result',
  '2715 Lab · The last seat sold twice': 'buyers=7 > seats=1 > Pin result',
  '2716 Lab · Wait for a signal': 'ready ms=5 > interval=2 > Pin result',
  '2717 Lab · One flaky check turns a build red': 'checks=8 > flake percent=0 > Pin result',
  '2718 Lab · Measure the slow tail': 'slow=2 > delay ms=6 > Pin result',
  '2719 Lab · Which checks can we skip?': 'impacted=7 > selected=2 > Pin result',
  '2720 Lab · Split a suite across workers': 'jobs=8 > workers=2 > Pin result',
  '2721 Lab · When retries hide a defect': 'attempts=2 > failure percent=5 > Pin result',
  '2722 Lab · A release with two gates': 'errors=6 > hundreds=5 > Pin result',
})
Object.assign(interviews, {
  'A green checkout that overbills': 'tickets=6 > fee=3 > Pin result',
  'A release matrix too big to run': 'devices=6 > locales=3 > Pin result',
  'The coupon that expires during CI': 'elapsed=5 > lifetime=5 > Pin result',
  'Perfect branch coverage, rejected credits': 'radius=7 > offset=7 > Pin result',
  'A duplicate in a thousand events': 'extras=6 > copies=2 > Pin result',
  'A payout after a lost response': 'deliveries=7 > distinct keys=3 > Pin result',
  'Two carts claim one console': 'buyers=7 > seats=1 > Pin result',
  'Should the new checkout expand?': 'errors=6 > hundreds=5 > Pin result',
})

Object.assign(moves, {
  '2723 Lab · One read or a hundred?': 'payload=7 > buffer=3 > Pin result',
  '2724 Lab · The missing suffix': 'requested=8 > available=2 > Pin result',
  '2725 Lab · Resume a partial write': 'message=6 > sent=7 > Pin result',
  '2726 Lab · Interrupted before progress': 'blocks=5 > interruptions=3 > Pin result',
  '2727 Lab · Time that jumps': 'elapsed=1 > clock step=8 > Pin result',
  '2728 Lab · Both sides of fork': 'parents=2 > rounds=5 > Pin result',
  '2729 Lab · Replace the running image': 'handles=7 > flagged=2 > Pin result',
  '2730 Lab · Who collects the status?': 'exited=8 > waits=1 > Pin result',
  '2731 Lab · A parent disappears': 'children=6 > finished=3 > Pin result',
  '2732 Lab · Decode a pipeline failure': 'upstream=7 > downstream=0 > Pin result',
  '2733 Lab · Reuse the lowest slot': 'occupied=6 > released=2 > Pin result',
  '2734 Lab · Two handles, one cursor': 'first=2 > second=6 > Pin result',
  '2735 Lab · Read without seeking': 'position=7 > length=4 > Pin result',
  '2736 Lab · Redirect standard output': 'original=7 > redirected=1 > Pin result',
  '2737 Lab · Running out of handles': 'soft limit=2 > busy=7 > Pin result',
  '2738 Lab · Walking a pathname': 'depth=8 > cached=2 > Pin result',
  '2739 Lab · Many names for one file': 'names=6 > removed=7 > Pin result',
  '2740 Lab · Deleted but still open': 'file mib=7 > readers=0 > Pin result',
  '2741 Lab · Holes in a sparse file': 'gap kib=6 > data kib=5 > Pin result',
  '2742 Lab · Crash after rename': 'updates=7 > batch=2 > Pin result',
  '2743 Lab · Backpressure in a pipe': 'arrivals=8 > capacity=2 > Pin result',
  '2744 Lab · Why EOF never arrives': 'writers=8 > queued=0 > Pin result',
  '2745 Lab · A writer loses its reader': 'attempts=7 > accepted=2 > Pin result',
  '2746 Lab · Signals that coalesce': 'arrivals=8 > windows=2 > Pin result',
  '2747 Lab · Who receives Control C?': 'members=6 > ignoring=2 > Pin result',
  '2748 Lab · Who has to wait?': 'runnable=8 > cores=3 > Pin result',
  '2749 Lab · Weights and fair shares': 'weight=7 > peer=1 > Pin result',
  '2750 Lab · Pinned to a busy CPU': 'workers=8 > allowed=1 > Pin result',
  '2751 Lab · Paying for switches': 'slice ms=0 > switch us=8 > Pin result',
  '2752 Lab · High load, quiet CPUs': 'ready=1 > blocked=7 > Pin result',
  '2753 Lab · A mapping is a promise': 'mapped=8 > touched=2 > Pin result',
  '2754 Lab · Copy on first write': 'shared=7 > writes=6 > Pin result',
  '2755 Lab · Faults without disk reads': 'faults=7 > warm=2 > Pin result',
  '2756 Lab · When a working set spills': 'pages=6 > frames=5 > Pin result',
  '2757 Lab · The writeback backlog': 'dirty rate=7 > flush rate=1 > Pin result',
  '2758 Lab · A stream has no records': 'record=2 > buffer=6 > Pin result',
  '2759 Lab · Waiting to be accepted': 'arrivals=8 > backlog=2 > Pin result',
  '2760 Lab · Inspect every entry?': 'watched=8 > ready=1 > Pin result',
  '2761 Lab · The lost wakeup illusion': 'queued=8 > read size=2 > Pin result',
  '2762 Lab · A fair event loop': 'callbacks=7 > budget ms=2 > Pin result',
  '2763 Lab · Choose the right class': 'owner bits=4 > group bits=6 > Pin result',
  '2764 Lab · What umask removes': 'requested=6 > mask=2 > Pin result',
  '2765 Lab · Search every directory': 'directories=6 > searchable=3 > Pin result',
  '2766 Lab · Different views of a PID': 'local pid=3 > base=7 > Pin result',
  '2767 Lab · A limit inside a limit': 'parent cap=2 > child cap=7 > Pin result',
  '2768 Lab · CPU from two snapshots': 'ticks=8 > seconds=0 > Pin result',
  '2769 Lab · Counting a shared library': 'shared mib=7 > processes=2 > Pin result',
  '2770 Lab · Read volume versus device I/O': 'read mib=8 > cached mib=1 > Pin result',
  '2771 Lab · Overlapping stalls': 'first ms=3 > second ms=6 > Pin result',
  '2772 Lab · The throttled service': 'workers=7 > quota ms=2 > Pin result',
})
Object.assign(interviews, {
  'The duplicated invoice prefix': 'message=6 > sent=7 > Pin result',
  'A supervisor that runs out of PIDs': 'exited=8 > waits=1 > Pin result',
  'Two readers skip alternating rows': 'first=2 > second=6 > Pin result',
  'The missing gigabytes': 'file mib=7 > readers=0 > Pin result',
  'A build that never finishes': 'writers=8 > queued=0 > Pin result',
  'High load on an idle host': 'ready=1 > blocked=7 > Pin result',
  'The expensive worker fork': 'shared=7 > writes=6 > Pin result',
  'A socket stalls after one packet': 'queued=8 > read size=2 > Pin result',
  'A report nobody else can read': 'requested=6 > mask=2 > Pin result',
  'The hundred millisecond heartbeat': 'workers=7 > quota ms=2 > Pin result',
})
Object.assign(moves, {
  '2773 Lab · From a clock tick to a blink': 'clock mhz=2 > divider=2 > Pin result',
  '2774 Lab · A counter crosses zero': 'start=3 > elapsed=4 > Pin result',
  '2775 Lab · A single pin in a crowded port': 'port=3 > pin=1 > Pin result',
  '2776 Lab · One press or five?': 'stable=3 > threshold=2 > Pin result',
  '2777 Lab · Pulse width and average drive': 'high=5 > period=4 > Pin result',
  '2778 Lab · Polling misses a pulse': 'pulse us=6 > poll us=5 > Pin result',
  '2779 Lab · The stack beneath an interrupt': 'frames=7 > frame bytes=7 > Pin result',
  '2780 Lab · Sleeping between measurements': 'awake ms=2 > cycles=6 > Pin result',
  '2781 Lab · The staircase inside an ADC': 'input mv=8 > bits=7 > Pin result',
  '2782 Lab · Calibrating a crooked ruler': 'reading=0 > zero=8 > Pin result',
  '2783 Lab · A wheel that spins backward': 'tone hz=8 > sample hz=3 > Pin result',
  '2784 Lab · A boxcar smooths a step': 'new samples=3 > window=5 > Pin result',
  '2785 Lab · Rejecting an isolated spike': 'spikes=3 > baseline=7 > Pin result',
  '2786 Lab · An echo makes a round trip': 'flight ms=7 > speed=2 > Pin result',
  '2787 Lab · An encoder between edges': 'counts=2 > window ms=2 > Pin result',
  '2788 Lab · A camera samples a moving scene': 'pixels s=7 > exposure ms=2 > Pin result',
  '2789 Lab · The price of a UART byte': 'payload=1 > kbaud=6 > Pin result',
  '2790 Lab · Reading a register over I²C': 'bytes read=2 > clock khz=7 > Pin result',
  '2791 Lab · Trading bits on SPI': 'words=3 > dummy=2 > Pin result',
  '2792 Lab · Which frame wins arbitration?': 'first id=6 > second id=5 > Pin result',
  '2793 Lab · A ring buffer fills up': 'burst=3 > slots=6 > Pin result',
  '2794 Lab · When DMA pays off': 'block=2 > setup=2 > Pin result',
  '2795 Lab · Waiting for a whole packet': 'chunk=2 > frame=4 > Pin result',
  '2796 Lab · A fresh packet with old data': 'batch=3 > period ms=2 > Pin result',
  '2797 Lab · A loop drifts off beat': 'work ms=2 > rounds=7 > Pin result',
  '2798 Lab · Latency before an interrupt runs': 'masked us=3 > handler us=5 > Pin result',
  '2799 Lab · A busy processor with no margin': 'cost ms=2 > period ms=5 > Pin result',
  '2800 Lab · Preempted before completion': 'work=5 > fast period=2 > Pin result',
  '2801 Lab · A mutex reverses priority': 'critical=1 > medium=3 > Pin result',
  '2802 Lab · A torn sensor snapshot': 'page=0 > advance=3 > Pin result',
  '2803 Lab · A queue falls behind': 'arrivals=7 > service=2 > Pin result',
  '2804 Lab · When the watchdog expires': 'gap ms=3 > timeout ms=5 > Pin result',
  '2805 Lab · From motor turns to road speed': 'motor rpm=1 > ratio=3 > Pin result',
  '2806 Lab · Unrolling a wheel': 'radius mm=1 > turns=4 > Pin result',
  '2807 Lab · The wheel turns but the floor slips': 'wheel cm=3 > slip pct=2 > Pin result',
  '2808 Lab · The speed between two wheels': 'left=1 > right=7 > Pin result',
  '2809 Lab · The turn hidden in the difference': 'difference=8 > track cm=2 > Pin result',
  '2810 Lab · Where is the turning center?': 'speed=1 > yaw tenths=4 > Pin result',
  '2811 Lab · Scaling a command without bending it': 'fast=3 > slow=5 > Pin result',
  '2812 Lab · How long until cruise speed?': 'target=6 > accel=3 > Pin result',
  '2813 Lab · Which way is forward?': 'heading=6 > reach=7 > Pin result',
  '2814 Lab · A sensor mounted off center': 'side cm=8 > heading=6 > Pin result',
  '2815 Lab · Two links in series': 'shoulder=7 > elbow=7 > Pin result',
  '2816 Lab · A hole in the workspace': 'upper=6 > lower=6 > Pin result',
  '2817 Lab · An elbow has two answers': 'x cm=4 > y cm=6 > Pin result',
  '2818 Lab · A joint moves the tip sideways': 'length=2 > rate=6 > Pin result',
  '2819 Lab · The straight-arm singularity': 'elbow=0 > forearm=8 > Pin result',
  '2820 Lab · A smooth pickup trajectory': 'step=1 > travel=7 > Pin result',
  '2821 Lab · Error has a direction': 'target=7 > actual=7 > Pin result',
  '2822 Lab · Proportional gain changes the approach': 'gain=8 > ticks=7 > Pin result',
  '2823 Lab · A load leaves a bias': 'drag=5 > gain=3 > Pin result',
  '2824 Lab · Integral action remembers': 'bias=6 > samples=5 > Pin result',
  '2825 Lab · Windup after saturation': 'demand=1 > held=6 > Pin result',
  '2826 Lab · Differentiating a noisy encoder': 'jump=6 > dt ms=3 > Pin result',
  '2827 Lab · Feedforward before the hill': 'expected=7 > load=2 > Pin result',
  '2828 Lab · A late correction': 'gain=3 > delay=2 > Pin result',
  '2829 Lab · A gyro invents a turn': 'bias deg s=2 > seconds=8 > Pin result',
  '2830 Lab · Tiny acceleration, large drift': 'bias cm s2=6 > seconds=6 > Pin result',
  '2831 Lab · A complementary estimate': 'gyro deg=7 > weight=8 > Pin result',
  '2832 Lab · Uncertainty during a dropout': 'noise=2 > ticks=7 > Pin result',
  '2833 Lab · Who should the filter trust?': 'prior var=7 > sensor var=1 > Pin result',
  '2834 Lab · Correcting a prediction': 'prediction=7 > gain=2 > Pin result',
  '2835 Lab · Rejecting a surprising return': 'residual=7 > variance=5 > Pin result',
  '2836 Lab · A delayed measurement catches up': 'speed cm s=3 > latency ms=6 > Pin result',
  '2837 Lab · Turning a scan into points': 'range cm=6 > bearing=2 > Pin result',
  '2838 Lab · How expensive is a fine grid?': 'side m=8 > cell cm=4 > Pin result',
  '2839 Lab · What did the beam clear?': 'hit cell=8 > limit=3 > Pin result',
  '2840 Lab · Evidence builds in log odds': 'hits=6 > misses=6 > Pin result',
  '2841 Lab · Two identical doorways': 'prior a=1 > ratio=5 > Pin result',
  '2842 Lab · A crowd of unequal particles': 'count=8 > weight=8 > Pin result',
  '2843 Lab · Aligning two scans': 'shift=1 > estimate=6 > Pin result',
  '2844 Lab · Closing a loop in the map': 'drift cm=7 > segments=5 > Pin result',
  '2845 Lab · An admissible city-block estimate': 'dx=3 > dy=5 > Pin result',
  '2846 Lab · Breadth first waves': 'radius=6 > side=2 > Pin result',
  '2847 Lab · The cheaper road is longer': 'mud cost=3 > detour=2 > Pin result',
  '2848 Lab · Where A-star looks next': 'paid=6 > remaining=3 > Pin result',
  '2849 Lab · A robot has width': 'gap=4 > radius=2 > Pin result',
  '2850 Lab · Looking ahead on a curve': 'offset=3 > forward=3 > Pin result',
  '2851 Lab · Planning in time as well as space': 'arrival=2 > occupied=2 > Pin result',
  '2852 Lab · The price of replanning': 'changed=7 > neighbors=6 > Pin result',
  '2853 Lab · The cost of an idle payload': 'watts=2 > minutes=3 > Pin result',
  '2854 Lab · The supply dips under load': 'amps=3 > milliohm=6 > Pin result',
  '2855 Lab · A noisy fault flag': 'bad ticks=5 > limit=4 > Pin result',
  '2856 Lab · Commands past their expiry': 'age ms=5 > ttl ms=3 > Pin result',
  '2857 Lab · A state machine survives a retry': 'requests=2 > repeats=7 > Pin result',
  '2858 Lab · A log that survives a reset': 'records=7 > capacity=3 > Pin result',
  '2859 Lab · Replaying a fault campaign': 'fault tick=7 > detect delay=6 > Pin result',
  '2860 Lab · The return to base': 'remaining wh=1 > distance=6 > Pin result',
})
Object.assign(interviews, {
  'The invisible parcel': 'pulse us=6 > poll us=5 > Pin result',
  'The phantom vibration': 'tone hz=8 > sample hz=3 > Pin result',
  'The vanishing first byte': 'burst=3 > slots=6 > Pin result',
  'The missing control deadline': 'critical=1 > medium=3 > Pin result',
  'A rover cuts every corner': 'difference=8 > track cm=2 > Pin result',
  'The unreachable tray': 'x cm=4 > y cm=6 > Pin result',
  'The gripper jumps on release': 'demand=1 > held=6 > Pin result',
  'A confident estimate in the wrong aisle': 'prior var=7 > sensor var=1 > Pin result',
  'Two identical loading bays': 'prior a=1 > ratio=5 > Pin result',
  'A planner that prefers a blocked aisle': 'paid=6 > remaining=3 > Pin result',
  'One more inspection or home': 'remaining wh=1 > distance=6 > Pin result',
})
