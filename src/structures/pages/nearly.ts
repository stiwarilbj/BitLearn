import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  lengths,
  lesson,
  page,
  table,
  tiles,
  venn,
  walk,
} from '../../read/model.ts'
import { bars, bits, cells, row, shape, slots } from '../draw.ts'

const say = (n: number) => Math.round(n).toLocaleString('en-US')

export default {
  2966: lesson(
    [
      page(
        'Most trips are for nothing',
        `The phone rings. “My name’s Zoe, and I’ve lost a suitcase. Is there one with my name on it?” All suitcases with a name are in the cellar. So Bram walks down, looks through the big book, walks back up, and says: “Sorry, no.”

That happens three hundred times a day, and nearly always, the answer’s no. What if a small board on the counter could tell Bram when it’s *not* worth the trip?`,
        lengths('A look at the board:1|To the cellar and back:240', 'seconds', 'One question'),
      ),
      page(
        'Three lamps for each name',
        `The board has a row of lamps. Three hash functions turn a name into three numbers, as if three fingers pointed at lamps. They always point at the same ones for the same name.`,
        walk(
          'Ada’s suitcase=It goes to the cellar, and Ada’s three lamps are turned on.|Ben’s suitcase=Three more. One of them was on already, and that’s fine.|Zoe calls=Two of Zoe’s lamps are on, but one is off. If Zoe’s suitcase were there, somebody would’ve turned it on.',
          (i) =>
            shape(
              [
                bits('001000100010', '2 6 10', '2:Ada 6:Ada 10:Ada', { from: false }),
                bits('001100110010', '3 6 7', '3:Ben 6:Ben 7:Ben', { from: false }),
                bits('001100110010', '2 7 9', '2:on 7:on 9:off', { from: false }),
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why “no” is certain',
        `If a name is in the cellar, its three lamps are on. All of them, always, because nobody ever turns one off. So a *single* dark lamp is proof: this name was never put in.

It’s a [[Bloom filter|bloom filter]], from 1970. It never misses anything that’s there. And it can say “no” without knowing a single name.`,
        shape(
          bits('001100110010', '9', '9:dark,_so_surely_not', { from: false }),
          'One dark lamp is enough',
        ),
      ),
      page(
        'Why “yes” only means probably',
        `Now somebody calls whose three lamps are all on. Sounds like good news! But a lamp doesn’t say *who* turned it on. It could’ve been the right person, or three strangers.`,
        flip(
          'It’s really there=Ada’s suitcase is in the cellar, and its lamps are on.',
          'A false alarm=Tom’s lamps are on, too. One because of Ada, and two because of Ben. Bram goes downstairs, and there’s nothing.',
          shape(bits('001100110010', '2 6 10', '2:Ada 6:Ada 10:Ada', { from: false })),
          shape(bits('001100110010', '2 3 7', '2:Ada 3:Ben 7:Ben', { from: false })),
        ),
      ),
    ],
    [
      page(
        'Good at saving trips',
        `So the board makes mistakes, but only the harmless kind: now and then, a trip for nothing. Without it, *every* trip was like that. That’s why you’ll find these filters wherever a look costs a lot and the answer is mostly no.`,
        tiles(
          ':disk: Databases=Is this key in that file? If surely not, don’t even open it.|:cloud: Copies near you=Was this asked for before? Only keep a copy the second time.|:lock: Bad passwords=Millions of leaked ones, in a file that’s small enough to send along.|:scissors: Splitting words=The first one, in 1970: most words follow the rules. Which ones don’t?',
        ),
      ),
    ],
  ),
  2967: lesson(
    [
      page(
        'When all lamps are on',
        `Each new name turns on a few more lamps. At some point, they’re all on, and then the answer is always “probably”. The board still doesn’t lie. It just doesn’t help anybody anymore.

So you have to know *in advance* how many names there will be. A board can’t grow like an array, because nobody knows which names are in it.`,
        shape([
          bits('001100110010', '', '', { from: false, name: 'two names' }),
          bits('111101111011', '', '', { from: false, name: 'seven names' }),
          bits('111111111111', '', '', { from: false, name: 'twenty names' }),
        ]),
      ),
      page(
        'Ten lamps for each name',
        `How large should the board be? What counts is how many lamps there are *for each name*. A few more of them make a big difference, and it’s not even expensive.`,
        dial(
          'Lamps for each name',
          '5|*10|15|20',
          (n) =>
            `With {} of them, a false alarm happens about **once in ${say({ 5: 11, 10: 120, 15: 1350, 20: 15000 }[n]!)}** times. For a million names, that’s ${((n * 1e6) / 8e6).toFixed(2)} MB.`,
          (n) =>
            columns(
              `False alarms:${{ 5: 920, 10: 82, 15: 7.4, 20: 0.7 }[n]}|All questions:10000`,
              '',
              'Out of 10,000 questions, if nothing’s there',
            ),
        ),
      ),
    ],
    [
      page(
        'It doesn’t matter how long the names are',
        `Here’s what’s so surprising about it. Ten lamps are enough for “Ada”, and also for a web address with 200 letters. The board doesn’t *store* anything. It only remembers what your fingers did.

No hash table can do that, because it has to keep the names to compare them.`,
        lengths(
          'A million names:20000000|With ten lamps each:1250000',
          'bytes',
          'With 20 letters for each name',
        ),
      ),
      page(
        'Too few fingers, and too many',
        `More fingers make it harder for a stranger to get through. But they also turn on more lamps. Here’s the same board with ten lamps for each name.`,
        choose(
          'one finger|seven fingers|twenty fingers',
          [
            'With {}, one lamp in ten is on. But a stranger only needs to hit one of them, so that’s a false alarm in 10 of 100 cases.',
            'With {}, about half of the lamps are on. All seven would have to be: less than 1 in 100.',
            'With {}, nearly nine in ten are on. Even though it takes twenty hits, it happens in about 5 of 100 cases.',
          ],
          (i) =>
            shape(
              bits(['0000001000000000', '0110100101011001', '1111011111111011'][i], '', '', {
                from: false,
              }),
            ),
        ),
      ),
    ],
    [
      page(
        'Half of them on',
        `The best board is always half on and half off. That makes sense: then each lamp tells you as much as it can, like a coin that’s fair.

You don’t have to remember the formula. Ten lamps and seven fingers for 1 in 100. And five more lamps make it about ten times better.`,
        table(
          'Lamps|Fingers|False alarms\n5|3|1 in 11\n10|7|1 in 120\n15|10|1 in 1,350\n20|14|1 in 15,000',
        ),
      ),
    ],
  ),
  2968: lesson(
    [
      page(
        'You can’t turn a lamp off',
        `Ada picks up the suitcase. So turn off Ada’s lamps? Look at the one in the middle. It belongs to Ben as well! If you turn it off, the board will say that Ben’s suitcase is *surely not* there. And it’s still in the cellar.

That would be the one mistake that a filter must never make. So with lamps, you can only put things in.`,
        shape(bits('001100110010', '6', '6:Ada_and_Ben', { from: false }), 'One lamp, and two owners'),
      ),
      page(
        'Write down a print instead',
        `Let’s try something else. Turn each name into a tiny number, its [[fingerprint]], and put *that* in a drawer. To take somebody out, you just throw their print away.`,
        walk(
          'Ada=The print is 77. It goes to drawer 0.|Ben=Print 14, and drawer 6.|Ada’s suitcase is gone=Take a 77 out of drawer 0. Nobody else notices.',
          (i) => shape(slots(['0=77+|2=|4=|6=', '0=77|2=|4=|6=14+', '0=77~|2=|4=|6=14'][i])),
        ),
      ),
    ],
    [
      page(
        'The print knows the other drawer',
        `If a drawer’s full, something has to move, as in the lesson about two homes. But where to? You can’t calculate a hash again, because the *name* is gone. All you have is a 77.

Here’s the trick: the second drawer is calculated from the first one and the print. With *xor*, that works in both directions. From either drawer, the same step takes you to the other one.`,
        code(
          'other = here ^ mix(print)\n\n# and from there, back again:\nhere = other ^ mix(print)',
          [0, 3],
          'Two drawers, and you never need the name',
        ),
      ),
      page(
        'How large should a print be?',
        `Two people can have the same print. If they also share a drawer, that’s a false alarm. So larger prints mean fewer of them.`,
        dial(
          'Switches for a print',
          '4|*8|12|16',
          (n) =>
            `A print with {} switches can be one of **${say(2 ** n)}** numbers. With two drawers and four places in each, that’s a false alarm in about **${n === 4 ? '40' : n === 8 ? '3' : n === 12 ? '0.2' : '0.01'} of 100** cases.`,
          (n) =>
            columns(
              `False alarms:${{ 4: 4000, 8: 310, 12: 20, 16: 1.2 }[n]}|All questions:10000`,
              '',
              'Out of 10,000 questions, if nothing’s there',
            ),
        ),
      ),
    ],
    [
      page(
        'Lamps or prints?',
        `This one’s called a cuckoo filter, and it’s from 2014. It looks at just two drawers, no matter how careful you want to be. And for fewer than 3 false alarms in 100, it’s usually the smaller one, too.

But be careful when you take something out. Only do it if you’re sure that you put it in! Otherwise you might throw away somebody else’s print.`,
        table(
          '|Lamps|Prints\nTaking out|no|yes!!\nPlaces to look|7|2!!\nToo many names|slowly gets worse!!|says that it’s full\nCode|a few lines!!|more',
        ),
      ),
    ],
  ),
  2969: lesson(
    [
      page(
        'One counter for each caller?',
        `How often has each person called this year? With a hash table, that’s one line of code. But with ten million callers, it’s ten million names and ten million counters, and most of them say 1.

Now imagine you only have room for a few thousand numbers, and no names at all. What could you still find out? Quite a lot, as it turns out.`,
        shape(
          cells('0 0 0 0 0 0 0 0/0 0 0 0 0 0 0 0/0 0 0 0 0 0 0 0/0 0 0 0 0 0 0 0'),
          'That’s all there is: four rows of counters',
        ),
      ),
      page(
        'One counter in every row',
        `When somebody calls, a hash function for each row points at a counter, and all four go up by one. Of course, others will use these counters as well.`,
        walk(
          'Kim calls twice=In each row, Kim’s counter goes up by two.|Noor calls five times=In the first row, they share a counter. In the others, they don’t.|How often did Kim call?=Look at Kim’s four counters: 7, 2, 2 and 2. The smallest one is right.',
          (i) =>
            shape(
              cells(
                [
                  '0 2+ 0 0 0 0/0 0 0 0 2+ 0/2+ 0 0 0 0 0/0 0 0 2+ 0 0',
                  '0 7* 0 0 0 0/5* 0 0 0 2 0/2 0 0 5* 0 0/0 0 0 2 0 5*',
                  '0 7! 0 0 0 0/5 0 0 0 2= 0/2= 0 0 5 0 0/0 0 0 2= 0 5',
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Never too low',
        `Each of Kim’s calls is in all four counters. Others can only make them larger. So every counter is *at least* as large as the right answer, and the smallest one is the closest to it.

Kim’s number is only wrong if there’s somebody else in *all four* rows. That’s the same idea as with the three lamps. It’s called a [[count-min sketch]], because you count, and then take the minimum.`,
        shape(
          bars('row_1:31 row_2:14= row_3:19 row_4:27', 12, 34),
          'Kim really called 12 times. The best guess is 14',
        ),
      ),
      page(
        'How far off can it be?',
        `The more counters in each row, the less often people share one. Let’s say there were a million calls this year.`,
        dial(
          'Counters in each row',
          '100|*1000|10000',
          (n) =>
            `With {} of them, the number is usually at most **${say(2718281.8 / n)}** too high. All four rows together take ${say((n * 16) / 1000)} KB.`,
          (n) =>
            columns(
              `Too high by:${Math.round(2718281.8 / n)}|The loudest caller:50000`,
              '',
              'Calls, out of a million',
            ),
        ),
      ),
    ],
    [
      page(
        'Good for the loud ones',
        `The mistake is about the same for everybody, and so it hurts the quiet ones most. Ask about somebody who called 50,000 times, and 300 more don’t matter. Ask about somebody who called twice, and the answer is useless.

Luckily, people mostly want to know about the loud ones: the most popular song, the busiest stop, or the one computer that’s sending far too much.`,
        compare(
          ':phone: Calls all the time=Really 50,000, and the guess is 50,300. Close enough.',
          ':moon: Called twice=Really 2, and the guess is 302. Don’t believe it.',
          columns('Really:50000|Guess:50300', '', 'Calls'),
          columns('Really:2|Guess:302', '', 'Calls'),
        ),
      ),
    ],
  ),
  2970: lesson(
    [
      page(
        'How many different people?',
        `Ten million trips were made this month. But by how many *different* people? Some take the tram every day. So you’d have to remember everybody you’ve already counted, and that’s a long list.

Unless it’s okay if the answer’s off by one percent. Then 12 KB are enough. Not for each person. For everybody.`,
        lengths(
          'A list of ten million numbers:80000000|What this lesson uses:12000',
          'bytes',
          'Same question',
        ),
      ),
      page(
        'Who got the most heads in a row?',
        `Somebody in a room says: “I’ve just flipped a coin, and I got ten heads in a row!” You’d never think that this was their first try. Probably lots of people were flipping. So a long run tells you something about the *crowd*.`,
        dial(
          'Heads in a row',
          '3|*10|20',
          (n) =>
            `{} heads in a row happen about once in **${say(2 ** n)}** tries. So if that’s the best anybody’s had, there were probably around ${say(2 ** n)} people.`,
          (n) =>
            columns(
              `In a row:${n}|People, roughly:${2 ** n}`,
              '',
              'One small number stands for a large one',
            ),
        ),
      ),
    ],
    [
      page(
        'Everybody’s own coin flips',
        `Nobody has to flip anything. Take the hash of a ticket number: it’s a row of zeros and ones that looks random. Count the zeros at its end. That’s the run.

And now the best part. If the same person comes back, it’s the same hash, and the same run. Nothing changes! So everybody’s only counted once, and you never had to recognize anybody.`,
        shape(
          [
            bits('1011010111101000', '13 14 15', '', { from: false, name: 'Kim, on Monday' }),
            bits('1011010111101000', '13 14 15', '', { from: false, name: 'Kim, on Tuesday' }),
            bits('0110100010111010', '15', '', { from: false, name: 'Noor' }),
          ],
          'Kim has a run of three, every time',
        ),
      ),
      page(
        'One lucky person ruins it',
        `With just one number, a single lucky person makes the crowd look ten times larger. So split everybody into groups, and let each group have its own longest run.`,
        flip(
          'One group=The longest run is 14. That would mean 16,000 people. But there were only a thousand.',
          'Sixteen groups=Most groups had a run of about 6. The lucky one is still there, but there are fifteen others.',
          shape(bars('everybody:14*', undefined, 15)),
          shape(
            bars(
              '1:5 2:6 3:7 4:14* 5:6 6:4 7:8 8:6 9:5 10:7 11:6 12:9 13:5 14:6 15:7 16:6',
              undefined,
              15,
            ),
          ),
        ),
      ),
    ],
    [
      page(
        'Two days, and no double counting',
        `It’s called [[HyperLogLog|hyperloglog]]. Redis, a popular database, uses 16,384 groups. That’s 12 KB, and the answer is usually off by less than one percent.

And you can put two of them together: for each group, take the larger number. That gives you the number of different people on *both days together*, even though many came twice. Try that with two normal counters!`,
        shape([
          row('5 7 3 6 9 4', '', { from: false, name: 'Monday' }),
          row('6 4 3 8 5 4', '', { from: false, name: 'Tuesday' }),
          row('6* 7* 3* 8* 9* 4*', '', { from: false, name: 'both, without counting anybody twice' }),
        ]),
      ),
    ],
  ),
  2971: lesson(
    [
      page(
        'Three out of how many?',
        `Every evening, Odile checks three of the day’s new things: is the label right? Is it on the right shelf? To be fair, each thing should have the *same chance* of being picked.

If you knew that 90 things would come, you could pick three numbers in the morning. But nobody knows. Some days it’s 40, and after a concert, it’s 400. And there’s no room to keep everything on the counter until the evening.`,
        shape([
          row('hat key ring lamp drum coin …', '', {
            from: false,
            name: 'coming by, one after another',
          }),
          row('_ _ _', '', { from: false, name: 'room for three' }),
        ]),
      ),
      page(
        'The hand is always ready',
        `So keep three things in your hand, and make sure that they’re a fair choice *at any moment*. When something new arrives, it gets a chance. But its chance gets smaller and smaller.`,
        walk(
          'The first three=They go straight into your hand. Everybody has a chance of 3 in 3.|The fourth one=It gets in with a chance of 3 in 4. If it does, one of the others has to leave, and the dice decide which one.|The tenth one=3 in 10.|In the evening=Whenever you stop, each thing has had the same chance.',
          (i) =>
            shape([
              row(
                [
                  'hat key ring',
                  'hat~ key~ ring~ lamp*',
                  'hat~ key~ ring~ lamp~ … shoe*',
                  'hat~ key~ ring~ lamp~ … shoe~',
                ][i],
                '',
                { from: false },
              ),
              row(['hat+ key+ ring+', 'hat lamp+ ring', 'hat lamp ring', 'coin= lamp= ring='][i], '', {
                from: false,
                name: 'in the hand',
              }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Why it comes out even',
        `Look at the fourth one. It gets in with 3 in 4. And the hat? It’s only thrown out if the fourth one gets in, *and* the dice choose the hat: 3/4 × 1/3, which is 1 in 4. So the hat stays with 3 in 4, too.

And it goes on like that. This method is called [[reservoir sampling]].`,
        table(
          'After|The newest one|The hat\n3 things|in for sure|in for sure\n4 things|3 in 4|3 in 4\n5 things|3 in 5|3/4 × 4/5 = 3 in 5\n100 things|3 in 100|3 in 100',
        ),
      ),
      page(
        'Early or late, it’s the same',
        `100 things came by today. Who has the best chance to end up in the hand? It sounds as if it’s better to come early, or maybe late. But it’s all the same.`,
        choose(
          'the first one|number 50|the last one',
          [
            'For {}, getting in is easy. But then it has to survive 97 more rounds, and only 3 in 100 make it.',
            'For {}, the chance to get in is 3 in 50. Then half of those are thrown out again. That’s 3 in 100.',
            'For {}, getting in is hard: 3 in 100. But then it’s over, and nobody can throw it out anymore.',
          ],
          (i) =>
            columns(
              [
                'Getting in:100|Staying in:3|Both:3',
                'Getting in:6|Staying in:50|Both:3',
                'Getting in:3|Staying in:100|Both:3',
              ][i],
              '%',
              'The chance, in percent',
            ),
        ),
      ),
    ],
    [
      page(
        'With two counters',
        `What if things come in at two counters at once? Then there’s an even simpler way: give each thing a random number when it arrives, and keep the three with the *largest* ones. A small heap does that for you.

In the evening, put both hands together, and keep the three largest again. It’s still fair, for any number of counters.`,
        compare(
          ':home: The front door=Three of 300 things.',
          ':truck: The back door=Three of 40 things.',
          shape(row('hat/96= lamp/91= coin/88', '', { from: false })),
          shape(row('key/93= shoe/74 drum/60', '', { from: false })),
        ),
      ),
    ],
  ),
  2972: lesson(
    [
      page(
        'Is that the same bag?',
        `Two offices have each written down what was in a bag. The lists aren’t quite the same. Maybe one of them forgot something, or it’s two different bags. How alike are they?

Here’s a fair way to measure it: count what’s in *both*, and divide it by everything there is. Two of six are in both here, so they’re 33% alike.`,
        venn('hat coin', 'key ring', 'lamp drum'),
      ),
      page(
        'Only keep the smallest number',
        `With two bags, that’s quickly done. But with a million bags, or a million web pages, you can’t compare everything with everything. So let’s make each bag very small. Use a hash function to give each *thing* a number.`,
        walk(
          'The first bag=The smallest number is 9. It belongs to the key.|The second bag=The smallest number is 9 as well. The same key.|What did we learn?=Both bags agree on the smallest one. And you only had to compare two numbers.',
          (i) =>
            shape([
              row(
                [
                  'hat/52 key/9* ring/31 coin/77',
                  'hat/52 key/9 ring/31 coin/77',
                  'hat/52~ key/9= ring/31~ coin/77~',
                ][i],
                '',
                { from: false },
              ),
              row(
                [
                  'key/9 ring/31 lamp/40 drum/65',
                  'key/9* ring/31 lamp/40 drum/65',
                  'key/9= ring/31~ lamp/40~ drum/65~',
                ][i],
                '',
                { from: false },
              ),
            ]),
        ),
      ),
    ],
    [
      page(
        'Why that measures anything',
        `Pour both bags onto one table and sort everything by number. Which one comes first? Each thing has the same chance, because the numbers are random.

If the first one was in both bags, the smallest numbers match. If it was only in one, they don’t. So the chance of a match is *exactly* how alike they are: two of six.`,
        shape(
          row('key/9= ring/31= lamp/40 hat/52 drum/65 coin/77', '0:first', { from: false }),
          'Green was in both bags',
        ),
      ),
      page(
        'One match isn’t enough',
        `One comparison only says yes or no. So use many different hash functions, and count how often the two bags agree.`,
        dial(
          'Hash functions',
          '16|64|*256',
          (n) =>
            `With {} of them, the guess for two bags that are half alike is usually right to within **${(100 * Math.sqrt(0.25 / n)).toFixed(0)}** points. Each bag then takes ${say(n * 4)} bytes.`,
          (n) =>
            columns(
              `Typical mistake:${Math.round(1000 * Math.sqrt(0.25 / n)) / 10}|The right answer:50`,
              '',
              'In percent',
            ),
        ),
      ),
    ],
    [
      page(
        'A million pages on one shelf',
        `In 1997, the web was full of copies, and the search engine AltaVista used this method, [[MinHash|minhash]], to find them. Each page became a few hundred bytes. The pages themselves could stay where they were.

And if you use the first few numbers as the name of a *drawer*, similar pages end up in the same one all by themselves. Then you don’t even have to compare them all.`,
        lengths('A long web page:60000|Its 64 numbers:256', 'bytes', 'Roughly'),
      ),
    ],
  ),
  2973: lesson(
    [
      page(
        'Somebody won’t stop calling',
        `The phone rings ten million times this month, and the office can’t keep up. Odile has a feeling that a few callers are behind most of it, maybe machines. Who are they?

The phone system has room for a few *hundred* numbers, and not for millions. And the calls only come by once. Nobody can go back and count again.`,
        shape(
          bars('K:38* N:21* S:12* A:1 B:1 C:1 D:1 E:1 F:1'),
          'What Odile suspects: a few loud ones, and a very long tail',
        ),
      ),
      page(
        'Strangers cancel each other out',
        `Let’s begin with a single counter. It holds *one* name and *one* number. If the same one calls again, count up. If it’s somebody else, count down. And at zero, the next one gets the counter.`,
        walk(
          'K, K, N, K=K has the counter. Two up, one down, one up: 2 are left.|S, N=Two others. Down to zero, and the counter’s free.|K, S, K=K gets it again, loses one, and K is there again.|Who’s left?=K called five times out of nine. That’s more than half, so nobody can cancel all of them.',
          (i) =>
            shape([
              row(
                [
                  'K* K* N* K* S N K S K',
                  'K~ K~ N~ K~ S* N* K S K',
                  'K~ K~ N~ K~ S~ N~ K* S* K*',
                  'K= K= N K= S N K= S K=',
                ][i],
                '',
                { from: false },
              ),
              slots(
                ['the counter=K 2*', 'the counter=', 'the counter=K 1*', 'the counter=K 1='][i],
                true,
              ),
            ]),
        ),
      ),
    ],
    [
      page(
        'Why the loud ones stay',
        `With two counters, a new name takes one away from *both*. So three calls from three different people disappear at the same time: the new one, and one from each counter.

How often can that happen with 24 calls? At most eight times, because each time takes three. Somebody who’s called ten times can lose at most eight, and is still there at the end. It doesn’t matter in which order they call.`,
        shape(
          slots('gone at once=K N S|gone again=K N S|and again=K N A|left over=K K K=', true),
          'Each row has three different callers',
        ),
      ),
      page(
        'How many counters do you need?',
        `More counters mean that you find quieter callers as well. The rule’s simple: each time something’s canceled, one call from every counter is gone, plus the new one.`,
        dial(
          'Counters',
          '9|*99|999',
          (n) =>
            `With {} counters, everybody with more than **${100 / (n + 1)}%** of all calls is surely still there. With ten million calls, that’s ${say(1e7 / (n + 1))} calls.`,
          (n) =>
            columns(
              `Counters:${n}|Different callers:100000`,
              '',
              'For a month with a hundred thousand callers',
            ),
        ),
      ),
    ],
    [
      page(
        'Nearly right, on a card',
        `All of these have the same deal: give up a little certainty, and save nearly all of the memory. Before you use one, ask what happens when it’s *wrong*. A trip for nothing is fine. A bill that’s wrong isn’t.

Now let’s really go down to the cellar. In the last unit, things no longer fit into memory, and every look costs a trip.`,
        cheat(
          'Nearly right is enough',
          'Lamps: was it ever here? Surely not, or probably|Prints: the same, but you can take things out|Four rows of counters: how often? Never too low|The longest run: how many different ones?|A hand of three: a fair choice, at any moment|The smallest numbers: how alike are two bags?|Counters that cancel: who’s the loudest?',
        ),
      ),
    ],
  ),
}
