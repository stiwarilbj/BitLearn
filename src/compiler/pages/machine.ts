import {
  balance,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  formula,
  lesson,
  lines,
  loop,
  note,
  page,
  parts,
  runs,
  stack,
  strip,
  table,
  versus,
  waffle,
  walk,
  type Told,
} from '../../read/model.ts'
import { tree } from '../made.ts'

export default {
  1784: lesson(
    [
      page(
        'One line, two words. Or the other way around',
        `The draft has one sign on each line. That’s nice for the compiler. The machine doesn’t care. It has its own vocabulary, and somebody has thought about which words are needed often.

So there’s “load the number that’s two steps behind this address”, all in one word. There’s “move all bits two to the left”, which is a very cheap “times 4”. And for division, there’s sometimes no word at all. Choosing the right words for a draft is called [[instruction selection]].`,
        table(
          'In the draft,In Lantern’s words/i + 2 and then fetch it,one word: load/i times 4,one word: shift/a > b,one word: less (sides swapped)/a ÷ 7 for whole numbers,one word but 12 beats: div!!',
        ),
      ),
      page(
        'Cover the tree',
        `You can think of it as a floor with tiles. The floor is the tree of your line, and each machine word is a tile with a certain shape.`,
        flip(
          'Small tiles=One word for each knot, and 7 beats: set, set, mul (that’s the expensive one), add.',
          'Large tiles=Two words cover five knots, and it takes 2 beats. The numbers have moved into the words themselves.',
          code('set r1, 4\nmul r0, r2, r1\nset r1, 3\nadd r0, r0, r1', [1]),
          code('shift r0, r2, 2\nadd r0, r0, 3', [0, 1]),
        ),
      ),
    ],
    [
      page(
        'Large isn’t always cheap',
        `The simplest plan: start at the top, and always take the largest tile that fits. It’s quick, and it usually works well. Many compilers did it like that for decades.

Sometimes, it goes wrong. In the last line, the large tile “times and plus” grabs the 4 on the left. It could have been a cheap shift. The multiplication by 7 on the right, where the large tile would’ve been worth it, has to be done separately.`,
        table(
          'Line,Largest first,Cheapest/i * 4 + 3,2 beats,2 beats/fog[i + 2] + 1,5 beats,5 beats/near * 4 + far * 7,10 beats,6 beats!!',
        ),
      ),
      page(
        'From the leaves to the top',
        `The better plan begins at the bottom. Each branch finds out what the cheapest way is for itself. The branch above only has to compare.`,
        walk(
          'near × 4=With a shift: **1 beat**. With a real multiplication, it would be 5.|far × 7=7 isn’t a power of two. So: set the 7, then multiply. **5 beats**.|The plus=Three ways. A simple plus: 1 + 1 + 5 = **7**. The large tile on the left: 4 + 1 + 5 = **10**. The large tile on the right: 4 + 1 + 1 = **6**.|Done=The last one wins. Nobody had to try all combinations for that. Each branch was looked at once.',
          (i) =>
            [
              tree('near * 4 + far * 7', 'near'),
              tree('near * 4 + far * 7', 'far'),
              columns('simple plus:7|left:10|right:6', '', 'beats for the whole line'),
              code('set r2, 7\nshift r0, near, 2\nboth r0, far, r2, r0', [2]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'A price list for each chip',
        `Imagine you had to write all of this again for each new chip. That’s why large compilers keep the tiles in tables: this shape, this word, this price. The program that lays them stays the same.

GCC and LLVM both have such descriptions, thousands of lines for each kind of chip. Pia’s Beacon next door is quite different from the Lantern, by the way. It has only one cup, and every sum goes through it. For the compiler, that’s simply another table.`,
        compare(
          'The Lantern=Four cups, and each word says which ones.',
          'Pia’s Beacon=One cup that nobody has to mention.',
          code('load r1, [fog]\nload r2, [wind]\nadd r0, r1, r2\nstore [sum], r0'),
          code('LOAD  fog\nADD   wind\nSTORE sum'),
        ),
      ),
    ],
  ),
  1785: lesson(
    [
      page(
        'The stairs to the cellar',
        `The Lantern has four cups. Whatever is in one of them is there right away. Everything else stands in the cellar, and for that, you have to take the stairs. One word, three beats.

Your own computer has more, but not many. There are 16 on a typical PC and 31 on a phone, for whole numbers. A program easily has hundreds of names. So for each one and each line, somebody has to decide who gets to be upstairs. It’s called [[register allocation]], and for the speed of a program, there’s hardly anything that matters more.`,
        columns('Lantern:4|a PC:16|a phone:31', '', 'Registers for whole numbers'),
      ),
      page(
        'From the first line to the last use',
        `Nobody needs a cup forever. From the line where a value is made to the last one that reads it, it’s [[alive|live range]]. After that, the cup is free.`,
        choose(
          'fog|sum|top',
          [
            'In the simulator, {} is only needed in line 1. As soon as `gap` is done, its cup can be used by somebody else.',
            'In the simulator, {} is made in line 0. Then it’s needed in line 3 and once more in line 4. That’s a long time to block a cup.',
            'In the simulator, {} is made in line 4 and needed in line 7. In between, two others are made. Is it worth keeping it upstairs?',
          ],
          (i) =>
            strip(
              '0|1|2|3|4|5|6|7|8',
              [[1], [0, 1, 2, 3, 4], [4, 5, 6, 7]][i],
              ['|used|||||||', 'made||||last||||', '||||made|||last|'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Whoever is needed last goes first',
        `All four are taken, and a fifth one is coming. Who has to go? Not the one that’s been there the longest. Not the one that was used least. It’s the one that will be needed *last*. With all others, you’d have to go to the cellar sooner.

László Bélády showed this in 1966, for memory pages. An operating system can’t look into the future, so it has to guess. A compiler can: the lines are right in front of it. That’s its great advantage.`,
        columns(
          'always the first cup:10|needed last:6',
          '',
          'Trips for the nine lines in the simulator',
        ),
      ),
      page(
        'Pour it away, or carry it down?',
        `There’s a second thing you may have noticed while playing. Getting rid of a value doesn’t always cost the same.`,
        flip(
          'Still in the cellar=You fetched “moon” from downstairs, and nobody changed it. So just pour it away. If you need it again, that’s one trip.',
          'Only up here=“gap” was made here, and there’s no second one. If it’s needed later, you have to carry it down first and fetch it again after that. That’s two trips.',
          code('// moon goes\nload r2, [moon]     // later'),
          code('store [gap], r2     // gap goes\nload r2, [gap]      // later'),
        ),
      ),
    ],
    [
      page(
        'Why not a hundred cups?',
        `More cups would solve the problem, wouldn’t they? But each machine word has to say which ones it means. With 32 cups, that takes five bits for each. An “add” names three of them, so that’s 15 out of 32 bits. With a thousand cups, it would be 30 bits, and there’d be no room left for the “add”.

There’s more. If a function calls another, or if the operating system switches to another program, all cups have to be put away and brought back. And a large shelf takes longer to reach than a small one. So it’s been between 8 and 32 for fifty years.`,
        strip('add|to|from|and from', [0], '17 bits|5 bits|5 bits|5 bits'),
      ),
    ],
  ),
  1786: lesson(
    [
      page(
        'Who can’t stand whom?',
        `Forget the order of the lines for a moment. There’s only one question for each pair of names: is there any moment when both are needed? If so, they need different cups. If not, they can share one.

If you draw a line for each “yes”, you get an [[interference graph]]. It looks like a map with countries and borders. And handing out cups is suddenly a children’s game: color the map so that neighbors never have the same color. Four cups, four colors.`,
        table(
          ',fog,sum,gap,mix/fog,,needed!!,needed!!,needed!!/sum,needed!!,,needed!!,never/gap,needed!!,needed!!,,needed!!/mix,needed!!,never,needed!!,',
        ),
      ),
      page(
        'One after the other, down the table',
        `Take the four from the table. \`sum\` and \`mix\` are never needed at the same time, and that’s what saves a cup.`,
        walk(
          'fog=The first one can have any cup. It takes cup 0.|sum=It’s a neighbor of fog. Cup 0 is out, so it takes cup 1.|gap=It’s a neighbor of both. So it takes cup 2.|mix=It’s a neighbor of fog and gap, but not of sum. So it takes cup 1, too. Three cups for four names.',
          (i) =>
            strip(
              ['0|–|–|–', '0|1|–|–', '0|1|2|–', '0|1|2|1'][i],
              i === 3 ? [1, 3] : [i],
              'fog|sum|gap|mix',
            ),
        ),
      ),
    ],
    [
      page(
        'Send away the easy ones first',
        `In which order do you color? Here’s a beautiful trick. Look for a name that has fewer than four neighbors. Whatever its neighbors get, one of the four colors will be left for it. So don’t worry about it now: put it on a pile, and take it off the map.

With that, its neighbors have one neighbor less. Maybe one of them is easy now, too. If the map is empty in the end, you take the names off the pile one by one and color them. Nobody can get stuck.`,
        loop('Find an easy one|Put it on the pile|Its neighbors have one less'),
      ),
      page(
        'The copy that wasn’t needed',
        `\`let same = sum\` is a copy. If both end up in the same cup, there’s nothing to do anymore.`,
        flip(
          'Two cups=The value moves from one cup to another. It’s only one beat, but compilers leave lots of copies behind, for example with every phi.',
          'One cup=“Copy r1 to r1” is nonsense, so the line is deleted. A good compiler looks for these pairs before it colors.',
          code(
            'add  r1, r0, r2     // sum\ncopy r3, r1         // same\nmul  r0, r3, r2     // mix',
            [1],
          ),
          code('add  r1, r0, r2     // sum and same\nmul  r0, r1, r2     // mix', [0]),
        ),
      ),
    ],
    [
      page(
        'From a wrong proof into every compiler',
        `The trick with the easy ones is from 1879. Alfred Kempe wanted to prove that four colors are enough for every map. The proof had a hole, and it took eleven years until somebody noticed. The trick itself was fine.

A hundred years later, Gregory Chaitin and colleagues used it at IBM to hand out registers. Whether three or more colors are enough for any graph is very hard to find out. Nobody knows a quick way that always works. But programs are mostly good-natured, and the trick almost always gets you there.`,
        note(
          'A long way',
          '1879: Kempe’s proof, with a hole|1890: Heawood finds the hole|1976: four colors are really enough|1981: Chaitin colors registers',
        ),
      ),
    ],
  ),
  1787: lesson(
    [
      page(
        'Six guests, four chairs',
        `Sometimes, there’s no trick. If six values are needed on the same line, four cups aren’t enough, no matter how clever you are. Then somebody has to live in the cellar. It’s called [[spilling]], as if a cup had run over.

From then on, the value has a fixed place downstairs. Each time somebody needs it, it’s fetched. Each time it changes, it’s carried back. The program stays right. It only gets slower, and how *much* slower depends on whom you choose.`,
        lines(
          'needed:2 2 3 4 5 6 6 5 2 1|cups:4 4 4 4 4 4 4 4 4 4',
          'the lines of the program, from top to bottom',
          'values',
        ),
      ),
      page(
        'Same cellar, different bills',
        `This is the program from the simulator, really run on the Lantern. Whoever you choose, the rest is chosen by the compiler.`,
        choose(
          'bright|sum|list|i',
          [
            'If {} goes, the compiler sends `pause` along. Both are only needed at the very end. 4 trips, and that’s all.',
            'If {} goes, it’s fetched and carried back in each round. 18 trips.',
            'If {} goes, the loop has to look up where the list lies all the time. 30 trips.',
            'If {} goes, it gets really bad. Each round needs it for the question, for the address and for the next step. 36 trips.',
          ],
          (i) => waffle(`${['bright', 'sum', 'list', 'i'][i]}:${[4, 18, 30, 36][i]}`),
        ),
      ),
    ],
    [
      page(
        'What does a guest cost?',
        `The compiler can’t try everybody. It needs a rule of thumb, and it’s a simple division. On top: how many trips would it cause? A use in a loop counts ten times, one in a loop inside of a loop a hundred times. Below: how many neighbors does it bother?

A name with few uses and many neighbors is the perfect candidate. It hardly costs anything, and when it’s gone, many others can breathe again. Whether a loop really runs ten times is just a guess. It’s a surprisingly good one.`,
        formula('uses:in loops × 10|÷|neighbors:who get more room|=|price:the smallest one goes'),
      ),
      page(
        'Halfway to the cellar',
        `It isn’t always all or nothing. Good compilers have a few more tricks up their sleeves. Tap them, and see how each one saves trips.`,
        parts(
          'grid',
          'Split it=The value stays in the cellar before and after the loop. During the loop, it has a cup.|Make it again=It’s only the number 7? Then don’t carry it down. Simply write “set r1, 7” again when it’s needed.|Share a place=Two values that are never needed at the same time can share a place in the cellar, too. The same coloring works there.|Do it earlier=Turn the lines around so that fewer values are needed at once. That’s what you did in the last program with bright and pause.',
        ),
      ),
    ],
    [
      page(
        'What’s −O0 doing all day?',
        `If you compile a C program without improvements, *every* variable lives in the cellar. Each line fetches what it needs, does one sum, and carries the result back. It’s slow, often several times as slow as it could be.

It’s on purpose. When you stop the program with a debugger, each variable is where it belongs, and you can even change it. With −O2, it’s sometimes in a cup, sometimes in another, sometimes nowhere. That’s when the debugger says “optimized out”. Now you know what it means: there’s no cup for that value at the moment.`,
        compare(
          'Without improving=Easy to look at, slow to run.',
          'With all improvements=Quick, and hard to follow.',
          code('load  r0, [sum]\nload  r1, [fog]\nadd   r0, r0, r1\nstore [sum], r0', [0, 1, 3]),
          code('add r0, r0, r1'),
        ),
      ),
    ],
  ),
  1788: lesson(
    [
      page(
        'No time for a map',
        `Coloring a map is thorough, and it takes a while. If your program is compiled once and runs for years, who cares? But what if somebody has just opened a web page and is waiting? Then the compiler runs *while* the page is loading, and every millisecond of thinking is one that the person waits.

In 1999, Massimiliano Poletto and Vivek Sarkar described a much simpler way: the [[linear scan]]. No map, no pile. One walk through the program, from top to bottom, with a list of who’s got a cup.`,
        versus(
          'A map: who’s neighbors with whom?; which order?; color them all; start again, if somebody has to go',
          'A walk: sort by the first line; is a cup free?; if not, who stays longest?; done',
        ),
      ),
      page(
        'Your cup, please',
        `Let’s take five bars and three cups. The compiler never looks ahead further than to the end of each bar. This is what happens.`,
        walk(
          'Line 0=fog comes, and it’s needed until line 4. Three cups are free, and it gets cup 0.|Line 2=wind and tide have come as well. All three cups are taken.|Line 3=sum comes, and there’s no cup left. Who stays longest? It’s tide, until line 9. It has to go, and sum gets its cup.|Line 5=gap comes. fog was done in line 4, so cup 0 is free again. No problem at all.',
          (i) =>
            strip(
              ['fog|–|–', 'fog|wind|tide', 'fog|wind|sum', 'gap|wind|sum'][i],
              [[0], [2], [2], [0]][i],
              'cup 0|cup 1|cup 2',
            ),
        ),
      ),
    ],
    [
      page(
        'The hole in the bar',
        `A bar goes from the first line to the last, and there are no breaks. But a value isn’t always needed in between. Maybe it’s used at the very top and once at the very bottom. For eighty lines, a cup is blocked, and nobody drinks from it.

A map would’ve noticed. That’s the price for the short walk. Newer versions allow holes in the bars, or cut a long one in two. With that, they get close to the map, and they’re still much quicker.`,
        runs('needed:x · · · · · · x|the bar:x x x x x x x x', [1, 2, 3, 4, 5, 6]),
      ),
      page(
        'What’s so slow about a map?',
        `For the map, every name could be a neighbor of every other name. For the walk, each name has its turn once. Turn up the number of names.`,
        dial(
          'Names',
          '10|*100|1000|10000',
          (n) =>
            `With {} names, there are ${((n * (n - 1)) / 2).toLocaleString('en-US')} pairs that could be neighbors. The walk has ${n.toLocaleString('en-US')} stops.`,
          (n) =>
            table(
              `,To look at/the map,${((n * (n - 1)) / 2).toLocaleString('en-US').replaceAll(',', ' ')} pairs!!/the walk,${n.toLocaleString('en-US').replaceAll(',', ' ')} names`,
            ),
        ),
      ),
    ],
    [
      page(
        'Good enough, and right away',
        `How much slower is the program in the end? On a machine with 31 registers, the simple walk usually came within about 12 percent of the best possible. For a page that’s open for two minutes, that’s a bargain.

So it depends on who’s waiting. A compiler that runs along with your program likes the walk. One that builds a release overnight takes the map, or something like it. And in some systems, there are both: first the quick one, and later the thorough one for the lines that turn out to matter. You’ll see that in the next unit.`,
        balance('compiled quickly', 'runs quickly', 0),
      ),
    ],
  ),
  1789: lesson(
    [
      page(
        'Who puts the kettle on first?',
        `You want tea and toast. Would you put the kettle on, stand in front of it for five minutes, make the tea, and only then think about the toast? No. While the water’s getting hot, the bread goes in.

A machine has the same problem. It can begin a new word on every beat. But the answer from memory only arrives a few beats later, and if the next line needs it, everything stands still. So the compiler looks for something else to do in the meantime. That’s [[instruction scheduling]].`,
        runs('as written:A · · + B · · +|sorted:A B · + +', []),
      ),
      page(
        'Who may overtake whom?',
        `Lines may swap places as long as nobody notices. You know the rule already. It’s the arrows between rounds, only this time between lines.`,
        choose(
          'load a, load b|load a, add b = a + 1|dark, flash',
          [
            '{}: neither needs anything from the other. They may swap, and that’s what makes it interesting.',
            '{}: the second one needs the answer of the first. It can never go first. But others may come in between.',
            '{}: neither needs the other’s result. And yet, the ship would read something else. Whatever can be seen from outside keeps its order.',
          ],
          (i) =>
            code(
              ['load a, [fog]\nload b, [wind]', 'load a, [fog]\nadd b, a, 1', 'dark r1\nflash r0'][i],
              [1],
            ),
        ),
      ),
    ],
    [
      page(
        'The big ones sort for themselves',
        `The chip in a laptop does this on its own, while the program is running. It looks at the next few hundred words and does whatever is ready first. In the end, it makes it look as if everything had happened in order. The compiler doesn’t have to be perfect there.

Small chips can’t do that. They’re in watches, routers and light bulbs, and they do one word after the other. For them, a well-sorted program matters a lot. In 2001, Intel tried it with a large one: on the Itanium, the compiler was supposed to do all the sorting. It turned out to be too hard, because nobody knows beforehand how long the memory will take.`,
        versus(
          'Sorted by the chip: laptop, phone; sees what’s really ready; needs a lot of power',
          'Sorted by the compiler: watch, router; has to guess; costs nothing while running',
        ),
      ),
      page(
        'Sooner started, longer in the way',
        `If you load everything at the very beginning, nobody has to wait. But the answers need a place until somebody uses them. How many cups do you have?`,
        flip(
          'Three cups=All three answers can be on the way at the same time. The nine lines take 10 beats.',
          'Two cups=The third load has to wait until a cup is free. The best you can do is 14 beats. As written at first, it was 18.',
          columns('as written:18|three cups:10', '', 'beats'),
          columns('as written:18|two cups:14', '', 'beats'),
        ),
      ),
    ],
    [
      page(
        'The chicken or the egg?',
        `So what does a compiler do first: sort or hand out cups? If it sorts first, it doesn’t know yet how many cups it’ll need, and maybe it’s too greedy. If it hands them out first, two values that have nothing to do with each other end up in the same cup. Then their lines can’t swap places anymore.

There’s no perfect answer. Many compilers sort twice: once carefully before, with an eye on the number of cups, and once more at the end, when everybody has a place. You’ll meet this problem again and again: each step spoils something for another.`,
        loop('Sort, carefully|Hand out cups|Sort again, with what’s left'),
      ),
    ],
  ),
  1790: lesson(
    [
      page(
        'Where was I?',
        `You’re reading, the phone rings, and you put a note into the book: “page 82, third paragraph”. If somebody’s at the door during the call, you make a second note. When everything’s done, you go back from note to note, the last one first.

A machine does the same. For each call, a small piece of the pile is used: the [[stack frame]]. In there is the number of the line where it goes on, whatever was in the cups, and the values that didn’t find a cup. When the function is done, its piece is free again.`,
        stack(
          'count(1): back to line 16, n was 1|count(2): back to line 16, n was 2|count(3): back to line 5, n was 3',
          0,
        ),
      ),
      page(
        'Who washes the cups?',
        `There are only four cups, and *both* functions want to use them. So somebody has to put the old values away. Who should it be?`,
        flip(
          'The caller=Before I call, I put away what I’ll still need. That’s what the Lantern does. If I don’t need anything anymore, I don’t have to do anything.',
          'The one that’s called=Before I touch a cup, I put its content away, and at the end I put it back. If I only need one cup, I only put one away.',
          code('store [sp], r1      // I still need it\ncall count\nload  r1, [sp]', [0, 2]),
          code('count:\n  store [sp], r1    // not mine\n  …\n  load  r1, [sp]\n  back', [1, 3]),
        ),
      ),
    ],
    [
      page(
        'A contract among strangers',
        `The function you’re calling may have been compiled by somebody else, years ago, with another compiler. So all of them have to agree: where do I put the values? Who saves which cups? Where’s the answer? That’s the [[calling convention]].

Real ones are a compromise. Some cups are saved by the caller, some by the other one. If you invent a language and want to use the thousands of libraries written in C, you have to stick to it to the letter. One wrong cup, and the program crashes somewhere completely different.`,
        table(
          'On a PC with Linux,Which cup?/first value,rdi/second value,rsi/third value,rdx/the answer,rax!!/cups you must give back,rbx and rbp and r12 to r15',
        ),
      ),
      page(
        'How high can the pile get?',
        `On Linux, the pile of a program is usually limited to 8 megabytes. Let’s say each call takes up 100 bytes. How many may be waiting at once?`,
        dial(
          'Calls',
          '1000|10000|*50000|100000',
          (n) =>
            `{} calls need ${((n * 100) / 1e6).toLocaleString('en-US')} megabytes. ${n * 100 > 8e6 ? 'That’s too much. The program crashes with the famous **stack overflow**.' : n > 40000 ? 'It’s still fine, but there isn’t much room left.' : 'No problem at all.'}`,
          (n) => columns(`needed:${(n * 100) / 1e6}|allowed:8`, ' MB'),
        ),
      ),
    ],
    [
      page(
        'The last call needs no note',
        `Some functions end with a call, and there’s nothing left to do afterwards. Why should you leave a note there? You’d only come back to go back again. So a clever compiler replaces the call with a jump. That’s a [[tail call]], and the pile stays as it is, even with a million calls.

In the language Scheme, it’s even a must. C compilers often do it with −O2. Python doesn’t, and it’s on purpose: if something goes wrong, you should be able to see in the error message who called whom.`,
        compare(
          'Something’s left to do=After the call, n is needed again. So the note stays.',
          'Nothing’s left to do=The call is the very last thing. A jump is enough.',
          code('fn count(n) {\n  if n > 0 {\n    count(n - 1)\n    flash(n)\n  }\n}', [3]),
          code('fn count(n) {\n  if n > 0 {\n    flash(n)\n    count(n - 1)\n  }\n}', [3]),
        ),
      ),
    ],
  ),
  1791: lesson(
    [
      page(
        'Can you do better than the compiler?',
        `Odo doesn’t believe in compilers. “I could write that by hand, and it would be quicker.” So Nel prints out the code for a small loop and says: go ahead.

Without improvements, it takes 78 beats. Our compiler gets it down to 60, because it knows about the shift. But it missed something. Our own best version takes 38 beats, and it does exactly the same. You’ll find most of it if you look at the loop for a while.`,
        columns('no improvements:78|our compiler:60|by hand:38', '', 'beats'),
      ),
      page(
        'The question belongs at the end',
        `A \`while\` asks first and then works. If you translate it word for word, there are two jumps in each round: one out, if it’s over, and one back to the top.`,
        flip(
          'At the top=Each round has a question and a jump back. For six rounds, the jump alone takes 12 beats.',
          'At the bottom=The question itself jumps back to the top. In our example, the first round always happens. So nobody has to ask before it. If you’re not sure, you ask once in front of the loop.',
          code('again:\n  less r0, r2, 6\n  ifnot r0 jump done\n  …\n  jump again\ndone:', [2, 4]),
          code('again:\n  …\n  less r0, r2, 6\n  if r0 jump again', [3]),
        ),
      ),
    ],
    [
      page(
        'Two lines through a keyhole',
        `When the code is done, many compilers look at it once more, through a tiny window that only shows two or three lines. They don’t understand the program anymore. They only know patterns, such as “jump to the next line” or “store and then load the same thing”.

William McKeeman described this [[peephole optimization]] in 1965. It’s simple, and it’s almost embarrassing how much it finds. Each step before has worked on its own, and at the seams, there’s always some rubbish left.`,
        table(
          'In the window,Instead/jump done; done:,done:/store [a] r0; load r0 [a],store [a] r0/add r0 r0 0,nothing/mul r0 r1 2,shift r0 r1 1',
        ),
      ),
      page(
        'What Odo found',
        `After an hour, Odo comes back with a sheet full of scribbles. Four ideas, and all of them are allowed.`,
        parts(
          'stack',
          'Ask at the end=It saves a jump in each round. Every large compiler does that, too.|Throw out the counter=long is 1, 3, 5, 7, 9, 11. That’s enough to count with. The “i” isn’t needed at all.|No more times 2=If you count in steps of two, there’s nothing left to multiply.|Compare with the last one=The loop goes on as long as long is at most 11. That’s another way to ask the same question.',
        ),
      ),
    ],
    [
      page(
        'So should I write machine code now?',
        `Almost never. You’ve beaten the compiler in ten lines, and you needed an hour. It does ten thousand lines in a second, never forgets a cup, and starts again right away if you change something. People still write a few lines by hand for videos, encryption or the core of an operating system.

But it’s worth being able to *read* it. If something is slow and you don’t know why, the machine code doesn’t lie. For the Lantern, we’ve reached the ground now: text has turned into light. Next, we’ll see what happens while a program is running.`,
        cheat(
          'Into the machine’s words',
          'Choose words: the cheapest tiles for each tree|Hand out cups: neighbors get different ones|No cup left: whoever costs least goes to the cellar|In a hurry: one walk from top to bottom|Sort: never stand around and wait|Calls: a note on the pile, and a contract',
        ),
      ),
    ],
  ),
} as Record<number, Told>
