import {
  balance,
  boxes,
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  formula,
  lesson,
  lines,
  links,
  loop,
  note,
  page,
  parts,
  race,
  steps,
  table,
  versus,
  waffle,
  walk,
  type Told,
} from '../../read/model.ts'
import { draftOf, flowOf } from '../made.ts'

const crossing =
    'let fog = 3\nlet left = 4\nwhile left > 0 {\n  if left > 2 {\n    flash(fog)\n  } else {\n    flash(1)\n  }\n  left = left - 1\n}',
  either = 'let fog = 7\nlet light = 1\nif fog > 5 {\n  light = 9\n}\nflash(light)'

export default {
  1763: lesson(
    [
      page(
        'Can I throw this away?',
        `You’re cleaning up your desk and find a note with a phone number. Will you need it again? If so, it stays. If you’ll never call there anymore, or if you’ll get a new number before the next call, it can go.

A compiler asks itself that for every value, after every line. If nobody is going to read it, the space is free for something else, and the line that made it was superfluous. A value that’s still needed is called [[live|liveness]].`,
        table(
          'After the line,Who’s still needed?/fog = 3,fog/gap = 2,fog and gap/light = fog + gap,light and gap/flash(light),gap/dark(gap),nobody',
        ),
      ),
      page(
        'Two rules, and you walk backward',
        `The future lies further down in the program. So start at the end, where nobody needs anything anymore, and go up line by line.`,
        walk(
          'dark(gap)=It reads gap. So above this line, gap is needed.|flash(light)=It reads light. Now both are on the list.|light gets fog + gap=It writes light. Above this line, nobody needs the old one, so it goes off the list. fog comes on.|gap gets 2=It writes gap, so gap goes off. Only fog is left.|fog gets 3=And fog goes off, too. The list is empty, just as it should be at the start.',
          (i) => code('fog = 3\ngap = 2\nlight = fog + gap\nflash(light)\ndark(gap)', [4 - i]),
        ),
      ),
    ],
    [
      page(
        'What if the road splits?',
        `At a fork, we don’t know which way the program will take. So a value is needed if it’s needed on *at least one* of the roads. You don’t throw the umbrella away just because it might stay dry.

In this program, fog is only read in B3. Yet it has to survive all the way from B0, through every round of the loop. Even while we’re in B4, where nobody asks for it: there might be another round.`,
        flowOf(crossing, '', 'B0 B1 B2 B3 B4 B5', 'fog is needed in all the yellow blocks.'),
      ),
      page(
        'Who asks for this list?',
        `It isn’t only good for cleaning up. Several desks further down are waiting for it, and so is your editor.`,
        parts(
          'grid',
          'Clean up=A line whose value nobody reads can be deleted, if it does nothing else.|Hand out cups=Two values that are never needed at the same time can share a cup.|Save less=Before a call, only those cups have to be saved that are still needed afterward.|Warn you=“This value is never used.” In your editor, such names turn gray.',
        ),
      ),
    ],
    [
      page(
        'Gray names in your editor',
        `You’ve probably seen it: you write a line, and the name in it is pale. Hover over it, and it says that the value is never read. This little service is exactly the analysis that you’ve just done by hand.

Take it seriously. A gray name is often not superfluous but *forgotten*. You wanted to use it, and then typed another one. Go was so strict about it from the start that a program with an unused variable doesn’t even compile.`,
        compare(
          'Forgotten=total is calculated with care, and then the wrong name is returned.',
          'Used=Now somebody reads it, and the gray is gone.',
          code('const total = price + shipping\nreturn price', [0]),
          code('const total = price + shipping\nreturn total', [1]),
        ),
      ),
    ],
  ),
  1764: lesson(
    [
      page(
        'Who wrote this?',
        `The lamp is much too bright tonight. You find the line \`flash(light)\` and want to know who set light to 9. So you scroll up and look for every line that starts with \`light =\`. One of them comes later, so it’s out. Another one is always overwritten. Two are left.

You’ve just searched for the definitions that *reach* a line. The compiler does the same for all names at once, and it’s never too lazy to look into the else.`,
        flowOf(either, '', 'B0 B1', 'Two blocks have written a light that can arrive in B2.'),
      ),
      page(
        'A new value covers the old one',
        `Walk with a value through the program, from the line that writes it. It gets as far as the next line that writes the same name.`,
        walk(
          'Written=light = 1 stands on the list from here on.|At the fork=It goes along both roads. We don’t know which one will be taken.|Overwritten=On this road, there’s a new light. The old one goes no further.|They meet=Both can arrive. On the list, there are two of them now.',
          (i) => flowOf(either, '', ['B0', 'B1 B2', 'B1', 'B2'][i]),
        ),
      ),
    ],
    [
      page(
        'Forward instead of backward',
        `The last lesson was about the future: will somebody read this? Now it’s about the past: who could have written it? So this time, we walk with the arrows, from the top to the bottom.

The rest is the same. At each block, something falls off the list and something new comes on. Where roads meet, the lists are joined. If you’ve understood one of these questions, you’ve understood all of them. Gary Kildall noticed that in 1973 and put them all into one scheme.`,
        table(
          'Question,Direction,Where roads meet/Is it still needed?,backward,on some road/Who may have written it?,forward,on some road/Has it been calculated?,forward,on every road!!',
        ),
      ),
      page(
        'If only one is left',
        `The shorter the list, the more the compiler can do with it. There are three cases, and the third one is bad news.`,
        choose(
          'one line|several lines|no line at all',
          [
            'If {} can arrive, and it says light = 9, then light *is* 9. We can put the number right there.',
            'If {} can arrive, it depends on the road. The compiler has to look at run time.',
            'If {} can arrive, then somebody reads a value that nobody has written. That’s a bug, for sure.',
          ],
          (i) =>
            code(
              [
                'light = 9\n…\nflash(light)      →  flash(9)',
                'light = 1  or  light = 9\n…\nflash(light)      →  stays as it is',
                'int light;\nprintf("%d", light);   →  a warning',
              ][i],
              [[0], [0], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Java won’t let you',
        `In C, you can read a variable that nobody has set. You get whatever was lying around in that place, today this and tomorrow that. Such bugs are nasty, because the program often works for months.

The makers of Java turned the analysis into a *law*. A variable must have been set on every road before you read it. Otherwise, your program isn’t even a Java program. So what used to be a clever trick of some compilers has become a part of the language that everyone can count on.`,
        code(
          'int light;\nif (fog > 5) {\n  light = 9;\n}\nshow(light);   // might not have been set',
          [0, 4],
          'If there’s no fog, nobody has set it. Java refuses.',
        ),
      ),
    ],
  ),
  1765: lesson(
    [
      page(
        'A rumor goes around',
        `“The ferry isn’t running tomorrow.” One person knows it and tells the neighbors, and they tell theirs. After a while, everybody knows. How can you tell that it’s over? When a whole round goes by and nobody hears anything new.

That’s how a compiler deals with loops. In a loop, block A needs the answer of block B, and B needs the one of A. Who should begin? Anybody. You start with an empty list and ask around until it’s calm.`,
        loop('Take a block|Ask the next ones|Has the list grown?|Then tell those above'),
      ),
      page(
        'Does it ever stop?',
        `If the lists could grow and shrink, it might go on forever. But they only ever grow, and at some point, they’re full.`,
        dial(
          'Number of blocks',
          '3|*7|20|100',
          (n) =>
            `With {} blocks and 5 names, there are ${n * 5} places on all lists together. Each change fills at least one of them, and nothing is ever taken off. So after **${n * 5} changes** at the latest, it’s over.`,
        ),
      ),
    ],
    [
      page(
        'The point where nothing moves',
        `This state has a name: a [[fixpoint|fixed point]]. If you put it in, the same thing comes out again. You know it from a calculator, by the way. Type in any number and keep pressing the cosine button. After a while, the display stands still.

It doesn’t matter in which order you ask. The end result is always the same. That’s a small miracle, and a big relief: the order is only about speed, and you can’t break anything with it.`,
        lines(
          'The display:0.54 0.86 0.65 0.79 0.70 0.76 0.72 0.75 0.73 0.74 0.74 0.74',
          'how often you’ve pressed the button',
          'number',
        ),
      ),
      page(
        'Ask in the right order',
        `If the news comes from below, start below. If it comes from above, start above. Here’s how much that saves on the same map.`,
        race(
          'Top to bottom:35|Bottom to top:21|A clever human:8',
          'visits',
          'For the map in the simulator, with the same result each time',
        ),
      ),
    ],
    [
      page(
        'A list of those who should be asked again',
        `Going around in full rounds is a waste, since most blocks have nothing new to say. So real compilers keep a to-do list. If a block’s answer changes, those who depend on it go on the list. If the list is empty, we’re done.

You’ve been doing the same thing in the simulator, when you looked for the block where something could still happen. And there’s more: spreadsheets work like that. Change a cell, and only those cells are recalculated that depend on it.`,
        steps(
          'Put all blocks on the list|Take one off and ask it|Has it changed? Put its neighbors on the list|Go on until the list is empty',
        ),
      ),
    ],
  ),
  1766: lesson(
    [
      page(
        'Is there milk at home?',
        `You’re on your way home, and one of two people has been shopping today. Did they bring milk? If *both* always bring some, you don’t have to stop. If only one of them does, you’d better buy some, or your coffee will be black.

That’s the situation of a block that needs \`fog * 2\`, if two roads lead there. The result can only be used again if it has been calculated on *every* road. And it must still be fresh.`,
        flowOf(
          'let fog = 7\nlet a = 0\nif fog > 5 {\n  a = fog * 2\n} else {\n  a = fog * 2 + 1\n}\nflash(fog * 2)',
          '',
          'B1 B2 B3',
          'Both roads bring it along. B3 could save the work.',
        ),
      ),
      page(
        'What makes it stale?',
        `As soon as one of its parts gets a new value, the result is worth nothing anymore. Try three different lines in the middle.`,
        choose(
          'fog = 5|gap = 5|light = 5',
          [
            'After {}, fog * 2 is out of date. It was made with the old fog.',
            'After {}, it’s still fine. gap has nothing to do with it.',
            'After {}, it’s still fine. light isn’t a part of it.',
          ],
          (i) =>
            code(
              [
                't = fog * 2\nfog = 5\nflash(fog * 2)     calculate it again',
                't = fog * 2\ngap = 5\nflash(fog * 2)     t is still right',
                't = fog * 2\nlight = 5\nflash(fog * 2)     t is still right',
              ][i],
              [1],
            ),
        ),
      ),
    ],
    [
      page(
        'Some or every?',
        `For each question, you have to decide which mistake would be worse. If you throw away a value that somebody still needs, the program is broken. So one road is enough to keep it: *some*. If you reuse a value that isn’t there, the program is broken as well. So one road without it is enough to say no: *every*.

It’s always the same idea. Think about which error would hurt, and stay away from it. The worst that can happen then is that we do a bit of unnecessary work.`,
        versus(
          'Some road is enough: Is it still needed?; Who may have written it?; Could it be zero?',
          'It takes every road: Has it been calculated?; Has it been set?; Is it always the same?',
        ),
      ),
      page(
        'Start with yes, or start with no?',
        `If the lists are joined, you begin with empty ones. But for “on every road”, something else is needed, or loops go wrong.`,
        flip(
          'Start with no=Everybody says “I’ve got nothing”. In a loop, the answer from the last round is no as well, and so it stays no forever. That’s too careful.',
          'Start with yes=Everybody says “I’ve got it all”, and then things are crossed out until it’s calm. What’s left has survived everything.',
          boxes(
            'B0: t = fog * 2; says yes|B1: fog * 2; says no|B2: …; says no',
            'B0>B1|B1>B2|B2>B1',
            'B1 B2',
          ),
          boxes(
            'B0: t = fog * 2; says yes|B1: fog * 2; says yes|B2: …; says yes',
            'B0>B1|B1>B2|B2>B1',
            'B0 B1 B2',
          ),
        ),
      ),
    ],
    [
      page(
        'You can help it along',
        `If the result is there on one road only, a clever compiler goes a step further. It adds the calculation to the *other* road. It isn’t more work there, since it would’ve been done later anyway. And from then on, it’s there on every road.

That trick is called partial redundancy elimination, and it’s been known since 1979. It’s like calling the second person: “Could you bring milk, too?” Then you can drive straight home.`,
        compare(
          'Only one road has it=Whoever comes from B1 does it twice.',
          'Help the other one=Now each road does it exactly once.',
          boxes('B1: t = fog * 2|B2: …|B3: fog * 2', 'B1>B3|B2>B3', 'B3'),
          boxes('B1: t = fog * 2|B2: t = fog * 2|B3: t', 'B1>B3|B2>B3', 'B2'),
        ),
      ),
    ],
  ),
  1767: lesson(
    [
      page(
        'Is this bill plausible?',
        `Somebody shows you a bill: 27 × 14 = −378. You don’t need a calculator for that. Positive times positive can’t be negative. You’ve calculated with *signs* instead of numbers, and it was enough to find the mistake.

Compilers love that. They can’t try out all numbers, there are too many. But there are only three signs. If you calculate with those, you’ve covered all numbers in one go. That’s called [[abstract interpretation]].`,
        table(
          '×,negative,zero,positive/negative,positive,zero,negative/zero,zero,zero,zero/positive,negative,zero,positive',
        ),
      ),
      page(
        'Sometimes, the honest answer is “maybe”',
        `With times, it always works out. With plus, it doesn’t. Try these four, and forget the numbers behind the signs.`,
        choose(
          '3 + 5|−3 + −5|3 + −5|−3 + 5',
          [
            'Take {}: positive plus positive is positive. Always.',
            'Take {}: negative plus negative is negative. Always.',
            'Take {}: it’s negative. But 5 + −3 would be positive, and we only know the signs. So: maybe.',
            'Take {}: it’s positive this time. But we only know the signs, so again: maybe.',
          ],
          (i) =>
            formula(
              ['+:3|and|+:5|→|+:8', '−:−3|and|−:−5|→|−:−8', '+:3|and|−:−5|→|?:−2', '−:−3|and|+:5|→|?:2'][
                i
              ],
            ),
        ),
      ),
    ],
    [
      page(
        'Never wrong, but sometimes vague',
        `\`fog - fog\` is always zero. Every child can see that. Our sign calculator says “could be anything”, since it doesn’t notice that both sides are the same fog. That’s a pity, but it isn’t dangerous.

This is the deal: it may be vague, but never wrong. If it says “not zero”, you can rely on it. An analysis with this property is called [[sound|soundness]]. You always have to ask what’s on the other side of the scale: whoever never misses anything will sometimes cry wolf.`,
        balance('Never misses a danger', 'Sometimes a false alarm', 0),
      ),
      page(
        'How finely do you want to look?',
        `Signs are only one way of squinting. You can keep more, and it costs more. Tap one to see what it’s good for.`,
        parts(
          'stack',
          'Signs=−, 0 or +. Quick to calculate, and enough to see whether you divide by zero.|From … to …=The smallest and the largest number. That shows whether a place in a list exists: 0 to 9 is fine for a list with ten.|Even or odd=Sounds like a game, but it helps with addresses, which often have to be divisible by 4 or 8.|Relations=“fog is always smaller than gap.” It’s expensive, and it finds things that all the others miss.',
        ),
      ),
    ],
    [
      page(
        'Why the airplane doesn’t crash',
        `Patrick and Radhia Cousot turned that idea into a theory in 1977. For many years, it was mostly something for mathematicians. Then came airplanes that are flown by computers.

In 2003, a program called Astrée checked the flight control software of the Airbus A340 this way: 132,000 lines of C. It proved that nothing in there ever divides by zero or gets too big, for any flight in the world. You couldn’t test that in a hundred years. Later, the A380 followed.`,
        table(
          'How you check,Flights that are covered/one test,one/a million tests,a million/calculating with “from … to …”,every possible one!!',
        ),
      ),
    ],
  ),
  1768: lesson(
    [
      page(
        'Your roommate and your fridge',
        `This morning, you put a yogurt into the fridge. In the evening, you’re looking forward to it. Is it still there? If the fridge is yours alone, sure. If somebody else has a key, you’d better look.

In a program, two names can lead to the same place in memory. That’s called [[aliasing]]. If one of them writes something, the other one sees it. And a compiler that doesn’t think of it relies on a yogurt that’s long gone.`,
        links('p|q|r', 'box A|box B', '0>0|1>0|2>1', 'Names|Places in memory', [0, 1]),
      ),
      page(
        'What it can’t do because of that',
        `Look at three harmless lines. The last one reads a box that was filled two lines earlier. May we skip looking into it again?`,
        flip(
          'If they’re different=The write to q changes nothing for p. So *p is still 1, and nobody has to look again.',
          'If they’re the same=The write to q was a write to p. Now *p is 2, and the shortcut would show a wrong number.',
          code('*p = 1\n*q = 2\nshow(*p)       →  show(1)', [2]),
          code('*p = 1\n*q = 2         p and q are the same!\nshow(*p)       →  2, not 1', [1, 2]),
        ),
      ),
    ],
    [
      page(
        'Why Fortran was faster than C',
        `For decades, people who calculated the weather swore by Fortran. The same formulas in C were often slower, and it wasn’t because of the machine code. In Fortran, two inputs of a function mustn’t share the same place if one of them is changed. The compiler can rely on that. In C, two pointers may always be the same, so it has to look into memory again and again.

Since 1999, you can write \`restrict\` in C. It means: “I promise that nobody else has a key.” If you break that promise, the result is your problem.`,
        code(
          'void add(int n, float *restrict to,\n         float *restrict from) {\n  for (int i = 0; i < n; i++)\n    to[i] += from[i];\n}',
          [0],
          'With this promise, the compiler may do several at once.',
        ),
      ),
      page(
        'How can it find out?',
        `It can’t follow every pointer exactly. But it does know a few good arguments, and they reach from “certainly not” to “no idea”.`,
        parts(
          'stack',
          'Both are new=Two lists that were made in two different lines can’t be the same one.|It never left home=If the address of a variable was never given away, nobody else can have it.|Different types=In C, an int pointer and a float pointer must not lead to the same place. The compiler believes that.|No idea=Then it says “maybe”, and looks into memory each time. That’s slow, and right.',
        ),
      ),
    ],
    [
      page(
        'You can see it, too',
        `It isn’t only a topic for compilers. A function gets a list, sorts it, and gives back the smallest. Very handy. A day later, somebody wonders why their list is suddenly in a different order. Two names, one list.

Modern languages have drawn a conclusion from it. In Rust, there’s a rule: either many may read, or a single one may write, never both at once. The compiler checks that. It was meant for safety. As a bonus, it knows nearly everywhere that nobody else has a key, and can go ahead with its shortcuts.`,
        table(
          'Who has the list?,Somebody reads,Somebody writes/one name,fine,fine/several names,fine,trouble!!',
        ),
      ),
    ],
  ),
  1769: lesson(
    [
      page(
        'A second pair of eyes',
        `Everything in this unit was meant to help the compiler. But the same questions help *you*. “This can never be true.” “Nobody reads this.” “This is out of the list.” A program that asks such questions without running your code is called a [[static analyzer]].

It isn’t smarter than you. It’s just never tired, and it looks at all the roads, including those that you’ve forgotten.`,
        note(
          'Your program',
          'Line 2: this value is never read|Line 5: this is always true|Line 9: nobody gets here|Line 12: this could be zero',
        ),
      ),
      page(
        'What each question finds',
        `You know all of these by now, and each one is good at something else. Tap one to see which kind of bug it finds.`,
        parts(
          'grid',
          'Still needed?=Finds values that were calculated and then forgotten.|Which arrives?=Finds variables that somebody reads before they’ve been set.|Signs=Finds a possible division by zero.|From … to …=Finds a look behind the end of a list.|Reachable?=Finds code behind a return, or a question with only one answer.|Two names?=Finds a file that was closed twice.',
        ),
      ),
    ],
    [
      page(
        'The boy who cried wolf',
        `What happens to a tool that reports 500 problems, if 450 of them aren’t real? On the first day, you read all of them. On the third day, you read none, and miss the 50 real ones.

So tools for everyday work make a different deal than those for airplanes. They prefer to miss something rather than annoy you. Both can be right. It depends on what a missed bug costs.`,
        waffle('Real:10|False alarm:90'),
      ),
      page(
        'Is there a perfect one?',
        `One that finds every bug and never cries wolf? Try to imagine it, and follow the thought to its end.`,
        walk(
          'Imagine it exists=It’s called Oracle, and it can tell for each program whether it ever stops.|Build a trick=We write a program that asks Oracle about itself, and then does the opposite.|Ask it=If Oracle says “it stops”, it runs forever. If it says “it runs forever”, it stops.|So=Whatever Oracle says is wrong. There can’t be such a thing.',
          (i) =>
            code(
              'trick():\n  if oracle(trick) says “it stops”\n    run forever\n  else\n    stop',
              [[], [0, 1, 2, 3, 4], [1, 2], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Knowing that you can’t know everything',
        `Alan Turing proved that in 1936, before there were any computers. In 1953, Henry Rice extended it: there’s no program that always answers correctly for *any* interesting question about what programs do.

That sounds like bad news. But you’ve seen what people make of it. You just have to allow a third answer besides yes and no: maybe. And with a well-placed maybe, a compiler gets surprisingly far. In the next unit, we’ll finally use all that knowledge to save work.`,
        cheat(
          'What do we know here?',
          'Still needed?: Backward, some road|Who wrote it?: Forward, some road|Calculated already?: Forward, every road|Fixed point: Ask until nothing changes|Signs: Few values stand for all|Two names: One may write, the other sees it|Not sure?: Say maybe, never a lie',
        ),
      ),
    ],
  ),
} as Record<number, Told>
