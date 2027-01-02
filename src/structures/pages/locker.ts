import {
  cheat,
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
  lines,
  page,
  parts,
  race,
  story,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { bits, chain, row, shape, slots, tree } from '../draw.ts'

const dot = (n: number) => Array.from({ length: n }, () => '•=').join(' ')

export default {
  2893: lesson(
    [
      page(
        'Odile never searches',
        `Somebody asks for a gray hat. Odile mumbles something, walks to locker 5 and opens it. There’s the hat. Without opening any other door!

By *calculating*. The word “hat” becomes a number, and the number is the locker. It was the same when the hat arrived. The same name always leads to the same door.`,
        shape(slots('3=key|4=|5=hat*|6=|7=ring'), '“hat” → 5'),
      ),
      page(
        'Letters are numbers already',
        `To a computer, a letter is a number anyway. If a is 1, b is 2 and so on, then h is 8, a is 1 and t is 20. Together, that’s 29.

Now there are only eight lockers, so what does 29 mean? Divide by 8 and keep the remainder: 5. The remainder is always between 0 and 7, so there’s always a door for it.`,
        formula('hat:8 + 1 + 20 = 29|%|8:lockers|=|5:the door'),
      ),
    ],
    [
      page(
        'Other lockers, other doors',
        `A formula that turns a name into a number is called a [[hash function|hash function]]. The lockers and the formula together are a [[hash table]]. In Python it’s called a dictionary, in Java a HashMap, in JavaScript a Map.

Add a locker, and the remainder changes:`,
        dial(
          'Lockers',
          [5, 12, 8],
          (n) =>
            `With {} lockers, “hat” goes behind door **${29 % n}** and “key” behind door **${41 % n}**.`,
          (n) =>
            shape(
              slots(
                Array.from(
                  { length: n },
                  (_, i) =>
                    `${i}=${[29 % n === i ? 'hat*' : '', 41 % n === i ? 'key=' : ''].join(' ').trim()}`,
                ).join('|'),
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Twenty steps, or one',
        `On a sorted shelf, a million names take twenty looks. That was already great. Here, it takes *one*, and it doesn’t matter whether there are a hundred names or a hundred million.

There’s a price, though. The doors know nothing about order. “What’s the first name after hat?” is a question this structure can’t answer.`,
        race(
          'Shelf, no order:500000|Sorted shelf:20|Lockers:1',
          'looks',
          'One name among a million, on average',
        ),
      ),
      page(
        'What a good formula has to do',
        `It must give the same number for the same name, every time. Otherwise, you’d never find anything again. It must be quick, because it’s used for each question. And it should *spread* the names, so that not everybody ends up behind door 3.

The third one is the hard part. This unit is mostly about what happens when it doesn’t work out.`,
        labels(
          'stack',
          'Same name, same number=Without this, everything is lost.|Quick=It runs for each put and each get.|Well spread=Every door should be equally likely.|No order=The price for all of this.',
        ),
      ),
    ],
  ),
  2894: lesson(
    [
      page(
        'Two things, one door',
        `The ring arrives. Odile calculates, walks to door 3, and there’s a scarf inside. Nobody made a mistake. Two different names simply have the same number.

This is a [[collision]], and it’s not an accident that you could avoid with more care. There are more names in the world than lockers in the office. So some of them *must* share a number.`,
        shape(slots('1=key|2=|3=scarf ring!|4=|5=hat')),
      ),
      page(
        'Ask 23 people for their birthday',
        `How many people have to be in a room until two of them have the same birthday? There are 365 days. Most people guess around 180.

It’s 23. With 23 people, it’s a little more likely than not. With 50, it’s almost certain. Nobody needs *your* birthday. Any two will do, and among 23 people there are 253 pairs.`,
        lines('Two match:0 3 12 25 41 57 71 81 89 94 97', '0 to 50 people', '%'),
      ),
    ],
    [
      page(
        'Each newcomer has less room',
        `The first guest is always fine. The second has 364 free days, the third 363. Each of these chances is high, but you have to be lucky *every single time*. That’s what makes the total shrink so quickly.`,
        dial(
          'Guests',
          '5|10|*23|40|60',
          (n) => {
            const p = Array.from({ length: n }, (_, i) => 1 - i / 365).reduce((a, b) => a * b, 1)
            return `With {} guests, two share a birthday in **${((1 - p) * 100).toFixed(n > 50 ? 1 : 0)}%** of all parties.`
          },
          (n) => {
            const p = Array.from({ length: n }, (_, i) => 1 - i / 365).reduce((a, b) => a * b, 1)
            return columns(
              `Two match:${Math.round((1 - p) * 100)}|All different:${Math.round(p * 100)}`,
              '%',
            )
          },
        ),
      ),
      page(
        'Would a huge table help?',
        `So take a million lockers for a few thousand things. Surely that’s enough to keep everybody apart? It isn’t. The first two meet after about 1,250 guests, when 99.9% of the doors have never been opened.

A rule to remember: the first collision comes at around the *square root* of the number of lockers.`,
        choose(
          '100 lockers|10,000 lockers|a million lockers',
          [
            'With {}, the first two meet after about 13 guests. 13% of the doors are taken by then.',
            'With {}, it takes about 125 guests. That’s 1.3% of the doors.',
            'With {}, it’s about 1,250 guests. 99.9% of the doors have never been opened.',
          ],
          (i) =>
            columns(
              ['Taken:13|Free:87', 'Taken:1.3|Free:98.7', 'Taken:0.1|Free:99.9'][i],
              '%',
              'When the first two meet',
            ),
        ),
      ),
    ],
    [
      page(
        'So plan for it',
        `You can’t prevent collisions, so you need a rule for them. In all these years, people have come up with two.

Either the two of them *share* the locker. Or the second one *moves on* and takes another. Both are in use in the software on your phone right now. The next two lessons are about one each.`,
        compare(
          'They share=One door, and behind it a short string with everybody who belongs there.',
          'One moves on=One thing per door. If it’s taken, go to the next.',
          shape(slots('3=scarf ring*|4=')),
          shape(slots('3=scarf|4=ring*')),
        ),
      ),
    ],
  ),
  2895: lesson(
    [
      page(
        'Behind the door hangs a string',
        `The simplest rule: everybody with the same number shares the locker. Inside, they hang on a string, one behind the other. A new thing is tied on, and that’s it.

It’s called [[chaining]]. A locker can hold none, one or ten. So you can even have more things than lockers, and nothing breaks.`,
        shape(slots('0=ring lamp|1=|2=key book pen|3=hat|4=|5=scarf glove')),
      ),
      page(
        'The name goes in, too',
        `You open door 2, and there are three things. Which one is the key? The number got you to the door, but it can’t tell them apart. So each locker has to store the *name* as well, and you compare it letter by letter.

Forget this, and you’ll hand out the first thing you find. Most of the time, it’ll even be the right one. Those are the worst bugs.`,
        code(
          'def get(name):\n    door = number(name) % 6\n    for entry in lockers[door]:\n        if entry.name == name:\n            return entry.thing\n    return None',
          [3],
        ),
      ),
    ],
    [
      page(
        'How long are the strings?',
        `If the formula spreads well, you can calculate it. Divide the things by the lockers. That’s the average number behind each door. To find something, you have to pass about half of its neighbors first.`,
        dial(
          'Things per locker',
          '0.5|*1|2|5|20',
          (n) =>
            `With {} things per locker, finding one takes about **${(1 + n / 2).toFixed(n < 1 ? 2 : 1)} looks**.`,
          (n) => columns(`Find it:${1 + n / 2}|Not there:${1 + n}`, '', 'looks'),
        ),
      ),
      page(
        'Put, or put again?',
        `The hat is moved to another shelf. So you write \`lockers["hat"] = "shelf 9"\`. Should there be two hats now? Of course not. The new place replaces the old one.

So *putting* begins with *looking*. Walk along the string first. If the name’s already there, change what’s behind it. Only if it isn’t, tie on a new piece.`,
        flip(
          'Tied on blindly=Now there are two hats. Which one you’ll find depends on where you start.',
          'Looked first=One hat, with its new place.',
          shape(slots('3=hat→4 hat→9!', true)),
          shape(slots('3=hat→9=', true)),
        ),
      ),
    ],
    [
      page(
        'When a string gets long',
        `With bad luck or a bad formula, twenty things hang behind one door. Then it’s an ordinary walk again. Java has a neat answer. As soon as more than eight hang on one string, it turns them into a small *tree*, and the walk becomes short.

It almost never happens. But when somebody does it on purpose, it saves the day.`,
        compare(
          'A string=Up to twenty looks for twenty things.',
          'A small tree=About five.',
          shape(chain('a > b > c > d')),
          shape(tree('(c (b a _) d)')),
        ),
      ),
    ],
  ),
  2896: lesson(
    [
      page(
        'Taken? Then the next one',
        `No strings this time. Each locker holds one thing. The hat wants door 2, and it’s free. The key wants door 2 as well. Taken, so it goes to 3. The ring wants 3. Taken, so it goes to 4.

This is called [[linear probing]]. It sounds almost too simple for a grown-up structure, and it’s one of the fastest there is.`,
        shape(row('_ _ hat key+ ring+ _ _ _', '2:wanted_by_both'), 'Green had to move on'),
      ),
    ],
    [
      page(
        'Looking works the same way',
        `To find the ring, calculate its door and go there. If somebody else is inside, take the next one, and the next. When do you stop? Either you’ve found it, or you come to an *empty* door. If it had ever been put in, it would be here.

Remember this last rule. In the next lesson, it’ll cause trouble.`,
        walk(
          'Calculate=“ring” belongs to door 3.|Door 3=The key’s inside. Go on.|Door 4=There it is. Two looks.|A coin?=It belongs to 3, too. 3, 4, and 5 is empty. So there’s no coin in this office.',
          (i) =>
            shape(
              row(
                [
                  '_ _ hat key ring _ _ _',
                  '_ _ hat key* ring _ _ _',
                  '_ _ hat key* ring= _ _ _',
                  '_ _ hat key* ring* _ _ _',
                ][i],
                ['3:start', '3:here', '4:here', '5:stop'][i],
              ),
            ),
        ),
      ),
      page(
        'Crowds attract crowds',
        `Look at five taken doors in a row. Whoever lands on *any* of them walks to the end and makes the row longer. So a large crowd grows faster than a small one. And when two of them touch, they become one.

With half the doors taken, you hardly notice. At nine tenths, it’s a traffic jam.`,
        shape(
          row('_ a b c d e _ _ f _', '6:the_next_one_lands_here', { from: false }),
          'Six of ten lead to the same empty door',
        ),
      ),
    ],
    [
      page(
        'Do you have to go to the very next one?',
        `No. You can take larger and larger jumps. Or every thing calculates a step of its own, out of its name. Then two things that want the same door go different ways afterward.

Crowds dissolve, and something else gets lost. You’ll see it on the next page.`,
        choose(
          'the next one|jumps of 1, 2, 3|its own step',
          [
            'With {}, crowds build up, but the next door is always right there.',
            'With {}, nearby crowds are left behind quickly. Only those with the same door go the same way.',
            'With {}, hardly anyone walks the same way twice.',
          ],
          (i) =>
            shape(
              row(
                ['_ a! b* c* d* _ _ _ _ _ _', '_ a! b* _ c* _ _ d* _ _ _', '_ a! _ _ _ b* _ _ _ c* _'][
                  i
                ],
                '1:taken',
                { wide: 11 },
              ),
            ),
        ),
      ),
      page(
        'Why the simple rule is so quick',
        `The neighbor’s door costs nothing. When the processor looks at door 2, doors 3 to 9 come along on the same trip. So seven more looks are almost free, while a string would send you through the whole city each time.

That’s why most new tables work without strings: the ones in Python, in Rust and in Go.`,
        lengths(
          'Eight doors in a row:120|Eight pieces on a string:800',
          'ns',
          'If nothing is in the cache yet',
        ),
      ),
    ],
  ),
  2897: lesson(
    [
      page(
        'The key leaves, and the lamp disappears',
        `Hat, key and lamp all wanted door 2. So they’re at 2, 3 and 4. Now the key is picked up. Door 3 is empty, as it should be.

Somebody asks for the lamp. Door 2: the hat. Door 3: empty, so the search stops. “We don’t have a lamp.” It’s right there, one door further on.`,
        story(
          'Everybody’s here=All three wanted door 2.|The key leaves=Door 3 is empty.|Where’s the lamp?=The search stops too early.',
          (i) =>
            shape(
              row(
                ['_ _ hat key lamp _', '_ _ hat _ lamp _', '_ _ hat* _ lamp! _'][i],
                ['', '3:now_empty', '3:stops_here'][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Leave a note',
        `So an empty door can mean two things: “nobody was ever here” and “somebody was here”. Only at the first may you stop. That’s why you leave a note behind when you take something out. It’s called a [[tombstone]].

Whoever’s searching walks past it. Whoever’s looking for a free place may move in.`,
        flip(
          'Nothing left behind=The search for the lamp ends at door 3. Wrong.',
          'A note=The search reads “was taken”, goes on, and finds the lamp.',
          shape(row('_ _ hat* _ lamp _', '3:stop')),
          shape(row('_ _ hat* †* lamp= _', '4:found')),
        ),
      ),
      page(
        'The notes pile up',
        `A day at the office: a thousand things come, and a thousand are picked up. In the evening, the shelf is empty, and there’s a note behind almost every door. Somebody asks for a teddy that was never here. The search walks past all of them, because none says “stop”.

The table is *empty* and slow. So now and then, you have to sweep: build it again without the notes.`,
        shape(row('† †* †* †* †* † † _', '1:start 7:finally'), 'Nothing in it, and still seven looks'),
      ),
    ],
    [
      page(
        'Or close the gap',
        `With the simple rule “take the next one”, there’s a nicer way. When something leaves, look at the following doors. Would one of them be closer to its home in the gap? Then move it there, and repeat with the new gap.

Afterward, the table looks as if the thing had never existed. No notes, no sweeping.`,
        walk(
          'The key leaves=There’s a gap at 3.|Who’s behind it?=The lamp, and it wanted door 2. So 3 is closer to home.|Move it=Now the gap is at 4.|Who’s next?=Door 5 is empty. Done, and no trace is left.',
          (i) =>
            shape(
              row(
                ['_ _ hat _ lamp _', '_ _ hat _ lamp* _', '_ _ hat lamp+ _ _', '_ _ hat lamp _ _'][i],
                ['3:gap', '3:gap', '4:gap', '5:stop'][i],
              ),
            ),
        ),
      ),
      page(
        'Taking away is the hard part',
        `It’s the same everywhere in this course. Putting something in and finding it is easy to explain. *Removing* it is where structures show their true character, because others rely on what you take away.

So when somebody shows you a clever structure, ask how you get things out of it again.`,
        tiles(
          ':trash: Strings=Take the piece out. Nobody else notices.|:flag: Notes=Quick now, and a sweep later.|:undo: Close the gap=A little more work, and no trace.|:lock: Never=Some structures can’t do it at all. You’ll meet them in unit 14.',
        ),
      ),
    ],
  ),
  2898: lesson(
    [
      page(
        'One number tells you everything',
        `How well is a table doing? Divide the things by the places. Six things in eight lockers: 75% full. That’s the [[load factor]], and nearly everything about the speed depends on it.

Notice what’s *not* in it: the size. A table with a billion things that’s half full is exactly as quick as one with four things in eight lockers. Apart from the cache, at least.`,
        formula('6:things|÷|8:places|=|75%:full'),
      ),
      page(
        'The wall at the end',
        `With strings, nothing dramatic happens. They get a little longer, and that’s all. Without strings, it goes well for a long time, and then it doesn’t. At half full, looking for something that isn’t there takes 2.5 looks. At three quarters, 8.5. At 90%, it’s 50.

So don’t let it get that far.`,
        lines(
          'Next free one:1 1.1 1.3 1.5 1.9 2.5 3.6 6.1 13 50|Strings:1 1.1 1.2 1.3 1.4 1.5 1.6 1.7 1.8 1.9',
          '0 to 90% full',
          'Looks',
        ),
      ),
    ],
    [
      page(
        'Everybody has to move',
        `When it gets too full, you take a table twice the size. You know this from the growing shelf. But there’s a catch. You can’t just copy everything over, because the *remainder* changes. About half of them get a new door.

So each thing is calculated again and put in again. For a million things, that takes a moment.`,
        table('Name|Number|% 8|% 16\nhat|29|5|13!!\nkey|41|1|9!!\nring|48|0|0\nlamp|42|2|10!!'),
      ),
      page(
        'Where others draw the line',
        `There’s no right answer, only a taste. Move early, and you waste memory. Move late, and you waste time. Python moves when two thirds are taken. Java waits until three quarters, and Go until seven eighths.

After the move, the table is half as full as before, so on average it’s always somewhere in between.`,
        choose(
          'Python|Java|Go',
          [
            '{} moves at 2/3. It walks without strings, so it needs some air.',
            '{} moves at 3/4. It uses strings, and could wait even longer.',
            '{} moves at 7/8. It looks at eight places at once, so crowds hardly bother it.',
          ],
          (i) =>
            shape(row([dot(8) + ' _ _ _ _', dot(6) + ' _ _', dot(7) + ' _'][i], '', { from: false })),
        ),
      ),
    ],
    [
      page(
        'The one who pays for the move',
        `Most of the time, putting something in takes a tiny moment. And once in a while, somebody puts in the one thing that’s too much, and waits while a million others move. On average, it’s still cheap, because everybody moves only about twice in their life.

If you know how many will come, say so at the start. Then nobody has to move at all.`,
        race('A usual guest:1|One too many:50000', 'µs', 'Roughly, in a table with a million things'),
      ),
    ],
  ),
  2899: lesson(
    [
      page(
        'Half the city behind three doors',
        `Bram’s first formula uses only the first letter. That’s quick, and it’s the same every time. But how many names start with S? And how many with X? Behind some doors, it’s crowded, and others have been empty since the beginning.

More lockers won’t help. With 26 letters, there are never more than 26 doors in use, even if you have a million.`,
        columns('B:9|K:2|P:8|S:14|U:3|X:0', '', 'Things in the office, by first letter'),
      ),
      page(
        'Same letters, same number',
        `All right, then add up all letters. Better! But *listen* and *silent* have the same letters, so they get the same sum. And since most names are short, the sums are small, too. A million lockers, and everybody stands at the first few hundred.

A formula has to use every letter *and* where it stands.`,
        compare(
          'listen=12 + 9 + 19 + 20 + 5 + 14 = 79',
          'silent=19 + 9 + 12 + 5 + 14 + 20 = 79',
          shape(row('l i s t e n', '', { from: false })),
          shape(row('s i l e n t', '', { from: false })),
        ),
      ),
    ],
    [
      page(
        'Multiply, then add',
        `Here’s an old recipe that Java still uses for its strings. Start with 0. For each letter, multiply what you have by 31 and add the letter. Every step pushes the earlier letters further up, so their position counts.

Why 31? It’s odd, it’s prime, and \`n * 31\` is \`n * 32 - n\`, which a processor does in no time.`,
        walk(
          'Start=The number is 0.|h=0 × 31 + 104 = 104|a=104 × 31 + 97 = 3,321|t=3,321 × 31 + 116 = 103,067',
          (i) => shape(row(['h a t', 'h* a t', 'h= a* t', 'h= a= t*'][i], '', { from: false })),
        ),
      ),
      page(
        'One bit changes, half the result changes',
        `How do you recognize a good formula? Change a single bit of the name, and about half of the bits in the result should flip, as if somebody had thrown dice. Then similar names end up far apart. It’s called the [[avalanche effect|avalanche]].

Good formulas multiply, and then fold the top bits down onto the bottom ones. They do it two or three times.`,
        shape(
          [
            bits('0010110100110100', '', 'hat'),
            bits('1101000110010111', '0 1 2 3 4 5 8 10 14 15', 'hau'),
          ],
          'The names differ in one letter. Yellow bits are different',
        ),
      ),
    ],
    [
      page(
        'When somebody picks the names on purpose',
        `If your formula is public, somebody can sit down and look for 100,000 names that all lead to the same door. Then your quick table becomes one long string, and your server is busy for minutes. This has really happened, and around 2012 most languages reacted.

Since then, Python stirs a secret number into it, and a new one with each start.`,
        flip(
          'Started on Monday=“hat” leads to door 5, “key” to door 1.',
          'Started on Tuesday=The same names, and other doors. Nobody can prepare for this.',
          shape(slots('1=key|2=|3=ring|4=|5=hat')),
          shape(slots('1=|2=hat|3=|4=ring key|5=')),
        ),
      ),
    ],
  ),
  2900: lesson(
    [
      page(
        'What’s inside a dictionary',
        `You’ve got all the parts now. A name becomes a number. The number becomes a door. Behind the door, you compare names. If it’s the wrong one, you walk on. And if it gets too full, everybody moves.

When you write \`found["hat"]\`, all of this happens, in about 50 billionths of a second.`,
        labels(
          'row',
          'Formula=Name in, number out.|Remainder=Number in, door out.|Compare=Is it really this name?|Walk on=If not, the next door.',
        ),
      ),
      page(
        'Keep the number, too',
        `A small trick that every good table uses. Next to the name, keep its *number*, before you take the remainder. It costs eight bytes and pays off twice.

When you compare, look at the numbers first. If they’re different, the names are too, and you don’t have to read a single letter. And when everybody moves, nobody’s number has to be calculated again.`,
        table('Number|Name|Thing\n103,067|hat|shelf 4\n106,079|key|drawer 1\n3,500,592|ring|safe'),
      ),
    ],
    [
      page(
        'One question, step by step',
        `Follow a single question from the beginning to the end. Not one of these steps depends on how many things there are.`,
        walk(
          'hash("drum")=3,092,390. Four letters, four multiplications.|% 8=3,092,390 divided by 8 leaves 6.|Door 6=There’s another number: 106,642,798. So it’s somebody else. Go on.|Door 7=3,092,390! Now compare the letters, and they’re the same.|Answer=“shelf 4”. Two looks.',
          (i) =>
            shape(
              row(
                '_ _ _ hat _ _ ' +
                  ['phone drum', 'phone drum', 'phone! drum', 'phone drum*', 'phone drum='][i],
                ['', '6:start', '6:not_this', '7:compare', '7:found'][i],
              ),
            ),
        ),
      ),
      page(
        'And what does it cost?',
        `Let’s compare all three ways to keep names. The list gets slower with each thing. The sorted one hardly notices. The lockers don’t notice at all.`,
        dial(
          'Names',
          '10|*1000|1000000|1000000000',
          (n) =>
            `Among {} names, a list takes about **${(n / 2).toLocaleString('en-US')}** looks, a sorted one **${Math.ceil(Math.log2(n))}**, and the lockers **2**.`,
          (n) =>
            columns(`Sorted:${Math.ceil(Math.log2(n))}|Lockers:2`, '', 'Looks, without the plain list'),
        ),
      ),
    ],
    [
      page(
        'When to take lockers, and when not to',
        `If you only ever ask for the exact name, take lockers. Nothing’s quicker. If you need “the next one”, “the smallest” or “everything from A to C”, they can’t help you, and you’ll want the trees from unit 7.

But first, a whole unit about what you can *do* with lockers.`,
        cheat(
          'Lockers',
          'Find, put, remove: O(1) on average|Worst case: O(n), if all share a door|Share: strings, calm even when crowded|Move on: quicker, but never fill it up|Good for: counting, matching, remembering|Bad for: order, ranges, “the next one”',
        ),
      ),
    ],
  ),
}
