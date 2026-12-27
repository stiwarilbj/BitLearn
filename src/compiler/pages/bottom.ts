import {
  branch,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  lengths,
  lesson,
  links,
  machine,
  note,
  page,
  parts,
  runs,
  stack,
  states,
  steps,
  story,
  strip,
  table,
  tiles,
  twig,
  versus,
  walk,
  type Told,
} from '../../read/model.ts'
import { trees } from '../made.ts'

export default {
  1732: lesson(
    [
      page(
        'Like a detective, not like a fortune teller',
        `A parser from the top says: “This will be a sum. Let’s see.” It has to make a claim before it has seen much. The other school works like a detective. It collects words, looks at what it has, and only says “these three belong together” once all three are on the table.

The tree grows the other way around, too. First come the leaves, then the small branches, and the root is last. That’s why it’s called [[bottom-up]] parsing.`,
        versus(
          'From the top: What should be here?; The root comes first; Decides early; Easy to write by hand',
          'From the bottom: What could this become?; The leaves come first; Decides late; Usually made by a tool',
        ),
      ),
      page(
        'Two moves are enough',
        `The parser has a pile and a row of words. At any moment, it does one of two things. Take the next word and lay it on the pile: that’s a [[shift]]. Or fold what’s on top into something bigger: a [[reduce]].`,
        walk(
          'Take=The 2 goes on the pile.|Fold=A number can become a part, and a part can become a sum.|Take twice=The plus and the 3 go on top.|Fold=The 3 becomes a part.|Fold=Sum, plus and part on top: that’s a bigger sum. Three things leave the pile, and one comes back.',
          (i) => stack(['2', 'sum', 'sum|+|3', 'sum|+|part', 'sum'][i], [0, 0, 2, 2, 0][i]),
        ),
      ),
    ],
    [
      page(
        'The whole difficulty in one moment',
        `On the pile lies “sum + part”, and it could be folded. You also could wait. In \`2 + 3\`, folding is right. In \`2 + 3 * 4\`, it’s a dead end: once the 3 is inside the sum, the times has nobody to multiply.

Everything about this method comes down to that one question: fold now, or wait? In most cases, a look at the next word settles it. A person sees that at once. The clever part is to teach it to a machine for any grammar, without trying things out.`,
        branch(
          '“sum + part” is on top. What’s next?{*~Wait, the part isn’t finished;+, end~Fold it into a sum}',
        ),
      ),
      page(
        'The tree, from its leaves up',
        `Watch the pieces grow together. At every point, the pile is a row of small finished trees, and each fold ties a few of them into one.`,
        choose(
          'at the start|in the middle|at the end',
          [
            'Here’s the pile {}: three leaves that don’t know each other.',
            'Here’s the pile {}: the 3 and the 4 have found each other. The 2 is still waiting.',
            'Here’s the pile {}: one single tree. Its root was made last of all.',
          ],
          (i) => twig(['2|3|4', '2|(* 3 4)', '(+ 2 (* 3 4))'][i]),
        ),
      ),
    ],
    [
      page(
        'Why anybody wants this',
        `It’s harder to understand, and you’d never write it by hand. So why bother? Because it can do more. Rules that start with themselves are no problem at all: “a sum is a sum, a plus and a part” is exactly what lies on the pile. Lines that begin alike aren’t one either, since nobody has to choose at the beginning.

You write the rules the way they’re most natural, and a tool does the rest. That’s how PostgreSQL reads your SQL to this day: with a grammar of many thousand lines, and a parser made by Bison.`,
        links(
          'Starts with itself|Two lines begin alike|One word ahead is too little|Good error messages',
          'From the top|From the bottom',
          '0>1|1>1|2>1|3>0',
          'If you have …|… it’s easier',
        ),
      ),
    ],
  ),
  1733: lesson(
    [
      page(
        'A finger on the page',
        `When you follow a recipe, you keep a finger on the line where you are. Above it is done, below it is still to come. A parser from the bottom does the same with its rules. It puts a dot in them.

“sum → sum + • part” means: I’ve seen a sum and a plus, and if a part comes now, this rule is complete. A rule with such a dot is called an [[item]].`,
        steps('sum → • sum + part|sum → sum • + part|sum → sum + • part|sum → sum + part •'),
      ),
      page(
        'Many fingers at once',
        `At the beginning, the parser doesn’t know which rule it’s in. So it keeps a finger in every rule that’s still possible. You know this trick from the lights on the map, two units ago.`,
        parts(
          'stack',
          'text → • sum=We’re looking for a sum. That’s the task.|sum → • sum + part=A sum can start with a sum, so this one is possible.|sum → • part=It can also be just a part. This one, too.|part → • number=And a part can start with a number. So if a number comes now, this is the finger that moves.',
        ),
      ),
    ],
    [
      page(
        'Complete, or not yet?',
        `If the dot has reached the end, the rule is complete, and its words can be folded. If it’s in the middle, something is still missing.

In the simulator, two of the eight situations had both at once. After “part”, one rule was complete: \`sum → part •\`. Another could go on: \`part → part • * number\`. That’s the moment from the last lesson, only that now a machine can see it coming. It knows where to be careful, before it has read a single text.`,
        code(
          'sum  → part •             complete: fold\npart → part • * number    could go on: wait for *',
          [0],
          'Both fingers are on the same page. The next word decides.',
        ),
      ),
      page(
        'Which rules join in?',
        `If the dot stands in front of a name, everything that this name can start with is possible as well.`,
        flip(
          'Before=The dot stands in front of part. That’s all we know so far.',
          'After growing=A part can start with a part or with a number. So those rules join in, with the dot at the very beginning.',
          code('sum  → sum + • part'),
          code('sum  → sum + • part\npart → • part * number\npart → • number', [1, 2]),
        ),
      ),
    ],
    [
      page(
        'There are only so many',
        `A rule with three words has four places for a dot. With four rules, that makes perhaps a dozen dotted rules. Every situation is a selection of those, so there can’t be endlessly many situations.

That’s a small sentence with a big consequence. A text can be a million words long, and still, the parser will only ever be in one of a handful of places. And if there are only a few, we can draw them all.`,
        lengths(
          'Words in the text:1000000|Situations:8',
          '',
          'The text grows, and the number of situations doesn’t. This is true for our rules for sums.',
        ),
      ),
    ],
  ),
  1734: lesson(
    [
      page(
        'Draw every situation once',
        `Start with the first situation. For each word that could come next, move the dots and see where you end up. If you’ve been there before, draw an arrow back. If not, it’s a new circle, and you ask about it later.

Haven’t we done this already? Yes. It’s the same recipe as the one for crowds in the unit about words. Back then, circles were sets of lights. Now they’re sets of dotted rules.`,
        states(
          '0:0:0|1:1.2:0|3:0:1|2:2.4:0|4:3.6:0',
          '0>1 sum|0>3 number|1>2 +|2>4 number',
          '0',
          'The whole map for sum → sum + number | number',
        ),
      ),
      page(
        'What a circle remembers',
        `A circle doesn’t remember the whole past. It only stands for the part of it that matters for what’s next. Compare three texts of different lengths.`,
        choose(
          'after 2|after 2 + 3|after 1 + 1 + 1 + 1',
          [
            'The parser stands on circle 1 {}. It has a sum, and a plus could follow.',
            'It stands on circle 1 again {}. A sum is a sum, no matter how it was made.',
            'And circle 1 once more {}. How long it took to get here makes no difference to what can come next.',
          ],
          (i) =>
            states(
              '0:0:0|1:1.2:0|2:2.4:0',
              '0>1 sum|1>2 +',
              '1',
              ['Pile: sum', 'Pile: sum, made of three words', 'Pile: sum, made of seven words'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'So why is there a pile?',
        `The map alone would only be good for words, not for sentences. With brackets, you’d come back out of them and wouldn’t know where you came from. That’s why every word on the pile carries the number of its circle.

When three things are folded, they leave the pile, and below them lies the circle where they began. From there, you follow the arrow with the new name. It’s like walking into a side street, and finding your way back by the number on the corner.`,
        table('On the pile,Its circle/start,0/sum,1/+,2/number!!,4!!'),
      ),
      page(
        'Small rules, big maps',
        `The map can get large. How large depends only on the language, and not at all on the programs people write in it. Turn the wheel.`,
        dial(
          'Kind of language',
          '1|*2|3',
          (n) =>
            [
              '',
              'Level {}: only plus signs. **5 circles**, which you could draw on a napkin.',
              'Level {}: plus, and brackets. **9 circles**.',
              'Level {}: a real language like C. **Several hundred circles**. Nobody draws that one, and nobody has to.',
            ][n],
          (n) => ({
            art: 'columns' as const,
            unit: '',
            say: 'Circles on the map',
            bars: [
              ['plus', '5'],
              ['brackets', '9'],
              ['C', '350'],
            ].slice(0, n) as [string, string][],
          }),
        ),
      ),
    ],
    [
      page(
        'An idea from 1965',
        `Donald Knuth described this method and proved something remarkable about it. If a language can be read from left to right without ever going back, with a look at a few words ahead, then this kind of parser can do it. It’s called [[LR|lr]]: it reads from the left, and folds from the right.

There was just one problem. The maps were far too big for the computers of the day. It took a few more years until somebody found out how to make them smaller, and then it conquered the world. We’ll get to that in two lessons.`,
        note(
          'The LR recipe',
          'Prepare: draw the map, once per language|Read: follow the arrows|Rule complete: fold, and step back|Cost: one short look per word',
        ),
      ),
    ],
  ),
  1735: lesson(
    [
      page(
        'From a map to a grid',
        `You know what comes next, because it’s what we did with the map for words. We write it as a table. One row for each circle, one column for each word that can come.

This time, there are two tables. The first says what to do: take the word and go to circle 5, or fold a rule. The second is needed after a fold. It says where the arrow with the new name leads.`,
        compare(
          'What to do=Row: my circle. Column: the next word.',
          'Where to go=Row: the circle below. Column: the new name.',
          table('Circle,number,+,the end/0,take 3,–,–/1,–,take 4,done/3,–,fold,fold'),
          table('Circle,sum,part/0,1,2/4,–,7'),
        ),
      ),
      page(
        'One fold in slow motion',
        `Taking a word is easy. Folding has a few parts, and it’s worth seeing them one by one. This is the end of \`2 + 3\`.`,
        walk(
          'Look=We’re on circle 7, and the grid says: fold “sum + part” into a sum.|Take away=Three words leave the pile, together with their circles.|Look below=Now circle 0 is on top. That’s where this sum began.|Go on=Row 0, column sum: circle 1. The sum goes on the pile, with a 1 on it.',
          (i) =>
            stack(
              ['start 0|sum 1|+ 4|part 7', 'start 0', 'start 0', 'start 0|sum 1'][i],
              [3, 0, 0, 1][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The machine doesn’t know what it’s reading',
        `Think about how little happens here. A look into a grid, a number on a pile, and again. There’s no word like “sum” in the program, and no idea of what a bracket is. And still, it can read any language you have a grid for.

It’s quick as well. Every word is taken exactly once. Every fold makes the pile shorter or gives something a better name. So twice as much text takes twice as long, and not more. For the parsers that try and go back, you couldn’t promise that.`,
        columns('1,000 words:1|2,000 words:2|4,000 words:4', '×', 'Time for longer and longer texts'),
      ),
      page(
        'Yacc and its children',
        `In 1975, Stephen Johnson at Bell Labs wrote a tool that makes these grids. He called it Yacc, for “yet another compiler-compiler”.`,
        parts(
          'row',
          'Your rules=You write down the grammar, and next to each rule what should happen when it’s folded.|The tool=It draws the map, fills in the grids, and complains about every cell that would have two entries.|C code=Out comes a file full of numbers with a small loop at the end. You’ve just run one like it.',
        ),
      ),
    ],
    [
      page(
        'What’s written next to the rules',
        `A parser that only says yes or no would be a waste. So each rule comes with a bit of code that runs when it’s folded. \`$1\` is what the first thing on the pile was worth, \`$3\` the third, and \`$$\` is what the new one is worth.

With numbers, this gives you a calculator in three lines. In a compiler, it builds the tree. The pile of trees that you made by hand two lessons ago is nothing else.`,
        code(
          'sum  : sum "+" part    { $$ = $1 + $3; }\n     | part            { $$ = $1; }\n     ;\npart : NUMBER          { $$ = $1; }\n     ;',
          [0],
          'The way it looks in Yacc and Bison',
        ),
      ),
    ],
  ),
  1736: lesson(
    [
      page(
        'When the cell has two entries',
        `The tool fills in the grid, and in one cell, it wants to write “take” and “fold”. Now what? That’s a [[conflict]], and every user of a parser tool has met it. The message is short and a bit scary: “1 shift/reduce conflict”.

There can be two reasons. Either the grammar really allows two trees, and then somebody has to choose. Or the grammar is fine, and the tool just doesn’t look closely enough.`,
        branch(
          'Two entries in one cell{really two trees~Decide who’s stronger, or change the rules;just one tree~Use a method that looks closer}',
        ),
      ),
      page(
        'Four ways to look',
        `Say a rule is complete, and the next word is \`+\`. Should it be folded? The four methods differ only in how carefully they answer that.`,
        parts(
          'stack',
          'LR(0)=“The rule is complete, so I fold.” It doesn’t look at the next word at all.|SLR=“Can a + ever follow this name, anywhere in the language? Then I fold.” Better, but it mixes up different places.|LALR=“Can a + follow this name here, on this circle?” That’s usually good enough. Circles that look alike are shared.|LR(1)=“Can a + follow it here, given how I got here?” The most careful one. It needs its own circle for each past that matters.',
        ),
      ),
    ],
    [
      page(
        'The compromise that won',
        `The careful method, LR(1), makes no mistakes, but its maps explode. For a language like C, it needs about 1,600 circles instead of 350, and in 1970 nobody had memory for that.

In 1969, Frank DeRemer found the trick: merge all circles that differ only in what may follow. The map becomes as small as the simplest one, and nearly all real languages still fit. That’s [[LALR|lalr]], and it’s what Yacc uses. Only very odd rules, like the twins in the simulator, need more.`,
        table(
          'Language,LALR,LR(1)/Assignments,10 circles,14 circles/Brackets,6 circles,10 circles/Twins,13 and a clash!!,14 circles',
        ),
      ),
      page(
        'What a clash usually means',
        `The message of the tool only gives numbers of circles, and that’s not much help. Here’s how to read the three kinds you’ll see most often.`,
        choose(
          'two trees for a sum|the lonely else|two names for the same thing',
          [
            'It’s {}: “e + e” is complete, and a sign is coming. Give the signs a strength.',
            'It’s {}: the inner if could be complete, and an else is coming. Taking it is right, and that’s what the tools do if you say nothing.',
            'It’s {}: two rules are complete at the same time, both made of a single name. The rules have to change, because no strength in the world will help.',
          ],
          (i) =>
            code(
              [
                'e → e + e •          fold\ne → e • + e          or wait?',
                'line → if e line •              fold\nline → if e line • else line    or wait?',
                'type  → name •       fold to this\nvalue → name •       or to that?',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Don’t look away',
        `If you ignore a clash, the tool picks something: it prefers to wait, and among two folds, it takes the rule that’s written first. Sometimes that’s what you wanted. Sometimes, a program is read differently from what the manual says, and nobody notices for years.

So write down your decision. In Yacc and Bison, that’s one line per level, from weak to strong. It looks like a small note, and it’s part of the language.`,
        code(
          '%left  "+" "-"      weaker\n%left  "*" "/"      stronger\n%right "^"          strongest, from the right',
          [],
          'Three lines settle every argument about who goes first.',
        ),
      ),
    ],
  ),
  1737: lesson(
    [
      page(
        'Nobody writes correct programs',
        `At least not while typing. A compiler sees broken text most of the time: a line that’s half finished, a bracket that’s still missing. The easy way is to stop at the first mistake and say so.

That was fine when a run took a second. When it took a night, people wanted to hear about *all* mistakes in the morning. And today, your editor marks them while you type. It can’t stop reading just because line 3 is odd.`,
        runs('Stop:ok ok ✗ - - -|Go on:ok ok ✗ ok ✗ ok', [2, 4], true),
      ),
      page(
        'One mistake, five messages',
        `Going on has a danger. After a mistake, the parser is lost, and suddenly everything looks wrong to it. This was one single slip in one line.`,
        flip(
          'Just go on=The parser expected a bracket, didn’t get one, and carries on in the middle of nowhere. Each following word is a new surprise.',
          'Skip to the next line=It gives up on this line, looks for a place it knows, and starts fresh. One message, and it’s the right one.',
          code(
            'line 2: “)” is missing before “2”\nline 2: No line can start with “2”\nline 2: No line can start with “+”\nline 2: No line can start with “1”\nline 2: No line can start with “)”',
            [0],
          ),
          code('line 2: “)” is missing before “2”', [0]),
        ),
      ),
    ],
    [
      page(
        'The three habits',
        `Skipping to a safe place has a wonderful name: [[panic mode]]. It’s simple and never goes on forever. Its weakness is that it may skip over a second mistake. For a small slip, it’s nicer to pretend that the missing word was there. A closing bracket, for instance, is nearly always just forgotten.

And the third habit is modesty: one complaint per line is enough. If the first one was wrong, the others are wrong too. You’ve seen that none of the three is enough by itself.`,
        tiles(
          'Pretend=“Let’s say there was a ).” Loses nothing, but it can guess wrong.|Skip=On to the next line, or the next }. Always works, but it may miss something.|Be quiet=No second complaint about the same spot.',
        ),
      ),
      page(
        'Where’s a safe place?',
        `A good stopping point is a word that can’t be in the middle of anything. The more of those a language has, the better its compiler can recover.`,
        choose(
          'the next line|the next }|a word like let',
          [
            'With {}, you’re back quickly. It’s right for languages where a line is a sentence.',
            'With {}, you leave the whole block. That’s good if the mistake was in the head of a loop.',
            'With {}, you can be sure: it never stands inside an expression. It’s one more reason for door signs.',
          ],
          (i) =>
            strip(
              ['let|x|=|)|↵|dark|(|1', 'if|)|{|dark|}|flash|(|2', 'let|x|=|(|let|y|=|3'][i],
              [[4], [4], [4]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A tree with a hole in it',
        `There’s one more step. Modern parsers don’t only report the mistake. They build a tree anyway, with a mark that says “something’s broken here”. Everything around it is fine and can be used.

That’s what makes your editor feel alive. You’re in the middle of a line that makes no sense yet, and it can still color the rest, fold blocks and suggest names. Behind that is a parser that has learned to live with half a sentence.`,
        twig(
          '(program (let fog 3) (flash ?) (let gap 1))::One line is broken. Its neighbors don’t care.',
          '?',
        ),
      ),
    ],
  ),
  1738: lesson(
    [
      page(
        'Sixty times a second',
        `When you press a key, the letter has to appear right away. For a screen that shows sixty pictures a second, there are 16 milliseconds from one to the next. In that time, the editor would also like to have a fresh tree, to color your text correctly.

A file with ten thousand lines takes longer than that, if you read it from the beginning each time. And why should you? You’ve changed one letter.`,
        lengths(
          'From one picture to the next:16|Reading a huge file again:60|Reading what changed:1',
          'ms',
          'Rough numbers. The last one hardly depends on the size of the file.',
        ),
      ),
      page(
        'One path, not the whole tree',
        `Say you change a 3 into a 4 somewhere in the middle. Which parts of the tree does that touch, and which don’t even notice?`,
        walk(
          'The leaf=The number itself. It’s a different one now.|Its parent=The line that contains it. One of its parts is new, so it’s new as well.|Up to the top=And so on, to the root. That’s one path through the tree.|Everything else=Hangs on that path untouched. It’s taken over as it is, no matter how big it is.',
          (i) =>
            twig(
              '(program (let fog 3) (flash (+ fog 1)) (dark gap))',
              ['3', '3 let', '3 let program', 'flash dark'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The most expensive key',
        `Most edits are cheap. A few aren’t. Delete the \`}\` of a function, and everything below suddenly belongs to that function. Type a quotation mark, and in some languages, the rest of the file turns into a text.

You’ve seen this in your editor: for a moment, all colors change, and when you type the second quotation mark, they come back. It isn’t a bug. It’s the honest answer to “what would this mean if you stopped now?”. Editors add the closing one for you, and that also saves their parser a lot of work.`,
        trees(
          ['repeat 2 {\n  flash(1)\n}\ndark(1)', 'with the }'],
          ['repeat 2 {\n  flash(1)\ndark(1)\n}', '} one line later'],
        ),
      ),
      page(
        'Which parts can stay?',
        `The parser has to be careful here. An old part of the tree can only be used again if two things are true.`,
        parts(
          'stack',
          'None of its words changed=Not a single letter inside it. Then it would look the same if you read it again.|The word after it is the same=Because the parser had peeked at it. After a 2, a plus or a * makes a difference.',
        ),
      ),
    ],
    [
      page(
        'Who does this?',
        `[[Incremental parsing|incremental parsing]] is an old idea, and for a long time hardly anybody used it. Then a tool called Tree-sitter made it popular. It takes a grammar, makes an LR parser from it, and that parser can both update an old tree and live with mistakes. Many editors color code with it, and GitHub finds the functions in your files with it.

With that, we’re done with sentences. Whatever the text was, there’s a tree now. From here on, nobody looks at brackets or commas again. The question changes from “is this a sentence?” to “what does it mean?”.`,
        cheat(
          'Reading from the bottom',
          'Two moves: Take a word, or fold what’s on top|Dots: How much of each rule has been seen|A map: All situations, drawn once|Two entries: Decide who’s stronger|After a mistake: Pretend, skip, be quiet|After an edit: Only one path is new',
        ),
      ),
    ],
  ),
} as Record<number, Told>
