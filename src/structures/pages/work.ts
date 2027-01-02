import {
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  formula,
  labels,
  lengths,
  lesson,
  page,
  parts,
  race,
  story,
  table,
  tiles,
  venn,
  walk,
} from '../../read/model.ts'
import { bits, chain, row, shape, slots } from '../draw.ts'

export default {
  2901: lesson(
    [
      page(
        'Lockers with nothing in them',
        `Sometimes you don’t want to know *where* something is. You only want to know whether you’ve seen it before. So put the name into its locker, and nothing behind it. That’s a [[set]].

It knows a single question, “is it in there?”, and answers it in one look. And putting the same name in twice changes nothing. It’s either in or not.`,
        shape(slots('0=ring|1=key|2=lamp|3=|4=|5=hat'), 'Names, and that’s all'),
      ),
      page(
        'Questions about two groups',
        `One list has everything in the office. Another has everything people are searching for. What’s on *both*? What’s only in the office and may be given away? What’s only on the second list, so that Odile has to say sorry?

Three questions, and sets have a sign for each of them in Python: \`&\`, \`-\`, and \`-\` the other way around.`,
        venn('In the office: key, ring, book', 'hat lamp', 'Searched for: coin, drum'),
      ),
    ],
    [
      page(
        'Every list hides a loop',
        `You can do this with two lists as well. For each thing on the first one, read through the second. It looks harmless, because \`if thing in wanted\` is so short. But behind this small word, somebody reads the whole list. Every time.`,
        dial(
          'Things on each list',
          '10|*100|1000|10000',
          (n) =>
            `With {} things on each list, reading takes up to **${(n * n).toLocaleString('en-US')}** looks, and a set takes **${(2 * n).toLocaleString('en-US')}**.`,
          (n) =>
            columns(
              `Set:${2 * n}|List:${Math.min(n * n, 40 * n)}`,
              '',
              n > 40 ? 'The list goes on far above the edge' : 'Looks',
            ),
        ),
      ),
      page(
        'Both, either, or only one',
        `Try the three questions on the same two groups. Each of them takes one walk through the smaller group, and each time, a set answers “is it in there?” at once.`,
        choose(
          'both|either one|only the office',
          [
            'With {}, you get the lamp and the hat. Two phone calls to make.',
            'With {}, you get everything once. The lamp isn’t listed twice.',
            'With {}, you get the key and the ring. Nobody misses them.',
          ],
          (i) =>
            shape([
              row('hat key lamp ring', '', { name: 'office', from: false }),
              row('coin hat drum lamp', '', { name: 'searched for', from: false }),
              row(['hat= lamp=', 'coin= drum= hat= key= lamp= ring=', 'key= ring='][i], '', {
                name: 'result',
                from: false,
              }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Have I been here before?',
        `This small question is hidden in an astonishing number of programs. A search engine doesn’t want to read the same page twice. A concert hall doesn’t want to let in the same ticket twice. And whoever walks through a maze had better remember where they’ve been.

Later in this course, when you walk through maps, a set will be your constant companion.`,
        tiles(
          ':ticket: Tickets=Each one is good for a single visit.|:globe: Web pages=Read already? Then skip it.|:mail: Messages=Delivered twice, handled once.|:flag: Maze=Don’t walk in circles.',
        ),
      ),
    ],
  ),
  2902: lesson(
    [
      page(
        'The coat that was painted',
        `A red coat hangs in the locker for red coats. Then somebody paints it blue, right there in the locker. Now a visitor asks for a blue coat. The formula says: locker 4. Empty.

So they ask for a red one. Locker 1! But what’s inside is blue, so that isn’t it either. The coat’s still here, and nobody will ever find it again.`,
        story(
          'A red coat=It hangs where red coats belong.|Painted in place=The color changes, the locker doesn’t.|Any blue coats?=Locker 4 is empty.',
          (i) =>
            shape(
              row(
                ['_ red* _ _ _ _', '_ blue* _ _ _ _', '_ blue _ _ _ _'][i],
                ['1:red', '1:red', '4:blue'][i],
              ),
            ),
        ),
      ),
      page(
        'Two promises',
        `For lockers to work, a name has to keep two promises. Equal things must have *equal numbers*, or you’ll search behind the wrong door. And as long as something is inside, its number must *never change*.

The other direction isn’t needed. Different things may have the same number. That’s only a collision, and you know how to deal with those.`,
        formula('a == b:equal things|→|hash(a) == hash(b):equal numbers'),
      ),
    ],
    [
      page(
        'Why a list can’t be a name',
        `In Python, \`["red", "L"]\` isn’t allowed as a name in a dictionary. Not because it’s impossible to calculate a number for it. But a list can change tomorrow, and then it would be lost like the coat. So Python refuses right away.

With round brackets, it’s a *tuple*. Nobody can change it, so it’s welcome.`,
        flip(
          'A list=“Unhashable type: list”, says Python. It can’t make a number out of it, and it’s right.',
          'A tuple=It can never change, so its number can’t either.',
          shape(row('red L', '', { name: '["red", "L"]', from: false })),
          shape(row('red= L=', '', { name: '("red", "L")', from: false })),
        ),
      ),
      page(
        'What makes a good name?',
        `You could use the whole coat: color, size, buttons, smell. Or only a part of it that never changes and is different for each one. In an office, that’s the number on the tag. In a database, it’s called the key.`,
        choose(
          'the color|the owner’s name|the number on the tag',
          [
            'With {}, it changes with a bucket of paint, and a thousand coats share it.',
            'With {}, it rarely changes. But there are two Kims in this town.',
            'With {}, it never changes, and no two are the same. Somebody invented it exactly for this.',
          ],
          (i) =>
            shape(
              slots(
                [
                  'red=coat coat! coat!|blue=coat coat!',
                  'Kim=coat coat!|Ada=coat',
                  '417=coat|418=coat|419=coat',
                ][i],
                true,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'When are two things equal?',
        `It sounds like a question for philosophers. But your program has to have an answer, because the lockers will ask. Python says that 1, 1.0 and \`True\` are equal. So they have the same number, and in a dictionary, they’re *one* name.

Write \`box[1]\`, then \`box[True]\`, and you’ve overwritten the first one. That has surprised many people.`,
        table('Written as|Number|The same name?\n1|1|yes\n1.0|1|yes\nTrue|1|yes\n“1”|another one|no'),
      ),
    ],
  ),
  2903: lesson(
    [
      page(
        'Many empty drawers',
        `A table should stay a third empty, or it gets slow. But each place holds three things: the number, the name, and what’s behind it. That’s 24 bytes. So every empty place wastes 24 bytes, and there are many of them.

Could you have empty places that cost almost nothing?`,
        shape(
          [row('ring key _ _ _ hat _ _', '', { name: '24 bytes each, also when empty' })],
          '192 bytes for three things',
        ),
      ),
      page(
        'Split it into two',
        `Put the entries into a plain list, one after the other, without gaps. And for finding them, keep a tiny second table with nothing but *places*. “hat belongs to door 5, and in door 5 it says 0.” So the hat is entry number 0.

The small table has all the gaps, but a gap now costs one byte. This is how Python has done it since version 3.6.`,
        shape([
          row('2 1 _ _ _ 0* _ _', '5:hat', { name: 'small table, 1 byte each' }),
          row('hat* key ring', '', { name: 'entries, 24 bytes each' }),
        ]),
      ),
    ],
    [
      page(
        'How much does it save?',
        `Count it for eight places. In the old way, each place costs 24 bytes, whether it’s used or not. In the new way, only the real entries do.`,
        dial(
          'Things',
          [0, 5, 3],
          (n) =>
            `With {} ${n === 1 ? 'thing' : 'things'} inside, it’s **${8 + 24 * n} bytes** instead of 192.`,
          (n) => columns(`New:${8 + 24 * n}|Old:192`, '', 'Bytes for eight places'),
        ),
      ),
      page(
        'A gift that nobody had planned',
        `The entries lie in the order they came in. So if you walk through the dictionary, you get them back in exactly that order. Before, it was a wild mess, and it could be a different mess each time.

At first, this was only a side effect of saving memory. People liked it so much that it became a promise in Python 3.7.`,
        flip(
          'Before=You get them in the order of the doors. ring, key, lamp, hat.',
          'Now=You get them as they came. hat, key, ring, lamp.',
          shape(row('ring key lamp hat', '', { from: false })),
          shape(row('hat= key= ring= lamp=', '', { from: false })),
        ),
      ),
    ],
    [
      page(
        'And when something leaves?',
        `If you took an entry out and closed the gap, all entries behind it would get a new number, and the small table would point to the wrong ones. So the gap stays. Sooner or later, the table grows or gets cleaned up, and then the gaps disappear.

A list with a small table of places next to it: you’ll see this pattern again, in heaps and in databases.`,
        shape([
          row('2 _ _ _ _ 0 _ _', '', { name: 'small table' }),
          row('hat _ ring lamp', '1:gap', { name: 'entries' }),
        ]),
      ),
    ],
  ),
  2904: lesson(
    [
      page(
        'Unfair seats',
        `With “take the next free one”, whoever comes first sits at home, and whoever comes last walks far. One guest is right at the door, and another is eight places away. And that’s *every* time somebody looks for them.

On average, it isn’t so bad. But the unlucky ones make the longest walk long, and a search for somebody who isn’t here has to be just as patient.`,
        shape(row('_ a b* c d e _ f! _', '2:home_of_f 7:f_ended_up_here', { from: false })),
      ),
    ],
    [
      page(
        'Who’s come further?',
        `So introduce a rule. The newcomer asks at each taken door: “How far are you from home?” If the one who’s sitting there is *closer* to home than the newcomer, they swap. The one who had it easy has to move on.

Take from the rich and give to the poor: it’s called [[Robin Hood hashing|robin hood]].`,
        walk(
          'e comes=Its home is door 2. Distance 0.|Door 2=b sits at home: 0. It’s a tie, so go on.|Door 3=c is at home: 0. But e has walked 1. Swap!|Now c walks=Distance 1 at door 4. d is at home, so they swap as well.|d finds a seat=Door 5 is free. Everybody’s at most one door away.',
          (i) =>
            shape(
              row(
                [
                  '_ a b c d _ _',
                  '_ a b* c d _ _',
                  '_ a b e+ d _ _',
                  '_ a b e c+ _ _',
                  '_ a b e c d+ _',
                ][i],
                ['2:e_asks', '2:e_asks', '3:swapped', '4:swapped', '5:free'][i],
              ),
            ),
        ),
      ),
      page(
        'Stop earlier',
        `There’s a bonus. The guests now sit sorted by their home doors. Suppose you’re looking for somebody, and you’ve walked three doors. The one in front of you is only one door from home. If yours were here, they’d have taken this seat!

So they aren’t here, and you can stop, long before you reach an empty door.`,
        flip(
          'Without the rule=You walk until there’s an empty door.',
          'With the rule=You stop as soon as somebody sits closer to home than you’ve walked.',
          shape(row('a* b* c* d* e* f* _', '0:start 6:stop')),
          shape(row('a* b* c* d= e f _', '0:start 3:stop')),
        ),
      ),
    ],
    [
      page(
        'The same work, shared out better',
        `All the distances together are exactly as large as before. Nobody saved a single step. They’re only divided differently: no more zero and eight, but a lot of ones and twos.

For a program that has to answer on time, that’s worth a great deal. Nobody complains about the average. They complain about the one time it took forever.`,
        compare(
          'First come, first served=21 steps in all. The longest way is 8.',
          'Robin Hood=21 steps in all. The longest way is 4.',
          columns('a:0|b:0|c:2|d:1|e:4|f:0|g:6|h:0|i:8'),
          columns('a:0|b:1|c:2|d:3|e:3|f:4|g:3|h:3|i:2'),
        ),
      ),
      page(
        'Eight doors in one look',
        `The newest tables go a step further. For each place, they keep one byte with a small piece of the number, and a modern processor can compare *eight or sixteen* of them at the same time. “Is anybody like this in this group?” One step.

Such [[Swiss tables|swiss table]] come from Google. Rust has used them since 2019, and Go since version 1.24. With that, a crowd isn’t a problem anymore.`,
        shape(
          [
            row('3f 91 _ 07 91* c4 _ 5a', '', { name: 'one byte for each place' }),
            bits('01001000', '1 4'),
          ],
          'All eight compared with 91 at once',
        ),
      ),
    ],
  ),
  2905: lesson(
    [
      page(
        'Two addresses for everybody',
        `Most tables are quick *most of the time*. But what if you need a promise? At most two looks, always, no matter what.

Use two formulas. Each name gets two places, one in the red house and one in the blue one. It may live in either, but nowhere else. So if you’re looking for somebody, you ring twice. That’s all there is to it.`,
        shape([
          row('_ hat* _ _', '1:first_home', { name: 'red house' }),
          row('_ _ _ _', '3:second_home', { name: 'blue house' }),
        ]),
      ),
    ],
    [
      page(
        'Somebody has to move out',
        `A new guest arrives, and both homes are taken. What now? It simply throws out whoever lives there. That one takes its things and moves to its *other* home. If somebody lives there, it throws them out in turn.

Cuckoos do this with their eggs, so it’s called [[cuckoo hashing]].`,
        walk(
          'c arrives=Its place in the red house is taken by a.|a moves=It has to go to its other home, in the blue house. b lives there.|b moves=Back to its place in the red house. It’s free!|Done=All three live in one of their two homes.',
          (i) =>
            shape([
              row(['_ a* _ _', '_ c+ _ _', '_ c b+ _', '_ c b _'][i], '', { name: 'red house' }),
              row(['_ b _ _', '_ b* _ _', '_ a+ _ _', '_ a _ _'][i], '', { name: 'blue house' }),
              row([i ? '_' : 'c*', 'a*', '_', '_'][i], '', { name: 'on the street', from: false }),
            ]),
        ),
      ),
      page(
        'More beds, far fewer problems',
        `With one bed per home, this only works up to half full. After that, you’ll sooner or later meet a group that pushes each other around forever. But put two or four beds into each home, and it’s a different world.`,
        choose(
          'one bed|two beds|four beds',
          [
            'With {} per home, it gets stuck when about half of the places are taken.',
            'With {} per home, it works up to almost 90%.',
            'With {} per home, you can fill more than 95% before it gets stuck.',
          ],
          (i) => columns([`Taken:50|Empty:50`, `Taken:89|Empty:11`, `Taken:97|Empty:3`][i], '%'),
        ),
      ),
    ],
    [
      page(
        'Going around in circles',
        `Three guests, and together they have only two different homes. That can’t work. They push each other out until the end of time.

So you count. After fifty pushes, say, you give up, choose two new formulas, and everybody moves. It sounds terrible. If the table isn’t too full, it happens so rarely that it hardly counts.`,
        shape([
          row('a! _ _', '0:home_of_a,_b_and_c', { name: 'red house' }),
          row('b! _ _', '0:home_of_a,_b_and_c', { name: 'blue house' }),
          row('c*', '', { name: 'on the street', from: false }),
        ]),
      ),
      page(
        'When a promise is worth it',
        `For a normal program, the simple tables are quicker. Two homes are two trips to memory, and putting something in can set off a small avalanche.

But think of the box that sends packets on their way through the internet. It has a few billionths of a second for each one, and no time for “usually”. There, looking twice and being sure is exactly right.`,
        table(
          '|Linear probing|Cuckoo\nFind, usually|1 to 2 looks|1 to 2 looks\nFind, at worst|very many!!|2 looks\nPut in|quick|sometimes long\nTake out|needs a note|just take it',
        ),
      ),
    ],
  ),
  2906: lesson(
    [
      page(
        'One guest waits for a million',
        `A million things, and the table’s full. Whoever comes next has bad luck: everybody has to move first. On average, that’s still cheap. But somebody’s standing at the counter right now, and for a tenth of a second, *nothing* happens.

In a game, the picture freezes. In a large system, a thousand other requests pile up behind it.`,
        columns('1:1|2:1|3:1|4:1|5:65|6:1|7:1|8:1', '', 'Work that each guest causes'),
      ),
      page(
        'Two tables at the same time',
        `The way out: don’t move everybody now. Put up the new table *next to* the old one. Whoever’s new goes into the new one. And each time anybody comes to the counter, for whatever reason, you carry two or three things over.

After a while, the old table’s empty, and you take it down. Nobody has noticed anything.`,
        shape([
          row('_ _ hat key ring lamp', '0:moved 2:still_here', { name: 'old table', from: false }),
          row('_ teddy= _ _ phone= _ _ coin+ _ _ _ _', '', { name: 'new table', from: false }),
        ]),
      ),
    ],
    [
      page(
        'Where do I look in the meantime?',
        `While two tables are standing there, a question may need two looks. That’s the whole price. Everything else stays as it was.`,
        walk(
          'Where’s the lamp?=Look in the new table. Not there.|Then the old one=There it is.|By the way=As you’re here, take the hat and the key along to the new one.|A new coin=It goes into the new table right away. Nothing ever goes into the old one again.',
          (i) =>
            shape([
              row(
                ['hat key lamp ring', 'hat key lamp= ring', 'hat~ key~ lamp ring', '_ _ lamp ring'][i],
                '',
                { name: 'old', from: false },
              ),
              row(
                ['_ book _ _ _ _', '_ book _ _ _ _', '_ book hat+ _ key+ _', '_ book hat _ key coin+'][
                  i
                ],
                '',
                { name: 'new', from: false },
              ),
            ]),
        ),
      ),
      page(
        'Who does it this way?',
        `It’s a question of what the users would notice. Somebody who’s waiting for a report won’t care about a tenth of a second. A game will. Here are three answers, and all three are reasonable.`,
        choose(
          'Redis|Go|Java',
          [
            '{} moves one place with each command, and a little more when it has nothing to do. It answers thousands of people with a single worker, so it must never stop.',
            '{} splits a large map into many small tables. When one of them is full, only that one grows.',
            '{} moves everybody at once. It’s simpler, and for most programs, nobody will ever notice.',
          ],
          (i) =>
            columns(
              ['Longest wait:3|Normal:1', 'Longest wait:20|Normal:1', 'Longest wait:65|Normal:1'][i],
              '',
              'Roughly, and only to compare them',
            ),
        ),
      ),
    ],
    [
      page(
        'The same trick everywhere',
        `*Don’t do a large job at once. Attach a small piece of it to every small job.* Once you know this idea, you’ll see it in many places. Memory is cleaned up this way while your game goes on. Databases rebuild whole tables this way while people are buying things.

It’s more complicated, because there’s a time in between when both are true.`,
        labels(
          'row',
          'Before=One table.|In between=Two tables, and both may have the answer.|After=One table again, twice the size.',
        ),
      ),
    ],
  ),
  2907: lesson(
    [
      page(
        'The desk and the cellar',
        `Most things are down in the cellar, and fetching one takes minutes. On the desk, there’s room for four. So you keep the ones up here that people are likely to ask for again.

That’s a [[cache]], and the question is always the same: when a fifth thing comes, which one goes back down? A good answer is the one that nobody’s asked for *for the longest time*.`,
        lengths('From the desk:1|From the cellar:200', 'seconds'),
      ),
      page(
        'Neither can do it alone',
        `A map finds the hat at once, but it has no idea which thing was used last. A chain knows the order, but to find the hat, you have to walk. Each of them has exactly what the other one’s missing.

So use both for the same things. In the map, behind each name, is the *address of its piece in the chain*. One look, and you’re standing right in front of it.`,
        shape([
          slots('hat=3rd piece|key=1st piece|ring=2nd piece', true),
          chain('key <> ring <> hat', 'key:newest hat:oldest'),
        ]),
      ),
    ],
    [
      page(
        'Somebody asks for the ring',
        `Follow one question from the map to the chain and back. There isn’t a single walk in it. Every step takes a fixed amount of time, no matter how many things are on the desk.`,
        walk(
          'Ask the map=“ring” is in the third piece.|Take it out=It knows both neighbors, so that’s two knots.|Tie it on in front=Now it’s the newest.|No room?=Cut off the last piece, and delete its name from the map, too.',
          (i) =>
            shape(
              chain(
                [
                  'key <> lamp <> ring* <> hat',
                  'key <> lamp <> hat',
                  'ring+ <> key <> lamp <> hat',
                  'teddy+ <> ring <> key <> lamp',
                ][i],
                ['ring:here', 'key:newest', 'ring:newest', 'lamp:oldest'][i],
              ),
            ),
        ),
      ),
      page(
        'Who has to go?',
        `“The one that wasn’t used for the longest time” is called [[LRU|lru]]. It’s only a guess about the future, but a good one: what you’ve just used, you’ll often use again. Other rules are simpler, and sometimes even better.`,
        choose(
          'longest unused|oldest arrival|any one',
          [
            'With {}, favorites stay. You need the map and the chain.',
            'With {}, you only need a line. But a favorite gets thrown out as well, just because it’s been here longest.',
            'With {}, you roll the dice. It’s surprisingly good, and you don’t have to remember anything.',
          ],
          (i) =>
            shape(
              row(
                ['key* ring lamp hat!', 'hat! key* lamp ring', 'hat lamp! key* ring'][i],
                ['3:goes', '0:goes', '1:goes'][i],
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Everywhere where memory is short',
        `Your processor does it with its cache, your browser with pictures, a database with the pages of its tables. In Python, it’s a single line above a function: \`@lru_cache\`.

And it’s a favorite in interviews. Not because it’s so difficult, but because you have to see that one structure isn’t enough.`,
        code(
          'from functools import lru_cache\n\n@lru_cache(maxsize=4)\ndef fetch(name):\n    return cellar.get(name)',
          [2],
        ),
      ),
    ],
  ),
  2908: lesson(
    [
      page(
        'Three jobs, every day',
        `On Friday, the city wants three answers from the office. *How many* things were found on each line? *Which ones* belong to line 7? And which of them *match* a report from somebody who’s lost something?

Count, group, match. Most of what people do with data is one of these three, and for each of them, you need one walk and one dictionary.`,
        tiles(
          ':plus: Count=For each name, a number that goes up.|:folder: Group=For each name, a list that grows.|:link: Match=One side into lockers, then ask with the other side.|:clock: Each of them=One walk through the data.',
        ),
      ),
      page(
        'Counting',
        `Walk through all things once. For each one, open the locker of its line and add one. If there’s no number yet, start at zero. In Python: \`count[line] = count.get(line, 0) + 1\`.

After one walk, *all* lines are counted, not just one. If you walked once for every line, you’d need thirty walks for thirty lines.`,
        shape([
          row('7 4 7 2 7 4', '', { name: 'found on line', from: false }),
          slots('line_2=1|line_4=2|line_7=3*', true),
        ]),
      ),
    ],
    [
      page(
        'Grouping',
        `The same walk, but behind each name, there’s a list and not a number. You drop each thing into the list of its group. Nobody has to sort anything.`,
        walk(
          'hat, line 7=There’s no list for line 7 yet. Make one, and put the hat in.|key, line 4=A new list for line 4.|ring, line 7=The list exists. Just add the ring.|lamp, line 4=And the lamp goes to the key.',
          (i) =>
            shape(
              slots(
                [
                  'line_7=hat+',
                  'line_7=hat|line_4=key+',
                  'line_7=hat ring+|line_4=key',
                  'line_7=hat ring|line_4=key lamp+',
                ][i],
                true,
              ),
            ),
        ),
      ),
      page(
        'Matching',
        `On one side are the things, on the other the reports. Put the *smaller* side into lockers, by tag number. Then walk through the larger side and ask. Without lockers, each thing would be compared with each report.`,
        dial(
          'Things and reports',
          '10|100|*1000|100000',
          (n) =>
            `With {} of each, comparing all with all takes **${(n * n).toLocaleString('en-US')}** steps. With lockers, it’s **${(2 * n).toLocaleString('en-US')}**.`,
          (n) =>
            columns(
              `Lockers:${2 * n}|All with all:${Math.min(n * n, 30 * n)}`,
              '',
              n > 30 ? 'The right one would go on far above the edge' : 'Steps',
            ),
        ),
      ),
    ],
    [
      page(
        'Your database does the same',
        `When you write \`JOIN\` or \`GROUP BY\`, you only say *what* you want. Ask the database how it’s going to do it, and you’ll read something familiar. “Hash” in such a plan means: I’m building lockers for this.

So you’ve just learned how half of all reports in the world are made.`,
        code(
          'EXPLAIN SELECT … FROM things\nJOIN reports USING (tag);\n\n Hash Join\n   -> Seq Scan on things\n   -> Hash\n        -> Seq Scan on reports',
          [3, 5],
        ),
      ),
    ],
  ),
}
