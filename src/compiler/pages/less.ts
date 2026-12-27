import {
  balance,
  boxes,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  formula,
  lesson,
  loop,
  page,
  parts,
  steps,
  strip,
  table,
  venn,
  walk,
  type Told,
} from '../../read/model.ts'
import { draftOf, flowOf } from '../made.ts'

const small = 'let day = 24 * 60\nlet night = day / 2\nlet light = night / 90\nflash(light)',
  debug = 'let testing = false\nlet fog = 7\nif testing {\n  show("fog is")\n  show(fog)\n}\nflash(fog)',
  twice =
    'fn glow(fog, gap) {\n  let far = fog * 8 + gap\n  let near = fog * 8 - gap\n  flash(far)\n  dark(near)\n}\nglow(2, 1)',
  around =
    'fn glow(fog) {\n  let left = 9\n  while left > 0 {\n    flash(fog * 8 + left)\n    left = left - 1\n  }\n}\nglow(2)',
  visit = 'fn beam(fog) {\n  if fog > 5 {\n    return 9\n  }\n  return fog + 1\n}\nflash(beam(8))',
  mess = 'let fog = 6\nlet two = fog * 2\nlet old = two + 1\nflash(two + 3)'

export default {
  1770: lesson(
    [
      page(
        'The answer never changes',
        `How many seconds does a day have? In a program, you’ll often find \`24 * 60 * 60\`. Nobody writes 86400, because no one would understand it. But does the lamp have to multiply that every single night?

It doesn’t. All three numbers are in the text already, so the compiler can do the math itself, once, on its own desk. This is called [[constant folding]]. You write what’s easy to read, and the machine gets what’s quick to run.`,
        formula('24:hours|×|60:minutes|×|60:seconds|→|86400:in the finished program'),
      ),
      page(
        'One result leads to the next',
        `It gets interesting when a result goes into a name, and that name is used further down. Follow it from line to line.`,
        walk(
          'As it comes=Three calculations. The lamp would have to do all of them.|First line=24 * 60 is 1440. Now we know day, and wherever it says day, we can write the number.|Second line=Because of that, 1440 / 2 has become possible. That’s 720.|The rest=And 720 / 90 is 8. All of the math is gone, and what’s left is a single flash.',
          (i) =>
            [
              draftOf(small),
              code('day = 1440\nnight = 1440 / 2\nlight = night / 90\nflash(light)', [0, 1]),
              code('day = 1440\nnight = 720\nlight = 720 / 90\nflash(light)', [1, 2]),
              draftOf(small, ['fold'], [1]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'A question with only one answer',
        `Sometimes, an if can be decided in advance as well. Many programs have a switch such as \`testing = false\`. As long as it’s off, all the extra messages for testing are never shown. So the compiler removes the question, and with it everything that could only be reached through a yes.

That’s why it’s no waste to leave such messages in your code. In the finished program, there’s nothing left of them. Not even the question.`,
        compare(
          'What you write=B1 is only there for testing.',
          'What arrives=The way to them is closed, so they’re gone.',
          flowOf(debug, '', 'B1'),
          flowOf(debug, ['fold', 'drop']),
        ),
      ),
      page(
        'When it’s better to wait',
        `Not everything that can be calculated early should be. Three cases in which the compiler keeps its hands off, or thinks twice.`,
        choose(
          'fog / 0|0.1 + 0.2|a list of a million',
          [
            'Take {}: all numbers are known. But if this line never runs, nobody will ever notice. So the compiler warns you, and leaves it in.',
            'Take {}: decimals are rounded. The compiler has to round in the same way as the machine that will run the program, down to the last digit.',
            'Take {}: it could fill the list in advance. But then the finished program would have to carry a million numbers around.',
          ],
          (i) =>
            code(
              [
                'if ready {\n  flash(fog / 0)      let it be, and warn\n}',
                '0.1 + 0.2  →  0.30000000000000004',
                'squares = 0, 1, 4, 9, 16, 25 …\n\ncalculated:   20 words of code\nin advance:   8 megabytes',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Whole programs, run in advance',
        `Why stop at single sums? If a function only gets numbers that are known, the compiler could simply run the whole function. For a long time, it did that when it felt like it. Since 2011, you’ve been able to ask for it in C++: \`constexpr\` means that this may be done during the translation. Rust and Zig have something similar.

There’s one catch. What if the function never ends? Then your compiler wouldn’t, either. That’s why it counts the steps and gives up at some point.`,
        table(
          'When?,What happens/during translation,“table” gets filled with 256 results/in the shop,the program is packed and sent/on the phone,it only looks things up',
        ),
      ),
    ],
  ),
  1771: lesson(
    [
      page(
        'The report that nobody reads',
        `On the first of each month, somebody in the harbor office writes a report about the seagulls. It takes a day. The person who used to read it retired four years ago.

Programs have such lines, too. They calculate something with care, and then nobody asks for it. It’s called [[dead code]]. If you take it out, the lamp does exactly the same as before, only sooner. And as a bonus: the people who collected the numbers for the report don’t have to do that anymore, either.`,
        boxes(
          'count: seagulls = 412|sum: total = seagulls + 9|report: page = total * 2|light: flash(5)',
          'count>sum|sum>report',
          'light',
          'Three lines work for each other. Only the fourth one does something that you can see.',
        ),
      ),
      page(
        'Look for those who are needed',
        `You could search for useless lines. It’s better the other way around: look for the useful ones, and start at the end.`,
        walk(
          'Start=Mark everything that has an effect outside: a light, a message, a file.|Ask=What do these lines read? Mark the lines where those values were made.|Go on=And what do those read? Again and again, until nothing new comes along.|Sweep=Whoever hasn’t been marked now is gone. In one go, whole chains disappear.',
          (i) =>
            code(
              'fog = 3\ngap = 2\nfar = fog * 8\nnear = gap + 1\nold = far - gap\nflash(near)',
              [[5], [3, 5], [1, 3, 5], [1, 3, 5]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Not every unread value is useless',
        `Is a line dead as soon as nobody reads its result? Careful. Some lines do something else on the side. A function might turn on the horn and give back a number at the same time. If you don’t need the number, you still want the horn.

And then there are lines that could *stop* the program. If you remove a division by zero, a program that used to crash keeps running. That may sound nice, but it isn’t the same program anymore.`,
        table(
          'The line,Nobody reads it. May it go?/far = fog * 8,yes/n = blow_horn(),no; it makes a sound!!/x = fog ÷ gap,only if gap can’t be 0/y = list[9],only if the place exists',
        ),
      ),
      page(
        'Who writes such lines anyway?',
        `Hardly anyone does it on purpose. Tap a card to see where such lines come from, and you’ll probably recognize one or two.`,
        parts(
          'grid',
          'Leftovers=You changed the program, and an old line stayed. Your editor shows it in gray.|Other desks=After “calculate it now”, nobody asks for the name anymore. The most dead code is made by the compiler itself.|Big boxes=You need one function out of a library, and 600 come along.|Switches=Code for another machine or another country, which is turned off in this version.',
        ),
      ),
    ],
    [
      page(
        'The speed test that measured nothing',
        `You want to know which of two functions is faster. So you call each of them a million times and stop the clock. The result: zero milliseconds. A miracle?

You never used the results. The compiler noticed, threw out the calls, then the empty loop, and in the end you measured nothing at all. This happens to almost everybody once. So tools for measuring have a special function that pretends to read a value. It’s usually called something like \`black_box\`.`,
        compare(
          'Measures nothing=Nobody reads the result, so the loop is gone.',
          'Measures something=The box “reads” each result. Nobody knows what it does with it, so everything has to stay.',
          code('start clock\nrepeat 1000000 times\n  beam(7)\nstop clock      →  0 ms', [2, 3]),
          code('start clock\nrepeat 1000000 times\n  black_box(beam(7))\nstop clock', [2]),
        ),
      ),
    ],
  ),
  1772: lesson(
    [
      page(
        'Two people count the same crates',
        `Pia counts the crates in the harbor and writes the number down. Ten minutes later, somebody else comes and counts the same crates again. Why not have a look at Pia’s note?

If the same sum turns up twice in a program, once is enough. The second time, we use the first result. In textbooks, that’s called [[common subexpression elimination]]. The name is longer than the idea.`,
        compare(
          'Counted twice=fog * 8 is calculated on two lines.',
          'Counted once=Now, both lines share t1.',
          draftOf(twice, 'versions', [1, 3], '', 1),
          draftOf(twice, ['share'], [1, 2, 3], '', 1),
        ),
      ),
      page(
        'A table of everything we have',
        `How do you find the double ones without comparing each line with all the others? You keep a table, and look into it first.`,
        walk(
          'fog and gap=Each value gets a number: fog is no. 1, gap is no. 2.|far=“1 + 2” isn’t in the table yet. It gets no. 3.|near=“1 + 2” again? It’s in there. So near is also no. 3, and nobody has to calculate.|wide=And because of that, even “3 * 3” is easy to recognize later, no matter which names it has.',
          (i) =>
            [
              table('Sum,Number/fog,no. 1/gap,no. 2'),
              table('Sum,Number/fog,no. 1/gap,no. 2/1 + 2,no. 3!!'),
              table('Sum,Number/fog,no. 1/gap,no. 2/1 + 2,no. 3 (far and near)!!'),
              table('Sum,Number/fog,no. 1/gap,no. 2/1 + 2,no. 3 (far and near)/3 * 3,no. 4!!'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'The same words, but a different meaning',
        `\`fog + gap\` stands there twice. Can we skip the second one? Only if neither fog nor gap has changed in between. In the simulator, one line looked like an old friend and was a new sum.

Do you remember the little numbers from the unit about the draft? With them, the question becomes easy. Every value has a name of its own that never changes. If the *versions* are the same, the sum is the same. If not, not.`,
        draftOf(
          'let fog = 3\nlet gap = 2\nlet far = fog + gap\nfog = 5\nlet next = fog + gap\nflash(far + next)',
          'versions',
          [3, 5],
          'fog₁ + gap and fog₂ + gap: two different sums, and you can see it at once.',
        ),
      ),
      page(
        'May I use the last answer?',
        `A sum always gives the same result. A function doesn’t have to, and that’s why the compiler looks at it closely first.`,
        flip(
          'Yes=The square root of 9 is 3 today and tomorrow. One call is enough. Such functions are called pure.',
          'No=A die gives you another number each time, and a sensor does so as well. If you call it once and use the result twice, the program does something else.',
          code('far  = root(9) + 1\nnear = root(9) - 1\n\nonce is enough', [0, 1]),
          code('first  = dice()\nsecond = dice()\n\nboth calls have to stay', [0, 1]),
        ),
      ),
    ],
    [
      page(
        'Who calculates the same thing twice?',
        `You wouldn’t write \`fog * 8\` twice. But you do write things such as “make this square of the map one brighter”. For that, the machine has to find the square: row times width plus column. It does so once for reading and once for writing. You can’t see it in your text, and it’s there all the same.

There’s a price, though. A result that you want to use again has to be kept somewhere. If all the cups are taken, it’s sometimes cheaper to do a quick sum twice. We’ll get to that in unit 12.`,
        code(
          'map[row][col] = map[row][col] + 1\n\nplace1 = row * 64 + col\nold    = load place1\nplace2 = row * 64 + col\nstore old + 1 at place2',
          [2, 4],
          'One short line, and the way to the square is calculated twice.',
        ),
      ),
    ],
  ),
  1773: lesson(
    [
      page(
        'The salt is in the cellar',
        `You’re peeling thirty potatoes, and each one gets a pinch of salt. Do you go down to the cellar for the salt thirty times? You get it once, before you start, and put it on the table.

In a program, the loop is where the time goes. A line in it that gives the same result every time can move in front of it. Compilers call this [[loop-invariant code motion]]. Of all the tricks in this unit, it’s often the one with the biggest effect.`,
        compare(
          'In every round=fog * 8 is calculated nine times.',
          'Once=Now it happens in front of the door.',
          flowOf(around, 'versions', 'B2', '', 1),
          flowOf(around, ['hoist'], 'B0', '', 1),
        ),
      ),
      page(
        'What it saves depends on the rounds',
        `A line with a division takes twelve beats on our machine. Turn the number of rounds, and see what it comes to.`,
        dial(
          'Rounds',
          '0|1|*30|1000',
          (n) =>
            `With {} rounds, the line costs ${(n * 12).toLocaleString('en-US')} beats inside of the loop, and 12 in front of it. ${n > 1 ? `So we save **${((n - 1) * 12).toLocaleString('en-US')}**.` : n ? 'It makes no difference.' : 'So we even **lose 12**, because nobody would have needed it.'}`,
          (n) => columns(`inside:${n * 12}|in front:12`, 'beats'),
        ),
      ),
    ],
    [
      page(
        'What stays the same?',
        `Here’s how the compiler finds out. A line may leave if everything that it reads comes from *outside* the loop. Then it can’t change from round to round. And if a line has left, others may follow that were only waiting for its result.

What changes in each round has to stay. That’s the counter, and everything that depends on it. It’s contagious, in a way: a single \`+ left\` is enough, and the whole line stays inside.`,
        table(
          'In the loop,Reads,May it leave?/far = fog * 8,fog (outside),yes/wide = far + 1,far (has left),yes!!/light = far + left,left (changes),no/flash(light),light,no',
        ),
      ),
      page(
        'What if there isn’t any round?',
        `If the loop doesn’t run at all, none of its lines should run. A division in front of it could crash a program that used to be fine.`,
        flip(
          'Ask at the top=The question comes first, and then the loop. If we carry something out, it happens before the question, so even when there are no rounds.',
          'Ask in front=We ask once before the loop: is there anything to do? Only then do we go in. Behind that question, there’s a safe place for everything we’ve carried out.',
          boxes(
            'part: part = 60 / gap|ask: left > 0?|body: dark(part)|end: …',
            'part>ask|ask>body yes|body>ask|ask>end no',
            'part',
          ),
          boxes(
            'ask: left > 0?|part: part = 60 / gap|body: dark(part)|again: left > 0?|end: …',
            'ask>part yes|ask>end no|part>body|body>again|again>body yes|again>end no',
            'part',
          ),
        ),
      ),
    ],
    [
      page(
        'Six minutes for one word in a loop',
        `For years, players of GTA Online complained about loading times of six minutes. In 2021, one of them had enough and looked at what the game was doing all that time. It was reading a 10-megabyte list of things to buy, with 63,000 entries. And for every single entry, it measured the length of the *whole* rest of the text again.

After the fix, it was under two minutes. The company said thank you and paid 10,000 dollars. The compiler couldn’t have helped. The measuring was hidden in a ready-made function, where nobody would’ve expected it.`,
        columns(
          'before:360|after the fix:110',
          'seconds',
          'From six minutes to one minute and fifty seconds',
        ),
      ),
    ],
  ),
  1774: lesson(
    [
      page(
        'Seven times 99 cents',
        `What’s 7 × 99 cents? Nobody multiplies that. You take 7 euros and subtract 7 cents. It’s the same result, on an easier road.

Machines have easy and hard calculations as well. On our Lantern, a sum takes one beat, a multiplication four, and a division twelve. On a big computer, the gaps are similar. So the compiler looks for a cheaper neighbor that gives the same result. This is known as [[strength reduction]].`,
        columns(
          'add:1|shift:1|multiply:4|divide:12',
          '',
          'What a calculation costs on the Lantern, in beats',
        ),
      ),
      page(
        'Moving the digits over',
        `With tens, it’s easy: put a zero at the end, and you’ve got ten times as much. A machine works with twos, so its zero doubles.`,
        dial(
          'Shift 5 to the left by',
          '0|*1|2|3|4',
          (n) =>
            `Shifting by {} puts ${n === 0 ? 'no zero' : n === 1 ? 'one zero' : n + ' zeros'} at the end. That makes 5 × ${2 ** n} = **${5 << n}**.`,
          (n) =>
            strip(
              ('0000101' + '0'.repeat(n)).slice(-7).split('').join('|'),
              [...Array(n)].map((_, i) => 6 - i),
            ),
        ),
      ),
    ],
    [
      page(
        'Half of minus seven',
        `If you shift to the left, the number doubles. To the right, it’s halved, and a digit falls off. For 7, that gives 3. Good. But what about −7?

A division in C, Java or Minnow rounds *toward zero*, so it gives −3. A shift always rounds *down*, so it gives −4. The two neighbors look alike, and below zero, they disagree. So a compiler adds 1 to negative numbers before it shifts. That’s one or two beats more, and still far less than twelve.`,
        table('x,x ÷ 2,x shifted/7,3,3/6,3,3/−6,−3,−3/−7,−3,−4!!'),
      ),
      page(
        'Dividing without dividing',
        `By 10, too? That isn’t a power of two. And yet you won’t find a division in the finished code, but a multiplication with a strange number.`,
        dial('Your number', '7|*95|1234|4000000000', (n) => {
          const big = BigInt(n) * 3435973837n
          return `Take {}. Times 3,435,973,837, that’s ${big.toLocaleString('en-US')}. Now drop the last 35 binary digits, and what’s left is **${(big >> 35n).toLocaleString('en-US')}**. That’s a tenth, rounded down.`
        }),
      ),
    ],
    [
      page(
        'From times to plus',
        `The best trick works in loops. Say you’re walking through a list in which each entry takes up 8 places. For entry i, you’d calculate \`i * 8\`. But if you were at entry 5 just a moment ago, you know that number 6 is 8 places further. So a plus is enough.

Early compilers could do that already, because back then, a multiplication was really slow. And it’s the reason why walking through a list from the front to the back is so cheap.`,
        table(
          'Round,i * 8,the last one + 8/0,0 (4 beats),0/1,8 (4 beats),8 (1 beat)/2,16 (4 beats),16 (1 beat)/3,24 (4 beats),24 (1 beat)',
        ),
      ),
    ],
  ),
  1775: lesson(
    [
      page(
        'Three houses down for “2 + 2”',
        `Imagine you had to walk to your neighbor for every little sum. You put on your shoes, go over, ask, get an answer, and walk back. The sum takes a second, and the walk takes two minutes.

That’s what a call of a tiny function is like. The machine has to hand over the values, remember the way back, jump, and return. If the function only does a single step, the trip costs more than the work. So why not write that step right where it’s needed? It’s called [[inlining]].`,
        steps(
          'Hand over the values|Note down the way back|Jump there|Do the work: one small sum|Jump back|Pick up the result',
        ),
      ),
      page(
        'The function moves in',
        `The call disappears, and the steps of the function take its place. The names get a mark, so that nobody mixes them up.`,
        flip(
          'With a visit=The program hands over 8, goes to beam and waits for an answer.',
          'Moved in=Now there’s no beam anymore. The value goes into fog, and every return has become an ordinary step.',
          draftOf(visit, '', [2]),
          draftOf(visit, ['inline']),
        ),
      ),
    ],
    [
      page(
        'And then the walls come down',
        `The trip that we’ve saved is only the beginning. From the outside, a function is a black box. From the inside, it doesn’t know who’s calling. When it moves in, both sides see each other for the first time.

In our example, 8 is known. So the question whether fog is above 5 has an answer, one of the two ways disappears, and the result is a 9. The whole function has melted down to a single number. That’s why many people call this the mother of all optimizations: it gives the others something to do.`,
        compare(
          'After moving in=The steps are there, with the 8 in front of them.',
          'After calculating=And this is what’s left.',
          draftOf(visit, ['inline'], [1]),
          draftOf(visit, ['inline', 'fold', 'drop'], [1]),
        ),
      ),
      page(
        'Not everyone can stay with you',
        `If all functions moved in everywhere, the program would get huge. Tap the guests to see who’s welcome and who isn’t.`,
        parts(
          'grid',
          'The big one=A hundred steps, called from fifty places? That’s 5,000 steps. The trip would have been nothing compared to that.|The one who calls itself=It’d have to move into itself, and then again. You can do that a few times, but not forever.|The stranger=If it’s only decided at run time which function is called, nobody knows who’d have to move in.|The busy one=Small, and called in a loop: that’s the ideal guest.',
        ),
      ),
    ],
    [
      page(
        'Where do you draw the line?',
        `Real compilers add up points. Each step of the function costs some. If one of the values is known, there’s a discount, since a lot will probably fall away. If the sum stays under the limit, the function moves in. LLVM’s limit is normally 225 points. Go is stricter and stops at 80.

By the way, C++ has a word \`inline\`. Many people think that it forces the compiler to do it. It’s hardly more than a polite request, and today it mostly means something else.`,
        balance('Beats that we save', 'Room that it takes', 0),
      ),
    ],
  ),
  1776: lesson(
    [
      page(
        'First the shelf, then the floor',
        `If you vacuum first and dust the shelf after that, you can start all over again. In the other order, once is enough. It isn’t a question of how well you clean, but of who goes first.

With the desks in our compiler, it’s the same. The one that throws things away only finds something if another one has made it superfluous before. This question is known as the [[phase ordering problem]], and it hasn’t been solved for good to this day.`,
        table(
          'Who comes first?,And who gets something out of it?/the function moves in,calculate: now the numbers are known/calculate,throw away: nobody reads the names now/make cheaper,share: two shifts turn out to be the same',
        ),
      ),
      page(
        'Watch it shrink',
        `Four lines, and three desks in a good order. Each one leaves something behind that the next one can use.`,
        walk(
          'As it comes=Four lines, and three of them calculate.|Calculate=fog is 6, so two is 12, and so on. Everything is a number now.|Throw away=With nobody reading old, it goes. In the end, a single line is left.',
          (i) => [draftOf(mess), draftOf(mess, ['none', 'fold']), draftOf(mess, ['fold', 'drop'])][i],
        ),
      ),
    ],
    [
      page(
        'Who helps whom?',
        `If you draw an arrow for “gives work to”, you’ll soon have a circle. Calculating makes lines superfluous. Throwing away makes functions smaller, so they can move in. And that brings new numbers to calculate.

In a circle, there’s no right place to start. So real compilers go around several times. They call the cheap desks again and again, in between all the others. In the list of steps that LLVM takes, some names turn up many times.`,
        loop('Move in|Calculate|Throw away|Functions get smaller'),
      ),
      page(
        'Can’t we just try all of them?',
        `With a few desks, you can. The number of orders grows faster than you’d think, as you’ll see when you turn it up.`,
        dial('Number of desks', '3|*5|8|12|20', (n) => {
          let all = 1
          for (let i = 2; i <= n; i++) all *= i
          return `{} desks, each of them once: that’s **${all.toLocaleString('en-US')}** possible orders.${all > 1e12 ? ' If you tried a billion of them per second, it would take about 77 years.' : all > 1e8 ? ' At a thousand per second, you’d need more than five days.' : ''}`
        }),
      ),
    ],
    [
      page(
        'What −O2 means',
        `When you translate a C program, you can write \`-O0\`, \`-O2\` or \`-O3\` behind it. That’s nothing more than the choice between ready-made lists. People have tried out for years which order works well for most programs.

And why would you ever want −O0? Because the finished program then does exactly what’s written in the text, line by line. With −O2, lines are gone, moved or merged. If you’re looking for a bug and step through such a program, you’ll jump around wildly.`,
        cheat(
          'Which one should I take?',
          'O0: Nothing is improved. Good for finding bugs|O1: The quick and simple desks|O2: The usual choice for a finished program|O3: Tries harder, and the program may get bigger|Os: As small as possible, for tiny machines',
        ),
      ),
    ],
  ),
  1777: lesson(
    [
      page(
        'The one rule',
        `A compiler may do almost anything with your program. Turn it around, throw parts away, melt functions together. There’s only one thing that it has to stick to: nobody may be able to tell from the outside.

People call this the as-if rule. The finished program has to behave as if it did what your text says. How it does that is nobody’s business. So before each trick, there’s only one question: could somebody notice?`,
        venn('Your text', 'light', 'The machine'),
      ),
      page(
        'What does “noticing” mean?',
        `Some things count, and others don’t. Tap to see which is which, and why it matters for the tricks in this unit.`,
        parts(
          'grid',
          'What comes out=It counts. Each light, each message and each file has to be the same.|In which order=It counts. First the red light and then the green one isn’t the same as the other way around.|Whether it stops=It counts. A program that used to crash must still crash, and the other way around.|How long it takes=It doesn’t count. Otherwise, nobody could ever make anything faster.|What’s in the cups=It doesn’t count. Nobody can look in there from the outside.|How often it adds=It doesn’t count, as long as the sum is right.',
        ),
      ),
    ],
    [
      page(
        'The question that disappeared',
        `In C, some things are simply forbidden, such as following a pointer that leads nowhere. The compiler relies on that. If a program follows the pointer first and only *then* asks whether it leads somewhere, the compiler thinks: “It can’t be empty, or we wouldn’t have got here.” And it removes the question.

In 2009, that happened in the Linux kernel. The question had been written down, though a line too late. In the finished program, it wasn’t there anymore, and an attacker could use that. The kernel has been translated with a special switch ever since.`,
        code(
          'socket = tun->socket;     follows the pointer\nif (!tun)                 asks if it’s empty\n  return ERROR;',
          [1],
          'Line 1 comes too early, so the question on line 2 is thrown out.',
        ),
      ),
      page(
        'Trying isn’t proving',
        `The robot tried 1,681 pairs. Would it be possible to try *all* of them? That depends on how large the numbers may get.`,
        dial('Binary digits per number', '4|*8|16|32', (n) => {
          const all = 2n ** BigInt(2 * n),
            s = Number(all) / 1e9
          return `With {} digits each, two numbers make **${all.toLocaleString('en-US')}** pairs. At a billion per second, that takes ${s < 0.001 ? 'less than a blink' : s < 60 ? `${s.toFixed(1)} seconds` : `about ${Math.round(s / 31557600)} years`}.`
        }),
      ),
    ],
    [
      page(
        'Who checks the compiler?',
        `Since trying isn’t enough, people let other programs do the proving. A tool called Alive2 takes a piece of the draft before and after a trick. It doesn’t try numbers. It calculates with *all* of them at once, similar to what we did with the signs. If there’s a number for which the two differ, it finds it.

In 2021, its makers let it loose on LLVM’s own tests. It found 47 new bugs, in one of the best-tested compilers in the world. So if you think a trick is obviously right, you’re in good company. Prove it anyway.`,
        cheat(
          'Before you improve something',
          'Is it the same?: For every number, not only for nice ones|Below zero?: A shift rounds down|At the edge?: The largest number plus one|Nothing to do?: The loop may not run at all|Something on the side?: A light, a crash, a file|Decimals?: The order changes the result',
        ),
      ),
    ],
  ),
} as Record<number, Told>
