import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  formula,
  lanes,
  lengths,
  lesson,
  links,
  note,
  page,
  parts,
  stack,
  states,
  strip,
  table,
  tiles,
  twig,
  versus,
  walk,
  type Told,
} from '../../read/model.ts'

const tries = (depth: number) => [35, 147, 595, 2387, 9555, 38227][depth - 1]

export default {
  1725: lesson(
    [
      page(
        'Turn every rule into a function',
        `The simplest parser is almost embarrassing. Take the grammar, and write one function for each rule. Where the rule mentions another name, call that function. Where it mentions a word, take that word from the text.

That’s it. The method is called [[recursive descent]], and it isn’t a toy. The C and C++ parts of GCC are read this way, and so are the languages of Clang and many others. People like it because they can read it, and put a breakpoint in it.`,
        links(
          'sum → part { + part }|part → one { * one }|one → number|one → ( sum )',
          'sum()|part()|one()',
          '0>0|1>1|2>2|3>2',
          'The rules|The functions',
        ),
      ),
      page(
        'Everybody waits for somebody',
        `The functions call each other like people who pass on a question. Each of them waits until the answer comes back.`,
        walk(
          'sum asks=“I need a part.” It calls part, and waits.|part asks=“I need a one.” It calls one, and waits as well.|one takes=“There’s a 2. I’ll take that.” It hands the 2 back and leaves.|part goes on=“Is there a * now? No.” So the 2 is all it has, and it hands that back.|sum goes on=“Is there a +? Yes.” And everything starts again for the right side.',
          (i) => stack(['sum', 'sum|part', 'sum|part|one', 'sum|part', 'sum'][i], [0, 1, 2, 1, 0][i]),
        ),
      ),
    ],
    [
      page(
        'The pile was there all along',
        `Two units ago, it turned out that sentences need a pile. Did you see one in the code? There isn’t any. And still, one was at work.

Whenever a function calls another, the computer puts a note on a pile: where was I, and what did I have in hand? When the other one is finished, the note comes off again. The parser simply borrows that. With \`((2))\`, nine functions were waiting, and each of them knew exactly where to go on.`,
        compare(
          'In the grammar=Brackets inside brackets.',
          'In the computer=Calls inside calls.',
          strip('(|(|2|)|)', [0, 1, 3, 4]),
          stack('sum|part|one|sum|part|one', 5),
        ),
      ),
      page(
        'Who builds the tree?',
        `Nobody in particular. Each function hands back what it has read, and the one that called it puts it together.`,
        parts(
          'nest',
          'sum returns=The plus sign, with the left part and the right part below it. For whoever asked, that’s simply “the sum”.|part returns=The times sign with two things below it. Or, if there was no times, only the one thing it got.|one returns=A single number. Or whatever was inside the brackets, without the brackets.',
        ),
      ),
    ],
    [
      page(
        'Good at saying what’s wrong',
        `A function like \`one\` knows exactly where it is. It wanted a number or a bracket, and it got a plus. So it can say just that. This is the best thing about writing a parser by hand: at every point, the program knows what it was hoping for.

GCC used to have a parser made by a tool. The C++ part was rewritten by hand for version 3.4 in 2004, and C followed soon after. C++ had become too tangled for the tool, and hand-written code could give much better messages.`,
        note(
          'When something doesn’t fit',
          'Where am I: in part, after a *|What did I want: a number or a (|What did I get: a )|What I say: “A number is missing after the *.”',
        ),
      ),
    ],
  ),
  1726: lesson(
    [
      page(
        'Which door?',
        `A line in Minnow can be five or six different things. The parser stands in front of as many doors, and has to choose one. Once it’s through, going back is a nuisance.

What it can do is look through the keyhole. It sees the next word without taking it. This is called [[lookahead]]. If the word is \`repeat\`, the choice is easy. If it’s a name, things get interesting.`,
        links(
          'let|repeat|if|a name',
          'Name a value|Repeat|Decide|Do something|Change something',
          '0>0|1>1|2>2|3>3|3>4',
          'Next word|What it could be',
          [3],
        ),
      ),
      page(
        'Same beginning, different ending',
        `Here are two lines that start alike. How many words do you need to see before you know which one is which?`,
        choose(
          'one word|two words|three words',
          [
            'With {}, you see “beats”. Both kinds of line are still possible.',
            'With {}, you see “beats =” or “beats (”. Now it’s decided.',
            'With {}, you know no more than with two. The rest doesn’t help you choose.',
          ],
          (i) =>
            table(
              [
                'Line,You see/Name a value,beats …/Do something,beats …',
                'Line,You see/Name a value,beats = …/Do something,beats ( …',
                'Line,You see/Name a value,beats = 3/Do something,beats ( 3',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Three ways to get by with one',
        `You’ve tried two of them. The first belongs to the designer of the language: begin each kind of line with a word of its own. \`let\`, \`fn\`, \`while\` and \`import\` aren’t there to look pretty. They’re door signs.

The second belongs to the author of the parser. If two kinds of line share a beginning, read that beginning in one go, and decide afterward. And the third is to look further ahead just once, in the one place where you need it. Most parsers do a bit of all three.`,
        tiles(
          'A door sign=let beats = 3. Costs the reader a word, and makes everything clear.|Share the beginning=“A name. Fine. And now, = or (?”|Look further, just here=Allowed, as long as it stays the exception.',
        ),
      ),
      page(
        'When one word can’t be enough',
        `Sometimes, no fixed number will do. In JavaScript, a line can begin with \`(a, b, c\`. Is that a list in brackets, or are these the inputs of a small function? You only know when you see the arrow after the closing bracket, and that can be a thousand words away.`,
        flip(
          'Just brackets=The words end with a bracket, and then the line is over.',
          'A function=The same words. Then comes an arrow, and everything before it means something else.',
          strip('(|a|,|b|)|;', [5]),
          strip('(|a|,|b|)|=>', [5]),
        ),
      ),
    ],
    [
      page(
        'A peek at the line break',
        `You’ve seen what \`return\` does in JavaScript. The language lets you leave out the semicolon, and puts one in where it seems to be missing. For that, it peeks at the next word, and in a few places also at whether there’s a line break before it.

It’s meant kindly. Mostly, it works. But every rule that guesses what you meant will one day guess wrong, without a word. That’s worth remembering when you design something yourself: a complaint is often friendlier than a guess.`,
        code(
          "return            ← ends here\n  ['flash', 'dark']\n\nreturn [          ← has to go on\n  'flash', 'dark']",
          [0, 3],
        ),
      ),
    ],
  ),
  1727: lesson(
    [
      page(
        'Ask the first one in line',
        `To choose a door by looking at one word, the parser needs a list for each rule: which words can it begin with? For small rules, you see it at once. A \`one\` begins with a number or an opening bracket.

And a \`sum\`? It begins with a \`part\`. So it can begin with anything a part can begin with. And that one begins with a \`one\`. The answer travels up from below. It’s called the [[first set]].`,
        states(
          'sum:0:0|part:1.2:0|one:2.4:0|number:3.6:0*',
          'sum>part asks|part>one asks|one>number finds',
          'number',
          'What the last one finds is the answer for all of them.',
        ),
      ),
      page(
        'Why it takes several rounds',
        `You can’t simply work from top to bottom, since every rule may depend on another one. So you go around and ask everybody, again and again, until nobody has news.`,
        walk(
          'Round 1=one knows its answer right away: a number or a bracket. The others ask, and hear nothing yet.|Round 2=part asks one again, and learns two words.|Round 3=sum asks part again. Now it knows them too.|Round 4=Everybody asks once more, and nobody learns anything. That’s the end.',
          (i) =>
            table(
              [
                'Name,Can start with/sum,–/part,–/one,number (',
                'Name,Can start with/sum,–/part,number (!!/one,number (',
                'Name,Can start with/sum,number (!!/part,number (/one,number (',
                'Name,Can start with/sum,number (/part,number (/one,number (',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'And if there’s nothing there?',
        `Some parts may be empty. After \`2\`, there can be more, as in \`2 + 3\`, or nothing. How does a parser recognize nothing?

By what comes after it. If a sum is inside brackets, it’s followed by a closing one. So if the next word is \`)\`, there’s no more, and that’s fine. For parts that may be empty, you need a second list, the [[follow set]]: all words that can come right behind. In the simulator, it was filled in after the first one, with the same patient asking around.`,
        table(
          'After the 2,So there’s,Next/+,more,read another part/),nothing,close the bracket/the end,nothing,done/*!!,an error,say so',
        ),
      ),
      page(
        'Who’s behind whom?',
        `“What can come behind you?” Nobody can answer that alone. A part has to ask around, and there are three places where it can hear something.`,
        parts(
          'row',
          'The neighbor on the right=In “( sum )”, a closing bracket stands behind sum. So that’s one word that can follow it.|What the neighbor starts with=In “part more”, more stands behind part. It can start with +. So + can follow a part.|The parent=If a part is the last thing in a sum, then whatever can follow the sum can follow the part too.',
        ),
      ),
    ],
    [
      page(
        'You’ll see this again',
        `Start with nothing. Go around, and let everybody learn from their neighbors. Stop when a whole round brings nothing new. This little recipe isn’t about grammars at all. It’s how rumors spread, and how routers learn the way through a network.

In a compiler, it turns up at least four more times: for finding out which values are still needed, which memory is still in use, and so on. It always ends for the same reason. The lists only ever grow, and they can’t grow forever.`,
        columns(
          'Round 1:4|Round 2:2|Round 3:0',
          'new',
          'Words that were new in each round, for the rules in the simulator',
        ),
      ),
    ],
  ),
  1728: lesson(
    [
      page(
        'All decisions in one place',
        `Every function in our parser has the same shape: look at the next word, and choose what to do. If you know the lists from the last lesson, you can make all those decisions in advance and write them into a table. One row for each name, one column for each word.

Then the functions disappear. What’s left is a loop of about ten lines, and it’s the same for every language in the world.`,
        table(
          'Open,number,(,+,the end/sum,part more,part more,–,–/more,–,–,+ part more,nothing/part,number,( sum ),–,–',
        ),
      ),
      page(
        'The pile is back',
        `Without functions, nobody remembers what’s still to come. So the machine keeps a pile of its own, with everything it still expects.`,
        walk(
          'Start=On the pile: a sum. The next word is 2.|Look it up=Row sum, column number: a sum is a part and more. Both go on the pile, the part on top.|Again=Row part, column number: simply a number. So a number is what’s expected now.|It fits=The number on top and the 2 in the text belong together. Both are ticked off.',
          (i) =>
            table(
              [
                'On the pile,In the text/sum!!,2 + 3',
                'On the pile,In the text/part!!,2 + 3/more,',
                'On the pile,In the text/number!!,2 + 3/more,',
                'On the pile,In the text/more!!,+ 3',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'When a cell has two entries',
        `Did you look at the bad one? Its two kinds of line both begin with a name, so one cell has two entries. For this machine, that’s the end. It never goes back, so it must never have to choose.

Grammars where each cell has at most one entry are called [[LL(1)|ll]]. The first L means that the text is read from the left. The second says that the leftmost open name is always replaced first. And the 1 is the number of words it may peek at. If yours isn’t LL(1), you share a beginning, or add a word, just like before.`,
        versus(
          'Fits in the table: Each line starts with its own word; Shared beginnings are read first; Empty parts are easy to spot',
          'Doesn’t fit: Two ways start with the same word; A rule starts with itself; You’d need to look further',
        ),
      ),
      page(
        'Never too late',
        `This kind of machine has a nice habit. It complains at the very first word that can’t be right, and never earlier or later.`,
        dial(
          'Position of the mistake',
          [1, 6, 3],
          (n) =>
            `If the mistake is at word {}, the machine has read ${n === 1 ? 'nothing' : n === 2 ? 'one word' : `${n - 1} words`} by then, and all of it was fine. As soon as no sentence could ever continue this way, it stops.`,
          (n) =>
            strip(
              '2|+|(|3|+|4'
                .split('|')
                .map((w, i) => (i === n - 1 ? '×' : w))
                .join('|'),
              [n - 1],
            ),
        ),
      ),
    ],
    [
      page(
        'A table that somebody else fills in',
        `Since the loop never changes, you can let a program make the table. You write down the grammar, and out comes a parser. ANTLR is a well-known tool of this family, and it looks as far ahead as it has to.

So which is better, tool or handwork? With a tool, the grammar stays readable, and the tool tells you when a rule is unclear. By hand, you get better messages and full control. For a quick little language, or a file format, a tool is a fine start.`,
        lanes(
          'You|The tool|The parser',
          '0>1 the grammar|1>0 “this rule is unclear”|0>1 a better one|1>2 a table|2>0 a tree for every text',
        ),
      ),
    ],
  ),
  1729: lesson(
    [
      page(
        'A dictionary joke',
        `“Recursion: see recursion.” That’s funny once. For a program, it isn’t. Take our rule \`sum → sum + part\`, and turn it into a function in the usual way. What does it do first? It calls \`sum\`. And what does that one do first?

No word has been read in between, so nothing has changed, and nothing ever will. After some ten thousand calls, the memory for the pile is full, and the program crashes. This is called [[left recursion]].`,
        states(
          'sum:0:0',
          'sum>sum asks first',
          'sum',
          'It asks itself, before looking at a single word.',
        ),
      ),
      page(
        'It can hide',
        `The direct kind is easy to spot. But the circle can also go through several rules, and each of them looks perfectly innocent.`,
        choose(
          'value|pick|number',
          [
            '{} asks pick first, because “a pick” is one of its ways. It hasn’t read anything yet.',
            '{} asks value first: a pick is a value with a [ 2 ] behind it. Nothing read here either, and we’re back at the start.',
            '{} takes a word. If only somebody had asked it first.',
          ],
          (i) =>
            states(
              'value:0:0|pick:1.3:0|number:0:1',
              'value>pick first|pick>value first|value>number later',
              ['value', 'pick', 'number'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Turn it into a loop',
        `Look at what the rule can produce: a part, then “+ part”, then “+ part” again. So say it that way. First a part, and then as many “+ part” as there are. The same sentences, and now every function reads something before it can come around again.

There’s a catch. If you turn it around as \`line → value + line\`, the sentences are right, but the tree leans to the other side. For plus, nobody notices. For minus, it’s the difference between 3 and 9. That’s why the loop builds its tree as it goes: whatever it has so far becomes the left side.`,
        twig('(- (- 10 4) 3)::the loop: 3|(- 10 (- 4 3))::turned around: 9'),
      ),
      page(
        'Who minds, and who doesn’t',
        `The problem isn’t in the rule. It’s in the method. From the top, you have to know what you’re looking for before you’ve seen it.`,
        flip(
          'From the top=“I’m looking for a sum, so first I look for a sum.” It never starts.',
          'From the bottom=“I have a sum already, and now there’s a plus. Good, that’s a longer sum.” No trouble at all.',
          code('a sum?\n  a sum?\n    a sum?\n      a sum? …'),
          code('2            a sum\n2 + 3        a longer sum\n2 + 3 + 4    longer still', [2]),
        ),
      ),
    ],
    [
      page(
        'Python’s own way out',
        `Python has had a new parser since version 3.9. It goes from the top, tries things in order and remembers what it has tried. And its grammar has rules that begin with themselves, since they’re the natural way to write a sum.

The trick: when a rule asks itself at the same place, the answer is “no” the first time. That lets another way win, say just a 2. Then the same rule is tried again, and this time the note says “a 2”, so \`2 + 3\` works. And again, until it doesn’t get any longer. It grows the answer from a small seed.`,
        strip('2|+|3|+|4', [0], 'first|second|second|third|third'),
      ),
    ],
  ),
  1730: lesson(
    [
      page(
        'One function per level is a lot',
        `C has about fifteen levels of strength. With one function for each, a plain \`2\` is handed down through fifteen functions and back up again. It works. It’s also a lot of code that says the same thing fifteen times.

In 1973, Vaughan Pratt had a better idea. Don’t put the strength into the shape of the grammar. Give each sign a number, its [[binding power]], and let one single function compare them.`,
        lengths(
          'Functions for 15 levels:15|With pulling numbers:1',
          'functions',
          'What you’d have to write for the expressions of C',
        ),
      ),
      page(
        'A tug-of-war',
        `Between two signs, there’s a number, and both of them want it. Whoever pulls harder gets it. The numbers below are the ones from the simulator.`,
        choose(
          '+ and *|* and +|- and -',
          [
            'Between {}, the 3 goes to the times. It pulls with 3, and the plus only with 2.',
            'Between {}, the 3 goes to the times again. It doesn’t matter that the plus comes later.',
            'Between {}, both signs are the same. Each pulls a bit harder to its right, with 2 against 1, so the one on the left wins.',
          ],
          (i) =>
            formula(
              [
                '2|+:pulls with 2|3|*:pulls with 3|4',
                '2|*:pulls with 4|3|+:pulls with 1|4',
                '9|-:pulls with 2|3|-:pulls with 1|4',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Two numbers, four behaviors',
        `Each sign has one number for its left and one for its right. Which of the two is higher decides how equal signs group. If the right is stronger, a chain leans to the left: \`9 - 4 - 3\` is 2. If the left is stronger, it leans to the right, as powers do.

And you’ve seen how the @ fits in anywhere. With high numbers, it grabs only its closest neighbors. With a zero on its right, it lets everything pass and takes the whole rest of the line. That’s how an assignment works, by the way: \`a = 2 + 3\` waits for the entire sum.`,
        table(
          'Sign,Left,Right,A chain groups/=,1,0,from the right/+ and -,2,3,from the left/* and :,4,5,from the left/power,7,6,from the right',
        ),
      ),
      page(
        'What the function thinks',
        `The function has a single input: how hard the sign that called it is pulling. Everything else follows from that. Here’s what goes on inside.`,
        walk(
          'Read a number=There has to be one. That’s the left side for now.|Look at the next sign=Does it pull harder than the one that called me?|If yes=Take it, and call myself for its right side. Together, that’s my new left side. Look again.|If no=It’s not for me. Hand back what I have. Somebody further out will take that sign.',
          (i) =>
            code(
              'def read(least):\n    left = number()\n    while pull[next] > least:\n        left = [left, sign, read(pull[sign])]\n    return left',
              [[1], [2], [3], [4]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The best of both',
        `Most hand-written parsers today are a mix. Statements get one function each, since they all start with their own word. Expressions get this one little loop. Minnow does it too.

A new sign then costs a single line in a table. That makes it tempting to let people invent their own signs, with their own numbers. Haskell and Swift allow it. It’s a lovely tool, and also a good way to write code that only its author can read.`,
        tiles(
          'Statements=One function for each kind. Easy to read, good messages.|Expressions=One loop and a table of numbers.|Something new=A line in the table, and you’re done.',
        ),
      ),
    ],
  ),
  1731: lesson(
    [
      page(
        'What if you may go back?',
        `So far, our parsers had to be right the first time. There’s another way: simply try. If the first way of a rule doesn’t fit, return to where you were, and try the next one. The first that fits wins, and the others are never looked at.

Rules that are meant like this are called a [[PEG|peg]]. The bar isn’t “or” anymore, it’s “or else”. One consequence is quite pleasant: there can’t be two trees for one sentence, because nobody ever asks for a second.`,
        versus(
          'Bar means “or”: All ways count; Order doesn’t matter; Two trees are possible',
          'Bar means “or else”: The first that fits; Order decides; Never two trees',
        ),
      ),
      page(
        'The order is part of the meaning',
        `In a rule like that, the order of the ways suddenly matters, and it’s easy to get wrong. Here’s the mistake that nearly everybody makes once.`,
        flip(
          'name ¦ name ( sum )=For “f ( 2 )”, the first way fits: f is a name. Finished! The rest, “( 2 )”, is left over, and nobody knows what to do with it.',
          'name ( sum ) ¦ name=The longer way is tried first. If there’s no bracket after the name, it goes back and takes the short one.',
          strip('f|(|2|)', [0], 'read|left over|left over|left over'),
          strip('f|(|2|)', [0, 1, 2, 3], 'read|read|read|read'),
        ),
      ),
    ],
    [
      page(
        'The same question, again and again',
        `Going back has a price. \`sum\` first tries “part + sum”. It reads a whole part, finds no plus, and throws everything away. Then it tries just “part”, and reads the very same part a second time. If there are brackets in it, this happens again inside, and inside that.

Each pair of brackets makes it about four times as much. With eleven words, it’s nearly ten thousand attempts, and almost all of them are repetitions.`,
        dial(
          'Pairs of brackets',
          [1, 6, 3],
          (n) =>
            `With {} ${n === 1 ? 'pair' : 'pairs'} of brackets around a 2, the parser makes **${tries(n).toLocaleString('en-US')}** attempts. The sentence has ${2 * n + 1} words.`,
          (n) => ({
            art: 'columns' as const,
            unit: '',
            say: 'Attempts for the same kind of sentence',
            bars: [Math.max(1, n - 1), n]
              .filter((k, i, l) => l.indexOf(k) === i)
              .map((k) => [`${k} deep`, String(tries(k))]),
          }),
        ),
      ),
      page(
        'Write it down once',
        `The cure is a notebook. “Rule part, at word 3: reads up to word 7.” Before you try something, look whether it’s already there. This is called [[packrat]] parsing, after the rat that never throws anything away.

There are only so many rules and so many places. So the notebook can’t get longer than one times the other, and each entry is worked out once. With five pairs of brackets, that’s 18 instead of 9,555. The price is memory: for a long file, that’s a lot of notes, and most of them are never read.`,
        compare(
          'Without notes=9,555 attempts.',
          'With notes=18 attempts, and 12 answers looked up.',
          table('Rule,word 6/sum,1024 times!!/part,2048 times!!/one,4096 times!!'),
          table('Rule,word 6/sum,once/part,once/one,once'),
        ),
      ),
    ],
    [
      page(
        'From the top, all together',
        `You now know the whole family that starts at the top. All of them ask the same question: “What should be here?” They only differ in how they answer it.

And one weakness runs through all of them. They have to commit early, sometimes after a single word. The next unit turns that around. There, the parser first collects words, and only decides when it has seen enough.`,
        cheat(
          'Reading from the top',
          'By hand: One function for each rule|One word ahead: Give each line its own first word|A rule starts with itself: Make it a loop|Many levels of signs: Numbers for how hard they pull|Not sure: Try in order, and keep notes',
        ),
      ),
    ],
  ),
} as Record<number, Told>
