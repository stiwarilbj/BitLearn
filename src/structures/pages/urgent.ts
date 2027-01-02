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
  story,
  table,
  talk,
  tiles,
  walk,
} from '../../read/model.ts'
import { row, shape, tree } from '../draw.ts'

const log = (n: number) => Math.log2(n)

export default {
  2926: lesson(
    [
      page(
        'The line isn’t always fair',
        `Five people are waiting. The first one wants to ask about a glove from last winter. The last one has a train in six minutes, and the ticket is in the lost wallet.

Odile looks up, waves the last one to the front, and nobody complains. That’s no longer a line. It’s a [[priority queue]]: whoever can’t wait is next, and not whoever came first.`,
        shape(
          row('34 12 27 45 6*', '0:came_first 4:leaves_first', {
            name: 'minutes until their train leaves',
            from: false,
          }),
        ),
      ),
      page(
        'Only two things to do',
        `A priority queue can do very little. Somebody joins. And somebody leaves: always the most urgent one. That’s it. You can’t ask who’s in fifth place, and you can’t see them all in order.

That sounds like a weakness. But whoever promises less has less to do. Keep that in mind, because it’s the whole trick of this unit.`,
        table(
          'You can|You can’t\nadd somebody|ask who’s fifth\ntake the most urgent|see them in order\nlook at the top one|find somebody quickly',
        ),
      ),
    ],
    [
      page(
        'How would you do it?',
        `The two obvious ways are both half good. One is quick when somebody joins, and the other one when somebody leaves. What you want is something in between that’s never really slow.`,
        choose(
          'a pile|a sorted line|a heap',
          [
            'With {}, joining is easy, but you have to look at everybody to find the most urgent one.',
            'With {}, the most urgent one is right in front, but whoever joins has to squeeze in.',
            'With {}, both take a few steps. That’s what the next lessons are about.',
          ],
          (i) =>
            columns(
              ['Join:1|Take out:1000', 'Join:500|Take out:1', 'Join:10|Take out:20'][i],
              '',
              'Looks and moves, with 1,000 people waiting, at most or on average',
            ),
        ),
      ),
      page(
        'As lazy as possible',
        `Why does the sorted line cost so much? Because it does more than you’ve asked for. It knows who’s 300th and who’s 301st, and nobody wanted to know that.

A [[heap]] is lazier. It only makes sure of one thing: nobody has somebody more urgent *below* them. Whether the left or the right one is more urgent? No idea, and no interest.`,
        flip(
          'Sorted=Everybody knows their exact place. A lot of work for something nobody asked.',
          'A heap=Only from top to bottom. 27 is left of 12, and that’s fine.',
          shape(row('6 12 27 34 45 50 61', '', { from: false })),
          shape(tree('(6* (27 34 45) (12 50 61))')),
        ),
      ),
    ],
    [
      page(
        'Everywhere somebody has to choose',
        `Once you know this pattern, you’ll see it all over the place. Which program may calculate next? Which alarm goes off next? Which street should the navigation system look at next? Which patient goes in first?

It’s always the same question: many are waiting, and one of them matters most *right now*.`,
        tiles(
          ':clock: Alarms=The next one to go off is at the top.|:telescope: Routes=Always continue from the closest place.|:user: Emergency room=The worst case goes first.|:letters: Printing=Short jobs before long ones.',
        ),
      ),
    ],
  ),
  2927: lesson(
    [
      page(
        'Fill it up, row by row',
        `The trees from before could have any shape. This one can’t. It’s filled from top to bottom and from left to right, without a single gap. So seven things always look like this, and eight always look like this plus one.

That makes it as flat as possible. And it makes something else possible, and that’s the really clever part.`,
        shape(tree('(1st (2nd (4th 8th _) 5th) (3rd 6th 7th))', '8th:the_next_free_place')),
      ),
    ],
    [
      page(
        'You can leave out all the strings',
        `If there are no gaps, you can simply write everything into a list, floor by floor. Then you don’t need a single string, because you can *calculate* where somebody’s family is.

Start at place \`i\`. The two below are at 2 × i + 1 and 2 × i + 2. Whoever’s above is at (i − 1) ÷ 2, rounded down. Take a few places and try it.`,
        dial(
          'Place',
          [0, 6, 1],
          (i) =>
            `Below place {} are places **${2 * i + 1}** and **${2 * i + 2}**. Above it ${i ? `is place **${(i - 1) >> 1}**` : 'is nobody'}.`,
          (i) => {
            const names = Array.from({ length: 15 }, (_, k) =>
              k === i
                ? `${k}*`
                : k === 2 * i + 1 || k === 2 * i + 2
                  ? `${k}+`
                  : i > 0 && k === (i - 1) >> 1
                    ? `${k}!`
                    : String(k),
            )
            const node = (k: number): string =>
              2 * k + 1 < 15 ? `(${names[k]} ${node(2 * k + 1)} ${node(2 * k + 2)})` : names[k]
            return shape(tree(node(0)), 'Yellow: you. Green: below you. Red: above you')
          },
        ),
      ),
      page(
        'Why does the math work?',
        `Each floor has twice as many places as the one above. So when you go one floor down, your number doubles. The plus one is there because we start to count at zero.

It’s the same as with the shelf in the very first unit. Nobody has to remember an address if you can work it out.`,
        walk(
          'The root=It’s in place 0. Below it are 1 and 2.|Next floor=Below place 1 are 3 and 4. Below place 2 are 5 and 6.|And back=From place 6, it’s (6 − 1) ÷ 2 = 2.5. Rounded down: 2.',
          (i) =>
            shape([
              tree(
                ['(4* (9+ 15 11) (7+ 20 8))', '(4 (9* 15+ 11+) (7 20 8))', '(4 (9 15 11) (7! 20 8*))'][
                  i
                ],
              ),
              row(['4* 9+ 7+ 15 11 20 8', '4 9* 7 15+ 11+ 20 8', '4 9 7! 15 11 20 8*'][i]),
            ]),
        ),
      ),
    ],
    [
      page(
        'What you save',
        `A tree with strings needs two addresses for each thing, and every step may lead to another corner of the memory. Here, there’s nothing but the things themselves, close together, one after the other.

For a million numbers, that’s about a third of the memory or less. And because neighbors come along for free, it’s quicker, too.`,
        lengths('A tree with strings:24|A list without strings:8', 'MB', 'A million numbers of 8 bytes'),
      ),
      page(
        'Is it still a tree?',
        `The list is all there is. Nobody will find a tree in your computer’s memory. It’s only in your head, and in three short formulas.

That’s worth remembering. A structure isn’t what’s stored somewhere. It’s what you *agree* on about what’s stored there.`,
        code(
          'def above(i):\n    return (i - 1) // 2\n\ndef left(i):\n    return 2 * i + 1\n\ndef right(i):\n    return 2 * i + 2',
        ),
      ),
    ],
  ),
  2928: lesson(
    [
      page(
        'Somebody new',
        `Where does a newcomer go? There’s only one place where it doesn’t leave a gap: at the very end of the list. So that’s where it sits down, no matter how urgent it is.

Now one thing may be wrong, and only one. The newcomer might be more urgent than the one above it. Everybody else is fine.`,
        shape(tree('(10 (20 (35 50 8+) 30) (15 40 25))', '8:new')),
      ),
      page(
        'Nobody else gets upset',
        `Say they change places. The newcomer is above now, and the old one below. Could that be wrong for the *other* child? No. It was less urgent than the old one, so it’s less urgent than the newcomer for sure.

That’s why it’s so cheap. You only need to look up, never to the side.`,
        compare(
          'Before=8 is more urgent than 35.',
          'After=8 is above both of them now. 50 had nothing to fear from 35, so it has nothing to fear from 8.',
          shape(tree('(20 (35! 50 8+) 30)')),
          shape(tree('(20 (8+ 50 35) 30)')),
        ),
      ),
    ],
    [
      page(
        'Up, up, up',
        `Compare with the one above. More urgent? Change places. Compare again. As soon as somebody above is more urgent, or nobody’s left above, it’s over.`,
        walk(
          '8 sits down=At the end, below 35.|8 against 35=Smaller, so they change places.|8 against 20=Smaller again.|8 against 10=And again. Now 8 is at the top.',
          (i) =>
            shape(
              tree(
                [
                  '(10 (20 (35 50 8+) 30) (15 40 25))',
                  '(10 (20 (8+ 50 35) 30) (15 40 25))',
                  '(10 (8+ (20 50 35) 30) (15 40 25))',
                  '(8+ (10 (20 50 35) 30) (15 40 25))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'How long can it take?',
        `At worst, all the way to the top. That’s as many steps as the tree has floors, and it’s as flat as can be. But most newcomers aren’t that urgent. Half of all places are on the lowest floor, so an average newcomer climbs only one or two steps.`,
        dial(
          'Waiting',
          '100|1000|*1000000|1000000000',
          (n) => `With {} waiting, a newcomer climbs **${Math.floor(log(n))}** steps at most.`,
          (n) =>
            columns(
              `At most:${Math.floor(log(n))}|On average:${1.6}`,
              '',
              'Steps, if they arrive in random order',
            ),
        ),
      ),
    ],
    [
      page(
        'The whole climb in one loop',
        `This is the whole thing. \`i\` is where the newcomer is right now. The loop stops when it’s at the top, or when the one above is smaller.

In Python, you don’t have to write it yourself. The module \`heapq\` does it with \`heappush\`, and it works on an ordinary list.`,
        code(
          'i = len(heap) - 1\nwhile i > 0:\n    up = (i - 1) // 2\n    if heap[up] <= heap[i]:\n        break\n    heap[up], heap[i] = heap[i], heap[up]\n    i = up',
          [5],
        ),
      ),
    ],
  ),
  2929: lesson(
    [
      page(
        'The top one leaves',
        `The most urgent person is served and goes. Now there’s a hole at the top. You could let somebody from below move up, and then somebody into *that* hole, and so on. But at the end, the hole would be somewhere in the lowest row, and a gap is the one thing we can’t have.

So do something that looks wrong at first. Take the *very last one* and put it right at the top.`,
        shape(tree('(served! (12 (20 41 _) 14) (8 9 30))', '41:the_last_one')),
      ),
    ],
    [
      page(
        'Too high, so sink',
        `The last one was at the bottom for a reason. It’s not urgent at all, and now it’s the boss. So compare it with the two below. Is one of them more urgent? Then change places with it, and look again.

But with which one, if both are? Always with the *more urgent* of the two. Otherwise, you’d put somebody above a brother or sister who needs it more.`,
        walk(
          '41 at the top=Below are 12 and 8. Both are more urgent. 8 is the smaller one.|8 moves up=41 takes its place. Below it are now 9 and 30.|9 moves up=And nobody’s below 41 anymore. Done.',
          (i) =>
            shape(
              tree(
                [
                  '(41! (12 20 14) (8* 9 30))',
                  '(8= (12 20 14) (41! 9* 30))',
                  '(8= (12 20 14) (9= 41 30))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'What if you take the wrong one?',
        `Try it. 41 is at the top, and below are 12 and 8. Both are more urgent than 41, so either of them could move up. But only one of the two leaves everything in order.`,
        choose(
          '8 moves up|12 moves up',
          [
            'If {}, everybody below 8 is less urgent. This side of the tree is settled.',
            'If {}, 12 is now above 8. But 8 is more urgent, and it would have to wait for no reason!',
          ],
          (i) => shape(tree(['(8= (12 20 14) (41 9 30))', '(12* (41 20 14) (8! 9 30))'][i])),
        ),
      ),
    ],
    [
      page(
        'Two looks on each floor',
        `When you climb, you compare once on each floor. When you sink, it’s twice: first the two children with each other, and then the better one with yourself. And since you came from the bottom, you’ll probably sink nearly all the way back.

So taking somebody out costs a bit more than letting somebody in. It’s still about 40 looks for a million people.`,
        columns(
          'Let in, at most:19|Take out, at most:38',
          '',
          'Comparisons with a million people waiting',
        ),
      ),
      page(
        'Empty it, and you’ve sorted',
        `Take out the top one. Then the next one. And the next, until nobody’s left. What do you get? Everybody in order of urgency!

If you put each one into the place that’s just become free at the end, you don’t even need a second list. That’s [[heapsort]], from 1964. It’s the reason why heaps were invented.`,
        story(
          'A heap=The smallest is at the top.|Take it out=It goes to the free place at the end.|The rest shrinks=The last one sinks, and the heap is one smaller.|And again=At the end, all are in order, with the smallest in the last place.',
        ),
      ),
    ],
  ),
  2930: lesson(
    [
      page(
        'Monday morning',
        `The office was closed all weekend. Now there’s a pile of a thousand things, and they all have to go into a heap. You could let them in one by one, and each of them would climb.

But half of all places are on the *lowest* floor. So half of them start at the bottom and may have to climb the whole way up. Isn’t there a better way?`,
        shape(
          tree('(40 (35 (30 15* 12*) (25 10* 8*)) (28 (20 7* 5*) (18 4* 3*)))'),
          'Eight of fifteen have the longest way up',
        ),
      ),
    ],
    [
      page(
        'Turn it around',
        `Put everything down as it is, and don’t climb. *Sink* instead. Begin with the last one who has anybody below, and go backward to the top.

The lowest floor has nothing to do, because nobody’s below. The floor above sinks by one step at most. Only the one at the top might have to go all the way, and there’s just one of those.`,
        walk(
          'Lowest floor=Half of them. They can’t sink, so they’re done already.|One higher=A quarter of them, and each sinks by one step at most.|Two higher=An eighth, with two steps at most.|The top=Only one, with three steps.',
          (i) =>
            shape(
              tree(
                [
                  '(40 (35 (30 15= 12=) (25 10= 8=)) (28 (20 7= 5=) (18 4= 3=)))',
                  '(40 (35 (12= 15 30) (8= 10 25)) (28 (5= 7 20) (3= 4 18)))',
                  '(40 (8= (12 15 30) (10 35 25)) (3= (5 7 20) (4 28 18)))',
                  '(3= (8 (12 15 30) (10 35 25)) (4 (5 7 20) (18 28 40)))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'Add it up',
        `Many with a short way and few with a long one. It’s like a pyramid standing on its *good* side. The sum is never more than one step for each thing, however large the pile is.`,
        dial(
          'Things',
          '15|1023|*1048575',
          (n) => {
            const h = Math.round(log(n + 1))
            return `With {} things: up to **${(n - h).toLocaleString('en-US')}** steps if they sink, and up to **${((h - 2) * (n + 1) + 2).toLocaleString('en-US')}** if they climb.`
          },
          (n) => {
            const h = Math.round(log(n + 1))
            return columns(`Sink:${n - h}|Climb:${(h - 2) * (n + 1) + 2}`, '', 'Steps at worst')
          },
        ),
      ),
    ],
    [
      page(
        'A lot of short ways',
        `Here are the two ways on one card. The number of things on each floor is the same. What’s different is whether the *crowd* has the long way or the short one.

It’s a good question to ask about any plan: who has the most to do, and how many of them are there?`,
        table(
          'Floor|How many|Climb|Sink\ntop|1|0|3 steps!!\n2nd|2|1|2\n3rd|4|2|1\nlowest|8|3 steps!!|0',
        ),
      ),
      page(
        'In Python, it’s one word',
        `\`heapify(pile)\` does exactly this, inside the list that you already have. You don’t need a second one, and it takes about as long as reading the list twice.

So if you have everything at once, don’t push one after the other. Put the pile down and let it settle.`,
        compare(
          'One by one=Push a million times. At worst, 18 million steps.',
          'All at once=heapify, one call. Never more than a million steps.',
          code('heap = []\nfor thing in pile:\n    heappush(heap, thing)'),
          code('heapify(pile)'),
        ),
      ),
    ],
  ),
  2931: lesson(
    [
      page(
        'Suddenly in a hurry',
        `Ben had 50 minutes. Then the phone rings, and now it’s only five. The note is somewhere in the heap. Now what?

If you know *where* it is, that’s easy. Cross out the 50, write a 5, and let it climb. But a heap is no help if you’re looking for somebody. It only knows who’s at the top.`,
        shape(tree('(Ada/30 (Cleo/40 Eva/70 Dan/60) (Fay/45 Gus/90 Ben/50*))')),
      ),
    ],
    [
      page(
        'Write down where everybody is',
        `Keep a dictionary next to the heap: each name, and the place where it is. You look up Ben, and go there directly.

But be careful: each time two change places, both entries have to be changed as well. It works, and it’s quick. It’s also the part where most people make a mistake.`,
        flip(
          'Before=Ben is in place 6, and the dictionary says so.',
          'After=Ben is in place 2, and Fay is in place 6. Two entries were changed.',
          shape([
            row('Ada Cleo Fay! Eva Dan Gus Ben*'),
            row('Ada:0 Ben:6* Cleo:1 Fay:2', '', { name: 'dictionary', from: false }),
          ]),
          shape([
            row('Ada Cleo Ben* Eva Dan Gus Fay!'),
            row('Ada:0 Ben:2* Cleo:1 Fay:6*', '', { name: 'dictionary', from: false }),
          ]),
        ),
      ),
      page(
        'Or simply don’t look for it',
        `There’s a lazier way, and you’ve met it twice by now. Leave the old note where it is. Write a *new* one with the new time, and throw it in.

One day, the old note will turn up at the top. Then you see: this one’s been served already. So you throw it away.`,
        walk(
          'Two notes=Ben is in the heap twice, with 5 and with 50.|5 is at the top=Ben’s turn. Remember the name.|Later=The old note comes up. Ben’s been served, so throw it away.',
          (i) =>
            shape([
              tree(
                [
                  '(Ben_/5+ (Cleo/40 Dan/60) (Ada/30 Ben/50-))',
                  '(Ada/30 (Cleo/40 Dan/60) Ben/50-)',
                  '(Ben/50! Dan/60)',
                ][i],
              ),
              row(['_ _ _', 'Ben= _ _', 'Ben= Ada= Cleo='][i], '', {
                name: 'served',
                from: false,
                wide: 50,
              }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Which one is better?',
        `The lazy way needs more room, because of all the outdated notes. But it’s a handful of lines, and hardly anything can go wrong. That’s why nearly everybody uses it, in route planners, for example.

Only if somebody changes their mind *very* often, the dictionary is worth it.`,
        table(
          '|With a dictionary|Lazy\nNotes in the heap|one for each|one for each change!!\nCode|difficult!!|easy\nEverybody’s in|once|maybe more',
        ),
      ),
      page(
        'Ties',
        `What if two people have exactly the same number of minutes? A heap doesn’t promise anything. Maybe the one who came later is served first, and that’s how you get complaints.

Put a second number on each note: who came first. Then compare the minutes, and if they’re equal, compare that. In Python, it’s simply a pair.`,
        code(
          'number = 0\ndef join(minutes, name):\n    global number\n    number += 1\n    heappush(heap, (minutes, number, name))',
          [4],
        ),
      ),
    ],
  ),
  2932: lesson(
    [
      page(
        'What’s normal?',
        `How much are the lost things worth? Nine umbrellas for about ten euros and one violin for 20,000: on average, that’s 2,009 euros. That doesn’t describe the umbrellas *or* the violin.

The [[median]] is fairer. It’s the value in the middle: half are below it, and half above. Here, it’s 10 euros.`,
        compare(
          'The average=One violin pulls it up to 2,009.',
          'The middle=The violin is just one of the larger ones.',
          columns('umbrella:10|umbrella:10|umbrella:10|violin:20000'),
          shape(row('8 9 10* 11 20000', '2:middle', { from: false })),
        ),
      ),
      page(
        'The middle keeps moving',
        `If you have all the values, sort them and look in the middle. Easy. But here, new things arrive all day long, and Odile wants to know the middle *after each of them*.

Sorting a million values again for every umbrella? No. Think about what you need: not the whole order, only the two or three in the middle.`,
        talk(
          'Odile: What’s the middle?|Bram: 30.|Odile: And now that the phone’s here?|Bram: Give me a second. I have to sort everything.|Odile: And now?',
        ),
      ),
    ],
    [
      page(
        'Two heaps, back to back',
        `Split everything into two halves. The smaller ones go to the left, the larger ones to the right. From the left half, you only need to know the *largest*. From the right half, only the *smallest*.

And who’s good at knowing just one end? Exactly.`,
        walk(
          'Two halves=10, 20 and 30 on the left. 50, 80 and 90 on the right. The middle’s between 30 and 50.|60 arrives=Larger than 30, so it goes to the right.|Too many=Four against three is fine. But if the next one’s large, too, the 50 has to move over.',
          (i) =>
            shape([
              row(['10 20 30*', '10 20 30*', '10 20 30 50*'][i], '', {
                name: 'the smaller half, a heap with the largest at the top',
                from: false,
              }),
              row(['50* 80 90', '50* 60+ 80 90', '60* 70+ 80 90'][i], '', {
                name: 'the larger half, a heap with the smallest at the top',
                from: false,
              }),
            ]),
        ),
      ),
      page(
        'Keep them equal',
        `That’s the only thing you have to take care of. If one side gets two more than the other, its top one moves over. One step out, one step in, and the middle’s at the top again.`,
        choose(
          '3 and 3|4 and 3|5 and 3',
          [
            'With {}, the middle is between the two at the top.',
            'With {}, it’s the one at the top of the larger half.',
            'With {}, something’s wrong. Move one over first.',
          ],
          (i) =>
            columns(
              ['Left:3|Right:3', 'Left:4|Right:3', 'Left:5|Right:3'][i],
              '',
              'How many are on each side',
            ),
        ),
      ),
    ],
    [
      page(
        'The slowest one in a hundred',
        `The same trick works in other places than the middle. Companies like to ask: “How long do our *slowest* one percent of visitors have to wait?” Keep 99 out of a hundred on the left, and one on the right. The smallest on the right is your answer.

And if there are billions of values, you don’t keep them all. That’s what unit 14 is about.`,
        lengths(
          'The middle:120|9 of 10 are faster:340|99 of 100 are faster:2100',
          'ms',
          'The same website, asked three ways',
        ),
      ),
    ],
  ),
  2933: lesson(
    [
      page(
        'Ten out of a million',
        `It’s the end of the year, and the newspaper wants to know: what were the *ten* most valuable things that were lost? There are a million in the book.

You could sort them all. That’s 20 million comparisons, and then you throw 999,990 away. It’s like cleaning the whole house because you’re looking for your glasses.`,
        columns('Sort everything:20|A heap of ten:1', 'M', 'Comparisons, in millions, roughly'),
      ),
      page(
        'A club with ten seats',
        `Keep a list of the best ten so far. When somebody new comes, there’s just one question: are they better than the *worst* of the ten? If not, go away. If so, the worst one has to leave.

So you need to know the smallest of the ten, quickly, again and again. And that’s… a heap. With the smallest at the top, although you’re looking for the largest!`,
        shape([
          tree('(480* (900 950 1200) (610 720 2400))', '480:the_next_one_to_go'),
          row('75- 120- 33- 510+', '', { name: 'at the door', from: false }),
        ]),
      ),
    ],
    [
      page(
        'It gets harder and harder',
        `At the beginning, everybody gets in. But after a while, the ten are so good that hardly anybody can beat them. Most are turned away after a single look.

How many get in? The hundredth has a chance of 10 in 100, the thousandth of 10 in 1,000. Add that up, and it’s astonishingly few.`,
        dial(
          'Seen',
          '100|10000|*1000000|100000000',
          (n) =>
            `Out of {} things, only about **${Math.round(10 * (Math.log(n) + 0.5772 - 2.929) + 10)}** ever get into the best ten, if they come in random order.`,
          (n) =>
            columns(`Got in:${Math.round(10 * (Math.log(n) + 0.5772 - 2.929) + 10)}|Left at the end:10`),
        ),
      ),
      page(
        'Several lists at once',
        `Here’s another puzzle that interviewers love. Five offices, and each sends you a *sorted* list. Make one sorted list out of them.

Put only the *first* one of each list into a heap. Take out the smallest, and bring in the next one from the same list. There are never more than five in the heap, even if the lists are endless.`,
        walk(
          'The first of each=3, 5 and 1 are in the heap. 1 is the smallest.|Take 1=It came from the third list. So its next one comes in: 6.|Take 3=From the first list. Its next one is 8.',
          (i) =>
            shape(
              [
                row(['3* 8 20', '3* 8 20', '3- 8* 20'][i], '', { name: 'harbor', from: false }),
                row(['5* 7 9', '5* 7 9', '5* 7 9'][i], '', { name: 'museum', from: false }),
                row(['1* 6 30', '1- 6* 30', '1- 6* 30'][i], '', { name: 'zoo', from: false }),
              ],
              'Yellow ones are in the heap',
            ),
        ),
      ),
    ],
    [
      page(
        'The card for your wall',
        `Whenever you read “the most”, “the next”, “the closest”, or “the best five”, think of a heap. It’s the answer when you need one end again and again, and the rest doesn’t matter.

Next, something completely different: words. They have an order as well, but one that you can use letter by letter.`,
        cheat(
          'Heaps',
          'Look at the top: 1 step|Let somebody in: climb, as many steps as floors|Take the top: the last one sinks|A whole pile: sink from the middle backward|The best ten: a heap with the worst at the top|The middle: two heaps, back to back|Find somebody: don’t',
        ),
      ),
    ],
  ),
}
