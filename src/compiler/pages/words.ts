import {
  anatomy,
  branch,
  cheat,
  chips,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  labels,
  lengths,
  lesson,
  links,
  note,
  page,
  parts,
  race,
  ruler,
  runs,
  stack,
  states,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
  type Told,
} from '../../read/model.ts'

const abb = ['start:0:0|1:1.1:0|2:2.2:0|3:3.3:0*', 'start>start a b|start>1 a|1>2 b|2>3 b'] as const
const whole = [
  'start:0:0|whole:1.15:0*|point:2.3:0|part:3.45:0*',
  'start>whole digit|whole>whole digit|whole>point point|point>part digit|part>part digit',
] as const

export default {
  1710: lesson(
    [
      page(
        'Onelongrowofletters',
        `You had no trouble with that title. Your eyes found the words, although nobody marked them. For many centuries, people wrote like that, without any spaces, and readers did the cutting.

A computer opens Nel’s program and sees the same thing: a long row of characters, one after the other. It doesn’t see words, and it doesn’t see lines either. Even the line break is only another character. So before anything else can happen, somebody has to cut.`,
        strip('l|e|t|␣|b|e|a|t|s|=|1|2|⏎|f|l|a|s|h', [], 'one|||||||||||||||||eighteen'),
      ),
      page(
        'Words with a label',
        `The first desk is called the [[lexer]]. It cuts the row into pieces and writes on each piece what kind it is. A piece with its label is a [[token]], and from here on, nobody looks at single letters again.`,
        parts(
          'row',
          'let=A word that belongs to the language. You can’t use it as a name.|beats=A name. The label says “name”, and the letters come along, because somebody will need them later.|The sign “is”=For signs, the label says it all. There’s only one of each.|12=A number. Two characters, but one piece.|(end)=A last piece that isn’t in the text. It tells the next desk that nothing else is coming.',
        ),
      ),
    ],
    [
      page(
        'Spaces don’t do the cutting',
        `The obvious plan is to cut at the spaces. It fails right away. In \`flash(12)\`, there’s no space at all, and still there are four pieces. In \`"good night"\`, there’s one in the middle, and it must not be cut.

So a lexer asks something else: could the next character still belong to this piece? As long as the answer is yes, it keeps going. A bracket can’t be part of a name, so \`flash\` ends there. A space can’t either. That’s all a space does here: it ends a word, like many other characters do.`,
        table(
          'Text,At spaces,With labels/flash(12),1 piece,4 pieces/a+b,1 piece,3 pieces/a + b,3 pieces,3 pieces/“good night”,2 pieces!!,1 piece',
        ),
      ),
      page(
        'Why bother with a desk of its own?',
        `The next desk could look at the letters itself. In practice, it’s a relief for everybody if it doesn’t. Compare the rules it would need for a single line, \`let a = 1\`.`,
        flip(
          'Letters=Every rule has to say where spaces are allowed, and comments too. A simple “name, then =, then a value” drowns in special cases.',
          'Words=Spaces and comments are gone before anybody asks. The rule can say what it means.',
          code(
            'name  = letter { letter | digit }\nspace = { " " | newline | comment }\nlet   = "let" space name space "=" space value',
          ),
          code('let = "let" name "=" value'),
        ),
      ),
    ],
    [
      page(
        'What gets lost, and what shouldn’t',
        `Spaces and comments never reach the next desk. That’s fine for the lamp, because it doesn’t care. But two things have to be kept.

One is the place. Every token remembers its line and column, or nobody can ever say “line 7” in an error message. The other is the text itself, at least for tools that change your code, like the one that puts it into a tidy shape. If that tool ate your comments, you’d be rather upset.`,
        note('One token, in full', 'Kind: name|Text: beats|Line: 1|Column: 5|Before it: one space'),
      ),
    ],
  ),
  1711: lesson(
    [
      page(
        'A list that never ends',
        `Which pieces of text are whole numbers? You could start a list: 0, 1, 2, 3. It’s correct, and you’ll never finish it.

But you can describe all of them in one short sentence: a digit, and then maybe more digits. Computers have a compact way to write such sentences, the [[regular expression]]. This one is written \`\\d+\`. The first half means “a digit”, and the plus means “once or more”.`,
        anatomy('\\d:one digit, from 0 to 9|+:once or more'),
      ),
      page(
        'Three ways to combine',
        `All those cryptic patterns you’ve seen are built from three ideas. Everything else is a shortcut for one of them.`,
        parts(
          'stack',
          'One after the other=\\d\\d means a digit, then another digit. You just write them next to each other.|One or the other=if¦let means the word if, or the word let.|Again and again=a* means any number of a’s. None at all counts too.|Shortcuts=\\d is short for 0¦1¦2 and so on. x+ is short for xx*. And x? is short for “x or nothing”.',
        ),
      ),
    ],
    [
      page(
        'What a pattern can’t say',
        `“As many closing brackets as opening ones” can’t be written as a pattern. No combination of the three ideas gets there. You’d have to remember how many brackets are open, and a pattern doesn’t remember anything. It only knows where it is.

For words, that’s no loss. Numbers, names and signs don’t have to remember. As soon as something can sit inside something of its own kind, like brackets in brackets, you need more. That’s the next unit.`,
        versus(
          'A pattern can say: A digit, once or more; A quote, anything else, a quote; Two slashes, up to the end of the line',
          'It can’t say: Equally many ( and ); A comment inside a comment; The same word twice',
        ),
      ),
      page(
        'Small mistakes with big appetites',
        `A pattern does exactly what it says. That’s often more than you meant. Here are four that look right at first, or nearly so.`,
        choose(
          '".*"|"[^"]*"|\\d*|3.14',
          [
            'The pattern {} finds one piece in the line below, not two. The dot takes any character, also quotes, and the star takes as many as it can get.',
            'The pattern {} finds both texts. Between the quotes, anything is allowed except another quote.',
            'The pattern {} also fits an empty text. A lexer with this rule can find a number of length zero, again and again, and never move on.',
            'The pattern {} also fits 3x14. A dot stands for any character. For a real one, write \\. with a backslash.',
          ],
          (i) =>
            [
              strip('"|a|"|␣|+|␣|"|b|"', [0, 1, 2, 3, 4, 5, 6, 7, 8], 'one piece'),
              strip('"|a|"|␣|+|␣|"|b|"', [0, 1, 2, 6, 7, 8], 'one||||||two'),
              strip('x|y|z', [], 'here! and here! and here!'),
              strip('3|x|1|4', [0, 1, 2, 3], 'fits'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'A whole language in one card',
        `Here’s everything Minnow’s first desk has to know. Seven patterns, and that’s it. Languages you use every day have maybe thirty or forty, mostly because of different ways to write numbers and texts.

You’ll meet patterns far away from compilers too, in every search box that has a button for them. The rules are nearly the same everywhere.`,
        cheat(
          'Minnow’s words',
          'Word: let, if, else, repeat, while, fn|Name: [a-z_]\\w*|Number: \\d+|Text: "[^"]*"|Sign: <=, ==, +, (, and friends|Space: \\s+, thrown away|Comment: //.*, thrown away',
        ),
      ),
    ],
  ),
  1712: lesson(
    [
      page(
        'A pattern is a map',
        `“A digit, once or more” is a sentence. How does a machine follow it? By walking. Draw a circle for every place you can be in, and an arrow for every letter that takes you further. Start on the left. Read one letter, follow its arrow, read the next.

If the text is used up and you’re standing on a circle with a double ring, the answer is yes. If there’s no arrow for a letter, or you stop in the wrong place, it’s no. Such a map is called a [[state machine]].`,
        states(whole[0], whole[1], '', 'All numbers with or without a point'),
      ),
      page(
        'Walk 3.14',
        `Four characters, four steps. At each moment, the machine knows only one thing: which circle it’s standing on. It has already forgotten how it got there.`,
        walk(
          'Nothing read=The walk starts at “start”. This isn’t a place to stop: an empty text isn’t a number.|3=A digit leads to “whole”. If the text ended here, we’d have a number.|.=The point leads on. No double ring here, because “3.” is unfinished.|1=A digit again, and we’re in the part after the point.|4=The loop: another digit, same circle. The text is over, and there’s a double ring. Yes.',
          (i) => states(whole[0], whole[1], ['start', 'whole', 'point', 'part', 'part'][i]),
        ),
      ),
    ],
    [
      page(
        'It never turns back',
        `The nice thing about this walk is its price. One step for each letter, no matter how clever the pattern is. The machine doesn’t have to remember what it has read, and it never has to look at a letter twice.

That matters more than it seems. The first desk is the only one that touches every single character of your program. A big project has a hundred million of them. All the desks behind it only see the words.`,
        lengths(
          'Characters:100|Words:20|Statements:4',
          '',
          'For every hundred characters, there are around twenty words, and four statements. The numbers are rough, but the order never changes.',
        ),
      ),
      page(
        'A map is just a table',
        `In a program, there aren’t any circles. There’s a table with one row per circle and one column per kind of character. The whole walk is one line in a loop: look up the row and the column, and go there.`,
        dial(
          'Characters',
          '5|*50|500|5000',
          (n) =>
            `For a text with {} characters, the machine looks into the table **${n.toLocaleString('en-US')} times**. The table itself stays as small as it was: four rows, two columns.`,
          () => table(',digit,point/start,whole,–/whole,whole,point/point,part,–/part,part,–'),
        ),
      ),
    ],
    [
      page(
        'You’ve met this machine before',
        `A ticket gate is closed until you pay, and then it’s open until somebody walks through. An elevator, a washing machine, a traffic light, an order in a shop: they all have a few states and clear rules for what leads where.

Whenever a program is full of flags like “isPaid” and “isOpen” and nobody is sure which combinations can happen, draw the circles. If you can’t, that’s usually where the bug is.`,
        states(
          'closed:0:0|open:2:0*',
          'closed>open pay|open>closed walk through|closed>closed push',
          'closed',
        ),
      ),
    ],
  ),
  1713: lesson(
    [
      page(
        'Two arrows with the same letter',
        `Now for a pattern that isn’t so tidy: \`(a|b)*abb\`. Any mix of a and b, as long as it ends in abb. On the map, the first circle has two arrows for the letter a. One goes back to itself, and one moves on.

Which one is right? It depends on whether this a is the start of the ending. And you can’t know that yet. You’d have to look into the future.`,
        states(abb[0], abb[1], 'start', 'With an a, you could stay or move on.'),
      ),
      page(
        'Don’t choose',
        `The trick is almost cheeky: take both. Put a light on every circle you *could* be on. With each letter, all lights move at once. Where there’s no arrow, a light goes out.`,
        walk(
          'Start=One light, at the start.|a=Two arrows, so two lights. Maybe the ending has begun, and maybe not.|b=The first light stays at the start. The second one moves on. Still two.|b=The second light has reached the double ring. If the text ended here, it would fit.|a=The text goes on, and the light in the ring goes out. The start light splits again.',
          (i) => states(abb[0], abb[1], ['start', 'start 1', 'start 2', 'start 3', 'start 1'][i]),
        ),
      ),
    ],
    [
      page(
        'The slow way, and how it broke the internet',
        `Many programming languages do it differently. They pick one arrow, walk on, and if that ends badly, they go back and try the other. For most patterns, you’ll never notice. For some, each letter doubles the work or nearly so.

On July 2, 2019, a rule with such a pattern went out to all of Cloudflare’s machines. It was meant to spot attacks. Instead, it kept every processor busy, and for 27 minutes a good part of the web didn’t answer.`,
        columns(
          '10 letters:375|12 letters:985|14 letters:2582|16 letters:6763',
          '',
          'Visits for (a|aa)*b and a text full of a, one road at a time',
        ),
      ),
      page(
        'Same text, two ways to walk',
        `For twenty times the letter a, that same pattern costs one method thousands of times more than the other. Both give the same answer: no.`,
        race(
          'All at once:41|One road at a time:46366',
          'visits',
          'With all roads at once, there are never more lights than circles. So the work grows with the length of the text, and with nothing else.',
        ),
      ),
    ],
    [
      page(
        'Allowed to guess',
        `A map where one letter can lead to several places is called [[nondeterministic]], or NFA for short. Without such choices, it’s deterministic, a DFA. The word sounds like dice, but nothing is random. It means: “if any road leads to an end, the answer is yes.”

These maps are easy to build from a pattern, piece by piece. Walking on them takes a little bookkeeping. The next lesson does the bookkeeping in advance.`,
        versus(
          'NFA: Several arrows for one letter; Easy to build from a pattern; Small; Many lights to move',
          'DFA: One arrow for each letter; Harder to build; Can be large; One light, one step',
        ),
      ),
    ],
  ),
  1714: lesson(
    [
      page(
        'You keep meeting the same crowds',
        `Read a few texts on the map from the last lesson, and write down which circles are lit after each letter. Something odd shows up. There are only four different crowds. No matter how long the text gets, you never see a fifth.

So why work out the crowd again with every letter? Give each of them a name, note once where every letter leads, and you’re done for all time.`,
        table('Lit,Name,with a,with b/start,A,B,A/start 1,B,B,C/start 2,C,B,D/start 3,D,B,A'),
      ),
      page(
        'One light is enough again',
        `Now draw a map of the names. Every crowd becomes a single circle, and from each circle exactly one arrow leaves for each letter. No more choices. The guessing has been done, once, before anybody read a text.`,
        flip(
          'The crowd=Four circles, and up to two lights at the same time.',
          'Their names=Four circles, and always one light. Circle D is an end, because the crowd in it contains the old end.',
          states(abb[0], abb[1], 'start 1'),
          states(
            'A:0:0|B:1.2:0|C:2.4:0|D:3.6:0*',
            'A>A b|A>B a|B>B a|B>C b|C>D b|C>B a|D>B a|D>A b',
            'B',
          ),
        ),
      ),
    ],
    [
      page(
        'Ask until nobody is new',
        `The recipe is called the [[subset construction]]. Start with the crowd that’s lit at the beginning. For each letter, ask who’s lit afterward. If you’ve seen that crowd before, draw the arrow. If not, it gets a name and joins the queue.

It has to end. With four circles, there are at most sixteen different crowds, since each circle is either in or out. Usually only a few of them ever turn up.`,
        story(
          'Take a crowd=The first one is just the start.|Read a letter=Where does everybody in it go?|Known already?=Then draw an arrow to its name.|Somebody new?=Give it a name, and ask about it later.|Nobody left?=The map is finished.',
        ),
      ),
      page(
        'Sometimes it explodes',
        `Take the pattern “an a, and then exactly so many more letters”. To know whether a letter was the right one, you’d have to remember the last few letters exactly. And a map can only remember by having more circles.`,
        dial(
          'Letters after the a',
          '1|*2|4|8|10',
          (n) =>
            `With {} letters after the a, the map with crowds needs ${n + 2} circles. The one with single places needs **${(2 ** (n + 1)).toLocaleString('en-US')}**.`,
          (n) => ({
            art: 'columns' as const,
            unit: '',
            say: 'Circles on the map',
            bars: [
              ['Crowds', String(n + 2)],
              ['Single', String(2 ** (n + 1))],
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'Work now, or work later',
        `This is a trade you’ll meet all over computing. Do the thinking once, in advance, and keep the result in a table. Or think each time, and keep nothing.

A lexer is a clear case. The patterns of a language are fixed for years, and each program has to be read letter by letter. So tools such as \`flex\` build the table when the compiler itself is built. A search tool gets a new pattern from you every minute. Some of them build only the part of the table that the text really visits.`,
        compare(
          'Think in advance=One table, made once. Then one lookup per letter.',
          'Think on the way=No table. But for every letter, all lights have to be moved.',
          runs('Table:build build build -|Text:- - - go', [], true),
          runs('Table:- - - -|Text:go go go go', [], true),
        ),
      ),
    ],
  ),
  1715: lesson(
    [
      page(
        'Two circles, one answer',
        `Maps that come from a recipe tend to be too big. Look at A and C in the drawing. They’re different circles with different histories. But whatever text you read from now on, starting at A or starting at C ends the same way.

If nobody can ever tell them apart, why keep both? This is the whole idea behind making a map smaller: only the future counts.`,
        states(
          'A:0:0|B:1.3:0|C:0:1.1|D:1.3:1.1|E:2.6:0*|F:2.6:1.1*',
          'A>B a|A>C b|B>D a|B>E b|C>B a|C>C b|D>D a|D>E b|E>F a|E>B b|F>F a|F>B b',
          'A C',
        ),
      ),
      page(
        'How to prove that two are different',
        `To show that two circles differ, a single text is enough: one that ends well from the first and badly from the second. If no such text exists, they’re the same.`,
        choose(
          'A and E|A and B|A and C',
          [
            '{} are different, and you don’t even need a letter. One of them is an end, and the other isn’t.',
            '{} are different. Read a single b: from A you land on C, which isn’t an end. From B, you land on E, which is.',
            '{} are the same. You can try for the rest of your life and won’t find a text that separates them.',
          ],
          (i) =>
            note(
              ['Text: nothing at all', 'Text: b', 'Text: any'][i],
              ['From A: no|From E: yes', 'From A: no|From B: yes', 'From A: the same|From C: the same'][
                i
              ],
            ),
        ),
      ),
    ],
    [
      page(
        'Split only when you have to',
        `Trying all texts isn’t a plan, since there’s no end to them. The usual way goes backward. Start by assuming that all circles are the same, except that ends aren’t like the others. That makes two groups.

Then look for a reason to split. Does a letter take two members of one group into different groups? Then they can’t belong together. Split, and look again. When no reason is left, every group becomes one circle.`,
        links('A B C D|E F', 'A C|B D|E F', '0>0|0>1|1>2', 'First guess|After looking at b', [0, 1]),
      ),
      page(
        'What a smaller map is worth',
        `The walk doesn’t get quicker. It’s still one step for each letter. What shrinks is the table, and that’s worth more than it sounds.`,
        parts(
          'grid',
          'Memory=A table for a real language can have hundreds of rows. Every circle you save is a row less.|Speed after all=A small table fits into the quickest memory of the processor. A large one doesn’t.|A fingerprint=For each pattern, there’s exactly one smallest map. If two patterns lead to the same one, they mean the same.|Readability=Three circles fit into your head. Six don’t.',
        ),
      ),
    ],
    [
      page(
        'Are these two patterns the same?',
        `That fingerprint is quite a gift. Take \`a+\` and \`aa*\`. They look different, but do they accept the same texts? For programs in general, nobody can answer such a question. There are proofs that it can’t be done.

For patterns, it’s easy. Build both maps, shrink both, and compare. If the drawings match, no text in the world can tell the patterns apart. It’s one of the rare places in computing where “are these the same?” has a clean answer.`,
        compare(
          'a+=One a, or more.',
          'aa*=One a, then any number.',
          states('A:0:0|B:1.2:0*', 'A>B a|B>B a'),
          states('A:0:0|B:1.2:0*', 'A>B a|B>B a'),
        ),
      ),
    ],
  ),
  1716: lesson(
    [
      page(
        'Is “iffy” an if?',
        `Nel names a variable \`iffy\`. The first two letters are \`if\`, and \`if\` is a word of the language. Should the lexer cut after two letters?

Of course not. But “of course” isn’t a rule. The rule that nearly all languages use is called [[maximal munch]]: take as many characters as you can, as long as they still make one word. With \`iffy\`, the word “if” could stop after two letters. A name can go on for four. Four wins.`,
        strip('i|f|f|y', [0, 1, 2, 3], 'if|stops here||a name goes on'),
      ),
      page(
        'And if two are equally long?',
        `With \`if\` alone, both rules take two characters: the word \`if\`, and the rule for names. Length can’t decide. So there’s a second rule for the tie: the one that’s written first wins.`,
        walk(
          'iffy=Word: 2 characters. Name: 4. The name wins by length.|if=Word: 2 characters. Name: 2. A tie, so the order decides, and words are listed first.|if2=Word: 2 characters. Name: 3. The name wins again.|Two signs=The sign <: 1 character. The sign <=: 2. Two signs that share a beginning are no problem at all.',
          (i) =>
            table(
              [
                'Rule,takes/the word if,2/a name,4!!',
                'Rule,takes/the word if,2!!/a name,2',
                'Rule,takes/the word if,2/a name,3!!',
                'Rule,takes/less,1/less or equal,2!!',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The hungry rule has its victims',
        `“As long as possible” is simple, and now and then it’s wrong. In C, \`a---b\` is read as \`a-- - b\`, because the lexer grabs two minus signs first.

The most famous victim was C++. For years, \`list<list<int>>\` was an error. The two brackets at the end were read as \`>>\`, a sign of its own. People had to put a space in between, and beginners had no chance of guessing why. Since 2011, the parser is allowed to split the sign again.`,
        compare(
          'What you meant=Two brackets that close two lists.',
          'What was read=One sign for shifting bits, and a very long error message.',
          chips('list|<|list|<|int|>|>', [5, 6]),
          chips('list|<|list|<|int|>>', [5]),
        ),
      ),
      page(
        'Going back one step',
        `“As long as possible” means that a lexer sometimes walks too far. It has to remember the last place where it could have stopped.`,
        flip(
          'Going on=Reading 12..20: after “12”, the machine passes a point. Maybe this is 12.5? It walks on, but remembers that stopping after 12 would have been fine.',
          'Going back=Another point. That can’t be a number. So it returns to the last good place, cuts there, and the two points are read as a sign of their own.',
          strip('1|2|.|.|2|0', [0, 1, 2], '|good so far|maybe?'),
          strip('1|2|.|.|2|0', [0, 1], '|cut here|a new piece'),
        ),
      ),
    ],
    [
      page(
        'Your own lexer, in four rules',
        `You now know everything a real lexer does. Many compilers don’t even use a generated table. Their lexer is written by hand, as one big “what’s the next character?”. The rules are still these.

Next, there’s one language feature that breaks the neat picture. It’s the one where the *missing* characters matter.`,
        cheat(
          'Cutting text into words',
          'One pattern for each kind: Word, name, number, text, sign, space|Longest wins: iffy is a name|First one wins a tie: if is a word|Nothing fits? Report that character, skip it, carry on|Always keep: Kind, text, line and column',
        ),
      ),
    ],
  ),
  1717: lesson(
    [
      page(
        'Brackets you can’t see',
        `In Python, you write no brackets around a block. You move the lines to the right, and that’s it. In 1966, Peter Landin suggested this for a language that never got a compiler, and called it the [[offside rule]].

For a lexer, it’s a strange wish. Spaces were the one thing it could always throw away. Now they carry meaning, but only at the beginning of a line, and only compared with the line above.`,
        compare(
          'With brackets=The structure is in the signs. The spaces are just polite.',
          'With spaces=The structure is in the spaces. There’s nothing else.',
          code('while (fog) {\n  if (near) {\n    flash(3);\n  }\n}'),
          code('while fog:\n    if near:\n        flash(3)'),
        ),
      ),
      page(
        'Invisible words',
        `Python’s lexer solves it with a trick. It invents two tokens that aren’t in the text, INDENT and DEDENT. The next desk treats them like an opening and a closing bracket, and never learns that there weren’t any.`,
        walk(
          'while fog:=No spaces in front, and the pile says 0. Nothing to report.|if near:=Four spaces. That’s more than 0, so an INDENT goes out, and the 4 goes onto the pile.|flash(3)=Eight spaces, more than 4. Another INDENT, and the 8 goes on top.|ring(bell)=Four spaces, less than 8. The 8 comes off the pile, and a DEDENT goes out. Now the top says 4, and that matches.',
          (i) => stack(['0', '4|0', '8|4|0', '4|0'][i], 0),
        ),
      ),
    ],
    [
      page(
        'One line can close several blocks',
        `After two levels, a line may go straight back to the left edge. Then two blocks end at once. With brackets, you’d see two of them. Here, the lexer has to send two DEDENTs before the line itself. It takes numbers off the pile until the top is no longer too large.

And if the line lands between two depths, say with six spaces when only 0, 4 and 8 are open? Then nobody knows which block it belongs to. Python refuses, and it’s right to.`,
        table(
          'Line,Spaces,Pile before,Sent/1,0,0,–/2,4,0,INDENT/3,8,4 on 0,INDENT/4,0,8 on 4 on 0,DEDENT DEDENT!!',
        ),
      ),
      page(
        'So where’s the catch?',
        `The pile is new. All the maps in this unit could only remember which circle they’re on. A pile can grow as high as it likes. Strictly speaking, no pattern in the world can do this job.`,
        choose(
          'A name|A number|Indentation|Brackets',
          [
            'For {}, a map with circles is enough. It never matters how many letters came before.',
            'For {}, a map is enough too. After the point, it’s a different circle, and that’s all it has to know.',
            'For {}, you need a pile. The question is always how deep the last few levels were.',
            'For {}, you need one as well. That’s why they aren’t the lexer’s job at all.',
          ],
          (i) =>
            i < 2 ? states('A:0:0|B:1.2:0*', 'A>B a|B>B a', 'B') : stack(i === 2 ? '8|4|0' : '(|(|{', 0),
        ),
      ),
    ],
    [
      page(
        'The first desk, all together',
        `Letters come in. Patterns say which pieces exist. A map walks along them, one step per letter. The longest piece wins, and the first rule decides a tie. A small pile takes care of the spaces, if your language wants that.

Out comes a row of words with labels, and the letters are history. Now somebody has to find out whether those words make a sentence.`,
        story(
          'Letters=One long row.|Patterns=What may a word look like?|A map=One step for each letter.|Longest first=Cut as late as possible.|Tokens=Kind, text, line and column.',
        ),
      ),
    ],
  ),
} as Record<number, Told>
