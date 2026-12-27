import {
  boxes,
  cheat,
  choose,
  code,
  columns,
  compare,
  flip,
  lesson,
  loop,
  page,
  parts,
  steps,
  story,
  table,
  twig,
  versus,
  waffle,
  walk,
  type Told,
} from '../../read/model.ts'
import { draftOf, flowOf, pileOf, tree, wordsOf } from '../made.ts'

const count = 'let left = 3\nwhile left > 0 {\n  flash(left)\n  left = left - 1\n}\ndark(1)',
  either = 'let fog = 7\nif fog > 5 {\n  flash(9)\n} else {\n  flash(1)\n}\ndark(2)'

export default {
  1755: lesson(
    [
      page(
        'Between two worlds',
        `The tree is close to what you wrote. The machine wants something very different: short commands, one after the other. The distance is too big for one step. So the compiler writes a draft in between, the [[intermediate representation]].

You’ve met it in the first unit. Now we’ll take it apart. It’s the form in which a compiler does its best thinking, because it’s so plain. No brackets, no order of operations, nothing nested. Just one small thing after another.`,
        steps('Your text|Words|Tree|The draft|Machine code'),
      ),
      page(
        'How a tree turns into lines',
        `Take \`(fog + gap) * 2\`. A line may only have a single sign on its right side, so the result of the plus needs a name. The compiler makes one up.`,
        walk(
          'The left child=The plus comes first, because the star needs its result. It’s called t1.|The right child=2 is a leaf. There’s nothing to do.|The top=Now both are there: t1 and 2. The star gets its own line, and its result is t2.',
          (i) =>
            tree(
              '(fog + gap) * 2',
              ['+', '2', '*'][i],
              ['t1 = fog + gap', 't1 = fog + gap', 't1 = fog + gap, t2 = t1 * 2'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Three names, and never more',
        `Count them: a result, a left side, a right side. That’s why it’s called [[three-address code]]. If you’ve ever done a long calculation on paper, you know the method. You write “5 × 12 = 60” in one line, and with the 60, you go on in the next.

The names t1, t2 and so on are only for the compiler. You’ll never see them. There can be as many as it likes, hundreds even. That the machine has just four cups is somebody else’s problem, much later.`,
        draftOf(
          'let fog = 3\nlet gap = 2\nlet cost = (fog + gap) * (fog - 1)\nflash(cost)',
          '',
          [3, 4, 5],
          'One line for each sign',
        ),
      ),
      page(
        'The same draft for everybody',
        `Two people write the same calculation in very different ways. Look at what’s left of the difference in the draft.`,
        flip(
          'In one go=One long line, with brackets inside brackets.',
          'Bit by bit=Three short lines with names that explain what’s going on.',
          draftOf('let fog = 3\nlet cost = (fog + 2) * 4\nflash(cost)', '', [2, 3]),
          draftOf('let fog = 3\nlet part = fog + 2\nlet cost = part * 4\nflash(cost)', '', [2, 3]),
        ),
      ),
    ],
    [
      page(
        'So write it the way it’s easy to read',
        `The two drafts are nearly identical. A helpful name for a part of a calculation costs you nothing at run time: the compiler would’ve made one up anyway.

It’s good to know that when somebody says “put it all in one line, that’s faster”. With a compiler in between, it usually isn’t. The short lines are easier to read, easier to check, and in the end, the machine gets the same words.`,
        compare(
          'One long line=Hard to read. The compiler takes it apart.',
          'Three short ones=Easy to read. The compiler has nothing left to take apart.',
          code('flash((fog + gap) * (turns - 1))'),
          code('let width = fog + gap\nlet rounds = turns - 1\nflash(width * rounds)'),
        ),
      ),
    ],
  ),
  1756: lesson(
    [
      page(
        'The machine doesn’t know brackets',
        `For a processor, a program is a long row of commands. It does one, then the next, then the next. There’s only one way to change that: a *jump*. “Go on over there.” And with a condition: “Go on over there, but only if this is zero.”

There’s nothing else. Every \`if\`, every loop, every \`break\` you’ve ever written has become a jump. At this desk, that happens.`,
        code(
          'left = 3\nt1 = left > 0\nunless t1 jump to line 7\nflash(left)\nleft = left - 1\njump to line 2\ndark(1)',
          [2, 5],
          'Two jumps, and it’s a loop.',
        ),
      ),
      page(
        'The recipe for “if … else”',
        `It’s always the same four pieces, in the same order. Walk through them, and see where each jump goes and why.`,
        walk(
          'The question=The condition is calculated like any other value.|Jump away=If it’s false, we skip the first part and go to the else.|First part=It was true. This is done …|Jump over=… and then we have to get past the else. People often forget this one.|Second part=The other way gets here. After that, both are together again.',
          (i) =>
            code(
              '   t1 = fog > 5\n   unless t1 jump to A\n   flash(9)\n   jump to B\nA: flash(1)\nB: dark(2)',
              [i],
            ),
        ),
      ),
    ],
    [
      page(
        'And a loop?',
        `It’s an if with a way back. Ask, leave if it’s false, do the work, jump back to the question. The arrow that points upwards is the whole secret.

If you had to do it by hand, you’d find a trick after a while. Put the question at the *end*: do the work, and jump back up if there’s more to do. That saves one jump in each round. Real compilers do exactly that, with one additional question before the first round.`,
        compare(
          'Question first=Each round has two jumps: one that’s mostly not taken, and one back.',
          'Question last=Each round has one jump. With a million rounds, that’s a million fewer.',
          code(
            'A: unless left > 0 jump to B\n   flash(left)\n   left = left - 1\n   jump to A\nB: …',
            [0, 3],
          ),
          code(
            '   unless left > 0 jump to B\nA: flash(left)\n   left = left - 1\n   if left > 0 jump to A\nB: …',
            [3],
          ),
        ),
      ),
      page(
        '“And” is an if in disguise',
        `In \`fog > 2 && fog < 9\`, the second question isn’t even asked if the first answer is no. How does the compiler do that? With jumps, of course.`,
        choose(
          'fog = 1|fog = 5|fog = 12',
          [
            'With {}, the first answer is no. We go straight to the end. The second question is never asked.',
            'With {}, both answers are yes, and the lamp flashes.',
            'With {}, the first one says yes, and the second one says no. So we jump as well, just later.',
          ],
          (i) =>
            flowOf(
              'let fog = 3\nif fog > 2 && fog < 9 {\n  flash(fog)\n}\ndark(1)',
              '',
              ['B0 B3', 'B0 B1 B2 B3', 'B0 B1 B3'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A famous letter about goto',
        `In 1968, Edsger Dijkstra wrote a letter that’s still quoted today: “Go To Statement Considered Harmful”. In those days, people jumped around in their programs by hand, and after a while, nobody could follow the arrows anymore.

The answer was to give the good patterns names: if, while, for. You write those, and the compiler makes the jumps. It never forgets one, and it never lands in the wrong place. It’s one of the clearest wins that languages have ever had: the same jumps, but nobody has to look at them.`,
        versus(
          'For people: if, else; while, for; break, continue; Brackets show what belongs together',
          'For the machine: jump; jump if zero; A number for the place; Arrows in all directions',
        ),
      ),
    ],
  ),
  1757: lesson(
    [
      page(
        'Lines that always travel together',
        `If line 4 runs, does line 5 run as well? Often, you can say for sure. No jump leads there from outside, and none leads away. The two are like stops on a train line without a junction: whoever passes the first one passes all of them.

Such a piece is called a [[basic block]]. There’s one way in, at the top, and one way out, at the bottom. Within a block, the compiler doesn’t have to think about “what if”.`,
        flowOf(count, '', 'B2', 'Whoever gets into B2 does everything in it.'),
      ),
      page(
        'Where the cuts go',
        `The first line starts a block, that’s clear. For all the others, there are two reasons to cut, and one reason not to.`,
        parts(
          'stack',
          'A jump lands here=Somebody comes in from the side. If this weren’t the start of a block, there’d be a second way in.|There’s a jump right before=The line before it may lead somewhere else. So this one isn’t always next.|Nothing of both=Leave it alone. The longer the blocks, the more the compiler can see at once.',
        ),
      ),
    ],
    [
      page(
        'A map of the program',
        `Draw an arrow from each block to those that can come next, and you’ve got a map. It’s called the [[control flow graph]], and nearly everything from here on happens on it.

You can see things on it that are hard to see in the text. A fork is an if. A road that leads back up is a loop. A block that no arrow leads to? Nobody will ever get there, so it can go.`,
        flowOf(either, '', 'B0', 'A fork, and both roads meet again.'),
      ),
      page(
        'From the text to the map',
        `Compare the maps of a few small programs. The commands in them hardly matter. You can tell the word from the shape.`,
        flip(
          'if and else=Two roads that start at the same place and meet at the same place. A diamond.',
          'while=One road leads into the circle, one leads back, and one leads out.',
          flowOf(either),
          flowOf(count),
        ),
      ),
    ],
    [
      page(
        'Maps you may have used without knowing',
        `Test tools show you a number like “87% branch coverage”. They count the roads on this map: how many of them has a test driven on? And if a tool complains that a function is “too complex”, it’s often because the map has too many loops and forks. Thomas McCabe suggested counting them in 1976.

There’s even a formula. Roads minus blocks plus two. For a program without a decision, that’s 1. Each if adds one.`,
        table(
          'Program,Blocks,Roads,Roads − blocks + 2/no decision,1,0,one/one if with else,4,4,two/a loop with an if,6,7,three',
        ),
      ),
    ],
  ),
  1758: lesson(
    [
      page(
        'The only door',
        `To get to the lamp, you have to go up the stairs. There’s no other way. So if somebody is standing next to the lamp, you know one thing for sure: that person has been on the stairs.

On a program’s map, it’s the same. If every road to block B4 leads through B1, then whatever B1 has calculated is there in B4. You don’t have to calculate it again. B1 [[dominates]] B4.`,
        boxes(
          'gate|yard|stairs|kitchen|lamp',
          'gate>yard|yard>stairs|yard>kitchen|kitchen>stairs|stairs>lamp',
          'yard stairs',
          'Nobody gets to the lamp without these two.',
        ),
      ),
      page(
        'How to find out',
        `The simplest test is one you’d also use in real life. Lock the door, and see who doesn’t show up.`,
        walk(
          'Lock the kitchen=Everybody goes straight from the yard to the stairs. Nobody needs it.|Lock the stairs=The lamp stays empty. So the stairs are above the lamp.|Lock the yard=Nobody gets anywhere but the gate. The yard is above all of them.',
          (i) =>
            boxes(
              'gate|yard|stairs|kitchen|lamp',
              'gate>yard|yard>stairs|yard>kitchen|kitchen>stairs|stairs>lamp',
              ['kitchen', 'stairs lamp', 'yard stairs kitchen lamp'][i],
              ['Only the kitchen is empty.', 'Two empty places', 'Four empty places'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'It’s a tree again',
        `Who has the yard above them, and who has the stairs? If each block hangs below the *nearest* one that nobody gets past, you get a tree. And it often looks quite different from the map.

Two roads meet at the stairs: one comes straight from the yard, the other through the kitchen. So neither of them is a must. Only the yard is, and that’s where the stairs hang.`,
        twig(
          '(gate (yard kitchen (stairs lamp)))::The stairs hang below the yard, not below the kitchen.',
          'stairs',
        ),
      ),
      page(
        'What this is good for',
        `In this lesson, it may look like a game with maps. Three of the biggest tricks of a compiler depend on it.`,
        parts(
          'stack',
          'Don’t calculate twice=If B1 has the result already and nobody gets to B4 without B1, then B4 can use it.|Find the loops=A road that leads back to a block which dominates it: that’s a loop. That’s even the definition.|Carry things out=Something that’s the same in every round can move to the block in front of the loop.',
        ),
      ),
    ],
    [
      page(
        'Closing doors one by one is slow',
        `A big function can have thousands of blocks. If you lock each of them and walk through the whole map every time, that takes a while. There are faster ways. Lengauer and Tarjan published a very clever one in 1979.

And then something funny happened. In 2001, three researchers wrote down a simple method of less than a page: walk through the blocks in order, take the nearest common ancestor of those who lead here, and repeat until nothing changes. On programs of normal size, they measured, it was even faster than the clever one. LLVM and GCC still use relatives of the clever one, because they have to cope with gigantic functions, too.`,
        loop(
          'Take the next block|See who leads here|Take what they have in common|Start again, until nothing changes',
        ),
      ),
    ],
  ),
  1759: lesson(
    [
      page(
        'The same name for different people',
        `“Put it in the box.” Which box? The one from yesterday, or the new one? In a program, \`fog\` can be 2 in the first line, 3 in the second and 9 in the fourth. It’s one name for three different values.

You keep track of that without thinking. A compiler has to search each time: which line has written this one? There’s a radical solution. Every new value gets a *new name*, and a name never changes its value again.`,
        draftOf(
          'let fog = 2\nfog = fog + 1\nflash(fog)\nfog = fog * 3\nflash(fog)',
          'versions',
          [1, 2, 4],
          'Three values, three names',
        ),
      ),
      page(
        'What it does to the draft',
        `This form has a long name: [[static single assignment]], or SSA. Each name is assigned once in the text, and that’s it.`,
        flip(
          'Before=What does the last line show? You have to read all the lines above it to know which fog it is.',
          'After=fog₃. There’s only one line that starts with it, and you’re done.',
          draftOf('let fog = 2\nfog = fog + 1\nfog = fog * 3\nflash(fog)', '', [4]),
          draftOf('let fog = 2\nfog = fog + 1\nfog = fog * 3\nflash(fog)', 'versions', [3, 4]),
        ),
      ),
    ],
    [
      page(
        'And if two roads meet?',
        `Here’s a problem. Before the lamp, there’s an if. On one road, fog has become fog₂, on the other fog₃. Which one does the lamp take? It depends on the road you came on, and that’s only known when the program runs.

So there’s a special line for it, written with the Greek letter φ (say “fee”). It says: “Take fog₂ if you came from the left, and fog₃ if you came from the right.” The result is a new value and gets a new name. That’s a [[phi function]].`,
        flowOf(
          'let fog = 7\nif fog > 5 {\n  fog = 9\n} else {\n  fog = 1\n}\nflash(fog)',
          'versions',
          'B3',
          'The φ in B3 looks at where you came from.',
        ),
      ),
      page(
        'Isn’t that a waste of names?',
        `A big function can end up with ten thousand names. That sounds terrible, and it isn’t. Tap each reason to see why.`,
        parts(
          'stack',
          'They cost nothing=A name isn’t a place in memory. It’s only a label in the draft, and it’s gone later.|No machine has a φ=At the end, each φ becomes a small copy on the roads that lead there. Most of those disappear, because both end up in the same cup.|Searching stops=“Where does this come from?” now takes one look instead of a walk through the program.',
        ),
      ),
    ],
    [
      page(
        'Everybody does it now',
        `The idea was developed at IBM in the 1980s, and the paper that made it practical came out in 1991. Since then, it has won. LLVM’s whole draft is written this way. GCC, Go, V8 in your browser, the Java machine: all of them use SSA or something close to it.

You can use it, too. If you give each value its own name instead of reusing \`temp\` five times, your code becomes easier to read, for the same reason. The word \`const\` in JavaScript is a small piece of SSA.`,
        compare(
          'Reused=What’s in temp now? You have to look for the last line that changed it.',
          'One name each=Every name tells you what it is, and stays that way.',
          code('let temp = price * 2\ntemp = temp + fee\ntemp = temp * tax'),
          code('const pair = price * 2\nconst sum = pair + fee\nconst total = sum * tax'),
        ),
      ),
    ],
  ),
  1760: lesson(
    [
      page(
        'A φ everywhere?',
        `You could make it easy for yourself: put a φ for every name into every block where two roads meet. That would be right. It’d also be a flood. We’ve counted in a small Minnow program of 20 lines. It has 5 names and 4 such places, so that’s 20 extra lines. Nearly all of them would say “it’s the same either way”, and only 3 were needed.

So where is a φ really needed? Only where two *different* values of the same name can arrive. There’s a neat way to find those places directly.`,
        waffle('Needed:3|Superfluous:17'),
      ),
      page(
        'Where a block’s power ends',
        `B3 writes a new fog. As long as nobody gets past B3, everybody means this one. But where a road from somewhere else comes in, it’s over.`,
        walk(
          'B3 writes=In B3 itself, it’s clear which fog it is: the new one.|Then B5=You can also get here through B4, and then it’s the old fog. The power of B3 ends here. A φ!|Back to B1=The φ in B5 made a new fog. It travels on and meets the very first one at B1. Another φ!|B6=You only get here through B1. So it’s the one from B1, without any doubt.',
          (i) =>
            boxes(
              'B0: fog = …|B1|B2|B3: fog = …|B4|B5|B6',
              'B0>B1|B1>B2|B1>B6|B2>B3|B2>B4|B3>B5|B4>B5|B5>B1',
              ['B3', 'B5', 'B1', 'B6'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The edge has a name',
        `The places where the power of a block ends are called its [[dominance frontier]]. Think of a lighthouse: within its range, everybody follows this light. At the edge, the light of the next one can be seen as well, and now it’s not clear anymore.

Once you know the edge of each block, it’s simple. A name is written in B3? Put a φ at the edge of B3. That φ writes the name, too, so look at *its* edge. Go on until there’s nothing new. You’ve seen that “until” before.`,
        table('Block,Its edge/B3,B5/B4,B5/B5,B1/B1,B1 itself/B6,nowhere'),
      ),
      page(
        'Not even all of those',
        `If nobody uses the name afterwards, a φ is useless, even at the right place. Good compilers check that first.`,
        flip(
          'Somebody uses it=fog is needed after the if. So the φ stays.',
          'Nobody uses it=After the if, nobody asks for fog. The two versions can meet as much as they like.',
          flowOf('let fog = 7\nif fog > 5 {\n  fog = 9\n}\nflash(fog)', 'versions', 'B2'),
          flowOf('let fog = 7\nif fog > 5 {\n  fog = 9\n}\nflash(1)', 'versions', 'B2'),
        ),
      ),
    ],
    [
      page(
        'Loops need one nearly always',
        `At the top of a loop, two roads meet: one from the start, one from the last round. And whatever you count in a loop is different after each round. So your counter gets a φ at the top, always.

Turn that around, and it becomes a tool. A φ at the top of a loop tells the compiler: this value changes from round to round. Everything *without* one is the same in every round. In unit 10, that’s how we’ll find out what can be carried out of the loop.`,
        flowOf(
          count,
          'versions',
          'B1',
          'left₂ is either the start value or the one from the last round.',
        ),
      ),
    ],
  ),
  1761: lesson(
    [
      page(
        'Where do results go?',
        `When you do sums in your head, you keep a few numbers in mind. A machine needs a place for them, too, and there are two schools. One puts results on a pile: a new one goes on top, and whoever needs something takes it from the top. The other one gives each result a cup with a name.

Neither is better in general. But it changes what the code looks like, and there are famous machines on both sides.`,
        versus(
          'A pile: Commands have no names; Very easy to generate; Many small steps; Java, Python, WebAssembly',
          'Cups: Every command says from where to where; Harder to generate; Fewer, bigger steps; Nearly every real chip, Lua',
        ),
      ),
      page(
        'Why a pile is so easy',
        `Walk through the tree from the leaves up, and write down each knot when you leave it. That’s already the finished program. No names, no thinking.`,
        flip(
          'The tree=(fog + 2) * 4. You go down on the left first, and write a knot when both of its children are done.',
          'The program=fog, 2, plus, 4, star. The plus finds its two values on top of the pile, and so does the star.',
          tree('(fog + 2) * 4'),
          pileOf('let fog = 3\nflash((fog + 2) * 4)', [2, 3, 4, 5, 6]),
        ),
      ),
    ],
    [
      page(
        'Small steps or big ones?',
        `A command for the pile needs no addresses. It takes what’s on top. So it’s tiny, often a single byte. In return, you need more of them. A command with cups does more at once, but it has to say where everything is.

If a program has to travel over the internet, small is good. Java was made for that in the 1990s, and so was WebAssembly later. If each command costs extra time, because another program reads it, then fewer are better. That’s why Lua and early Android phones went over to cups.`,
        table('For (fog + 2) * 4,Pile,Cups/Commands,5,2!!/Bytes,8,8/Names in the code,none!!,many'),
      ),
      page(
        'How high does the pile get?',
        `Write to the left, and each result is used up right away. Write to the right, and everything has to wait.`,
        choose(
          '1 + 2 + 3 + 4|1 + (2 + (3 + 4))',
          [
            'For {}, two places are enough. After each plus, only one number is left.',
            'For {}, all four numbers lie there before the first plus can start.',
          ],
          (i) =>
            i
              ? columns('1:1|2:2|3:3|4:4|+:3|+ :2|+  :1', '', 'Height of the pile after each command')
              : columns('1:1|2:2|+:1|3:2|+ :1|4:2|+  :1', '', 'Height of the pile after each command'),
        ),
      ),
    ],
    [
      page(
        'They get along quite well',
        `In practice, you’ll often find both in the same system. The Java compiler writes code for a pile, because it’s small and simple. Later, when the program runs, the Java machine turns it into code for the real registers of your chip.

That’s no waste. The pile code is a good way to *send* a program. The cups are a good way to *run* it. And for the second translation, the machine makes a draft with names out of it again, the very one from the last lessons.`,
        story(
          'Your text=Java, C# or Rust|Code for a pile=Small, and the same for every computer|A draft with names=Good for thinking and improving|Real registers=Fast, and only for your chip',
        ),
      ),
    ],
  ),
  1762: lesson(
    [
      page(
        'Read a map like a compiler',
        `A map without any text can tell you a lot. How many decisions are there? Which roads lead back? Is there a place that everybody has to pass? You can answer all of that without knowing what the program is about.

Experienced people do that with real code. They squint and look at its shape: where does it branch, where does it come together, what’s inside of what? The rest are details.`,
        boxes(
          'A|B|C|D|E|F',
          'A>B|B>C|B>F|C>D|C>E|D>E|E>B',
          'B',
          'One loop, and one short detour inside of it',
        ),
      ),
      page(
        'Three building blocks',
        `Every map that Minnow can produce is made of these three. They can be put behind each other, or inside of each other.`,
        parts(
          'row',
          'A row=One block after the other. Usually, they melt into one.|A fork=Two roads that come together again. One of them may be empty.|A circle=One road goes round, and one leaves.',
        ),
      ),
    ],
    [
      page(
        'Not every map can be written',
        `Try to draw a circle with two entrances: one road leads to its top, another one right into its middle. With if and while, you can’t. With \`goto\`, you can.

Compilers don’t like such maps, since many tricks only work for loops with a single entrance. Fortunately, they’re rare. In 1966, Böhm and Jacopini proved that you never *need* them. Whatever a program calculates can be written with rows, forks and circles.`,
        boxes('A|B|C|D', 'A>B|A>C|B>C|C>B|C>D', 'B C', 'You can enter this circle at B or at C.'),
      ),
      page(
        'Different words, same map',
        `Once it’s a map, nobody can tell which words you used. Here are three ways to write the same circle.`,
        choose(
          'while|repeat|for, in C',
          [
            'With {}, you ask the question yourself.',
            'With {}, the compiler makes up a counter and asks for you.',
            'With {}, all of it stands in one line. It’s still a circle with one exit.',
          ],
          (i) =>
            i === 2
              ? code(
                  'for (int left = 3; left > 0; left--) {\n  flash(left);\n}\n// the same circle, the same exit',
                )
              : flowOf(i ? 'repeat 3 {\n  flash(2)\n}\ndark(1)' : count),
        ),
      ),
    ],
    [
      page(
        'The table is set',
        `Look at what we have now. The program is a map of small blocks. In each block, there are tiny lines with one sign. Each value has its own name, and we know who can’t be avoided.

It doesn’t *do* anything yet that the text didn’t do. But now you can ask it questions. Is this value needed again? Can these two be the same? Is anybody ever going to get here? That’s what the next unit is about, and after that, we finally make the program faster.`,
        cheat(
          'The draft',
          'Three-address code: One sign per line|Jump: Replaces every bracket|Block: One way in, one way out|Map: Which block can come next|Dominates: Nobody gets past it|SSA: One name, one value|φ: Which road did you take?|Pile or cups: Small code, or few steps',
        ),
      ),
    ],
  ),
} as Record<number, Told>
