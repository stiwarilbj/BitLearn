import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  labels,
  lengths,
  lesson,
  page,
  parts,
  story,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { bits, cells, row, shape, slots, tree, web } from '../draw.ts'

const log = (n: number) => Math.floor(Math.log2(n))
const say = (n: number) => n.toLocaleString('en-US')

export default {
  2958: lesson(
    [
      page(
        'Which things belong together?',
        `After a sharp turn, three suitcases lie open in tram 7, and everything is on the floor. Now people remember: “The hat and the key were in the same suitcase.” “The key and the ring, too.”

Nobody ever says that the *hat and the ring* belong together. But they do! After a thousand hints like these, how do you find out quickly whether two things came from the same suitcase?`,
        shape(
          web(
            'hat:0:0 key:1:0 ring:2:0 lamp:3:0 drum:0:1 book:1:1 coin:2:1 shoe:3:1',
            'hat-key key-ring drum-book coin-shoe',
            '',
            110,
          ),
          'Each line is a hint. So far, there are four groups',
        ),
      ),
      page(
        'Everybody points at somebody',
        `Choose one thing in each group to speak for it. Everybody else points at the speaker, or at somebody who points at the speaker. If two groups turn out to be one, a *single* speaker has to point at the other.`,
        walk(
          'At the start=Each thing is its own group, and speaks for itself.|Hat and key=The hat now points at the key. The key speaks for both.|Key and ring=The key speaks for its group, so it points at the ring. The hat doesn’t have to do anything.',
          (i) => shape(tree(['hat= key= ring=', '(key= hat) ring=', '(ring= (key hat))'][i])),
        ),
      ),
    ],
    [
      page(
        'The same speaker, the same group',
        `Do the hat and the lamp belong together? Start at the hat and go up until you meet somebody who speaks for themselves. Do the same with the lamp. If you end up at the same one, the answer’s yes.

That’s the whole structure. It’s called [[union-find]], it’s from 1964, and it’s just a shelf of numbers: for each thing, the place of the one it points at.`,
        shape(
          tree('(ring= (key* hat* coin) lamp*) (book= drum shoe)'),
          'From the hat and from the lamp, you end up at the ring',
        ),
      ),
      page(
        'Couldn’t you just take a walk?',
        `You could draw a map of all hints, and walk from the hat as far as you can. That’s right, too. But new hints keep coming in, and after each one, people want to know something else.`,
        dial(
          'Things',
          '100|*10000|1000000',
          (n) =>
            `With {} things, a walk may visit all **${say(n)}** of them for one question. Going up takes at most about **${log(n)}** steps, if you follow the rule from the next lesson.`,
          (n) => columns(`A walk:${n}|Going up:${log(n)}`, '', 'Steps for one question, at most'),
        ),
      ),
    ],
    [
      page(
        'Groups that only grow',
        `Whenever things are put together bit by bit, and never taken apart, this is the right tool. It doesn’t know *why* two things belong together, or how to get from one to the other. Only that they do.`,
        tiles(
          ':camera: Areas in a picture=Two pixels next to each other with the same color are one area.|:network: Cables=Is this computer already connected to that one?|:user: Accounts=The same phone number, so it’s probably the same person.|:equal: Equations=If a = b and b = c, then a and c are the same, too.',
        ),
      ),
    ],
  ),
  2959: lesson(
    [
      page(
        'How a group becomes a queue',
        `Suppose it’s always the big group that moves. One more thing arrives, and the whole group points at it. And then at the next one. After a thousand hints, the group is a long chain, and the hat has to ask a thousand others to find out who speaks for it.

You’ve seen this before: a search tree without any balance does the same.`,
        shape(
          tree('(shoe= (coin (book (drum (lamp hat*)))))'),
          'One group, and five steps from the hat to the top',
        ),
      ),
      page(
        'Who should point at whom?',
        `When two groups meet, you can choose. And it makes a difference: everybody in the group that moves gets one step farther away from the top.`,
        flip(
          'The large one moves=Four things are one step farther away now.',
          'The small one moves=Only the shoe and the coin are. The others haven’t even noticed.',
          shape(tree('(shoe= coin (ring* hat* key* lamp*))')),
          shape(tree('(ring= hat key lamp (shoe* coin*))')),
        ),
      ),
    ],
    [
      page(
        'Twice as many, each time',
        `Why does this keep the ways short? Look at it from the hat’s point of view. When does its way get longer? Only if its group moves. And its group only moves if the *other* one is at least as large.

So with each extra step, the group becomes at least twice as large. And nothing can double very often before everybody’s in it.`,
        table(
          'The way to the top|At least in the group\n1 step|2 things\n2 steps|4 things\n3 steps|8 things\n10 steps|1,024 things\n20 steps|over a million things',
        ),
      ),
      page(
        'How long can it get?',
        `That’s the worst that can happen, even if somebody gives you the hints in the meanest order they can think of.`,
        dial(
          'Things',
          '1000|*1000000|8000000000',
          (n) => `With {} things, nobody’s ever more than **${log(n)}** steps away from the top.`,
          (n) =>
            columns(
              `Any order:${n - 1}|The smaller one moves:${log(n)}`,
              '',
              'The longest possible way',
            ),
        ),
      ),
    ],
    [
      page(
        'One more number for each speaker',
        `To know who’s smaller, each speaker remembers how large their group is. When a group moves, add its size to the other one. That’s all. Some programs remember the *height* instead. Both work, and the limit is the same.

It’s a trade you’ll see again and again: one comparison when you put things together, and every question after that is quick.`,
        compare(
          ':user: By size=Who has more things? Useful anyway, because you can show it.',
          ':ruler: By height=Who has the longer way? A smaller number, and it rarely changes.',
          shape(tree('(ring/5_things= hat key (shoe coin))')),
          shape(tree('(ring/2_steps= hat key (shoe coin))')),
        ),
      ),
    ],
  ),
  2960: lesson(
    [
      page(
        'Next time, I’ll go there directly',
        `Your first day at an office. Who’s responsible for the keys? Ask Kim. Kim says: ask Noor. Noor says: ask Sam. And Sam it is. What do you do the next time? You go straight to Sam, of course.

Everybody you’ve asked could do the same. They just heard the answer as well.`,
        story(
          'The first time=You ask Kim, then Noor, then Sam. Three steps.|On the way back=Kim, Noor and you all write down: “Keys? Sam.”|The second time=One step, for each of you.',
          (i) =>
            shape(
              tree(['(Sam= (Noor* (Kim* you*)))', '(Sam= Noor+ Kim+ you+)', '(Sam= Noor Kim you*)'][i]),
            ),
        ),
      ),
      page(
        'The tree becomes flat by itself',
        `That’s exactly what union-find does. It has to walk up anyway. So on the way back, everybody along the way gets to point straight at the top. It’s called [[path compression]].`,
        walk(
          'The shoe asks=Six steps up to the hat.|On the way back=All six point at the hat now. The next question takes one step, for any of them.|And their friends=The coin was hanging below the book. Its way got shorter as well, and it never asked anything.',
          (i) =>
            shape(
              tree(
                [
                  '(hat= (key* (ring* (lamp* (drum* (book* shoe* coin))))))',
                  '(hat= key+ ring+ lamp+ drum+ (book+ coin) shoe+)',
                  '(hat= key ring lamp drum (book* coin*) shoe)',
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'One extra line of code',
        `You don’t even need a second pass. This version lets everybody skip one: point at the one that your boss points at. The way becomes half as long each time you walk it, and that’s nearly as good.

It may be the best deal in this course. One line, no extra memory, and the structure gets better the more you use it.`,
        code(
          'def top(x):\n    while boss[x] != x:\n        # skip one\n        boss[x] = boss[boss[x]]\n        x = boss[x]\n    return x',
          [3],
        ),
      ),
      page(
        'How quick is it with both tricks?',
        `The smaller group moves, and everybody takes shortcuts. In 1975, Robert Tarjan worked out what a question costs on average then. The answer is a number that’s nearly always four or less.`,
        dial(
          'Things',
          '1000|*1000000|1e80',
          (n) =>
            n > 1e9
              ? 'Even with {} things, about as many as there are atoms in the universe, it stays at about **4** steps on average.'
              : `With {} things, the longest way could have **${log(n)}** steps. On average, it’s at most about **4**.`,
          (n) =>
            columns(`The longest way:${log(n)}|On average:4`, '', 'Steps, with both tricks. Roughly'),
        ),
      ),
    ],
    [
      page(
        'What it can’t do',
        `Nothing’s free, and here, the price is what you *can’t* ask anymore. The arrows only go up, so nobody at the top knows who’s below them. And shortcuts throw away the history: once all arrows point at the top, you can’t tell who joined whom.

If you need that, you have to leave out the shortcuts. That’s what comes next.`,
        table(
          'Quick|Not possible\nDo these two belong together?|Who else is in this group?\nPut two groups together|Take two groups apart\nHow many groups are there?|Who told us that?',
        ),
      ),
    ],
  ),
  2961: lesson(
    [
      page(
        'The speaker can know more',
        `There’s only one speaker for each group, so that’s a good place for anything that concerns everybody: how many things are there, how much are they worth, which one was found first?

When two groups come together, the new speaker needs both answers. Sizes are added up. For the oldest one, the older of the two wins. If you can put it together from two halves, a speaker can know it.`,
        shape(tree('(ring/4_things,_90_euros= hat key lamp) (drum/2_things,_15_euros= book)')),
      ),
      page(
        'And each arrow can have a number',
        `“The key was two places to the right of the hat.” That’s more than “they belong together”. So write it on the arrow: how far am I from the one I point at? On the way up, you add up the numbers.`,
        walk(
          'The first clue=The key is 2 to the right of the hat.|The second clue=The drum is 3 to the right of the key.|Nobody said that=How far is the drum from the hat? Just walk up: 3 and 2 make 5.',
          (i) =>
            shape([
              tree(['(hat= key/+2*) drum=', '(hat= (key/+2 drum/+3*))', '(hat= (key/+2* drum/+3*))'][i]),
              row(['hat* _ key* _ _ _', 'hat _ key* _ _ drum*', 'hat* _ key _ _ drum*'][i], '', {
                from: false,
                wide: 8,
              }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Ready to be taken back',
        `One of the hints was wrong. Can you undo it? If you *don’t* take shortcuts, each hint changes exactly one arrow. So put a note on a pile: this thing pointed there before.

To take back the last hint, take the top note and turn the arrow around. That only works from the newest one to the oldest. But that’s how undo works everywhere.`,
        shape([
          tree('(ring= (key! hat) lamp)'),
          row('hat:_itself key:_itself*', '1:take_this_one', { from: false, name: 'the pile of notes' }),
        ]),
      ),
      page(
        'Shortcuts or undo?',
        `You can have either of them, but not both. With shortcuts, a single question can change a hundred arrows, and nobody wants to write all of them down.`,
        flip(
          'With shortcuts=Quicker on average. But asking already changes things, so there’s nothing simple to take back.',
          'Without them=Up to 20 steps for a million things. One arrow for each hint, and one note to undo it.',
          shape(tree('(hat= key+ ring+ lamp+ drum+)')),
          shape(tree('(hat= (key ring) (lamp+ drum))')),
        ),
      ),
    ],
    [
      page(
        'Distances that aren’t meters',
        `The number on the arrow can stand for anything that you can add up and take back again. So the same few lines solve riddles that have nothing to do with shelves.

And they notice right away when somebody tells you something that can’t be true. You’ve just caught a clue like that.`,
        tiles(
          ':scale: Exchange rates=One euro is so many dollars, one dollar so many yen. So what’s a euro in yen?|:swap: Two teams=“They’re on different teams” is a distance of one. Two of them, and you’re on the same team again.|:clock: Time zones=Who’s how many hours ahead of whom?|:play: Keys in music=This song is three half steps above the other one.',
        ),
      ),
    ],
  ),
  2962: lesson(
    [
      page(
        'Who was here on Monday?',
        `The tram company has 64 drivers, numbered from 0 to 63. Who was working on Monday? You could make a list of names, or a set.

Or you use *one single number*. In a computer, a number is a row of 64 switches anyway. Switch 5 is on? Then driver 5 was there. The smallest thing your processor ever works with can hold the answer for everybody. This is a [[bitset]].`,
        shape(
          bits('0010110100110010', '', '', { name: 'the first 16 drivers', down: true }),
          'Green is on. As a number, it’s 11,570',
        ),
      ),
      page(
        'One step for everybody',
        `Now comes the best part. Processors can combine two numbers, switch by switch, in a single step. And each of those steps is a question about *people*.`,
        choose(
          'and|or|xor',
          [
            'With {}, a switch is on if it’s on in both. Who was here on both days?',
            'With {}, a switch is on if it’s on in at least one. Who was here at all?',
            'With {}, a switch is on if the two are different. Who was here on exactly one day?',
          ],
          (i) =>
            shape([
              bits('0010110100110010', '', '', { name: 'Monday', down: true }),
              bits('0110010100010110', '', '', { name: 'Tuesday', down: true }),
              bits(['0010010100010010', '0110110100110110', '0100100000100100'][i], '', '', {
                name: 'the result',
                down: true,
              }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Just one switch',
        `To get at driver 5, you need a number in which *only* switch 5 is on. Take a 1, and push it five places to the left: \`1 << 5\`. That’s your finger on the switch.

Then it’s always the same few lines, in nearly every programming language.`,
        code(
          'finger = 1 << 5\n\nseen = seen | finger    # on\nseen = seen & ~finger   # off\nseen = seen ^ finger    # flip\n\nif seen & finger:\n    print("driver 5 was here")',
          [0],
          'Four things you can do with one switch',
        ),
      ),
      page(
        'And with millions of people?',
        `Then you take a shelf of numbers. Person 200 is in number 3, at switch 8, because 200 = 3 × 64 + 8. It still takes only one bit for each person, whether they were there or not.`,
        dial(
          'People',
          '64|10000|*10000000',
          (n) =>
            `{} people need **${n < 1e6 ? say(n / 8) + ' bytes' : (n / 8e6).toFixed(2) + ' MB'}** of switches. As a list with everybody’s number, it’d be ${n < 1e6 ? say(n * 8) + ' bytes' : say((n * 8) / 1e6) + ' MB'}.`,
          (n) => columns(`Switches:${n / 8}|A list:${n * 8}`, '', 'Bytes, if everybody was there'),
        ),
      ),
    ],
    [
      page(
        'Where the switches are',
        `Many things that look like ordinary numbers are really rows of switches. Once you know that, a lot of old code suddenly makes sense.`,
        tiles(
          ':lock: File permissions=Read, write and run for three groups: nine switches. That’s the 755 in the terminal.|:crown: Chess=A board has 64 squares. “All white pawns” is one number.|:calendar: Weekdays=Every Monday and Thursday? Seven switches.|:users: Active today=One row for each day. “Here on all seven days” is an *and* of seven rows.',
        ),
      ),
    ],
  ),
  2963: lesson(
    [
      page(
        'How many were here?',
        `You have a row of 64 switches, and you want to know how many of them are on. You could look at each one. That’s 64 looks, and most of the time you’ll see: off, off, off.

It’s the same problem as with the empty squares in the last unit. You don’t want to pay for what isn’t there.`,
        shape(bits('0000000100000000', '', '', { name: '16 looks for a single light', down: true })),
      ),
      page(
        'One less turns off the last light',
        `Take a number and subtract 1. The last light goes off, and everything to the right of it goes on. Everything to the left stays as it was. So what’s on in *both*? All lights except the last one.`,
        walk(
          'The number=Three lights are on.|One less=The last light is off, and the three to the right of it are on.|On in both=Two lights are left. One round for one light, so after three rounds, it’s dark.',
          (i) =>
            shape([
              bits('01011000', '', '', { name: 'n', down: true }),
              ...(i > 0 ? [bits('01010111', '4', '', { name: 'n − 1', down: true })] : []),
              ...(i > 1 ? [bits('01010000', '', '', { name: 'on in both', down: true })] : []),
            ]),
        ),
      ),
    ],
    [
      page(
        'Where’s the last light?',
        `In the last unit, you needed the last 1 of a number to jump through a Fenwick tree. The trick was \`n & -n\`. Now you can see why it works.

For a negative number, a computer flips all switches and adds 1. So everything to the left of the last light is the opposite, everything to the right is off, and only the last light itself is on in both.`,
        shape([
          bits('01011000', '', '', { name: 'n', down: true }),
          bits('10101000', '', '', { name: 'minus n', down: true }),
          bits('00001000', '4', '', { name: 'on in both', down: true }),
        ]),
      ),
      page(
        'Four ways to count',
        `How much work is it to count the lights in a number with 64 switches, if ten of them are on?`,
        choose(
          'one by one|light by light|byte by byte|one instruction',
          [
            'Going {} takes 64 looks, no matter how many are on.',
            'Going {} takes ten rounds. With only a few lights on, that’s hard to beat.',
            'Going {} takes eight looks into a small table that knows the answer for all 256 bytes.',
            'With {}, it’s a single step. Nearly every processor today can do it, and it’s called [[popcount]].',
          ],
          (i) =>
            columns('One by one:64|Light by light:10|Byte by byte:8|One instruction:1', '', 'Steps'),
        ),
      ),
    ],
    [
      page(
        'How different are two things?',
        `Two photos, almost the same. A program has made a fingerprint of 64 switches from each of them. How alike are they? First *xor*: on is whatever’s different. Then count the lights. Two steps.

With a distance of 1 or 2, it’s surely the same picture, maybe saved twice. That’s how programs find duplicates among millions of photos.`,
        shape([
          bits('0110100111010010', '', '', { name: 'photo 1', down: true }),
          bits('0110101111010010', '', '', { name: 'photo 2', down: true }),
          bits('0000001000000000', '6', '', { name: 'different', down: true }),
        ]),
      ),
    ],
  ),
  2964: lesson(
    [
      page(
        'Three tickets, and half a gigabyte',
        `Each ticket has a number between 0 and four billion. Which ones have been used today? A row of switches would need four billion bits. That’s half a gigabyte, even if only *three* people took the tram.

But with a list of numbers, a busy day would be just as bad. What you want is something that fits itself to what’s really there.`,
        lengths(
          'A list with three numbers:12|Switches for all numbers:536870912',
          'bytes',
          'Three used tickets',
        ),
      ),
      page(
        'First, cut it into blocks',
        `Don’t decide for the whole range at once. Cut it into blocks of 65,536 numbers. The front half of a ticket number says which block it’s in, and the back half is the place inside.`,
        walk(
          'Ticket 1,310,733=Divide by 65,536. That’s block 20, and 13 are left over.|Only used blocks=Block 20 exists now. The 65,000 others don’t take up any room.|Each for itself=In block 20, there’s just one number. In block 31, there may be thousands. They don’t have to look alike.',
          (i) => shape(slots(['20=13*', '20=13*', '20=13|31=0 2 3 5 8 …*'][i], true)),
        ),
      ),
    ],
    [
      page(
        'Three boxes to choose from',
        `Each block gets the box that suits it best. In the unit about letters, the nodes of a tree did the same: small ones for most, and a large one for the few that are really full.

Where’s the border? A list takes two bytes for each number, and the switches always take 8,192 bytes. So up to 4,096 numbers, the list wins.`,
        labels(
          'row',
          'A list=Up to 4,096 numbers, sorted, two bytes each.|Switches=For more than that. Always 8 KB, no matter how many.|From here to there=For long rows without gaps: where it begins, and how long it is.',
        ),
      ),
      page(
        'Who was here on both days?',
        `To compare two days, only blocks with the same number have to be compared. And for each pair of boxes, there’s a method that’s made for it.`,
        choose(
          'two lists|two rows of switches|a list and switches',
          [
            'With {}, walk through both at once, as with a zipper. Both are sorted.',
            'With {}, 64 switches are compared in each step. 1,024 steps, and the block is done.',
            'With {}, go through the list and look at one switch for each number.',
          ],
          (i) =>
            shape(
              [
                [row('3 8* 21 40*', '', { from: false }), row('8* 9 40* 77', '', { from: false })],
                [
                  bits('0010110100110010', '', '', { down: true }),
                  bits('0110010100010110', '', '', { down: true }),
                ],
                [
                  row('1* 4* 9', '', { from: false }),
                  bits('0010110100110010', '11 14', '', { down: true }),
                ],
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'It’s called a Roaring bitmap',
        `That’s the real name, and you’ll find these in many search engines and databases for analytics. When you filter a shop by “red”, “in stock” and “size 42”, each filter is a set of product numbers, and three sets have to be combined while you wait.

No single form would be good at all of that. The trick is to decide again for each small piece, and not once for everything.`,
        table(
          'In the block|The best box|Size\n3 numbers|a list!!|6 bytes\n30,000 scattered ones|switches!!|8 KB\n60,000 in a row|from, to!!|6 bytes',
        ),
      ),
    ],
  ),
  2965: lesson(
    [
      page(
        'High water',
        `The city lies at the sea, and after a storm warning, the tram company wants to know: how many islands will there be if the water rises by three meters? And which stops can still be reached from the depot?

On the map, each square has a height. Everything that’s higher than the water is dry, and dry squares that touch each other are one island.`,
        shape(
          cells('6= 4= ~ ~ 5*/5= ~ ~ 3* 6*/~ ~ 4* ~ 4*/7* 5* 3* 6* 5*'),
          'With the water at 2 meters, there are two islands',
        ),
      ),
      page(
        'Up is hard, and down is easy',
        `When the water rises, an island can break into pieces. And that’s the one thing union-find can’t do. So simply play the film *backward*: begin with everything under water, and let it fall.`,
        flip(
          'Water at 2=Two islands.',
          'Water at 3=Two squares are gone, and the large island is in three pieces. Backward, those pieces come together.',
          shape(cells('6= 4= ~ ~ 5*/5= ~ ~ 3* 6*/~ ~ 4* ~ 4*/7* 5* 3* 6* 5*')),
          shape(cells('6= 4= ~ ~ 5*/5= ~ ~ ~! 6*/~ ~ 4+ ~ 4*/7! 5! ~! 6* 5*')),
        ),
      ),
    ],
    [
      page(
        'Plus one, minus how many?',
        `A new square comes out of the water. At first, count it as an island of its own: plus one. Then look at its dry neighbors. Each time two different speakers meet, two islands become one: minus one.

You never have to count the islands. The number is always right, after each single square.`,
        compare(
          ':plus: Alone in the sea=Plus one. Nobody’s around.',
          ':link: A bridge=Plus one, and minus two. One island less than before.',
          shape(cells('~ ~ ~ ~ ~/~ ~ 4+ ~ ~/~ ~ ~ ~ ~')),
          shape(cells('~ ~ ~ ~ ~/7= 5= 3+ 6* 5*/~ ~ ~ ~ ~')),
        ),
      ),
      page(
        'A square with three neighbors',
        `Let’s look at the one that matters most on our map, when the water falls from 3 meters to 2.`,
        walk(
          'Before=Four islands. The square at the bottom in the middle is still under water.|It comes out=One more, for a moment: five.|Left, right and above=Three different speakers, so three times minus one. Two islands are left.',
          (i) =>
            shape(
              cells(
                [
                  '6= 4= ~ ~ 5*/5= ~ ~ ~ 6*/~ ~ 4+ ~ 4*/7! 5! ~ 6* 5*',
                  '6= 4= ~ ~ 5*/5= ~ ~ ~ 6*/~ ~ 4+ ~ 4*/7! 5! 3 6* 5*',
                  '6= 4= ~ ~ 5*/5= ~ ~ ~ 6*/~ ~ 4* ~ 4*/7* 5* 3* 6* 5*',
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Groups on a card',
        `“Play it backward” is a trick worth remembering. Whenever something’s easy to build and hard to take apart, ask whether you can start at the end.

Everything up to here has always been *right*. In the next unit, that changes. You’ll give up a little bit of certainty, and get structures that are hundreds of times smaller.`,
        cheat(
          'What belongs together',
          'Union-find: everybody points at a speaker|The smaller one moves: never more than log n steps|Shortcuts: about four steps, for any number of things|A pile of notes: for taking hints back|A number of switches: 64 answers in one step|n & (n − 1): turns off the last light|Three boxes: each block packs itself',
        ),
      ),
    ],
  ),
}
