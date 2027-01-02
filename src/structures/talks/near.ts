import { n0, per, type Case } from '../../interview/model.ts'
import { cheat, code, sim, table, wire } from '../../read/model.ts'
import { bars, chain, row, shape, slots, tree } from '../draw.ts'
import { perSecond, room, round, time, trip } from './say.ts'

// Units 1 to 5: memory, arrays, linked lists, queues, and hash tables
export const near: Case[] = [
  {
    title: 'Forty thousand fish on one wall',
    brief:
      'We’re building a huge screen for an aquarium. 40,000 fish swim across it, and each of them watches its neighbors. With 5,000 fish, it looked wonderful. Now it jerks. Our programmer has already made the math twice as fast, and nobody can see a difference. What would you do?',
    aim: 'Do you measure before you change something? And do you know that a computer can spend most of its time waiting for memory?',
    asks: [
      [
        'What does the program know about a fish?',
        'Where it is, how fast it swims, its colors, its name, and a little story for when somebody taps it. About 300 bytes.',
        'To move a fish, I need its place and its speed. That’s 8 bytes of 300. All the rest only gets carried along.',
      ],
      [
        'How are the fish stored?',
        'Each one’s an object, and there’s a list of all of them. Fish come and go all day.',
        'So the list only holds addresses, and the objects lie all over memory. Each look at a fish is a trip of its own.',
      ],
      [
        'How smooth does it have to be?',
        '60 pictures a second. The screen is 30 feet wide, so people see every hiccup.',
        'That leaves 16.7 milliseconds for everything. That’s my budget, and I’ll compare every number with it.',
      ],
      [
        'What exactly did you make faster?',
        'The formula for the turns. It takes half as long now.',
        'And the screen didn’t care. That’s a strong hint that the processor isn’t calculating at all. It’s waiting.',
      ],
    ],
    dials: [
      { name: 'Fish', min: 1000, max: 200000, step: 1000, start: 40000 },
      { name: 'Looks at each fish per picture', min: 1, max: 10, step: 1, start: 4 },
      { name: 'Bytes needed for one look', min: 4, max: 64, step: 4, start: 8 },
    ],
    math: ([fish, looks, bytes]) => {
      const lines = Math.ceil((fish * bytes) / 64) * looks
      return [
        ['Trips, with scattered objects', n0(fish * looks)],
        ['Waiting for them', time(fish * looks * trip)],
        ['Lines of memory, if packed', n0(lines)],
        ['Waiting for those', time((lines * 64) / perSecond)],
      ]
    },
    say: ([fish, looks]) => {
      const ms = fish * looks * trip * 1000
      return ms > 16.7
        ? `The waiting alone takes ${round(ms)} milliseconds, and there are only 16.7 for a picture. No formula in the world can fix that.`
        : ms > 8
          ? `Of the 16.7 milliseconds for a picture, ${round(ms)} are gone before anybody has calculated anything. So I’d change where the fish are, and not how they turn.`
          : `${round(ms)} milliseconds of waiting would fit. Then I’d look for the reason somewhere else first, such as the drawing.`
    },
    plan: wire(
      'All fish:0:0|Stopwatch:0:1|Places:1:0|Speeds:2:0|Names and stories:1:1|Map of squares:2:1|Picture:3:0',
      '1>0 where does the time go?|0>2 only the place|2>3 same row, same fish|0>4 only after a tap|3>5 who’s close by?|3>6 60 times a second',
      [2, 3],
    ),
    steps: [
      [
        'First, a stopwatch',
        'I measure one picture, and I let the processor count how often it waits for memory. Every system has a tool for that. If I’m right, most of the time goes into moving the fish, even though it’s only two additions for each of them.',
        2,
        1,
      ],
      [
        'What’s used together lies together',
        'The places of all fish go into one array and their speeds into another one. Fish 812 is number 812 in both. Now one trip to memory brings eight fish instead of one, and the processor can guess what comes next.',
        4,
        3,
      ],
      [
        'The stories move out',
        'Names, colors and stories get their own table. It’s only opened if somebody taps a fish, and that happens a few times a minute. Nothing’s lost, and nobody has to carry it 60 times a second anymore.',
        5,
        4,
      ],
      [
        'Neighbors on the wall, neighbors in memory',
        'A fish only watches the ones close by. So I put a grid over the wall and, once a second, I sort the fish by square. After that, those who swim next to each other are next to each other in memory, too. And only now, I’d look at the formula again.',
        7,
        6,
      ],
    ],
    looks: [
      shape(
        bars('move:13* draw:2 the_rest:1', 16.7, 20),
        'Milliseconds for one picture. The line is the budget',
      ),
      shape(
        [
          row('12* 47* 8* 31* 90* 66* 5* 73*', '', { name: 'places' }),
          row('3 1 4 1 5 9 2 6', '', { name: 'speeds' }),
        ],
        'One trip brings eight of them',
      ),
      table(
        'Table,Bytes for a fish,How often/Places and speeds,8,60 times a second/Names and stories,292,after a tap',
      ),
      shape(
        slots('square 1=7 12 31|square 2=4|square 3=9* 22* 40*|square 4=16', true),
        'Only square 3 and the ones around it are needed',
      ),
    ],
    twists: [
      {
        name: 'A fish swims away',
        ask: 'All day, fish leave the picture and new ones come in. Doesn’t your array get full of holes?',
        weak: 'I’d move all the others up by one place.',
        strong:
          'Nobody cares about the order of the fish. So the last one moves into the hole, and the array is one shorter. That’s one move in each table, no matter how many fish there are. I only have to be careful with anybody who remembers a fish by its place. They get a number that stays, and a small table tells them where it is right now.',
        at: [2, 3],
        look: shape(row('ada bo finn+ cleo dan finn~', '2:moved_here'), 'The last one fills the hole'),
      },
      {
        name: 'Faster only on my laptop',
        ask: 'Our programmer tried your idea with 500 fish. There was no difference at all.',
        weak: 'Then the measurement must be wrong.',
        strong:
          'I believe that. 500 objects with 300 bytes are 150 KB, and that fits into the cache. There, every layout is quick. The difference begins when it doesn’t fit anymore, and that’s what happened between 5,000 and 40,000 fish. So please always measure with as many as on opening day.',
        at: [1, 0],
        look: shape(bars('500:1= 5,000:3= 40,000:48!'), 'Waiting, if the objects are scattered'),
      },
      {
        name: 'Now with sharks',
        ask: 'The director wants five sharks, and all the fish should flee from them.',
        weak: 'Then each fish has to look at each shark 60 times a second.',
        strong:
          'With five sharks, that would even be okay: five numbers that stay in the cache all the time. But I’d turn it around. Each shark looks up the squares around it and scares whoever’s there. That’s a few hundred fish and not 40,000. And the grid’s there already.',
        at: [5],
        look: table(
          'Who looks?,Looks per picture/each fish at each shark,200 thousand/each shark around itself,a few hundred!!',
        ),
      },
    ],
    more: [
      [
        'Isn’t your version harder to read?',
        'A little. That’s why I’d hide it behind a few functions, such as `move_all` and `story_of`. And I’d only do it for the one thing of which there are 40,000, not for the five sharks.',
      ],
      [
        'Would a faster computer help?',
        'Less than you’d think. Processors have become quicker much faster than memory has. So a new computer would mostly wait at a higher clock speed.',
      ],
      [
        'And several cores?',
        'Yes, afterward. Packed arrays are easy to cut: each core gets 10,000 fish in a row. They only have to write into a second copy, so that nobody reads a neighbor that’s half moved.',
      ],
    ],
    sheet: cheat(
      'When it’s the memory',
      'The sign: Faster math, same result|Measure: With as many as on a real day|One trip: 64 bytes, used or not|Pack: What’s used together|Move out: What’s hardly ever used|Sort: Neighbors next to each other|Hide it: Behind a few functions',
    ),
    model: sim(
      'dsHandful',
      {},
      'Read all 64 numbers *row by row* with a cache that holds just *one* row, and still make only *eight trips*.',
      'columns<=0 trips<=8 read>=64 hold<=1',
    ),
  },
  {
    title: 'The race car that stops writing',
    brief:
      'Our race car writes down everything: 200 sensors, 100 times a second. After the race, there are always a few gaps in the data. They’re short, they get longer and longer, and they’re farther and farther apart. Always in the second half, of course, when it gets interesting. What’s going on?',
    aim: 'Do you recognize a growing array by its pattern? And do you know what to do if *usually fast* isn’t good enough?',
    asks: [
      [
        'When exactly do the gaps happen?',
        'After 14 minutes, after 28, and after 56. We’ve never understood it.',
        'Each time, it’s twice as long. That’s the handwriting of an array that doubles when it’s full.',
      ],
      [
        'How long is such a gap?',
        'The last one was about 50 milliseconds. At that speed, the car moves 15 feet.',
        'Copying half a gigabyte takes about that long, at 10 GB per second. That fits.',
      ],
      [
        'What happens to the values in the meantime?',
        'The sensors don’t wait. Whoever isn’t listening misses it.',
        'So it’s no use that it’s fast on average. I need a limit for each single value.',
      ],
      [
        'Do you know how long a race takes?',
        'Mostly 90 minutes. With rain or an accident, it can be three hours.',
        'I could reserve the whole room at the start. But if I’m wrong, I’m back where I was. I want something that can always go on.',
      ],
    ],
    dials: [
      { name: 'Sensors', min: 10, max: 1000, step: 10, start: 200 },
      { name: 'Times per second', min: 10, max: 500, step: 10, start: 100 },
      { name: 'Minutes', min: 5, max: 180, step: 5, start: 90 },
    ],
    math: ([sensors, rate, minutes]) => {
      const all = sensors * rate * 60 * minutes,
        last = 2 ** Math.floor(Math.log2(all - 1)) * 8,
        gap = last / perSecond
      return [
        ['Values at the end', n0(all)],
        ['Room for them', room(all * 8)],
        ['The last move takes', time(gap)],
        ['Values missed meanwhile', n0(gap * sensors * rate)],
      ]
    },
    say: ([sensors, rate, minutes]) => {
      const all = sensors * rate * 60 * minutes,
        k = Math.floor(Math.log2(all - 1)),
        gap = (2 ** k * 8) / perSecond
      return gap * rate < 1
        ? `The last move takes ${time(gap)}, and a sensor only reports every ${time(1 / rate)}. With luck, nobody notices. I still wouldn’t bet a race on it.`
        : `The last move comes after ${round(2 ** k / (sensors * rate * 60))} minutes and takes ${time(gap)}. In that time, each sensor reports ${round(gap * rate)} times, and nobody’s listening.`
    },
    plan: wire(
      'Sensors:0:0|Open block:1:0|List of blocks:2:0|Spare blocks:1:1|Memory card:3:0|Live display:2:1|After the race:3:1',
      '0>1 20,000 a second|1>2 when it’s full|3>1 already there|2>4 behind its back|2>5 the last ten seconds|4>6 any minute, directly',
      [1, 2],
    ),
    steps: [
      [
        'Blocks that never move',
        'Instead of one array that grows, I use many blocks of the same size: 65,536 values each, about three seconds. If one’s full, it goes onto a list, and the next one begins. What has been written once never moves again.',
        3,
        2,
      ],
      [
        'The next block is already waiting',
        'Asking the system for memory can take a moment, too. So at the start, I get a few spare blocks, and a second thread makes sure that there are always two. Now the worst case for one value is: take a block that’s there, and write.',
        4,
        3,
      ],
      [
        'Full blocks go to the card',
        'Since a full block doesn’t change anymore, somebody else can save it in peace. If the car crashes, all but the last three seconds are safe. And the block’s free again after that, so 180 minutes need no more memory than five.',
        5,
        4,
      ],
      [
        'And still find everything at once',
        'All blocks are equally large. Value number 5,000,000 is in block 76, at place 19,264. That’s one division, and no searching. So the display can show the last ten seconds, and the engineers can jump to any minute.',
        7,
        6,
      ],
    ],
    looks: [
      shape(
        [
          row('7 7 8 9*', '', { name: 'block 0, full' }),
          row('9 8 8 7*', '', { name: 'block 1, full' }),
          row('6+ 7+ _ _', '2:here', { name: 'block 2' }),
        ],
        'Nobody has to move when it gets full',
      ),
      shape(
        [bars('doubling:53.7! with_blocks:0.1=')],
        'The longest wait for one value, in milliseconds. Roughly',
      ),
      shape(
        slots('block 74=saved=|block 75=saved=|block 76=being_saved*|block 77=open+', true),
        'Only two of them have to be in memory',
      ),
      code(
        'number = 5_000_000\nblock = number // 65_536   # 76\nplace = number % 65_536    # 19264\nvalue = blocks[block][place]',
        [1, 2],
        'Two steps to any value',
      ),
    ],
    twists: [
      {
        name: 'Just make it larger',
        ask: 'Why so complicated? The car has 8 GB of memory. I’ll reserve 4 GB at the start, and that’s it.',
        weak: 'That’s bad style.',
        strong:
          'Honestly, for this one car, that’s a good answer. 200 sensors need 1.7 GB in three hours. It’s one line of code, and nothing ever moves. I’d still want to know what happens when it’s full after all: a loud warning, and not a crash. Blocks are worth it once somebody adds sensors, or as soon as we want to save during the race. And we do.',
        at: [1, 2],
        look: shape(bars('90_min:0.9 180_min:1.7 reserved:4*'), 'Gigabytes, with 200 sensors'),
      },
      {
        name: 'The card gets slow',
        ask: 'Cards are moody. Sometimes one of them needs two full seconds for a block.',
        weak: 'Then we’d have to buy a better card.',
        strong:
          'Blocks are patient. A full one comes every three seconds, and if it takes two to save it, we’re just about okay. If the card hangs for longer, full blocks pile up in the list, and the spare ones run low. With 20 spares, we can wait for a whole minute. Only if they run out do I have to throw something away, and then I’d rather lose every second value than the last minute.',
        at: [3, 4],
        look: shape(
          slots('spare=12* 13* 14*|waiting=75 76|saved=72= 73= 74=', true),
          'The list absorbs it',
        ),
      },
      {
        name: 'Like in my language, please',
        ask: 'The list in my language doubles as well, and I’ve never noticed anything.',
        weak: 'Then your language is better at that.',
        strong:
          'It does the same thing, and it’s the right choice there. Over a million values, the moves cost one or two steps each, and who cares if one click takes 5 milliseconds longer? Here, somebody does care. That’s the difference between *fast on average* and *fast every time*. You should always ask which one is needed.',
        at: [1],
        look: table(
          'Question,Doubling,Blocks/on average,about 2 moves,no moves/the worst one,all of them!!,one block/in one piece?,yes,no',
        ),
      },
    ],
    more: [
      [
        'How large should a block be?',
        'Small enough that losing it doesn’t hurt, and large enough that the card likes it. Three seconds are 512 KB. I’d make it a power of two, because then the division is just a shift.',
      ],
      [
        'What if somebody wants to delete values?',
        'In a recording? I’d mark them instead of moving everything. The raw data should stay what the sensors said.',
      ],
      [
        'Could you find this problem without the pattern in the gaps?',
        'With a histogram of the waiting times, and not with the average. 99.99% of all writes took a few nanoseconds. The average looked great the whole time.',
      ],
    ],
    sheet: cheat(
      'Fast every time',
      'The sign: Pauses at 1, 2, 4, 8 …|The reason: Full, so everything moves|On average: Two moves, perfectly fine|At worst: All of them at once|Blocks: Nothing ever moves|Spares: Get them before you need them|Find: Divide, and the rest is the place',
    ),
    model: sim(
      'dsGrow',
      {},
      'Put in *48* things so that at most *one* place is empty at the end, with no more than *three* moves per thing.',
      'n>=48 empty<=1 each<=3',
    ),
  },
  {
    title: 'Who’s been silent for five minutes?',
    brief:
      'We run a chat app. 500,000 phones are connected to one server, and each says something about once a minute, even if it’s just “I’m still here”. If one’s silent for five minutes, we want to hang up. Right now, we look through all of them five times a second, and that eats a quarter of a core. Can you do better?',
    aim: 'Do you see the order that’s hidden in the problem? And are you honest enough to calculate if the simple way would do?',
    asks: [
      [
        'Does it have to be exactly five minutes?',
        'No. Five minutes and ten seconds would be fine, too.',
        'That’s worth a lot. I’ll come back to it at the end.',
      ],
      [
        'Is it the same five minutes for everybody?',
        'For now, yes. Maybe ten for paying customers one day.',
        'Then whoever spoke last is also the last one to time out. The order comes for free, and nobody ever has to sort.',
      ],
      [
        'What does the server do with a message?',
        'It finds the connection in a hash table, and there’s an object with everything about that phone.',
        'So I have the object in my hand already. If it knows its own neighbors, I don’t need to search for anything.',
      ],
      [
        'Why is the current way so slow?',
        'We go through the hash table and ask each object when it last spoke.',
        'Half a million objects, all over memory. That’s half a million trips, and nearly all of them for the answer “not yet”.',
      ],
    ],
    dials: [
      { name: 'Phones', min: 10000, max: 5000000, step: 10000, start: 500000 },
      { name: 'One message every … seconds', min: 5, max: 120, step: 5, start: 60 },
      { name: 'Look through all every … seconds', min: 1, max: 60, step: 1, start: 10 },
    ],
    math: ([phones, every, look]) => {
      const messages = phones / every
      return [
        ['Messages per second', n0(messages)],
        ['A sorted array: moving up, per second', time((messages * (phones / 2) * 8) / perSecond)],
        ['A chain: six arrows each, per second', time(messages * 6 * trip)],
        ['All times in one row, per second', time((phones * 8) / perSecond / look)],
      ]
    },
    say: ([phones, every, look]) => {
      const chain = (phones / every) * 6 * trip
      return chain > 1
        ? 'Even the chain would need more than a whole core for that. Then I’d take the row of times, and I’d forget about being exact to the second.'
        : look > 20
          ? `The plain row costs next to nothing, but it’s up to ${look} seconds late. The chain takes ${per(chain * 100)} of a core and is right to the second. Now it’s a question of what you need.`
          : `Surprise! The chain is good, with ${per(chain * 100)} of a core. But a plain row with nothing but times is even cheaper, because it’s read from front to back. The price is that we’re up to ${n0(look)} ${look === 1 ? 'second' : 'seconds'} late.`
    },
    plan: wire(
      'Phones:0:0|Hash table:1:0|Connection:2:0|Front, silent longest:2:1|End, just spoke:3:0|Cleaner:1:1|Hang up:0:1',
      '0>1 “I’m still here”|1>2 by number|2>4 unhook, go to the end|5>3 once a second|5>6 only if it’s time',
      [2, 3],
    ),
    steps: [
      [
        'A chain in the order of speaking',
        'All connections hang on one chain. Whoever says something is unhooked and hung on again at the end. So the front is always the one who’s been silent the longest, and nobody has to sort.',
        5,
        3,
      ],
      [
        'The arrows belong to the connection',
        'I don’t create any extra boxes for the chain. Each connection gets two more fields: who’s before me, and who’s after me. The hash table already brings me there. So it takes no search, just a few arrows, and no new memory.',
        6,
        4,
      ],
      [
        'The cleaner only looks at the front',
        'Once a second, the cleaner asks the first one: has it been five minutes? If so, it hangs up and asks the next one. At the first “no”, it can stop, because everybody behind has spoken later. On most days, that’s one single question.',
        7,
        5,
      ],
    ],
    looks: [
      shape(
        chain('ida <> ben <> cleo <> dan', 'ida:4:10 dan:0:02'),
        'Front: silent the longest. End: has just spoken',
      ),
      shape(
        [slots('812=cleo|813=dan'), chain('ida <> ben <> dan <> cleo+', 'ida:front cleo:end')],
        'Cleo has spoken. The table finds Cleo, and the arrows do the rest',
      ),
      table('Silent for,What the cleaner does/5:03,hang up/5:01,hang up/4:58,stop!!/4:57,never asked'),
    ],
    twists: [
      {
        name: 'Just a plain row?',
        ask: 'My colleague says: put the last times of everybody into one array and go through it every ten seconds. No chain at all.',
        weak: 'That’s half a million steps, so it’s slower.',
        strong:
          'Your colleague is right, and it’s my favorite answer of the day. Half a million times with 8 bytes are 4 MB, and read from front to back, that takes less than a millisecond. Today’s version is only slow because it runs all over memory. You did say ten seconds don’t matter. So I’d build that first. The chain wins if it has to be exact or if the front matters by itself, as in a cache.',
        at: [3, 5],
        look: shape(
          bars('today:250! chain:5 plain_row:0.04='),
          'Milliseconds of work per second, roughly',
        ),
      },
      {
        name: 'Ten minutes for some',
        ask: 'It’s happened: paying customers get ten minutes.',
        weak: 'Then I’d sort the chain by the time when each one runs out.',
        strong:
          'With one chain, the order would be gone. A message from a normal customer would have to go into the middle, and finding that place is a search. So I’d take two chains, one for each rule. In each, the order comes for free again, and the cleaner asks two people at the front. If there were a hundred different times, I’d switch to a heap or a wheel with slots for seconds.',
        at: [3, 4],
        look: shape(
          [
            chain('ida <> ben', 'ida:front', '', { name: 'five minutes' }),
            chain('zoe <> max', 'zoe:front', '', { name: 'ten minutes' }),
          ],
          'In each chain, the order is right by itself',
        ),
      },
      {
        name: 'Two threads at once',
        ask: 'Since yesterday, the server crashes now and then. We’ve had eight threads since yesterday, too.',
        weak: 'I’d use a lock for the whole server.',
        strong:
          'Unhooking changes up to six arrows. If two threads do that to neighbors at the same time, one of them writes an arrow to somebody who’s already gone. So the chain needs a lock, and since every message needs it, everybody would wait there. I’d cut it up: each thread has its own phones, its own chain and its own cleaner. Then nobody has to share anything.',
        at: [2, 4],
        look: shape(
          [
            chain('ida <> ben <> cleo', '', '', { name: 'thread 1' }),
            chain('dan <> eve', '', '', { name: 'thread 2' }),
          ],
          'Nothing in common, so nobody waits',
        ),
      },
    ],
    more: [
      [
        'Why with arrows in both directions?',
        'To unhook somebody, I need to change the one before. With one direction, I’d have to walk there from the front. The second arrow saves exactly this walk.',
      ],
      [
        'What can go wrong if a connection is closed in between?',
        'Then it has to get off the chain first and only then disappear. The other way around, somebody’s arrow points at memory that belongs to somebody else. I’d write one function that always does both.',
      ],
      [
        'Where have you seen this before?',
        'In nearly every cache. “Whoever was used just now goes to the end, and the front is thrown out.” It’s the same chain with the same hash table, just for memory instead of phones.',
      ],
    ],
    sheet: cheat(
      'A chain that sorts itself',
      'The idea: Whoever moves goes to the end|The front: Always the oldest|Two arrows: Get out without searching|In the object: No extra boxes|Stop: At the first “not yet”|Another rule: Another chain|Before all that: Calculate the plain row',
    ),
    model: sim(
      'dsBoth',
      {},
      'Take out *two* things from the middle without any walking, and let the *umbrella* leave as well.',
      'out>=3 walk<=0 first<=0',
    ),
  },
  {
    title: 'A crackle in the interpreter’s ear',
    brief:
      'At our conferences, interpreters work from home. Their voices go over the internet to the headsets in the hall. Every few minutes, it crackles, and sometimes the voice lags behind by several seconds. The same program writes the sound into a list at the back and takes it out at the front. Where would you start?',
    aim: 'Can you build a queue that never grows and never makes anybody wait? And do you decide on purpose what happens if it’s full or empty?',
    asks: [
      [
        'How does the sound arrive?',
        'In small packets, 20 milliseconds each. 48,000 numbers per second, 2 bytes each.',
        'So one packet is 1,920 bytes, always. Equal pieces are perfect for a fixed shelf.',
      ],
      [
        'And how regularly?',
        'Mostly every 20 milliseconds. But sometimes one’s 40 late, and then three come at once.',
        'The sound card doesn’t care about that. It wants its packet every 20 milliseconds. I need a cushion between the two.',
      ],
      [
        'How much delay is okay?',
        'If the speaker on stage laughs, people should laugh, too. About a fifth of a second.',
        'That’s my limit in the other direction. The larger the cushion, the later the joke.',
      ],
      [
        'Which language is it, and what does the list do?',
        'A list that deletes its first element. In tests, that was fast.',
        'It moves everybody else up by one, each time. And when it grows, it asks for memory in the middle of the sound.',
      ],
    ],
    dials: [
      { name: 'Milliseconds in one packet', min: 5, max: 60, step: 5, start: 20 },
      { name: 'Packets can be late by … ms', min: 0, max: 200, step: 5, start: 40 },
      { name: 'Places in the ring', min: 2, max: 64, step: 2, start: 8 },
    ],
    math: ([ms, late, places]) => {
      const ahead = Math.ceil(late / ms) + 1
      return [
        ['One packet', room(48 * 2 * ms)],
        ['Packets to wait for at the start', n0(ahead)],
        ['So the delay is', n0(ahead * ms) + ' ms'],
        ['The whole ring', `${room(48 * 2 * ms * places)}, ${n0(places * ms)} ms`],
      ]
    },
    say: ([ms, late, places]) => {
      const ahead = Math.ceil(late / ms) + 1
      return ahead * 2 > places
        ? `If ${ahead} packets are waiting and just as many come at once, ${places} places aren’t enough. I’d take at least ${ahead * 2}.`
        : ahead * ms > 200
          ? `That’s safe, but people would hear everything ${n0(ahead * ms)} milliseconds late. The laughter comes too late, and that’s worse than a crackle now and then. I’d accept a few gaps.`
          : `With ${ahead} ${ahead === 1 ? 'packet' : 'packets'} ahead, there’s always something to play, and ${n0(ahead * ms)} milliseconds of delay won’t bother anybody.`
    },
    plan: wire(
      'Voice from home:0:0|Network thread:1:0|Ring:2:0|Sound card:3:0|How full is it?:2:1|Soft fade:3:1|Pace keeper:1:1',
      '0>1 every 20 ms, more or less|1>2 only writes|2>3 only reads|4>2 keep three ahead|5>3 if it’s empty|4>6 over a minute|6>1 one number more or less',
      [2],
    ),
    steps: [
      [
        'A ring with fixed places',
        'I take eight places for one packet each, and two counters: how many were written, and how many were read. Divide a counter by eight, and the remainder is the place. Nothing moves, nothing grows, and nobody asks for memory while it’s running.',
        4,
        3,
      ],
      [
        'A cushion before it starts',
        'The sound card waits until three packets are there. After that, one can be 40 milliseconds late without anybody hearing it. If I notice that the line’s very good tonight, I can make the cushion smaller bit by bit.',
        5,
        4,
      ],
      [
        'Empty and full, on purpose',
        'Empty: the last sound fades out softly within 5 milliseconds. A hard stop is what people hear as a crackle. Full: the *oldest* packet goes, because nobody needs to hear what was said a second ago. That also cures the lag.',
        6,
        5,
      ],
      [
        'Two clocks are never the same',
        'The interpreter’s computer may send 48,001 numbers a second while the hall plays 48,000. After an hour or so, the ring’s full or empty for no visible reason. So I watch how full it is over a minute, and then I leave out or repeat one single number now and then. Nobody can hear that.',
        7,
        7,
      ],
    ],
    looks: [
      shape(
        [row('_ _ _ _ _ p21* p22 p23', '0:write 5:read')],
        'Written: 24 so far. Read: 21. So three are waiting, and the next one goes to place 0',
      ),
      shape(
        bars('at_the_start:3 one_late:2 two_late:1 then_three:3', 3),
        'How many are waiting. The line is the goal',
      ),
      table(
        'The ring is,What happens,What people hear/empty,fade out softly,a tiny pause/full,the oldest goes,a small jump/fine,nothing,every word',
      ),
      shape(bars('now:3 30_min:5 60_min:7 80_min:8!', 8), 'If nobody takes care of the clocks'),
    ],
    twists: [
      {
        name: 'Is it full or empty?',
        ask: 'If the reading mark and the writing mark are at the same place, how do you know which one it is?',
        weak: 'I’d keep an extra switch for that.',
        strong:
          'Both threads would have to change the switch, and that’s where trouble starts. My two counters never go back to zero. If they’re equal, the ring’s empty. If they’re eight apart, it’s full. Only the network thread writes the first one, and only the sound card writes the second one. So they never get in each other’s way, and I don’t need a lock.',
        at: [1, 2, 3],
        look: table(
          'Written,Read,So the ring is/24 in all,24 in all,empty/32 in all,24 in all,full/27 in all,24 in all,three waiting',
        ),
      },
      {
        name: 'A packet’s missing',
        ask: 'Sometimes packet 22 never arrives, and sometimes it comes after 23.',
        weak: 'Then I’d ask for it again.',
        strong:
          'That would take too long for sound. But each packet has a number, and the number decides the place: 22 always goes to place 6. So it doesn’t matter if 23 was there first. If 22 still isn’t there when it’s its turn, we play something soft in its place. And if it comes even later, it’s thrown away.',
        at: [2, 5],
        look: shape(row('_ _ _ _ p20= p21* gap! p23', '5:now'), 'Place 6 is waiting for number 22'),
      },
      {
        name: 'Thirty languages',
        ask: 'Next year, it’s thirty languages in one hall. Thirty rings?',
        weak: 'I’d put all the languages into one large ring.',
        strong:
          'Yes, thirty rings. They’re 15 KB each, so that’s half a megabyte. And the French one doesn’t suffer if the Finnish line is bad. In one shared ring, the slowest one would hold up everybody behind it. I’d only share the thread that puts things in, since it’s bored most of the time.',
        at: [2],
        look: shape(
          [
            row('p7 p8 p9 _', '', { name: 'French', from: false }),
            row('p5! _ _ _', '', { name: 'Finnish', from: false }),
          ],
          'Each language has its own cushion',
        ),
      },
    ],
    more: [
      [
        'Why eight places, and not seven?',
        'Because the remainder of a division by eight is just the last three bits. That’s the quickest math there is. With seven, it would work, too, only a bit slower.',
      ],
      [
        'How would you test that?',
        'With a line that I make bad on purpose: late packets, missing ones, three at once. Then I count how often the ring was empty. I wouldn’t test it with good internet at the office.',
      ],
      [
        'What was wrong with the list?',
        'Taking something out at the front moves all the others. With ten packets, nobody notices. But if it lagged for a minute, it was 3,000, and then it got slower just when it was behind already.',
      ],
    ],
    sheet: cheat(
      'A ring for sound',
      'Fixed: Nothing grows, nothing moves|Two counters: One for each side|Equal: Empty|As far apart as there are places: Full|Cushion: As late as a packet can be|Empty: Fade out softly|Full: The oldest one goes|Clocks: Never quite the same',
    ),
    model: sim(
      'dsFull',
      {},
      'Make the program *unsure*: fill the line with four people while it only has the two marks.',
      'waiting>=4 sure<=0',
    ),
  },
  {
    title: 'Only the new tools are slow',
    brief:
      'We rent out tools: drills, ladders, excavators. Our program finds each tool by its number, in a table that somebody here wrote 15 years ago. It was always quick. In March, we bought another company with 25,000 tools, and since then, a rental contract takes three seconds to open. Why?',
    aim: 'Do you ask what the keys look like? And can you explain why one table can be quick for some numbers and slow for others?',
    asks: [
      [
        'How many tools do you have now?',
        '65,000. Before that, it was 40,000.',
        'One and a half times as many, and a hundred times as slow? It can’t be the amount alone.',
      ],
      [
        'What do the numbers look like?',
        'Ours are 1, 2, 3 and so on. Theirs are strange: 65,537, 131,073, 196,609. Somebody packed two things into one number, the tool in front and the depot at the end. They had two depots.',
        'That’s where I’d look first. If all keys have something in common, that’s poison for a table that only uses this part.',
      ],
      [
        'How does your table choose a locker?',
        'It takes the last 16 bits of the number. That’s very quick, and it spreads ours perfectly.',
        'And with theirs, the last 16 bits are just the depot: 1 or 2. So 25,000 tools stand in line at two lockers.',
      ],
      [
        'Is it slow for your own old tools, too?',
        'No, that’s the strange part. A contract looks up everything that the customer has ever rented, up to 5,000 tools. It’s only slow if those are theirs.',
        'That fits. Most lockers are fine. Two of them hold thousands of tools, and whoever lives there has to be searched for among all of them.',
      ],
    ],
    dials: [
      { name: 'New tools', min: 1000, max: 200000, step: 1000, start: 25000 },
      { name: 'Lockers that they end up in', min: 1, max: 400, step: 1, start: 2 },
      { name: 'Lookups for one contract', min: 100, max: 10000, step: 100, start: 4800 },
    ],
    math: ([tools, lockers, lookups]) => {
      const full = Math.ceil(tools / lockers),
        looks = (full + 1) / 2
      return [
        ['In each of these lockers', n0(full)],
        ['Looks for one tool', round(looks)],
        ['Time for one tool', time(looks * trip)],
        ['For the whole contract', time(looks * trip * lookups)],
      ]
    },
    say: ([tools, lockers, lookups]) => {
      const s = ((Math.ceil(tools / lockers) + 1) / 2) * trip * lookups
      return s > 1
        ? `That’s ${time(s)}, just for walking along the chains. In a table that spreads well, each tool takes one or two looks, and all of it together would take about a millisecond.`
        : s > 0.05
          ? `With ${n0(lockers)} lockers, it’s ${time(s)}. It’s getting better, but it’s still a lot for a question that should need one or two looks.`
          : 'If they’re spread over that many lockers, nobody notices anymore. So it’s not about the number of tools. It’s about where they land.'
    },
    plan: wire(
      'Tool number:0:0|Mixer:1:0|Locker:2:0|Short chain:3:0|Secret of the day:1:1|Counter of looks:2:1|Twice as many lockers:3:1',
      '0>1 65,537|1>2 the last 16 bits|2>3 is it this one?|4>1 chosen at the start|5>2 longest chain?|6>3 if it’s ¾ full',
      [1],
    ),
    steps: [
      [
        'Look into the lockers',
        'Before I change anything, I count: how many tools are in each locker? That takes ten lines. I expect 40,000 lockers with one tool, and two with more than 10,000. Then everybody in the room can see what’s wrong.',
        4,
        3,
      ],
      [
        'Mix first, then cut',
        'The mixer is the repair. It multiplies the number by a large odd one and shifts it a bit, so that *each* digit has a say in the last 16 bits. After that, the depot doesn’t matter anymore. It’s two lines of code, and the tools have to be put in once again.',
        5,
        4,
      ],
      [
        'Count, so it never surprises us again',
        'The table remembers its longest chain. Normally, that’s five or six. If it’s ever more than 20, there’s a note in the log. And when it’s three quarters full, it gets twice as many lockers, because the old one never grew.',
        7,
        6,
      ],
    ],
    looks: [
      shape(
        bars('locker_1:12501! locker_2:12501! locker_3:1 locker_4:1 locker_5:1'),
        'Tools per locker, before the repair',
      ),
      table(
        'Tool,Before,After mixing/65537,locker 1,locker 32391/131073,locker 1,locker 6551/196609,locker 1,locker 46247',
      ),
      shape(
        bars('no_tool:61 one:30 two:8 three:1'),
        'Out of 100 lockers, this many hold none, one, two or three',
      ),
    ],
    twists: [
      {
        name: 'Why not the built-in one?',
        ask: 'Every language has had a good hash table for twenty years. Why should we repair ours?',
        weak: 'Because we know our own one best.',
        strong:
          'We shouldn’t. I’d repair it today because that’s two lines and the customers are waiting. Next week, I’d replace it with the one from the language. It mixes better, it grows by itself, and thousands of people have already found its mistakes. What we should keep is the lesson: if a table is suddenly slow, look at the keys first.',
        at: [1, 2, 6],
        look: table(
          'What,Ours,Built-in/mixes well,since today,yes/grows,no!!,yes/tested by,us,millions',
        ),
      },
      {
        name: 'Somebody does it on purpose',
        ask: 'Customers can soon enter their own tool numbers on our website. Is that a problem?',
        weak: 'Not if we limit the length.',
        strong:
          'It can be. If the mixer is known, somebody can look for thousands of numbers that all land in one locker, and then our website stands still. That has really happened to many languages. The remedy is a secret: at each start, the table chooses a random number and mixes it in. Nobody outside can calculate the lockers anymore. Most built-in tables do that for texts today.',
        at: [4],
        look: shape(
          slots('Monday 0=a b c d!|Tuesday 0=b|Tuesday 1=d a|Tuesday 2=c', true),
          'The same four names, with another secret',
        ),
      },
      {
        name: 'And now in order',
        ask: 'For the yearly inventory, we need all tools by number. How does your table do that?',
        weak: 'I’d just read out the lockers from the first to the last.',
        strong:
          'Not at all, and the better it mixes, the less. For once a year, that’s no problem: take all 65,000, sort them, done. That takes a few dozen milliseconds. If somebody needed it all day, or all tools from 4,000 to 5,000, I’d keep a search tree next to it. A table can only answer one question, and it answers it very well.',
        at: [2],
        look: shape(
          [slots('0=9000|1=12|2=4096|3=77'), tree('(4096 (12 _ 77) 9000)', '', { name: 'in order' })],
          'The table knows nothing about order',
        ),
      },
    ],
    more: [
      [
        'Why didn’t anybody notice this in a test?',
        'Because the test used 65,000 numbers in order. Those were perfect for the old rule. I’d test with the real numbers from both companies, and with a few nasty ones.',
      ],
      [
        'What if two different tools get the same locker anyway?',
        'That’s normal, and it has to be. With 65,000 tools in 131,072 lockers, thousands share one. A short chain sorts that out, and the full number decides.',
      ],
      [
        'Could you make the lockers so many that nobody shares?',
        'You’d be surprised how many you need. By the birthday math, there’d still be shared ones with a billion lockers. So it’s cheaper to live with it.',
      ],
    ],
    sheet: cheat(
      'When a table gets slow',
      'First: Look at the keys|Then: Count what’s in each locker|The sign: Most are empty, a few are huge|Mix: Every digit has a say|Secret: If strangers choose the keys|Grow: At three quarters|Watch: The longest chain|In order: Ask somebody else',
    ),
    model: sim(
      'dsStrings',
      {},
      'Take at least *twelve* lockers for all *24* things, and still make one string *nine* long.',
      'things>=24 lockers>=12 longest>=9',
    ),
  },
]
