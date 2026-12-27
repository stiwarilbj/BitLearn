import {
  branch,
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  lesson,
  links,
  nest,
  note,
  page,
  parts,
  stack,
  states,
  steps,
  table,
  tiles,
  twig,
  versus,
  walk,
  type Told,
} from '../../read/model.ts'
import { tree } from '../made.ts'

const catalan = [1, 1, 1, 2, 5, 14, 42, 132, 429, 1430, 4862]

export default {
  1718: lesson(
    [
      page(
        'Words alone aren’t enough',
        `“flash ( 3 )” is something Nel’s lamp can do. “( flash 3 )” has the same four words, and it’s nonsense. The lexer is happy with both. Whether words stand in an order that makes sense is a question for the second desk.

It needs a description of all good sentences. Again, there’s no end to them, and again a list won’t do. What helps is a set of rules called a [[grammar]].`,
        code(
          'line   → name = value\nline   → flash ( value )\nvalue  → number\nvalue  → name',
          [1],
          'Read the arrow as “can be”. A line can be the word flash, a bracket, a value and another bracket.',
        ),
      ),
      page(
        'Names and words',
        `In a grammar, there are two kinds of things. Some appear in the final text, exactly as they are. Others are only names for parts, and each has rules that say what it may be replaced with.`,
        parts(
          'grid',
          'line, value=Names for parts. You’ll never see them in a program. Each one has a rule, and gets replaced.|flash, (, )=Real words. They stay as they are, and nothing is ever done to them.|number, name=Also real words, but a whole kind of them. The lexer has already sorted them.|→ and ¦=“Can be” and “or”. The arrow and the bar belong to the grammar, not to the language it describes.',
        ),
      ),
    ],
    [
      page(
        'The trick is in the mirror',
        `The rules you just used had the word \`signal\` on both sides. A signal can be a flash, followed by a signal. That sounds like a definition that forgot to define anything, and it would be, if there weren’t a way out: a signal can also be just a flash.

That one trick gives you sentences of any length from a handful of rules. It works like two mirrors facing each other. As long as one way leads out, everything in between is allowed to refer to itself.`,
        nest('signal:( signal ) signal|signal:( signal ) signal|signal:flash signal|flash:the way out'),
      ),
      page(
        'What repeats, and how',
        `A rule can mention itself in different places, and the place decides what kind of sentences you get. Three of them matter.`,
        choose(
          'At the end|In the middle|Twice|Nowhere',
          [
            '{} of the rule, it makes a row: flash, flash, flash, as many as you like.',
            '{}, with something on both sides, it makes nested things. For every opening bracket, there’s a closing one.',
            '{} in the same rule, it makes branches. That’s where things get powerful, and also where trouble starts.',
            '{} means that the list of sentences is finite. You could print them all.',
          ],
          (i) =>
            twig(
              [
                '(Row flash (Row flash (Row flash)))',
                '(Nested :( (Nested :( (Nested flash) :)) :))',
                '(Sum (Sum 1) + (Sum 2))',
                '(Line flash)',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Rules for people, rules for machines',
        `Linguists had similar rules for English in the 1950s. Noam Chomsky sorted grammars into levels, from simple to wild. The kind we use here is called [[context-free]]: a name may be replaced wherever it stands, no matter what its neighbors are.

English turned out to be too slippery for that. Programming languages are a perfect match, because somebody can design them that way. In 1960, the language ALGOL was described with exactly such rules. Nearly every language since then has had a page like it in its manual.`,
        table(
          'What,Remembers,Good for/Patterns,one place,words/Context-free rules,a pile,sentences/More than that,anything,“is this name known?”',
        ),
      ),
    ],
  ),
  1719: lesson(
    [
      page(
        'From one name to a sentence',
        `Start with the name \`sum\`. Pick a name in your line, replace it with one of its ways, and repeat until only real words are left. This walk from a name to a sentence is called a [[derivation]].

For \`2 + 3\`, it takes four steps after the first. Each line is a little less abstract than the one before.`,
        steps('sum|sum + part|part + part|2 + part|2 + 3'),
      ),
      page(
        'Who made whom?',
        `The lines show what happened, but not who came from whom. So draw it differently. Whenever a name is replaced, hang its parts below it.`,
        walk(
          'sum=Only a name. Everything still has to grow.|sum + part=The name is still there, and three parts hang below it.|part + part=On the left, the small sum turns out to be just one part.|2 + 3=Both parts become numbers. Read the ends from left to right, and there’s your sentence.',
          (i) =>
            twig(
              ['Sum', '(Sum Sum + Part)', '(Sum (Sum Part) + Part)', '(Sum (Sum (Part 2)) + (Part 3))'][
                i
              ],
            ),
        ),
      ),
    ],
    [
      page(
        'The order doesn’t matter, the tree does',
        `When two names are open, you can replace either of them first. From the left, from the right, or kangaroo style. In the simulator, the lines in between were different, and the finished trees were the same to the last leaf.

That’s why nobody keeps the steps. The [[parse tree]] has everything that counts: which rules were used, and who belongs to whom. Who was replaced first is gossip.`,
        compare(
          'From the left=The 2 appears early.',
          'From the right=The 3 appears early.',
          steps('sum + part|part + part|2 + part|2 + 3'),
          steps('sum + part|sum + 3|part + 3|2 + 3'),
        ),
      ),
      page(
        'Now do it backward',
        `So far, we’ve gone from rules to sentences. A compiler has it the other way around. The sentence is there, and it has to find the tree. This is called parsing.`,
        flip(
          'Making=You choose freely, and every result is right. A child can do it.',
          'Reading=The result is given. At every point, only some choices can still lead there. Finding them is the hard part, and the topic of the next two units.',
          links('sum', '2 + 3|2 + 3 * 4|(2 + 3) * 4', '0>0|0>1|0>2', 'The rules|Any sentence'),
          links('2 + 3 * 4', '?|sum', '0>1', 'One sentence|Which tree?'),
        ),
      ),
    ],
    [
      page(
        'Too much tree',
        `A parse tree is honest to the point of being annoying. For a plain \`2\`, there may be a chain of names above it: a sum that’s a part, that’s a one, that’s a number. All true, and nobody needs it.

Later, we’ll throw most of that away and keep a lean version. But the full tree is what the rules talk about. If two people disagree about what a sentence means, this is the picture to draw.`,
        twig('(Sum (Part (One 2)))::with every rule|2::what matters'),
      ),
    ],
  ),
  1720: lesson(
    [
      page(
        'I saw the ship with the telescope',
        `Who has the telescope? Maybe I looked through it. Maybe it’s a ship with a telescope on deck. The words are the same, and there are two trees. People solve such things all day without noticing, because they know what ships are like.

A computer knows nothing about ships. If the rules of a language allow two trees for one sentence, the grammar is [[ambiguous]], and somebody has to decide.`,
        twig('(Saw I ship telescope)::I use it to see|(Saw I (Ship telescope))::the ship has one'),
      ),
      page(
        'Two trees, two answers',
        `With numbers, it’s less poetic and more expensive. Take the rule “a sum is a sum, a minus and a sum”. It looks harmless. For \`10 - 4 - 3\`, it allows both of these.`,
        choose(
          'the first minus first|the second minus first',
          [
            'If you do {}, you get 6, and then 3. That’s what everybody expects.',
            'If you do {}, you get 1, and then 9. Same words, same rule, wrong bill.',
          ],
          (i) => twig(['(- (- 10 4) 3)', '(- 10 (- 4 3))'][i]),
        ),
      ),
    ],
    [
      page(
        'It gets out of hand quickly',
        `Each further sign multiplies the possibilities. The numbers that come out are famous. They’re called Catalan numbers, and you’ll find them wherever things can be nested.`,
        dial(
          'Numbers in the sum',
          [3, 10, 4],
          (n) =>
            `A sum with {} numbers and the rule “a sum is a sum, a sign and a sum” has **${catalan[n].toLocaleString('en-US')}** different trees. ${n < 4 ? 'Still easy to draw.' : n < 7 ? 'Now you’d need more paper.' : 'Please don’t draw them.'}`,
          (n) => ({
            art: 'columns' as const,
            unit: '',
            say: 'Trees',
            bars: [n - 2, n - 1, n].map((k) => [k + ' numbers', String(catalan[k])]),
          }),
        ),
      ),
      page(
        'Three ways out',
        `Nobody can write a program that checks any grammar and says whether it’s ambiguous. That’s been proven. In practice, you use tools that complain when they get stuck, and then you choose one of these.

The first is the cleanest: rewrite the rules, so that only the good tree is left. The second is quicker: keep the short rules, and add a line about who’s stronger. The third is the simplest of all. Change the language, and make people write brackets.`,
        tiles(
          'Rewrite the rules=One name for each level: sums are made of parts, parts are made of ones.|Add a note=“Times is stronger than plus.” Parser tools understand that.|Ask for brackets=Then it’s in the text, and nobody has to know anything.',
        ),
      ),
    ],
    [
      page(
        'Even if both are right',
        `Sometimes all the trees give the same result, as with \`1 + 2 + 3\`. Is it still a problem? For the lamp, maybe not. For the compiler, yes. It needs one tree, always the same one, so that a program does tomorrow what it did today.

You’ve also seen that such luck doesn’t last. Swap one plus for a minus, and the trees disagree. So the rule for language designers is simple: one sentence, one tree.`,
        note(
          'When you find an unclear sentence',
          'Draw: both trees|Compare: do they mean the same?|Decide: which one do people expect?|Fix: the rules, not the sentence',
        ),
      ),
    ],
  ),
  1721: lesson(
    [
      page(
        'A tug-of-war over the 3',
        `In \`2 + 3 * 4\`, the 3 has a sign on either side, and both are pulling at it. We learned in school that the times is stronger, so it gets the 3. In the tree, stronger means lower. What’s lower is done first.

This is [[precedence]], and it’s an agreement, not a law of nature. There are languages where everything is done from right to left, and people get used to that too.`,
        tree('2 + 3 * 4', '*', 'The stronger sign gets the 3, and ends up below.'),
      ),
      page(
        'And if both are equally strong?',
        `In \`10 - 4 - 3\`, the same sign pulls from both sides. Now a second agreement is needed: [[associativity]], or which side goes first.`,
        choose(
          '10 - 4 - 3|2 ^ 3 ^ 2|a = b = 5',
          [
            'We group {} from the left: 6, then 3. Nearly all signs work that way.',
            'We group {} from the right: 3 to the power of 2 is 9, and 2 to the power of 9 is 512. From the left, it would be 64.',
            'We group {} from the right too. First b becomes 5, and then a gets the same. From the left, a would get the old b.',
          ],
          (i) => twig(['(- (- 10 4) 3)', '(^ 2 (^ 3 2))', '(= a (= b 5))'][i]),
        ),
      ),
    ],
    [
      page(
        'How a grammar says “stronger”',
        `There’s no strength in a grammar, only names. So you build a staircase. A sum is made of parts, and plus signs only appear there. A part is made of ones, and times signs only appear there. A one is a number, or a whole sum in brackets.

To get from a sum to a times, you have to go down a step. So the times always ends up lower in the tree. And because \`sum\` stands on the left of its own rule, equal signs group from the left. Both agreements, in three lines.`,
        code(
          'sum   → sum + part | sum - part | part\npart  → part * one | part / one | one\none   → number | ( sum )',
          [],
          'Every line is one level. The strongest is at the bottom.',
        ),
      ),
      page(
        'The table nobody remembers',
        `C has about fifteen levels of strength. Hardly anyone knows all of them, and the designers themselves admitted that some are in the wrong place.`,
        flip(
          'What people read=Is the last bit of flags zero? So: first the & sign, then the comparison.',
          'What C reads=The == is stronger than &. So C first compares 1 with 0, gets “no”, and then combines that with flags. The answer is always 0.',
          code('if ((flags & 1) == 0)'),
          code('if (flags & (1 == 0))'),
        ),
      ),
    ],
    [
      page(
        'When in doubt, brackets',
        `The compiler never needs your brackets if they only repeat what it knows. The next person does. Between plus and times, everybody is sure. Between “and” and “or”, half of the room hesitates, and that’s reason enough.

If you ever design a language, there’s an even better lesson in here. Keep the number of levels small. And where people would be unsure, let the compiler refuse and ask for brackets. Some newer languages do that.`,
        cheat(
          'Who goes first?',
          'Brackets: Always|Strength: The stronger sign sits lower in the tree|Same strength: From the left, mostly|From the right: Powers and assignments|Would a friend hesitate? Write brackets',
        ),
      ),
    ],
  ),
  1722: lesson(
    [
      page(
        'An else without a home',
        `Nel wrote: “If there’s fog, then if there’s a ship, flash, else stay dark.” And if there’s no fog at all? It depends on which “if” the “else” belongs to.

This little puzzle is old. It turned up around 1960 with the language ALGOL, and it even has a name, the [[dangling else]]. The words allow both trees, and they do different things.`,
        twig(
          '(if_fog (if_ship flash (else dark)))::belongs to the ship|(if_fog (if_ship flash) (else dark))::belongs to the fog',
        ),
      ),
      page(
        'Four kinds of weather',
        `Are the two trees really that different? Go through the kinds of weather and compare. In one of them, you wouldn’t notice a thing.`,
        choose(
          'Fog and a ship|Fog, no ship|No fog',
          [
            '{}: both trees say flash. If you only test this one, you’ll never notice anything.',
            '{}: with the else at the ship, the lamp goes dark. With the else at the fog, nothing happens at all.',
            '{}: now it’s the other way around. With the else at the ship, nothing happens. With the else at the fog, it goes dark.',
          ],
          (i) =>
            table(
              [
                'Else belongs to,The lamp/the ship,flash/the fog,flash',
                'Else belongs to,The lamp/the ship,dark!!/the fog,nothing',
                'Else belongs to,The lamp/the ship,nothing/the fog,dark!!',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The nearest one gets it',
        `C, Java, JavaScript and many others share the same answer: an else belongs to the nearest if that doesn’t have one yet. It’s easy to remember and easy to build. A parser that’s busy with the inner if simply takes the else as soon as it sees one.

It has one weakness. The compiler goes by the words, while people go by the shape. If the lines are moved in one way and the brackets say another, people believe the shape. In that contest, the compiler always wins.`,
        versus(
          'People look at: How far a line is moved in; What was probably meant; The names',
          'The compiler looks at: The words; Their order; Nothing else',
        ),
      ),
      page(
        'Languages that took the puzzle away',
        `A rule that people forget isn’t a great rule. You can also build a language in such a way that the question never comes up.`,
        parts(
          'stack',
          'Python=The depth of the line decides. What you see is what you get.|Go, Rust, Swift=Brackets around the block are required, even for a single line.|Shell, Ruby, Lua=Every if ends with a word of its own, such as fi or end. Then it’s clear what’s inside.|Minnow=Nel requires brackets as well. This lesson is the reason.',
        ),
      ),
    ],
    [
      page(
        'A cheap habit',
        `In 2014, a security check in Apple’s software was skipped for everybody. A line had been duplicated below an if without brackets. It was moved in like the first one, so it looked as if it belonged there. It didn’t. It ran every time.

It wasn’t an else, but it was the same trap: the shape said one thing, and the words another. Two characters would have prevented it. Many teams have a tool that adds them automatically, and don’t discuss it anymore.`,
        code(
          'if (error != 0)\n    goto fail;\n    goto fail;\ncheck_signature();',
          [2],
          'The third line looks as if it depends on the if. It doesn’t, so the last line is never reached.',
        ),
      ),
    ],
  ),
  1723: lesson(
    [
      page(
        'How many are still open?',
        `Take the brackets in \`((2 + 3) * (4 + 5))\`. To know whether they fit, you have to remember how many are open. With a map like the one for words, each depth needs a circle of its own. Three circles, and you can go three deep. At the fourth bracket, you’re lost.

“Then I’ll just draw a hundred,” says Odo. And somebody will write a hundred and one. No fixed map can count without a limit.`,
        states(
          '0:0:0*|1:1.15:0|2:2.3:0|3:3.45:0',
          '0>1 open|1>2 open|2>3 open|1>0 close|2>1 close|3>2 close',
          '3',
          'Another bracket now, and there’s no arrow for it.',
        ),
      ),
      page(
        'A pile remembers in the right order',
        `What helps is a pile. An opening bracket goes on top. A closing one takes the top away, and the two have to match. It can be as high as it needs to be, and it always knows who’s waiting.`,
        walk(
          '(=An opening bracket. On the pile with it.|[=Another one, of a different kind. It lies on top.|]=A closing one. The top is [, and that fits. Away with it.|)=Now the ( is on top again, exactly the one we need. The pile is empty, and all is well.',
          (i) => stack(['(', '[|(', '(', '(empty)'][i], 0),
        ),
      ),
    ],
    [
      page(
        'Counting isn’t enough either',
        `A map with enough circles can count. But it said yes to \`([)]\`, and that’s nonsense. The number of open brackets was right at every point. It had only forgotten *which* ones they were.

Things that sit inside each other always end in the opposite order: last in, first out. It’s the same with matryoshka dolls, with functions that call functions, and with the undo button. And it’s the reason why you’ll see a pile in nearly every lesson from now on.`,
        nest(
          '( opened first: closed last|[ opened next: closed before that|{ opened last: closed first',
          2,
        ),
      ),
      page(
        'What each kind can do',
        `So there’s a ladder of machines. Each step up can do everything the one below can, and costs a little more.`,
        flip(
          'A map=Remembers one place. Words, numbers, comments. One step per letter, and hardly any memory.',
          'A map with a pile=Remembers one place and everything that’s still open. Brackets, blocks, sentences.',
          states('start:0:0|digits:1.2:0*', 'start>digits digit|digits>digits digit', 'digits'),
          stack('( an opening bracket|{ a block|( the first one', 0),
        ),
      ),
    ],
    [
      page(
        'And what a pile can’t do',
        `“Has this name been introduced before?” needs more than a pile. You’d have to look at something deep down in the middle of it. No grammar of our kind can say that a variable must exist before it’s used.

So the work is divided. The grammar checks the shape. Whether the names make sense is a question for a later desk, which gets a proper notebook. It’s no shame to stop here. A grammar that tries to do everything is one that nobody can read.`,
        table(
          'Question,Who can answer?/Is this a number?,a map/Do the brackets fit?,a pile/Is it a sentence?,a pile/Does this name exist?,a notebook',
        ),
      ),
    ],
  ),
  1724: lesson(
    [
      page(
        'Start with sentences, not with rules',
        `How do you write the grammar for a new language? Not by thinking up rules. Write down a dozen small programs that you’d like to be able to write. Then a few that should be refused. Now you have something to check against.

Nel’s list for Minnow begins like this. It’s a little like designing a kitchen: first you decide what you’ll cook.`,
        compare(
          'Should work=The things you’ll do every day.',
          'Should be refused=Just as important, and usually forgotten.',
          code('a = 2 + 3\nflash ( a )\nrepeat 3 { flash ( a ) }'),
          code('a = + 3\nflash ( a\n2 = a'),
        ),
      ),
      page(
        'Three shapes you’ll need again and again',
        `A real language may have two hundred rules. Look closer, and nearly all of them are variations on one of these three.`,
        parts(
          'row',
          'A list=lines → line | line lines. One, or one and then more. Statements in a block, items in a list, arguments in brackets.|A staircase=sum → sum + part | part. One level of strength for each name. Everything with signs in it.|A frame=repeat number { lines }. A word that says what’s coming, and brackets that say where it ends.'.replaceAll(
            ' | ',
            ' ¦ ',
          ),
        ),
      ),
    ],
    [
      page(
        'Where languages get into trouble',
        `The first draft of a grammar is usually too generous. It accepts what you want, and also a few things you don’t. Or it accepts them in two ways. Neither shows up when you only try good programs.

There’s a quick test for each rule. Can it be empty? Is that fine? Can the thing before it swallow the thing after it? For an empty block \`{ }\`, for example, Nel decided to say no. It’s nearly always a mistake, and it’s easier to allow something later than to forbid it.`,
        branch(
          'Is this sentence read correctly?{no~It’s refused: a way is missing;yes~In one way only?{no~Rewrite the rule;yes~Next sentence}}',
        ),
      ),
      page(
        'Rules that help people read',
        `A grammar isn’t only for the compiler. It also decides how well people can read a program, and how early a mistake shows up.`,
        choose(
          'a word at the start|an end you can see|room for later',
          [
            'With {}, like let or repeat, the parser knows after one word what’s coming. So does the reader.',
            'With {}, like a bracket or a new line, a mistake stays small. Without one, a missing sign in line 3 can cause trouble in line 80.',
            'With {}, you keep a few words reserved that don’t mean anything yet. New features need names, and by then somebody has used them all.',
          ],
          (i) =>
            code(
              [
                'repeat 3 { … }\nlet a = 2\nif fog { … }',
                'let a = (2 + 3\nlet b = 4        ← the mistake ends here',
                'reserved: import, match, try',
              ][i],
              [[0], [1], [0]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The whole language on one page',
        `Here’s the grammar of the workbench, once more. Five rules. They describe endlessly many programs, and refuse endlessly many others. No sentence can be read in two ways.

Now we have a complete description of what’s right. What we don’t have is a program that finds the tree. There are two schools for that. One starts at the top and asks “what should be here?”. The other starts with the words and asks “what could this become?”. We’ll visit both.`,
        code(
          'program → lines\nlines   → line | line lines\nline    → name = value\n        | name ( value )\n        | repeat number { lines }\nvalue   → value + one | one\none     → name | number',
        ),
      ),
    ],
  ),
} as Record<number, Told>
